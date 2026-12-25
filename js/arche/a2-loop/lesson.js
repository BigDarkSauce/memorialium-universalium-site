/**
 * Pattern A2: the whole check of a closed-loop lesson (a mu-lesson/2 whose model is mu-loop/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only a loop has: the model (every
 * link on a claim, every loop closing with the kind its signs give, a run that holds the level a negative loop
 * holds), the nodes' references into it, the words on the cards (every number on a card stated by a quote of its
 * node) and the acts.
 *
 *   validateA2Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason, indexReason } from '../../core/reason/index.js';
import { checkLoop, FORMAT as LOOP } from './model.js';
import { actFaults } from './acts.js';
import { sharedLessonFaults } from '../_shared/rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A2';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
/** How much of the run a node draws: up to the threshold, up to the first peak, or all of it. */
export const RUN_SPANS = Object.freeze(['start', 'peak', 'all']);
/** The values a node may let the learner drag: the run's bottleneck. */
export const FREE = Object.freeze(['f.cap']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
// A number stands alone: digits inside a word are part of a name, not a number.
const NUMBER = /(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
const numbersIn = (s) => (String(s ?? '').match(NUMBER) ?? []).map((n) => n.replace(',', '.'));

function nodeRefFaults(lesson, n, claims, sets) {
  const out = [];
  for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a2-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
  for (const id of list(n.shows?.vars)) if (!sets.vars.has(id)) out.push(fault('a2-dangling', n.id, `node "${n.id}" shows "${id}", which is not a variable of the model`));
  // A node's focus is a variable or a loop.
  for (const id of list(n.shows?.focus)) if (!sets.vars.has(id) && !sets.loops.has(id)) out.push(fault('a2-dangling', n.id, `node "${n.id}" shows "${id}", which is not a variable of the model`));
  for (const id of list(n.shows?.links)) if (!sets.links.has(id)) out.push(fault('a2-dangling', n.id, `node "${n.id}" shows "${id}", which is not a link of the model`));
  for (const id of list(n.shows?.loops)) if (!sets.loops.has(id)) out.push(fault('a2-dangling', n.id, `node "${n.id}" marks "${id}", which is not a loop of the model`));
  const run = n.shows?.run;
  if (run !== undefined && (!RUN_SPANS.includes(run) || !lesson.model.run)) out.push(fault('a2-dangling', n.id, `node "${n.id}" draws a run the model does not have, or a span other than ${RUN_SPANS.join(', ')}`));
  for (const id of list(n.free)) if (!FREE.includes(id) || !lesson.model.run) out.push(fault('a2-dangling', n.id, `node "${n.id}" lets the learner drag "${id}", which the model does not have`));
  return out;
}

function refFaults(lesson, claims) {
  const out = [];
  const sets = { vars: new Set(list(lesson.model.vars).map((v) => v.id)), links: new Set(list(lesson.model.links).map((l) => l.id)), loops: new Set(list(lesson.model.loops).map((l) => l.id)) };
  const links = new Map(list(lesson.model.links).map((l) => [l.id, l]));
  const ix = indexReason(lesson.reason);
  for (const n of list(lesson.reason.nodes)) {
    out.push(...nodeRefFaults(lesson, n, claims, sets));
    // A link is drawn between two drawn boxes: both of its variables are shown by this node or one it rests on.
    const upto = [...ix.ancestors(n.id), n.id].map((id) => ix.node(id));
    const shown = new Set(upto.flatMap((x) => list(x?.shows?.vars)));
    for (const id of list(n.shows?.links)) {
      const l = links.get(id);
      if (l && !(shown.has(l.from) && shown.has(l.to))) out.push(fault('a2-early-link', n.id, `node "${n.id}" shows the link "${id}" before both of its variables are on the sheet`));
    }
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a2-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a2-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('a2-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
      for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a2-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
    }
    for (const v of list(lesson.model.vars)) if (typeof v.label?.[lang] !== 'string' || v.label[lang].trim() === '') out.push(fault('a2-words', v.id, `${lang}: variable "${v.id}" has no label`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA2Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== LOOP
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${LOOP} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!isObj(lesson.attribution) || typeof lesson.attribution.en !== 'string') out.push(fault('lesson-attribution', '', 'the lesson carries no attribution of its source'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const model = checkLoop(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims));
  if (model.length === 0) out.push(...actFaults(lesson));
  out.push(...sharedLessonFaults(lesson));
  return out;
}
