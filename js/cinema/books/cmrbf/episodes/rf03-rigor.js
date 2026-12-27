/**
 * Station rf03 (book cmrbf): the proofs its films and dives rest on. Every case could fail: each checks a module's value
 * against an independent route (a Riemann sum against an antiderivative found by hand, a scan against a closed form, a
 * bisection against a formula, a numerical convolution against a closed density), never a formula against itself. One
 * file for the station, so the main film and its three dives carry every proof the palette names.
 */
import * as I from '../../../../core/cmrbf/integral.js';
import * as R from '../../../../core/cmrbf/rf03-film.js';
import { speedScan } from '../../../../core/cmrbf/rf02-film.js';
import { goIntegral, synchrony, toy } from '../../../../core/cmrb/motor.js';
import { halfTime } from '../../../../core/cmrb/gwave.js';
import { P, fail } from '../../../dive-kit.js';
import { cups, ROW } from './rf03-kit.js';

const close = (a, b, tol) => Math.abs(a - b) <= tol;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const FUNCS = [
  { id: 'x²', f: (x) => x * x, a: 0, b: 1, exact: 1 / 3, up: true },
  { id: 'x³', f: (x) => x ** 3, a: 0, b: 1, exact: 1 / 4, up: true },
  { id: 'e^(−x)', f: (x) => Math.exp(-x), a: 0, b: 1, exact: 1 - Math.exp(-1), up: false },
  { id: 'sin x', f: Math.sin, a: 0, b: Math.PI / 2, exact: 1, up: true }, // increasing only on [0, π/2]: there the sums bracket
];
const NS = [4, 16, 64, 256, 1024];
/** Pairs (f, an antiderivative found by hand) for part two, each on four intervals. */
const PAIRS = [
  { f: (x) => x * x, G: (x) => x ** 3 / 3 }, { f: (x) => Math.exp(-2 * x), G: (x) => -Math.exp(-2 * x) / 2 },
  { f: (x) => 1 / (1 + x), G: (x) => Math.log(1 + x) }, { f: Math.cos, G: Math.sin }, { f: (x) => x * Math.exp(x), G: (x) => (x - 1) * Math.exp(x) },
];
const IVS = [[0, 1], [0.5, 2], [1, 3], [0.2, 0.7]];

export const PROOFS = Object.freeze({
  'rf03.cups': P('for x², x³, e^(−x) on [0, 1] and sin x on [0, π/2] (where it rises), at n = 4 … 1024 (20 cases): the left and right sums bracket the integral found by antiderivative, R − L = (f(b) − f(a))Δx, and the midpoint error falls by 14 to 18 per quadrupling; the cups the film draws hold f at the sample point, so their water adds up to riemann (9 cases)', () => run([
    ...FUNCS.flatMap((F) => NS.map((n, k) => {
      const L = I.riemann(F.f, F.a, F.b, n, 0); const Rr = I.riemann(F.f, F.a, F.b, n, 1); const dx = (F.b - F.a) / n;
      const brackets = F.up ? L <= F.exact && F.exact <= Rr : Rr <= F.exact && F.exact <= L;
      const gap = close(Rr - L, (F.f(F.b) - F.f(F.a)) * dx, 1e-12);
      const e = Math.abs(F.exact - I.riemann(F.f, F.a, F.b, n, 0.5)); const e4 = Math.abs(F.exact - I.riemann(F.f, F.a, F.b, n * 4, 0.5));
      const ratio = k === NS.length - 1 || (e / e4 > 14 && e / e4 < 18);
      return [brackets && gap && ratio, `${F.id}, n = ${n}`];
    })),
    ...[4, 8, 16].flatMap((n) => [0, 0.5, 1].map((at) => { const c = cups('p', (x) => x * x, n, at); const s = c.levels.reduce((u, h) => u + h / ROW.SY / n, 0); return [close(s, I.riemann((x) => x * x, 0, 1, n, at), 1e-12), `cups n = ${n}, at ${at}`]; })),
  ])),
  'rf03.float': P('part one: the accumulated area of x², computed by sums, has difference quotients within 0.002 of x² at 20 points; part two: for five functions with antiderivatives found by hand, a 4000-strip sum equals G(b) − G(a) on four intervals each (20 cases); (1 − e^(−AT))/A against a sum (5 cases)', () => {
    const acc = (x) => (x <= 0 ? 0 : I.riemann((t) => t * t, 0, x, 3000, 0.5));
    return run([
      ...Array.from({ length: 20 }, (_, k) => { const x = 0.05 * (k + 1); const q = (acc(x + 1e-3) - acc(x)) / 1e-3; return [close(q, x * x, 2e-3), `x = ${x}: ${q}`]; }),
      ...PAIRS.flatMap((p, i) => IVS.map(([a, b]) => [close(I.riemann(p.f, a, b, 4000, 0.5), p.G(b) - p.G(a), 1e-6), `pair ${i} on [${a}, ${b}]`])),
      ...[[1, 1], [1, 3], [2, 0.5], [0.5, 4], [10, 0.1]].map(([A, T]) => [close(I.expIntegral(A, T), I.riemann((t) => Math.exp(-A * t), 0, T, 4000, 0.5), 1e-7), `A = ${A}, T = ${T}`]),
    ]);
  }),
  'rf03.walk': P('P(T) − P(0) by a sum of the velocity equals the antiderivative\'s change for 20 velocity profiles and times; displacement and path length agree exactly when the velocity keeps its sign (6 cases)', () => run([
    ...Array.from({ length: 20 }, (_, k) => { const c = 0.2 * (k % 5); const T = 0.5 + 0.25 * k; const v = (t) => c + t; const P = (t) => c * t + t * t / 2; return [close(I.riemann(v, 0, T, 2000, 0.5), P(T) - P(0), 1e-9), `v = ${c} + t to ${T}`]; }),
    ...[[(t) => 1 - t, 2, false], [(t) => 1 + t, 2, true], [(t) => Math.cos(t), Math.PI, false], [(t) => Math.exp(-t), 3, true], [(t) => t - 0.5, 1, false], [(t) => 2 - t, 2, true]].map(([v, T, same], i) => [close(Math.abs(I.riemann(v, 0, T, 4000, 0.5)), R.pathLength(v, 0, T, 4000), 1e-6) === same, `profile ${i}`]),
  ])),
  'rf03.tanks': P('four pairs of distances at S = 0.5 … 3 (24 cases): motor.synchrony keeps their ratio to 12 digits, the shared factor equals e^(−S), and S from goIntegral equals a Riemann sum of G = t; own gains break it (each case also checks unequal fractions under gains 1, 2, 0.5)', () => run(
    [[0.6, 0.3], [0.45, 0.3], [1, 0.1], [0.25, 0.8]].flatMap(([a, b]) => [0.5, 1, 1.5, 2, 2.5, 3].map((S) => {
      const [x, y] = synchrony([a, b], S); const t = Math.sqrt(2 * S); const sum = I.riemann((u) => u, 0, t, 1000, 0.5);
      const own = R.fractionsCovered([1, 2, 0.5], t);
      return [close(x / y, a / b, 1e-12 * (a / b)) && close(x, a * Math.exp(-S), 1e-14) && close(goIntegral({ g: 1, p: 1 }, t), sum, 1e-9) && own[1] > own[0] && own[0] > own[2], `${a}, ${b} at S = ${S}`];
    }),
  ))),
  'rf03d1.bell': P('for 20 GO gains g = 0.25 … 5: a scan of the speed g t e^(−g t²/2) finds the peak at motor.toy\'s 1/√g with height √g e^(−1/2); bisection on e^(−g t²/2) = 1/2 and 1/50 finds toy\'s half and 98 percent times; their ratio is 0.4209 for every g', () => run(Array.from({ length: 20 }, (_, k) => {
    const g = 0.25 * (k + 1); const t = toy(g); const s = speedScan(g, 1, 8 / Math.sqrt(g), 1e-4 / Math.sqrt(g));
    const when = (frac) => { let lo = 0; let hi = 20; for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (Math.exp(-0.5 * g * m * m) > frac) lo = m; else hi = m; } return hi; };
    const h = when(0.5); const n8 = when(0.02);
    return [close(s.t, t.tPeak, 2e-4) && close(s.v, t.peak, 1e-6) && close(h, t.tHalf, 1e-9) && close(n8, t.t98, 1e-9) && close(h / n8, Math.sqrt(Math.LN2 / Math.log(50)), 1e-9), `g = ${g}`];
  }))),
  'rf03d2.cisterns': P('the crossing time of two leaky flash traces, found by scanning the closed forms (rf03-film.crossScan), equals gwave.halfTime for 20 settings of T, ISI and A, and does not move when the strength J is multiplied by 5; the mean of e^(−t) on [0, b] by a sum equals (1 − e^(−b))/b (5 cases); a perfect integrator (A = 0) never crosses before flash 2 ends', () => run([
    ...Array.from({ length: 20 }, (_, k) => {
      const T = [0.05, 0.1][k % 2]; const ISI = [0.05, 0.1, 0.15, 0.2, 0.25][k % 5]; const A = [5, 10, 20][k % 3];
      const c1 = R.crossScan({ A, J: 1, T, ISI }, 1e-5, 2); const c5 = R.crossScan({ A, J: 5, T, ISI }, 1e-5, 2); const ht = halfTime({ T, ISI, A });
      const inside = ht <= 2 * T + ISI; // the formula holds while flash 2 is still on
      return [inside ? c1 && close(c1.t, ht, 1e-8) && c5 && close(c5.t, c1.t, 1e-8) : c1 === null || c1.t > 2 * T + ISI - 1e-9, `T = ${T}, ISI = ${ISI}, A = ${A}`];
    }),
    ...[0.5, 1, 2, 3, 5].map((b) => [close(I.meanValue((t) => Math.exp(-t), 0, b, 4000), (1 - Math.exp(-b)) / b, 1e-7), `mean on [0, ${b}]`]),
    [R.crossScan({ A: 0, J: 1, T: 0.1, ISI: 0.1 }, 1e-5, 0.3 - 1e-6) === null, 'a perfect integrator does not cross'],
  ])),
  'rf03d3.stamp': P('every 0/1 step of length 8 (8 positions of the edge, the all-ones step included) convolved with each of three symmetric kernels whose weights sum to zero (24 cases): every cell whose stencil sees a flat stretch prints 0, and the cells at the edge print a dip and a peak of equal size', () => {
    const kernels = [[-0.5, 1, -0.5], [-1, 2, -1], [-0.25, 0.5, -0.25]];
    return run(kernels.flatMap((k) => Array.from({ length: 8 }, (_, p) => {
      const s = Array.from({ length: 8 }, (_, i) => (i >= p ? 1 : 0)); const out = I.convolve(s, k);
      const flat = out.every((v, i) => { const a = s[Math.max(0, i - 1)]; const c = s[Math.min(7, i + 1)]; return a === s[i] && c === s[i] ? v === 0 : true; });
      const edge = p === 0 ? out.every((v) => v === 0) : close(out[p - 1], k[0], 1e-12) && close(out[p], -k[0], 1e-12) && out[p - 1] < 0;
      return [flat && edge, `edge at ${p}, kernel ${k.join(' ')}`];
    })));
  }, { cases: 24, domain: 'the 8 steps 0…01…1 of length 8 (edge at cells 0 to 7) × the 3 kernels (−½, 1, −½), (−1, 2, −1), (−¼, ½, −¼)' }),
  'rf03d3.boxes': P('the box convolved with itself, computed numerically by sliding sums, equals the triangle boxSelf within 0.002 at 12 points; n = 2, 3, 4, 8 boxes computed the same way equal the Irwin–Hall density within 0.005 at 5 points each (20 cases); the largest gap to the Gaussian of mean n/2, variance n/12 shrinks as n grows', () => run([
    ...Array.from({ length: 12 }, (_, k) => { const x = 0.15 + 0.15 * k; return [close(R.boxPower(2, x), I.boxSelf(x), 2e-3), `x = ${x}`]; }),
    ...[2, 3, 4, 8].flatMap((n) => [0.2, 0.35, 0.5, 0.65, 0.8].map((u) => { const x = n * u; return [close(R.boxPower(n, x), R.irwinHall(n, x), 5e-3), `n = ${n}, x = ${x}`]; })),
    [[2, 3, 4, 8].map((n) => R.bellGap(n, 1e-3)).every((g, i, a) => i === 0 || g < a[i - 1]), 'the gaps shrink'],
  ])),
});
