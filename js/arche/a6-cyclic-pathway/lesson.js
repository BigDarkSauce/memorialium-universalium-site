/**
 * Pattern A6: the whole check of a cyclic-pathway lesson (a mu-lesson/2 whose model is mu-cycle/1). Pure. The
 * core validators read the knowledge and reasoning graphs; this adds the ring (model.js), the nodes' references
 * into it, the words on the cards (every number on a card stated by a quote of its node) and the acts.
 *
 *   validateA6Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { numbersIn } from '../a4-transformation/model.js';
import { checkCycle, writtenFaults, FORMAT as CYCLE } from './model.js';
import { actFaults, askNumbers, formOf } from './acts.js';
import { sharedLessonFaults } from '../_shared/rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A6';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
const KEYS = Object.freeze(['figure.title', 'station.count', 'leave.text', 'ledger.title', 'ledger.in', 'ledger.out', 'ledger.spent']);
const ASKS = Object.freeze(['count', 'atoms', 'carrier', 'fault']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  const steps = new Set(list(m.steps).map((s) => s.id));
  const species = new Set(list(m.species).map((s) => s.id));
  const focusable = new Set([...steps, ...species, 'leave', 'ledger']);
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a6-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    for (const id of list(n.shows?.steps)) if (!steps.has(id)) out.push(fault('a6-dangling', n.id, `node "${n.id}" shows "${id}", which is not a step of the ring`));
    for (const id of list(n.shows?.focus)) if (!focusable.has(id)) out.push(fault('a6-dangling', n.id, `node "${n.id}" focuses "${id}", which is not a step, a species, "leave" or "ledger"`));
    for (const id of [...list(n.act?.steps), ...(n.act?.step ? [n.act.step] : []), ...(formOf(n.act) === 'fault' ? list(n.act.options) : [])]) if (!steps.has(id)) out.push(fault('a6-dangling', n.id, `node "${n.id}" names "${id}", which is not a step of the ring`));
  }
  return out;
}

function nodeWordFaults(n, s, lang, claims) {
  const out = [];
  const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
  if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a6-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
  if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) return [...out, fault('a6-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)];
  const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
  for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a6-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
  if (ASKS.includes(formOf(n.act))) {
    const ask = s[`${n.id}.ask`];
    if (typeof ask !== 'string' || ask.trim() === '') return [...out, fault('a6-words', n.id, `${lang}: the act of "${n.id}" asks nothing`)];
    const allowed = askNumbers(n, claims);
    for (const num of numbersIn(ask)) if (!allowed.has(num)) out.push(fault('a6-number', n.id, `${lang}: "${num}" in the ask of "${n.id}" is neither its act's own nor stated by a quote of its node`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a6-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) out.push(...nodeWordFaults(n, s, lang, claims));
    for (const x of [...list(lesson.model.species), ...list(lesson.model.currencies), ...list(lesson.model.steps)]) {
      if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('a6-words', x.id, `${lang}: "${x.id}" has no label`));
    }
    for (const key of KEYS) if (typeof s[key] !== 'string' || s[key].trim() === '') out.push(fault('a6-words', key, `${lang}: "${key}" is missing`));
  }
  return out;
}

export function validateA6Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== CYCLE
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${CYCLE} model`)];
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
  const model = checkCycle(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims));
  if (model.length === 0) out.push(...actFaults(lesson, claims));
  for (const b of list(lesson.model.behaviours)) out.push(...writtenFaults(b, claims));
  // The document's totals for some number of turns are what ties the ring's counts to the text.
  if (!list(lesson.model.behaviours).some((b) => Number.isInteger(b.turns))) out.push(fault('a6-behaviour', '', 'the lesson states none of the document\'s totals for a number of turns'));
  out.push(...sharedLessonFaults(lesson));
  return out;
}
