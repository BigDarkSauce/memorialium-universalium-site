/**
 * Pattern B3, evidence map: the checker of a mu-evid/1 model (FORM.md "Rules"). Pure.
 *
 *   evidenceFaults(model, blocks) -> [{ code, id, message }]   empty when the map stands
 *
 * `blocks` are the source's blocks ({ i, text }); every quote is looked up word for word in its block, with
 * runs of white space taken as one space and nothing else forgiven.
 */
import { normalise } from '../../core/author2/quotes.js';

export const DESIGNS = Object.freeze(['analytic', 'simulation', 'experiment', 'correlational', 'observational', 'example', 'review']);
export const KINDS = Object.freeze(['proposal', 'finding', 'assertion']);
export const RELATIONS = Object.freeze(['supports', 'undermines', 'qualifies', 'depends-on']);
export const EFFECTS = Object.freeze(['weakens', 'bounds', 'reverses']);
/** A map whose deepest chain is shorter than this, or whose busiest claim holds more than STAR_SHARE of the links, is a star. */
export const MIN_DEPTH = 3;
export const STAR_SHARE = 0.6;

const list = (v) => (Array.isArray(v) ? v : []);
// One normalisation for quote and block alike (typography, never words): the pipeline's (review HIGH 3).
const squash = (s) => normalise(s);

/** Is this quote, word for word, in its block? */
export function quoteFound(blocks, quote, { anyBlock = false } = {}) {
  if (!quote || typeof quote.text !== 'string' || !Number.isInteger(quote.block)) return false;
  const needle = squash(quote.text);
  if (anyBlock) return needle.length >= 3 && list(blocks).some((x) => squash(x.text).includes(needle));
  const b = list(blocks).find((x) => x.i === quote.block) ?? list(blocks)[quote.block];
  return Boolean(b && b.i === quote.block && needle.length >= 3 && squash(b.text).includes(needle));
}

/** The numbers in a sentence, as values: "10,24" and "10.24" are one number, ".983" is 0.983. */
export function numbersIn(text) {
  const out = [];
  for (const m of String(text ?? '').matchAll(/(?<![\p{L}\d])(\d+(?:[.,]\d+)?|[.,]\d+)/gu)) out.push(Number(m[1].replace(',', '.')));
  return out;
}

const textsOf = (t) => (t && typeof t === 'object' ? Object.values(t).filter((s) => typeof s === 'string') : []);

function numberFaults(id, sentences, quotes, out) {
  const allowed = new Set(quotes.filter(Boolean).flatMap((q) => numbersIn(q.text)));
  for (const s of sentences) for (const n of numbersIn(s)) {
    if (!allowed.has(n)) out.push({ code: 'evid-number', id, message: `${id}: the number ${n} is in no quote of this item` });
  }
}

/** The longest chain of relations, counted in links (the map has no cycle when the checker passes). */
export function depthOf(model) {
  const out = new Map();
  for (const r of list(model?.relations)) (out.get(r.from) ?? out.set(r.from, []).get(r.from)).push(r.to);
  const memo = new Map();
  const deep = (id, seen) => {
    if (memo.has(id)) return memo.get(id);
    if (seen.has(id)) return Infinity;
    seen.add(id);
    const d = Math.max(0, ...(out.get(id) ?? []).map((t) => 1 + deep(t, seen)));
    seen.delete(id); memo.set(id, d);
    return d;
  };
  return Math.max(0, ...list(model?.claims).map((c) => deep(c.id, new Set())));
}

function structureFaults(m, ids, out) {
  const { claims, methods } = ids;
  for (const c of list(m.claims)) {
    if (!KINDS.includes(c.kind)) out.push({ code: 'evid-kind', id: c.id, message: `${c.id}: a claim is a proposal, a finding or an assertion` });
    if (c.method !== null && c.method !== undefined && !methods.has(c.method)) out.push({ code: 'evid-dangling', id: c.id, message: `${c.id}: no method "${c.method}"` });
    if (c.kind === 'finding' && !methods.has(c.method)) out.push({ code: 'evid-finding-method', id: c.id, message: `${c.id}: a finding says how it was found; otherwise mark it an assertion` });
  }
  for (const x of list(m.methods)) if (!DESIGNS.includes(x.design)) out.push({ code: 'evid-design', id: x.id, message: `${x.id}: design is one of ${DESIGNS.join(', ')}` });
  for (const r of list(m.results)) {
    if (!methods.has(r.method)) out.push({ code: 'evid-result-method', id: r.id, message: `${r.id}: a result needs the method that produced it` });
    if (!claims.has(r.claim)) out.push({ code: 'evid-dangling', id: r.id, message: `${r.id}: no claim "${r.claim}"` });
  }
  for (const l of list(m.limits)) {
    if (!claims.has(l.of)) out.push({ code: 'evid-limit', id: l.id, message: `${l.id}: a limit is attached to the claim it limits` });
    if (!EFFECTS.includes(l.effect)) out.push({ code: 'evid-effect', id: l.id, message: `${l.id}: a limit weakens, bounds or reverses` });
  }
  for (const r of list(m.relations)) {
    if (!RELATIONS.includes(r.type)) out.push({ code: 'evid-type', id: r.id, message: `${r.id}: a relation ${RELATIONS.join(', ')}` });
    if (!claims.has(r.from) || !claims.has(r.to)) out.push({ code: 'evid-dangling', id: r.id, message: `${r.id}: joins a claim that is not on the map` });
    if (!r.quote && r.inference !== true) out.push({ code: 'evid-relation', id: r.id, message: `${r.id}: a relation without a quote is marked as an inference` });
  }
}

function quoteFaults(m, blocks, out, opts) {
  const where = (q) => (opts.anyBlock ? 'in the source' : `in block ${q.block}`);
  const check = (id, q, what = 'quote') => { if (q && !quoteFound(blocks, q, opts)) out.push({ code: 'evid-quote', id, message: `${id}: the ${what} is not, word for word, ${where(q)}` }); };
  for (const c of list(m.claims)) {
    if (!c.quote) out.push({ code: 'evid-quote', id: c.id, message: `${c.id}: every claim stands on a quote` });
    check(c.id, c.quote); list(c.quotes).forEach((q) => check(c.id, q)); check(c.id, c.hedge, 'hedge');
  }
  for (const x of list(m.methods)) { check(x.id, x.quote); check(x.id, x.measureQuote); }
  for (const r of list(m.results)) { if (!r.quote) out.push({ code: 'evid-quote', id: r.id, message: `${r.id}: a result stands on a quote` }); check(r.id, r.quote); }
  for (const l of list(m.limits)) { if (!l.quote) out.push({ code: 'evid-quote', id: l.id, message: `${l.id}: a limit is the document's own` }); check(l.id, l.quote); }
  for (const r of list(m.relations)) check(r.id, r.quote);
}

function meaningFaults(m, byId, out) {
  const methodOf = (c) => byId.methods.get(c.method);
  for (const c of list(m.claims)) {
    if (c.causal && methodOf(c)?.design === 'correlational' && !c.hedge) out.push({ code: 'evid-causal', id: c.id, message: `${c.id}: a causal claim from a correlational design needs the document's own hedge` });
    const own = [c.quote, ...list(c.quotes), methodOf(c)?.quote, ...list(m.results).filter((r) => r.claim === c.id).map((r) => r.quote)];
    numberFaults(c.id, [...textsOf(c.text), ...textsOf(c.short)], own, out);
  }
  for (const r of list(m.results)) numberFaults(r.id, textsOf(r.text), [r.quote], out);
  for (const x of list(m.methods)) numberFaults(x.id, [...textsOf(x.text), ...textsOf(x.measure), ...textsOf(x.sample)], [x.quote, x.measureQuote], out);
  for (const l of list(m.limits)) numberFaults(l.id, textsOf(l.text), [l.quote], out);
  // A relation's words, and the question, may only use numbers some quote of the map states.
  const every = [...list(m.claims).flatMap((c) => [c.quote, ...list(c.quotes)]), ...list(m.methods).flatMap((x) => [x.quote, x.measureQuote]), ...list(m.results).map((r) => r.quote), ...list(m.limits).map((l) => l.quote)];
  for (const r of list(m.relations)) numberFaults(r.id, textsOf(r.text), [r.quote, ...every], out);
  if (m.question) numberFaults('question', textsOf(m.question), every, out);
}

function shapeFaults(m, out) {
  const rels = list(m.relations);
  const touched = new Set(rels.flatMap((r) => [r.from, r.to]));
  for (const c of list(m.claims)) if (!touched.has(c.id)) out.push({ code: 'evid-orphan', id: c.id, message: `${c.id}: a claim joined to nothing is not part of the argument` });
  if (rels.length >= 4) {
    const degree = new Map();
    for (const r of rels) for (const id of [r.from, r.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
    const busiest = Math.max(...degree.values());
    const depth = depthOf(m);
    if (depth === Infinity) out.push({ code: 'evid-cycle', id: '', message: 'the relations go round in a circle' });
    else if (depth < MIN_DEPTH || busiest / rels.length > STAR_SHARE) out.push({ code: 'evid-star', id: '', message: `the map is a star: its deepest chain is ${depth} links (at least ${MIN_DEPTH}) and its busiest claim holds ${busiest} of ${rels.length} links` });
  }
}

/** @returns {{ code: string, id: string, message: string }[]} */
export function evidenceFaults(model, blocks, opts = {}) {
  if (model?.format !== 'mu-evid/1') return [{ code: 'evid-format', id: '', message: 'the model is not mu-evid/1' }];
  const out = [];
  const map = (k) => new Map(list(model[k]).map((x) => [x.id, x]));
  const byId = { claims: map('claims'), methods: map('methods'), results: map('results'), limits: map('limits'), relations: map('relations') };
  const ids = Object.fromEntries(Object.entries(byId).map(([k, v]) => [k, new Set(v.keys())]));
  structureFaults(model, ids, out);
  quoteFaults(model, blocks, out, { anyBlock: opts.anyBlock === true });
  meaningFaults(opts.question ? { ...model, question: opts.question } : model, byId, out);
  shapeFaults(model, out);
  return out;
}
