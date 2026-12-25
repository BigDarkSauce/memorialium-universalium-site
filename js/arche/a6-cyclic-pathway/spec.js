/**
 * Pattern A6: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure. The model
 * fills only the spec; this builds the lesson around it and runs the whole check against the unit's own text, so
 * a spec whose ring does not close, whose steps lose the element, whose stated totals the count does not give,
 * or that carries a link or citation is refused with its faults. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'A6', prompt: 'prompts/fill-A6.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateA6Lesson } from './lesson.js';
import { FORMAT as CYCLE } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['species', 'currencies', 'steps', 'behaviours']);

export const FILL = Object.freeze({
  id: 'A6',
  prompt: 'prompts/fill-A6.md',
  schema: Object.freeze({
    type: 'object',
    required: ['element', 'basis', 'carrier', 'species', 'steps', 'claims', 'nodes', 'strings'],
    properties: {
      element: { type: 'string' }, basis: { type: 'integer' }, carrier: { type: 'string' }, species: { type: 'array' }, currencies: { type: 'array' },
      steps: { type: 'array' }, behaviours: { type: 'array' },
      claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' }, attribution: { type: 'object' },
    },
  }),
});

function hashOf(text) {
  let h = 0xcbf29ce484222325n;
  for (const ch of String(text)) { h ^= BigInt(ch.codePointAt(0)); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; }
  return h.toString(16).padStart(16, '0');
}

const copy = (v) => JSON.parse(JSON.stringify(v));

export function specOf(lesson) {
  const m = lesson.model;
  return {
    element: m.element, basis: m.basis, carrier: m.carrier, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, copy(list(m[k]))])),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings), attribution: copy(lesson.attribution),
  };
}

export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'a6-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'a6-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `a6-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    // The attribution is the document's (the unit's), never the model's: a spec's own is not read.
    attribution: unit.attribution,
    pattern: { id: 'A6' },
    model: { format: CYCLE, element: spec.element, basis: spec.basis, carrier: spec.carrier, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateA6Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
