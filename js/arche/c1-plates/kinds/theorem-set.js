/**
 * Plate kind "theorem-set": every string of one M followed by I and U, up to a length, set out by length as a figure
 * and its ground: a string is in the figure when MIU can derive it from MI (the theorems), in the ground when it cannot.
 * The decidable test of js/core/geb/miu.js (derivable: the count of I is not divisible by 3) draws the line; tests
 * check it against the breadth-first search.
 * plate: { length: 3..6 }       step: 0 the strings alone; 1 the figure shaded; 2 each string's count of I mod 3 beside it
 *
 * asks (value):  { what: 'count', length }         theorems of exactly that length (M included)
 *                { what: 'upto', length }          theorems of that length or shorter
 *                { what: 'ground-count', length }  strings of that length in the ground
 * asks (pick):   { what: 'ground' }                the option string that lies in the ground
 *                { what: 'figure' }                the option string that lies in the figure
 */
import { miu } from '../../../core/geb/index.js';
import { marks, sheet, widthOf, ring, wrap } from '../draw.js';

export const KIND = 'theorem-set';
const MIN = 2;

export function check(plate) {
  return Number.isInteger(plate.length) && plate.length >= 3 && plate.length <= 6 ? [] : ['the length is a whole number from 3 to 6'];
}

/** The strings of one length: M, then every word of I and U (I first), in order. */
function rowOf(len) {
  const k = len - 1; const out = [];
  for (let b = 0; b < 2 ** k; b += 1) out.push(`M${[...b.toString(2).padStart(k, '0')].map((d) => (d === '0' ? 'I' : 'U')).join('')}`);
  return out;
}
const lengths = (plate) => Array.from({ length: plate.length - MIN + 1 }, (_, i) => MIN + i);
export const stringsOf = (plate) => lengths(plate).flatMap(rowOf);
export const isFigure = (s) => miu.derivable(s);
const okLen = (plate, n) => Number.isInteger(n) && n >= MIN && n <= plate.length;

export const steps = () => 2;

export function answer(plate, ask) {
  if (!okLen(plate, ask?.length)) return null;
  if (ask.what === 'count') return rowOf(ask.length).filter(isFigure).length;
  if (ask.what === 'ground-count') return rowOf(ask.length).filter((s) => !isFigure(s)).length;
  if (ask.what === 'upto') return lengths(plate).filter((n) => n <= ask.length).flatMap(rowOf).filter(isFigure).length;
  return null;
}

export function test(plate, ask, value) {
  const s = String(value);
  if (!/^M[IU]*$/.test(s)) return false;
  if (ask?.what === 'ground') return !isFigure(s);
  if (ask?.what === 'figure') return isFigure(s);
  return false;
}

export const order = () => null;

export function facts(plate) {
  const all = stringsOf(plate); const figure = all.filter(isFigure).length;
  const out = [0, 1, 2, 3, all.length, figure, all.length - figure];
  for (const n of lengths(plate)) out.push(n, n - 1, rowOf(n).length, answer(plate, { what: 'count', length: n }), answer(plate, { what: 'ground-count', length: n }), answer(plate, { what: 'upto', length: n }));
  for (const s of stringsOf(plate)) out.push(miu.countI(s));
  return out;
}

const WORDS = {
  en: { len: (n) => `${n} letters`, legend: 'shaded: the theorems, the figure; plain: the ground', mod: 'in each ring: the count of I, mod 3' },
  ru: { len: (n) => `${n} букв${n < 5 ? 'ы' : ''}`, legend: 'закрашено: теоремы, это фигура; светлое: фон', mod: 'в каждом кружке: число I по модулю 3' },
};

function hiddenRows(plate, hide) {
  if (hide?.what === 'count' || hide?.what === 'ground-count') return new Set([hide.length]);
  if (hide?.what === 'upto') return new Set(lengths(plate).filter((n) => n <= hide.length));
  if (hide?.what === 'ground' || hide?.what === 'figure') return new Set(lengths(plate));
  return new Set();
}

export function draw(plate, { step = 2, compact = false, lang = 'en', hide = null }) {
  const s = sheet(compact); const m = marks('t'); const w = WORDS[lang] ?? WORDS.en;
  const away = hiddenRows(plate, hide);
  const size = 13; const boxH = 24; const badge = step >= 2 ? 22 : 0;
  const x0 = s.pad; const x1 = s.w - s.pad;
  let y = s.pad;
  for (const n of lengths(plate)) {
    const asked = away.has(n);
    y += s.note + 4;
    m.text(`len${n}`, x0, y, w.len(n), { size: s.note, ink: 'ink-3', weight: 700, role: 'note' });
    if (asked && step >= 1) m.text(`q${n}`, x0 + 80, y, '?', { size: s.note, ink: 'accent-ink', weight: 700, role: 'note' });
    y += 8;
    let x = x0;
    rowOf(n).forEach((str, i) => {
      const bw = widthOf(str, size, true) + 16 + badge;
      if (x + bw > x1) { x = x0; y += boxH + 6; }
      const fig = !asked && step >= 1 && isFigure(str);
      m.rect(`b${n}.${i}`, x, y, bw, boxH, { ink: fig ? 'b-ink' : 'ink-3', fill: fig ? 'b-wash' : 'paper', width: fig ? 1.25 : 0.8 });
      m.text(`s${n}.${i}`, x + 8, y + boxH / 2 + 5, str, { size, ink: 'ink', lang: 'zxx' });
      if (step >= 2 && !asked) {
        const k = miu.countI(str) % 3;
        m.path(`m${n}.${i}`, ring(x + bw - 13, y + boxH / 2, 8), { ink: k ? 'b' : 'd', width: 1.5 });
        m.text(`mn${n}.${i}`, x + bw - 13, y + boxH / 2 + 4, k, { size: s.note, anchor: 'middle', ink: k ? 'b-ink' : 'd-ink', weight: 700, role: 'note' });
      }
      x += bw + 6;
    });
    y += boxH + 6;
  }
  const notes = [...(step >= 1 ? [w.legend] : []), ...(step >= 2 ? [w.mod] : [])];
  notes.forEach((t, k) => wrap(t, compact ? 52 : 100).forEach((row, j) => { y += s.note + 4; m.text(`leg${k}.${j}`, x0, y, row, { size: s.note, ink: 'ink-3', role: 'note' }); }));
  return { w: s.w, h: Math.ceil(y + s.pad + 4), objects: m.list };
}
