/**
 * Pattern B6: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose quotes are not in the unit, whose slips' consequences the simulator does not
 * reproduce, or that carries a link is refused with its faults. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'B6', prompt: 'prompts/fill-B6.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateB6Lesson } from './lesson.js';
import { FORMAT as PROC } from './model.js';
import { CITATION, citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const LINK = CITATION;
// A claim's quote takes the unit text's typography (never its words), so it is compared like with like.
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const MODEL_KEYS = Object.freeze(['items', 'surfaces', 'conditions', 'procedures', 'steps', 'faults']);

export const FILL = Object.freeze({
  id: 'B6',
  prompt: 'prompts/fill-B6.md',
  schema: Object.freeze({
    type: 'object',
    required: ['procedures', 'steps', 'claims', 'nodes', 'strings'],
    properties: {
      items: { type: 'array' }, surfaces: { type: 'array' }, conditions: { type: 'array' }, procedures: { type: 'array' },
      steps: { type: 'array' }, faults: { type: 'array' }, claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' },
    },
  }),
});

function strings(value, path = '', out = []) {
  if (typeof value === 'string') out.push([path, value]);
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out));
  else if (isObj(value)) for (const [k, v] of Object.entries(value)) strings(v, path ? `${path}.${k}` : k, out);
  return out;
}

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
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b6-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  // A citation-like fragment the unit itself states (a source named in the text) is content; a link never is.
  const links = citedPaths(spec, { allowedText: unit.text }).map((p) => [p]);
  if (links.length) return { faults: links.map(([p]) => ({ code: 'b6-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const lesson = {
    format: 'mu-lesson/2', id: `b6-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash: unit.hash ?? hashOf(unit.text), unit: unit.title },
    pattern: { id: 'B6' },
    model: { format: PROC, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  // The unit's text in the same typography as the quotes (each line normalised; words unchanged).
  const faults = validateB6Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
