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

/**
 * The offset grating on a grid [ours]: B = 5 chalk lines (luminance 0) on each side of a seam on slate (luminance 1, or `right`
 * on the right side), spacing sp rows, the right grating offset by `off` rows. Lines stop one cell short of the outer edges, so
 * each side's slate is one connected compartment once the seam is a wall.
 */
function offsetGrating(sp, off, right) {
  const B = 5; const n = 2 * (3 + B * sp + sp); const seam = n / 2; const y0 = 3;
  const rowsL = Array.from({ length: B }, (_, j) => y0 + j * sp); const rowsR = rowsL.map((y) => y + off);
  const lum = new Float64Array(n * n);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) lum[y * n + x] = x < seam ? 1 : right;
  for (const y of rowsL) for (let x = 1; x < seam; x += 1) lum[y * n + x] = 0;
  for (const y of rowsR) for (let x = seam; x < n - 1; x += 1) lum[y * n + x] = 0;
  const lastDark = (y, from, to, step) => { let e = -1; for (let x = from; x !== to; x += step) if (lum[y * n + x] === 0) e = x; return e; };
  return { n, seam, lum, rowsL, rowsR, endsL: rowsL.map((y) => lastDark(y, 0, seam, 1)), endsR: rowsR.map((y) => lastDark(y, n - 1, seam - 1, -1)) };
}

/** Grid filling-in of an offset grating with the seam as a wall: the mean level of each side's slate, solved (CG) and in closed form. */
function seamLevels({ n, seam, lum }, D) {
  const X = C.featureContours2d(lum, n); const h = new Float64Array(n * n); const v = new Float64Array(n * n);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const k = y * n + x;
    if (x < n - 1) h[k] = lum[k] !== lum[k + 1] || x === seam - 1 ? 0 : 1;
    if (y < n - 1) v[k] = lum[k] !== lum[k + n] ? 0 : 1;
  }
  const S = C.solveGrid({ n, X, h, v, D });
  const side = (left) => { const ks = []; for (let k = 0; k < n * n; k += 1) if (lum[k] !== 0 && ((k % n) < seam) === left) ks.push(k); return ks; };
  const mean = (ks, f) => ks.reduce((s, k) => s + f(k), 0) / ks.length;
  const L = side(true); const R = side(false);
  return { left: mean(L, (k) => S[k]), right: mean(R, (k) => S[k]), closedLeft: mean(L, (k) => X[k]) / D, closedRight: mean(R, (k) => X[k]) / D, residual: C.gridResidual({ n, X, h, v, D }, S) };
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
  'c05.amodal': P('The seam of the offset grating has no brightness of its own: for 28 gratings (spacings 3 to 6, every offset, D 0.02 and 0.05) with the seam completed as a boundary from the aligned row ends, the grid filling-in fills the slate on each side to the same level, which is the closed form ΣX/(D·N) of its compartment; the row ends lie on the two seam columns at disjoint rows (the seam is made of ends, not drawn); and the same check reports a step of more than 5% when one side\'s slate is 0.9 instead of 1 (a modal edge would be caught).',
    () => every(grid([3, 4, 5, 6], [1, 2, 3, 4, 5], [0.02, 0.05]).filter(([sp, off]) => off < sp), ([sp, off, D]) => {
      const g = offsetGrating(sp, off, 1); const a = seamLevels(g, D);
      if (g.endsL.some((x) => x !== g.seam - 1) || g.endsR.some((x) => x !== g.seam)) return 'row ends are not on the seam columns';
      if (g.rowsL.some((y) => g.rowsR.includes(y))) return 'a line runs straight across the seam';
      if (a.residual > 1e-8) return `solver residual ${a.residual}`;
      if (!near(a.left, a.closedLeft, 1e-7 * a.closedLeft) || !near(a.right, a.closedRight, 1e-7 * a.closedRight)) return 'the solved level is not the compartment mean';
      if (!near(a.left, a.right, 1e-7 * a.left)) return `the seam shows: ${a.left} against ${a.right}`;
      const c = seamLevels(offsetGrating(sp, off, 0.9), D);
      return Math.abs(c.left - c.right) > 0.05 * c.left ? true : 'a real change of slate went unnoticed';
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
