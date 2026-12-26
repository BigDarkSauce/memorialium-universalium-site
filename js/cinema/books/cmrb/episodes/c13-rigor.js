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

export const PROOFS = Object.freeze({
  'c13.two-instruments': P('The skimmer adds and the sieve subtracts, so they answer the same river oppositely: for every common drift direction, a uniform field gives the sieve R = 0 and the skimmer, tuned to that drift, its maximum (one per patch); a leaf moving off the drift by 30° or more lifts the sieve (R > 0) while the skimmer falls below its maximum by less than one patch\'s worth.',
    () => every(grid([0, 45, 90, 180, 270], [30, 60, 90, 180]), ([drift, off]) => {
      const field = Array(12).fill(drift); const Hmax = field.reduce((a, d) => a + H.mtTuning(d, drift), 0);
      if (!near(Hmax, 12, 1e-12)) return 'uniform drift is not the skimmer\'s maximum';
      if (H.tracking({ Cpref: 1, Canti: 0, Spref: 1, Santi: 0 }).R !== 0) return 'the sieve fired on uniform drift';
      const odd = field.map((d, i) => (i === 5 ? drift + off : d)); const Hodd = odd.reduce((a, d) => a + H.mtTuning(d, drift), 0);
      const anti = off === 180 ? 1 : 0; const R = H.tracking({ Cpref: 1, Canti: 0, Spref: 0, Santi: anti }).R;
      if (!(R > 0)) return 'the sieve missed the odd leaf';
      if (!(Hodd < Hmax && Hmax - Hodd < 1)) return `the skimmer moved ${Hmax - Hodd}`;
      return true;
    })),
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
  'c13.head-turn': P('The turning eye moves the zero of flow to x* = x0 + ωZ/Tz: there yawFlow vanishes, the shift grows in proportion to depth, doubling ω and Tz together leaves it unchanged, and a copy of gain g leaves exactly (1 − g) of the shift (none when g = 1).',
    () => every(grid([0, 0.1], [0.5, 1, 2].map((w) => w * DEG), [2, 5, 20], [1, 2], [0, 0.9]), ([x0, omega, Z, Tz, g]) => {
      const ff = H.falseFocus({ x0, omega, Z, Tz });
      if (!near(H.yawFlow(ff.x, { x0, Tz, Z, omega }), 0, 1e-12)) return 'flow at x* is not zero';
      if (!near(H.falseFocus({ x0, omega, Z: 2 * Z, Tz }).shift, 2 * ff.shift, 1e-12)) return 'not proportional to depth';
      if (!near(H.falseFocus({ x0, omega: 2 * omega, Z, Tz: 2 * Tz }).shift, ff.shift, 1e-12)) return 'the ratio does not govern';
      if (!near(H.efferenceResidual({ g, omega, Z, Tz }).shift, (1 - g) * ff.shift, 1e-12)) return 'residual';
      if (H.efferenceResidual({ g: 1, omega, Z, Tz }).shift !== 0) return 'a perfect copy left a shift';
      return true;
    })),
  'c13.log-polar': P('The wax strip turns a centred spiral into one direction: at every retinal point, the cortical velocity of dz/dt = (k + iΩ)z is exactly (k, Ω); an expansion about an off-centre point z0 instead gives k(1 − z0/z), whose direction changes from place to place.',
    () => every(grid([[0.3, 0.1], [-0.8, 0.5], [0.05, -1.2], [2, 2]], [0, 0.5, 1], [0, 0.35, 1]), ([z, k, Om]) => {
      const w = H.toCortex(z, [k * z[0] - Om * z[1], k * z[1] + Om * z[0]]);
      if (!near(w[0], k, 1e-12) || !near(w[1], Om, 1e-12)) return `centred flow gave (${w})`;
      if (k > 0) {
        const a = H.offCentreCorticalFlow(z, [0.5, 0], k).dirDeg; const b = H.offCentreCorticalFlow([z[0], -z[1] - 0.7], [0.5, 0], k).dirDeg;
        if (near(a, b, 1e-6)) return 'off-centre directions did not vary';
      }
      return true;
    })),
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
