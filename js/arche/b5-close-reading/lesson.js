/**
 * Pattern B5: the whole check of a close-reading lesson (a mu-lesson/2 whose model is mu-read/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only a close reading has: the
 * passage verbatim in the source, the model (spans, devices, readings, frames, counted schemes), the nodes'
 * references into it, the words on the cards, the acts, and a production act in every question.
 *
 *   validateB5Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason } from '../../core/reason/index.js';
import { checkRead, FORMAT as READ, linesOf } from './model.js';
import { actFaults, formOf, answerOf } from './acts.js';
import { closeFaults } from './rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'B5';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
const PRODUCTION = new Set(['derive', 'rebuild']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
const squash = (s) => String(s ?? '').replace(/\s+/gu, ' ').trim();

function refFaults(lesson, claims) {
  const out = [];
  const anns = new Set(list(lesson.model.annotations).map((a) => a.id));
  const stanzas = list(lesson.model.passage.stanzas).length;
  for (const n of list(lesson.reason.nodes)) {
    if (!claims.has(n.claim)) out.push(fault('b5-claim', n.id, `node "${n.id}" cites "${String(n.claim)}", which is not a claim of this lesson`));
    const st = n.shows?.stanza;
    if (!isObj(n.shows) || !(st === null || (Number.isInteger(st) && st >= 1 && st <= stanzas))) out.push(fault('b5-dangling', n.id, `node "${n.id}" shows no stanza of the passage (null for the whole of it)`));
    for (const id of list(n.shows?.glosses)) if (!anns.has(id)) out.push(fault('b5-dangling', n.id, `node "${n.id}" glosses "${id}", which is not an annotation of the model`));
  }
  return out;
}

function wordFaults(lesson) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b5-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const q of list(lesson.reason.questions)) if (words(s[`${q.id}.hook`]) === 0 || words(s[`${q.id}.hook`]) > TITLE_WORDS) out.push(fault('b5-words', q.id, `${lang}: the hook of "${q.id}" is missing or over ${TITLE_WORDS} words`));
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b5-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) out.push(fault('b5-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`));
      if (n.act?.type === 'derive' && words(s[`${n.id}.ask`]) === 0) out.push(fault('b5-words', n.id, `${lang}: the typed act of "${n.id}" has no question ("${n.id}.ask")`));
    }
    for (const key of ['devices', 'frames']) for (const x of list(lesson.model[key])) if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('b5-words', x.id, `${lang}: "${x.id}" has no label`));
  }
  return out;
}

/** Every question asks the learner to produce something: a typed or an ordered act (choices earn no credit). */
function productionFaults(lesson) {
  return list(lesson.reason.questions).filter((q) => !list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION.has(n.act?.type)))
    .map((q) => fault('b5-no-production', q.id, `question "${q.id}" has no typed or ordered act, so nothing the learner does there earns credit`));
}

/** Each stanza of the passage stands in the source as the book prints it. */
function passageFaults(lesson, sourceText) {
  const hay = squash(sourceText);
  return list(lesson.model.passage.stanzas).map((st, i) => (hay.includes(squash(list(st).join(' '))) ? null : fault('b5-passage-unquoted', `stanza ${i + 1}`, `stanza ${i + 1} of the passage is not in the source as printed`))).filter(Boolean);
}

/** An anchor's place (page, block) agrees with where the quote stands in the text: the order acts rest on it. */
function anchorOrderFaults(lesson, sourceText) {
  const flat = squash(sourceText);
  const placed = list(lesson.know.nodes).filter((c) => c.provenance === 'SOURCE' && Number.isInteger(c.anchor?.block))
    .map((c) => ({ id: c.id, at: flat.indexOf(squash(c.quote)), page: c.anchor.page, block: c.anchor.block })).filter((c) => c.at >= 0);
  const byText = [...placed].sort((a, b) => a.at - b.at).map((c) => c.id);
  const byAnchor = [...placed].sort((a, b) => a.page - b.page || a.block - b.block || a.at - b.at).map((c) => c.id);
  const out = [];
  byText.forEach((id, i) => { if (byAnchor[i] !== id) out.push(fault('b5-argument-order', id, `the anchor of "${id}" puts it out of the order in which the source states it`)); });
  return out.slice(0, 1);
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote and the passage are checked word for word
 */
export function validateB5Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== READ
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${READ} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (!LANGS.every((l) => typeof lesson.attribution?.[l] === 'string' && lesson.attribution[l].trim() !== '')) out.push(fault('lesson-attribution', '', 'the lesson carries no attribution of its source in English and Russian'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText), ...passageFaults(lesson, opts.sourceText), ...anchorOrderFaults(lesson, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const read = checkRead(lesson.model, { claims });
  out.push(...read, ...refFaults(lesson, claims), ...wordFaults(lesson), ...productionFaults(lesson), ...sharedLessonFaults(lesson));
  if (read.length === 0 && linesOf(lesson.model).length) out.push(...actFaults(lesson), ...closeFaults(lesson, claims, answerOf));
  return out;
}

export { formOf };
