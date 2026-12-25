// A chart or readout in a scene step must agree with the numbers its lesson step states
// (computed beats asserted). Pure.
//
//   sceneDisagreements(lesson) -> [{ step, for, quantity, label, value, stated }]
//
// What is judged: the quantities a scene step shows on its subjects (its `on` and the actor of its
// callout: what the room frames and labels), and the readouts the room shows instead when those carry
// none (scene-readouts.js readoutsOf: what the step's verbs act on), that are read as numbers, either a readout (the
// quantity has a unit) or a bar of a chart (the actor is a chart prop). One is held to the step's
// numbers when a sentence of the step's text holds a number and a content word of the quantity's
// label ("Efficiency is that work as a fraction of the heat absorbed: six percent" speaks of
// "Heat in" and "Work out"). Its value at the end of the scene step must then read as a number the
// step states (a number of its sentence, a value its view sets, a numeral of a mark) or as the
// sum, difference, product or ratio of two of them (980 healthy of 1000 with 20 ill).
// A step whose text states no number is not judged; the scene validator's word check covers the rest.

import { sceneStateAt } from '../scene/replay.js';
import { numeralsIn } from '../scene/numerals.js';
import { readoutsOf } from './scene-readouts.js';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);

/** Props whose quantities are drawn as the bars or needles of a chart. */
export const CHART_PROPS = Object.freeze(new Set(['axis-frame']));
/** Words of a label too common to tie it to a sentence. */
const COMMON = new Set(['the', 'and', 'with', 'from', 'into', 'this', 'that', 'what', 'made', 'about', 'all', 'told', 'side', 'over', 'each', 'per', 'out', 'for', 'one']);
/** Two words are the same word when they share this many leading letters (heat / heated, reject / rejected). */
const STEM = 5;
/** Zero, a half and the tens, which numeralsIn leaves out; "one" and "two" still count things in the picture. */
const SMALL = Object.freeze({ zero: 0, half: 0.5, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 });
/** Russian number words, in the forms a sentence uses ("четырёх из пяти"). */
const RU = Object.freeze({ ноль: 0, ноля: 0, нуля: 0, половина: 0.5, три: 3, трёх: 3, трех: 3, четыре: 4, четырёх: 4, четырех: 4, пять: 5, пяти: 5, шесть: 6, шести: 6, семь: 7, семи: 7, восемь: 8, восьми: 8, девять: 9, девяти: 9, десять: 10, десяти: 10, двадцать: 20, двадцати: 20, тридцать: 30, сорок: 40, сорока: 40, пятьдесят: 50, сто: 100, ста: 100, тысяча: 1000, тысячи: 1000 });
const DIGITS = /(?<![\p{L}\p{N}_.])[-−]?\d+(?:\.\d+)?(?![\p{L}\p{N}_])/gu;

const wordsOf = (text) => (String(text ?? '').toLowerCase().match(/\p{L}+/gu) ?? []);
const stemOf = (w) => w.slice(0, STEM);
const sentencesOf = (text) => String(text ?? '').split(/(?<=[.!?])\s+/);

/** Every number a sentence writes, the small ones and the tens included. */
export function numbersIn(sentence) {
  const out = numeralsIn(sentence).map((n) => n.value);
  for (const m of String(sentence ?? '').matchAll(DIGITS)) {
    const v = Number(m[0].replace('−', '-'));
    if (Math.abs(v) <= 2 && !m[0].includes('.')) out.push(v); // numeralsIn keeps decimals and leaves out 0, 1 and 2
  }
  for (const w of wordsOf(sentence)) if (Object.hasOwn(SMALL, w)) out.push(SMALL[w]); else if (Object.hasOwn(RU, w)) out.push(RU[w]);
  return out;
}

/** Does the text state a number for the quantity? One of its sentences holds a number and a content word of the label. */
export function speaksOf(text, label) {
  const keys = wordsOf(label).filter((w) => w.length >= 4 && !COMMON.has(w)).map(stemOf);
  if (keys.length === 0) return false;
  return sentencesOf(text).some((s) => numbersIn(s).length > 0 && wordsOf(s).some((w) => w.length >= 4 && keys.includes(stemOf(w))));
}

/** The numbers a lesson step states: the numbers of its sentence and marks, the values its view sets. */
export function statedBy(step) {
  const out = numbersIn(step?.say);
  const view = step?.show?.view;
  for (const v of Object.values(isObj(view?.set) ? view.set : {})) if (isNum(v)) out.push(v);
  for (const m of list(view?.mark)) out.push(...numbersIn(m?.as));
  return [...new Set(out)];
}

/** Half of the last digit a number is written to, at most two decimals: 6 -> 0.5, 0.05 -> 0.005. */
const halfUnit = (s) => 0.5 * 10 ** -Math.min(2, (String(s).split('.')[1] ?? '').length);

/**
 * Does a shown value read as a stated number (within half its last written digit, at most two
 * decimals, or one percent of it; a share as its
 * percent), or as one worked from two different stated numbers by one operation?
 */
export function agrees(value, stated) {
  const near = (v, s) => Math.abs(v - s) <= Math.max(0.01 * Math.abs(s), halfUnit(s));
  const reads = (s) => near(value, s) || near(value * 100, s) || near(value, s * 100);
  if (stated.some(reads)) return true;
  for (let i = 0; i < stated.length; i += 1) {
    for (let j = 0; j < stated.length; j += 1) {
      if (i === j) continue;
      const [a, b] = [stated[i], stated[j]];
      if ([a + b, a - b, a * b, b === 0 ? NaN : a / b].some((w) => isNum(w) && reads(w))) return true;
    }
  }
  return false;
}

/**
 * Every quantity a scene step shows as a number on its subjects that its lesson step speaks of with
 * numbers the quantity does not read. Empty when the lesson has no scene.
 * @param {object} lesson
 * @returns {{ step: number, for: string, quantity: string, label: string, value: number, stated: number[] }[]}
 */
export function sceneDisagreements(lesson) {
  const scene = lesson?.scene;
  if (!isObj(scene) || !Array.isArray(scene.steps)) return [];
  const steps = new Map(list(lesson.steps).filter(isObj).map((s) => [s.id, s]));
  const propOf = new Map(list(scene.actors).filter(isObj).map((a) => [a.id, a.prop]));
  const numeric = (q) => (typeof q.unit === 'string' && q.unit.trim() !== '') || CHART_PROPS.has(propOf.get(q.show.on));
  const quantities = list(scene.quantities).filter((q) => isObj(q) && typeof q.id === 'string' && isObj(q.show) && numeric(q));
  const out = [];
  scene.steps.forEach((s, i) => {
    const step = steps.get(s?.for);
    if (!step || typeof step.say !== 'string') return;
    const stated = statedBy(step);
    if (stated.length === 0) return;
    const subjects = new Set([...list(s?.on), s?.callout?.on].filter((id) => typeof id === 'string'));
    const spoken = quantities.filter((q) => speaksOf(step.say, q.label ?? q.id));
    if (spoken.length === 0) return;
    let state;
    try { state = sceneStateAt(scene, i, Infinity); } catch { return; } // a scene that cannot be replayed is reported by the scene validator
    // what the frame reads: the subjects' quantities, and the readouts the room shows when they carry none (what the verbs act on)
    const read = new Set(readoutsOf(scene, s, state));
    const shown = spoken.filter((q) => subjects.has(q.show.on) || read.has(q.id));
    for (const q of shown) {
      const value = state?.values?.[q.id];
      if (isNum(value) && !agrees(value, stated)) out.push({ step: i, for: s.for, quantity: q.id, label: q.label ?? q.id, value, stated });
    }
  });
  return out;
}
