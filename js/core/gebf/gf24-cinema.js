/**
 * Station gf24 (book gebf): helpers its films draw with, on top of js/core/gebf/life.js. Pure: no DOM, no clock, no randomness.
 *
 *   WINDOWS                       the eight windows 111 .. 000 as [l, c, r], in the order a rule number's bits are read
 *   outputs(rule)                 the new cell for each window, in that order (the rule number's binary digits)
 *   rows(rule, steps, width?)     steps + 1 rows from one live cell in the middle (width odd; default 2·steps + 3)
 *   binomialRow(n)                C(n, 0) .. C(n, n) as exact integers (BigInt-free: n ≤ 60)
 *   lifeRun(cells, n, rule?)      life.run, cached by its arguments
 *   extinctAt(cells, rule, max)   the first generation with no live cell, or null
 *   coarseMatches(rowsN, rule)    rule 90 from one cell: the even rows at the even offsets equal rows 0 .. rowsN − 1 (each row a case)
 *   ringGoesDark(n)               every one of the 2ⁿ starts of a rule-90 ring of n cells reaches all-dark (true for n = 8)
 *   GATES: crossing(a, b), not(a), and(a, b), or(a, b)   our marble model: two streams crossing lose the marbles that meet
 *   antTrips(seed, from, to)      the colony's trips started in [from, to): { short, long }
 */
import { next, live } from '../geb/automaton.js';
import { run as lifeRunRaw, ringStep, runFromOne, coarse, window as cut } from './life.js';
import { colony } from '../geb/minds-cinema.js';

export const WINDOWS = Object.freeze([7, 6, 5, 4, 3, 2, 1, 0].map((n) => Object.freeze([(n >> 2) & 1, (n >> 1) & 1, n & 1])));
export const windowText = (w) => w.join('');
export const outputs = (rule) => WINDOWS.map(([l, c, r]) => next(rule, l, c, r));

/** steps + 1 rows of `rule` from one live cell at the middle of a row of `width` cells (dead beyond the edges). */
export function rows(rule, steps, width = 2 * steps + 3) {
  const out = [Array.from({ length: width }, (_, i) => (i === (width - 1) / 2 ? 1 : 0))];
  for (let t = 0; t < steps; t += 1) { const r = out[t]; out.push(r.map((c, i) => next(rule, r[i - 1] ?? 0, c, r[i + 1] ?? 0))); }
  return out;
}

/** Row n of Pascal's triangle, exact for n ≤ 60 (every entry below 2⁵³). */
export function binomialRow(n) {
  let row = [1];
  for (let k = 0; k < n; k += 1) row = [1, ...row.slice(1).map((x, i) => x + row[i]), 1];
  return row;
}

const RUNS = new Map();
/** life.run with a cache (the films ask for the same runs every frame). */
export function lifeRun(cells, n, rule = { birth: [3], survive: [2, 3] }) {
  const key = JSON.stringify([cells, n, rule]);
  if (!RUNS.has(key)) RUNS.set(key, Object.freeze(lifeRunRaw(cells, n, rule).map((g) => Object.freeze(g))));
  return RUNS.get(key);
}
/** The first generation (1 .. max) with no live cell, or null. */
export function extinctAt(cells, rule, max = 20) {
  const r = lifeRun(cells, max, rule); const g = r.findIndex((c, i) => i > 0 && c.length === 0);
  return g < 0 ? null : g;
}

/** Rule 90 from one cell, 2·rowsN − 1 steps: row 2t at the even offsets from the centre is row t, for t = 0 .. rowsN − 1. */
export function coarseMatches(rowsN = 32, rule = 90) {
  const fine = runFromOne(rule, 2 * (rowsN - 1)); const crs = coarse(fine, 2); const small = runFromOne(rule, rowsN - 1);
  // the coarse rows are rowsN − 1 cells each side of the centre; row t of the small run is live only within t ≤ rowsN − 1 of it
  const half = rowsN - 1;
  return small.map((row, t) => { const a = cut(crs[t], half); const b = cut(row, half); return a.length === b.length && a.every((x, i) => x === b[i]); });
}

/** Every start of a rule-90 ring of n cells reaches the all-dark row within 2ⁿ steps. */
export function ringGoesDark(n) {
  for (let s = 0; s < 2 ** n; s += 1) {
    let r = Array.from({ length: n }, (_, i) => (s >> i) & 1); let k = 0;
    while (live(r) && k <= 2 ** n) { r = ringStep(r, 90); k += 1; }
    if (live(r)) return false;
  }
  return true;
}

/** Our marble model of two streams crossing: where both carry a marble, both are lost; a lone marble rolls on. */
export const crossing = (a, b) => ({ a: a & (1 - b), b: b & (1 - a) });
/** NOT: the input crosses a clock that always carries a marble; the clock's survivor is the output. */
export const not = (a) => crossing(a, 1).b;
/** AND: b is turned to NOT b, which then crosses a: a's survivor is a AND b. */
export const and = (a, b) => crossing(a, not(b)).a;
/** OR from NOT and AND (De Morgan): NOT (NOT a AND NOT b). */
export const or = (a, b) => not(and(not(a), not(b)));

/** The colony's trips started at the nest in ticks [from, to): how many took each branch. */
export function antTrips(seed, from, to) {
  const r = colony({ seed }); const ts = r.trips.filter((x) => x.tick >= from && x.tick < to);
  return { short: ts.filter((x) => x.br === 'S').length, long: ts.filter((x) => x.br === 'L').length };
}

// ---- how well a coarse level predicts itself --------------------------------------------------------------------------------------
// The same seeded ring as life.coarseError: 256 cells, half alive, 200 steps; the coarse state is the even cells, and its "next" is
// the even cells two fine steps later. Each sample is the coarse window (left, centre, right even cells, as 4l + 2c + r) and the
// value that actually came.
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };
const SAMPLES = new Map();
export function coarseSamples(rule, seed = 11) {
  const key = `${rule}/${seed}`; if (SAMPLES.has(key)) return SAMPLES.get(key);
  const rnd = lcg(seed); const N = 256; let row = Array.from({ length: N }, () => (rnd() < 0.5 ? 1 : 0)); const out = [];
  const even = (r) => r.filter((_, i) => i % 2 === 0);
  for (let t = 0; t < 200; t += 1) {
    const r1 = ringStep(row, rule); const r2 = ringStep(r1, rule); const e = even(row); const a = even(r2); const n = e.length;
    for (let i = 0; i < n; i += 1) out.push([4 * e[(i - 1 + n) % n] + 2 * e[i] + e[(i + 1) % n], a[i]]);
    row = r1;
  }
  SAMPLES.set(key, out); return out;
}
/** The share of samples a coarse rule gets wrong. */
export const coarseRuleError = (samples, coarseRule) => samples.filter(([w, a]) => ((coarseRule >> w) & 1) !== a).length / samples.length;
/** The best of all 256 elementary rules as the coarse level's own law: its number and its error (ties: the lowest number). */
export function bestCoarseRule(samples) {
  let best = { rule: 0, error: Infinity };
  for (let r = 0; r < 256; r += 1) { const e = coarseRuleError(samples, r); if (e < best.error - 1e-12) best = { rule: r, error: e }; }
  return best;
}
/** The same bound counted directly: for each window, the minority of what came is unavoidable. */
export function majorityError(samples) {
  const c = Array.from({ length: 8 }, () => [0, 0]); samples.forEach(([w, a]) => { c[w][a] += 1; });
  return c.reduce((s, [z, o]) => s + Math.min(z, o), 0) / samples.length;
}
