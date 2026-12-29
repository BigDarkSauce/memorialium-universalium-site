/** Dives w09d3 and w09d4: every number they show and every run they draw, from js/core/gw/races.js and opposites.js. Runs are made once, at first use. */
import { passes, first, second, answer, replies, chosen, gesture } from '../../../../core/gw/races.js';
import { pair, settled, loop, chain, at } from '../../../../core/gw/opposites.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const r2 = (v) => fmt(v, 2); export const r1 = (v) => fmt(v, 1);
/** A film's own clock: [film second, moment of the run] pairs, straight in between. */
export const clock = (l, keys) => { let i = 0; while (i < keys.length - 2 && l >= keys[i + 1][0]) i += 1; const [[a, x], [b, y]] = [keys[i], keys[i + 1]]; return x + (y - x) * Math.max(0, Math.min(1, (l - a) / (b - a))); };

/* w09d3. Time in cooling times of the pots: a pot left alone keeps 37 parts of 100 of its warmth after one. */
export const WAY = Object.freeze({ d: 1, out: 1, lag: 0.6 });
export const RUNS = Object.freeze([[2, 2], [3, 2], [2, 4], [0.7, 2]].map(([I, g]) => Object.freeze({ ...WAY, I, g }))); export const WAITS = Object.freeze(RUNS.map(answer)); export { first, second, passes };
export const TWO = Object.freeze({ small: 1.3, large: 3, largest: 5, soon: 0.8, late: 1.6 });
export const FIRSTS = Object.freeze([[0, 0], [passes(TWO.small, 1), passes(TWO.large, 1)], [passes(TWO.small, 1), TWO.soon + passes(TWO.large, 1)], [passes(TWO.small, 1), TWO.late + passes(TWO.largest, 1)]]);
export const REPLY = Object.freeze({ I: 2, d: 1, gA: 2.4, gB: 1.2, low: 0.5, c: 0.6, own: 0 }); export const OWN = 2; const FAR = 9; export const LINE = 1;
export const reply = (own) => once(`r${own}`, () => replies({ ...REPLY, own }, FAR)); export const alone = () => once('alone', () => replies({ ...REPLY, gA: 0 }, FAR)); export { at };
/* Claims in blocks, a fifth of a unit each. */
export const CUBE = 0.2; export const WINLINE = 0.4; export const CLAIMS = Object.freeze({ one: Object.freeze([7, 2, 1]), none: Object.freeze([4, 3, 3]), race: Object.freeze([[7, 3], [9, 1], [14, 6]]) }); export const net = (own, rest) => (own - rest) * CUBE; export const raceTime = ([a, b]) => chosen([a * CUBE, b * CUBE], WINLINE).at;
/* The hand. */
export const DRUMS = Object.freeze([0.2, 0.5, 0.3]); export const COMMANDS = Object.freeze([2, 5, 9]); export const SHUT = 0.5;
export const hand = (I) => once(`h${I}`, () => gesture({ I, p: DRUMS, T: 5 })); export const when = (I, part = 1) => once(`w${I},${part}`, () => { const g = hand(I); return g.L[1].findIndex((v) => v >= part * SHUT) * g.h; }); export const wound = (I, t) => { const g = hand(I); return g.L.map((a) => at(a, t, g.h)); };

/* w09d4. */
export const PAIR = Object.freeze({ mode: 'shunt', g: 2, b: 0.4 }); export const TIGHT = Object.freeze({ mode: 'subtract', g: 30, b: 0.5 });
export const NEEDS = Object.freeze([1.5, 0.6]); export const EQUAL = Object.freeze([1, 1]); export const STUCK = Object.freeze([1, 1.2]);
export const pumped = (p, i, j, from = [0, 0], T = 16) => once(JSON.stringify(['p', p, i, j, from]), () => pair(p, () => i, () => j, T, from)); export const rest = (p, i, j, from) => once(JSON.stringify(['s', p, i, j, from]), () => settled(p, i, j, from));
export const TONIC = 1; export const PAIN = 3; export const IDLE = 1;
/** Pain for a while, then none: five units, as in the study's runs. `before` is the right pump's own resting beat, `after` what is left of it. */
export const ON = 3; export const course = (before, after) => once(`c${before},${after}`, () => pair(PAIR, () => TONIC, (t) => (t < ON ? before + PAIN : after), 14, settled(PAIR, TONIC, before, [0, 0])));
/** The need: with the act for twenty units from a low start, then without it from where it stood. */
export const ACTS = 15; export const need = (t) => { const a = once('l1', () => loop(true, 40, 0.01, [0, 0.05, 0])); if (t <= ACTS) return { n: at(a.N, t, a.h), f: at(a.F, t, a.h) }; const b = once('l2', () => loop(false, 60, 0.01, [at(a.X, ACTS, a.h), at(a.N, ACTS, a.h), 0])); return { n: at(b.N, t - ACTS, b.h), f: 0 }; };
export const GAIN = 1.6; export const SLACK = 0.15; export const RAIL = 0.12; export const pulls = (I, rail) => chain({ g: GAIN, line: SLACK, rail, I });
export { loop, chain, pair };
