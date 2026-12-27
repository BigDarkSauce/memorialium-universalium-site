/**
 * Station rf02 (book cmrbf): the proofs its films and dives rest on. Every case could fail: each checks a module's function
 * against an independent route (a closed form derived by hand against a numerical quotient, a golden-section search
 * against the closed form of its answer, a grid count of crests against the sign of a formula, a scan against a closed form),
 * never a formula against itself. One file for the station, so the main film and its three dives carry every proof their
 * palette names.
 */
import * as D from '../../../../core/cmrbf/derivative.js';
import * as R from '../../../../core/cmrbf/rf02-film.js';
import { gridMaxima, twoBumps } from '../../../../core/cmrbf/rf01-film.js';
import { Gw, hPrimeMid, toyWeights } from '../../../../core/cmrb/gwave.js';
import { steady } from '../../../../core/cmrb/gate.js';
import { toy } from '../../../../core/cmrb/motor.js';
import { midpointCurvature } from '../../../../core/cmrb/gauss.js';
import { P, fail } from '../../../dive-kit.js';
import { RULES, GEARS } from './rf02-values.js';
import { gearTrain } from './rf02-kit.js';

const range = (a, b, s = 1) => { const out = []; for (let x = a; x <= b + 1e-9; x += s) out.push(Math.round(x * 1e9) / 1e9); return out; };
const close = (a, b, tol) => Math.abs(a - b) <= tol;
const sq = (x) => x * x;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const gaugeAngle = (turn) => gearTrain('p', 0, 0, GEARS, turn).pieces.filter((p) => p.kind === 'gear').map((p) => p.angle);

export const PROOFS = Object.freeze({
  'rf02.rope': P('quotients of x² at 3 exceed 6 by exactly h (12 steps h, either sign); the ε-δ game is won with δ = ε (10 tolerances, 8 steps each); (eʰ − 1)/h approaches 1 within h (8 steps); |x| and 1 − |x| have one-sided slopes ∓1 and ±1 at 0 (8 steps)', () => run([
    ...[1, 0.5, 0.1, 0.05, 0.01, 0.001].flatMap((h) => [h, -h]).map((h) => [close(D.quotient(sq, 3, h) - 6, h, 1e-9), `h = ${h}`]),
    ...range(1, 10).map((k) => { const eps = 10 ** (-k / 2); const hs = range(1, 8).map((j) => eps * (j / 9) * (j % 2 ? 1 : -1)); return [hs.every((h) => Math.abs(D.quotient(sq, 3, h) - 6) < eps), `ε = ${eps}`]; }),
    ...range(1, 8).map((k) => { const h = 2 ** -k; const q = D.quotient(Math.exp, 0, h); return [q > 1 && q - 1 < h, `(eʰ − 1)/h at ${h}: ${q}`]; }),
    ...range(1, 8).map((k) => { const h = 10 ** (-k / 2); const a = D.oneSided(Math.abs, 0, h); const b = D.oneSided((x) => 1 - Math.abs(x), 0, h); return [close(a.left, -1, 1e-9) && close(a.right, 1, 1e-9) && close(b.left, 1, 1e-9) && close(b.right, -1, 1e-9), `corner at h = ${h}`]; }),
  ])),
  'rf02.gears': P('the four rules, worked by hand, agree with a symmetric quotient (h = 10⁻⁵) to 6 digits at 6 points each (24 cases); the gear train turns its last gear by the product of the radius ratios, with alternating sense (6 turns)', () => run([
    ...RULES.flatMap((r) => [0.25, 0.5, 1, 1.5, 2, 3].map((x) => [close(r.d(x), D.symmetric(r.f, x, 1e-5), 1e-6 * Math.max(1, Math.abs(r.d(x)))), `${r.id} at ${x}`])),
    ...[0.1, 0.5, 1, 2, 3, 5].map((t) => { const [a, , c] = gaugeAngle(t); const want = t * (GEARS[0].r / GEARS[2].r); return [close(c, want, 1e-9) && close(a, t, 1e-12), `turn ${t}: ${c}`]; }),
  ])),
  'rf02.gate': P('the gate at rest: dT*/dS = A²B/(A + S)², derived by the quotient rule, matches a symmetric quotient of gate.steady at 20 signals (A, B in two settings); the store falls and the output rises in every case', () => run(range(0.25, 5, 0.25).map((S, i) => {
    const p = i % 2 ? { A: 1, B: 1 } : { A: 0.5, B: 2 }; const q = D.symmetric((s) => steady(s, p).T, S, 1e-5); const dy = D.symmetric((s) => steady(s, p).y, S, 1e-5);
    return [close(q, (p.A * p.A * p.B) / (p.A + S) ** 2, 1e-7) && q > 0 && dy < 0, `S = ${S}`];
  }))),
  'rf02.marble': P('a golden-section search finds the per-unit summit at w = K, where the second difference is negative and equals −1/(2K³) (10 widths); the Gaussian\'s G″ has the sign of its second difference (20 points); two dunes show one crest on a grid exactly when F″(0) ≤ 0 (20 half-separations)', () => run([
    ...range(0.1, 1, 0.1).map((K) => { const w = D.argmaxPerUnit(K); const g = (v) => v / (K * K + v * v); const s = R.secondDiff(g, K, 1e-4 * K); return [close(w, K, 1e-7) && s < 0 && close(s, -1 / (2 * K ** 3), 1e-4 * Math.abs(s)), `K = ${K}`]; }),
    ...range(0.15, 3, 0.15).map((x) => { const s = R.secondDiff((u) => Math.exp(-u * u / 2), x, 1e-4); const g = D.gaussianSecond(x, 1); return [Math.abs(x - 1) < 1e-9 ? Math.abs(s) < 1e-6 : Math.sign(s) === Math.sign(g) && close(s, g, 1e-5), `x = ${x}`]; }),
    ...range(0.05, 1, 0.05).map((a) => { const n = gridMaxima((x) => twoBumps(x, 2 * a, 0.5), -3, 3, 1e-4).length; return [n === (midpointCurvature(a, 0.5) <= 1e-12 ? 1 : 2), `a = ${a}: ${n} crests`]; }),
  ])),
  'rf02d1.slate': P('d/dt e^(−At) = −A e^(−At) against a symmetric quotient (20 rates and times); ln of a decay falls with slope −A (5 rates); d/dx ln x = 1/x by quotients (10 points); the toy reach\'s speed, scanned, peaks at motor.toy\'s 1/√g with D0 √g e^(−1/2) (8 gains)', () => run([
    ...range(1, 20).map((k) => { const A = 0.5 * (1 + (k % 5)); const t = 0.1 * k; return [close(D.symmetric((s) => Math.exp(-A * s), t, 1e-5), -A * Math.exp(-A * t), 1e-8), `A = ${A}, t = ${t}`]; }),
    ...[0.5, 1, 2, 3, 4].map((A) => [close(D.symmetric((s) => Math.log(3 * Math.exp(-A * s)), 2, 1e-4), -A, 1e-8), `ln slope at A = ${A}`]),
    ...range(1, 10).map((k) => { const x = 0.3 * k; return [close(D.symmetric(Math.log, x, 1e-6), 1 / x, 1e-6), `x = ${x}`]; }),
    ...range(1, 8).map((g) => { const s = R.speedScan(g, 1, 5, 1e-4); const t = toy(g); return [close(s.t, t.tPeak, 2e-4) && close(s.v, t.peak, 1e-6), `g = ${g}`]; }),
  ])),
  'rf02d2.glide': P('two equal flashes (K = 1, equal weights): crests counted on a grid agree with the sign of h′(L/2) = 4/L − L/K² for L = 0.2 … 4.0 (20 cases; L = 2, a flat top, counts as one); with unequal widths (1 and 0.5) the summit jumps where equal widths glide', () => {
    const { x0, xL } = toyWeights(0.1 * Math.LN2);
    const q = R.ratiosLog(0.01, 100, 201);
    return run([
      ...range(0.2, 4, 0.2).map((L) => { const n = gridMaxima((w) => Gw(w, x0, xL, L, 1), -2, L + 2, 1e-4).length; return [n === (hPrimeMid(L, 1) >= -1e-12 ? 1 : 2), `L = ${L}: ${n} crests`]; }),
      [R.largestStep(R.summitTrack(1.5, 1, 1, q)).size < 0.1 && R.largestStep(R.summitTrack(1.5, 1, 0.5, q)).size > 1, 'unequal widths leap'],
    ]);
  }),
  'rf02d3.ruler': P('the tangent misses eʰ by about h²/2 and the parabola by about h³/6 (12 steps); Newton on x² = 2 reaches √2 within 8 steps from 20 starts in [0.5, 10] and refuses the start 0, where the tangent is flat', () => run([
    ...range(1, 12).map((k) => { const h = 0.2 / k; const e1 = Math.exp(h) - D.taylorExp(h, 1); const e2 = Math.exp(h) - D.taylorExp(h, 2); return [e1 / (h * h) > 0.5 && e1 / (h * h) < 0.56 && e2 / h ** 3 > 1 / 6 && e2 / h ** 3 < 0.18, `h = ${h}`]; }),
    ...range(1, 20).map((k) => { const x0 = 0.5 + (9.5 * (k - 1)) / 19; const xs = D.newton((x) => x * x - 2, (x) => 2 * x, x0, 8); return [Math.abs(xs[8] - Math.SQRT2) < 1e-12, `start ${x0}: ${xs[8]}`]; }),
    [(() => { try { D.newton((x) => x * x - 2, (x) => 2 * x, 0, 1); return false; } catch { return true; } })(), 'the start 0 is refused'],
  ])),
});
