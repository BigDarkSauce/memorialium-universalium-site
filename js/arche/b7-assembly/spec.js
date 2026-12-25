/**
 * Pattern B7: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose numbers no quote states, whose steps wait for one another in a circle, which
 * leaves a part unplaced or a wire unjoined, whose stated readings the simulator does not reproduce, or that
 * carries a link or citation is refused with its faults. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'B7', prompt: 'prompts/fill-B7.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateB7Lesson } from './lesson.js';
import { FORMAT as ASSEMBLY } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['circuits', 'cases', 'behaviours']);

export const FILL = Object.freeze({
  id: 'B7',
  prompt: 'prompts/fill-B7.md',
  schema: Object.freeze({
    type: 'object',
    required: ['circuits', 'cases', 'assembly', 'claims', 'nodes', 'strings'],
    properties: {
      circuits: { type: 'array' }, cases: { type: 'array' }, assembly: { type: 'object' }, behaviours: { type: 'array' },
      claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' },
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
    ...Object.fromEntries(MODEL_KEYS.map((k) => [k, copy(list(lesson.model[k]))])), assembly: copy(lesson.model.assembly),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string, attribution?: object }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b7-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'b7-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `b7-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    // The attribution is the document's own licence line, recorded with the unit; a model never writes it.
    attribution: unit.attribution,
    pattern: { id: 'B7' },
    model: { format: ASSEMBLY, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, list(spec[k])])), assembly: spec.assembly },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateB7Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
