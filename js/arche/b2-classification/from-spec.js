/**
 * Pattern B2: a model's typed spec (prompts/fill-B2.md) becomes a mu-lesson/2 lesson, or faults. Pure.
 *
 *   fromSpec(spec, unit, { lang }) -> { lesson, dropped } | { faults, dropped }
 *
 * Nothing in the spec is trusted. Every quote is found word for word in a block of `unit.blocks`, or the part
 * goes, with its reason, into `dropped`; a sentence with a link, a DOI or a citation goes the same way; only
 * typed fields are copied; numbers come from the spec's numbers, which the checker then finds in the quotes.
 * Items are the document's own named examples only (basis "stated"): a model never invents a specimen.
 * The classes are then computed from the criteria and the whole matrix is checked (check.js).
 */
import { classFaults } from './check.js';
import { ID } from './roles.js';
import { CITATION } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const squash = (s) => normalise(s);
/** Each block's page (its `loc`), by block number: the claims' anchors (host.js) read it. */
const pagesOf = (blocks) => Object.fromEntries(list(blocks).filter((b) => b?.loc !== undefined).map((b) => [String(b.i), b.loc]));
const ID_RE = /^[a-z][a-z0-9.-]{0,40}$/;
const FORBIDDEN = CITATION;
const MAX_TEXT = 200;
const num = (v) => typeof v === 'number' && Number.isFinite(v);

const named = { type: 'object', required: ['id', 'name', 'quote'], properties: { id: { type: 'string' }, name: { type: 'string', maxLength: 60 }, quote: { type: 'string' } } };
export const FILL = Object.freeze({
  id: ID,
  prompt: 'prompts/fill-B2.md',
  schema: Object.freeze({
    type: 'object',
    required: ['question', 'cols', 'rows', 'classes', 'items'],
    properties: {
      question: { type: 'string', maxLength: 200 },
      cols: { type: 'object', required: ['attr', 'name', 'unit', 'bands'], properties: { attr: { type: 'string' }, name: { type: 'string' }, unit: { type: 'string', maxLength: 8 }, bands: { type: 'array', minItems: 2, maxItems: 6, items: { ...named, required: ['id', 'name', 'min', 'max', 'quote'], properties: { ...named.properties, min: { type: 'number' }, max: { type: 'number' }, minExcl: { type: 'boolean' }, maxIncl: { type: 'boolean' } } } } } },
      rows: { type: 'object', required: ['attr', 'name', 'values'], properties: { attr: { type: 'string' }, name: { type: 'string' }, values: { type: 'array', minItems: 2, maxItems: 4, items: { ...named, properties: { ...named.properties, clue: { type: 'string', maxLength: 40 } } } } } },
      classes: { type: 'array', minItems: 2, maxItems: 16, items: { ...named, required: ['id', 'name', 'col', 'row', 'quote'], properties: { ...named.properties, col: { type: 'string' }, row: { type: 'string' } } } },
      edges: { type: 'array', maxItems: 6, items: { type: 'object', required: ['id', 'at', 'owner', 'text'], properties: { id: { type: 'string' }, at: { type: 'number' }, owner: { type: 'string' }, text: { type: 'string' }, quote: { type: ['string', 'null'] } } } },
      items: { type: 'array', maxItems: 16, items: { ...named, required: ['id', 'name', 'col', 'row', 'quote'], properties: { ...named.properties, col: { type: 'string', description: 'the band the document puts it in' }, row: { type: 'string' }, class: { type: ['string', 'null'] } } } },
      boundaries: { type: 'array', maxItems: 6, items: { type: 'object', required: ['id', 'item', 'text'], properties: { decides: { enum: ['cols', 'rows', 'clue', null] }, text: { type: 'string' }, quote: { type: ['string', 'null'] } } } },
      mistakes: { type: 'array', maxItems: 4, items: { type: 'object', required: ['id', 'item', 'wrong', 'text', 'quote'] } },
    },
  }),
});

function locate(blocks, text) {
  const needle = squash(text);
  if (needle.length < 8) return null;
  const b = list(blocks).find((x) => squash(x.text).includes(needle));
  return b ? { block: b.i, text: needle } : null;
}

const clean = (s) => (typeof s === 'string' ? squash(s).slice(0, MAX_TEXT) : '');
const bad = (raw) => Object.entries(raw ?? {}).some(([k, v]) => typeof v === 'string' && k !== 'quote' && FORBIDDEN.test(v));

/** Keep a part only with a clean id, no forbidden sentence and, when `needQuote`, a quote found word for word. */
function take(items, keep, dropped, what, { needQuote = true, blocks } = {}) {
  const out = [];
  for (const raw of list(items)) {
    const id = String(raw?.id ?? '');
    if (!ID_RE.test(id)) { dropped.push({ id, reason: `${what}: an id is lower case letters, digits, dots and dashes` }); continue; }
    if (bad(raw)) { dropped.push({ id, reason: `${what}: carries a link, a DOI or a citation` }); continue; }
    const q = raw.quote ? locate(blocks, raw.quote) : null;
    if (needQuote && !q) { dropped.push({ id, reason: `${what}: its quote is not, word for word, in the unit` }); continue; }
    const r = keep(raw, id, q);
    if (r.reason) dropped.push({ id, reason: `${what}: ${r.reason}` }); else out.push(r.item);
  }
  return out;
}

function buildModel(spec, blocks, lang, dropped) {
  const tx = (s) => ({ [lang]: clean(s) });
  const o = { blocks };
  const bands = take(spec.cols?.bands, (r, id, quote) => (num(r.min) && num(r.max) && r.min < r.max
    ? { item: { id, name: tx(r.name), min: r.min, max: r.max, ...(r.minExcl ? { minExcl: true } : {}), ...(r.maxIncl ? { maxIncl: true } : {}), quote } }
    : { reason: 'a band has two numbers, min below max' }), dropped, 'band', o);
  const values = take(spec.rows?.values, (r, id, quote) => ({ item: { id, name: tx(r.name), clue: tx(r.clue), quote } }), dropped, 'row', o);
  const bandIds = new Set(bands.map((b) => b.id)); const rowIds = new Set(values.map((v) => v.id));
  const classes = take(spec.classes, (r, id, quote) => (bandIds.has(r.col) && rowIds.has(r.row) ? { item: { id, name: tx(r.name), col: r.col, row: r.row, quote } } : { reason: 'its column or row did not stand' }), dropped, 'class', o);
  const items = take(spec.items, (r, id, quote) => (bandIds.has(r.col) && rowIds.has(r.row)
    ? { item: { id, basis: 'stated', name: tx(r.name), values: { [spec.cols.attr]: { band: r.col }, [spec.rows.attr]: r.row }, quote, ...(r.class ? { class: r.class } : {}) } }
    : { reason: 'its column or row did not stand' }), dropped, 'item', o);
  const itemIds = new Set(items.map((i) => i.id));
  const edges = take(spec.edges, (r, id, quote) => (num(r.at) && bandIds.has(r.owner) ? { item: { id, at: r.at, owner: r.owner, resolved: Boolean(quote), text: tx(r.text), ...(quote ? { quote } : {}) } } : { reason: 'an edge names a number and a band' }), dropped, 'edge', { blocks, needQuote: false });
  const boundaries = take(spec.boundaries, (r, id, quote) => (itemIds.has(r.item) ? { item: { id, item: r.item, decides: quote ? r.decides ?? null : null, resolved: Boolean(quote && r.decides), text: tx(r.text), ...(quote ? { quote } : {}) } } : { reason: 'its item did not stand' }), dropped, 'boundary', { blocks, needQuote: false });
  const mistakes = take(spec.mistakes, (r, id, quote) => (itemIds.has(r.item) ? { item: { id, item: r.item, wrong: r.wrong, text: tx(r.text), quote } } : { reason: 'its item did not stand' }), dropped, 'mistake', o);
  return { format: 'mu-class/1', cols: { attr: spec.cols?.attr, name: tx(spec.cols?.name), unit: clean(spec.cols?.unit), min: Math.min(...bands.map((b) => b.min)), max: Math.max(...bands.map((b) => b.max)), bands }, rows: { attr: spec.rows?.attr, name: tx(spec.rows?.name), values }, classes, edges, items, boundaries, mistakes };
}

/** One step per band, then the boundary cases and mistakes: the plainest honest reveal of a filled matrix. */
function stepsOf(model, lang) {
  const steps = list(model.cols.bands).map((b, k) => ({
    id: `s${k + 1}`, show: [b.id, ...model.classes.filter((c) => c.col === b.id).map((c) => c.id), ...model.items.filter((i) => i.values[model.cols.attr]?.band === b.id).map((i) => i.id)],
    card: { title: { [lang]: b.name[lang] }, body: { [lang]: model.classes.filter((c) => c.col === b.id).map((c) => c.name[lang]).join(', ') } }, quotes: [b.quote],
  }));
  const rest = [...model.edges, ...model.boundaries, ...model.mistakes];
  if (rest.length) steps.push({ id: `s${steps.length + 1}`, show: rest.map((x) => x.id), card: { title: { [lang]: '…' }, body: { [lang]: rest.map((x) => x.text[lang]).join(' ') } }, quotes: rest.map((x) => x.quote).filter(Boolean) });
  return steps;
}

/**
 * @param {object} spec @param {{ id: string, title?: string, blocks: object[], hash?: string }} unit
 * @param {{ lang?: 'en'|'ru' }} [opts]
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  const dropped = [];
  if (!spec || typeof spec !== 'object' || !spec.cols || !spec.rows) return { faults: [{ code: 'class-spec', id: '', message: 'the spec has no columns or rows' }], dropped };
  const model = buildModel(spec, unit?.blocks, lang, dropped);
  const faults = classFaults(model, unit?.blocks);
  if (faults.length) return { faults, dropped };
  const lesson = {
    format: 'mu-lesson/2', id: `b2-${String(unit?.id ?? 'unit').replace(/[^a-z0-9.-]/gi, '-').toLowerCase()}`,
    title: { [lang]: clean(unit?.title) }, lang, languages: [lang], source: { unit: unit?.id ?? null, hash: unit?.hash ?? null, pages: unit?.pages ?? pagesOf(unit?.blocks) },
    pattern: { id: ID }, question: { [lang]: FORBIDDEN.test(String(spec.question)) ? '' : clean(spec.question) },
    model, steps: stepsOf(model, lang),
  };
  return { lesson, dropped };
}
