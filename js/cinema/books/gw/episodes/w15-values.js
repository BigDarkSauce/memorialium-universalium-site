/** Film w15 (book gw): every run and number it shows, from js/core/gw/dragged.js. The law and theorem 2 are the paper's (1976, part I); patterns, orders and counts are ours. */
import * as D from '../../../../core/gw/dragged.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { D };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
const memo = (f) => { const M = new Map(); return (...a) => { const k = a.join(' '); if (!M.has(k)) M.set(k, f(...a)); return M.get(k); }; };

export const N = 24; export const START = Object.freeze([0, 6, 12, 18]); export const LONG = 3; export const A = D.part(LONG);
export const CENTRES = Object.freeze(D.evenly(N)); export const PATTERNS = Object.freeze(D.patterns(CENTRES)); export const G = D.products(PATTERNS);
/** Tight groups: six patterns each, four inputs apart; each boat starts as the third of its group. */
export const PITCH = 4; export const FOLD = Object.freeze(D.inGroups(4, 6, PITCH)); export const FOLD_START = Object.freeze([2, 8, 14, 20]); export const FOLD_G = D.products(D.patterns(FOLD));
export const PARTS = Object.freeze([0, 1, 2, 3].map((j) => Object.freeze([0, 1, 2, 3, 4, 5].map((i) => i + 6 * j)))); export const GUARD = D.guarded(FOLD_G, PARTS, FOLD_START); export const EVEN_GUARD = D.guarded(G, PARTS, START);

const ORDERS = { same: () => D.same(N), turned: () => D.turned(N) };
/** A run with every visit kept. order: same, turned or a seed for a shuffled one. */
export const story = memo((order, L = LONG, rounds = 8) => D.run(G, { start: START, order: ORDERS[order] ? ORDERS[order]() : D.shuffled(N, Number(order)), L, rounds }));
export const folds = memo((seed, rounds = 6) => D.run(FOLD_G, { start: FOLD_START, order: D.shuffled(N, seed), L: LONG, rounds }));
/** One single visit, to bollard 14, from the start. */
export const ONE = memo(() => D.run(G, { start: START, order: () => [13], L: LONG, rounds: 1 }));
/** Long runs for the counts: 400 rounds, no single visits kept. */
export const long = memo((order, L = LONG) => D.run(G, { start: START, order: ORDERS[order] ? ORDERS[order]() : D.shuffled(N, Number(order)), L, rounds: 400, light: true }));
export const late = (order, L) => D.perRound(long(order, L), 301, 400);
export const PULLS = Object.freeze([0.01, 0.05, 0.2, 0.5, 1, 3]); export const lateOf = memo((order) => PULLS.map((L) => late(order, L)));
export const counts = memo((order, from, to) => long(order).rounds.slice(from - 1, to).map((r) => r.changed));
/** Shuffled orders: mean number of bollards that get another boat than in the round before, at the walker's own visit. */
export const SEEDS = Object.freeze([1, 2, 3]); export const atVisit = memo((seed) => { const v = long(seed).rounds.slice(20); return v.reduce((s, r) => s + r.otherAtVisit, 0) / v.length; });
export const shuffledLate = memo((L) => SEEDS.reduce((s, q) => s + late(q, L), 0) / SEEDS.length);
/** The turned order at practice 3 with noise of a millionth on every signal: five runs, rounds 21 to 200. */
export const NOISE = 1e-6;
export const noisy = memo((noise = NOISE) => { const v = [1, 2, 3, 4, 5].flatMap((seed) => D.trembling(G, { start: START, order: D.turned(N), L: LONG, rounds: 200, noise, seed }).slice(20)); const c = v.map((r) => r.changed); const mean = (u) => u.reduce((s, x) => s + x, 0) / u.length; return Object.freeze({ least: Math.min(...c), most: Math.max(...c), mean: mean(c), other: mean(v.map((r) => r.other)) }); });
/** The last rounds of a long run, visits kept, for the hold: rounds 399 and 400. */
export const tail = memo((order, L) => { const r = D.run(G, { start: START, order: ORDERS[order](), L, rounds: 400 }); return Object.freeze({ first: Object.freeze({ w: r.rounds[397].w, classes: r.rounds[397].classes, places: r.rounds[397].places }), rounds: r.rounds.slice(398), ends: lastCalled(r, 398) }); });
/** The pattern each boat was last hauled to after `upTo` rounds. */
export function lastCalled(r, upTo, start = START) { const e = [...start]; for (let t = 0; t < upTo; t += 1) for (const v of r.rounds[t].visits) e[v.j] = v.k; return e; }
export const share = (classes) => [0, 1, 2, 3].map((j) => classes.filter((c) => c === j).length);
/** A boat's mean place in inputs, for any set of centres. */
export const middle = (u, centres = CENTRES) => u.reduce((s, x, k) => s + x * centres[k], 0);
/** The place in inputs of a bollard's number (also between two of them). */
export const ofNumber = (p) => (200 * (p - 0.5)) / N;
/** Weights of the last visitors: a, a (1 - a), a (1 - a)^2 ... */
export const FADE = Object.freeze([0, 1, 2, 3].map((k) => A * (1 - A) ** k));
