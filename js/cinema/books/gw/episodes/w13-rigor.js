/**
 * Film w13 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with a run of its own, straight from the
 * paper's form of the rule (loss, gain up to the weight, loss to the others) and sharing no code with js/core/gw/weights.js; each takes the premise
 * whose removal breaks it.
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { SETS, STRAIGHT_AT, TIP_AT, holdLayout } from './w13-sets.js';
import { JAR, stemOf } from './w13-kit.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The width of a drawn crystal between its two upright square faces, as a size: 0 when none is drawn. */
export function drawnSize(pieces, q, i, scale = JAR.scale, k = 1) { const f = pieces.filter((p) => p.id.startsWith(`${q}-crystal${i}-face`)); if (!f.length) return 0; const y = f.map((p) => p.pos[1]); return (Math.max(...y) - Math.min(...y) + 0.004) / (1 - 0.17) / scale / k; }
/** Heun's rule on the paper's own form of the law; A: a list, one decay for each. */
export function own(x0, T, B, f, A = [0.1, 0.1], h = 0.01) { const d = (x) => { const s = x.map(f); return x.map((v, i) => -A[i] * v + (B[i] - v) * s[i] - v * s.reduce((a, w, j) => (j === i ? a : a + w), 0)); }; let x = [...x0]; for (let t = 0; t < T - 1e-9; t += h) { const a = d(x); const b = d(x.map((v, i) => v + h * a[i])); x = x.map((v, i) => v + (h / 2) * (a[i] + b[i])); } return x; }
const lin = (w) => w; const sq = (w) => w * w;

/** 62 cases: the sizes drawn follow our own run at 11 moments; 40 random pairs with a straight signal leave the heavier. f: another signal. */
export function straightCheck(f = lin) {
  const r = rng(7); const shown = range(11).flatMap((i) => { const u = i / 10; const p = SETS.straight.layout(STRAIGHT_AT[0] + u * (STRAIGHT_AT[1] - STRAIGHT_AT[0])); const x = own([0.3, 0.2], 30 * u, [1, 1.2], f); return [1, 2].map((j) => [near(drawnSize(p, 'st', j), x[j - 1], 0.012), `crystal ${j} at ${u}`]); });
  return run([...shown, ...range(40).map(() => { const b = [0.8 + 0.8 * r(), 0]; b[1] = b[0] + 0.1 + 0.4 * r(); const x = own([0.25 + 0.2 * r(), 0.05 + 0.15 * r()], 160, b, f, [0.1, 0.1], 0.04); return [x[1] > 0.3 && x[0] < 0.01, 'the heavier is not left alone']; })]);
}
/** 60 cases: at 20 moments the float stands at the toll of the sizes drawn; for 40 random states the rate of the ratio is the same with any toll. gap: how much the decay of the second differs. */
export function tollCheck(gap = 0) {
  const r = rng(13); const stem = (p, q) => p.find((b) => b.id === `${q}-float-bulb`).pos[1]; const floor = SETS.straight.layout(0.1).find((b) => b.id === 'st-jar-glass').pos[1];
  return run([...range(20).map((i) => { const p = SETS.straight.layout(4 + 0.5 * i); const all = drawnSize(p, 'st', 1) + drawnSize(p, 'st', 2); return [near(stem(p, 'st') - floor, JAR.water + stemOf(0.1 + all) - 0.86, 0.008), 'the float']; }),
    ...range(40).map(() => { const x = [0.05 + r(), 0.05 + r()]; const B = [0.8 + r(), 0.8 + r()]; const f = r() < 0.5 ? lin : sq; const A = 0.3 * r(); const at = (a) => { const s = x.map(f); const H = s[0] + s[1]; const v = x.map((w, i) => -a[i] * w + (B[i] - w) * s[i] - w * (H - s[i])); return v[0] / x[0] - v[1] / x[1]; }; return [near(at([A, A + gap]), (B[0] * f(x[0])) / x[0] - (B[1] * f(x[1])) / x[1], 1e-9), 'the toll does not cancel']; })]);
}
/** 62 cases: in all 22 settings of the hold the crystals drawn at the end are those our own run leaves; 40 random pairs with a squared signal leave the larger product. f: another signal. */
export function productCheck(f = sq) {
  const r = rng(75); const holds = [1, 2].flatMap((signal) => range(11).map((i) => { const s2 = (20 + i) / 100; const g = signal === 1 ? lin : f; const x = s2 === 0.25 && signal === 2 ? [1, 1] : own([0.3, s2], signal === 1 ? 36 : 28, [1, 1.2], g); const drawn = [1, 2, 3].map((guess) => holdLayout({ s2, signal, guess }, 9)).find((p) => drawnSize(p, 'ch', 1) + drawnSize(p, 'ch', 2) !== 0 && p.find((b) => b.id === 'ch-ask').text !== 'who is left?'); return [Boolean(drawn) && [0, 1].every((j) => (x[j] > 0.02) === (drawnSize(drawn, 'ch', j + 1) > 0.02)), `hold at ${s2}, ${signal}`]; }));
  return run([...holds, ...range(40).map(() => { let b; let x; do { b = [0.8 + 0.8 * r(), 0.8 + 0.8 * r()]; x = [0.15 + 0.3 * r(), 0.15 + 0.3 * r()]; } while (Math.abs((b[1] * x[1]) / (b[0] * x[0]) - 1) < 0.03); const e = own(x, 140, b, f, [0.05, 0.05], 0.04); return [(e[0] > e[1]) === (b[0] * x[0] > b[1] * x[1]) && Math.min(...e) < 0.01, 'the larger product is not left alone']; })]);
}
/** 42 cases: while nothing is touched the two drawn crystals stand still with equal products; for 20 random pairs of weights a rest with a breath either way leaves the one that got more. breath: the size of the breath. */
export function breathCheck(breath = 0.001) {
  const r = rng(9); const still = range(20).map((i) => { const p = SETS.stand.layout(1.6 + 0.28 * i); const [a, b] = [1, 2].map((j) => drawnSize(p, 'sd', j)); return [near(a, 1.2 * b, 0.008) && a > 0.4, 'the rest']; });
  const ends = [['up', 1], ['down', 2]].map(([k, w]) => { const p = SETS.stand.layout(TIP_AT[k][1]); return [drawnSize(p, 'sd', w) > 0.8 && drawnSize(p, 'sd', 3 - w) < 0.02, `breath ${k}`]; });
  return run([...still, ...ends, ...range(20).map((i) => { const B = [0.9 + 0.5 * r(), 0.9 + 0.5 * r()]; const c = 1 / B[0] ** 2 + 1 / B[1] ** 2; const s = (1 + Math.sqrt(1 - 0.4 * c)) / (2 * c); const up = i % 2 === 0; const e = own([s / B[0] + (up ? breath : -breath), s / B[1]], 60, B, sq, [0.1, 0.1], 0.02); return [e[up ? 0 : 1] > 0.5 && e[up ? 1 : 0] < 0.01, 'the breath decides nothing']; })]);
}

export const PROOFS = Object.freeze({
  'w13.straight': Pr('the drawn sizes follow a separate run, and in 40 random pairs with a straight signal the heavier is left alone', () => straightCheck()),
  'w13.toll': Pr('the float stands at the toll of the sizes drawn, and with one decay for both the toll drops out of the ratio in 40 random states', () => tollCheck()),
  'w13.product': Pr('at all 22 settings of the hold and in 40 random pairs with a squared signal the larger product is left; at the tie both', () => productCheck()),
  'w13.breath': Pr('two with equal products stand still; a thousandth either way leaves the one that got more', () => breathCheck()),
});
