/**
 * Pattern B5: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose passage or quotes are not in the unit, whose spans are not in the passage,
 * whose stated scheme disagrees with its rhyme marks, or that carries a link or a citation is refused with its
 * faults. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'B5', prompt: 'prompts/fill-B5.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateB5Lesson } from './lesson.js';
import { FORMAT as READ } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const MODEL_KEYS = Object.freeze(['passage', 'devices', 'frames', 'annotations', 'readings']);
// A claim's quote, and the passage, take the unit text's typography (never its words): compared like with like.
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));
const passageOf = (p) => (isObj(p) ? { ...p, stanzas: list(p.stanzas).map((st) => list(st).map((l) => (typeof l === 'string' ? normalise(l) : l))) } : p);

export const FILL = Object.freeze({
  id: 'B5',
  prompt: 'prompts/fill-B5.md',
  schema: Object.freeze({
    type: 'object',
    required: ['passage', 'devices', 'frames', 'annotations', 'readings', 'claims', 'nodes', 'strings'],
    properties: {
      passage: { type: 'object' }, devices: { type: 'array' }, frames: { type: 'array' }, annotations: { type: 'array' }, readings: { type: 'array' },
      claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' },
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
    ...Object.fromEntries(MODEL_KEYS.map((k) => [k, copy(lesson.model[k] ?? (k === 'passage' ? {} : []))])),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings),
    ...(lesson.attribution ? { attribution: copy(lesson.attribution) } : {}),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b5-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  // A citation-like fragment the unit itself states is content; a link or a citation a model adds never is.
  const links = citedPaths(spec, { allowedText: unit.text });
  if (links.length) return { faults: links.map((p) => ({ code: 'b5-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const lesson = {
    format: 'mu-lesson/2', id: `b5-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash: unit.hash ?? hashOf(unit.text), unit: unit.title },
    // The attribution is the document's (the unit's), never the model's: a spec's own is not read.
    ...(isObj(unit.attribution) ? { attribution: unit.attribution } : {}),
    pattern: { id: 'B5' },
    model: { format: READ, ...Object.fromEntries(MODEL_KEYS.map((k) => [k, k === 'passage' ? passageOf(spec.passage) : list(spec[k])])) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateB5Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
