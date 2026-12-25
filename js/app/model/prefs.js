/**
 * Settings as plain data. Pure: no DOM, no storage.
 *
 * An API key is never part of the stored settings: `toStored` has no field for it. It lives in
 * memory, or in sessionStorage when the learner asks for that, and is handed to the author module
 * only at the moment of a call (see settings.js).
 */
import { stringsFor } from './strings.js';

export const ENGINES = Object.freeze(['none', 'bridge', 'byok', 'paste']);
export const PROVIDERS = Object.freeze(['anthropic', 'openai', 'gemini']);
export const THEMES = Object.freeze(['auto', 'day', 'night']);
export const MOTIONS = Object.freeze(['auto', 'reduced', 'full']);
export const QUALITIES = Object.freeze(['auto', 'low', 'high']);
export const KEY_STORES = Object.freeze(['memory', 'session']);

export const ENGINE_WORDS = Object.freeze({
  none: { name: 'No model', gist: 'Lessons are drafted by rule from the document alone. Free, instant, plainer.' },
  bridge: { name: 'Local free bridge', gist: 'A small helper on this computer forwards requests to free model APIs.' },
  byok: { name: 'Your own key', gist: 'Requests go straight from this page to the provider you choose, with your key.' },
  paste: { name: 'Copy and paste', gist: 'Copy the prompt into any chat model and paste its JSON answer back. Nothing is sent from this page.' },
});

export const PROVIDER_WORDS = Object.freeze({
  anthropic: { name: 'Anthropic', keyHint: 'starts with sk-ant-', needsBase: false },
  openai: { name: 'OpenAI-compatible', keyHint: 'the key your endpoint expects', needsBase: true },
  gemini: { name: 'Google Gemini', keyHint: 'an AI Studio key', needsBase: false },
});

/** @typedef {{ engine: string, provider: string, preset: string, model: string, baseUrl: string, bridgeUrl: string, keyStore: string, theme: string, motion: string, quality: string }} Settings */

/** @type {Readonly<Settings>} */
export const DEFAULTS = Object.freeze({ engine: 'none', provider: 'anthropic', preset: '', model: '', baseUrl: '', bridgeUrl: '', keyStore: 'memory', theme: 'auto', motion: 'auto', quality: 'auto' });

const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** An http(s) URL, or "" when the text is not one. Local addresses are allowed (the bridge is local). */
export function cleanUrl(value) {
  const raw = text(value, 300);
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href.replace(/\/$/, '') : '';
  } catch {
    return '';
  }
}

/**
 * Every outside host this page may send a request to. index.html carries the same list as the
 * connect-src of its Content-Security-Policy (tests/app-csp.test.mjs keeps the two equal), so a
 * request to anywhere else is refused by the browser itself, whatever script asks for it.
 */
export const MODEL_HOSTS = Object.freeze([
  'api.anthropic.com', 'generativelanguage.googleapis.com', 'api.openai.com', 'openrouter.ai', 'api.groq.com', 'api.deepseek.com', 'oai.endpoints.kepler.ai.cloud.ovh.net',
]);
export const SOURCE_HOSTS = Object.freeze([
  'api.crossref.org', 'api.openalex.org', 'www.ebi.ac.uk', 'api.datacite.org', '*.wikipedia.org', 'archive.org', 'hn.algolia.com', 'api.stackexchange.com', 'api.github.com',
  'api.bsky.app', 'www.youtube.com',
]);
/** Addresses on this computer (the bridge, Ollama, LM Studio), any port. */
export const LOCAL_ORIGINS = Object.freeze(['http://127.0.0.1:*', 'http://localhost:*']);

/** The connect-src list of the page's policy, in order. @returns {string[]} */
export function connectSources() {
  return ["'self'", ...MODEL_HOSTS.map((h) => `https://${h}`), ...SOURCE_HOSTS.map((h) => `https://${h}`), ...LOCAL_ORIGINS];
}

/**
 * Whether the page's policy lets it call an address: a listed service over https, or this computer over http.
 * @param {string} value an absolute URL
 * @returns {boolean}
 */
export function reachable(value) {
  let url;
  try { url = new URL(value); } catch { return false; }
  if (url.protocol === 'http:') return url.hostname === '127.0.0.1' || url.hostname === 'localhost';
  if (url.protocol !== 'https:' || (url.port && url.port !== '443')) return false;
  return [...MODEL_HOSTS, ...SOURCE_HOSTS].some((h) => (h.startsWith('*.') ? url.hostname.endsWith(h.slice(1)) && url.hostname.length > h.length - 1 : url.hostname === h));
}

/** Why an address cannot be called, in reader words. @param {string} value @returns {string} */
export function unreachableWhy(value) {
  let host = value;
  try { host = new URL(value).host; } catch { /* keep the text as typed */ }
  return `This page may call only the listed services and addresses on this computer (http://localhost or http://127.0.0.1); “${host}” is neither, and the browser would refuse the request. Reach it through a bridge on this computer, or add it to the connect-src of the policy in index.html.`;
}

/**
 * Clean settings from anything: stored data, a form, nothing at all.
 * @param {unknown} raw
 * @returns {Settings}
 */
export function readSettings(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    engine: oneOf(r.engine, ENGINES, DEFAULTS.engine),
    provider: oneOf(r.provider, PROVIDERS, DEFAULTS.provider),
    preset: /^[a-z0-9-]{1,24}$/.test(String(r.preset ?? '')) ? String(r.preset) : '',
    model: text(r.model, 120),
    baseUrl: cleanUrl(r.baseUrl),
    bridgeUrl: cleanUrl(r.bridgeUrl),
    keyStore: oneOf(r.keyStore, KEY_STORES, DEFAULTS.keyStore),
    theme: oneOf(r.theme, THEMES, DEFAULTS.theme),
    motion: oneOf(r.motion, MOTIONS, DEFAULTS.motion),
    quality: oneOf(r.quality, QUALITIES, DEFAULTS.quality),
  };
}

/** What is written to storage: the settings, and never a key. @param {Settings} settings @returns {Settings} */
export function toStored(settings) {
  return readSettings(settings);
}

/**
 * Whether the chosen engine can author now, and if not, why.
 * @param {Settings} settings
 * @param {string} key the API key held in memory, or ""
 * @param {Record<string, { name?: string, model?: string }>|null} [presets] the known services (js/core/author PRESETS), when the author module is there
 * @returns {{ ready: boolean, why: string }}
 */
export function engineReady(settings, key, presets = null) {
  if (settings.engine === 'bridge' && settings.bridgeUrl && !reachable(settings.bridgeUrl)) return { ready: false, why: unreachableWhy(settings.bridgeUrl) };
  if (settings.engine === 'none' || settings.engine === 'paste' || settings.engine === 'bridge') return { ready: true, why: '' };
  if (settings.provider === 'openai') {
    if (!settings.baseUrl && !settings.preset) return { ready: false, why: 'An OpenAI-compatible engine needs a known service or the address of its endpoint.' };
    if (!settings.preset && !reachable(settings.baseUrl)) return { ready: false, why: unreachableWhy(settings.baseUrl) };
    // a service that runs whatever model you have loaded (Ollama, LM Studio) has no default to fall back on
    const service = settings.preset ? presets?.[settings.preset] : null;
    if (service && !service.model && !settings.model) return { ready: false, why: `${service.name ?? 'This service'} has no default model: it runs the ones you have installed. Name one in the Model field in Settings, exactly as the service lists it (for Ollama, a name from “ollama list”, such as llama3.1).` };
    return { ready: true, why: '' };   // some endpoints answer without a key; the provider says so if one is needed
  }
  if (!key) return { ready: false, why: 'No API key has been entered in this session.' };
  return { ready: true, why: '' };
}

/**
 * The route handed to the author module for one call, in the shape js/core/author/providers.js
 * documents: { provider, preset?, key?, base?, model?, paste?, signal? }. Null when no engine is
 * chosen (the caller then asks for a draft).
 * @param {Settings} settings
 * @param {string} key
 * @param {{ paste?: (p: { prompt: string, system: string, user: string }) => Promise<string|null>, signal?: AbortSignal, referer?: string }} [hooks]
 * @returns {object|null}
 */
export function authorSettings(settings, key, hooks = {}) {
  const common = { model: settings.model || undefined, signal: hooks.signal, referer: hooks.referer };
  if (settings.engine === 'byok') {
    const openai = settings.provider === 'openai';
    return { ...common, provider: settings.provider, preset: openai && settings.preset ? settings.preset : undefined, base: openai && settings.baseUrl ? settings.baseUrl : undefined, key: key || undefined };
  }
  if (settings.engine === 'bridge') return { ...common, provider: 'bridge', base: settings.bridgeUrl || undefined, key: key || undefined };
  if (settings.engine === 'paste') return { provider: 'paste', paste: hooks.paste, signal: hooks.signal };
  return null;
}

/** A unit is one call, and at most one repair (js/core/author/index.js). */
export const CALLS_PER_UNIT = 2;

/**
 * What a unit can cost at worst with the chosen engine, said before anything is spent. Empty when
 * no model is called, or when the author module (and so its limits) is not there. No limit is
 * repeated here as a number of this file's own: they are the author module's, read when the words are made.
 * @param {Settings} settings
 * @param {{ outputTokens?: number, thinkingTokens?: number }|null|undefined} budget the author module's BUDGET
 *   (thinkingTokens: the room added for thinking on a model that cannot switch it off, when the module states it)
 * @param {{ perCall: number, calls: number, total: number, model?: string }|null} [worst] the worst case for the
 *   selected model (worstOf); with it the sentence states that model's own per-call and per-unit numbers
 * @returns {string}
 */
export function spendWords(settings, budget, worst = null) {
  if (settings.engine !== 'byok' && settings.engine !== 'bridge') return '';
  const answer = Number(budget?.outputTokens);
  if (!Number.isFinite(answer) || answer <= 0) return '';
  const room = Number(budget?.thinkingTokens);
  const n = (x) => x.toLocaleString('en-US');
  const after = 'An endpoint that refuses structured output takes two requests for one answer. What each lesson really took, the limit it was sent with and its price (or that the price is unknown) are shown when it is made and kept in its ledger.';
  if (worst && Number.isFinite(worst.perCall) && worst.perCall > 0 && Number.isFinite(worst.total) && worst.calls > 0) {
    // the true numbers for the model that is selected (the author module's worstCase): nothing is left as "a higher limit"
    const extra = worst.perCall - answer;
    const split = extra > 0
      ? ` (${n(answer)} for the answer and ${n(extra)} of room for thinking, which this model cannot switch off)`
      : ' (this model’s thinking is switched off, or it has none, so the limit is the answer’s own)';
    return `At worst, one unit${worst.model ? ` with ${worst.model}` : ''}: ${worst.calls} calls (the lesson, and one repair only if the first answer fails the checks), each sent with an output limit of ${n(worst.perCall)} tokens${split}. That is up to ${n(worst.total)} tokens written for a unit. ${after}`;
  }
  const thinking = Number.isFinite(room) && room > 0
    ? `On a model whose thinking cannot be switched off the limit sent is ${n(answer + room)} (${n(answer)} for the answer, ${n(room)} for thinking), so a unit can write up to ${n(CALLS_PER_UNIT * (answer + room))} tokens. `
    : `That is ${n(CALLS_PER_UNIT * answer)} tokens written for a unit; a model whose thinking cannot be switched off is sent a higher limit, to leave room for it, and that limit is stated with the lesson. `;
  return `At worst, one unit: ${CALLS_PER_UNIT} calls (the lesson, and one repair only if the first answer fails the checks), each sent with an output limit of ${n(answer)} tokens. ${thinking}${after}`;
}

/**
 * The worst case of one unit for the engine and model that are selected, asked of the author
 * module itself (js/core/author worstCase: the same arithmetic its adapters send). Null when the
 * module is not there, has no worstCase, or does not know the route; spendWords then falls back
 * to the general sentence.
 * @param {Settings} settings
 * @param {{ worstCase?: Function, PRESETS?: object, DEFAULT_MODELS?: object }|null|undefined} author the author module
 * @returns {{ perCall: number, calls: number, total: number, model: string }|null}
 */
export function worstOf(settings, author) {
  if (typeof author?.worstCase !== 'function') return null;
  const route = authorSettings(settings, '');
  if (!route || route.provider === 'paste') return null;
  try {
    const got = author.worstCase(route);
    const preset = route.provider === 'bridge' ? 'bridge' : route.preset;
    const model = route.model || (preset ? author.PRESETS?.[preset]?.model : null) || author.DEFAULT_MODELS?.[route.provider] || '';
    return { perCall: got.perCall, calls: got.calls, total: got.total, model };
  } catch {
    return null;   // a route the module does not know: the general sentence is still true
  }
}

/**
 * What a lesson cost, in words.
 * @param {{ in?: number, out?: number, cost?: number|null }|null|undefined} usage cost is in US dollars when the price is known
 * @param {string} [route] how it was made: "draft", "cache", a model name ...
 * @param {Array<{ cap?: number|null, requests?: number }>|null} [calls] the calls behind it (result.calls): each carries the
 *   output limit its request was sent with, which is what the call could have cost at worst
 * @param {Function} [t] the words of the room the line is shown in (model/strings.js); English when left out
 * @returns {string}
 */
export function costWords(usage, route, calls = null, t = stringsFor('en')) {
  const n = (x) => Math.round(x).toLocaleString('en-US');
  const tin = Number(usage?.in) || 0;
  const tout = Number(usage?.out) || 0;
  const how = typeof route === 'string' && route ? route : '';
  const list = Array.isArray(calls) ? calls : [];
  const requests = Math.max(Number(usage?.requests) || 0, list.reduce((sum, c) => sum + (Number(c?.requests) || 1), 0));
  if (tin + tout === 0 && requests === 0) return how === 'cache' ? t('cost.cache') : t('cost.draft', how && how !== 'draft' ? how : '');
  // a price of null is a price nobody told us, never a price of nothing
  const cost = typeof usage?.cost === 'number' && usage.cost > 0 ? t('cost.about', usage.cost < 0.01 ? usage.cost.toFixed(4) : usage.cost.toFixed(2))
    : usage?.cost === 0 ? t('cost.free') : t('cost.unknown');
  return `${t('cost.authored', how, n(tin), n(tout), requests > 0 ? n(requests) : '', cost)}${worstCase(list, requests, t)}`;
}

/** The most the requests could have written: every request up to the output limit it carried. */
function worstCase(calls, requests, t) {
  const caps = calls.flatMap((c) => (Number.isFinite(c?.cap) && c.cap > 0 ? Array(Math.max(1, Number(c.requests) || 1)).fill(c.cap) : []));
  if (caps.length === 0) return '';
  const top = Math.max(...caps);
  const extra = Math.max(0, requests - caps.length);   // requests the calls do not account for are counted at the highest limit
  const most = caps.reduce((sum, c) => sum + c, 0) + extra * top;
  return t('cost.worst', most.toLocaleString('en-US'), top.toLocaleString('en-US'), !caps.every((c) => c === top));
}

/**
 * The effective root attributes for a set of settings.
 * @param {Settings} settings
 * @returns {{ theme: string|null, motion: string|null, quality: string }} null means "leave it to the system"
 */
export function rootAttrs(settings) {
  return { theme: settings.theme === 'auto' ? null : settings.theme, motion: settings.motion === 'auto' ? null : settings.motion, quality: settings.quality };
}
