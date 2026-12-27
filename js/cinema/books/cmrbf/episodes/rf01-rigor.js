/**
 * Station rf01 (book cmrbf): the proofs its films and dives rest on. Every case could fail: each checks a module's
 * function against an independent count or computation (an enumeration against a formula, a bisection against a closed
 * form, a grid scan against a rule, a simulation against a root found without simulating), never a formula against itself.
 * One file for the station, so the main film and both dives carry every proof their palette names.
 */
import * as F from '../../../../core/cmrbf/functions.js';
import * as R from '../../../../core/cmrbf/rf01-film.js';
import { recurrent, power, sigmoid } from '../../../../core/cmrb/signal.js';
import { peaksOf } from '../../../../core/cmrb/gauss.js';
import { P, fail } from '../../../dive-kit.js';

const range = (a, b, s = 1) => { const out = []; for (let x = a; x <= b + 1e-9; x += s) out.push(Math.round(x * 1e9) / 1e9); return out; };
const close = (a, b, tol) => Math.abs(a - b) <= tol;
const LOOP = { A: 0.1, B: 1, dt: 0.01, T: 400 };
const X0 = [0.30, 0.25, 0.20, 0.05, 0.02];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}

export const PROOFS = Object.freeze({
  'rf01.canals': P('countFunctions enumerates n^m maps, m!/(m-n)! of them one-to-one and n!·S(m, n) onto (m, n in 1..4), and f∘g ≠ g∘f is counted on integers', () => run([
    ...range(1, 4).flatMap((m) => range(1, 4).map((n) => {
      const c = F.countFunctions(m, n); const inj = m <= n ? fact(n) / fact(n - m) : 0; const onto = fact(n) * R.stirling2(m, n);
      return [c.total === n ** m && c.oneToOne === inj && c.onto === onto, `${m} → ${n}: ${JSON.stringify(c)}`];
    })),
    ...range(-4, 5).map((x) => [(F.compose((v) => v * v, (v) => v + 1)(x) !== F.compose((v) => v + 1, (v) => v * v)(x)) === (2 * x !== 0), `x² and x + 1 at ${x}`]),
    ...range(-4, 5).map((x) => [F.compose((v) => 2 * v, (v) => v + 3)(x) - F.compose((v) => v + 3, (v) => 2 * v)(x) === 3, `2x and x + 3 at ${x}`]),
  ])),
  'rf01.compose': P('compose agrees with the hand expansions (x + 1)² and x² + 1, 2x + 6 and 2x + 3 at 20 points; the inverse of 2x + 1 undoes it at 20 points', () => run([
    ...range(-4, 5).map((x) => [F.compose((v) => v * v, (v) => v + 1)(x) === x * x + 2 * x + 1 && F.compose((v) => v + 1, (v) => v * v)(x) === x * x + 1, `squares at ${x}`]),
    ...range(-4, 5).map((x) => [F.compose((v) => 2 * v, (v) => v + 3)(x) === 2 * x + 6 && F.compose((v) => v + 3, (v) => 2 * v)(x) === 2 * x + 3, `doubles at ${x}`]),
    ...range(-10, 9).map((x) => [close(F.inverseLinear(2, 1)(2 * x + 1), x, 1e-12) && close(2 * F.inverseLinear(2, 1)(x) + 1, x, 1e-12), `inverse at ${x}`]),
  ])),
  'rf01.stones': P('(1 + 1/n)ⁿ from eLimit equals the interest paid by n multiplications, rises with n and stays below e (n = 1..25)', () => run(range(1, 25).map((n) => {
    const v = F.eLimit(n);
    return [close(v, R.compound(n), 1e-12 * v) && v < Math.E && (n === 1 || v > F.eLimit(n - 1)), `n = ${n}: ${v}`];
  }))),
  'rf01.halves': P('the time at which half remains, found by bisection on the decay curve, is ln 2 / rate whatever the starting amount (20 starts × rates)', () => run(range(1, 20).map((k) => {
    const x0 = 0.3 * k; const rate = 0.05 * (1 + (k % 4)); const T = R.bisect((t) => x0 * Math.exp(-rate * t) - x0 / 2, 0, 100);
    return [close(T, Math.LN2 / rate, 1e-9), `x0 = ${x0}, rate = ${rate}: T = ${T}`];
  }))),
  'rf01.race': P('eᵗ is below t⁵ exactly between the two crossings found by bisection, checked on a grid of 40 times from 0.5 to 20', () => {
    const [a, b] = [F.crossing(Math.exp, (t) => t ** 5, 1, 2), F.crossing(Math.exp, (t) => t ** 5, 10, 14)];
    return run(range(0.5, 20, 0.5).map((t) => [(Math.exp(t) < t ** 5) === (t > a && t < b), `t = ${t}`]));
  }),
  'rf01.logs': P('a logarithm built only as the inverse of exp (bisection on eˣ = y) turns products into sums for 25 pairs', () => {
    const ln = (y) => R.bisect((x) => Math.exp(x) - y, -30, 30);
    return run(range(1, 5).flatMap((i) => range(1, 5).map((j) => { const a = 0.37 * i * i; const b = 1.9 * j; return [close(ln(a * b), ln(a) + ln(b), 1e-9), `a = ${a}, b = ${b}`]; })));
  }),
  'rf01.weir': P('rectify(w, Γ) equals the spill (|w − Γ| + w − Γ)/2: zero below the crest, w − Γ above (21 levels × 2 crests)', () => run([0.3, 0.5].flatMap((G) => range(0, 1, 0.05).map((w) => [close(F.rectify(w, G), (Math.abs(w - G) + w - G) / 2, 1e-12), `w = ${w}, Γ = ${G}`])))),
  'rf01.fates': P('the loop at t = 400: linear keeps the starting shares; w^0.5, w² and sigmoid K = 0.2 end at the levels found without simulating; sigmoid K = 0.05 … 0.5 keeps 5, 4, 3, 2, 1; every end is at rest', () => {
    const lin = recurrent(X0, power(1), LOOP); const slow = recurrent(X0, power(0.5), LOOP); const fast = recurrent(X0, power(2), LOOP); const sig = recurrent(X0, sigmoid(0.2), LOOP);
    const tot = X0.reduce((p, q) => p + q, 0);
    return run([
      ...X0.map((v, i) => [close(lin.ratios[i], v / tot, 1e-6), `linear share ${i}`]),
      ...slow.x.map((v, i) => [close(v, R.sharedLevel(5, power(0.5)), 1e-6), `w^0.5 cell ${i}`]),
      [close(fast.x[0], R.sharedLevel(1, power(2)), 1e-6) && R.survivors(fast.x) === 1, 'w² winner'],
      ...sig.x.slice(0, 3).map((v, i) => [close(v, R.sharedLevel(3, sigmoid(0.2)), 1e-6), `sigmoid survivor ${i}`]),
      ...[[0.05, 5], [0.1, 4], [0.2, 3], [0.3, 2], [0.5, 1]].map(([K, m]) => [R.survivors(recurrent(X0, sigmoid(K), LOOP).x) === m, `sigmoid K = ${K} keeps ${m}`]),
      ...[[lin, power(1)], [slow, power(0.5)], [fast, power(2)], [sig, sigmoid(0.2)]].map(([r, f], i) => [Math.max(...R.loopRate(r.x, f).map(Math.abs)) < 1e-6, `run ${i} at rest`]),
    ]);
  }),
  'rf01.gate': P('the Hill curve is 1/2 at w = K for every n; its per-unit signal at w = K (n = 2) beats four neighbours (25 cases); its midpoint slope by symmetric differences is n/(4K)', () => run([
    ...range(1, 8).map((n) => [close(F.hill(0.3, 0.3, n), 0.5, 1e-12), `half at K for n = ${n}`]),
    ...[0.1, 0.2, 0.3, 0.4, 0.5].flatMap((K) => [0.5, 0.8, 1.25, 2].map((s) => { const g = (w) => F.perUnit((v) => F.hill(v, K, 2), w); return [g(K) > g(K * s), `K = ${K}, w = ${K * s}`]; }).concat([[close(F.perUnit((v) => F.hill(v, K, 2), K), 1 / (2 * K), 1e-12), `g(K) = 1/(2K) at K = ${K}`]])),
    ...[0.2, 1].flatMap((K) => [1, 2, 4, 8].map((n) => { const h = 1e-6 * K; const d = (F.hill(K + h, K, n) - F.hill(K - h, K, n)) / (2 * h); return [close(d, F.hillSlope(K, n), 1e-5), `slope at K = ${K}, n = ${n}`]; })),
  ])),
  'rf01.peak': P('the per-unit signal of the sigmoid rises below K and falls above it: the sign of its slope by central differences matches K² − w² (24 points), and its grid maximum stands at K (5 values of K)', () => {
    const g = (w, K) => F.perUnit((v) => F.hill(v, K, 2), w);
    return run([
      ...range(0.02, 0.48, 0.02).filter((w) => !close(w, 0.2, 1e-9)).map((w) => { const d = g(w + 1e-6, 0.2) - g(w - 1e-6, 0.2); return [(d > 0) === (w < 0.2), `w = ${w}`]; }),
      ...[0.1, 0.2, 0.3, 0.4, 0.5].map((K) => { const m = R.gridMaxima((w) => g(w, K), 0.001, 2, 0.001); return [m.length === 1 && close(m[0], K, 0.0015), `K = ${K}: ${m}`]; }),
    ]);
  }),
  'rf01d1.dunes': P('two Gaussians of width 0.5 make one peak exactly when their separation D ≤ 2σ: peaks counted on a grid of step 10⁻⁴ (not by the rule) for D = 0.1 … 2.0', () => run(range(0.1, 2, 0.1).map((D) => {
    const n = R.gridMaxima((x) => R.twoBumps(x, D, 0.5), -3, 3, 1e-4).length; return [n === (D <= 1 + 1e-9 ? 1 : 2), `D = ${D}: ${n} peaks`];
  }))),
  'rf01d1.pair': P('the two crests found by gauss.peaksOf satisfy x = a tanh(a x/σ²) (D = 1.1 … 2.0); half height falls at ±σ√(2 ln 2) and the bend switches at ±σ, both found numerically for 10 widths', () => run([
    ...range(1.1, 2, 0.1).map((D) => { const a = D / 2; const p = peaksOf([{ mu: -a, sigma: 0.5 }, { mu: a, sigma: 0.5 }], { lo: -2, hi: 2, step: 0.001 }); const x = p[1]?.x; return [p.length === 2 && close(x, a * Math.tanh((a * x) / 0.25), 1e-6), `D = ${D}`]; }),
    ...range(0.5, 2.75, 0.25).map((s) => { const G = (x) => Math.exp(-(x * x) / (2 * s * s)); const half = R.bisect((x) => G(x) - 0.5, 0, 5 * s); const bend = R.bisect((x) => G(x + 1e-4) - 2 * G(x) + G(x - 1e-4), 0.3 * s, 2 * s); return [close(2 * half, F.gaussianFacts(s).fwhm, 1e-9) && close(bend, s, 1e-3), `σ = ${s}`]; }),
  ])),
  'rf01d1.hat': P('a centre minus a surround of weight σc/σs has total area 0 by a Riemann sum (10 surrounds), so a flood of any level gives no response (10 levels); the hat with σs = 3 crosses zero at 1.5√(ln 3)', () => run([
    ...range(2, 6.5, 0.5).map((ss) => [close(R.riemann((x) => F.dog(x, 1, ss, 1 / ss), -60, 60, 2e-3), 0, 1e-6), `σs = ${ss}`]),
    ...range(1, 10).map((c) => [close(R.riemann((y) => F.dog(y, 1, 3, 1 / 3) * c, -40, 40, 2e-3), 0, 1e-6), `flood ${c}`]),
    [close(R.bisect((x) => F.dog(x, 1, 3, 1 / 3), 0.5, 2.5), 1.5 * Math.sqrt(Math.log(3)), 1e-9), 'zero crossing'],
  ])),
  'rf01d2.linear': P('a linear loop keeps every starting share, a uniform background included (5 cells), and stores the total B − A = 0.9 whatever the size of the pattern (20 sizes)', () => {
    const bg = X0.map((v) => v + 0.1); const r = recurrent(bg, power(1), LOOP); const t = bg.reduce((p, q) => p + q, 0);
    return run([
      ...bg.map((v, i) => [close(r.ratios[i], v / t, 1e-6), `share ${i}`]),
      ...range(1, 20).map((k) => [close(recurrent(X0.map((v) => v * k / 20), power(1), LOOP).total, 0.9, 1e-6), `size ${k}/20`]),
    ]);
  }),
  'rf01d2.faster': P('a faster-than-linear loop (w² and [w − 0.1]⁺) keeps exactly one cell, the largest at the start, for 10 starting patterns each', () => {
    const pats = range(1, 10).map((k) => X0.map((v, i) => v * (1 + 0.07 * ((k * (i + 3)) % 5)) + 0.01 * k));
    return run([power(2), (w) => F.rectify(w, 0.1)].flatMap((f, j) => pats.map((p, k) => { const r = recurrent(p, f, LOOP); const top = p.indexOf(Math.max(...p)); return [R.survivors(r.x) === 1 && r.x[top] > 0.5, `signal ${j}, pattern ${k}`]; })));
  }),
  'rf01d2.falling': P('a decreasing signal 1/(1 + 10w) pulls the largest activity down and leaves all five equal, for 20 starting patterns', () => {
    const f = (w) => 1 / (1 + 10 * w);
    return run(range(1, 20).map((k) => { const p = X0.map((v, i) => v * (1 + 0.05 * k) + 0.02 * ((i * k) % 3)); const r = recurrent(p, f, LOOP); const big = Math.max(...p); return [Math.max(...r.x) < big && Math.max(...r.x) - Math.min(...r.x) < 1e-6, `pattern ${k}`]; }));
  }),
  'rf01d2.ceiling': P('a threshold without a ceiling passes more than any bound (20 bounds M: at w = M + 1 the spill exceeds M), while the threshold-sigmoid stays below 1', () => run(range(1, 20).map((k) => { const M = 5 * k; const w = M + 1; return [F.rectify(w, 0.5) > M && F.hill(F.rectify(w, 0.5), 0.2, 2) < 1, `M = ${M}`]; }))),
});
