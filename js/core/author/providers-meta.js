// Facts about providers that are data, not transport: where they live, what they cost, how they
// report limits and failures. Provider facts follow research note 07 (read 2026-11-13) and replace
// two stale entries of the predecessor's router: Cerebras has no permanent free tier any more and
// Mistral's free mode has no API access, so neither is listed as a free route; Pollinations'
// keyless endpoint now sits behind a bot challenge and is gone.

/** Thrown by complete(). `code` says what kind of failure it was, so a caller can route on it. */
export class ProviderError extends Error {
  /**
   * @param {'config'|'key'|'rate'|'model'|'request'|'server'|'network'|'timeout'|'cancelled'|'refusal'|'empty'|'invalid-json'|'paste-needed'} code
   * @param {string} message
   * @param {{ status?: number, limits?: object, prompt?: string, provider?: string, model?: string }} [extra]
   */
  constructor(code, message, extra = {}) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
    Object.assign(this, extra);
  }
}

/** Failures worth trying another route for. */
export const RETRYABLE = Object.freeze(['rate', 'server', 'network', 'timeout', 'key', 'model']);

export const DEFAULT_MODELS = Object.freeze({
  anthropic: 'claude-haiku-5-5',
  anthropicEscalation: 'claude-sonnet-5-5',
  gemini: 'gemini-3.5-flash-lite',
  openai: 'gpt-6-luna',
});

/**
 * OpenAI-compatible endpoints known to answer a browser (CORS preflight observed, note 07 B.3).
 * `key`: "none" works keyless, "optional", or "required". Limits are the free-tier figures.
 */
export const PRESETS = Object.freeze({
  ovh: { name: 'OVHcloud AI Endpoints', base: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', key: 'optional', model: 'gpt-oss-120b', free: true, note: 'Keyless: 2 requests a minute per model.' },
  openrouter: { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', key: 'required', model: 'openrouter/free', free: true, note: 'Free models: 20 a minute, 50 a day (1,000 a day after $10 of credit).' },
  groq: { name: 'Groq', base: 'https://api.groq.com/openai/v1', key: 'required', model: 'openai/gpt-oss-120b', free: false, note: 'The free tier allows 8,000 tokens a minute, less than one lesson request; use it for repairs or with a paid key.' },
  deepseek: { name: 'DeepSeek', base: 'https://api.deepseek.com/v1', key: 'required', model: 'deepseek-flash', free: false, note: 'JSON mode only, no schema enforcement.' },
  openai: { name: 'OpenAI', base: 'https://api.openai.com/v1', key: 'required', model: 'gpt-6-luna', free: false, note: '' },
  bridge: { name: 'Local free bridge (FreeLLMAPI)', base: 'http://127.0.0.1:31415/v1', key: 'optional', model: 'auto:smart', free: true, local: true, note: 'A router on this computer over many free tiers.' },
  ollama: { name: 'Ollama or LM Studio', base: 'http://localhost:11434/v1', key: 'none', model: '', free: true, local: true, note: 'Needs OLLAMA_ORIGINS set to answer a web page.' },
});

/**
 * Does this request go out on the part of a route that does not bill? `preset.free` only says the
 * service has a free tier; whether a given call uses it depends on the model and the key:
 *   a model run on this computer (Ollama, LM Studio) is always free;
 *   the local bridge is free for its own router models ("auto:..."), not for a named paid model;
 *   OpenRouter is free for its free router and for models whose name ends in ":free";
 *   OVHcloud is free while no key is sent (the keyless tier), and billed with one.
 * Anything else is priced from PRICES, or reported as unknown.
 * @param {{ free?: boolean, local?: boolean, key?: string, model?: string, base?: string } | null} preset
 * @param {string} model the model actually requested
 * @param {string} key the key actually sent ("" for none)
 * @returns {boolean}
 */
export function routeIsFree(preset, model, key) {
  if (!preset || !preset.free) return false;
  if (preset.key === 'none') return true;
  if (/:free$/.test(model)) return true;
  if (preset === PRESETS.bridge) return model === preset.model || /^auto:/.test(model);
  if (preset === PRESETS.ovh) return key === '';
  return model === preset.model;
}

/** USD per million tokens: [input, output, cached input] (note 07 B.2, providers' own pages). */
export const PRICES = Object.freeze({
  'claude-haiku-5-5': [0.10, 0.50, 0.01],
  'claude-sonnet-5-5': [2.00, 10.00, 0.10],
  'claude-opus-5-5': [4.00, 20.00, 0.20],
  'claude-fable-5-2': [8.00, 40.00, 0.20],
  'gpt-6-luna': [0.10, 0.50, 0.01],
  'gpt-6.1-terra': [1.00, 5.00, 0.05],
  'gpt-6.1-sol': [2.00, 10.00, 0.10],
  'gemini-3.5-flash-lite': [0.30, 2.50, 0.03],
  'deepseek-flash': [0.30, 1.20, 0.006],
  'openai/gpt-oss-120b': [0.15, 0.60, 0.075],
  'openai/gpt-oss-20b': [0.075, 0.30, 0.0375],
});

/**
 * What a call cost, when the model's price is known. Cache-write surcharges are not included,
 * so a first call inside a cache window is slightly under-counted.
 * @param {{ in: number, out: number, cached?: number }} usage
 * @param {string} model
 * @param {{ free?: boolean }} [opts] free: the route does not bill (keyless or free tier)
 * @returns {number | null} USD, or null when the price is not known
 */
export function costOf(usage, model, opts = {}) {
  if (opts.free) return 0;
  const price = Object.hasOwn(PRICES, model) ? PRICES[model] : null;
  if (!price || !usage) return null;
  const cached = Math.min(usage.cached ?? 0, usage.in ?? 0);
  return (((usage.in ?? 0) - cached) * price[0] + (usage.out ?? 0) * price[1] + cached * price[2]) / 1e6;
}

/** "2m59.5s", "0.5s", "120" (seconds), "350ms" -> milliseconds; null when it is not a duration. */
function durationMs(value) {
  const text = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(text)) { const n = Number(text); return n > 1e9 ? null : n * 1000; }
  const m = /^(?:(\d+)h)?(?:(\d+)m(?!s))?(?:(\d+(?:\.\d+)?)s)?(?:(\d+(?:\.\d+)?)ms)?$/.exec(text);
  if (!m || m[0] === '') return null;
  return ((Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0)) * 1000 + (Number(m[4]) || 0);
}

/** A reset value is a duration, an epoch in seconds, or a timestamp; a clock is needed for the last two. */
function resetOf(value, now) {
  const ms = durationMs(value);
  if (ms !== null) return { resetMs: ms, resetAt: null };
  const n = Number(value);
  const at = Number.isFinite(n) ? n * 1000 : Date.parse(String(value));
  if (!Number.isFinite(at)) return { resetMs: null, resetAt: null };
  return { resetMs: typeof now === 'number' ? Math.max(0, at - now) : null, resetAt: new Date(at).toISOString() };
}

/**
 * Read rate limits from response headers. Knows the Anthropic family
 * (anthropic-ratelimit-requests-remaining), the OpenAI family (x-ratelimit-remaining-requests),
 * plain x-ratelimit-limit / -remaining / -reset, and retry-after. Never reads a body: in a browser
 * an error without CORS headers has no readable body at all (note 07, A.3).
 * @param {{ get(name: string): string | null } | null | undefined} headers
 * @param {number} [now] epoch milliseconds, to turn an absolute reset into a wait
 * @returns {{ requests: Bucket, tokens: Bucket, retryAfterMs: number | null }}
 * @typedef {{ limit: number | null, remaining: number | null, resetMs: number | null, resetAt: string | null }} Bucket
 */
export function rateLimits(headers, now) {
  const get = (name) => { try { return headers?.get?.(name) ?? null; } catch { return null; } };
  const num = (v) => (v === null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  const first = (names) => { for (const n of names) { const v = get(n); if (v !== null) return v; } return null; };
  const bucket = (what) => {
    const reset = first([`anthropic-ratelimit-${what}-reset`, `x-ratelimit-reset-${what}`, ...(what === 'requests' ? ['x-ratelimit-reset', 'ratelimit-reset'] : [])]);
    return {
      limit: num(first([`anthropic-ratelimit-${what}-limit`, `x-ratelimit-limit-${what}`, ...(what === 'requests' ? ['x-ratelimit-limit', 'x-ratelimit-limit-minute', 'ratelimit-limit'] : [])])),
      remaining: num(first([`anthropic-ratelimit-${what}-remaining`, `x-ratelimit-remaining-${what}`, ...(what === 'requests' ? ['x-ratelimit-remaining', 'x-ratelimit-remaining-minute', 'ratelimit-remaining'] : [])])),
      ...(reset === null ? { resetMs: null, resetAt: null } : resetOf(reset, now)),
    };
  };
  const retry = get('retry-after');
  return { requests: bucket('requests'), tokens: bucket('tokens'), retryAfterMs: retry === null ? null : resetOf(retry, now).resetMs };
}

/**
 * Classify an HTTP failure.
 * @param {number} status
 * @param {string} body an excerpt of the body, may be empty
 * @returns {ProviderError['code']}
 */
export function classify(status, body = '') {
  if (status === 429 || (status === 402 && /limit|quota/i.test(body))) return 'rate';
  if (status === 401 || status === 403) return 'key';
  if (status === 404) return 'model';
  if (status === 400 || status === 413 || status === 422) return 'request';
  return 'server';
}

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Check an endpoint before any request leaves: https (http only for this computer), and nothing
 * secret-shaped in the URL. Keys travel in headers only.
 * @param {string} base
 * @returns {string} the base without a trailing slash
 * @throws {ProviderError} code "config"
 */
export function checkBase(base) {
  let url;
  try { url = new URL(String(base)); } catch { throw new ProviderError('config', `The endpoint address ${JSON.stringify(base)} is not a URL`); }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && LOCAL.has(url.hostname))) throw new ProviderError('config', 'An endpoint must use https (http is allowed only for this computer)');
  if (url.username || url.password) throw new ProviderError('config', 'An endpoint address must not contain a user name or password');
  if (url.search || url.hash) throw new ProviderError('config', 'An endpoint address must not carry a query string: keys go in headers, never in the URL');
  return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
}

/**
 * Check a key before it is put in a header.
 * @param {unknown} key
 * @param {boolean} required
 * @returns {string} the trimmed key, or "" when none was given and none is needed
 * @throws {ProviderError} code "key" (missing) or "config" (malformed)
 */
export function checkKey(key, required) {
  const text = typeof key === 'string' ? key.trim() : '';
  if (text === '') { if (required) throw new ProviderError('key', 'This provider needs an API key'); return ''; }
  if (/[\s\u0000-\u001f\u007f]/.test(text) || text.length > 512) throw new ProviderError('config', 'The API key contains characters a key cannot have');
  return text;
}
