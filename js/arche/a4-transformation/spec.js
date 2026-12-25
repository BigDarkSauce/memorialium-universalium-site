/**
 * Pattern A4: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose numbers no quote states, whose reaction does not balance, whose steps do not
 * conserve, whose stated result the run does not reproduce, or that carries a link or citation is refused with
 * its faults. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'A4', prompt: 'prompts/fill-A4.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateA4Lesson } from './lesson.js';
import { FORMAT as CONSERVE } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['species', 'reactions', 'inputs', 'streams', 'steps', 'behaviours']);

export const FILL = Object.freeze({
  id: 'A4',
  prompt: 'prompts/fill-A4.md',
  schema: Object.freeze({
    type: 'object',
    required: ['element', 'species', 'reactions', 'inputs', 'streams', 'steps', 'claims', 'nodes', 'strings'],
    properties: {
      unit: { type: 'string' }, element: { type: 'string' }, species: { type: 'array' }, reactions: { type: 'array' }, inputs: { type: 'array' },
      streams: { type: 'array' }, steps: { type: 'array' }, behaviours: { type: 'array' },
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
  return {
    unit: lesson.model.unit, element: lesson.model.element, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, copy(list(lesson.model[k]))])),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings), attribution: copy(lesson.attribution),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string, attribution?: object }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'a4-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'a4-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `a4-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    // The attribution is the document's (the unit's), never the model's: a spec's own is not read.
    attribution: unit.attribution,
    pattern: { id: 'A4' },
    model: { format: CONSERVE, unit: spec.unit ?? 'g', element: spec.element, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateA4Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
