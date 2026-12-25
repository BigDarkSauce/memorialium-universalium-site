/**
 * Pattern A11: the whole check of a causal-chain lesson (a mu-lesson/2 whose model is mu-cause/1). Pure. The
 * core validators read the knowledge graph and the reasoning graph; this adds what only a causal chain has: the
 * model (every link resting on a mechanism or evidence, every stated effect reproduced by propagation, no loop
 * unnamed), the nodes' references into it, the words on the cards (and every number on a card stated by a quote
 * of its node) and the acts.
 *
 *   validateA11Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason, indexReason } from '../../core/reason/index.js';
import { checkCause, FORMAT as CAUSE } from './model.js';
import { actFaults } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A11';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
// A number stands alone: "CO2" and "pH" carry digits that are part of a name, not numbers.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => n.replace(',', '.'));

function refFaults(lesson, claims) {
  const out = [];
  const vars = new Set(list(lesson.model.vars).map((v) => v.id));
  const links = new Map(list(lesson.model.links).map((l) => [l.id, l]));
  const ix = indexReason(lesson.reason);
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a11-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    for (const id of [...list(n.shows?.vars), ...list(n.shows?.focus)]) if (!vars.has(id)) out.push(fault('a11-dangling', n.id, `node "${n.id}" shows "${id}", which is not a variable of the model`));
    for (const id of list(n.shows?.links)) if (!links.has(id)) out.push(fault('a11-dangling', n.id, `node "${n.id}" shows "${id}", which is not a link of the model`));
    const run = n.shows?.run;
    if (run !== undefined && (!vars.has(run.set?.var) || !['up', 'down'].includes(run.set?.dir))) out.push(fault('a11-dangling', n.id, `node "${n.id}" runs from a variable the model does not have`));
    // A link is drawn between two drawn boxes: both of its variables are shown by this node or one it rests on.
    const upto = [...ix.ancestors(n.id), n.id].map((id) => ix.node(id));
    const shown = new Set(upto.flatMap((x) => list(x?.shows?.vars)));
    for (const id of list(n.shows?.links)) {
      const l = links.get(id);
      if (l && !(shown.has(l.from) && shown.has(l.to))) out.push(fault('a11-early-link', n.id, `node "${n.id}" shows the link "${id}" before both of its variables are on the sheet`));
    }
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a11-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a11-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('a11-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
      for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a11-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
    }
    for (const v of list(lesson.model.vars)) if (typeof v.label?.[lang] !== 'string' || v.label[lang].trim() === '') out.push(fault('a11-words', v.id, `${lang}: variable "${v.id}" has no label`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA11Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== CAUSE
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${CAUSE} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkCause(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
