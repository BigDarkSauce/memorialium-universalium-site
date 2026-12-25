/**
 * Pattern A3: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose numbers no quote states, whose calculations do not give their values, whose
 * stated budget the model does not reproduce, or that carries a link or citation is refused with its faults.
 * Nothing a model writes is executed.
 *
 *   FILL                           { id: 'A3', prompt: 'prompts/fill-A3.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateA3Lesson } from './lesson.js';
import { FORMAT as STOCK } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
// A claim's quote takes the unit text's typography (never its words), so it is compared like with like.
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['time', 'stocks', 'flows', 'behaviours']);

export const FILL = Object.freeze({
  id: 'A3',
  prompt: 'prompts/fill-A3.md',
  schema: Object.freeze({
    type: 'object',
    required: ['time', 'stocks', 'flows', 'claims', 'nodes', 'strings'],
    properties: {
      time: { type: 'object' }, stocks: { type: 'array' }, flows: { type: 'array' }, behaviours: { type: 'array' },
      claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' }, attribution: { type: 'object' },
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
    time: copy(lesson.model.time), ...Object.fromEntries(MODEL_KEYS.filter((k) => k !== 'time').map((k) => [k, copy(list(lesson.model[k]))])),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings), attribution: copy(lesson.attribution),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string, attribution?: object }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'a3-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  // A citation-like fragment the unit itself states (a source named in the text) is content; a link never is.
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'a3-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `a3-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    // The attribution is the document's (the unit's), never the model's: a spec's own is not read.
    attribution: unit.attribution,
    pattern: { id: 'A3' },
    model: { format: STOCK, time: spec.time, ...Object.fromEntries(MODEL_KEYS.filter((k) => k !== 'time').map((k) => [k, list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  // The unit's text in the same typography as the quotes (each line normalised; words unchanged).
  const faults = validateA3Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
