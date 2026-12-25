/**
 * Pattern B7: the whole check of an assembly lesson (a mu-lesson/2 whose model is mu-assembly/1). Pure. The core
 * validators read the knowledge graph and the reasoning graph; this adds what only an assembly lesson has: the
 * model (every number stated, computed from stated numbers or an illustration; the steps acyclic, every part
 * placed and every wire joined once; every stated reading reproduced by the simulator), the nodes' references
 * into it, the words on the cards (and every number on a card stated by a quote of its node) and the acts.
 *
 *   validateB7Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkAssembly, numbersIn, caseOf, FORMAT as ASSEMBLY } from './model.js';
import { actFaults, askNumbers, formOf } from './acts.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'B7';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
/** Readings a node may show beside the loop. */
export const READOUTS = Object.freeze(['rt', 'rt.before', 'current', 'ratio']);
export const STRING_KEYS = Object.freeze(['unit.ohm', 'unit.amp', 'unit.volt', 'read.rt', 'read.rt.before', 'read.current', 'read.ratio', 'read.across', 'read.open', 'read.short', 'read.pending', 'ledger.title', 'caption']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
const partsOf = (lesson, caseId) => list(lesson.model.circuits.find((c) => c.id === caseOf(lesson.model, caseId)?.circuit)?.parts).map((p) => p.id);

function readoutOk(lesson, id, caseId) {
  if (READOUTS.includes(id)) return true;
  const [what, part] = id.split('.');
  return ['drop', 'across'].includes(what) && partsOf(lesson, caseId).includes(part);
}

function refFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('b7-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const caseId = n.shows?.case;
    if (!caseOf(m, caseId)) { out.push(fault('b7-dangling', n.id, `node "${n.id}" shows no case of the model`)); continue; }
    const steps = n.shows.steps;
    if (!(steps === 'all' || (Array.isArray(steps) && steps.every((id) => list(m.assembly?.steps).some((s) => s.id === id))))) out.push(fault('b7-dangling', n.id, `node "${n.id}": its steps are "all" or a list of assembly steps`));
    for (const id of list(n.shows.focus)) if (!partsOf(lesson, caseId).includes(id)) out.push(fault('b7-dangling', n.id, `node "${n.id}" focuses "${id}", which is not a part of its circuit`));
    for (const id of list(n.shows.readouts)) if (!readoutOk(lesson, id, caseId)) out.push(fault('b7-dangling', n.id, `node "${n.id}" reads "${id}", which is not a reading of its circuit`));
    for (const id of [n.act?.case, n.act?.versus].filter((x) => x !== undefined)) if (!caseOf(m, id)) out.push(fault('b7-dangling', n.id, `node "${n.id}" names case "${id}", which the model does not have`));
  }
  return out;
}

const ASKS = Object.freeze(['reading', 'misassemble', 'diagnose']);

function nodeWordFaults(lesson, n, s, lang, claims) {
  const out = [];
  const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
  if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('b7-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
  if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) return [...out, fault('b7-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)];
  const stated = askNumbers(lesson, n, claims);
  for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('b7-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
  if (ASKS.includes(formOf(n.act))) {
    const ask = s[`${n.id}.ask`];
    if (typeof ask !== 'string' || ask.trim() === '') return [...out, fault('b7-words', n.id, `${lang}: the act of "${n.id}" asks nothing`)];
    for (const num of numbersIn(ask)) if (!stated.has(num)) out.push(fault('b7-number', n.id, `${lang}: "${num}" in the ask of "${n.id}" is stated by no quote of its node`));
  }
  if (formOf(n.act) === 'misassemble') for (const id of list(n.act.options)) if (typeof s[`choice.${id}`] !== 'string') out.push(fault('b7-words', n.id, `${lang}: the choice "${id}" at "${n.id}" has no words`));
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('b7-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) out.push(...nodeWordFaults(lesson, n, s, lang, claims));
    const m = lesson.model;
    for (const x of [...list(m.circuits), ...list(m.circuits).flatMap((c) => list(c.parts)), ...list(m.cases), ...list(m.assembly?.steps)]) {
      if (typeof x.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('b7-words', x.id, `${lang}: "${x.id}" has no label`));
    }
    for (const key of STRING_KEYS) if (typeof s[key] !== 'string' || s[key].trim() === '') out.push(fault('b7-words', key, `${lang}: "${key}" is missing`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateB7Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== ASSEMBLY
    || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${ASSEMBLY} model`)];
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
  const model = checkAssembly(lesson.model, { claims });
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
