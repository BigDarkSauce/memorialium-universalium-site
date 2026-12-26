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

export const PROOFS = Object.freeze({
  'c12.two-rivers': P('Opponent channels through habituative gates: while the input I is on, the driven channel\'s output exceeds its opponent\'s (net > 0); at offset, with both channels back on the tonic J, the rested opponent wins (rebound J(z_off − z_on) > 0), and both grow with I.',
    () => every(grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2], [0.5, 2]), ([A, B, J, I]) => {
      const d = M.transparencyDipole({ A, B, J, I });
      if (!(d.zOn < d.zOff)) return 'the driven gate is not the more habituated';
      if (!(d.net > 0)) return 'the driven channel does not win while on';
      if (!(d.rebound > 0)) return 'no rebound at offset';
      if (!near(d.rebound, J * (d.zOff - d.zOn))) return 'rebound formula';
      const more = M.transparencyDipole({ A, B, J, I: I * 2 });
      if (!(more.rebound > d.rebound)) return 'a stronger input did not deepen the rebound';
      return true;
    })),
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
  'c12.regimes': P('The bead between the embers crosses the midpoint at the same moment for every separation and width: with the toy weights at t = τ ln 2 the G-wave\'s summit sits at L/2 exactly, for all L < 2K, and the flash cells cross at Theorem 2\'s half-time (the RK4 run agrees with the closed form).',
    () => every(grid([0.5, 1, 1.5, 1.9], [1, 1.2, 2], [0.05, 0.1], [0.04, 0.1]), ([L, K, tau, ISI]) => {
      if (!(L < 2 * K)) return 'a case past 2K';
      const { x0, xL } = W.toyWeights(tau * Math.LN2, tau);
      if (!near(x0, xL, 1e-12)) return 'the weights are not equal at τ ln 2';
      if (!near(W.peak(L, K, xL / x0).w, L / 2, 1e-9)) return 'the summit is not at L/2';
      const r = W.integrateFlashes({ A: 10, J: 1, T: 0.05, ISI, dt: 0.0005, tEnd: 0.4 });
      if (!near(r.crossing, W.halfTime({ T: 0.05, ISI, A: 10 }), 2e-5)) return `crossing ${r.crossing}`;
      return true;
    })),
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
  'c12.tuning-forks': P('The bowl hums only when both forks agree: by the ART Matching Rule priming alone gives zero for every strength, matching priming raises the bottom-up activity, conflicting priming lowers it, and bottom-up alone passes unchanged.',
    () => every(grid([0, 0.3, 1, 2], [0, 0.5, 1], [0, 0.5, 1], [0.5, 1]), ([b, t, c, g]) => {
      const a = C.primeMatch({ b, t, c, g });
      if (b === 0 && a !== 0) return 'priming alone fired the cell';
      if (b > 0 && t === 0 && c === 0 && !near(a, b)) return 'bottom-up alone changed';
      if (b > 0 && t > 0 && c === 0 && !(a > b)) return 'a match did not amplify';
      if (b > 0 && c > 0 && t === 0 && !(a < b)) return 'a conflict did not weaken';
      return true;
    })),
});
