/**
 * Pattern A12: the whole check of a derivation lesson (a mu-lesson/2 whose model is mu-deriv/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only a derivation has: the model
 * (every step's rule checked on the lines it cites, the worked example computed and closing), the nodes'
 * references into it (no step on a sheet before the lines it cites), the words on the cards (every number stated
 * by a quote of its node or given by its act) and the acts.
 *
 *   validateA12Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason, indexReason } from '../../core/reason/index.js';
import { checkDeriv, FORMAT as DERIV } from './model.js';
import { actFaults, formOf } from './acts.js';
import { displayFaults } from './display.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A12';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
// A number stands alone: the 1 of "S1" and the 2 of "σ₂" are part of a name, not numbers.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => String(Number(n.replace(',', '.'))));

/** The lines a node puts on its sheet (shown or carried), with every node before it in its question. */
function shownUpTo(lesson, ix, nodeId) {
  return new Set([...ix.ancestors(nodeId), nodeId].flatMap((id) => [...list(ix.node(id)?.shows?.lines), ...list(ix.node(id)?.shows?.carried)]));
}

/** A line carried in from another question must have been shown in a question this one comes after. */
function carriedFaults(lesson, ix, n) {
  const before = new Set(list(n.after).flatMap((id) => [...ix.ancestors(id), id]));
  const earlier = new Set(list(lesson.reason.nodes).filter((x) => before.has(x.id)).flatMap((x) => list(x.shows?.lines)));
  return list(n.shows?.carried).filter((id) => !earlier.has(id))
    .map((id) => fault('a12-early-line', n.id, `node "${n.id}" carries "${id}", which no node it comes after has shown`));
}

function refFaults(lesson, claims) {
  const out = [];
  const lines = new Map(list(lesson.model.lines).map((l) => [l.id, l]));
  const items = new Set(list(lesson.model.example?.items).map((i) => i.id));
  const ix = indexReason(lesson.reason);
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a12-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    out.push(...carriedFaults(lesson, ix, n));
    for (const id of [...list(n.shows?.lines), ...list(n.shows?.carried), ...list(n.shows?.focus)]) if (!lines.has(id)) out.push(fault('a12-dangling', n.id, `node "${n.id}" shows "${id}", which is not a line of the model`));
    for (const id of list(n.shows?.example)) if (!items.has(id)) out.push(fault('a12-dangling', n.id, `node "${n.id}" shows "${id}", which is not an item of the worked example`));
    const shown = shownUpTo(lesson, ix, n.id);
    for (const id of list(n.shows?.lines)) {
      const early = list(lines.get(id)?.from).filter((ref) => !shown.has(ref));
      if (early.length) out.push(fault('a12-early-line', n.id, `node "${n.id}" shows "${id}" before ${early.join(', ')}, which it cites, is on the sheet`));
    }
    const asked = formOf(n.act) === 'order' ? list(n.act.lines) : formOf(n.act) === 'fault' ? list(n.act.options) : formOf(n.act) === 'rule' ? [n.act.line] : [];
    const before = shownUpTo(lesson, ix, n.id);
    for (const id of asked) if (!before.has(id)) out.push(fault('a12-early-line', n.id, `the act of "${n.id}" asks about "${id}", which is not on the sheet by then`));
  }
  return out;
}

const actInputs = (act) => Object.values(isObj(act?.at) ? act.at : {}).filter((v) => typeof v === 'number').map(String);

function cardFaults(lesson, claims, lang, s) {
  const out = [];
  for (const n of list(lesson.reason.nodes)) {
    const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
    if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a12-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
    if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('a12-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
    if (formOf(n.act) === 'evaluate' && typeof s[`${n.id}.ask`] !== 'string') out.push(fault('a12-words', n.id, `${lang}: the act of "${n.id}" has no "${n.id}.ask" words`));
    const stated = new Set([...[n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)), ...actInputs(n.act)]);
    for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a12-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node and given by no act`));
    if (formOf(n.act) === 'rule') for (const o of list(n.act.options)) if (typeof s[`rule.${o}`] !== 'string') out.push(fault('a12-words', n.id, `${lang}: the rule "${o}" has no words`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a12-words', lang, `the lesson has no ${lang} words`)); continue; }
    out.push(...cardFaults(lesson, claims, lang, s));
    for (const item of list(lesson.model.example?.items)) {
      const shown = String(item.show ?? '');
      const said = String(item.say?.[lang] ?? '');
      if (!said.includes(shown) && !said.includes(shown.replace('.', ','))) out.push(fault('a12-words', item.id, `${lang}: the worked example's "${item.id}" does not say its shown value ${shown}`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA12Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== DERIV
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${DERIV} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!isObj(lesson.attribution) || typeof lesson.attribution.en !== 'string' || typeof lesson.attribution.ru !== 'string') out.push(fault('lesson-attribution', '', 'the lesson carries no attribution in English and Russian'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkDeriv(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...displayFaults(lesson.model));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
