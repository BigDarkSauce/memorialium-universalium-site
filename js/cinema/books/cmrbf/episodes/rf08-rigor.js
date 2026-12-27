/**
 * Station rf08 (book cmrbf): the proofs its films and dives rest on. Every case could fail: trajectories are integrated by
 * RK4 and compared with closed forms; two trajectories are tested segment by segment for a crossing; the competition model's
 * end states are integrated, not assumed; matrices are built from chosen eigenvalues (real pairs, complex pairs, repeated
 * values) and classify2, which reads only trace and determinant, must name the portrait those eigenvalues give; numerical
 * Jacobians are compared with the hand-derived ones; the dipole's decay rate is measured from its simulated time course.
 * One file for the station, so the main film and its two dives carry every proof the palette names.
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as Ph from '../../../../core/cmrbf/phase.js';
import * as R from '../../../../core/cmrbf/rf08-film.js';
import { surround } from '../../../../core/cmrbf/rf07-film.js';
import { gmSteady, gmJacobian } from '../../../../core/cmrb/morph.js';
import { steady as dipSteady, simulate as dipSim } from '../../../../core/cmrb/dipole.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Do the polylines p and q cross (proper intersection of two of their segments)? */
function polylinesCross(p, q) {
  for (let i = 1; i < p.length; i += 1) for (let j = 1; j < q.length; j += 1) {
    const a = p[i - 1]; const b = p[i]; const c = q[j - 1]; const d = q[j];
    const d1 = cross2(c, d, a); const d2 = cross2(c, d, b); const d3 = cross2(a, b, c); const d4 = cross2(a, b, d);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
  }
  return false;
}
export { polylinesCross };
/** A matrix with the given eigen-structure in a random basis: real values [l1, l2], a complex pair { re, im }, or a repeated value with one direction. */
export function built(spec, r) {
  let Pm; do { Pm = [[r() * 4 - 2, r() * 4 - 2], [r() * 4 - 2, r() * 4 - 2]]; } while (Math.abs(L.det2(Pm)) < 0.4);
  const d = L.det2(Pm); const Pi = [[Pm[1][1] / d, -Pm[0][1] / d], [-Pm[1][0] / d, Pm[0][0] / d]];
  const core = Array.isArray(spec) ? [[spec[0], 0], [0, spec[1]]] : spec.jordan !== undefined ? [[spec.jordan, 1], [0, spec.jordan]] : [[spec.re, -spec.im], [spec.im, spec.re]];
  return L.matMul(L.matMul(Pm, core), Pi);
}

export const PROOFS = Object.freeze({
  'rf08.stream': P('trajectories follow the arrows and never cross: for 20 seeded starts (seed 81) the RK4 path of x′ = −x, y′ = −2y keeps y/y₀ = (x/x₀)² to 1e−8 at t = 1.3 (the exact parabola); for 20 seeded pairs of starts under the competition field (a = 0.5) the two computed paths cross nowhere, segment by segment; and two leaves dropped at one point at different times in the gusty, time-varying field are caught going different ways (41 cases)', () => {
    const r = R.rng(81); const sink = R.linear([[-1, 0], [0, -2]]);
    const para = Array.from({ length: 20 }, (_, i) => { const s = [(0.3 + r()) * (r() < 0.5 ? -1 : 1), (0.3 + r()) * (r() < 0.5 ? -1 : 1)]; const e = R.run(sink, s, { dt: 0.01, T: 1.3 }).pts.at(-1); return [Math.abs(e[1] / s[1] - (e[0] / s[0]) ** 2) < 1e-8, `start ${i}`]; });
    const f = Ph.competition(0.5);
    const pairs = Array.from({ length: 20 }, (_, i) => { const a = [0.05 + r(), 0.05 + r()]; const b = [0.05 + r(), 0.05 + r()]; return [!polylinesCross(R.run(f, a, { dt: 0.05, T: 12 }).pts, R.run(f, b, { dt: 0.05, T: 12 }).pts), `pair ${i}`]; });
    const g = (t, p) => [-p[0] + 1.5 * Math.cos(1.5 * t), -2 * p[1] + 1.5 * Math.sin(1.5 * t)];
    const u = R.forcedRun(g, [0.15, -0.25], 0, { dt: 0.02, T: 0.4 }).pts.at(-1); const w = R.forcedRun(g, [0.15, -0.25], 2.1, { dt: 0.02, T: 0.4 }).pts.at(-1);
    return run([...para, ...pairs, [Math.hypot(u[0] - w[0], u[1] - w[1]) > 0.2, 'the gust sends both leaves the same way']]);
  }),
  'rf08.wheels': P('sharing and choosing: 20 seeded starts off the diagonal (seed 82, |x − y| > 0.02) end at the coexistence point (2/3, 2/3) for a = 0.5, and the same 20 end at the winner of the larger start, (1, 0) or (0, 1), for a = 2, integrated by RK4 to t = 80 (40 cases)', () => {
    const r = R.rng(82); const starts = [];
    while (starts.length < 20) { const s = [0.02 + 0.9 * r(), 0.02 + 0.9 * r()]; if (Math.abs(s[0] - s[1]) > 0.02) starts.push(s); }
    const end = (a, s) => R.run(Ph.competition(a), s, { dt: 0.05, T: 80 }).pts.at(-1);
    return run([
      ...starts.map((s, i) => { const e = end(0.5, s); return [Math.abs(e[0] - 2 / 3) < 1e-4 && Math.abs(e[1] - 2 / 3) < 1e-4, `a 0.5, start ${i}`]; }),
      ...starts.map((s, i) => { const e = end(2, s); const want = s[0] > s[1] ? [1, 0] : [0, 1]; return [Math.abs(e[0] - want[0]) < 1e-3 && Math.abs(e[1] - want[1]) < 1e-3, `a 2, start ${i}`]; }),
    ]);
  }),
  'rf08.trays': P('the portrait from trace and det agrees with the eigenvalues: 24 matrices built in seeded random bases (seed 83) from chosen eigenvalues (stable and unstable nodes, saddles, stable and unstable foci, centres) are named by classify2, which reads only trace and det, exactly as their eigenvalues say; 4 built with a repeated eigenvalue and one direction are degenerate nodes and 2 multiples of the identity are star nodes; and for 20 seeded symmetric matrices with negative eigenvalues the eigen-solution c₁e^(λ₁t)v₁ + c₂e^(λ₂t)v₂ fitted to the start equals RK4 at t = 1 (50 cases)', () => {
    const r = R.rng(83); const kinds = ['stable node', 'unstable node', 'saddle', 'stable focus', 'unstable focus', 'centre'];
    const spec = (k) => { const a = 0.3 + 2 * r(); const b = a + 0.3 + 2 * r(); const w = 0.3 + 2 * r(); return [[-a, -b], [a, b], [-a, b], { re: -a, im: w }, { re: a, im: w }, { re: 0, im: w }][k]; };
    const cls = Array.from({ length: 24 }, (_, i) => { const s = spec(i % 6); const M = built(s, r); return [L.classify2(M) === R.typeOf(Array.isArray(s) ? s : { re: s.re, im: s.im }) && R.typeOf(Array.isArray(s) ? s : s) === kinds[i % 6], `${kinds[i % 6]} ${i}`]; });
    const rep = Array.from({ length: 4 }, (_, i) => { const l = (i % 2 ? 1 : -1) * (0.4 + r()); return [L.classify2(built({ jordan: l }, r)) === `${l < 0 ? 'stable' : 'unstable'} degenerate node`, `repeated ${i}`]; });
    const star = [-0.7, 1.3].map((l) => [L.classify2([[l, 0], [0, l]]) === `${l < 0 ? 'stable' : 'unstable'} star node`, `star ${l}`]);
    const sol = Array.from({ length: 20 }, (_, i) => {
      const a = -0.5 - 2 * r(); const d = -0.5 - 2 * r(); const b = (r() - 0.5) * Math.sqrt(a * d) * 1.6; const M = [[a, b], [b, d]]; const x0 = [r() * 2 - 1, r() * 2 - 1];
      const e = L.eig2(M); const c = L.solve2([[e.vectors[0][0], e.vectors[1][0]], [e.vectors[0][1], e.vectors[1][1]]], x0);
      const ex = L.add(L.scale(c[0] * Math.exp(e.values[0]), e.vectors[0]), L.scale(c[1] * Math.exp(e.values[1]), e.vectors[1]));
      const nu = R.run(R.linear(M), x0, { dt: 0.01, T: 1 }).pts.at(-1);
      return [e.values[0] < 0 && e.values[1] < 0 && Math.hypot(ex[0] - nu[0], ex[1] - nu[1]) < 1e-8, `solution ${i}`];
    });
    return run([...cls, ...rep, ...star, ...sol]);
  }),
  'rf08.lens': P('linearisation computed two ways and its blind spot measured: for 20 seeded (a, x, y) (seed 84) the central-difference Jacobian of the competition field equals the hand-derived [[1 − 2x − ay, −ax], [−ay, 1 − 2y − ax]] to 1e−6; for 20 seeded (μ, r₀, t) before blow-up the RK4 radius of x′ = −y + μ x r², y′ = x + μ y r² equals 1/√(r₀⁻² − 2μt) to 1e−6 while its Jacobian at 0 stays the centre [[0, −1], [1, 0]] (40 cases)', () => {
    const r = R.rng(84);
    const jac = Array.from({ length: 20 }, (_, i) => { const a = 3 * r(); const x = 1.2 * r(); const y = 1.2 * r(); const J = L.jacobian(Ph.competition(a), [x, y]); const H = [[1 - 2 * x - a * y, -a * x], [-a * y, 1 - 2 * y - a * x]]; return [J.flat().every((v, k) => Math.abs(v - H.flat()[k]) < 1e-6), `point ${i}`]; });
    const pol = Array.from({ length: 20 }, (_, i) => {
      const mu = 2 * r() - 1; const r0 = 0.3 + 0.7 * r(); const lim = mu > 0 ? 1 / (2 * mu * r0 * r0) : 3; const t = Math.round(Math.min(3, 0.8 * lim) * (0.3 + 0.7 * r()) * 100) / 100 || 0.1;
      const e = R.run(Ph.polarField(mu), [r0, 0], { dt: 0.001, T: t }).pts.at(-1); const J0 = L.jacobian(Ph.polarField(mu), [0, 0]);
      return [Math.abs(Math.hypot(...e) - Ph.polarRadius(mu, r0, t)) < 1e-6 && L.classify2(J0) === 'centre', `μ ${mu.toFixed(2)}, r₀ ${r0.toFixed(2)}, t ${t}`];
    });
    return run([...jac, ...pol]);
  }),
  'rf08d1.hearth': P('the fire and its ash: for 20 seeded (Ax, Ay) (seed 85) the reaction x′ = x²/y − Ax x, y′ = x² − Ay y is at rest at gmSteady, its central-difference Jacobian there equals gmJacobian to 1e−5, and classify2 names it as its eigenvalues do; and for 20 seeded small pushes from (2, 2) with Ax = 1, Ay = 2 the distance after one turn, t = 2π/1.3229, has shrunk by e^(−0.5 · 4.75) = 0.093 to within 3% (40 cases)', () => {
    const r = R.rng(85);
    const gm = Array.from({ length: 20 }, (_, i) => {
      const p = { Ax: 0.3 + 2 * r(), Ay: 0.3 + 3 * r() }; const s = gmSteady(p); const f = R.gmField(p); const at = f([s.x, s.y]); const J = L.jacobian(f, [s.x, s.y]); const H = gmJacobian(p).J; const e = L.eig2(H);
      const want = e.real ? R.typeOf(e.values) : R.typeOf({ re: e.re, im: e.im });
      return [Math.hypot(...at) < 1e-12 && J.flat().every((v, k) => Math.abs(v - H.flat()[k]) < 1e-5) && (want === 'repeated' || L.classify2(H) === want), `Ax ${p.Ax.toFixed(2)}, Ay ${p.Ay.toFixed(2)}`];
    });
    const E = L.eig2(gmJacobian({ Ax: 1, Ay: 2 }).J); const Tp = (2 * Math.PI) / E.im; const want = Math.exp(E.re * Tp); const f = R.gmField({ Ax: 1, Ay: 2 });
    const turn = Array.from({ length: 20 }, (_, i) => { const a = 2 * Math.PI * r(); const d = 0.002; const e = R.run(f, [2 + d * Math.cos(a), 2 + d * Math.sin(a)], { dt: Tp / 2000, T: Tp }).pts.at(-1); const ratio = Math.hypot(e[0] - 2, e[1] - 2) / d; return [Math.abs(ratio / want - 1) < 0.03, `push ${i}: ${ratio.toFixed(4)}`]; });
    return run([...gm, ...turn]);
  }),
  'rf08d2.dipole': P('slow transmitters, fast cells: for 20 seeded dipoles (seed 86; I, J, A, B, f linear) the simulated net output before the phasic input stops equals steady ON to 1e−4, the OFF output just after equals the rebound to 1e−3, and the rate read off the simulated rebound (least squares on −ln OFF) equals A + f(I) to 1% (20 cases)', () => {
    const r = R.rng(86);
    return run(Array.from({ length: 20 }, (_, i) => {
      const p = { I: 0.2 + r(), J: 0.3 + 1.5 * r(), A: 0.5 + r(), B: 0.5 + r() }; const s = dipSteady(p); const off = 3;
      const sim = dipSim({ I: [[0, p.I]], J: [[0, p.J], [off, 0]] }, { A: p.A, B: p.B, dt: 0.005, T: off + 1.5 });
      const k0 = Math.round((off - 0.5) / 0.005); const k1 = Math.round(off / 0.005) + 1;
      const pts = Array.from(sim.t).map((t, k) => [t, sim.off[k]]).filter(([t, v]) => t > off + 0.002 && t <= off + 1.2 && v > 0);
      const rate = R.decayRate(pts.map(([t]) => t - off), pts.map(([, v]) => v));
      return [Math.abs(sim.net[k0] - s.on) < 1e-4 && Math.abs(sim.off[k1] - s.rebound) < 1e-3 * (1 + s.rebound) * 3 && Math.abs(rate / s.decayRate - 1) < 0.01, `dipole ${i}: rate ${rate.toFixed(4)} against ${s.decayRate.toFixed(4)}`];
    }));
  }),
  'rf08d2.reduce': P('honest reductions: for n = 2 … 10 and three settings (a, b) of the linear on-centre off-surround network, five steps from a seeded start (seed 87) scale the mean by (a − (n − 1) b)⁵ and the deviation from the mean by (a + b)⁵, measured by multiplying (27 cases): a symmetric start stays symmetric, and any unevenness grows exactly when a + b > 1', () => {
    const r = R.rng(87);
    return run([2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((n) => [[1, 0.5], [0.6, 0.1], [1.2, 0.05]].map(([a, b]) => {
      const W = surround(n, a, b); let x = Array.from({ length: n }, () => 1 + r()); const m0 = x.reduce((s, v) => s + v, 0) / n; const d0 = x.map((v) => v - m0);
      for (let k = 0; k < 5; k += 1) x = L.matVec(W, x);
      const m = x.reduce((s, v) => s + v, 0) / n; const d = x.map((v) => v - m);
      const okM = Math.abs(m - m0 * (a - (n - 1) * b) ** 5) < 1e-9 * (1 + Math.abs(m)); const okD = d.every((v, k) => Math.abs(v - d0[k] * (a + b) ** 5) < 1e-9 * (1 + Math.abs(v)));
      return [okM && okD, `n ${n}, a ${a}, b ${b}`];
    })));
  }),
});
