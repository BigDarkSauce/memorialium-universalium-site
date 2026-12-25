/**
 * Pattern A10: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec (a lifecycle chart, its Russian words, the claims and the nodes); this module
 * builds the lesson and runs the whole check against the unit's own text. A chart's plate needs stored
 * layouts, which only an authoring-time tool with elk can make (tools/lesson-layouts.mjs): a compiled lesson
 * passes `{ layouts }` in the options once that tool has run, and without them the check refuses it with
 * `a10-layout`. Nothing a model writes is executed.
 *
 *   FILL                                      { id: 'A10', prompt: 'prompts/fill-A10.md', schema }
 *   fromSpec(spec, unit, { lang, layouts }) -> { lesson } | { faults }     unit = { id, title, text, hash? }
 *   specOf(lesson)                            -> the spec a lesson was (or could have been) built from
 */
import { validateA10Lesson } from './lesson.js';
import { FORMAT as LIFE } from './model.js';
import { citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));

export const FILL = Object.freeze({
  id: 'A10',
  prompt: 'prompts/fill-A10.md',
  schema: Object.freeze({
    type: 'object',
    required: ['chart', 'words', 'claims', 'nodes', 'strings'],
    properties: {
      chart: { type: 'object' }, words: { type: 'object' }, claims: { type: 'array' }, nodes: { type: 'array' },
      questions: { type: 'array' }, strings: { type: 'object' }, attribution: { type: 'object' },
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
    chart: copy(lesson.model.chart), words: copy(lesson.model.words), claims: copy(list(lesson.know.nodes)), nodes: copy(list(lesson.reason.nodes)),
    questions: copy(list(lesson.reason.questions)), strings: copy(lesson.strings), attribution: copy(lesson.attribution),
  };
}

/** The chart's elements are grounded in the lesson being built: `from.lesson` is rewritten to its id. */
function grounded(chart, id) {
  const c = copy(chart); c.lesson = id;
  const fix = (m) => (isObj(m) && isObj(m.from) ? { ...m, from: { ...m.from, lesson: id } } : m);
  const walk = (s) => {
    s.meta = fix(s.meta);
    for (const [ev, t] of Object.entries(isObj(s.on) ? s.on : {})) s.on[ev] = Array.isArray(t) ? t.map((x) => ({ ...x, meta: fix(x.meta) })) : isObj(t) ? { ...t, meta: fix(t.meta) } : t;
    for (const k of Object.values(isObj(s.states) ? s.states : {})) walk(k);
  };
  walk(c.machine);
  for (const e of Object.values(isObj(c.events) ? c.events : {})) if (isObj(e.from)) e.from = { ...e.from, lesson: id };
  return c;
}

/**
 * @param {object} spec what a model filled (FILL.schema)
 * @param {{ id: string, title: string, text: string, hash?: string, attribution?: object }} unit
 * @param {{ lang?: string, layouts?: object }} [opts]
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en', layouts } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'a10-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  const cited = citedPaths({ ...spec, attribution: undefined }, { allowedText: unit.text });
  if (cited.length) return { faults: cited.map((p) => ({ code: 'a10-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  if (!isObj(spec.chart)) return { faults: [{ code: 'a10-spec', id: 'chart', message: 'the spec has no chart' }] };
  const nodes = list(spec.nodes);
  const hash = unit.hash ?? hashOf(unit.text);
  const id = `a10-${hash.slice(0, 8)}-${unit.id}`;
  const lesson = {
    format: 'mu-lesson/2', id, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash, unit: unit.title },
    // The attribution is the document's (the unit's), never the model's: a spec's own is not read.
    attribution: unit.attribution,
    pattern: { id: 'A10' },
    model: { format: LIFE, chart: grounded(spec.chart, id), words: spec.words, ...(isObj(layouts) ? { layouts } : {}) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions: list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: spec.strings,
    lang,
  };
  const faults = validateA10Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
