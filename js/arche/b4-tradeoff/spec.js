/**
 * Pattern B4: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose quotes are not in the unit, whose cells rest on no claim, whose stated
 * conclusion its own weighting does not give, or that carries a link or citation is refused with its faults.
 * Nothing a model writes is executed, and B4 never adds a winner the spec's document does not state.
 *
 *   FILL                           { id: 'B4', prompt: 'prompts/fill-B4.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateB4Lesson } from './lesson.js';
import { FORMAT as TRADE } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['options', 'criteria', 'stakeholders', 'cells', 'effects', 'weightings', 'conclusions']);

export const FILL = Object.freeze({
  id: 'B4',
  prompt: 'prompts/fill-B4.md',
  schema: Object.freeze({
    type: 'object',
    required: ['options', 'criteria', 'cells', 'claims', 'nodes', 'strings'],
    properties: {
      options: { type: 'array' }, criteria: { type: 'array' }, stakeholders: { type: 'array' }, cells: { type: 'array' }, effects: { type: 'array' },
      weightings: { type: 'array' }, conclusions: { type: 'array' }, claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' },
    },
  }),
});

/** A short, stable hash of a text (FNV-1a, 64 bits as hex): which text the lesson was built from. */
function hashOf(text) {
  let h = 0xcbf29ce484222325n;
  for (const ch of String(text)) { h ^= BigInt(ch.codePointAt(0)); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; }
  return h.toString(16).padStart(16, '0');
}

const copy = (v) => JSON.parse(JSON.stringify(v));

export function specOf(lesson) {
  return {
    ...Object.fromEntries(MODEL_KEYS.map((k) => [k, copy(list(lesson.model[k]))])),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b4-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths(spec, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'b4-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `b4-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    pattern: { id: 'B4' },
    model: { format: TRADE, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateB4Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
