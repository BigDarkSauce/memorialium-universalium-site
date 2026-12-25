/**
 * Pattern B1: from a model's typed spec to a lesson (S6 pipeline, the registry's `fromSpec`). Pure.
 * The model fills only the spec; this module builds the lesson around it and runs the whole check against the
 * unit's own text, so a spec whose quotes are not in the unit, whose dates disagree with its quotes, or that
 * carries a link is refused with its faults. Nothing a model writes is executed.
 *
 *   FILL                          { id: 'B1', prompt: 'prompts/fill-B1.md', schema }
 *   fromSpec(spec, unit, { lang }) -> { lesson } | { faults }     unit = { id, title, text, slide? }
 *   specOf(lesson)                -> the spec a lesson was (or could have been) built from
 */
import { validateB1Lesson } from './lesson.js';
import { FORMAT as CHRON, intervalOf } from './model.js';
import { hostAct } from './acts.js';
import { withActs } from './acts-built.js';
import { CITATION, citedPaths } from '../../core/author2/no-citation.js';
import { normalise } from '../../core/author2/quotes.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const LINK = CITATION;
// A claim's quote takes the unit text's typography (never its words), so it is compared like with like.
const quoted = (claims) => list(claims).map((c) => (isObj(c) && typeof c.quote === 'string' ? { ...c, quote: normalise(c.quote) } : c));

export const FILL = Object.freeze({
  id: 'B1',
  prompt: 'prompts/fill-B1.md',
  schema: Object.freeze({
    type: 'object',
    required: ['span', 'claims', 'events', 'nodes', 'strings'],
    properties: {
      span: { type: 'object' }, claims: { type: 'array' }, actors: { type: 'array' }, events: { type: 'array' },
      relations: { type: 'array' }, sources: { type: 'array' }, nodes: { type: 'array' }, strings: { type: 'object' },
    },
  }),
});

/** Every string anywhere in a value, with its path. */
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

export function specOf(lesson) {
  const m = lesson.model;
  return {
    span: { ...m.span },
    claims: list(lesson.know.nodes).map((n) => ({ ...n })),
    actors: list(m.actors).map((a) => ({ ...a })), events: list(m.events).map((e) => ({ ...e })),
    relations: list(m.relations).map((r) => ({ ...r })), sources: list(m.sources).map((s) => ({ ...s })),
    nodes: list(lesson.reason.nodes).map((n) => ({ ...n })), questions: list(lesson.reason.questions).map((q) => ({ ...q })),
    strings: JSON.parse(JSON.stringify(lesson.strings)),
  };
}

/** The floor a compiled lesson must meet (FORM.md); under it the unit falls to the ladder. Never lowered to pass. */
export const COMPILED_FLOOR = Object.freeze({ events: 5, sources: 1, acts: 2 });

/** What a spec lacks against the floor, as one fault, or none. */
export function thinFaults(spec) {
  const have = { events: list(spec.events).length, sources: list(spec.sources).length, acts: list(spec.nodes).filter((n) => isObj(n?.act)).length };
  const short = Object.entries(COMPILED_FLOOR).filter(([k, min]) => have[k] < min).map(([k, min]) => `${have[k]} ${k.replace(/s$/u, '')}(s) of at least ${min}`);
  return short.length ? [{ code: 'b1-thin', id: '', message: `too thin for a chronology lesson: ${short.join(', ')}` }] : [];
}

const DERIVED = Object.freeze({ en: (y) => `What led to ${y}?`, ru: (y) => `Что привело к ${y} году?` });
const wordCount = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

/**
 * Each question names the years it asks about in its label ("Why 1917?"), so the timeline stands them as
 * columns from the first node on. A label that names none gains the latest year its events state (kept
 * words, the year added) or is replaced when it has no room; the contract says which and why.
 * @returns {{ strings: object, questions: object[], derived: Record<string, object> }}
 */
export function namedQuestions(spec, questions) {
  const span = spec.span ?? {};
  const inSpan = (y) => y >= span.from && y <= span.to;
  const stated = list(spec.events).filter((e) => e?.when?.basis === 'stated').map((e) => intervalOf(e.when)?.from).filter(Number.isFinite);
  const latest = stated.length ? Math.max(...stated) : null;
  const strings = { en: { ...(spec.strings?.en ?? {}) }, ru: { ...(spec.strings?.ru ?? {}) } };
  const derived = {};
  for (const q of questions) {
    const key = `${q.id}.label`;
    const named = (String(strings.en[key] ?? '').match(/\b\d{4}\b/gu) ?? []).map(Number).some(inSpan);
    if (named || latest === null) continue;
    const kept = {};
    for (const lang of ['en', 'ru']) {
      const had = typeof strings[lang][key] === 'string' && strings[lang][key].trim() ? strings[lang][key].trim() : null;
      kept[lang] = had !== null && wordCount(had) < 5;
      strings[lang][key] = kept[lang] ? `${had} (${latest})` : DERIVED[lang](latest);
    }
    derived[q.id] = { years: [latest], derived: true, kept: kept.en && kept.ru, note: 'The question named no year; the latest year its events state was added so the timeline can stand it as a column.' };
  }
  return { strings, derived };
}

/**
 * @param {object} spec what a model filled (FILL.schema) @param {{ id: string, title: string, text: string }} unit
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, { lang = 'en' } = {}) {
  if (!isObj(spec) || FILL.schema.required.some((k) => spec[k] === undefined)) return { faults: [{ code: 'b1-spec', id: '', message: `the spec lacks ${FILL.schema.required.join(', ')}` }] };
  // A citation-like fragment the unit itself states (a source named in the text) is content; a link never is.
  const links = citedPaths(spec, { allowedText: unit.text }).map((p) => [p]);
  if (links.length) return { faults: links.map(([p]) => ({ code: 'b1-spec', id: p, message: `the spec carries a link or a citation at ${p}; a model never writes one` })) };
  const acted = withActs(spec);
  const thin = thinFaults(acted.spec);
  if (thin.length) return { faults: thin };
  spec = acted.spec;
  // A model names an act by its form (place, order, source, anachronism); the room asks it by its type.
  const nodes = list(spec.nodes).map((n) => (isObj(n?.act) ? { ...n, act: hostAct(n.act) } : n));
  const questions = list(spec.questions).length ? spec.questions : [{ id: 'q1', answerNode: nodes.at(-1)?.id }];
  const named = namedQuestions(spec, questions);
  // The room heads the page with the lesson's title; a model that names none gets the unit's (English only:
  // the Russian is left to the cached translation, never copied over as English).
  if (typeof named.strings.en.title !== 'string' || !named.strings.en.title.trim()) named.strings.en.title = String(unit.title ?? unit.id ?? '');
  const contract = {
    ...(acted.built.length ? { generatedActs: { nodes: acted.built, note: 'These acts were built by the pipeline from the lesson\'s own dated events; their keys are computed from the model.' } } : {}),
    ...(Object.keys(named.derived).length ? { questionYears: named.derived } : {}),
  };
  const lesson = {
    format: 'mu-lesson/2', id: `b1-${unit.id}`, authored: 'compiled', languages: ['en', 'ru'],
    source: { name: unit.title, hash: unit.hash ?? hashOf(unit.text), unit: unit.title },
    pattern: { id: 'B1' },
    model: { format: CHRON, span: spec.span, actors: list(spec.actors), events: list(spec.events), relations: list(spec.relations), sources: list(spec.sources) },
    know: { format: 'mu-know/1', nodes: quoted(spec.claims), relations: [] },
    reason: { format: 'mu-reason/1', questions, nodes, edges: [] },
    strings: named.strings,
    lang,
    ...(Object.keys(contract).length ? { contract } : {}),
  };
  // The unit's text in the same typography as the quotes (each line normalised; words unchanged).
  const faults = validateB1Lesson(lesson, { sourceText: String(unit.text ?? '').split('\n').map(normalise).join('\n') });
  return faults.length ? { faults } : { lesson };
}
