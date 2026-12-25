/**
 * Pattern A10: the whole check of a lifecycle lesson (a mu-lesson/2 whose model is mu-life/1). Pure.
 * The core validators read the knowledge graph and the reasoning graph; this adds what only a lifecycle has:
 * the chart is sound under S4's own validator and every property the checker states holds as declared; every
 * stage, move and event is tied to a claim of the lesson; the Russian words are complete; the stored layouts
 * are the ones the chart was laid out from; the cards' words and numbers; the nodes' references; the acts.
 *
 *   validateA10Lesson(lesson, { sourceText }) -> faults     empty when the lesson is sound
 */
import { validateKnow, verifyQuotes } from '../../core/know/index.js';
import { sharedLessonFaults } from '../_shared/rules.js';
import { validateReason } from '../../core/reason/index.js';
import { validateChart, modelOf } from '../../core/chart/index.js';
import { chartIn, lifeReport, stagesOf, FORMAT as LIFE } from './model.js';
import { actFaults } from './acts.js';
import { layoutFaults } from './figure.js';
import { labelFaults } from './labels.js';

export const LESSON_FORMAT = 'mu-lesson/2';
export const PATTERN_ID = 'A10';
export const LANGS = Object.freeze(['en', 'ru']);
export const TITLE_WORDS = 5;
export const BODY_WORDS = 28;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const words = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;
/** The numbers a text writes (a decimal comma read as a point; a range such as 10-14 gives both ends). */
export const numbersIn = (s) => [...String(s ?? '').matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

/** Every element of the chart: tied to a claim of this lesson (meta.claim) and grounded in this lesson. */
function chartClaimFaults(lesson, claims) {
  const out = [];
  const chart = lesson.model.chart;
  const check = (where, meta) => {
    if (claims.get(meta?.claim)?.type !== 'claim') out.push(fault('a10-claim', where, `"${where}" is tied to "${String(meta?.claim)}", which is not a claim of this lesson`));
    if (meta?.from?.lesson !== lesson.id) out.push(fault('a10-claim', where, `"${where}" is grounded in lesson "${String(meta?.from?.lesson)}", not "${lesson.id}"`));
  };
  for (const [id, s] of Object.entries(chart.machine.states ?? {})) {
    check(id, s.meta);
    for (const [ev, t] of Object.entries(s.on ?? {})) list(t).forEach((x, n) => check(`${id}.${ev}.${n}`, x.meta));
  }
  for (const [id, e] of Object.entries(chart.events ?? {})) check(`events.${id}`, { claim: e.claim, from: e.from });
  for (const p of list(chart.props)) if (claims.get(p.source)?.type !== 'claim') out.push(fault('a10-claim', p.id, `the property "${p.id}" rests on "${String(p.source)}", which is not a claim of this lesson`));
  return out;
}

function chartFaults(lesson, claims) {
  const chart = lesson.model.chart;
  const out = validateChart(chart).map((f) => fault('a10-chart', f.at, f.message));
  if (out.length) return out;
  for (const id of stagesOf(chart)) if (chart.machine.states[id].states) out.push(fault('a10-chart', id, `the stage "${id}" has stages inside it: a lifecycle is one level of stages`));
  for (const r of lifeReport(lesson).results) if (!r.ok) out.push(fault('a10-property', r.id, `${r.text}: ${r.verdict}, expected ${r.expect}`));
  out.push(...chartClaimFaults(lesson, claims), ...labelFaults(lesson, claims));
  const ru = lesson.model.words?.ru;
  if (!isObj(ru) || typeof ru.title !== 'string' || ru.title.trim() === '') out.push(fault('a10-words', 'ru', 'the chart has no Russian title'));
  for (const id of stagesOf(chart)) if (typeof ru?.states?.[id] !== 'string' || ru.states[id].trim() === '') out.push(fault('a10-words', id, `ru: the stage "${id}" has no word`));
  for (const id of Object.keys(chart.events ?? {})) if (typeof ru?.events?.[id] !== 'string' || ru.events[id].trim() === '') out.push(fault('a10-words', id, `ru: the event "${id}" has no word`));
  if (out.length) return out;
  return layoutFaults(lesson, (lang) => chartIn(lesson.model, lang));
}

function refFaults(lesson, claims) {
  const out = [];
  const states = new Set(stagesOf(lesson.model.chart));
  const moves = new Set(modelOf(lesson.model.chart).transitions.map((t) => t.key));
  const events = new Set(Object.keys(lesson.model.chart.events ?? {}));
  const props = new Set(list(lesson.model.chart.props).map((p) => p.id));
  for (const n of list(lesson.reason.nodes)) {
    for (const id of [n.claim, ...list(n.also)]) if (claims.get(id)?.type !== 'claim') out.push(fault('a10-claim', n.id, `node "${n.id}" cites "${String(id)}", which is not a claim of this lesson`));
    const a = n.act ?? {};
    const named = [...list(n.shows?.states), ...(n.shows?.active ? [n.shows.active] : []), ...list(a.states), ...(a.to ? [a.to] : []), ...(a.from ? [a.from] : []), ...list(a.options).flatMap((o) => (o?.state ? [o.state] : []))];
    for (const id of named) if (!states.has(id)) out.push(fault('a10-dangling', n.id, `node "${n.id}" names "${id}", which is not a stage of the chart`));
    for (const k of list(n.shows?.edges)) if (!moves.has(k)) out.push(fault('a10-dangling', n.id, `node "${n.id}" names the move "${k}", which the chart does not have`));
    for (const ev of [...list(a.events), ...(a.event ? [a.event] : [])]) if (!events.has(ev)) out.push(fault('a10-dangling', n.id, `node "${n.id}" names the event "${ev}", which the chart does not declare`));
    if (a.prop !== undefined && !props.has(a.prop)) out.push(fault('a10-dangling', n.id, `node "${n.id}" names the property "${a.prop}", which the chart does not state`));
  }
  return out;
}

function wordFaults(lesson, claims) {
  const out = [];
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang];
    if (!isObj(s)) { out.push(fault('a10-words', lang, `the lesson has no ${lang} words`)); continue; }
    for (const n of list(lesson.reason.nodes)) {
      const title = s[`${n.id}.title`]; const body = s[`${n.id}.body`];
      if (typeof title !== 'string' || words(title) === 0 || words(title) > TITLE_WORDS) out.push(fault('a10-words', n.id, `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words`));
      if (typeof body !== 'string' || words(body) === 0 || words(body) > BODY_WORDS) { out.push(fault('a10-words', n.id, `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words`)); continue; }
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
      for (const num of numbersIn(`${title} ${body}`)) if (!stated.has(num)) out.push(fault('a10-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is stated by no quote of its node`));
      if (n.act?.form === 'break') for (const o of list(n.act.options)) if (typeof s[`${n.id}.opt.${o.id}`] !== 'string') out.push(fault('a10-words', n.id, `${lang}: the option "${o.id}" of "${n.id}" has no words`));
    }
    if (typeof s['plate.check'] !== 'string') out.push(fault('a10-words', 'plate.check', `${lang}: the plate's check line has no words`));
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateA10Lesson(lesson, opts = {}) {
  if (!isObj(lesson) || lesson.format !== LESSON_FORMAT || lesson.pattern?.id !== PATTERN_ID || !isObj(lesson.model) || lesson.model.format !== LIFE
    || !isObj(lesson.model.chart) || !isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${LESSON_FORMAT} lesson of pattern ${PATTERN_ID} with a ${LIFE} model`)];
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
  const model = chartFaults(lesson, claims);
  out.push(...model, ...refFaults(lesson, claims), ...wordFaults(lesson, claims), ...sharedLessonFaults(lesson));
  if (model.length === 0) out.push(...actFaults(lesson));
  return out;
}
