/**
 * Station rf10 (book cmrbf): the proofs its films and dives rest on. Every case could fail: RK4 runs are compared with closed
 * forms and checked for turning back; the normal forms' closed-form rest points and stabilities are compared with rest points
 * found by sign changes and with stability read from f's sign on either side; the analytic switching inputs are compared with
 * the jumps a slow simulated sweep finds, and gains below the cusp must show no difference between sweeping up and down; exact
 * passage times are compared with RK4; and each quenching root is tested as an equilibrium of the recurrent shunting network,
 * the stored level attracting and the threshold repelling along the line of equal survivors (section 7c: the half that compares
 * the quadratic formula with its own quadratic is not counted). One file for the station, so the film and its dives carry every
 * proof the palette names.
 */
import { normalForm, fixedPoints1d, hysteresis, sweep, passage, passageExact } from '../../../../core/cmrbf/bifurcation.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { rng } from '../../../../core/cmrbf/rf08-film.js';
import { survivorLevel, recurrent, sigmoid } from '../../../../core/cmrb/signal.js';
import { Gw, regime } from '../../../../core/cmrb/gwave.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
/** Stability read from f's sign just either side of x (independent of any slope formula). */
export function sideSign(f, x, e = 1e-3) {
  const a = f(x - e); const b = f(x + e);
  if (a > 0 && b < 0) return 'stable';
  if (a < 0 && b > 0) return 'unstable';
  return 'half-stable';
}
/** The lamp swept up through inputs near its upper fold from rest on the low branch: the first input where it jumps. */
export function jumpUp(w, from, to, step = 0.005) {
  const n = Math.round((to - from) / step); const Is = Array.from({ length: n + 1 }, (_, k) => Math.round((from + k * step) * 1e6) / 1e6);
  const s = sweep(w, Is, { x0: 0.01, settle: 80 }); return s.jumps[0]?.I ?? null;
}

export const PROOFS = Object.freeze({
  'rf10.trough': P('a flow on a line never turns back: for 20 seeded starts in (−0.99, 0.99) (seed 101) the RK4 run of x′ = x² − 1 equals tanh(atanh x₀ − t) at t = 2 to 1e−8 and every step moves the same way; for 20 seeded starts in (−3, −1.01) it equals −coth(t + acoth(−x₀)) at t = 2 to 1e−8, again never turning (40 cases)', () => {
    const r = rng(101); const law = (t, x) => [x[0] * x[0] - 1];
    const mono = (R) => { const d = R.slice(1).map((s, k) => s.x[0] - R[k].x[0]); return d.every((v) => v <= 0) || d.every((v) => v >= 0); };
    const inner = Array.from({ length: 20 }, (_, i) => { const x0 = -0.99 + 1.98 * r(); const R = rk4(law, [x0], { dt: 0.001, T: 2 }); const ex = Math.tanh(Math.atanh(x0) - 2); return [Math.abs(R.at(-1).x[0] - ex) < 1e-8 && mono(R), `inner ${i}: x₀ ${x0.toFixed(3)}`]; });
    const outer = Array.from({ length: 20 }, (_, i) => { const x0 = -3 + 1.99 * r(); const R = rk4(law, [x0], { dt: 0.001, T: 2 }); const c = 0.5 * Math.log((-x0 + 1) / (-x0 - 1)); const ex = -1 / Math.tanh(2 + c); return [Math.abs(R.at(-1).x[0] - ex) < 1e-8 && mono(R), `outer ${i}: x₀ ${x0.toFixed(3)}`]; });
    return run([...inner, ...outer]);
  }),
  'rf10.dunes': P('the three normal forms, r = −1, −0.9, …, 1 (21 values × 3 forms): the closed-form rest points of r + x², rx − x² and rx − x³ are exactly the zeros found by sign changes on a grid (a touching zero at r = 0 is checked as f ≥ 0 or f(x)·x ≤ 0 nearby instead), and each stated stability agrees with f\'s sign read just either side of the point (63 cases)', () => {
    const rs = Array.from({ length: 21 }, (_, k) => Math.round((-1 + k * 0.1) * 10) / 10);
    const cases = [];
    for (const kind of ['saddle-node', 'transcritical', 'pitchfork']) for (const r of rs) {
      const { f, points } = normalForm(kind, r);
      const found = fixedPoints1d(f, [-2.03, 2.07], 8200);
      const touch = Math.abs(r) < 1e-12;
      const sameSet = touch ? points.length === 1 && points[0].x === 0 && (kind === 'saddle-node' ? [-0.5, -0.1, 0.1, 0.5].every((x) => f(x) > 0) : kind === 'transcritical' ? [-0.5, 0.5].every((x) => f(x) <= 0) : [-0.5, 0.5].every((x) => f(x) * x < 0))
        : found.length === points.length && points.every((p, k) => Math.abs(p.x - found[k]) < 1e-9);
      const stab = points.every((p) => sideSign(f, p.x) === p.stability);
      cases.push([sameSet && stab, `${kind} r = ${r}: closed ${points.map((p) => `${p.x.toFixed(3)} ${p.stability}`).join('; ')}, found ${found.map((x) => x.toFixed(3)).join(', ')}`]);
    }
    return run(cases);
  }),
  'rf10.switch': P('hysteresis of the self-exciting lamp: for gains w = 4.5, 5, …, 8 the analytic upper switching input is passed by a slow simulated sweep (steps of 0.005, 80 time units each) within 0.02 after it and never before, and by symmetry the downward sweep jumps within 0.02 below the lower one (8 gains × 2 directions); for w = 1, 2, 3, 3.5 (at w = 4 itself the cusp slows settling without limit) sweeping up and down over [−1, 1] in steps of 0.1 gives the same state at every input to 1e−3: no loop (20 cases)', () => {
    const cases = [];
    for (let k = 0; k < 8; k += 1) {
      const w = 4.5 + 0.5 * k; const h = hysteresis(w);
      const up = jumpUp(w, Math.round((h.up - 0.1) * 200) / 200, Math.round((h.up + 0.06) * 200) / 200);
      cases.push([up !== null && up >= h.up && up - h.up < 0.02, `w ${w}: up ${h.up.toFixed(4)}, swept ${up}`]);
      // down: the mirror run x → 1 − x, I → −I, simulated, not assumed
      const n = 32; const from = Math.round((h.down + 0.1) * 200) / 200; const Is = Array.from({ length: n + 1 }, (_, j) => Math.round((from - j * 0.005) * 1e6) / 1e6);
      const s = sweep(w, Is, { x0: 0.99, settle: 80 }); const dn = s.jumps[0]?.I ?? null;
      cases.push([dn !== null && dn <= h.down && h.down - dn < 0.02, `w ${w}: down ${h.down.toFixed(4)}, swept ${dn}`]);
    }
    for (const w of [1, 2, 3, 3.5]) {
      const Is = Array.from({ length: 21 }, (_, j) => Math.round((-1 + j * 0.1) * 10) / 10);
      const up = sweep(w, Is, { x0: 0.01, settle: 80 }); const dn = sweep(w, [...Is].reverse(), { x0: 0.99, settle: 80 });
      const gap = Math.max(...Is.map((_, j) => Math.abs(up.states[j].x - dn.states[20 - j].x)));
      cases.push([hysteresis(w) === null && gap < 1e-3, `w ${w}: up and down differ by ${gap.toExponential(2)}`]);
    }
    return run(cases);
  }),
  'rf10d1.hourglass': P('the bottleneck\'s passage time: for 20 values of r from 0.005 to 0.2 the RK4 time for x′ = r + x² from −10 to 10 equals (2/√r) arctan(10/√r) to 1e−5 relative, and lies 0.2 below π/√r to within 0.002 · (1 + 1/r)·r (the next term of arctan) (20 cases)', () => {
    const rs = Array.from({ length: 20 }, (_, k) => 0.005 + (0.195 * k) / 19);
    return run(rs.map((r) => { const t = passage(r); const e = passageExact(r); const gap = Math.PI / Math.sqrt(r) - t; return [Math.abs(t - e) < 1e-5 * e && Math.abs(gap - 0.2) < 0.002 + r, `r ${r.toFixed(4)}: RK4 ${t.toFixed(5)}, exact ${e.toFixed(5)}, gap ${gap.toFixed(4)}`]; }));
  }),
  'rf10d2.jars': P('quenching thresholds tested on the network itself: for m = 1..4 equal survivors and K = 0.1, 0.2, 0.3, 0.5, 1.0 (A = 0.1, B = 1), wherever (A + m)x² − Bx + AK² = 0 has real roots, m equal populations started 5% above or below the larger root return to it, and started 10% above the smaller root rise to the larger while 10% below it they drain to 0; where it has none, m populations started at 0.9 all drain to 0 (20 cases)', () => {
    const cases = [];
    for (const m of [1, 2, 3, 4]) for (const K of [0.1, 0.2, 0.3, 0.5, 1.0]) {
      const p = { A: 0.1, B: 1, K }; const f = sigmoid(K); const s = survivorLevel(m, p);
      const end = (v, T = 400) => recurrent(Array(m).fill(v), f, { A: 0.1, B: 1, dt: 0.02, T, sampleDt: T }).x;
      if (!s) { const e = end(0.9); cases.push([e.every((v) => v < 1e-3), `m ${m}, K ${K}: no root, ends ${e[0].toExponential(2)}`]); continue; }
      const hi = [end(s.stored * 1.05), end(s.stored * 0.95)].every((e) => e.every((v) => Math.abs(v - s.stored) < 1e-4));
      const up = end(s.threshold * 1.1).every((v) => Math.abs(v - s.stored) < 1e-3); const dn = end(s.threshold * 0.9).every((v) => v < 1e-4);
      cases.push([hi && up && dn, `m ${m}, K ${K}: stored ${s.stored.toFixed(4)} ${hi}, threshold ${s.threshold.toFixed(5)} up ${up} down ${dn}`]);
    }
    return run(cases);
  }),
  'rf10d2.heaps': P('the summit glides iff L < 2K, counted on the field itself: for 20 seeded (L, K) (seed 102, L/K from 1.0 to 3.0, never within 0.1 of 2) the equal-flash field G(w) = e^(−w²/2K²) + e^(−(w − L)²/2K²) has one maximum between the flashes on a grid of 4001 points exactly when gwave.regime says the summit travels, and two when it says it leaps (20 cases)', () => {
    const r = rng(102); const cases = [];
    while (cases.length < 20) {
      const K = 0.5 + r(); const q = 1 + 2 * r(); if (Math.abs(q - 2) < 0.1) continue; const L = q * K;
      const ys = Array.from({ length: 4001 }, (_, k) => Gw((L * k) / 4000, 1, 1, L, K));
      let max = 0; for (let k = 1; k < 4000; k += 1) if (ys[k] > ys[k - 1] && ys[k] >= ys[k + 1]) max += 1;
      const want = regime(L, K) === 'travels' ? 1 : 2;
      cases.push([max === want, `L ${L.toFixed(3)}, K ${K.toFixed(3)}: ${max} maxima, ${regime(L, K)}`]);
    }
    return run(cases);
  }),
});
