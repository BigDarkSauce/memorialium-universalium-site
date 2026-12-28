/**
 * The quenching threshold (Grossberg 1973, Theorem 4; study docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 3; film w12).
 * Cells compete by the law of ./competition.js with a signal that rises faster than its cell up to a bend, then straight:
 *   f(w) = C w g(w),  g(w) = w / bend below the bend, 1 from the bend on.
 * Such a field rests at a total of at most FULL = B - A/C, so a cell of share X can rest at X FULL at most. To hold its place it must reach
 * the bend, hence the mark on its SHARE:  theta = bend / (B - A/C).  A, B, C and the bend are our own choice. Pure.
 */
import { contest } from './competition.js';

export const LAW = Object.freeze({ A: 0.1, B: 1, C: 1, bend: 0.2 });
export const total = (x) => x.reduce((a, b) => a + b, 0);
export const shares = (x) => { const s = total(x); return x.map((v) => v / s); };
/** What a cell earns for each unit of itself, over C: it climbs to 1 at the bend and stays there. */
export const perUnit = (w, { bend } = LAW) => Math.min(w / bend, 1);
export const signal = (law = LAW) => (w) => law.C * w * perUnit(w, law);
/** The average of perUnit over the field, each cell counted by its share: who earns less loses share. */
export const average = (x, law = LAW) => total(shares(x).map((X, i) => X * perUnit(x[i], law)));
export const full = ({ A, B, C } = LAW) => B - A / C;
export const mark = (law = LAW) => law.bend / full(law);
export const grow = (start, T, { h = 0.05, straight = false, law = LAW } = {}) => contest(start, T, { h, A: law.A, B: law.B, f: straight ? (w) => law.C * w : signal(law) });

/** The run from a start, sampled every `every` units up to T; at(t) reads it between the samples. */
export function run(start, T = 16, { every = 0.1, ...o } = {}) {
  const rows = [[...start]]; const n = Math.round(T / every); for (let i = 0; i < n; i += 1) rows.push(grow(rows[i], every, o));
  const at = (t) => { const u = Math.min(n, Math.max(0, t / every)); const i = Math.min(n - 1, Math.floor(u)); return rows[i].map((v, k) => v + (rows[i + 1][k] - v) * (u - i)); };
  return Object.freeze({ start: Object.freeze([...start]), rows, end: rows[n], at });
}

/** What the theorem says of the least cell from the start alone: 'lost', 'kept' (the whole pattern), or 'open' where only a run decides. */
export function verdict(start, law = LAW) {
  const X = shares(start); const least = Math.min(...X);
  if (least * Math.min(full(law), total(start)) >= law.bend) return 'kept';
  return least < mark(law) && least < Math.max(...X) ? 'lost' : 'open';
}

const GONE = 1e-4;
/** Runs until every cell is gone or sure to stay: { end, lives: [true|false], t }. */
export function fate(start, { law = LAW, step = 1, most = 600 } = {}) {
  let x = [...start]; let t = 0; const E = full(law);
  for (; t < most; t += step) { const s = total(x); if (x.every((v) => v < GONE || (v / s) * Math.min(E, s) >= law.bend * (1 + 1e-6))) break; x = grow(x, step, { h: 0.1, law }); }
  return { end: x, lives: x.map((v) => v >= GONE), t };
}

/** A bed of woods of three: the least tree has share X, the others split the rest `split` to 1 - split; the heights add up to T. */
export const bedStart = (X, T, split = 0.48) => [X, (1 - X) * split, (1 - X) * (1 - split)].map((v) => v * T);
export const bed = (Xs, Ts) => Ts.flatMap((T, row) => Xs.map((X, col) => { const s = bedStart(X, T); return Object.freeze({ X, T, row, col, lives: fate(s).lives[0], says: verdict(s) }); }));

/** A fixed sequence of numbers in 0..1, the same as the study's check script uses. */
export function sequence(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
/** The study's 200 woods of three: for each cell that starts under the activity `bend`, whether it is kept. */
export function underTheLine(woods = 200, law = LAW) {
  const r = sequence(3); const between = (a, b) => a + (b - a) * r(); const out = [];
  for (let c = 0; c < woods; c += 1) { const x = shares([0, 1, 2].map(() => between(0.1, 1))).map((v) => v * between(0.3, 1)); const { lives } = fate(x, { law }); x.forEach((v, i) => { if (v < law.bend) out.push(lives[i]); }); }
  return out;
}
