/**
 * Station rf16 (book cmrbf): the proofs its film and dives rest on. Every case could fail: the psychometric function against
 * seeded noisy trials, the exact staircase chain against seeded staircases, the wall's spilled waves against Φ; JND counts
 * against counting multiplications; the centre-over-surround network's silence on uniform light, its edge positions and its
 * near-invariance against the computed network at twenty scales; Fechner's logarithm against a sum with no logarithm in it;
 * the shunting equilibria, the silence condition and the shift property against the network integrated in time.
 * One file for the station, so the film and its dives carry every proof.
 */
import * as P from '../../../../core/cmrbf/psychophysics.js';
import { cdfNormal, invNormal } from '../../../../core/cmrbf/prob.js';
import * as F from '../../../../core/cmrbf/rf16-film.js';
import * as S from '../../../../core/cmrb/shunting.js';
import { waves } from './rf16-kit.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const within = (p, f, N) => Math.abs(p - f) <= 4.5 * Math.sqrt(Math.max(p * (1 - p), 1e-6) / N) + 1e-9;
const obs = (x) => cdfNormal(x, 10, 2);
const KC = { amp: 1, sigma: 1 }; const KE = { amp: 1, sigma: 4 }; const KP = { A: 1, B: 1, D: 0.25 };

export const PROOFS = Object.freeze({
  'rf16.tide': Pr('thresholds as probabilities (seed 1611 on): for 8 intensities (6 … 13) the share of 40000 seeded trials whose response x + 2·noise tops 10 is within 4.5 standard errors of Φ((x − 10)/2); for k-down 1-up rules (k = 1, 2, 3) on steps 0.2, 0.1, 0.05 a seeded staircase of 20000 trials averages within 0.15 of the exact chain\'s mean level; and at 12 tides from 6 to 14.8 the wall\'s forty quantile waves spill 40 Φ((x − 10)/2) waves to within one (29 cases)', () => {
    const cases = []; let seed = 1611;
    for (const x of [6, 7, 8, 9, 10, 11, 12, 13]) { const s = F.seededYes(40000, seed += 1, x, 10, 2); cases.push([within(obs(x), s, 40000), `x ${x}: seeded ${s.toFixed(4)}, Φ ${obs(x).toFixed(4)}`]); }
    for (const down of [1, 2, 3]) for (const step of [0.2, 0.1, 0.05]) {
      const ch = P.staircase({ down, step, lo: 0, hi: 20 }, obs, { key: 'rf16-proof' }); const r = F.stairRun({ down, step, lo: 0, hi: 20, start: 16 }, obs, { trials: 20000, seed: seed += 1, burn: 2000 });
      cases.push([Math.abs(r.mean - ch.mean) < 0.15, `${down}-down, step ${step}: seeded ${r.mean.toFixed(3)}, chain ${ch.mean.toFixed(3)}`]);
    }
    for (let k = 0; k < 12; k += 1) { const x = 6 + 0.8 * k; const w = waves('p', x, 2, 40, invNormal, 0); const want = 40 * obs(x); cases.push([Math.abs(w.spilled - want) <= 1, `tide ${x.toFixed(1)}: ${w.spilled} spilled, 40Φ = ${want.toFixed(2)}`]); }
    return run(cases);
  }),
  'rf16.candles': Pr('JNDs counted: for 4 Weber fractions (0.01, 0.02, 0.05, 0.1) × 5 tops (50 … 20000) the whole steps found by multiplying the light by 1 + k from 1 equal the integer part of ln(I/I₀)/ln(1 + k); and for 10 rooms with a dark light I₀ (1 … 20) the steps counted by multiplying I + I₀ equal the integer part of ln((Ib + I₀)/(Ia + I₀))/ln(1 + k) (30 cases)', () => {
    const cases = [];
    for (const k of [0.01, 0.02, 0.05, 0.1]) for (const top of [50, 300, 1000, 5000, 20000]) { const n = F.stepsByMultiplying(1, top, k); const f = Math.floor(P.jndCount(1, top, k) + 1e-9); cases.push([n === f, `k ${k}, to ${top}: counted ${n}, formula ${f}`]); }
    for (let j = 0; j < 10; j += 1) {
      const I0 = 1 + 2 * j; const k = 0.02 + 0.01 * (j % 3); const Ia = 1 + j; const Ib = 500 + 300 * j;
      const n = F.stepsByMultiplying(Ia, Ib, k, I0); const f = Math.floor(Math.log((Ib + I0) / (Ia + I0)) / Math.log1p(k) + 1e-9);
      cases.push([n === f, `dark light ${I0}, k ${k}: counted ${n}, formula ${f}`]);
    }
    return run(cases);
  }),
  'rf16.papers': Pr('the centre-over-surround network (c06\'s toy): for 20 scales of a 1 : 3 step (0.1 … 1000), the plateaus far from the edge read 0 within 1e−6, the trough sits at cell 48 and the crest at cell 51, and the trough deepens with the scale toward its limit; and for 10 ramps (start 20 … 38, length 20 … 47) the dark band sits at the foot and the light band at the knee, within a cell (30 cases)', () => {
    const cases = []; let prev = 0;
    for (let k = 0; k < 20; k += 1) {
      const s = 10 ** (-1 + (4 * k) / 19); const x = S.kernelNetwork(S.stepInput(100, 50, s, 3 * s), KC, KE, KP); const e = S.extremes(x);
      const flat = Math.abs(x[8]) < 1e-6 && Math.abs(x[92]) < 1e-6;
      cases.push([flat && e.argmin === 48 && e.argmax === 51 && e.min < prev + 1e-12, `scale ${s.toFixed(3)}: plateaus ${x[8].toExponential(1)}, ${x[92].toExponential(1)}; trough ${e.min.toFixed(4)} at ${e.argmin}, crest at ${e.argmax}`]);
      prev = e.min;
    }
    for (let j = 0; j < 10; j += 1) {
      const start = 20 + 2 * j; const len = 20 + 3 * j; const e = S.extremes(S.kernelNetwork(S.rampInput(100, start, len, 1, 3), KC, KE, KP));
      cases.push([Math.abs(e.argmin - start) <= 1 && Math.abs(e.argmax - (start + len)) <= 1, `ramp ${start} + ${len}: dark at ${e.argmin}, light at ${e.argmax}`]);
    }
    return run(cases);
  }),
  'rf16d1.staircase': Pr('Fechner\'s logarithm: for 20 intensities from 2 to 10⁶ the integral of dI/I summed by 40000 trapezoids (no logarithm called) equals fechner(I) = ln I within 1e−6 of it; and for 10 of them the JND steps of k = 0.001 counted by multiplying bracket it: n ln(1 + k) ≤ ln I < (n + 1) ln(1 + k) (30 cases)', () => {
    const cases = [];
    for (let k = 0; k < 20; k += 1) { const I = 2 * (5e5) ** (k / 19); const s = F.logBySum(1, I, 40000); cases.push([Math.abs(s - P.fechner(I)) <= 1e-6 * Math.max(1, P.fechner(I)), `I ${I.toFixed(2)}: sum ${s.toFixed(7)}, ln ${P.fechner(I).toFixed(7)}`]); }
    for (let k = 0; k < 10; k += 1) { const I = 3 * 10 ** (k / 3); const n = F.stepsByMultiplying(1, I, 0.001); const u = Math.log1p(0.001); cases.push([n * u <= Math.log(I) + 1e-12 && Math.log(I) < (n + 1) * u, `I ${I.toFixed(2)}: ${n} steps`]); }
    return run(cases);
  }),
  'rf16d2.tray': Pr('the shared tray in time: for 20 scales of the input (1, 2, 1)·2ⁱ (i = −4 … 15) the network integrated by RK4 from rest settles within 1e−6 of B Iᵢ/(A + I), keeping the ratios 1 : 2 : 1 and a total below B; for n = 2 … 21 jars with B = n − 1, C = 1 a uniform input integrated in time leaves every jar within 1e−6 of 0; and for 10 log inputs K the simulated cell on surround 9 at K + ln 5 matches the cell on surround 1 at K within 1e−6 (50 cases)', () => {
    const cases = [];
    for (let i = -4; i <= 15; i += 1) {
      const s = 2 ** i; const I = [s, 2 * s, s]; const x = F.shuntRun(I, { A: 1, B: 1 }); const want = S.equilibrium(I, { A: 1, B: 1 }).x; const tot = x.reduce((a, b) => a + b, 0);
      cases.push([x.every((v, k) => Math.abs(v - want[k]) < 1e-6) && Math.abs(x[1] / x[0] - 2) < 1e-6 && tot < 1, `scale 2^${i}: (${x.map((v) => v.toFixed(5)).join(', ')})`]);
    }
    for (let n = 2; n <= 21; n += 1) { const x = F.shuntRun(Array(n).fill(1), { A: 1, B: n - 1, C: 1 }); cases.push([x.every((v) => Math.abs(v) < 1e-6), `n ${n}: ${x[0].toExponential(2)}`]); }
    const shift = S.weberShift({ A: 1, J1: 1, J2: 9 }).shift;
    for (let k = 0; k < 10; k += 1) { const K = -2 + 0.5 * k; const a = F.shuntRun([Math.exp(K), 1], { A: 1, B: 1 })[0]; const b = F.shuntRun([Math.exp(K + shift), 9], { A: 1, B: 1 })[0]; cases.push([Math.abs(a - b) < 1e-6, `K ${K}: ${a.toFixed(6)} vs ${b.toFixed(6)}`]); }
    return run(cases);
  }),
});
