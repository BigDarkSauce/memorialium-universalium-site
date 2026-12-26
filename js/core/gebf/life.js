/**
 * Cellular automata, levels and emergence (GEB foundations, station gf24). Pure: no DOM, no clock, no randomness (seeded
 * helpers take their seed). Reuses geb/automaton.js (next, stepRow, run, live) and geb/minds-cinema.js (colony, shortShare).
 *
 * Elementary automata: a rule 0..255 reads bit 4l + 2c + r (111 is bit 7, 000 bit 0). A row is an array of 0/1.
 *   RULE_COUNT   ruleBits(rule) -> '01011010' for 90   ruleFromBits(bits)   isXorOfNeighbours(rule)   popcount(n)
 *   runFromOne(rule, steps) -> rows from one live cell (cells beyond the edge dead; wide enough never to touch it)
 *   rule90Counts(n)   rule90IsPascalMod2(n)   centreColumn(rule, rows)
 *   mirrorRule(rule)   complementRule(rule)   equivalenceClasses() -> 88 classes (cached)   RULE_110_UNIVERSAL [ext]
 *   ringStep(row, rule)   carsAfter(row, rule, steps)   trafficRuns(count, seed)
 *   coarse(rows, k)   window(row, n)   coarseError(rule, seed)   ringCycle(rule, n)   longestRingCycle(rule, n)
 * The Game of Life: cells are [x, y] pairs; a rule is { birth, survive } (B3/S23 by default).
 *   step(cells, rule)   run(cells, n, rule) -> n + 1 phases   population(cells)   sorted(cells)
 *   isSpaceship(cells, maxGen, rule) -> { period, dx, dy } | null   isOscillator(cells, maxGen, rule) -> period | null
 *   BLOCK   BLINKER   GLIDER   gliderOrientations()   antShares(seed) -> { early, late }
 */
import { next, run as runRows, live } from '../geb/automaton.js';
import { colony, shortShare } from '../geb/minds-cinema.js';

/** @typedef {[number, number]} Cell */
/** @typedef {{ birth: number[], survive: number[] }} LifeRule */

export const RULE_COUNT = 2 ** 8;
/** The rule's outputs for 111, 110, ..., 000. */
export const ruleBits = (rule) => rule.toString(2).padStart(8, '0');
export const ruleFromBits = (bits) => parseInt(bits, 2);
const NEIGHBOURHOODS = Array.from({ length: 8 }, (_, n) => [(n >> 2) & 1, (n >> 1) & 1, n & 1]);
/** The new cell is l XOR r on every neighbourhood. */
export const isXorOfNeighbours = (rule) => NEIGHBOURHOODS.every(([l, c, r]) => next(rule, l, c, r) === (l ^ r));
export const popcount = (n) => n.toString(2).split('').filter((b) => b === '1').length;

/** steps + 1 rows from a single live cell in the middle of a row of 2·steps + 3 cells. */
export const runFromOne = (rule, steps) => runRows({ rule, width: 2 * steps + 3, start: [steps + 1], steps });
/** Live cells in rows 0..n−1 of rule 90 from one cell. */
export const rule90Counts = (n) => runFromOne(90, n - 1).map(live);
/** Row t of rule 90 has C(t, j) mod 2 at offset −t + 2j from the centre (Lucas: odd iff j's bits lie in t's) and 0 elsewhere. */
export function rule90IsPascalMod2(n) {
  const steps = n - 1; const rows = runFromOne(90, steps); const c = steps + 1;
  return rows.every((row, t) => row.every((cell, i) => {
    const off = i - c + t;
    const want = off >= 0 && off <= 2 * t && off % 2 === 0 && ((off / 2) & t) === off / 2 ? 1 : 0;
    return cell === want;
  }));
}
/** The centre cell of each of the first `rows` rows, from one live cell. */
export function centreColumn(rule, rows) {
  const steps = rows - 1;
  return runFromOne(rule, steps).map((row) => row[steps + 1]);
}

/** The rule seen in a mirror: left and right exchanged. */
export function mirrorRule(rule) {
  let out = 0;
  for (let n = 0; n < 8; n += 1) out |= next(rule, n & 1, (n >> 1) & 1, (n >> 2) & 1) << n;
  return out;
}
/** The rule with live and dead exchanged everywhere (inputs and output). */
export function complementRule(rule) {
  let out = 0;
  for (let n = 0; n < 8; n += 1) out |= (1 - ((rule >> (7 - n)) & 1)) << n;
  return out;
}
let CLASSES = null;
/** The 256 rules grouped under mirror, complement and both, by brute force. */
export function equivalenceClasses() {
  if (CLASSES) return CLASSES;
  const seen = new Set(); const out = [];
  for (let r = 0; r < RULE_COUNT; r += 1) {
    if (seen.has(r)) continue;
    const cls = [...new Set([r, mirrorRule(r), complementRule(r), mirrorRule(complementRule(r))])].sort((a, b) => a - b);
    cls.forEach((x) => seen.add(x));
    out.push(Object.freeze(cls));
  }
  CLASSES = Object.freeze(out);
  return CLASSES;
}
/** Stated, not computed here. */
export const RULE_110_UNIVERSAL = Object.freeze({ statement: 'rule 110 is Turing-universal, given an unbounded initial pattern', who: 'Matthew Cook, 2004', source: 'ext' });

/** One step on a ring (the ends are neighbours). */
export const ringStep = (row, rule) => row.map((c, i) => next(rule, row[(i - 1 + row.length) % row.length], c, row[(i + 1) % row.length]));
/** Live cells after `steps` steps on a ring. */
export function carsAfter(row, rule, steps) {
  let r = row;
  for (let t = 0; t < steps; t += 1) r = ringStep(r, rule);
  return live(r);
}

// The linear congruential sequence of the study's scratch scripts, kept with its float arithmetic.
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };

/** count seeded rings of 200 cells (densities 0.3, 0.5, 0.7 in turn) run 400 steps by rule 184. */
export function trafficRuns(count, seed = 11) {
  const rnd = lcg(seed); const out = [];
  for (let k = 0; k < count; k += 1) {
    const density = [0.3, 0.5, 0.7][k % 3];
    const row = Array.from({ length: 200 }, () => (rnd() < density ? 1 : 0));
    out.push({ density, carsBefore: live(row), carsAfter: carsAfter(row, 184, 400) });
  }
  return out;
}

/** Every k-th row, each sampled at every k-th cell out from its centre (the result's centre is its middle cell). */
export function coarse(rows, k = 2) {
  const c = (rows[0].length - 1) / 2; const m = Math.floor(c / k);
  const out = [];
  for (let t = 0; k * t < rows.length; t += 1) out.push(Array.from({ length: 2 * m + 1 }, (_, j) => rows[k * t][c + k * (j - m)]));
  return out;
}
/** The cells within n of a row's centre. */
export const window = (row, n) => { const c = (row.length - 1) / 2; return row.slice(c - n, c + n + 1); };

/**
 * How often the coarse model is wrong: on a seeded random ring of 256 cells, the even cells two fine steps later are
 * predicted by one step of the same rule on the even cells now (200 times). 0 for rule 90; about ½ for rule 30.
 */
export function coarseError(rule, seed = 11) {
  const rnd = lcg(seed); const N = 256;
  let row = Array.from({ length: N }, () => (rnd() < 0.5 ? 1 : 0));
  const even = (r) => r.filter((_, i) => i % 2 === 0);
  let err = 0; let tot = 0;
  for (let t = 0; t < 200; t += 1) {
    const r1 = ringStep(row, rule); const r2 = ringStep(r1, rule);
    const pred = ringStep(even(row), rule); const act = even(r2);
    pred.forEach((x, i) => { tot += 1; if (x !== act[i]) err += 1; });
    row = r1;
  }
  return err / tot;
}

function cycleFrom(row, rule) {
  const seenAt = new Map(); let r = row; let t = 0;
  while (!seenAt.has(r.join(''))) { seenAt.set(r.join(''), t); t += 1; r = ringStep(r, rule); }
  return { prePeriod: seenAt.get(r.join('')), cycle: t - seenAt.get(r.join('')) };
}
/** A ring of n cells has 2^n states, so from one live cell it must cycle: the steps before the cycle and its length. */
export const ringCycle = (rule, n) => cycleFrom(Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0)), rule);
/** The longest cycle reached from any of the 2^n starts. */
export function longestRingCycle(rule, n) {
  let worst = 0;
  for (let s = 0; s < 2 ** n; s += 1) worst = Math.max(worst, cycleFrom(Array.from({ length: n }, (_, i) => (s >> i) & 1), rule).cycle);
  return worst;
}

// ---------- the Game of Life ----------
const LIFE = Object.freeze({ birth: [3], survive: [2, 3] });
const keyOf = ([x, y]) => `${x},${y}`;
/** Cells sorted by x, then y. @param {Cell[]} cells */
export const sorted = (cells) => [...cells].map(([x, y]) => [x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
export const population = (cells) => cells.length;

/** One generation: a dead cell with a birth count of live neighbours comes alive, a live one with a survive count stays. */
export function step(cells, rule = LIFE) {
  const alive = new Set(cells.map(keyOf)); const counts = new Map();
  for (const [x, y] of cells) for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) {
    if (!dx && !dy) continue;
    const k = keyOf([x + dx, y + dy]); counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const out = [];
  for (const [k, n] of counts) if (alive.has(k) ? rule.survive.includes(n) : rule.birth.includes(n)) out.push(k.split(',').map(Number));
  return sorted(out);
}
/** The phases 0..n. */
export function run(cells, n, rule = LIFE) {
  const out = [sorted(cells)];
  for (let t = 0; t < n; t += 1) out.push(step(out[t], rule));
  return out;
}
function shape(cells) {
  const mx = Math.min(...cells.map((c) => c[0])); const my = Math.min(...cells.map((c) => c[1]));
  return { key: sorted(cells.map(([x, y]) => [x - mx, y - my])).map(keyOf).join(' '), mx, my };
}
function recurrence(cells, maxGen, rule) {
  if (!cells.length) return null;
  const s0 = shape(cells); let c = cells;
  for (let g = 1; g <= maxGen; g += 1) {
    c = step(c, rule);
    if (!c.length) return null;
    const s = shape(c);
    if (s.key === s0.key) return { period: g, dx: s.mx - s0.mx, dy: s.my - s0.my };
  }
  return null;
}
/** The pattern returns to its own shape moved by (dx, dy) ≠ (0, 0) within maxGen generations. */
export function isSpaceship(cells, maxGen = 8, rule = LIFE) {
  const r = recurrence(cells, maxGen, rule);
  return r && (r.dx || r.dy) ? r : null;
}
/** The pattern returns to itself in place within maxGen generations: its period (1 for a still life). */
export function isOscillator(cells, maxGen = 8, rule = LIFE) {
  const r = recurrence(cells, maxGen, rule);
  return r && !r.dx && !r.dy ? r.period : null;
}
export const BLOCK = Object.freeze([[0, 0], [1, 0], [0, 1], [1, 1]].map(Object.freeze));
export const BLINKER = Object.freeze([[0, 1], [1, 1], [2, 1]].map(Object.freeze));
export const GLIDER = Object.freeze([[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].map(Object.freeze));
/** The glider turned by 0, 90, 180 and 270 degrees. */
export function gliderOrientations() {
  const out = [GLIDER.map(([x, y]) => [x, y])];
  for (let k = 1; k < 4; k += 1) out.push(out[k - 1].map(([x, y]) => [-y, x]));
  return out;
}

/** The ant colony of geb/minds-cinema.js: the share of trips on the short branch in ticks 0-100 and 300-420. */
export function antShares(seed = 1) {
  const r = colony({ seed });
  return { early: shortShare(r, 0, 100), late: shortShare(r, 300, 420) };
}
