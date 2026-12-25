/**
 * Pattern B8: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * A model fills the levels, parts, sites, claims, nodes and words; it never writes a size. The geometry comes
 * only from a compiled structure part measured at authoring time (tools/b8-geometry.mjs) and is handed in as
 * `unit.geometry`; without it the unit is refused, so no atlas is ever drawn from asserted sizes. The whole check
 * then runs against the unit's own text. Nothing a model writes is executed.
 *
 *   FILL                           { id: 'B8', prompt: 'prompts/fill-B8.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, hash?, geometry }
 *   specOf(lesson)                 -> the spec a lesson was (or could have been) built from
 */
import { validateB8Lesson } from './lesson.js';
import { FORMAT as ATLAS } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const copy = (v) => JSON.parse(JSON.stringify(v));
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));

export const FILL = Object.freeze({
  id: 'B8',
  prompt: 'prompts/fill-B8.md',
  schema: Object.freeze({
    type: 'object',
    required: ['part', 'levels', 'parts', 'sites', 'claims', 'nodes', 'strings'],
    properties: {
      part: { type: 'string' }, levels: { type: 'array' }, parts: { type: 'array' }, sites: { type: 'array' }, units: { type: 'object' },
      claims: { type: 'array' }, nodes: { type: 'array' }, questions: { type: 'array' }, strings: { type: 'object' }, attribution: { type: 'object' },
    },
  }),
});

function hashOf(text) {
  let h = 0xcbf29ce484222325n;
  for (const ch of String(text)) { h ^= BigInt(ch.codePointAt(0)); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; }
  return h.toString(16).padStart(16, '0');
}

export function specOf(lesson) {
  const m = lesson.model;
  return { part: m.part, levels: copy(m.levels), parts: copy(m.parts), sites: copy(m.sites), units: copy(m.units), claims: copy(lesson.know.nodes), nodes: copy(lesson.reason.nodes), questions: copy(lesson.reason.questions), strings: copy(lesson.strings), attribution: copy(lesson.attribution) };
}

export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b8-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  if (!isObj(unit?.geometry) || unit.geometry.part !== spec.part) return { faults: [{ code: 'b8-spec', id: '', message: `no measured geometry of part "${String(spec.part)}" was handed in: an atlas is drawn only from a compiled structure` }] };
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'b8-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const lesson = {
    format: 'mu-lesson/2', id: `b8-${hash.slice(0, 8)}-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title }, attribution: unit.attribution /* the document's, never the model's */, pattern: { id: 'B8' },
    model: { format: ATLAS, part: spec.part, levels: list(spec.levels), parts: list(spec.parts), sites: list(spec.sites), units: spec.units ?? { en: 'nm', ru: 'нм' }, geometry: copy(unit.geometry) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings, lang,
  };
  const faults = validateB8Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
