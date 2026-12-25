/**
 * Pattern B1: the whole check of a chronology lesson (a mu-lesson/2 whose model is mu-chron/1). Pure.
 * The core's own validators read the knowledge graph and the reasoning graph; this module adds what only a
 * chronology has: the model's dates, the nodes' references into it, the words on the cards and the acts.
 *
 *   validateB1Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkChron, FORMAT as CHRON } from './model.js';
import { actFaults } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'B1';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  const ids = { events: new Set(list(lesson.model.events).map((e) => e.id)), relations: new Set(list(lesson.model.relations).map((r) => r.id)), sources: new Set(list(lesson.model.sources).map((s) => s.id)) };
  for (const n of list(lesson.reason.nodes)) {
    if (!(claims.has(n.claim) && claims.get(n.claim).type === 'claim')) out.push(fault('b1-claim', n.id, `node "${n.id}" cites "${String(n.claim)}", which is not a claim of this lesson`));
    for (const [what, set] of Object.entries(ids)) {
      for (const id of list(n.shows?.[what])) if (!set.has(id)) out.push(fault('b1-dangling', n.id, `node "${n.id}" shows "${id}", which is not among the model's ${what}`));
    }
  }
  return out;
}

function wordFaults(lesson) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b1-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b1-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) out.push(fault('b1-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`));
    }
    for (const item of [...list(lesson.model.events), ...list(lesson.model.sources)]) {
      if (typeof item.label?.[lang] !== 'string' || item.label[lang].trim() === '') out.push(fault('b1-words', item.id, `${lang}: "${item.id}" has no label`));
    }
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateB1Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== CHRON
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${CHRON} model`)];
  }
  const out = [];
  if (!isObj(lesson.source) || typeof lesson.source.name !== 'string' || typeof lesson.source.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  out.push(...knowFaults, ...reasonFaults);
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  if (knowFaults.length || reasonFaults.length) return out;
  const claims = new Map(list(lesson.know.nodes).map((n) => [n.id, n]));
  const chron = checkChron(lesson.model, { claims });
  out.push(...chron, ...refFaults(lesson, claims), ...wordFaults(lesson));
  if (chron.length === 0) out.push(...actFaults(lesson));
  return out;
}
