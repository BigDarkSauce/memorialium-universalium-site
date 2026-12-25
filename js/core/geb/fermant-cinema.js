/**
 * Symbols, the self and Fermant, computed (pure): the core of episode 10's deep dive "Symbols, the self, and Fermant"
 * (ep10-d6.js).
 *
 *   SAMPLE: twenty words in four kinds of meaning · purity(unit) -> share of the words containing it that share one kind
 *     letters map to nothing (their words scatter over the kinds); words map to their kind
 *   LEVELS: the level table of a colony and a brain, and the row where they begin to correspond
 *   describe(kicks) -> { low, team, symbol }   one state of the wired symbols of episode 10 at three levels
 *   predict(kicks) -> symbol state from the trigger table alone · selfDepth(R, scale, grain) -> nested images that fit
 *   beads(ch, n) -> n bead centres along a letter's strokes · degrees(points, reach) -> sorted degree sequence
 *   powerSums(n, max) -> every (a, b, c) with n^a + n^b = n^c, 1 <= a <= b, c <= max
 */
import { network, NEURONS } from './minds-cinema.js';
import { STROKES, strokeLength, along } from './strokes-cinema.js';

// ---- letters and words ------------------------------------------------------------------------------------------
export const SAMPLE = Object.freeze({
  animal: Object.freeze(['ant', 'bee', 'cat', 'owl', 'crab']),
  colour: Object.freeze(['red', 'blue', 'green', 'white', 'black']),
  tool: Object.freeze(['saw', 'axe', 'drill', 'rake', 'hammer']),
  food: Object.freeze(['bread', 'rice', 'pear', 'plum', 'cheese']),
});
const WORDS = Object.entries(SAMPLE).flatMap(([kind, ws]) => ws.map((w) => ({ w, kind })));
/** For a letter: of the words containing it, the largest share that are of one kind (1 = a natural mapping). */
export function letterPurity(ch) {
  const hit = WORDS.filter((x) => x.w.includes(ch)); if (!hit.length) return null;
  const by = {}; for (const x of hit) by[x.kind] = (by[x.kind] ?? 0) + 1;
  return { purity: Math.max(...Object.values(by)) / hit.length, words: hit.length };
}
export const LETTERS = Object.freeze([...new Set(WORDS.flatMap((x) => [...x.w]))].sort());
export const wordKind = (w) => WORDS.find((x) => x.w === w)?.kind ?? null;
export const LEVELS = Object.freeze([
  Object.freeze({ colony: 'ants', brain: 'neurons', match: false }),
  Object.freeze({ colony: 'teams', brain: 'groups of firings', match: false }),
  Object.freeze({ colony: 'signals', brain: 'patterns of firing', match: false }),
  Object.freeze({ colony: 'symbols', brain: 'symbols', match: true }),
]);

// ---- three descriptions of one state --------------------------------------------------------------------------------
const STEPS = 10;
export function describe({ A = 0, C = 0 } = {}) {
  const end = network({ kicks: { A, C }, steps: STEPS })[STEPS];
  const low = ['A', 'B', 'C', 'D'].flatMap((g) => end[g]);
  const team = Object.fromEntries(['A', 'B', 'C', 'D'].map((g) => [g, end[g].reduce((a, v) => a + v, 0)]));
  const symbol = Object.fromEntries(['A', 'B', 'C', 'D'].map((g) => [g, team[g] === NEURONS.N]));
  return { low, team, symbol };
}
export const TRIGGERS = Object.freeze(['A wakes B', 'B and C together wake D']);
/** The next symbol state from the trigger table alone: no neuron is consulted. */
export function predict({ A = 0, C = 0 } = {}) {
  const a = A >= NEURONS.THRESHOLD; const c = C >= NEURONS.THRESHOLD; const b = a; const d = b && c;
  return { A: a, B: b, C: c, D: d };
}
/** How many images of the pool, each `scale` the size of the last, fit before one is smaller than a grain. */
export const selfDepth = (R = 3, scale = 0.4, grain = 0.02) => { let k = 0; let r = R; while (r * scale >= grain) { r *= scale; k += 1; } return k; };

// ---- the same beads, two arrangements ------------------------------------------------------------------------------
/** n bead centres spread evenly over a letter's strokes (height h, centred at c). */
export function beads(ch, n = 40, h = 3, c = [0, 0]) {
  const polys = STROKES[ch]; const lens = polys.map(strokeLength); const tot = lens.reduce((a, b) => a + b, 0);
  const out = []; for (let i = 0; i < n; i += 1) {
    let s = ((i + 0.5) / n) * tot; let k = 0; while (s > lens[k] && k < lens.length - 1) { s -= lens[k]; k += 1; }
    const { p } = along(polys[k], s); out.push([c[0] + (p[0] - 0.3) * h, c[1] + (p[1] - 0.5) * h]);
  }
  return out;
}
/** The degree of each bead in the graph joining beads closer than `reach`, sorted. */
export function degrees(pts, reach) {
  return pts.map((p, i) => pts.reduce((k, q, j) => k + (i !== j && Math.hypot(p[0] - q[0], p[1] - q[1]) < reach ? 1 : 0), 0)).sort((a, b) => a - b);
}
export const SHAPES = Object.freeze(['F', 'H', 'E', 'T', 'L', 'A', 'N']);

// ---- Fourmi's conjecture --------------------------------------------------------------------------------------------
export function powerSums(n, max = 12) {
  const out = []; const p = (k) => n ** k;
  for (let a = 1; a <= max; a += 1) for (let b = a; b <= max; b += 1) for (let c = 1; c <= max; c += 1) if (p(a) + p(b) === p(c)) out.push([a, b, c]);
  return out;
}
/** 1 + n^k divided by n leaves 1 (k >= 1, n >= 2): the step that rules out every solution for n > 2. */
export const remainderOne = (n, k) => (1 + n ** k) % n;
