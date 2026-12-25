/**
 * Pattern A12: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose quotes are not in the unit, whose steps do not follow by their named rules,
 * whose worked example does not compute or close, or that carries a link or citation is refused with its faults.
 * Nothing a model writes is executed: expressions are parsed by the safe expression language and evaluated.
 *
 *   FILL                           { id: 'A12', prompt: 'prompts/fill-A12.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateA12Lesson } from './lesson.js';
import { FORMAT as DERIV } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));

export const FILL = Object.freeze({
  id: 'A12',
  prompt: 'prompts/fill-A12.md',
  schema: Object.freeze({
    type: 'object',
    required: ['symbols', 'lines', 'results', 'claims', 'nodes', 'strings'],
    properties: {
      symbols: { type: 'object' }, lines: { type: 'array' }, results: { type: 'array' }, example: { type: 'object' },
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
  const m = lesson.model;
  return {
    symbols: copy(m.symbols), lines: copy(list(m.lines)), results: copy(list(m.results)), ...(m.example ? { example: copy(m.example) } : {}),
    claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)), questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings),
  };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string, hash?: string }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'a12-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths(spec, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'a12-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `a12-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    attribution: isObj(unit.attribution) ? unit.attribution : { en: unit.title, ru: unit.title },
    pattern: { id: 'A12' },
    model: { format: DERIV, symbols: isObj(spec.symbols) ? spec.symbols : {}, lines: list(spec.lines), results: list(spec.results), ...(isObj(spec.example) ? { example: spec.example } : {}) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateA12Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
