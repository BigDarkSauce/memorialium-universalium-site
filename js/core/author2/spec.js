// What a model's answer may carry into a course. A model emits small typed JSON; this module keeps only
// the typed fields, refuses anything that cites (links, DOIs, "et al."), verifies every quote word for
// word in the unit and drops what fails, saying why. Nothing a model returns is ever executed.
import { verifyQuote, normalise } from './quotes.js';
import { CITATION } from './no-citation.js';
import { claimKind, mapShape } from './quality.js';

export const RELATION_TYPES = Object.freeze(['causes', 'enables', 'supports', 'contrasts', 'part-of', 'precedes', 'example-of', 'defines']);
export const LIMITS = Object.freeze({ claims: 12, relations: 16, states: 6, claimWords: 25, phraseWords: 4, labelWords: 6 });
const ID = /^[a-z][a-z0-9-]{0,23}$/;
const CITES = new RegExp(`${CITATION.source}|\\(\\d{4}[a-z]?\\)`, 'iu');

const words = (s) => normalise(s).split(' ').filter(Boolean).length;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v, max) => (Array.isArray(v) ? v.filter(isObj).slice(0, max) : []);
const str = (v) => (typeof v === 'string' ? normalise(v) : '');

function keepQuoted(items, ctx, dropped, shape) {
  const kept = [];
  for (const item of items) {
    const id = String(item.id ?? '').toLowerCase();
    const text = str(item[shape.textField]);
    if (!ID.test(id)) { dropped.push({ id, reason: 'bad-id' }); continue; }
    if (kept.some((k) => k.id === id)) { dropped.push({ id, reason: 'duplicate-id' }); continue; }
    if (!text || words(text) > shape.maxWords) { dropped.push({ id, reason: 'too-long' }); continue; }
    if (CITES.test(text) || CITES.test(str(item.quote))) { dropped.push({ id, reason: 'citation' }); continue; }
    const kind = claimKind(str(item.quote));
    if (kind !== 'prose') { dropped.push({ id, reason: kind }); continue; }
    const found = verifyQuote(ctx.blocks, str(item.quote), ctx.range);
    if (!found.ok) { dropped.push({ id, reason: `quote-${found.reason}` }); continue; }
    const loc = ctx.blocks.find((b) => b.i === found.block)?.loc ?? null;
    kept.push({ id, [shape.textField]: text, quote: str(item.quote), block: found.block, loc });
  }
  return kept;
}

function keepLinks(items, ends, dropped, shape) {
  const kept = [];
  for (const raw of items) {
    const r = { ...raw, from: String(raw.from ?? '').toLowerCase(), to: String(raw.to ?? '').toLowerCase() };
    const key = `${r.from}>${r.to}`;
    if (shape.types && !RELATION_TYPES.includes(r.type)) { dropped.push({ id: key, reason: 'relation-type' }); continue; }
    if (!ends.has(r.from) || !ends.has(r.to)) { dropped.push({ id: key, reason: 'end-dropped' }); continue; }
    if (r.from === r.to) { dropped.push({ id: key, reason: 'self-link' }); continue; }
    if (shape.types) {
      const phrase = str(r.phrase);
      if (!phrase || words(phrase) > LIMITS.phraseWords || CITES.test(phrase)) { dropped.push({ id: key, reason: 'phrase' }); continue; }
      const quote = str(r.quote);
      const quoted = quote && shape.ctx && verifyQuote(shape.ctx.blocks, quote, shape.ctx.range).ok;
      kept.push({ from: r.from, to: r.to, type: r.type, phrase, provenance: quoted ? 'SOURCE' : 'INFERENCE', ...(quoted ? { quote } : {}) });
    } else {
      kept.push({ from: r.from, to: r.to, quote: str(r.quote) });
    }
  }
  return kept;
}

/**
 * A claim map (fallback rungs L1, L3, L4).
 * @param {unknown} json the model's answer
 * @param {{ blocks: { i: number, loc?: number, text: string }[], range: { from: number, to: number } }} ctx
 */
export function readClaimSpec(json, ctx) {
  const dropped = [];
  const j = isObj(json) ? json : {};
  const claims = keepQuoted(list(j.claims, LIMITS.claims), ctx, dropped, { textField: 'text', maxWords: LIMITS.claimWords });
  const relations = keepLinks(list(j.relations, LIMITS.relations), new Set(claims.map((c) => c.id)), dropped, { types: true, ctx });
  const states = keepQuoted(list(j.states, LIMITS.states), ctx, dropped, { textField: 'label', maxWords: LIMITS.labelWords });
  const changes = list(j.transitions, LIMITS.states).filter((t) => verifyQuote(ctx.blocks, str(t.quote), ctx.range).ok);
  const transitions = keepLinks(changes, new Set(states.map((s) => s.id)), dropped, { types: false });
  return { claims, relations, states, transitions, dropped, shape: mapShape(relations), evidence: { states: states.length, transitions: transitions.length, figure: false, claims: claims.length, relations: relations.length, shape: mapShape(relations) } };
}

/**
 * @param {unknown} json @param {string[]} offered pattern ids the ranking allows
 * @returns {{ pattern: string, quotes: string[] } | null}
 */
export function readSelectSpec(json, offered) {
  if (!isObj(json) || typeof json.pattern !== 'string' || !offered.includes(json.pattern)) return null;
  const quotes = Array.isArray(json.quotes) ? json.quotes.filter((q) => typeof q === 'string').slice(0, 4).map(normalise) : [];
  return { pattern: json.pattern, quotes };
}

const NUMBER_NAMES = Object.freeze(['mean', 'sd', 'n', 'se', 'lo', 'hi', 'population']);

/** The digits of a number as the text would write them, with a point or a comma. */
const spelled = (v) => [String(v), String(v).replace('.', ',')];

/**
 * An A7 (sampling machine) spec: what population, which numbers, each with its quote.
 * @param {unknown} json @param {{ blocks: object[], range: object }} ctx
 */
export function readA7Spec(json, ctx) {
  const dropped = [];
  const j = isObj(json) ? json : {};
  const p = isObj(j.population) ? j.population : {};
  const pq = verifyQuote(ctx.blocks, str(p.quote), ctx.range);
  const population = pq.ok && str(p.label) && words(str(p.label)) <= LIMITS.labelWords ? { label: str(p.label), unit: str(p.unit).slice(0, 12), quote: str(p.quote), block: pq.block } : null;
  if (!population) dropped.push({ id: 'population', reason: pq.ok ? 'label' : `quote-${pq.reason}` });
  const numbers = [];
  for (const n of list(j.numbers, 8)) {
    const name = String(n.name ?? '');
    if (!NUMBER_NAMES.includes(name) || !Number.isFinite(n.value)) { dropped.push({ id: name, reason: 'bad-number' }); continue; }
    const quote = str(n.quote);
    const found = verifyQuote(ctx.blocks, quote, ctx.range);
    if (!found.ok) { dropped.push({ id: name, reason: `quote-${found.reason}` }); continue; }
    // Whole numbers only: 5 is not inside "5.5" or "5,000" (a digit after a point or comma continues the number).
    if (!spelled(n.value).some((s) => new RegExp(`(^|[^\\d.,])${s.replace(/[.]/g, '\\.')}(?![\\d]|[.,]\\d)`).test(quote))) { dropped.push({ id: name, reason: 'number-not-in-quote' }); continue; }
    numbers.push({ name, value: n.value, quote, block: found.block });
  }
  return { population, numbers, dropped };
}
