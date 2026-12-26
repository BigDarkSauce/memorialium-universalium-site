/**
 * Film c13 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb/heading.js functions the film draws with over twenty or more cases, each of which could fail.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as H from '../../../../core/cmrb/heading.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const DEG = Math.PI / 180;

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Motion energies of a cell tuned to `pref` reading a field of leaf directions: centre = leaf 5, surround = the mean of the rest. */
function energies(field, pref) {
  const sur = field.filter((_, i) => i !== 5); const m = (p) => sur.reduce((a, d) => a + H.mtTuning(d, p), 0) / sur.length;
  return { Cpref: H.mtTuning(field[5], pref), Canti: H.mtTuning(field[5], pref + 180), Spref: m(pref), Santi: m(pref + 180) };
}
/** The zero of f on [a, b] by bisection (f changes sign there). */
function root(f, a, b) { let fa = f(a); for (let k = 0; k < 200; k += 1) { const m = 0.5 * (a + b); const fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return 0.5 * (a + b); }
/** Where the yaw flow (with an efference copy adding back g·ω, sign s) vanishes, found by bisection. */
const zeroOfFlow = ({ x0, omega, Z, Tz, g = 0, s = 1 }) => root((x) => H.yawFlow(x, { x0, Tz, Z, omega }) + s * g * omega, -50, 50);
/** Cortical velocity by central differences of the log-polar map (ln r, arg z, unwrapped) along a retinal path z(t). */
function corticalFD(path) {
  const h = 1e-6; const a = H.logPolar(...path(-h)); const b = H.logPolar(...path(h));
  let dth = b.theta - a.theta; if (dth > Math.PI) dth -= 2 * Math.PI; if (dth < -Math.PI) dth += 2 * Math.PI;
  return [(b.rho - a.rho) / (2 * h), dth / (2 * h)];
}
/** z0 + (z - z0) e^{(k + iΩ) t}: the exact retinal path of a spiral about z0. */
const spiralPath = (z, z0, k, Om) => (t) => { const e = Math.exp(k * t); const c = Math.cos(Om * t); const s = Math.sin(Om * t); const dx = z[0] - z0[0]; const dy = z[1] - z0[1]; return [z0[0] + e * (c * dx - s * dy), z0[1] + e * (s * dx + c * dy)]; };
export const PROOFS = Object.freeze({
  'c13.two-instruments': P('The skimmer adds and the sieve subtracts, so they answer the same river oppositely: for five drift directions and twelve leaves, with motion energies read by MT tuning from the field itself (centre = one leaf, surround = the rest), a uniform field gives the double-opponent sieve R = 0 and the skimmer, tuned to the drift, its maximum 12 (one per leaf); a leaf moving 30° or more off the drift lifts the sieve tuned to that leaf\'s direction (R > 0) while the skimmer falls below its maximum by less than one leaf\'s worth. Negative control: the additive navigation cell, used as the sieve, answers the uniform field, which the zero check rejects.',
    () => control(every(grid([0, 45, 90, 180, 270], [30, 60, 90, 180]), ([drift, off]) => {
      const field = Array(12).fill(drift); const Hmax = field.reduce((a, d) => a + H.mtTuning(d, drift), 0);
      if (!near(Hmax, 12, 1e-12)) return 'uniform drift is not the skimmer\'s maximum';
      if (H.tracking(energies(field, drift)).R !== 0) return 'the sieve fired on uniform drift';
      const odd = field.map((d, i) => (i === 5 ? drift + off : d)); const Hodd = odd.reduce((a, d) => a + H.mtTuning(d, drift), 0);
      if (!(H.tracking(energies(odd, drift + off)).R > 0)) return 'the sieve missed the odd leaf';
      return Hodd < Hmax && Hmax - Hodd < 1 ? true : `the skimmer moved ${Hmax - Hodd}`;
    }), () => H.tracking(energies(Array(12).fill(45), 45)).navigation !== 0, 'the additive cell as a sieve'),
  ),
  'c13.snow': P('Every flake bursts from one point: the pinhole flow u = (x Tz − Tx)/Z equals the time derivative of the exact projection X/Z (checked by a finite difference), vanishes at x0 = Tx/Tz for every depth, and points straight away from x0 with length (Tz/Z)|x − x0|.',
    () => every(grid([-0.3, 0.05, 0.4], [-0.2, 0.25], [1.5, 6, 30], [[0, 0, 2], [0.2, -0.1, 2], [-0.5, 0.3, 1]]), ([x, y, Z, T]) => {
      const f = H.flow(x, y, Z, T); const X = x * Z; const Y = y * Z; const dt = 1e-6;
      const xn = (X - T[0] * dt) / (Z - T[2] * dt); const yn = (Y - T[1] * dt) / (Z - T[2] * dt);
      if (!near(f.u, (xn - x) / dt, 1e-4) || !near(f.v, (yn - y) / dt, 1e-4)) return 'not the derivative of the projection';
      const { x0, y0 } = H.focusOfExpansion(T); const z = H.flow(x0, y0, Z, T);
      if (!near(z.u, 0, 1e-12) || !near(z.v, 0, 1e-12)) return 'flow at the focus';
      if (!near(f.u, (T[2] / Z) * (x - x0), 1e-12) || !near(f.v, (T[2] / Z) * (y - y0), 1e-12)) return 'not radial from the focus';
      return true;
    })),
  'c13.head-turn': P('The turning eye moves the zero of flow to x* = x0 + ωZ/Tz: a bisection on yawFlow finds its zero at falseFocus\'s x* (to 1e-9) for headings 0 and 0.1, rotations of 0.5° to 2°/s, depths 2 to 20 and Tz 1 or 2; the zeros found at depth 2Z are shifted twice as far, doubling ω and Tz together finds the same zero; and adding an efference copy g·ω (g 0 or 0.9) back to the flow moves the found zero to efferenceResidual\'s (1 − g) of the shift, none when g = 1. Negative control: a copy added with the wrong sign leaves (1 + g) of the shift, which the same check rejects.',
    () => control(every(grid([0, 0.1], [0.5, 1, 2].map((w) => w * DEG), [2, 5, 20], [1, 2], [0, 0.9]), ([x0, omega, Z, Tz, g]) => {
      const ff = H.falseFocus({ x0, omega, Z, Tz }); const z1 = zeroOfFlow({ x0, omega, Z, Tz });
      if (!near(z1, ff.x, 1e-9)) return `zero at ${z1}, x* ${ff.x}`;
      if (!near(zeroOfFlow({ x0, omega, Z: 2 * Z, Tz }) - x0, 2 * (z1 - x0), 1e-9)) return 'not proportional to depth';
      if (!near(zeroOfFlow({ x0, omega: 2 * omega, Z, Tz: 2 * Tz }), z1, 1e-9)) return 'the ratio does not govern';
      if (!near(zeroOfFlow({ x0, omega, Z, Tz, g }) - x0, H.efferenceResidual({ g, omega, Z, Tz }).shift, 1e-9)) return 'residual';
      return near(zeroOfFlow({ x0, omega, Z, Tz, g: 1 }), x0, 1e-9) && H.efferenceResidual({ g: 1, omega, Z, Tz }).shift === 0 ? true : 'a perfect copy left a shift';
    }), () => !near(zeroOfFlow({ x0: 0, omega: DEG, Z: 5, Tz: 1, g: 0.9, s: -1 }), H.efferenceResidual({ g: 0.9, omega: DEG, Z: 5, Tz: 1 }).shift, 1e-9), 'a copy of the wrong sign'),
  ),
  'c13.log-polar': P('The wax strip turns a centred spiral into one direction: at four retinal points, for every expansion k and rotation Ω (not both zero), the cortical velocity measured by central differences of the log-polar map along the exact path z e^((k + iΩ)t) is (k, Ω), and toCortex gives the same (to 1e-6); for an expansion about an off-centre point z0 = (0.5, 0) the differenced velocity matches offCentreCorticalFlow (k(1 − z0/z)) and its direction differs between two places. Negative control: the centred reading (k, 0) for that off-centre expansion disagrees with the differenced velocity, which the same comparison rejects.',
    () => control(every(grid([[0.3, 0.1], [-0.8, 0.5], [0.05, -1.2], [2, 2]], [0, 0.5, 1], [0, 0.35, 1]).filter(([, k, Om]) => k || Om), ([z, k, Om]) => {
      const fd = corticalFD(spiralPath(z, [0, 0], k, Om)); const w = H.toCortex(z, [k * z[0] - Om * z[1], k * z[1] + Om * z[0]]);
      if (!near(fd[0], k, 1e-6) || !near(fd[1], Om, 1e-6) || !near(w[0], fd[0], 1e-6) || !near(w[1], fd[1], 1e-6)) return `centred: differenced (${fd}), toCortex (${w})`;
      if (k > 0) {
        const z2 = [z[0], -z[1] - 0.7]; const o1 = H.offCentreCorticalFlow(z, [0.5, 0], k); const o2 = H.offCentreCorticalFlow(z2, [0.5, 0], k);
        const f1 = corticalFD(spiralPath(z, [0.5, 0], k, 0)); const f2 = corticalFD(spiralPath(z2, [0.5, 0], k, 0));
        if (!near(o1.w[0], f1[0], 1e-6) || !near(o1.w[1], f1[1], 1e-6) || !near(o2.w[0], f2[0], 1e-6) || !near(o2.w[1], f2[1], 1e-6)) return 'off-centre flow is not the differenced one';
        if (near(Math.atan2(f1[1], f1[0]), Math.atan2(f2[1], f2[0]), 1e-6)) return 'off-centre directions did not vary';
      }
      return true;
    }), () => { const f = corticalFD(spiralPath([0.3, 0.1], [0.5, 0], 1, 0)); return !(near(f[0], 1, 1e-6) && near(f[1], 0, 1e-6)); }, 'the centred reading off centre'),
  ),
  'c13.vanes': P('Twelve tuned vanes vote better than their best member: for stimuli anywhere on the circle, the response-weighted vector of Gaussian cells every 30° (σ 38° or 61°) lands within 0.05° of the stimulus, while the most active cell can be up to 15° off; and the ground-plane toy\'s mean direction falls as heading eccentricity grows.',
    () => every(grid([-170, -97, -40, 7, 22, 59, 101, 150], [30, 38, 61], [12]), ([stim, sigma, n]) => {
      const r = H.populationReadout(stim, { n, sigma }); const err = Math.abs(((r.vectorDeg - stim + 540) % 360) - 180);
      if (err > 0.05) return `vote off by ${err}`;
      const topErr = Math.abs(((r.top - stim + 540) % 360) - 180); if (topErr > 15 + 1e-9) return 'the top cell is not the nearest';
      if (stim === 7 && !(H.groundPlaneDirection(0.5, { n: 60 }) < H.groundPlaneDirection(0.25, { n: 60 }))) return 'ground plane not monotone';
      return true;
    })),
  'c13.lantern': P('The lantern catches up but never holds the spark with a tired arm: e(t) = e* + (e0 − e*)e^(−(g + l)t) satisfies de/dt = g(T − e) − l e (finite difference), agrees with the RK4 run, tends to e* = gT/(g + l), and leaves a slip lT/(g + l) that is zero only without the leak.',
    () => every(grid([5, 10, 20], [5, 10], [0, 1], [0, 3]), ([g, T, l, e0]) => {
      const p = { g, T, l, e0 }; const t = 0.13; const h = 1e-6;
      const d = (H.pursuit(t + h, p).e - H.pursuit(t - h, p).e) / (2 * h); const e = H.pursuit(t, p).e;
      if (!near(d, g * (T - e) - l * e, 1e-5)) return 'the solution does not obey the loop';
      const run = H.pursuitRun({ ...p, dt: 0.001, Tend: 0.5 }); if (!near(run.e[run.e.length - 1], H.pursuit(0.5, p).e, 1e-8)) return 'RK4 disagrees';
      const late = H.pursuit(50, p); if (!near(late.e, (g * T) / (g + l), 1e-9)) return 'steady state';
      if ((late.slip > 1e-9) !== (l > 0)) return 'slip and leak disagree';
      return true;
    })),
  'c13.steering': P('The marble rolls to the right summit: equal heading and goal heaps closer than 2σ give one peak at their midpoint; farther apart they split into two equal summits; and an obstacle on the heading\'s side of the midpoint sends the walker past the goal\'s side, one on the goal\'s side sends it back past the heading.',
    () => every(grid([10, 20, 30, 36, 45, 50, 60], [-3, 3], [0, -6]), ([sep, side, h]) => {
      const goal = h + sep; const mid = h + sep / 2; const two = H.steer({ heading: h, goal });
      if (sep < 40) { if (two.peaks.length !== 1 || !near(two.direction, mid, 0.03)) return `one peak at the midpoint for ${sep}`; }
      else if (two.peaks.length !== 2 || !two.tie) return `two equal summits for ${sep}`;
      if (sep <= 30) {
        const o = H.steer({ heading: h, goal, obstacle: mid + side });
        if (side < 0 && !(o.direction > mid + side)) return 'did not swerve to the goal\'s side';
        if (side > 0 && !(o.direction < mid)) return 'did not swerve back past the heading';
      }
      return true;
    })),
});
