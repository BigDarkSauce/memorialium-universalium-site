/**
 * Film w14 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with a run of its own (Heun's rule on the
 * paper's own form of the law, sharing no code with js/core/gw/lagging.js); each takes the premise whose removal breaks it.
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { SETS, BAIL, FILL, lateTime, RULE_AT, GLANCE_AT, STRIPS_AT, BAND, holdLayout } from './w14-sets.js';
import { BED, BUCKET, TOP } from './w14-kit.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Heun's rule on x' = -x + (2 - x)(x + I) - D x y_other, y' = E (x - y). */
export function own(s0, T, { E, D = 1, I = [0, 0], h = 0.005 }) {
  const f = ([a, b, c, d]) => [-a + (2 - a) * (a + I[0]) - D * a * d, -b + (2 - b) * (b + I[1]) - D * b * c, E * (a - c), E * (b - d)]; let s = [...s0]; const n = Math.ceil(T / h - 1e-9); const k = T / Math.max(1, n);
  for (let j = 0; j < n; j += 1) { const a = f(s); const b = f(s.map((v, i) => v + k * a[i])); s = s.map((v, i) => v + (k / 2) * (a[i] + b[i])); } return s;
}
/** What is drawn: how far the water of pit i (1, 2) stands below its first level, and the load in its bucket (0 when it is not full). */
export const drawnDrop = (pieces, q, i) => (BED.start - Math.max(...pieces.find((p) => p.id === `${q}-bed-water${i}`).outline.map((v) => v[1]))) / BED.drop;
export const drawnLoad = (pieces, q, i) => { const p = pieces.find((b) => b.id === `${q}-rig${i}-load`); return p ? Math.max(...p.profile.map((v) => v[1])) / BUCKET.load : 0; };
const strip = (pieces, id) => { const p = pieces.find((b) => b.id === id); return p ? (Math.max(...p.outline.map((v) => v[0])) - Math.min(...p.outline.map((v) => v[0]))) / BAND.k : 0; };
const share = (s) => s[0] / (s[0] + s[1]);

/** 60 cases: at 20 moments the water of both pits stands where our own run of the lag puts it; at 20 the other pit keeps a drop its own bucket does not explain. E: the rate. */
export function lateCheck(E = 0.3) {
  const at = (l) => { const p = SETS.late.layout(l); return [1, 2].map((i) => drawnDrop(p, 'la', i)); }; const lag = (l) => { let y = 0; const T = lateTime(l); for (let t = 0; t < T - 1e-9; t += 0.002) y += 0.002 * E * ((t < 9 ? 1 : 0) - y); return y; };
  return run([...range(20).flatMap((i) => { const l = BAIL[0] + 1 + i * 0.68; const [a, b] = at(l); const bailed = l < FILL[0]; return [[near(b, lag(l), 0.01), `pit 2 at ${l}`], [(bailed ? a > 0.99 : l > FILL[0] + 0.9 ? a < 0.01 : true) && (l < 1.5 || b > 0.02), `pit 1 at ${l}`]]; }), ...range(20).map((i) => { const [a, b] = at(FILL[0] + 1 + i * 0.3); return [b - a > 0.3, 'no trace is left']; })]);
}
/** 62 cases: the loads drawn at the end of the two pasts, and 60 random pairs of pasts with one sight that end apart, the larger lead of the first brake keeping more. same: both pasts alike. */
export function glanceCheck(same = false) {
  const full = (l0) => range(12).map((i) => SETS.glance.layout(l0 + 0.2 * i)).filter((p) => p.find((b) => b.id === 'gl-rig1-load')); const seen = (l0) => Math.max(...full(l0).map((p) => drawnLoad(p, 'gl', 1))); const r = rng(20);
  const want = [[0.6, 0.55], [0.8, 0.1]].map((y) => own([0.7, 0.3, ...y], 60, { E: 0.3 })[0]);
  return run([[near(seen(GLANCE_AT.one[1]), want[0], 0.012), 'the first past'], [near(seen(GLANCE_AT.two[1] + 0.4), want[1], 0.012), 'the second past'],
    ...range(60).map(() => { const E = 0.2 + 0.8 * r(); const x = [0.2 + 0.6 * r(), 0.2 + 0.6 * r()]; const p = [r(), r()]; const d = 0.1 + 0.4 * r(); const go = (y) => share(own([...x, ...y], 60, { E, h: 0.02 })); const a = go(p); const b = go(same ? p : [p[0] + d, p[1]]); return [b - a > 0.01, 'one end for two pasts']; })]);
}
/** 82 cases: at 20 moments the two strips drawn have the lengths of our own run, and one sum; 40 random runs keep the sum. D: the strength of the brake against 1; I: an order. */
export function sumCheck({ D = 1, I = [0, 0] } = {}) {
  const r = rng(14); const S = (s, E) => Math.log(s[0] / s[1]) + (s[2] - s[3]) / E; const whole = Math.log(0.7 / 0.3);
  const drawn = range(21).flatMap((i) => { const u = i / 20; const p = SETS.strips.layout(STRIPS_AT[0] + u * (STRIPS_AT[1] - STRIPS_AT[0])); const s = own([0.7, 0.3, 0.5, 0.5], 14 * u ** 1.3, { E: 0.3, D, I }); const [a, b] = [strip(p, 'st-strip1'), strip(p, 'st-strip2')]; return [[near(a, Math.log(s[0] / s[1]), 0.006), `gold at ${u}`], [near(a + b, whole, 0.006), `the whole at ${u}`]]; });
  return run([...drawn, ...range(40).map(() => { const E = 0.1 + 2.9 * r(); const s = range(4).map(() => 0.1 + 0.8 * r()); const T = 2 + 10 * r(); return [near(S(own(s, T, { E, D, I }), E), S(s, E), 2e-4), 'the sum moves']; })]);
}
/** 84 cases: the peg is drawn one unit down; while the drawn water stands above it the run's loads grow, below it they shrink (40 moments, both sides); at each of the 42 settings of the hold the kept one is that of our own run. mark: where the peg is thought to lie. */
export function pegCheck(mark = 1) {
  const pegs = SETS.rule.layout(RULE_AT.above[0] + 1).filter((p) => /-peg\d$/.test(p.id)).map((p) => [near((TOP + BED.start - p.a[1]) / BED.drop, mark, 1e-6), 'the peg']); const starts = [[[0.4, 0.2, 0.3, 0.15], RULE_AT.above, 3], [[1.03, 0.53, 1.02, 0.54], RULE_AT.below, 2.5]];
  const moves = starts.flatMap(([s0, [a, b], T]) => range(10).flatMap((i) => { const u = 0.04 + i * 0.095; const p = SETS.rule.layout(a + u * (b - a)); const now = own(s0, T * u, { E: 0.3 }); const next = own(now, 0.001, { E: 0.3 }); return [0, 1].map((j) => { const d = drawnDrop(p, 'ru', j + 1); return [near(d, now[j] + now[3 - j], 0.01) && (d < mark) === (next[j] > now[j]), `side ${j + 1} at ${u}`]; }); }));
  const holds = [0.1, 0.3, 1].flatMap((E, k) => range(14).map((i) => { const T = i + 1; let s = own([0.05, 0.05, 0.05, 0.05], 60, { E, I: [0.6, 0.2], h: 0.02 }); s = own(s, T, { E, I: [0.2, 0.6], h: 0.01 }); s = own(s, 80, { E, h: 0.02 }); const who = share(s) > 0.5 ? 1 : 2; const p = holdLayout({ rate: k + 1, T, guess: who }, 9); return [p.find((b) => b.id === 'ch-t').text === `kept: ${who}`, `hold ${E} ${T}`]; }));
  return run([...pegs, ...moves, ...holds]);
}

export const PROOFS = Object.freeze({
  'w14.late': Pr('the other pit sinks as the lag at the rate E has it, and keeps a drop after the bailing stops', () => lateCheck()),
  'w14.glance': Pr('two pasts under one sight end at the two loads drawn; in 60 random pairs the end moves with the past', () => glanceCheck()),
  'w14.sum': Pr('the strips drawn have one whole length, and the sum is kept in 40 random runs of our own', () => sumCheck()),
  'w14.peg': Pr('loads grow above the peg and shrink below it; at all 42 settings of the hold the kept one is that of our own run', () => pegCheck()),
});
