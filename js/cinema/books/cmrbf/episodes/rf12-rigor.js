/**
 * Station rf12 (book cmrbf): the proofs its films and dives rest on. Every case could fail: walks are enumerated path by path
 * and compared with Pascal's counts and with n; Euler's ripple is run and must grow exactly past the limit (½ on a ring, the
 * computed 0.5031 with closed ends); the compartment mean is compared with an exact solve for seeded walls and sources; each
 * cosine mode must satisfy L v = λ v with λ from Jacobi rotations, and a run of it must decay at that rate; and a seeded
 * disturbance of the linearised Gierer-Meinhardt system must grow exactly when, and at the rate, the discrete modes predict.
 * One file for the station, so the film and its dives carry every proof the palette names.
 */
import { walkDistribution, laplacian1d, modeVector, modeRates, decayRun } from '../../../../core/cmrbf/diffusion.js';
import { eulerRipple, eulerLimit, gmLinear, gmModeRate, rng } from '../../../../core/cmrbf/rf12-film.js';
import { permeability, steady, compartmentMean } from '../../../../core/cmrb/filling.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}

/** All 2ⁿ walks of n steps, enumerated as bit patterns: the tally of end points and the mean of S². */
export function enumerate(n) {
  const tally = new Map(); let sq = 0;
  for (let m = 0; m < 2 ** n; m += 1) { let x = 0; for (let b = 0; b < n; b += 1) x += (m >> b) & 1 ? 1 : -1; tally.set(x, (tally.get(x) ?? 0) + 1); sq += x * x; }
  return { tally, meanSq: sq / 2 ** n };
}

export const PROOFS = Object.freeze({
  'rf12.salt': P('the walk counted path by path: for every n = 1 … 10 all 2ⁿ walks (2046 in all) are enumerated as bit patterns; each end point\'s tally must equal Pascal\'s count and the mean of S² over the paths must equal n exactly', () => run(Array.from({ length: 10 }, (_, i) => {
    const n = i + 1; const e = enumerate(n); const w = walkDistribution(n);
    const counts = w.positions.every((x, k) => e.tally.get(x) === w.counts[k]) && e.tally.size === w.positions.length;
    return [counts && e.meanSq === n, `n ${n}: mean S² ${e.meanSq}, counts ${counts}`];
  })), { cases: 10, domain: 'every walk length n = 1 … 10, all 2046 paths' }),
  'rf12.ink': P('Euler\'s limit run, not assumed: on a ring of 20 cells (where (−1)ⁱ is exact) a 0.01 ripple with seeded scatter grows over 400 steps exactly when r > ½, for 20 values r = 0.05 … 1.0 without ½ itself; and with closed ends it grows exactly when r exceeds the computed limit 0.5031, for 20 values of r within 0.004 of it (40 cases)', () => {
    const ring = Array.from({ length: 21 }, (_, k) => Math.round(0.05 * (k + 1) * 1000) / 1000).filter((r) => r !== 0.5).slice(0, 20).map((r) => {
      const e = eulerRipple(20, r, 400, { ends: 'ring', scatter: 1e-4, seed: 1221 }); const grew = e.sizes.at(-1) > e.sizes[0];
      return [grew === r > 0.5, `ring r ${r}: ${e.sizes[0].toExponential(2)} → ${e.sizes.at(-1).toExponential(2)}`];
    });
    const lim = eulerLimit(20);
    const closed = Array.from({ length: 20 }, (_, k) => lim - 0.004 + (0.008 * (k + 0.5)) / 20).map((r) => {
      const e = eulerRipple(20, r, 3000, { ends: 'closed', scatter: 1e-4, seed: 1222 }); const grew = e.sizes.at(-1) > e.sizes[0];
      return [grew === r > lim, `closed r ${r.toFixed(5)} (limit ${lim.toFixed(5)}): ${e.sizes[0].toExponential(2)} → ${e.sizes.at(-1).toExponential(2)}`];
    });
    return run([...ring, ...closed]);
  }),
  'rf12.wax': P('the compartment mean ΣX/(DN) against an exact solve: 20 seeded lines (seed 1223) of 12 to 30 cells, with one or two walls at random links, random sources in [−1, 1], δ in [0.5, 2] and D in [0.005, 0.1]; every walled compartment\'s mean from filling.steady must equal ΣX/(DN) to 1e−9 relative (20 cases)', () => {
    const r = rng(1223);
    return run(Array.from({ length: 20 }, (_, c) => {
      const n = 12 + Math.floor(r() * 19); const D = 0.005 + 0.095 * r(); const delta = 0.5 + 1.5 * r();
      const X = Array.from({ length: n }, () => 2 * r() - 1); const w1 = 2 + Math.floor(r() * (n - 5)); const walls = c % 2 ? [w1] : [...new Set([w1, Math.min(n - 2, w1 + 2 + Math.floor(r() * 3))])].sort((a, b) => a - b);
      const S = steady(X, permeability(new Array(n).fill(0), { delta, epsilon: 0, walls }), D);
      const cuts = [0, ...walls.map((w) => w + 1), n]; let worst = 0;
      for (let k = 0; k + 1 < cuts.length; k += 1) { const a = cuts[k]; const b = cuts[k + 1]; const m = Array.from(S.subarray(a, b)).reduce((s, v) => s + v, 0) / (b - a); const want = compartmentMean(X.slice(a, b), D); worst = Math.max(worst, Math.abs(m - want) / Math.max(1, Math.abs(want))); }
      return [worst < 1e-9, `line ${c}: n ${n}, walls ${walls}, worst ${worst.toExponential(2)}`];
    }));
  }),
  'rf12d1.ripples': P('the modes of the closed-end row, all 20 for n = 20: each cosine cos(kπ(i + ½)/20) satisfies L v = −λₖ v to 1e−12 with λₖ the k-th eigenvalue found by Jacobi rotations (not the closed form), and an RK4 run of each mode for 10 time units keeps exactly e^(−10λₖ) of it to 1e−8 (20 cases)', () => {
    const rates = modeRates(20, 1);
    return run(Array.from({ length: 20 }, (_, k) => {
      const v = modeVector(20, k); const Lv = laplacian1d(v); const res = Math.max(...Lv.map((y, i) => Math.abs(y + rates[k] * v[i])));
      const d = decayRun(20, k, 1, 10, { dt: 0.002 }); const want = Math.exp(-10 * rates[k]);
      return [res < 1e-12 && Math.abs(d.fraction - want) < 1e-8, `k ${k}: residual ${res.toExponential(2)}, kept ${d.fraction.toExponential(6)} against ${want.toExponential(6)}`];
    }));
  }, { cases: 20, domain: 'every mode k = 0 … 19 of the 20-cell closed row' }),
  'rf12d2.campfires': P('Turing\'s instability measured: for 20 values Dy = 5 … 30 the linearised Gierer-Meinhardt system (Ax = 1, Ay = 2, Dx = 1) on 30 closed-end cells is run by RK4 from a seeded scatter of 10⁻⁶; its measured late growth rate must have the sign, and lie within 0.003 of the value, that the largest eigenvalue over the discrete modes q = 4 sin²(kπ/60) predicts (20 cases)', () => run(Array.from({ length: 20 }, (_, i) => {
    const Dy = 5 + (25 * i) / 19; const m = gmLinear(30, Dy); const p = gmModeRate(30, Dy);
    return [Math.sign(m.rate) === Math.sign(p.rate) && Math.abs(m.rate - p.rate) < 0.003, `Dy ${Dy.toFixed(2)}: measured ${m.rate.toFixed(5)}, predicted ${p.rate.toFixed(5)} (mode ${p.k})`];
  }))),
});
