/**
 * Station rf05 (book cmrbf): the proofs its films and dives rest on. Every case could fail: each measures a method by running
 * it (errors against closed forms, decay decided by iterating the step, radii and gaps read off simulated runs) and compares
 * the measurement with what the algebra predicts, never a formula with itself (plan section 7c: stability is iterated, the
 * RK4 order band is used only for dt ≥ 0.0125). One file for the station, so the main film and its three dives carry every
 * proof the palette names.
 */
import * as O from '../../../../core/cmrbf/ode.js';
import * as R from '../../../../core/cmrbf/rf05-film.js';
import { timeCourse } from '../../../../core/cmrb/shunting.js';
import { recurrent, mayLeonard, SIGNALS } from '../../../../core/cmrb/signal.js';
import { P, fail } from '../../../dive-kit.js';

const close = (a, b, tol) => Math.abs(a - b) <= tol;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** Five laws with closed forms (from x₀ at t = 0, read at T = 1). */
const LAWS = [
  { name: 'x′ = −x', f: (t, x) => [-x[0]], x0: 1, ex: (t) => Math.exp(-t) },
  { name: 'x′ = −2x + 1', f: (t, x) => [-2 * x[0] + 1], x0: 0, ex: (t) => 0.5 * (1 - Math.exp(-2 * t)) },
  { name: 'x′ = x', f: (t, x) => [x[0]], x0: 1, ex: (t) => Math.exp(t) },
  { name: 'x′ = −x + sin t', f: (t, x) => [-x[0] + Math.sin(t)], x0: 1, ex: (t) => (Math.sin(t) - Math.cos(t)) / 2 + 1.5 * Math.exp(-t) },
  { name: 'x′ = −x²', f: (t, x) => [-x[0] * x[0]], x0: 1, ex: (t) => 1 / (1 + t) },
];

export const PROOFS = Object.freeze({
  'rf05.stones': P('order measured by halving, for 5 laws with closed forms (35 cases): Euler\'s error ratio lies in [1.8, 2.2] for each of 4 halvings from dt = 0.1 to 0.00625, and RK4\'s in [14, 18] for each of 3 halvings from dt = 0.1 to 0.0125 (small enough for the leading term, above rounding)', () => run(
    LAWS.flatMap((L) => {
      const e = R.halving(O.euler, L.f, L.ex, [L.x0], [0.1, 0.05, 0.025, 0.0125, 0.00625], 1).ratios;
      const r = R.halving(O.rk4, L.f, L.ex, [L.x0], [0.1, 0.05, 0.025, 0.0125], 1).ratios;
      return [...e.map((q, k) => [q >= 1.8 && q <= 2.2, `${L.name}, Euler halving ${k + 1}: ${q}`]), ...r.map((q, k) => [q >= 14 && q <= 18, `${L.name}, RK4 halving ${k + 1}: ${q}`])];
    }),
  )),
  'rf05.compasses': P('RK4\'s four looks: on 10 laws x′ = g(t) one RK4 step equals Simpson\'s rule dt (g(t) + 4g(t + dt/2) + g(t + dt))/6 within 1e-13; on x′ = λx for 10 values z = λ dt, the factor one step of ode.stepRK4 applies equals 1 + z + z²/2 + z³/6 + z⁴/24 within 1e-13 and differs from e^z by less than 1.3 |z|⁵/120 (20 cases)', () => run([
    ...[Math.sin, Math.cos, Math.exp, (t) => t ** 5, (t) => 1 / (1 + t), Math.sqrt, (t) => Math.exp(-t * t), (t) => t * Math.sin(3 * t), Math.log1p, (t) => Math.cos(t) ** 2].map((g, i) => {
      const t = 0.3 + 0.1 * i; const dt = 0.2 + 0.05 * (i % 3);
      const step = O.stepRK4((s) => [g(s)], t, [0], dt)[0]; const simpson = (dt / 6) * (g(t) + 4 * g(t + dt / 2) + g(t + dt));
      return [close(step, simpson, 1e-13), `g ${i}`];
    }),
    ...[-0.05, -0.1, -0.3, -0.5, -1, -1.5, -2, 0.1, 0.4, -2.7].map((z) => {
      const one = O.stepRK4((t, x) => [z * x[0]], 0, [1], 1)[0];
      return [close(one, O.rk4Amplification(z), 1e-13) && Math.abs(one - Math.exp(z)) < (1.3 * Math.abs(z) ** 5) / 120, `z = ${z}`];
    }),
  ])),
  'rf05.bucket': P('the stability of a step, decided by iterating each method 200 times on dx/dt = −10 x for dt = 0.01, 0.02, … 0.30 (30 cases): Euler decays exactly when dt < 0.2 = 2/A, RK4 exactly when dt < 0.27853 = −2.7853/A', () => run(
    Array.from({ length: 30 }, (_, k) => {
      const dt = (k + 1) / 100;
      return [O.eulerStable(10, dt) === (dt < 0.2) && O.rk4Stable(10, dt) === (dt < 0.27853), `dt = ${dt}`];
    }),
  ), { cases: 30, domain: 'A = 10, dt = 0.01 … 0.30 in steps of 0.01' }),
  'rf05d1.closed': P('the shunting cell dx/dt = −A x + (B − x) I against its exact time course (shunting.timeCourse) for 20 settings of A, B, I: RK4 at dt = 0.1 errs by less than 1e-4, Euler by more than ten times RK4, and halving RK4\'s step from 0.025 to 0.0125 divides its error by 14 to 18', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const A = [0.5, 1, 2, 3][k % 4]; const B = [1, 2][k % 2]; const I = [0.5, 1, 2, 3, 4][k % 5];
      const f = (t, x) => [-A * x[0] + (B - x[0]) * I]; const ex = (t) => timeCourse(t, { A, B, Ii: I, S: I });
      const r = R.halving(O.rk4, f, ex, [0], [0.1, 0.025, 0.0125], 1); const e = O.globalError(O.euler, f, ex, [0], { dt: 0.1, T: 1 });
      return [r.errors[0] < 1e-4 && e > 10 * r.errors[0] && r.ratios[1] >= 14 && r.ratios[1] <= 18, `A ${A}, B ${B}, I ${I}`];
    }),
  )),
  'rf05d1.limits': P('the oscillator x′ = v, v′ = −x from (1, 0), for 4 steps × 5 lengths (20 cases): Euler\'s radius after n steps equals √(1 + dt²)ⁿ, measured on the run within 1e-9, so it spirals out; RK4\'s radius drifts from 1 less than a hundredth as far', () => run(
    [0.05, 0.1, 0.2, 0.25].flatMap((dt) => [10, 20, 40, 63, 100].map((n) => {
      const T = Math.round(n * dt * 1e6) / 1e6; const e = R.radiusAfter(O.euler, dt, T); const r = R.radiusAfter(O.rk4, dt, T);
      return [close(e, (1 + dt * dt) ** (n / 2), 1e-9 * e) && e > 1 && Math.abs(r - 1) < (e - 1) / 100, `dt ${dt}, n ${n}`];
    })),
  )),
  'rf05d2.fastest': P('the fastest rate sets the step: for 20 pairs of uncoupled shunting cells (A = 1, inputs I₁ < I₂), Euler at dt iterated 200 times decays for both cells exactly when dt < 2/(1 + I₂), tested at 0.95 and 1.05 times that edge', () => run(
    Array.from({ length: 10 }, (_, k) => [0.5 + k, 3 + 9 * k]).flatMap(([I1, I2]) => [0.95, 1.05].map((s) => {
      const dt = (s * 2) / (1 + I2); const both = O.eulerStable(1 + I1, dt) && O.eulerStable(1 + I2, dt);
      return [both === (s < 1) && O.eulerStable(1 + I1, dt), `I ${I1}, ${I2}, ${s}`];
    })),
  )),
  'rf05d2.basin': P('the implicit step: for A in {1, 10, 100, 1000, 10000} × dt in {0.01, 0.1, 0.5, 1} (20 cases), backward Euler iterated 30 times stays positive and falls at every step, while forward Euler at the same step decays only when A dt < 2 (both decided by iterating)', () => run(
    [1, 10, 100, 1000, 10000].flatMap((A) => [0.01, 0.1, 0.5, 1].map((dt) => {
      const xs = Array.from({ length: 31 }, (_, k) => O.backwardEuler(A, dt, 1, k));
      const mono = xs.slice(1).every((x, k) => x > 0 && x < xs[k]);
      return [mono && O.eulerStable(A, dt) === (A * dt < 2), `A ${A}, dt ${dt}`];
    })),
  )),
  'rf05d2.reduce': P('the quasi-steady reduction: for 20 fast rates (20 … 2000) the full stiff pair, run by RK4 with steps well inside its limit, ends at t = 1 above the reduced run by a gap between 0.9 and 1.15 times x/rate (the lag the reduction drops)', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const fast = Math.round(20 * 100 ** (k / 19)); const dt = 1 / Math.ceil(fast);
      const full = R.stiff(O.rk4, dt, 1, fast); const red = R.reduced(0.01, 1); const q = (full.y - red.y) / (red.x / fast);
      return [q > 0.9 && q < 1.15, `rate ${fast}: ${q}`];
    }),
  )),
  'rf05d3.instruments': P('trust by instruments: for 20 linear recurrent networks (A in {0.05, 0.1, 0.2, 0.4}, B in {1, 2}, five starting patterns), signal.recurrent ends with its total within 1e-6 of B − A (the invariant from summing the law), and a second run of ode.rk4 on the same law gives the same numbers bit for bit (determinism)', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const A = [0.05, 0.1, 0.2, 0.4][k % 4]; const B = [1, 2][k % 2]; const x0 = [[0.3, 0.25, 0.2, 0.05, 0.02], [0.1, 0.1, 0.1, 0.1, 0.1], [0.5, 0.01, 0.2, 0.05, 0.3], [0.02, 0.4, 0.06, 0.1, 0.2], [0.2, 0.2, 0.01, 0.01, 0.01]][k % 5];
      const total = recurrent(x0, SIGNALS.linear, { A, B, dt: 0.05, T: 80 }).total;
      const law = (t, x) => { const S = x.reduce((a, b) => a + b, 0); return x.map((v) => -A * v + (B - v) * v - v * (S - v)); };
      const a = O.rk4(law, x0, { dt: 0.1, T: 5 }).at(-1).x; const b = O.rk4(law, x0, { dt: 0.1, T: 5 }).at(-1).x;
      return [close(total, B - A, 1e-6) && a.every((v, i) => Object.is(v, b[i])), `A ${A}, B ${B}, start ${k % 5}`];
    }),
  )),
  'rf05d3.artefact': P('the May–Leonard run (α = 0.8, β = 1.3, RK4 dt = 0.01) for 20 starting points near c03\'s (0.5, 0.3, 0.2): the first population\'s peaks come with gaps that lengthen every time (the slowing heteroclinic cycle), and by T = 400 the smallest population has fallen below 1e-6, toward where finite precision ends the cycle', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const x0 = [0.48 + 0.01 * (k % 5), 0.285 + 0.01 * Math.floor(k / 5), 0.2];
      const m = mayLeonard({ x0, dt: 0.01, T: 400 }); const g = m.peaks.slice(1).map((p, i) => p - m.peaks[i]);
      return [g.length >= 2 && g.slice(1).every((d, i) => d > g[i]) && Math.min(...m.x) < 1e-6, `start ${x0.map((v) => v.toFixed(2)).join(', ')}`];
    }),
  )),
  'rf05d3.frames': P('frames from stored samples: for 20 sample spacings h = 0.05 … 1, the largest gap between e^(−t) and its straight-line interpolation (measured on a fine grid) lies below the bound h² max|x″|/8 = h²/8 and above 0.55 of it', () => run(
    Array.from({ length: 20 }, (_, k) => {
      const h = 0.05 * (k + 1); const e = R.interpError(h, h * Math.max(1, Math.round(2 / h))); const b = (h * h) / 8;
      return [e <= b && e >= 0.55 * b, `h = ${h}: ${e} against ${b}`];
    }),
  )),
});
