/**
 * Pattern A5: the whole check of a cycle lesson (a mu-lesson/2 whose model is mu-cycle/1). Pure. The core
 * validators read the knowledge and reasoning graphs; this adds what only a cycle lesson has: the model (numbers
 * stated or worked out, a loop that closes, every leg obeying its law, the first law, the document's stated
 * results reproduced), the nodes' references into it, the words on the cards (every number on a card stated by
 * a quote of its node, within the room's budget) and the acts.
 *
 *   validateA5Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';
import { checkCycle, numbersIn, FORMAT as CYCLE } from './model.js';
import { actFaults, formOf, NUMBER_FORMS, VERDICTS } from './acts.js';
import { sharedLessonFaults } from '../_shared/rules.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A5';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;
/** The room's card budget in characters (tools/room-checks.mjs), per language. */
export const CHARS = Object.freeze({ en: { title: 34, body: 180 }, ru: { title: 38, body: 200 } });
/** The readouts a node may show, and the strings each needs. */
export const READOUTS = Object.freeze(['TH', 'TC', 'QH', 'QC', 'W', 'eta']);
const ASKS = Object.freeze([...NUMBER_FORMS, 'verdict', 'broken']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

function refFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  const legs = new Set(list(m.legs).map((l) => l.id));
  const states = new Set(list(m.states).map((s) => s.id));
  const areas = new Set(list(m.areas).map((a) => a.id));
  const cases = new Set(list(m.cases).map((c) => c.id));
  const known = new Set([...legs, ...states, ...areas, ...READOUTS]);
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a5-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const named = [...list(n.shows?.legs), ...list(n.shows?.corners), ...list(n.shows?.areas), ...list(n.shows?.readouts), ...list(n.shows?.focus)];
    for (const id of named) if (!known.has(id)) out.push(fault('a5-dangling', n.id, `node "${n.id}" names "${id}", which is no leg, corner, area or readout`));
    for (const id of [n.shows?.case, n.act?.case].filter((x) => x !== undefined)) if (!cases.has(id)) out.push(fault('a5-dangling', n.id, `node "${n.id}" names case "${id}", which the model does not have`));
    for (const id of [...list(n.act?.legs), ...list(n.act?.options).filter((x) => !VERDICTS.includes(x))]) if (!legs.has(id)) out.push(fault('a5-dangling', n.id, `node "${n.id}" names "${id}", which is not a leg`));
    if (n.act?.state !== undefined && !states.has(n.act.state)) out.push(fault('a5-dangling', n.id, `node "${n.id}" asks about "${n.act.state}", which is not a state`));
  }
  for (const a of list(m.areas)) if (a.under !== undefined && !legs.has(a.under)) out.push(fault('a5-dangling', a.id, `area "${a.id}" lies under "${a.under}", which is not a leg`));
  return out;
}

function cardFaults(lesson, n, s, lang, claims) {
  const out = [];
  const over = (text, kind) => String(text ?? '').length > CHARS[lang][kind];
  const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
  if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS || over(title, 'title')) out.push(fault('a5-words', n.id, `${lang}: the title of "${n.id}" is missing or over budget`));
  if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS || over(body, 'body')) return [...out, fault('a5-words', n.id, `${lang}: the body of "${n.id}" is missing or over budget`)];
  const ask = ASKS.includes(formOf(n.act)) ? s[`${n.id}.ask`] : '';
  if (ASKS.includes(formOf(n.act)) && (typeof ask !== 'string' || ask.trim() === '')) out.push(fault('a5-words', n.id, `${lang}: the act of "${n.id}" asks nothing`));
  const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
  for (const num of numbersIn(`${title} ${body} ${ask ?? ''}`)) if (!stated.has(num)) out.push(fault('a5-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  const m = lesson.model;
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a5-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const q of list(lesson.reason.questions)) {
      const hook = s[`${q.id}.hook`]; const body = s[`${q.id}.hookBody`];
      if (typeof hook !== 'string' || words(hook) > TITLE_WORDS || hook.length > CHARS[lang].title) out.push(fault('a5-words', q.id, `${lang}: the opening title of "${q.id}" is missing or over budget`));
      if (typeof body !== 'string' || words(body) > BODY_WORDS || body.length > CHARS[lang].body) out.push(fault('a5-words', q.id, `${lang}: the opening text of "${q.id}" is missing or over budget`));
    }
    for (const n of list(lesson.reason.nodes)) out.push(...cardFaults(lesson, n, s, lang, claims));
    for (const x of [...list(m.legs), ...list(m.cases), m.axes?.x, m.axes?.y]) if (typeof x?.label?.[lang] !== 'string' || x.label[lang].trim() === '') out.push(fault('a5-words', x?.id ?? '', `${lang}: "${x?.id}" has no label`));
    for (const key of [...READOUTS.map((r) => `read.${r}`), 'unit.T', 'unit.Q', 'area.work', 'opt.valid', 'opt.invalid', 'key.isothermal', 'key.adiabatic', 'key.area']) if (typeof s[key] !== 'string' || s[key].trim() === '') out.push(fault('a5-words', key, `${lang}: "${key}" is missing`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA5Lesson(lesson, opts = {}) {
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
  out.push(...sharedLessonFaults(lesson));
  return out;
}
