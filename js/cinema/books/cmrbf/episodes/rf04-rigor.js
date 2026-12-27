/**
 * Station rf04 (book cmrbf): the proofs its films and dives rest on. Every case could fail: each checks a module's value
 * against an independent route (a closed form against an RK4 run of the law, a leaky sum computed by a Riemann sum, a
 * measured rate against A + I, a scan against a formula), never a formula against itself. One file for the station, so
 * the main film and its two dives carry every proof the palette names.
 */
import * as D from '../../../../core/cmrbf/decay.js';
import * as R from '../../../../core/cmrbf/rf04-film.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { riemann } from '../../../../core/cmrbf/integral.js';
import { step } from '../../../../core/cmrb/gate.js';
import { gsd } from '../../../../core/cmrb/learn.js';
import { rates } from '../../../../core/cmrb/timing.js';
import { P, fail } from '../../../dive-kit.js';

const close = (a, b, tol) => Math.abs(a - b) <= tol;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** The end of an RK4 run of a one-dimensional law from x0 over T with about `per` steps a unit. */
const sim = (f, x0, T, per = 400) => { const n = Math.max(4, Math.round(T * per)); return rk4((t, x) => [f(t, x[0])], [x0], { dt: T / n, T }).at(-1).x[0]; };

/** The gate law run by RK4: y under S0 to rest, then S1 to rest; returns the landmarks measured on the run. */
function gateRun(S0, S1, A = 1, B = 1) {
  const law = (S) => (_, y) => A * (B - y) - S * y;
  const y0 = sim(law(S0), B, 25 / (A + S0)); const y1 = sim(law(S1), y0, 25 / (A + S1));
  return { before: S0 * y0, overshoot: S1 * y0, habituated: S1 * y1, undershoot: S0 * y1 };
}

export const PROOFS = Object.freeze({
  'rf04.cistern': P('for A in {0.5, 1, 2, 4}, I in {0, 1, 3}, x₀ in {0, 5} (24 cases): the closed form x = I/A + (x₀ − I/A)e^(−At) has symmetric difference quotients within 1e-6 of −A x + I at t = 0.3 and 1.1, ends where an RK4 run of the law ends at t = 1, and stays on the side of I/A it started on', () => run(
    [0.5, 1, 2, 4].flatMap((A) => [0, 1, 3].flatMap((I) => [0, 5].map((x0) => {
      const x = (t) => D.linear({ A, I, x0 }, t); const h = 1e-5; const eq = I / A;
      const law = [0.3, 1.1].every((t) => close((x(t + h) - x(t - h)) / (2 * h), -A * x(t) + I, 1e-6));
      const rkOk = close(sim((_, v) => -A * v + I, x0, 1), x(1), 1e-8);
      const side = [0.1, 0.5, 2, 6].every((t) => Math.sign(x(t) - eq) === Math.sign(x0 - eq) || Math.abs(x0 - eq) < 1e-12);
      return [law && rkOk && side, `A = ${A}, I = ${I}, x₀ = ${x0}`];
    })))),
  ),
  'rf04.record': P('for 20 switched inputs (A, I, on, off, x₀ and the time read varied): decay.switched equals the leaky-sum formula x₀e^(−At) + ∫ e^(−A(t−s)) I(s) ds with the integral computed by a 4000-strip Riemann sum (within 1e-7); and the decay rate read off two samples of the fall equals A', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const A = [0.5, 1, 2, 4][k % 4]; const I = [1, 2, 0.5][k % 3]; const on = [0, 0.2, 0.5][k % 3]; const off = on + [0.5, 1, 1.5, 2, 0.3][k % 5];
      const x0 = [0, 0.4][k % 2]; const t = off + [0.3, 1, 0.1, 2][k % 4];
      const lo = Math.min(on, t); const hi = Math.min(off, t);
      const sum = x0 * Math.exp(-A * t) + (hi > lo ? I * riemann((s) => Math.exp(-A * (t - s)), lo, hi, 4000, 0.5) : 0);
      const sw = (u) => D.switched({ A, I, on, off, x0 }, u);
      const rate = R.rateFromTwo(sw(off + 0.1), sw(off + 0.6), off + 0.1, off + 0.6);
      return [close(sw(t), sum, 1e-7) && close(rate, A, 1e-9), `A = ${A}, I = ${I}, on ${on}, off ${off}, t ${t}`];
    }),
  )),
  'rf04.theatre': P('for 20 inputs I = 0.5 … 10 (A = B = 1): the rate decay.shunting measures on an RK4 trajectory equals A + I within 1e-4 of it, the equilibrium B I/(A + I) stays below B and equals where a long RK4 run of the law ends, and the equilibria of I and I do not add up to that of 2I', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const I = 0.5 * (k + 1); const s = D.shunting({ A: 1, B: 1, I });
      const end = sim((_, x) => -x + (1 - x) * I, 0, 30 / (1 + I));
      const sup = D.superposes((J) => D.shunting({ A: 1, B: 1, I: J }).x, I, I);
      return [close(s.rate, 1 + I, 1e-4 * (1 + I)) && s.x < 1 && close(end, s.x, 1e-9) && !sup.superposes && sup.joint < sup.sum, `I = ${I}`];
    }),
  )),
  'rf04.wheel': P('for 20 steps (S₀, S₁) on the grid S₀ in {0.5, 1, 2, 3} × S₁ in {0.5, 1, 2, 3, 4}: the before, overshoot, habituated and undershoot outputs measured on an RK4 run of dy/dt = A(B − y) − S y equal gate.step within 1e-6, and overshoot > habituated > before holds exactly when S₁ > S₀', () => run(
    [0.5, 1, 2, 3].flatMap((S0) => [0.5, 1, 2, 3, 4].map((S1) => {
      const m = gateRun(S0, S1); const g = step(S0, S1, { A: 1, B: 1 });
      const same = ['before', 'overshoot', 'habituated', 'undershoot'].every((k) => close(m[k], g[k], 1e-6));
      const order = m.overshoot > m.habituated + 1e-9 && m.habituated > m.before + 1e-9;
      return [same && order === S1 > S0, `S₀ = ${S0}, S₁ = ${S1}`];
    })),
  ), { cases: 20, domain: 'the 4 × 5 grid S₀ in {0.5, 1, 2, 3}, S₁ in {0.5, 1, 2, 3, 4} (A = B = 1)' }),
  'rf04d1.vessels': P('for 20 rate pairs (Af in {5, 10, 20, 50}, As in {0.05, 0.1, 0.2, 0.5, 1}): the exact fast–slow pair equals an RK4 run of x′ = −Af(x − y), y′ = −As y at t = 2 within 1e-7, and the fast store\'s lag x − y lies between 0.95 and 1.3 times (As/Af) y', () => run(
    [5, 10, 20, 50].flatMap((Af) => [0.05, 0.1, 0.2, 0.5, 1].map((As) => {
      const e = R.fastSlow2({ Af, As }, 2);
      const r = rk4((_, [x, y]) => [-Af * (x - y), -As * y], [0, 1], { dt: 1 / 4000, T: 2 }).at(-1).x;
      const ratio = (e.x - e.y) / ((As / Af) * e.y);
      return [close(e.x, r[0], 1e-7) && close(e.y, r[1], 1e-7) && ratio > 0.95 && ratio < 1.3, `Af = ${Af}, As = ${As}`];
    })),
  )),
  'rf04d1.sieve': P('gated steepest descent: learn.gsd equals an RK4 run of z′ = M f (h − z) for 16 settings, a shut gate (f = 0) included; and the settled band of z under a target alternating 1 and 0 equals the low and high of a long RK4 run (until e^(−m t) < 1e-13) for 4 rates (20 cases)', () => run([
    ...Array.from({ length: 16 }, (_, k) => {
      const M = [0.5, 1, 2, 4][k % 4]; const f = [0, 0.25, 0.5, 1][Math.floor(k / 4)]; const h = [1, 0.3, 2, 0][k % 4]; const z0 = [0, 0.3, 1][k % 3];
      return [close(gsd(z0, h, M, f, 2), sim((_, z) => M * f * (h - z), z0, 2), 1e-8), `M ${M}, f ${f}, h ${h}, z₀ ${z0}`];
    }),
    ...[0.1, 0.2, 0.5, 1].map((m) => {
      const half = 0.5; let z = 0; let lo = 0; let hi = 0;
      for (let p = 0; p < Math.ceil(30 / (m * half)); p += 1) { z = sim((_, v) => m * (1 - v), z, half, 200); hi = z; z = sim((_, v) => -m * v, z, half, 200); lo = z; }
      const b = R.gsdBand({ m, half });
      return [close(b.hi, hi, 1e-7) && close(b.lo, lo, 1e-7), `m = ${m}`];
    }),
  ])),
  'rf04d1.spectrum': P('for 20 pairs of rates (r₁ < r₂): a scan of e^(−r₁t) − e^(−r₂t) on a fine grid finds its peak where ln(r₂/r₁)/(r₂ − r₁) says, within one grid step; and the 60 rates of timing.rates grow by the same factor 75^(1/59) between neighbours', () => run([
    ...Array.from({ length: 20 }, (_, k) => {
      const r1 = [0.08, 0.1, 0.5, 1, 2][k % 5]; const r2 = r1 * [1.5, 2, 4, 10][k % 4]; const t = R.diffExpPeak(r1, r2);
      const dt = t / 4000; const s = R.peakScan((u) => Math.exp(-r1 * u) - Math.exp(-r2 * u), 0, 3 * t, dt);
      return [Math.abs(s - t) <= dt, `r₁ = ${r1}, r₂ = ${r2}`];
    }),
    (() => { const r = rates(); const q = 75 ** (1 / 59); return [r.length === 60 && r.slice(1).every((v, i) => close(v / r[i], q, 1e-12)), 'geometric rates']; })(),
  ])),
  'rf04d2.pools': P('one pool: the recovery y = B − (B − y₀)e^(−At) equals an RK4 run of the gate law with the signal off, and closes half its gap at ln 2/A whatever y₀, for 16 settings of A and y₀; our two-pool store: after longer use, recovery to half takes longer, for 4 signals (20 cases)', () => run([
    ...Array.from({ length: 16 }, (_, k) => {
      const A = [0.5, 1, 2, 4][k % 4]; const y0 = [0.1, 0.25, 0.5, 0.8][Math.floor(k / 4)];
      const c = (t) => R.onePool({ A, B: 1 }, y0, t);
      return [close(c(1), sim((_, y) => A * (1 - y), y0, 1), 1e-8) && close(R.halfRecovery(c, y0, 1), Math.LN2 / A, 1e-9), `A = ${A}, y₀ = ${y0}`];
    }),
    ...[1, 2, 3, 5].map((S) => {
      const p = { a: 4, b: 0.25, c: 0.3, S }; const half = (u) => { const y0 = R.twoPool(p, u, 0).y; return R.halfRecovery((t) => R.twoPool(p, u, t, 0.02).y, y0, 1, 80); };
      return [half(20) > half(1) * 1.3, `S = ${S}`];
    }),
  ])),
});
