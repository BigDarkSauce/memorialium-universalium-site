/**
 * Film w20 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with a run of its own (the store between dabs
 * stepped as a differential equation, sharing no code with js/core/gw/depression.js); each takes the premise whose removal breaks it.
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { SETS, TRAIN, SUMS, holdLayout } from './w20-sets.js';
import { HAIR, LANE } from './w20-kit.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** R' = (1 - R)/tau between dabs (midpoint rule); a dab takes u R, or, with fixed: true, the amount u whatever is there. */
export function own(u, pauses, { tau = 0.87, start = 1, fixed = false } = {}) {
  let R = start; const before = []; const given = []; for (const p of [...pauses, 0]) { before.push(R); const g = fixed ? Math.min(u, R) : u * R; given.push(g); R -= g; const h = p / 200 / tau; for (let i = 0; i < 200; i += 1) R += h * (1 - (R + (h / 2) * (1 - R))); } return { before, given };
}
const PART = Object.freeze({ broad: 0.18 * 1.665, fine: 0.18 }); const even = (F, n) => Array(n - 1).fill(1 / F);
const lengthOf = (p) => Math.max(...p.outline.map((v) => v[1])) - Math.min(...p.outline.map((v) => v[1]));
/** What is drawn: the ink of dab n, and the ink in the hair. */
export const drawnDab = (pieces, q, kind, n) => { const p = pieces.find((b) => b.id === `${q}-dab-${kind}${n}`); return p ? lengthOf(p) / LANE.k : 0; };
export const drawnHair = (pieces, q, kind) => Math.max(...pieces.find((b) => b.id === `${q}-${kind}-ink`).profile.map((v) => v[1])) / HAIR.h;
const FILMED = Object.freeze([['slow', 'sl', 'slow'], ['quick', 'qu', 'ten'], ['quick', 'qu', 'burst'], ['forty', 'fo', 'forty'], ['coda', 'cd', 'coda']]);

/** 60 cases: all six dabs of both brushes in five trains, read once the last has dried, have the length of our own run. fixed: a dab takes a fixed amount and not a part. */
export function giveCheck(fixed = false) {
  return run(FILMED.flatMap(([scene, q, name]) => { const { F, times, period } = TRAIN[name]; const p = SETS[scene].layout(times[5] + 0.39 * period); return ['broad', 'fine'].flatMap((kind) => { const o = own(PART[kind], even(F, 6), { fixed }); return range(6).map((i) => [near(drawnDab(p, q, kind, i + 1), o.given[i], 2e-4), `${name}: ${kind} dab ${i + 1}`]); }); }));
}
/** 40 cases: just before dabs 2 to 6 of four trains the hair drawn holds what our own run brought back. tau: the time of recovery. */
export function refillCheck(tau = 0.87) {
  return run(FILMED.slice(0, 4).flatMap(([scene, q, name]) => { const { F, times } = TRAIN[name]; return ['broad', 'fine'].flatMap((kind) => { const o = own(PART[kind], even(F, 6), { tau }); return range(5).map((i) => [near(drawnHair(SETS[scene].layout(times[i + 1] - 0.002), q, kind), o.before[i + 1], 5e-4), `${name}: ${kind} before dab ${i + 2}`]); }); }));
}
/** 59 cases, all whole beats of the hold: the sixth dabs drawn after a right guess, the broad one the longer up to 18 a second and the shorter from 19 on. rise: how much larger the broad part is. */
export function crossCheck(rise = 1.665) {
  return run(range(59).map((i) => { const F = i + 2; const guess = F < 18 ? 1 : F > 18 ? 2 : 3; const p = holdLayout({ F, guess }, 7); const [a, b] = ['broad', 'fine'].map((k) => drawnDab(p, 'ch', k, 6)); const [x, y] = [0.18 * rise, 0.18].map((u) => own(u, even(F, 6)).given[5]); return [near(a / b, x / y, 2e-3) && (F <= 18 ? a > b : a < b) && (F <= 18 ? x > y : x < y), `the sixth dabs at ${F} a second`]; }));
}
/** 340 cases: the two bars drawn after each of the 20 dabs add up our own dabs, the broad one longer in both its parts; 300 random pairs of parts on uneven beats never let the larger fall behind. start: the broad store at first (the fine one is full). */
export function totalCheck(start = 1) {
  const r = rng(20); const sum = (a) => a.reduce((s, v) => s + v, 0); const len = (p, id) => { const b = p.find((v) => v.id === id); return b ? (Math.max(...b.outline.map((v) => v[0])) - Math.min(...b.outline.map((v) => v[0]))) / SUMS.k : 0; };
  const mine = { broad: own(PART.broad, even(40, 20), { start }).given, fine: own(PART.fine, even(40, 20)).given };
  const drawn = range(20).flatMap((i) => { const p = SETS.sums.layout(TRAIN.sums.times[i] + 0.03); const [a, b, c, d] = ['broada', 'broadb', 'finea', 'fineb'].map((k) => len(p, `su-sum-${k}`)); return [[near(a + b, sum(mine.broad.slice(0, i + 1)), 6e-3) && near(c + d, sum(mine.fine.slice(0, i + 1)), 6e-3), `the bars after dab ${i + 1}`], [a > c && b >= d && (i === 0 || i === 1 || b > d), `both parts after dab ${i + 1}`]]; });
  return run([...drawn, ...range(300).map(() => { const u = 0.02 + 0.6 * r(); const v = u + (1 - u) * (0.05 + 0.9 * r()); const pauses = range(14).map(() => 0.003 + 0.6 * r()); const [a, b] = [own(v, pauses, { start }).given, own(u, pauses).given]; let d = 0; let least = Infinity; a.forEach((g, i) => { d += g - b[i]; least = Math.min(least, d); }); return [least > 0, `parts ${v.toFixed(2)} and ${u.toFixed(2)}`]; })]);
}
export const PROOFS = Object.freeze({
  'w20.give': Pr('the dabs drawn are a fixed part of the store before them, in 60 dabs of five trains', () => giveCheck()),
  'w20.refill': Pr('the hair drawn holds before each dab what a recovery time of .87 s brings back, in 40 cases', () => refillCheck()),
  'w20.cross': Pr('at each of the 59 beats of the hold the sixth dabs are drawn in the order of an independent run', () => crossCheck()),
  'w20.total': Pr('the total drawn adds up the dabs, and 300 random pairs on uneven beats never let the larger part fall behind', () => totalCheck()),
});
