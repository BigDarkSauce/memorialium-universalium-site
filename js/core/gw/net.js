/**
 * Many rivals and one number that can only fall (Cohen and Grossberg 1983, Theorem 1; study docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md
 * section 7; film w17). The law is
 *   x_i' = a_i(x_i) [ b_i(x_i) - sum_k C[i][k] d(x_k) ]                                  C[i][k]: how hard k presses on i
 * and the number
 *   V(x) = - sum_i (integral from 0 to x_i of b_i d') + 1/2 sum_i sum_k C[i][k] d(x_i) d(x_k).
 * With equal strengths, C[i][k] = C[k][i], V' = - sum_i a_i d'(x_i) [drive_i]^2. Without them V feels only the mean of the two strengths, and
 * there is a rest, `extra`, which carries no square and may have either sign. Pure.
 *
 * A net: { C, n, a(i, x), b(i, x), d(x), slope(x) = d', own(i, x) = the integral of b_i d' from 0 to x }.
 */
import { ring } from './rivals.js';
import { sequence } from './quench.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a) => a.reduce((s, v) => s + v, 0);
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * b[i]; return s; };

/** The part of a table that is equal at both ends, and what is left: a pull one way that is a push the other way. */
export const even = (C) => C.map((row, i) => row.map((v, k) => (v + C[k][i]) / 2));
export const turned = (C) => C.map((row, i) => row.map((v, k) => (v - C[k][i]) / 2));
export const isEven = (C, tol = 0) => C.every((row, i) => row.every((v, k) => Math.abs(v - C[k][i]) <= tol));

/** The plain net, whose signal is the activity itself: x_i' = x_i (own_i - sum C x). */
export const plain = (C, own = C.map(() => 1)) => Object.freeze({ C, n: C.length, a: (i, x) => x, b: (i) => own[i], d: (x) => x, slope: () => 1, own: (i, x) => own[i] * x });
/** The ring of three rivals (rivals.js) as such a net. */
export const ringNet = (law) => plain(ring(law));

/** What is left of each rival's own rate when all pulls are taken off: above 0 it rises, below 0 it sinks. */
export function drives(net, x) { const s = x.map(net.d); return x.map((v, i) => net.b(i, v) - dot(net.C[i], s)); }
export const speeds = (net, x) => drives(net, x).map((g, i) => net.a(i, x[i]) * g);
/** The count of one cord: one number for its two ends. */
export const cordCount = (net, x, i, k) => ((net.C[i][k] + net.C[k][i]) / 2) * net.d(x[i]) * net.d(x[k]);
/** The number V. Every cord between two is counted once, a rival's hold on itself by half. */
export function value(net, x) {
  let v = 0; for (let i = 0; i < net.n; i += 1) { v += cordCount(net, x, i, i) / 2 - net.own(i, x[i]); for (let k = 0; k < i; k += 1) v += cordCount(net, x, i, k); } return v;
}
/** How V changes when only x_i is moved (its slope along x_i), for any table. */
export function slopes(net, x) { const s = x.map(net.d); const E = even(net.C); return x.map((v, i) => net.slope(v) * (dot(E[i], s) - net.b(i, v))); }
/** The part of each rival in the fall of V: pace, times slope of the signal, times the square of the drive. Never below 0. */
export const squares = (net, x) => drives(net, x).map((g, i) => net.a(i, x[i]) * net.slope(x[i]) * g * g);
/** What unequal strengths leave over; 0 when all are equal. */
export function extra(net, x) { const s = x.map(net.d); const v = speeds(net, x); const D = turned(net.C); return -sum(x.map((q, i) => net.slope(q) * v[i] * dot(D[i], s))); }
/** dV/dt along the law, for any table. It is `extra` less the sum of the squares. */
export const fall = (net, x) => dot(slopes(net, x), speeds(net, x));

/** One step of the classical fourth-order rule. */
export function step(net, x, h) {
  const add = (k, c) => x.map((v, i) => v + c * k[i]); const a = speeds(net, x); const b = speeds(net, add(a, h / 2)); const c = speeds(net, add(b, h / 2)); const e = speeds(net, add(c, h));
  return x.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + e[i]));
}
/** A run. -> { T, dt, states, numbers (V at each kept state), worst (the largest dV/dt met), end, pace (largest speed at the end), at(t), number(t) } */
export function run(net, start, T, { h = 0.01, keep = 10 } = {}) {
  const N = Math.round(T / h); let x = [...start]; const states = [x]; let worst = fall(net, x);
  for (let j = 1; j <= N; j += 1) { x = step(net, x, h); worst = Math.max(worst, fall(net, x)); if (j % keep === 0) states.push(x); }
  const dt = h * keep; const numbers = states.map((s) => value(net, s)); const last = states.length - 1;
  const mix = (t, f) => { const u = Math.max(0, Math.min(last, t / dt)); const k = Math.min(last - 1, Math.floor(u)); return f(k, u - k); };
  return Object.freeze({ T, dt, states, numbers, worst, end: x, pace: Math.max(...speeds(net, x).map(Math.abs)),
    at: (t) => mix(t, (k, u) => states[k].map((v, i) => v + u * (states[k + 1][i] - v))), number: (t) => mix(t, (k, u) => numbers[k] + u * (numbers[k + 1] - numbers[k])) });
}

// ---- nets drawn by lot -------------------------------------------------------------------------------------------------------------------
export const SILENT = 0.1; // under this activity no signal is sent
const cut = (w) => Math.max(w - SILENT, 0) ** 2; const cutSlope = (w) => 2 * Math.max(w - SILENT, 0);
const times = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((u, i) => q.forEach((v, j) => { r[i + j] += u * v; })); return r; };
/** The dividing (shunting) net: x' = x [ ((2 - x)(6 d(x) + I_i)) / x - A_i - sum C d ], signal d = (x - .1)^2 above .1, none below. */
export function dividing(C, A, I) {
  // b_i d' above the threshold is a polynomial P(s) / s - A d'; its integral is a polynomial and a logarithm.
  const own = I.map((input) => { const inner = times([-SILENT, 1], [-SILENT, 1]).map((v) => 6 * v); inner[0] += input; return times(times([2, -1], inner), [-2 * SILENT, 2]); });
  const upTo = (P, s) => P[0] * Math.log(s) + P.slice(1).reduce((r, c, k) => r + (c * s ** (k + 1)) / (k + 1), 0);
  return Object.freeze({ C, n: C.length, a: (i, x) => x, b: (i, x) => ((2 - x) * (6 * cut(x) + I[i])) / x - A[i], d: cut, slope: cutSlope, own: (i, x) => (x <= SILENT ? 0 : upTo(own[i], x) - upTo(own[i], SILENT) - A[i] * cut(x)) });
}
/**
 * `count` nets of four with starts, by lot (the order of draws is that of check/g02-synthesis.mjs, so both meet the same nets).
 * -> { even: [{ net, start }], oneway: [...] }; in the second row the strengths of a pair are drawn apart, and each is made 20 times weaker or doubled.
 */
export function lot(count = 24, seed = 7) {
  const r = sequence(seed); const between = (a, b) => a + (b - a) * r(); const four = range(4);
  const draw = (equal) => {
    const L = four.map(() => four.map(() => between(0, 3))); const C = L.map((row, i) => row.map((v, k) => (equal ? (v + L[k][i]) / 2 : i === k ? v : v * (r() < 0.5 ? 0.05 : 2))));
    const A = four.map(() => between(0.1, 0.4)); const I = four.map(() => between(0.02, 0.3)); return { net: dividing(C, A, I), start: four.map(() => between(0.1, 1.5)) };
  };
  return Object.freeze({ even: range(count).map(() => draw(true)), oneway: range(count).map(() => draw(false)) });
}
/** Does the ring of three (al, be) come to rest from an uneven start? May and Leonard: only a ring with al < 1 < be (or the other way) and al + be of 2 or more goes round for ever. */
export const ringRests = ({ al, be }) => !((al - 1) * (be - 1) < 0 && al + be >= 2);
