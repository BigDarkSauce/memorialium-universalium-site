/**
 * Station rf14 (book cmrbf): the proofs its films and dives rest on. Every case could fail: chances computed by counting or by
 * formula are set against seeded simulations; the balance point is found by bisection on the torque and set against the mean
 * formula; variance additivity is checked by enumerating joint distributions, independent and dependent; the bin shares are
 * set against seeded salt; the standard error against seeded means of correlated readings; entropy against perturbations of
 * the uniform law and against the best door code. One file for the station, so the film and its dives carry every proof.
 */
import { outcomes2d6, share, atLeastOne, birthday, galton, galtonGap, sdOfMean, doorCode } from '../../../../core/cmrbf/chance.js';
import { binomial, pdfNormal, entropy } from '../../../../core/cmrbf/prob.js';
import { rng, saltCounts, moments, balancePoint, meanSpread } from '../../../../core/cmrbf/rf14-film.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** The share of N seeded trials in which trial() is true. */
const freq = (trial, N, seed) => { const r = rng(seed); let k = 0; for (let i = 0; i < N; i += 1) if (trial(r)) k += 1; return k / N; };
const within = (p, f, N) => Math.abs(p - f) <= 4.5 * Math.sqrt(Math.max(p * (1 - p), 1e-6) / N) + 1e-9;

export const PROOFS = Object.freeze({
  'rf14.tray': P('chances on the tray against seeded play (seed 1401, 20000 trials a case, within 4.5 standard errors): 10 cases of at least one success in n tries (p in [0.02, 0.4], n in [1, 30]) against atLeastOne; 6 birthday groups (n = 10, 16, 22, 23, 30, 40) against birthday; 4 conditional shares on two dice (sum ≥ 11 given first die 6, first die 6 given sum ≥ 11, sum 7 given an even first die, both even given sum even) against share with a given event (20 cases)', () => {
    const r = rng(1401); const N = 20000; const cases = [];
    for (let c = 0; c < 10; c += 1) {
      const p = 0.02 + 0.38 * r(); const n = 1 + Math.floor(30 * r());
      const f = freq((g) => { for (let i = 0; i < n; i += 1) if (g() < p) return true; return false; }, N, 1500 + c);
      cases.push([within(atLeastOne(p, n), f, N), `p ${p.toFixed(3)}, n ${n}: formula ${atLeastOne(p, n).toFixed(4)}, play ${f.toFixed(4)}`]);
    }
    for (const n of [10, 16, 22, 23, 30, 40]) {
      const f = freq((g) => { const seen = new Set(); for (let i = 0; i < n; i += 1) { const d = Math.floor(365 * g()); if (seen.has(d)) return true; seen.add(d); } return false; }, N, 1600 + n);
      cases.push([within(birthday(n), f, N), `${n} people: formula ${birthday(n).toFixed(4)}, play ${f.toFixed(4)}`]);
    }
    const O = outcomes2d6();
    const conds = [[(o) => o.sum >= 11, (o) => o.a === 6], [(o) => o.a === 6, (o) => o.sum >= 11], [(o) => o.sum === 7, (o) => o.a % 2 === 0], [(o) => o.a % 2 === 0 && o.b % 2 === 0, (o) => o.sum % 2 === 0]];
    conds.forEach(([A, Bv], c) => {
      const g = rng(1700 + c); let inB = 0; let both = 0;
      for (let i = 0; i < N * 3; i += 1) { const o = { a: 1 + Math.floor(6 * g()), b: 1 + Math.floor(6 * g()) }; o.sum = o.a + o.b; if (Bv(o)) { inB += 1; if (A(o)) both += 1; } }
      const want = share(O, A, Bv); cases.push([within(want, both / inB, inB), `condition ${c}: counted ${want.toFixed(4)}, play ${(both / inB).toFixed(4)}`]);
    });
    return run(cases);
  }),
  'rf14.fences': P('complement and inclusion-exclusion on every pair of events of one die: for all 64 × 64 subsets A, B of {1, …, 6}, the share of the union counted directly equals P(A) + P(B) − P(A∩B), and the share outside A equals 1 − P(A) (4096 cases)', () => {
    const die = [1, 2, 3, 4, 5, 6]; const ev = (m) => (v) => (m >> (v - 1)) & 1; const cases = [];
    for (let a = 0; a < 64; a += 1) for (let b = 0; b < 64; b += 1) {
      const A = ev(a); const B = ev(b); const pa = share(die, A); const pb = share(die, B); const pab = share(die, (v) => A(v) && B(v));
      const pu = share(die, (v) => A(v) || B(v)); const pn = share(die, (v) => !A(v));
      cases.push([Math.abs(pu - (pa + pb - pab)) < 1e-12 && Math.abs(pn - (1 - pa)) < 1e-12, `A ${a}, B ${b}: union ${pu}, formula ${pa + pb - pab}`]);
    }
    return run(cases);
  }, { cases: 4096, domain: 'all ordered pairs of subsets of the six faces of one die' }),
  'rf14.beam': P('the balance, the sum and the binomial: for 20 seeded cases (seed 1402) a distribution X on six values (weights in [0.05, 1]) balances, by bisection on the torque, at the mean formula to 1e−9; for an independent Y (its own seeded weights) the variance of X + Y enumerated over the 36 joint outcomes equals Var X + Var Y to 1e−9, while for Y tied to X (the same outcome read through a seeded relabelling) it equals Var X + Var Y + 2Cov with |Cov| > 1e−3; and binomial(n, p) (n = case + 1, p in [0.1, 0.9]) has shares summing to 1, mean np and variance np(1 − p) to 1e−9 (20 cases)', () => {
    const r = rng(1402); const cases = [];
    for (let c = 0; c < 20; c += 1) {
      const vx = [1, 2, 3, 4, 5, 6]; const wx = vx.map(() => 0.05 + 0.95 * r()); const wy = vx.map(() => 0.05 + 0.95 * r());
      const tx = wx.reduce((a, b) => a + b, 0); const ty = wy.reduce((a, b) => a + b, 0); const mx = moments(vx, wx); const my = moments(vx, wy);
      const f = balancePoint(vx, wx);
      const sumV = []; const sumP = []; for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) { sumV.push(vx[i] + vx[j]); sumP.push((wx[i] / tx) * (wy[j] / ty)); }
      const indep = moments(sumV, sumP).variance;
      const perm = [5, 3, 0, 1, 4, 2].map((k) => (k + c) % 6); const yv = vx.map((_, i) => vx[perm[i]]); const my2 = moments(yv, wx);
      const cov = vx.reduce((a, v, i) => a + (wx[i] / tx) * (v - mx.mean) * (yv[i] - my2.mean), 0);
      const dep = moments(vx.map((v, i) => v + yv[i]), wx).variance;
      const n = c + 1; const p = 0.1 + 0.8 * r(); const sh = binomial(n, p); const bm = moments(sh.map((_, k) => k), sh);
      const ok = Math.abs(f - mx.mean) < 1e-9 && Math.abs(indep - mx.variance - my.variance) < 1e-9 && Math.abs(cov) > 1e-3 && Math.abs(dep - (mx.variance + my2.variance + 2 * cov)) < 1e-9
        && Math.abs(sh.reduce((a, b) => a + b, 0) - 1) < 1e-9 && Math.abs(bm.mean - n * p) < 1e-9 && Math.abs(bm.variance - n * p * (1 - p)) < 1e-9;
      cases.push([ok, `case ${c}: fulcrum ${f} vs ${mx.mean}; indep ${indep} vs ${mx.variance + my.variance}; cov ${cov}; binomial n ${n} p ${p}`]);
    }
    return run(cases);
  }),
  'rf14.pegboard': P('bins against salt: for 20 seeded boards (seed 1403; rows 1 … 30, bias in [0.3, 0.9]) 20000 seeded grains land in each bin with a frequency within 4.5 standard errors of galton(rows, p) (plus 0.002), and the largest gap to the Gaussian outline, recomputed here bin by bin, equals galtonGap to 1e−12 (20 cases)', () => {
    const r = rng(1403); const cases = []; const N = 20000;
    for (let c = 0; c < 20; c += 1) {
      const rows = 1 + Math.floor(30 * r()); const p = 0.3 + 0.6 * r(); const sh = galton(rows, p); const ct = saltCounts(N, rows, p, 1800 + c);
      const worst = Math.max(...sh.map((s, k) => Math.abs(ct[k] / N - s) - 4.5 * Math.sqrt(s * (1 - s) / N)));
      const gap = Math.max(...sh.map((s, k) => Math.abs(s - pdfNormal(k, rows * p, Math.sqrt(rows * p * (1 - p))))));
      cases.push([worst < 0.002 && Math.abs(gap - galtonGap(rows, p)) < 1e-12, `board ${c}: rows ${rows}, p ${p.toFixed(3)}: worst excess ${worst.toFixed(4)}, gap ${gap} vs ${galtonGap(rows, p)}`]);
    }
    return run(cases);
  }),
  'rf14d1.lanterns': P('the standard error measured: for 20 seeded cases (seed 1404; n readings in 1 … 64, correlation ρ in [0, 0.5]) the SD of 4000 seeded means of n readings, each a shared part √ρ Z₀ and an own part √(1 − ρ) Zᵢ, is within 5% of σ√((1 + (n − 1)ρ)/n) (sdOfMean); for ρ = 0 that is σ/√n (20 cases)', () => {
    const r = rng(1404); const cases = [];
    for (let c = 0; c < 20; c += 1) {
      const n = 1 + Math.floor(64 * r() ** 2); const rho = c < 6 ? 0 : 0.5 * r(); const got = meanSpread(n, 1, rho, 4000, 1900 + c); const want = sdOfMean(n, 1, rho);
      cases.push([Math.abs(got - want) / want < 0.05, `case ${c}: n ${n}, ρ ${rho.toFixed(3)}: measured ${got.toFixed(4)}, law ${want.toFixed(4)}`]);
    }
    return run(cases);
  }),
  'rf14d2.doors': P('entropy is largest at the uniform law, and doors meet it: for alphabet sizes 2 … 21, each with 3 seeded perturbations (seed 1405) of the uniform law, the entropy is below log₂ n; and the best yes/no door code (doorCode) of each perturbed law averages between H and H + 1 doors (60 cases)', () => {
    const r = rng(1405); const cases = [];
    for (let n = 2; n <= 21; n += 1) for (let k = 0; k < 3; k += 1) {
      const w = Array.from({ length: n }, () => 1 + (0.05 + 0.9 * r()) * (r() < 0.5 ? -0.9 : 2)); const t = w.reduce((a, b) => a + b, 0); const ps = w.map((x) => x / t);
      const H = entropy(ps); const code = doorCode(ps).average;
      cases.push([H < Math.log2(n) - 1e-9 && code >= H - 1e-9 && code < H + 1, `n ${n}, perturbation ${k}: H ${H.toFixed(4)}, log₂ n ${Math.log2(n).toFixed(4)}, doors ${code.toFixed(4)}`]);
    }
    return run(cases);
  }),
});
