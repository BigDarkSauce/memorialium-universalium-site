// complete({ system, user, schema, maxTokens }, settings) -> { json, usage: { in, out }, model, ... }
// Thin adapters over fetch, one per wire format:
//   anthropic  Messages API with the learner's own key, straight from the browser
//   openai     any OpenAI-compatible base URL: the local free bridge, OVHcloud, OpenRouter, Groq,
//              DeepSeek, OpenAI, Ollama (see PRESETS in providers-meta.js)
//   gemini     Google's native API, key in the x-goog-api-key header
//   paste      no network: hands the prompt to the learner and takes pasted JSON back
// fetch is injected (settings.fetch) so tests use a fake and the app can route through a bridge.
// Keys travel only in headers. Rate limits are read from response headers. Every answer goes
// through the tolerant JSON extractor; a cut-off answer is returned with truncated: true.

import { extractJson, JsonExtractError } from './json.js';
import { ProviderError, RETRYABLE, DEFAULT_MODELS, PRESETS, rateLimits, classify, checkBase, checkKey, costOf, routeIsFree } from './providers-meta.js';
import { BUDGET } from './prompt.js';

export { ProviderError, DEFAULT_MODELS, PRESETS, PRICES, rateLimits, costOf } from './providers-meta.js';

const ANTHROPIC_BASE = 'https://api.anthropic.com/v1';
const ANTHROPIC_VERSION = '2026-10-21';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_TIMEOUT_MS = 180_000;
/**
 * Room added to the output cap on the routes where the model reasons before it answers and the
 * reasoning is counted against the same limit as the answer. Without it a model can spend the
 * whole cap thinking and return a cut answer, or none. With the answer's cap of 4,000
 * (BUDGET.outputTokens) the limit sent on those routes is 9,000, as it was when the answer's cap
 * was 3,000 and this was 6,000: the worst case of a call has not grown. It applies to exactly:
 *   - Anthropic models other than Haiku and Sonnet, where this code has no way to switch thinking
 *     off (see anthropicThinking);
 *   - every Gemini model: maxOutputTokens covers thought tokens, and whether a given model accepts
 *     a thinking budget of zero differs by model. No request against these model ids could be
 *     made while this was written, and a wrong parameter turns every call into an HTTP 400, so
 *     none is sent;
 *   - gpt-oss models on OpenAI-compatible hosts, whose reasoning tokens share max_tokens (they
 *     are asked for reasoning_effort "medium", not "none", because long JSON came back inexact
 *     without it).
 * Every other route is sent the answer's cap alone. Each completion reports the limit it carried
 * as `cap`, so the app can state the worst case before the reader pays for it.
 */
export const THINKING_HEADROOM = 5000;
const JSON_ONLY = 'Answer with one JSON value only: no prose before or after it, no code fence.';

/**
 * @typedef {object} Settings
 * @property {'anthropic'|'openai'|'gemini'|'paste'|'bridge'|'byok'} provider "bridge" is openai at the local bridge; "byok" is anthropic
 * @property {string} [preset] a key of PRESETS, for provider "openai"
 * @property {string} [key] the learner's own key; sent only to its provider, only in a header
 * @property {string} [base] endpoint override
 * @property {string} [model]
 * @property {typeof fetch} [fetch] defaults to globalThis.fetch
 * @property {number} [maxTokens] output cap; defaults to the request's
 * @property {number} [timeoutMs]
 * @property {AbortSignal} [signal]
 * @property {number} [now] epoch milliseconds, only to turn an absolute rate-limit reset into a wait
 * @property {string} [referer] app origin, sent to OpenRouter as its attribution header
 * @property {boolean} [jsonMode] openai: ask for response_format json_object (default true)
 * @property {(p: { prompt: string, system: string, user: string }) => Promise<string>} [paste] provider "paste": shows the prompt, resolves with the pasted answer
 * @property {Settings} [escalate] a stronger route for one retry (used by authorLesson, not by complete)
 */

/**
 * @typedef {object} Completion
 * @property {unknown} json the parsed answer
 * @property {{ in: number, out: number, cached: number }} usage
 * @property {string} model
 * @property {string} provider
 * @property {boolean} truncated the answer was cut off and only its complete part is in json
 * @property {ReturnType<typeof rateLimits> | null} limits
 * @property {number | null} cost USD when the price is known; 0 only when the call really went out on a free tier
 * @property {number | null} cap the output limit the request carried (answer cap plus thinking room where thinking cannot be switched off)
 * @property {number} requests HTTP requests this call took
 */

function resolve(settings) {
  if (!settings || typeof settings !== 'object') throw new ProviderError('config', 'complete: settings are required');
  const alias = { bridge: 'openai', byok: 'anthropic' }[settings.provider] ?? settings.provider;
  const preset = settings.provider === 'bridge' ? PRESETS.bridge : settings.preset ? PRESETS[settings.preset] : null;
  if (settings.preset && !preset) throw new ProviderError('config', `Unknown preset "${settings.preset}"; known: ${Object.keys(PRESETS).join(', ')}`);
  return { ...settings, provider: alias, preset };
}

async function send(s, url, headers, body, key) {
  const doFetch = s.fetch ?? globalThis.fetch;
  if (typeof doFetch !== 'function') throw new ProviderError('config', 'No fetch is available; pass settings.fetch');
  const timeout = AbortSignal.timeout(s.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const signal = s.signal ? AbortSignal.any([s.signal, timeout]) : timeout;
  let res;
  try {
    res = await doFetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  } catch (err) {
    if (s.signal?.aborted) throw new ProviderError('cancelled', 'The request was stopped');
    if (timeout.aborted) throw new ProviderError('timeout', 'The provider did not answer in time');
    // in a browser a refusal without CORS headers and a dead network look the same (note 07, A.1)
    throw new ProviderError('network', `The provider could not be reached (${err instanceof Error ? err.message : String(err)})`);
  }
  const limits = rateLimits(res.headers, s.now);
  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    const excerpt = (key ? raw.split(key).join('[key]') : raw).replace(/\s+/g, ' ').slice(0, 300);
    throw new ProviderError(classify(res.status, raw), `The provider answered ${res.status}${excerpt ? `: ${excerpt}` : ''}`, { status: res.status, limits, body: excerpt });
  }
  let data;
  try { data = await res.json(); } catch { throw new ProviderError('server', 'The provider answered with something that is not JSON', { status: res.status, limits }); }
  return { data, limits };
}

function parseAnswer(text, cut, meta) {
  if (typeof text !== 'string' || text.trim() === '') throw new ProviderError('empty', 'The model returned no text', meta);
  try {
    const { value, truncated } = extractJson(text);
    return { json: value, truncated: truncated || cut };
  } catch (err) {
    if (!(err instanceof JsonExtractError)) throw err;
    throw new ProviderError('invalid-json', `The model's answer is not JSON (${err.message})`, { ...meta, text: text.slice(0, 2000) });
  }
}

/**
 * `cap` is the output limit the request carried: on routes where thinking cannot be switched off
 * it is the answer's cap plus THINKING_HEADROOM, and it is what a call can cost at worst.
 * `requests` is how many HTTP requests the call took (2 when an endpoint refused response_format).
 */
const finish = (provider, model, parsed, usage, limits, free, cap = null) => ({
  json: parsed.json, truncated: parsed.truncated, usage, model, provider, limits, cost: costOf(usage, model, { free }), cap, requests: 1,
});

// ---------------------------------------------------------------- Anthropic

/** Thinking is switched off where the model allows it, so the output cap is the answer's cap. */
function anthropicThinking(model) {
  if (/^claude-haiku-5-5/.test(model)) return { thinking: { type: 'disabled' }, headroom: 0 };
  if (/^claude-sonnet-5-5/.test(model)) return { thinking: { type: 'between_tools' }, headroom: 0 };
  return { thinking: undefined, headroom: THINKING_HEADROOM }; // thinking cannot be disabled: leave room for it
}

async function anthropic(request, s) {
  const key = checkKey(s.key, true);
  const model = s.model || DEFAULT_MODELS.anthropic;
  const { thinking, headroom } = anthropicThinking(model);
  const body = {
    model,
    max_tokens: (s.maxTokens ?? request.maxTokens ?? BUDGET.outputTokens) + headroom,
    // the prefix is byte-stable per set of instrument kinds, so it is the cache breakpoint
    system: [{ type: 'text', text: request.system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: request.user }],
    ...(thinking ? { thinking } : {}),
    ...(request.schema ? { output_config: { format: { type: 'json_schema', schema: request.schema } } } : {}),
  };
  const headers = { 'x-api-key': key, 'anthropic-version': ANTHROPIC_VERSION, 'anthropic-dangerous-direct-browser-access': 'true' };
  const { data, limits } = await send(s, `${checkBase(s.base ?? ANTHROPIC_BASE)}/messages`, headers, body, key);
  const meta = { provider: 'anthropic', model: data.model ?? model, limits };
  if (data.stop_reason === 'refusal') throw new ProviderError('refusal', `The model declined this request${data.stop_details?.category ? ` (${data.stop_details.category})` : ''}`, meta);
  const text = (Array.isArray(data.content) ? data.content : []).filter((b) => b?.type === 'text').map((b) => b.text).join('');
  const u = data.usage ?? {};
  const cached = u.cache_read_input_tokens ?? 0;
  const usage = { in: (u.input_tokens ?? 0) + cached + (u.cache_creation_input_tokens ?? 0), out: u.output_tokens ?? 0, cached };
  return finish('anthropic', meta.model, parseAnswer(text, data.stop_reason === 'max_tokens', meta), usage, limits, false, body.max_tokens);
}

// ---------------------------------------------------------------- OpenAI-compatible

/** The output cap an OpenAI-compatible request carries: the answer's cap, plus room for reasoning where it shares the cap. */
function openaiCap(request, s, model, base) {
  const cap = s.maxTokens ?? request.maxTokens ?? BUDGET.outputTokens;
  return /api\.openai\.com/.test(base) || !/gpt-oss/i.test(model) ? cap : cap + THINKING_HEADROOM;
}

function openaiBody(request, s, model, base, jsonMode) {
  const cap = openaiCap(request, s, model, base);
  const reasoning = /gpt-oss/i.test(model); // reasoning tokens share the cap; medium keeps long JSON exact and fast
  const body = {
    model,
    messages: [{ role: 'system', content: `${request.system}\n\n${JSON_ONLY}` }, { role: 'user', content: request.user }],
    ...(/api\.openai\.com/.test(base) ? { max_completion_tokens: cap } : { max_tokens: cap }),
    ...(reasoning ? { reasoning_effort: 'medium' } : {}),
  };
  if (request.schema) body.response_format = { type: 'json_schema', json_schema: { name: 'answer', schema: request.schema, strict: true } };
  else if (jsonMode) body.response_format = { type: 'json_object' };
  return body;
}

async function openai(request, s) {
  const preset = s.preset ?? null;
  const base = checkBase(s.base ?? preset?.base ?? '');
  const key = checkKey(s.key, preset ? preset.key === 'required' : false);
  const model = s.model || preset?.model || '';
  if (!model) throw new ProviderError('config', `Name the model to use. ${preset?.name ? `"${preset.name}"` : 'This endpoint'} has no default: enter the name of a model it serves (for Ollama, a name that "ollama list" prints)`);
  const headers = { ...(key ? { authorization: `Bearer ${key}` } : {}), ...(/openrouter\.ai/.test(base) ? { 'x-title': 'Memorialium Universalium', ...(s.referer ? { 'http-referer': s.referer } : {}) } : {}) };
  const url = `${base}/chat/completions`;
  let sent;
  let requests = 1;
  // an endpoint that has once refused response_format is not asked with it again in this session
  const plain = NO_RESPONSE_FORMAT.has(base);
  try {
    sent = await send(s, url, headers, openaiBody(plain ? { ...request, schema: null } : request, s, model, base, !plain && s.jsonMode !== false), key);
  } catch (err) {
    // some endpoints reject response_format; the prompt already asks for JSON, so ask again without it
    if (plain || !(err instanceof ProviderError) || err.code !== 'request' || !/response_format|json_object|json_schema/i.test(err.body ?? '')) throw err;
    NO_RESPONSE_FORMAT.add(base);
    requests = 2;
    sent = await send(s, url, headers, openaiBody({ ...request, schema: null }, s, model, base, false), key);
  }
  const { data, limits } = sent;
  const choice = data.choices?.[0];
  const meta = { provider: 'openai', model: data.model ?? model, limits };
  if (choice?.finish_reason === 'content_filter' || choice?.message?.refusal) throw new ProviderError('refusal', 'The model declined this request', meta);
  const content = choice?.message?.content;
  const text = Array.isArray(content) ? content.map((p) => p?.text ?? '').join('') : content;
  const u = data.usage ?? {};
  const usage = { in: u.prompt_tokens ?? 0, out: u.completion_tokens ?? 0, cached: u.prompt_tokens_details?.cached_tokens ?? 0 };
  // priced by the model that was asked for: a router may answer under another name, and a preset's free tier covers only some models
  const done = finish('openai', meta.model, parseAnswer(text, choice?.finish_reason === 'length', meta), usage, limits, routeIsFree(preset, model, key), openaiCap(request, s, model, base));
  return { ...done, requests, cost: done.cost ?? costOf(usage, model, { free: false }) };
}

/** Endpoints (by base URL) that answered 400 to response_format; remembered for the session. */
const NO_RESPONSE_FORMAT = new Set();

/** Forget which endpoints refused response_format (for tests, and when settings change). */
export function forgetEndpointQuirks() { NO_RESPONSE_FORMAT.clear(); }

// ---------------------------------------------------------------- Gemini

async function gemini(request, s) {
  const key = checkKey(s.key, true);
  const model = (s.model || DEFAULT_MODELS.gemini).replace(/^models\//, '');
  if (!/^[\w.-]+$/.test(model)) throw new ProviderError('config', `"${model}" is not a model name`);
  const body = {
    systemInstruction: { parts: [{ text: request.system }] },
    contents: [{ role: 'user', parts: [{ text: request.user }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      maxOutputTokens: (s.maxTokens ?? request.maxTokens ?? BUDGET.outputTokens) + THINKING_HEADROOM,
      ...(request.schema ? { responseJsonSchema: request.schema } : {}),
    },
  };
  // the key goes in a header; Gemini also accepts ?key= in the URL, which this never uses
  const { data, limits } = await send(s, `${checkBase(s.base ?? GEMINI_BASE)}/models/${model}:generateContent`, { 'x-goog-api-key': key }, body, key);
  const candidate = data.candidates?.[0];
  const meta = { provider: 'gemini', model: data.modelVersion ?? model, limits };
  const reason = candidate?.finishReason;
  if (data.promptFeedback?.blockReason || ['SAFETY', 'RECITATION', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(reason)) throw new ProviderError('refusal', `The model declined this request (${data.promptFeedback?.blockReason ?? reason})`, meta);
  const text = (candidate?.content?.parts ?? []).filter((p) => !p?.thought).map((p) => p?.text ?? '').join('');
  const u = data.usageMetadata ?? {};
  const usage = { in: u.promptTokenCount ?? 0, out: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0), cached: u.cachedContentTokenCount ?? 0 };
  return finish('gemini', meta.model, parseAnswer(text, reason === 'MAX_TOKENS', meta), usage, limits, false, body.generationConfig.maxOutputTokens);
}

// ---------------------------------------------------------------- paste

/**
 * The whole request as one text a person can carry to any AI.
 * @param {{ system: string, user: string }} request
 * @returns {string}
 */
export function pastePrompt(request) {
  return `${request.system}\n\n${JSON_ONLY}\n\n----------\n\n${request.user}\n`;
}

async function paste(request, s) {
  const prompt = pastePrompt(request);
  if (typeof s.paste !== 'function') throw new ProviderError('paste-needed', 'Copy the prompt to any AI and paste its JSON answer back', { prompt, provider: 'paste' });
  const answer = await s.paste({ prompt, system: request.system, user: request.user });
  if (answer === null || answer === undefined) throw new ProviderError('cancelled', 'Nothing was pasted');
  const parsed = parseAnswer(String(answer), false, { provider: 'paste', model: 'paste' });
  return finish('paste', 'paste', parsed, { in: 0, out: 0, cached: 0 }, null, true);
}

const ADAPTERS = Object.freeze({ anthropic, openai, gemini, paste });

/** Calls one unit can take on one route: the lesson, and one repair when the first answer fails the gate. */
const CALLS_PER_UNIT = 2;

/**
 * The output limit one call on this route is sent with: the same arithmetic the adapters use,
 * without sending anything. A pasted answer is sent no limit and costs nothing, so its limit is 0.
 * @param {Settings} settings
 * @param {number} [maxTokens] the answer's cap (settings.maxTokens overrides it, as in a call)
 * @returns {number}
 * @throws {ProviderError} unknown provider or preset
 */
export function outputCap(settings, maxTokens = BUDGET.outputTokens) {
  const s = resolve(settings);
  const request = { maxTokens };
  const answer = s.maxTokens ?? maxTokens;
  if (s.provider === 'paste') return 0;
  if (s.provider === 'anthropic') return answer + anthropicThinking(s.model || DEFAULT_MODELS.anthropic).headroom;
  if (s.provider === 'gemini') return answer + THINKING_HEADROOM;
  if (s.provider === 'openai') return openaiCap(request, s, s.model || s.preset?.model || '', String(s.base ?? s.preset?.base ?? ''));
  throw new ProviderError('config', `Unknown provider ${JSON.stringify(settings.provider)}; expected anthropic, openai, gemini, paste, bridge or byok`);
}

/**
 * The most tokens authoring one unit can have written with these settings: every call at its
 * output limit. A unit takes at most two calls on the chosen route (the lesson, one repair) and,
 * when settings.escalate names a stronger route, one more there. This is the number to show a
 * reader before they spend; what a finished run really carried is in its calls[i].cap.
 * @param {Settings & { escalate?: Partial<Settings> }} settings
 * @returns {{ perCall: number, calls: number, total: number }} perCall: the largest limit any of
 *   the calls is sent with; total: the sum over all calls
 * @throws {ProviderError} unknown provider or preset
 */
export function worstCase(settings) {
  const first = outputCap(settings);
  const stronger = settings.escalate !== null && typeof settings.escalate === 'object' ? outputCap({ ...settings, ...settings.escalate, escalate: undefined }) : null;
  const calls = CALLS_PER_UNIT + (stronger === null ? 0 : 1);
  return { perCall: Math.max(first, stronger ?? 0), calls, total: CALLS_PER_UNIT * first + (stronger ?? 0) };
}

/**
 * Send one request to one provider and return its JSON answer.
 * @param {{ system: string, user: string, schema?: object | null, maxTokens?: number }} request
 * @param {Settings} settings
 * @returns {Promise<Completion>}
 * @throws {ProviderError}
 */
export async function complete(request, settings) {
  if (!request || typeof request.system !== 'string' || typeof request.user !== 'string') throw new ProviderError('config', 'complete: a request needs system and user text');
  const s = resolve(settings);
  const adapter = Object.hasOwn(ADAPTERS, s.provider) ? ADAPTERS[s.provider] : null;
  if (!adapter) throw new ProviderError('config', `Unknown provider ${JSON.stringify(settings.provider)}; expected anthropic, openai, gemini, paste, bridge or byok`);
  return adapter(request, s);
}

/**
 * Try routes in order until one answers. A route is skipped past only on failures another
 * provider might not share (rate limit, outage, bad key, missing model); a refusal, a bad
 * request or a cancel stops at once.
 * @param {Parameters<typeof complete>[0]} request
 * @param {Settings[]} routes best first
 * @returns {Promise<Completion & { tried: { provider: string, model: string, code: string }[] }>}
 * @throws {ProviderError} the last failure, with `tried` attached
 */
export async function completeAny(request, routes) {
  if (!Array.isArray(routes) || routes.length === 0) throw new ProviderError('config', 'completeAny: at least one route is needed');
  const tried = [];
  for (let i = 0; i < routes.length; i += 1) {
    try {
      return { ...(await complete(request, routes[i])), tried };
    } catch (err) {
      if (!(err instanceof ProviderError)) throw err;
      tried.push({ provider: String(routes[i]?.provider), model: String(routes[i]?.model ?? ''), code: err.code });
      if (!RETRYABLE.includes(err.code) || i === routes.length - 1) { err.tried = tried; throw err; }
    }
  }
  throw new ProviderError('config', 'completeAny: no route was tried'); // unreachable
}
