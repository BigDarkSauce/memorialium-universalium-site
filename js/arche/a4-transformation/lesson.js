/**
 * Pattern A4: the whole check of a transformation lesson (a mu-lesson/2 whose model is mu-conserve/1). Pure.
 * The core validators read the knowledge graph and the reasoning graph; this adds what only a conservation
 * lesson has: the model (every number stated or worked out from stated numbers, every reaction balanced, every
 * step conserving, every stated result reproduced), the nodes' references into it, the words on the cards (and
 * every number on a card stated by a quote of its node) and the acts.
 *
 *   validateA4Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkConserve, numbersIn, FORMAT as CONSERVE } from './model.js';
import { actFaults, askNumbers, formOf } from './acts.js';
import { sharedLessonFaults } from '../_shared/rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A4';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
/** Rows a node may show: the model's streams, and what a reaction takes from outside. */
export const AIR = 'air';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  const rows = new Set([...list(m.streams).map((s) => s.id), AIR]);
  const inputs = new Set(list(m.inputs).map((x) => x.id));
  const steps = new Set(list(m.steps).map((s) => s.id));
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a4-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    for (const id of [...list(n.shows?.rows), ...list(n.shows?.focus), ...(n.act?.stream ? [n.act.stream] : [])]) if (!rows.has(id)) out.push(fault('a4-dangling', n.id, `node "${n.id}" names "${id}", which is not a row of the model`));
    for (const id of [n.shows?.input, n.act?.input, n.act?.working?.input].filter((x) => x !== undefined)) if (!inputs.has(id)) out.push(fault('a4-dangling', n.id, `node "${n.id}" names "${id}", which is not an input of the model`));
    for (const id of [...list(n.act?.steps), ...list(n.act?.options), ...(n.act?.step ? [n.act.step] : [])]) if (!steps.has(id)) out.push(fault('a4-dangling', n.id, `node "${n.id}" names "${id}", which is not a step of the model`));
  }
  return out;
}

const ASKS = Object.freeze(['mass', 'air', 'fault']);

function nodeWordFaults(lesson, n, s, lang, claims) {
  const out = [];
  const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
  if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a4-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
  if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) return [...out, fault('a4-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)];
  const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
  for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a4-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
  if (ASKS.includes(formOf(n.act))) {
    const ask = s[`${n.id}.ask`];
    if (typeof ask !== 'string' || ask.trim() === '') return [...out, fault('a4-words', n.id, `${lang}: the act of "${n.id}" asks nothing`)];
    const allowed = askNumbers(lesson, n, claims);
    for (const num of numbersIn(ask)) if (!allowed.has(num)) out.push(fault('a4-number', n.id, `${lang}: "${num}" in the ask of "${n.id}" is neither its act's own nor stated by a quote of its node`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a4-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) out.push(...nodeWordFaults(lesson, n, s, lang, claims));
    for (const x of [...list(lesson.model.species), ...list(lesson.model.streams), ...list(lesson.model.inputs), ...list(lesson.model.steps)]) {
      if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('a4-words', x.id, `${lang}: "${x.id}" has no label`));
    }
    for (const key of ['unit.mass', 'row.air', 'eq.weights']) if (typeof s[key] !== 'string' || s[key].trim() === '') out.push(fault('a4-words', key, `${lang}: "${key}" is missing`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA4Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== CONSERVE
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${CONSERVE} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!isObj(lesson.attribution) || LANGS.some((l) => typeof lesson.attribution[l] !== 'string' || lesson.attribution[l].trim() === '')) out.push(fault('lesson-attribution', '', 'the lesson does not carry its source\'s attribution in both languages'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkConserve(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims));
  if (model.length === 0) out.push(...actFaults(lesson, claims));
  out.push(...sharedLessonFaults(lesson));
  return out;
}
