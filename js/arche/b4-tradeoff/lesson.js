/**
 * Pattern B4: the whole check of a trade-off lesson (a mu-lesson/2 whose model is mu-trade/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only a trade-off has: the model
 * (every cell and effect resting on a quoted claim or a marked inference, no silent stakeholder, every stated
 * conclusion following from its own weighting), the nodes' references into it (no cell shown before its option
 * and criterion), the words on the cards (every number stated by a quote of its node) and the acts.
 *
 *   validateB4Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason, indexReason } from '../../core/reason/index.js';
import { checkTrade, FORMAT as TRADE } from './model.js';
import { actFaults } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'B4';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => n.replace(',', '.'));
const SHOWS = Object.freeze({ options: 'options', criteria: 'criteria', stakeholders: 'stakeholders', cells: 'cells', effects: 'effects' });

function refFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  const has = Object.fromEntries(Object.entries(SHOWS).map(([k, key]) => [k, new Set(list(m[key]).map((x) => x.id))]));
  const focusable = new Set([...has.criteria, ...has.stakeholders, ...has.options]);
  const ix = indexReason(lesson.reason);
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('b4-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    for (const key of Object.keys(SHOWS)) for (const id of list(n.shows?.[key])) if (!has[key].has(id)) out.push(fault('b4-dangling', n.id, `node "${n.id}" shows "${id}", which is not among the model's ${key}`));
    for (const id of list(n.shows?.focus)) if (!focusable.has(id)) out.push(fault('b4-dangling', n.id, `node "${n.id}" focuses "${id}", which the model does not have`));
    // A cell is drawn in its row and column: both are shown by this node or one it rests on.
    const upto = [...ix.ancestors(n.id), n.id].map((id) => ix.node(id));
    const shown = (key) => new Set(upto.flatMap((x) => list(x?.shows?.[key])));
    const opts = shown('options'); const crits = shown('criteria'); const holders = shown('stakeholders');
    for (const id of list(n.shows?.cells)) {
      const c = list(m.cells).find((x) => x.id === id);
      if (c && !(opts.has(c.option) && crits.has(c.criterion))) out.push(fault('b4-early-cell', n.id, `node "${n.id}" shows the cell "${id}" before its option and criterion are on the sheet`));
    }
    for (const id of list(n.shows?.effects)) {
      const e = list(m.effects).find((x) => x.id === id);
      if (e && !(opts.has(e.option) && holders.has(e.stakeholder))) out.push(fault('b4-early-cell', n.id, `node "${n.id}" shows the effect "${id}" before its option and stakeholder are on the sheet`));
    }
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b4-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b4-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('b4-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
      for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('b4-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
    }
    for (const key of ['options', 'criteria', 'stakeholders']) {
      for (const x of list(lesson.model[key])) if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('b4-words', x.id, `${lang}: "${x.id}" has no label`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateB4Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== TRADE
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${TRADE} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkTrade(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
