/**
 * Pattern C1: the whole check of a computed-plates lesson (a mu-lesson/2 whose model is mu-plate/1). Pure. The core
 * validators read the knowledge and reasoning graphs; this adds the plates (each checked by its kind), the nodes'
 * references, the words on the cards, the acts (one computed key each), a production act in every question, and the
 * numbers on the cards: each is stated by a quote of its node or computed by the plate it shows or asks about.
 *
 *   validateC1Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { sharedLessonFaults, digitsIn, spelledIn, keyShownFaults, COUNTING } from '../_shared/rules.js';
import { checkPlates, plateOf, kindOf, FORMAT as PLATES } from './model.js';
import { actFaults, answerOf, formOf } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'C1';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
const PRODUCTION = new Set(['derive', 'rebuild']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (!claims.has(id)) out.push(fault('c1-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const plate = plateOf(lesson.model, n.shows?.plate); const kind = kindOf(plate);
    if (!kind) { out.push(fault('c1-dangling', n.id, `node "${n.id}" shows no plate of the model`)); continue; }
    const st = n.shows.step;
    if (st !== undefined && !(Number.isInteger(st) && st >= 0 && st <= kind.steps(plate))) out.push(fault('c1-dangling', n.id, `node "${n.id}" shows step ${String(st)} of plate "${plate.id}", which has steps 0 to ${kind.steps(plate)}`));
    for (const mark of list(n.shows.marks)) if (typeof mark !== 'string') out.push(fault('c1-dangling', n.id, `node "${n.id}" names a mark that is not a word`));
  }
  return out;
}

function wordFaults(lesson) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('c1-words', lang, `the lesson has no ${lang} words`)); continue; }
    if (words(s.title) === 0) out.push(fault('c1-words', 'title', `${lang}: the lesson has no title`));
    for (const q of list(lesson.reason.questions)) {
      if (words(s[`${q.id}.hook`]) === 0 || words(s[`${q.id}.hook`]) > TITLE_WORDS) out.push(fault('c1-words', q.id, `${lang}: the hook of "${q.id}" is missing or over ${TITLE_WORDS} words`));
      if (words(s[`${q.id}.label`]) === 0 || words(s[`${q.id}.hookBody`]) === 0 || words(s[`${q.id}.hookBody`]) > BODY_WORDS) out.push(fault('c1-words', q.id, `${lang}: "${q.id}" needs a label and a hook body of at most ${BODY_WORDS} words`));
    }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('c1-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) out.push(fault('c1-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`));
      if (n.act?.type === 'derive' && words(s[`${n.id}.ask`]) === 0) out.push(fault('c1-words', n.id, `${lang}: the typed act of "${n.id}" has no question ("${n.id}.ask")`));
    }
  }
  return out;
}

function productionFaults(lesson) {
  return list(lesson.reason.questions).filter((q) => !list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION.has(n.act?.type)))
    .map((q) => fault('c1-no-production', q.id, `question "${q.id}" has no typed or ordered act, so nothing the learner does there earns credit`));
}

/** A card's numbers: stated by a quote of its node, or computed by the plate it shows or asks about. Counts to 12 are prose. */
function cardNumberFaults(lesson, claims) {
  const out = [];
  for (const n of list(lesson.reason.nodes)) {
    const allowed = new Set();
    for (const id of [n.claim, ...list(n.also)]) { const q = claims.get(id)?.quote; for (const x of [...digitsIn(q), ...spelledIn(q).map((w) => w.value)]) allowed.add(x); }
    for (const pid of new Set([n.shows?.plate, n.act?.plate].filter(Boolean))) { const p = plateOf(lesson.model, pid); for (const x of kindOf(p)?.facts(p) ?? []) allowed.add(x); }
    const ok = (x) => (Number.isInteger(x) && x >= 0 && x <= COUNTING) || [...allowed].some((a) => Math.abs(a - x) < 1e-9);
    for (const lang of LANGS) for (const part of ['title', 'body', 'ask']) {
      const text = lesson.strings?.[lang]?.[`${n.id}.${part}`];
      if (typeof text !== 'string') continue;
      for (const x of digitsIn(text, lang)) if (!ok(x)) out.push(fault('shown-number', `${lang}:${n.id}.${part}`, `"${x}" on the card of "${n.id}" is stated by no quote of the node and computed by no plate it shows`));
    }
    if (formOf(n.act) === 'value') out.push(...keyShownFaults(lesson, n.id, answerOf(lesson, n.id), n.act.digits ?? 0));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 */
export function validateC1Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== PLATES
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${PLATES} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!LANGS.every((l) => typeof lesson.attribution?.[l] === 'string' && lesson.attribution[l].trim() !== '')) out.push(fault('lesson-attribution', '', 'the lesson carries no attribution of its source in English and Russian'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const model = checkPlates(lesson.model);
  out.push(...model);
  if (model.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  out.push(...refFaults(lesson, claims), ...wordFaults(lesson), ...productionFaults(lesson), ...actFaults(lesson), ...cardNumberFaults(lesson, claims), ...sharedLessonFaults(lesson));
  return out;
}

export { formOf };
