/**
 * Pattern B3: a model's typed spec (prompts/fill-B3.md) becomes a mu-lesson/2 lesson, or faults. Pure.
 *
 *   fromSpec(spec, unit, { lang }) -> { lesson, dropped } | { faults, dropped }
 *
 * Nothing in the spec is trusted: every quote is found word for word in a block of `unit.blocks` or the item
 * goes, with its reason, into `dropped`; a sentence carrying a link, a DOI or a citation goes the same way
 * (models never emit them); only typed fields are copied. Then the whole map is checked (check.js).
 */
import { evidenceFaults, DESIGNS, KINDS, RELATIONS, EFFECTS } from './check.js';
import { ID } from './roles.js';
import { CITATION } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const squash = (s) => normalise(s);
/** Each block's page (its `loc`), by block number: the claims' anchors (host.js) read it. */
const pagesOf = (blocks) => Object.fromEntries(list(blocks).filter((b) => b?.loc !== undefined).map((b) => [String(b.i), b.loc]));
const ID_RE = /^[a-z][a-z0-9.-]{0,40}$/;
const FORBIDDEN = CITATION;
const MAX_TEXT = 400;

export const FILL = Object.freeze({
  id: ID,
  prompt: 'prompts/fill-B3.md',
  schema: Object.freeze({
    type: 'object',
    required: ['question', 'methods', 'claims', 'results', 'limits', 'relations'],
    properties: {
      question: { type: 'string', maxLength: 200 },
      methods: { type: 'array', maxItems: 8, items: { type: 'object', required: ['id', 'design', 'text', 'quote'], properties: { id: { type: 'string' }, design: { enum: [...DESIGNS] }, text: { type: 'string' }, sample: { type: ['string', 'null'] }, measure: { type: ['string', 'null'] }, quote: { type: 'string' }, measureQuote: { type: ['string', 'null'] } } } },
      claims: { type: 'array', maxItems: 16, items: { type: 'object', required: ['id', 'kind', 'text', 'short', 'quote'], properties: { id: { type: 'string' }, kind: { enum: [...KINDS] }, causal: { type: 'boolean' }, method: { type: ['string', 'null'] }, short: { type: 'string', maxLength: 40 }, text: { type: 'string' }, quote: { type: 'string' }, quotes: { type: 'array', maxItems: 3, items: { type: 'string' } }, hedge: { type: ['string', 'null'] } } } },
      results: { type: 'array', maxItems: 16, items: { type: 'object', required: ['id', 'method', 'claim', 'text', 'quote'] } },
      limits: { type: 'array', maxItems: 12, items: { type: 'object', required: ['id', 'of', 'effect', 'text', 'quote'], properties: { effect: { enum: [...EFFECTS] } } } },
      relations: { type: 'array', maxItems: 24, items: { type: 'object', required: ['id', 'from', 'to', 'type'], properties: { type: { enum: [...RELATIONS] }, quote: { type: ['string', 'null'] } } } },
    },
  }),
});

/** The block that holds this quote word for word, as { block, text }, or null. */
function locate(blocks, text) {
  const needle = squash(text);
  if (needle.length < 12) return null;
  const b = list(blocks).find((x) => squash(x.text).includes(needle));
  return b ? { block: b.i, text: needle } : null;
}

const clean = (s) => (typeof s === 'string' ? squash(s).slice(0, MAX_TEXT) : null);
const bad = (s) => typeof s === 'string' && FORBIDDEN.test(s);

function take(items, keep, dropped, what) {
  const out = [];
  for (const raw of list(items)) {
    const id = String(raw?.id ?? '');
    if (!ID_RE.test(id)) { dropped.push({ id, reason: `${what}: an id is lower case letters, digits, dots and dashes` }); continue; }
    const texts = Object.entries(raw).filter(([k, v]) => typeof v === 'string' && !['id', 'quote', 'hedge'].includes(k)).map(([, v]) => v);
    if (texts.some(bad)) { dropped.push({ id, reason: `${what}: carries a link, a DOI or a citation` }); continue; }
    const r = keep(raw, id);
    if (r.reason) dropped.push({ id, reason: `${what}: ${r.reason}` }); else out.push(r.item);
  }
  return out;
}

function buildModel(spec, blocks, lang, dropped) {
  const tx = (s) => ({ [lang]: clean(s) });
  const quoted = (raw, fn) => { const q = locate(blocks, raw.quote); return q ? { item: fn(q) } : { reason: 'its quote is not, word for word, in the unit' }; };
  const methods = take(spec.methods, (r, id) => quoted(r, (q) => {
    const mq = r.measureQuote ? locate(blocks, r.measureQuote) : null;
    return { id, design: r.design, text: tx(r.text), sample: r.sample ? tx(r.sample) : null, measure: r.measure ? tx(r.measure) : null, quote: q, ...(mq ? { measureQuote: mq } : {}) };
  }), dropped, 'method');
  const mids = new Set(methods.map((m) => m.id));
  const claims = take(spec.claims, (r, id) => quoted(r, (q) => {
    const method = mids.has(r.method) ? r.method : null;
    if (r.method && !method) dropped.push({ id, reason: 'claim: its method did not stand, so it is kept as asserted' });
    const hedge = r.hedge ? locate(blocks, r.hedge) : null;
    const more = list(r.quotes).map((s) => locate(blocks, s)).filter(Boolean);
    return { id, kind: r.kind === 'finding' && !method ? 'assertion' : r.kind, causal: r.causal === true, method, short: tx(r.short), text: tx(r.text), quote: q, ...(more.length ? { quotes: more } : {}), ...(hedge ? { hedge } : {}) };
  }), dropped, 'claim');
  const cids = new Set(claims.map((c) => c.id));
  const results = take(spec.results, (r, id) => (cids.has(r.claim) && mids.has(r.method) ? quoted(r, (q) => ({ id, method: r.method, claim: r.claim, text: tx(r.text), quote: q })) : { reason: 'its claim or its method is not on the map' }), dropped, 'result');
  const limits = take(spec.limits, (r, id) => (cids.has(r.of) ? quoted(r, (q) => ({ id, of: r.of, effect: r.effect, text: tx(r.text), quote: q })) : { reason: 'the claim it limits is not on the map' }), dropped, 'limit');
  const relations = take(spec.relations, (r, id) => {
    if (!cids.has(r.from) || !cids.has(r.to)) return { reason: 'it joins a claim that is not on the map' };
    const q = r.quote ? locate(blocks, r.quote) : null;
    if (r.quote && !q) dropped.push({ id, reason: 'relation: its quote did not verify, so it stands as an inference' });
    return { item: { id, from: r.from, to: r.to, type: r.type, inference: !q, quote: q } };
  }, dropped, 'relation');
  return { format: 'mu-evid/1', methods, claims, results, limits, relations };
}

/**
 * @param {object} spec the filled spec @param {{ id: string, title?: string, blocks: object[], hash?: string }} unit
 * @param {{ lang?: 'en'|'ru' }} [opts]
 * @returns {{ lesson: object, dropped: object[] } | { faults: object[], dropped: object[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  const dropped = [];
  if (!spec || typeof spec !== 'object') return { faults: [{ code: 'evid-spec', id: '', message: 'the spec is not an object' }], dropped };
  const model = buildModel(spec, unit?.blocks, lang, dropped);
  const faults = evidenceFaults(model, unit?.blocks, { question: { [lang]: clean(spec.question) ?? '' } });
  if (faults.length) return { faults, dropped };
  const lesson = {
    format: 'mu-lesson/2', id: `b3-${String(unit?.id ?? 'unit').replace(/[^a-z0-9.-]/gi, '-').toLowerCase()}`,
    title: { [lang]: clean(unit?.title) ?? '' }, lang,
    source: { unit: unit?.id ?? null, hash: unit?.hash ?? null, pages: unit?.pages ?? pagesOf(unit?.blocks) },
    pattern: { id: ID },
    question: { [lang]: bad(spec.question) ? '' : clean(spec.question) ?? '' },
    model,
  };
  return { lesson, dropped };
}
