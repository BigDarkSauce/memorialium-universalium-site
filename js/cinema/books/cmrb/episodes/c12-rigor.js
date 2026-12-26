/**
 * Film c12 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb functions the film draws with over twenty or more cases, each of which could fail.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as W from '../../../../core/cmrb/gwave.js';
import * as M from '../../../../core/cmrb/motion.js';
import * as C from '../../../../core/cmrb/c12-motion.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const DEG = Math.PI / 180;

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Scalar RK4 of dx/dt = d(x) from x0 for T time units with step dt. */
const settle = (d, x0, T, dt) => {
  let x = x0;
  for (let s = 0; s < Math.round(T / dt); s += 1) { const k1 = d(x); const k2 = d(x + 0.5 * dt * k1); const k3 = d(x + 0.5 * dt * k2); const k4 = d(x + dt * k3); x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
  return x;
};
/** The book's gate dz/dt = A(1 - z) - B S z integrated by RK4 from z = 1 until settled (60 time units). */
const gateRun = (A, B, S) => settle((z) => A * (1 - z) - B * S * z, 1, 60, 0.01);
/** Brute-force summit of x0 g(w) + xL g(w - L) over 2001 grid points on [0, L] (no use of h or bisection). */
const gridSummit = (L, K, x0, xL) => { let bw = 0; let by = -Infinity; for (let i = 0; i <= 2000; i += 1) { const w = (L * i) / 2000; const y = W.Gw(w, x0, xL, L, K); if (y > by) { by = y; bw = w; } } return bw; };
/** The two rivers' checks on gates from `gate(A, B, S)` (the RK4 run by default): '' when every one holds. */
function riverFault(A, B, J, I, gate = gateRun) {
  const d = M.transparencyDipole({ A, B, J, I }); const zOn = gate(A, B, J + I); const zOff = gate(A, B, J);
  if (!((J + I) * zOn - J * zOff > 0)) return 'the driven channel does not win while on';
  const rebound = J * (zOff - zOn); if (!(rebound > 0)) return `no rebound (${rebound})`;
  if (!near(zOn, d.zOn) || !near(zOff, d.zOff) || !near(rebound, d.rebound)) return `gates ${zOn}, ${zOff} against ${d.zOn}, ${d.zOff}`;
  return J * (zOff - gate(A, B, J + 2 * I)) > rebound ? '' : 'a stronger input did not deepen the rebound';
}
export const PROOFS = Object.freeze({
  'c12.two-rivers': P('Opponent channels through habituative gates: the gates dz/dt = A(1 − z) − B S z integrated by RK4 to rest under J + I (driven) and J (opponent) settle at transparencyDipole\'s levels (to 1e-9); from those simulated gates the driven channel\'s output exceeds its opponent\'s while I is on (net > 0), at offset with both back on J the rested opponent wins (rebound J(z_off − z_on) > 0), and doubling I deepens that rebound. Negative control: ungated channels (z = 1 whatever the input) give no rebound, which the same check rejects.',
    () => control(every(grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2], [0.5, 2]), ([A, B, J, I]) => riverFault(A, B, J, I) || true),
      () => riverFault(1, 1, 1, 1, () => 1) !== '', 'ungated channels'),
  ),
  'c12.barber-pole': P('Through the keyhole every pull on the constraint line looks the same: adding any slide along the contour leaves (v · n) n unchanged, two different normals recover v exactly, and the barberpole follows whichever pair of sides carries more terminators.',
    () => every(grid([[1, 0], [0, 1], [0.5, 0.5], [2, -1], [-0.3, 0.8]], [15, 45, 70, 120], [-1, 0.7]), ([v, a, slide]) => {
      const t = [-Math.sin(a * DEG), Math.cos(a * DEG)];
      const n0 = M.normalComponent(v, a); const n1 = M.normalComponent([v[0] + slide * t[0], v[1] + slide * t[1]], a);
      if (!near(n0.vec[0], n1.vec[0]) || !near(n0.vec[1], n1.vec[1])) return 'a slide along the contour changed the reading';
      const s1 = v[0] * Math.cos(a * DEG) + v[1] * Math.sin(a * DEG); const b = a + 50;
      const s2 = v[0] * Math.cos(b * DEG) + v[1] * Math.sin(b * DEG);
      const r = M.intersectionOfConstraints([{ normalDeg: a, speed: s1 }, { normalDeg: b, speed: s2 }]);
      if (!near(r[0], v[0], 1e-9) || !near(r[1], v[1], 1e-9)) return 'two normals did not recover v';
      const p = M.barberpole({ width: 1, height: 1 + Math.abs(slide) * 3, phiDeg: a % 90 || 45 });
      if ((p.dirDeg === 270) !== (p.vertical > p.horizontal)) return 'the pole did not follow the majority';
      return true;
    })),
  'c12.regimes': P('The bead between the embers crosses the midpoint at the same moment for every separation and width: with the toy weights (x0 = e^(−t/τ), xL = 1 − e^(−t/τ)), a brute-force search over 2001 positions finds the G-wave\'s summit at L/2 (within one grid step) at t = τ ln 2 for all L < 2K, still on the first flash\'s side at 0.7 τ ln 2 and past the middle at 1.3 τ ln 2; and for flash cells with A = 10K, flash T = τ/2 and the ISI, the RK4 crossing of the two cells agrees with Theorem 2\'s half-time (to 2e-5 s). Negative control: weights read at t = τ instead of τ ln 2 put the summit off the middle, which the same check rejects.',
    () => control(every(grid([0.5, 1, 1.5, 1.9], [1, 1.2, 2], [0.05, 0.1], [0.04, 0.1]), ([L, K, tau, ISI]) => {
      if (!(L < 2 * K)) return 'a case past 2K';
      const at = (t) => { const { x0, xL } = W.toyWeights(t, tau); return gridSummit(L, K, x0, xL); };
      if (Math.abs(at(tau * Math.LN2) - L / 2) > L / 2000 + 1e-12) return `the summit is at ${at(tau * Math.LN2)}, not L/2`;
      if (!(at(0.7 * tau * Math.LN2) < L / 2 - L / 2000) || !(at(1.3 * tau * Math.LN2) > L / 2 + L / 2000)) return 'the summit did not cross at τ ln 2';
      const A = 10 * K; const T = tau / 2; const r = W.integrateFlashes({ A, J: 1, T, ISI, dt: 0.0005, tEnd: 0.4 });
      return near(r.crossing, W.halfTime({ T, ISI, A }), 2e-5) ? true : `crossing ${r.crossing} against ${W.halfTime({ T, ISI, A })}`;
    }), () => { const { x0, xL } = W.toyWeights(0.1, 0.1); return Math.abs(gridSummit(1, 1, x0, xL) - 0.5) > 1 / 2000; }, 'weights read at t = τ'),
  ),
  'c12.formotion': P('Frames that share no elements still share a boundary: a square shifted by d is matched by its completed boundary, and the summit carrying it glides continuously (no jump between consecutive weights) exactly when d < 2K; past 2K the summit leaps.',
    () => every(grid([0.6, 1, 1.5, 1.9, 2.1, 2.5, 3], [0.8, 1, 1.2]), ([d, K]) => {
      const ratios = Array.from({ length: 81 }, (_, i) => Math.exp(-8 + i * 0.2));
      const ws = W.track(d, K, ratios); let maxStep = 0;
      for (let i = 1; i < ws.length; i += 1) { if (ws[i] < ws[i - 1] - 1e-9) return 'the summit went backwards'; maxStep = Math.max(maxStep, ws[i] - ws[i - 1]); }
      const glides = maxStep < 0.45 * d; const travels = W.travels(d, K);
      if (travels && !glides) return `d ${d} < 2K but the summit jumped ${maxStep}`;
      if (!travels && d > 2 * K + 0.05 && glides) return `d ${d} > 2K but no leap`;
      return true;
    })),
  'c12.plaid': P('The bead rides the intersection of constraints: for gratings with normals at ±θ and normal speeds s₁, s₂ the recovered velocity satisfies both constraints, is at least as fast as either component, and for equal speeds is horizontal at s / cos θ; a tilted line\'s brief-view speed (1 + cos θ)/2 lies between its interior cos θ and 1.',
    () => every(grid([15, 30, 45, 60, 75], [0.5, 1], [0.5, 1, 1.5]), ([th, s1, s2]) => {
      const v = M.intersectionOfConstraints([{ normalDeg: th, speed: s1 }, { normalDeg: -th, speed: s2 }]);
      const c1 = v[0] * Math.cos(th * DEG) + v[1] * Math.sin(th * DEG); const c2 = v[0] * Math.cos(-th * DEG) + v[1] * Math.sin(-th * DEG);
      if (!near(c1, s1) || !near(c2, s2)) return 'a constraint is broken';
      if (Math.hypot(...v) < Math.max(s1, s2) - 1e-12) return 'slower than a component';
      if (s1 === s2 && (!near(v[1], 0) || !near(v[0], s1 / Math.cos(th * DEG)))) return 'equal speeds are not horizontal at s / cos θ';
      const p = M.tiltedLineSpeed(th);
      if (!(p > Math.cos(th * DEG) && p < 1)) return 'tilted speed outside (cos θ, 1)';
      return true;
    })),
  'c12.capture': P('The seal spreads the true direction inward and never repaints: on every line of our loop the captured count grows by two a cycle (one from each end) until all positions agree on the true direction, the mean speed reading never falls and ends at 1, and modulation of nothing is nothing.',
    () => every(grid([8, 12, 16, 20, 24], [30, 45, 60], [1.5, 2]), ([n, th, gain]) => {
      const r = M.capture({ n, thetaDeg: th, gain });
      if (r.captured.at(-1) !== n) return 'not fully captured';
      for (let i = 1; i < r.captured.length; i += 1) if (r.captured[i] - r.captured[i - 1] !== 2 && r.captured[i] !== n) return `cycle ${i} captured ${r.captured[i] - r.captured[i - 1]}`;
      for (let i = 1; i < r.speed.length; i += 1) if (r.speed[i] < r.speed[i - 1] - 1e-12) return 'the speed reading fell';
      if (!near(r.speed.at(-1), 1)) return 'final speed not 1';
      if (r.final.some((d) => d !== 0)) return 'a position kept a false direction';
      if (M.modulate(gain, 0) !== 0) return 'feedback created activity';
      return true;
    })),
  'c12.tuning-forks': P('The bowl hums only when both forks agree: primeMatch\'s a = b(1 + g t)/(1 + k c) is the rest of our cell dx/dt = −(1 + k c)x + b(1 + g t) (a modulatory top-down gain and a divisive off-surround), integrated by RK4 from rest (to 1e-9); on the simulated cell, priming alone (b = 0) gives zero for every strength, matching priming raises the bottom-up activity, conflicting priming lowers it, and bottom-up alone passes unchanged. Negative control: an additive prime (dx/dt = −x + b + g t) fires with no bottom-up input, which the zero check rejects.',
    () => control(every(grid([0, 0.3, 1, 2], [0, 0.5, 1], [0, 0.5, 1], [0.5, 1]), ([b, t, c, g]) => {
      const a = C.primeMatch({ b, t, c, g }); const x = settle((v) => -(1 + c) * v + b * (1 + g * t), 0, 40, 0.01);
      if (!near(a, x)) return `formula ${a} against the cell ${x}`;
      if (b === 0 && x !== 0) return 'priming alone fired the cell';
      if (b > 0 && t === 0 && c === 0 && !near(x, b)) return 'bottom-up alone changed';
      if (b > 0 && t > 0 && c === 0 && !(x > b)) return 'a match did not amplify';
      if (b > 0 && c > 0 && t === 0 && !(x < b)) return 'a conflict did not weaken';
      return true;
    }), () => settle((v) => -v + 0 + 0.5 * 1, 0, 40, 0.01) !== 0, 'an additive prime'),
  ),
});
