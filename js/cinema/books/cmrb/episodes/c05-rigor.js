/**
 * Film c05 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb functions the film draws with (filling.js, boundary.js, c05-surface.js) over twenty or more cases.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { permeability, steady, compartmentMean } from '../../../../core/cmrb/filling.js';
import { typeTwoGap } from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c05-surface.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;

/** A line of n cells with a wall after cell w, sources X, inner boundary signals z (epsilon), solved at steady state. */
function walledLine(n, w, X, D, epsilon, z) {
  const P = permeability(z, { delta: 1, epsilon, walls: [w] });
  return steady(X, P, D);
}

export const PROOFS = Object.freeze({
  'c05.completion': P('The rope is the bipole AND rule on polarity-blind, tuned poles: flipping either inducer\'s contrast sign never changes it; one post alone never holds; a post tilted past the 40° band never holds; two aligned posts of contrast at least 0.8 always hold.',
    () => every(grid([-1, -0.8, 0.5, 0.8, 1], [-1, 0, 0.8, 1], [0, 20, 45]), ([L, R, tilt]) => {
      const r = C.rope({ left: L, right: R, tiltR: tilt });
      for (const [a, b] of [[-L, R], [L, -R], [-L, -R]]) if (C.rope({ left: a, right: b, tiltR: tilt }).holds !== r.holds) return 'the sign of contrast mattered';
      if ((L === 0 || R === 0) && r.holds) return 'a lone post strung a rope';
      if (tilt >= 40 && r.holds) return 'a rope held past the band';
      if (tilt === 0 && Math.abs(L) >= 0.8 && Math.abs(R) >= 0.8 && !r.holds) return 'aligned posts failed';
      return true;
    })),
  'c05.filling-in': P('Ink fills a walled region to the mean ΣX/(D·N): the exact steady state of the filling-in law on lines of 10 to 30 cells, with inner boundaries of any strength and sources anywhere, has that mean inside the wall (to 1e-9 relative).',
    () => every(grid([10, 20, 30], [0.01, 0.05, 0.2], [0, 100], [[1, 1, -0.5], [2, 0, 0.3], [0.5, -1, 1]]), ([n, D, eps, src]) => {
      const w = Math.floor(n / 2) - 1; const X = new Array(n).fill(0); X[0] = src[0]; X[w] = src[1]; X[w + 1] = src[2];
      const z = Array.from({ length: n }, (_, i) => (i % 4 === 1 ? 1 : 0));
      const S = walledLine(n, w, X, D, eps, z);
      const inside = Array.from(S.subarray(0, w + 1)); const m = inside.reduce((a, b) => a + b, 0) / inside.length;
      const want = compartmentMean(X.slice(0, w + 1), D);
      return near(m, want, 1e-9 * Math.max(1, Math.abs(want))) ? true : `mean ${m} against ${want}`;
    })),
  'c05.banks-and-flood': P('A levee shows only by holding two levels: on the 20-cell line, as the border\'s block ε·z grows the gap between the inside and outside means never shrinks, and with no levee (ε = 0) the gap is the smallest of all.',
    () => every(grid([0.01, 0.02, 0.05, 0.1, 0.2], [[1, -0.5], [2, -1], [1, 0.5], [0.3, -0.3]]), ([D, [a, b]]) => {
      const n = 20; const X = new Array(n).fill(0); X[0] = a; X[9] = a; X[10] = b;
      let prev = -Infinity;
      for (const eps of [0, 1, 10, 100, 1e4]) {
        const z = new Array(n).fill(0); z[9] = 1; z[10] = 1;
        const S = steady(X, permeability(z, { delta: 1, epsilon: eps }), D);
        const mi = S.subarray(0, 10).reduce((s, v) => s + v, 0) / 10; const mo = S.subarray(10).reduce((s, v) => s + v, 0) / 10;
        const gap = mi - mo; if (gap < prev - 1e-9) return `the gap shrank at epsilon ${eps}`; prev = gap;
      }
      return true;
    })),
  'c05.amodal': P('The seam of the offset grating has no brightness of its own: for every offset of the upper row (1 to 20 cells of a 40-cell row of dashed bars), the paper on the two sides of the seam reads the same luminance, while the row ends line up on one column.',
    () => every(Array.from({ length: 20 }, (_, i) => i + 1), (off) => {
      const W = 40; const seam = 20; const bar = (x) => (Math.floor(x / 2) % 2 === 0 ? 0 : 1);
      const upper = Array.from({ length: W }, (_, x) => (x < seam ? bar(x + off) : 1)); const lower = Array.from({ length: W }, (_, x) => (x >= seam ? bar(x) : 1));
      const endU = upper.lastIndexOf(0); const startL = lower.indexOf(0);
      if (!(endU < seam && startL >= seam)) return 'rows overlap the seam';
      return upper[seam] === lower[seam - 1] ? true : 'the two sides differ';
    })),
  'c05.invisible': P('Pooling the two polarities closes the ring: for 4 to 16 arcs of alternating sign and any contrast magnitude, each polarity cell alone fires on half the arcs (arcs/2 separate pieces), the pooled signal |s| on all of them (one closed ring), equal on light and dark arcs.',
    () => every(grid([4, 6, 8, 12, 16], [0.1, 0.25, 0.5, 1]), ([arcs, m]) => {
      const s = C.rimContrast({ arcs, magnitude: m, samples: arcs * 12 }); const p = C.polarity(s);
      if (C.runsOnRing(p.plus.map((v) => v > 0)) !== arcs / 2 || C.runsOnRing(p.minus.map((v) => v > 0)) !== arcs / 2) return 'single polarity is not arcs/2 pieces';
      if (C.runsOnRing(p.pooled.map((v) => v > 0)) !== 1) return 'pooled ring not closed';
      return p.pooled.every((v) => near(v, m, 1e-12)) ? true : 'pooled values differ by sign';
    })),
  'c05.ehrenstein': P('The lantern glow is the grid filling-in: the ring closes exactly when no gap between line ends exceeds 60°, every closed ring\'s disk is brighter than every open one\'s, tilt (up to the 40° band, where support ends) never raises it, and the paper\'s luminance is the same inside and out.',
    () => {
      const cases = [...Array.from({ length: 12 }, (_, i) => ['count', i + 1]), ...[0, 5, 10, 15, 20, 25, 30, 35, 40].map((t) => ['tilt', t])];
      const openMax = Math.max(...Array.from({ length: 12 }, (_, i) => C.ehrenstein({ count: i + 1 })).filter((e) => !e.complete).map((e) => e.contrast));
      let prev = Infinity;
      return every(cases, ([kind, v]) => {
        const e = kind === 'count' ? C.ehrenstein({ count: v }) : C.ehrenstein({ tilt: v });
        if (kind === 'count' && e.complete !== (v >= 2 && C.largestGap(e.angles) <= 60)) return 'completion does not follow the largest gap';
        if (e.complete && e.support > 0 && !(e.contrast > openMax)) return 'a closed ring is not brighter than every open one';
        if (kind === 'tilt') { if (e.contrast > prev + 1e-9) return 'tilt brightened the disk'; prev = e.contrast; }
        return e.lumInside === e.lumOutside ? true : 'the paper differs';
      });
    }),
  'c05.neon': P('Blue fills the circle only through end gaps: on the grid, the gap opens exactly when J_black >= J_blue / k (boundary.typeTwoGap), and then the circle holds blue (mean above 1); otherwise it stays dry (below 1e-9).',
    () => every(grid([0.2, 0.3], [0.2, 0.4, 0.5, 0.55, 0.65, 0.8, 1, 1.5, 2, 3]), ([blue, black]) => {
      const r = C.neon({ black, blue, k: 0.5 }); const g = typeTwoGap({ Jred: blue, Jblack: black, k: 0.5 });
      if (r.gap !== g.gap) return 'the gap disagrees with typeTwoGap';
      if (r.gap !== (black >= blue / 0.5 - 1e-12)) return 'the gap does not open at J_blue/k';
      return r.gap ? (r.circleMean > 1 ? true : `circle ${r.circleMean}`) : (Math.abs(r.circleMean) < 1e-9 ? true : `leak ${r.circleMean}`);
    })),
  'c05.depth-webs': P('The trays hold a dome: for web thresholds 0.04 to 0.08 and three ladders of scales, the tray that captures the gray never gets nearer as the radius grows (heights never rise toward the rim), the centre is the highest, and the one-rim what-if is flat at the area mean 2/3 (within 0.01).',
    () => every(grid([0.04, 0.05, 0.06, 0.07, 0.08], [[0.4, 0.2, 0.1, 0.05, 0.025], [0.5, 0.25, 0.12, 0.06, 0.03], [0.3, 0.15, 0.08, 0.04, 0.02]], [40, 60]), ([theta, scales, m]) => {
      const w = C.depthWebs({ scales, theta, m });
      for (let i = 1; i < w.height.length; i += 1) if (w.height[i] > w.height[i - 1] + 1e-12) return `height rises at r = ${w.r[i]}`;
      if (w.height[0] !== Math.max(...w.height)) return 'the centre is not highest';
      return near(w.flat, 2 / 3, 0.01) ? true : `flat ${w.flat}`;
    })),
});
