/**
 * Pattern A8: the whole check of a gradient-across-a-barrier lesson (a mu-lesson/2 whose model is
 * mu-gradient/1). Pure. The core validators read the knowledge graph and the reasoning graph; this adds the
 * model (every number stated or worked out from stated numbers, every stated behaviour reproduced), the nodes'
 * references into it, the words on the cards (every number on a card stated by a quote of its node, card and
 * ask within the room's budget) and the acts.
 *
 *   validateA8Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkGradient, numbersIn, FORMAT as GRADIENT } from './model.js';
import { actFaults, askNumbers, caseOf } from './acts.js';
import { sharedLessonFaults } from '../_shared/rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A8';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
const ASK_FORMS = Object.freeze(['flux', 'rate', 'drop']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a8-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const c = caseOf(lesson, n.case);
    if (!c) { out.push(fault('a8-dangling', n.id, `node "${n.id}" names no case of the model`)); continue; }
    const layers = new Set(list(c.layers).map((l) => l.id));
    const named = [...list(n.shows?.layers), ...list(n.shows?.focus).filter((x) => !['flux', 'rate', 'sides'].includes(x)), ...list(n.act?.layers), ...(n.act?.layer ? [n.act.layer] : []), ...Object.keys(n.act?.set ?? {}), ...list(n.free)];
    for (const id of named) if (!layers.has(id)) out.push(fault('a8-dangling', n.id, `node "${n.id}" names "${id}", which is not a layer of case "${c.id}"`));
  }
  return out;
}

function nodeWordFaults(lesson, s, lang, n, claims) {
  const out = [];
  const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
  if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a8-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
  if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) return [...out, fault('a8-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)];
  const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
  for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a8-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
  if (ASK_FORMS.includes(n.act?.form)) {
    const ask = s[`${n.id}.ask`];
    if (typeof ask !== 'string' || ask.trim() === '') return [...out, fault('a8-words', n.id, `${lang}: the act of "${n.id}" asks nothing`)];
    const allowed = askNumbers(lesson, n, claims);
    for (const num of numbersIn(ask)) if (!allowed.has(num)) out.push(fault('a8-number', n.id, `${lang}: "${num}" in the ask of "${n.id}" is neither its act's own example nor stated by a quote of its node`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a8-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) out.push(...nodeWordFaults(lesson, s, lang, n, claims));
    for (const q of list(lesson.reason.questions)) {
      if (words(s[`${q.id}.hook`]) === 0 || words(s[`${q.id}.hook`]) > TITLE_WORDS) out.push(fault('a8-words', q.id, `${lang}: the hook of "${q.id}" is missing or over ${TITLE_WORDS} words`));
      if (words(s[`${q.id}.hookBody`]) > BODY_WORDS) out.push(fault('a8-words', q.id, `${lang}: the question of "${q.id}" is over ${BODY_WORDS} words`));
    }
    for (const c of list(lesson.model.cases)) {
      for (const x of [...list(c.sides), ...list(c.layers)]) if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('a8-words', x.id, `${lang}: "${x.id}" has no label`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA8Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== GRADIENT
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${GRADIENT} model`)];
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
  const model = checkGradient(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims));
  if (model.length === 0) out.push(...actFaults(lesson, claims));
  out.push(...sharedLessonFaults(lesson));
  return out;
}
