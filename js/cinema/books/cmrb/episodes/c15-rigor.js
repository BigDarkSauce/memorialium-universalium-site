/**
 * Film c15 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each runs the
 * js/core/cmrb functions the film draws with (stereo, gauss, c15-depth) over twenty or more cases, every one of which could
 * fail (02-POLISH.md): an independent recomputation, an identity the code must satisfy, or a numerical integration set against
 * a closed form. The deep dives carry their own proofs (./c15-d1.js to ./c15-d4.js).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { disparity, candidates, matchLattice, planeSupport, survivors, competitors, threeRectangles, davinci, NAKAYAMA_SHIMOJO, sizeDisparity, rivalryGate, rivalryRun } from '../../../../core/cmrb/stereo.js';
import { sumAt } from '../../../../core/cmrb/gauss.js';
import { angularDisparity, depthStage } from '../../../../core/cmrb/c15-depth.js';

export const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
export const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const eq = (a, b) => Math.abs(a - b) < 1e-9;

/** The Nakayama-Shimojo display moved by s, with its polarities reversed if rev (white thick bar, black thin bar). */
export function nsVariant(s, rev) {
  const mv = (eye) => ({ edges: eye.edges.map((e) => ({ x: e.x + s, pol: rev ? -e.pol : e.pol })), spans: eye.spans.map(([a, b]) => [a + s, b + s]) });
  return { left: mv(NAKAYAMA_SHIMOJO.left), right: mv(NAKAYAMA_SHIMOJO.right) };
}

/** RK4 of dz/dt = eps(1 - z) - lambda S z from z = 1 to time T (an independent integration of the gate). */
function integrateGate(S, eps, lambda, T, dt = 0.01) {
  const f = (z) => eps * (1 - z) - lambda * S * z; let z = 1;
  for (let t = 0; t < T; t += dt) { const k1 = f(z); const k2 = f(z + (dt / 2) * k1); const k3 = f(z + (dt / 2) * k2); const k4 = f(z + dt * k3); z += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
  return z;
}

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
export const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};

/** The vergence angle at a point (0, Z) seen by eyes at (±I/2, 0), by the law of cosines on the eye-eye-point triangle. */
const vergence = (I, Z) => { const a = Math.hypot(I / 2, Z); return Math.acos((2 * a * a - I * I) / (2 * a * a)); };

/**
 * n pins on a frontal row at depth Z, 1 cm apart, seen by eyes at (±I/2, 0): every left line of sight crossed with every right
 * one by solving the two ray equations. Returns the number of distinct crossings and how many of them lie on a pin.
 */
function crossings(n, I, Z) {
  const pins = Array.from({ length: n }, (_, k) => [(k - (n - 1) / 2) * 0.01, Z]);
  const pts = new Set(); let onPin = 0;
  for (const [ax, ay] of pins) for (const [bx, by] of pins) {
    // left ray (−I/2, 0) + s·(ax + I/2, ay); right ray (I/2, 0) + u·(bx − I/2, by)
    const p = [ax + I / 2, ay]; const q = [bx - I / 2, by]; const det = p[0] * -q[1] + q[0] * p[1];
    const s = ((I / 2 + I / 2) * -q[1]) / det; const x = -I / 2 + s * p[0]; const y = s * p[1];
    pts.add(`${x.toFixed(9)},${y.toFixed(9)}`);
    if (pins.some(([px, py]) => Math.abs(px - x) < 1e-9 && Math.abs(py - y) < 1e-9)) onPin += 1;
  }
  return { total: pts.size, onPin };
}

/** Summits of two unit Gaussians at ±D/2 counted by scanning the summed heap on a grid of step σ/2000 (no closed form used). */
export function summitsByScan(D, sigma) {
  const comps = [{ mu: -D / 2, sigma }, { mu: D / 2, sigma }]; const lo = -D - 4 * sigma; const hi = D + 4 * sigma; const h = sigma / 2000;
  let n = 0; let a = sumAt(comps, lo - h); let b = sumAt(comps, lo);
  for (let x = lo; x <= hi; x += h) { const c = sumAt(comps, x + h); if (b > a && b >= c) n += 1; a = b; b = c; }
  return n;
}

/** The line-of-sight filter written out by hand: a pairing goes when another on its left or right line has more plane support. */
function filterByHand(ms) {
  const hist = new Map(); for (const m of ms) hist.set(m.d, (hist.get(m.d) ?? 0) + 1);
  const sup = ms.map((m) => hist.get(m.d));
  return ms.map((m, k) => !ms.some((o, j) => j !== k && (o.xL === m.xL || o.xR === m.xR) && sup[j] > sup[k]));
}

export const PROOFS = Object.freeze({
  'c15.lanterns-threads': P('Two lanterns: for eyes 5.5 to 7.5 cm apart, fixation at 0.5 to 4 m and a pin 0.5 to 5 cm deeper (36 cases), the disparity I·ΔZ/(Z(Z+ΔZ)) is within 1% of the difference of the two vergence angles found by the law of cosines on the eye-eye-point triangle; the approximation I·ΔZ/Z² overshoots that geometric value by ΔZ/Z within 1%; doubling Z divides the geometric disparity by 2(2Z+ΔZ)/(Z+ΔZ) within 1%; and n pins per eye, their lines of sight crossed one by one, make n² distinct crossings of which exactly n lie on pins. Negative control: the approximation offered as the disparity at Z = 0.5 m, ΔZ = 5 cm is off by more than 1%, which the check catches.',
    () => {
      const geo = (I, Z, dZ) => vergence(I, Z) - vergence(I, Z + dZ);
      const ok = (I, Z, dZ, value) => Math.abs(value / geo(I, Z, dZ) - 1) <= 1e-2;
      return control(every(grid([0.055, 0.065, 0.075], [0.5, 1, 2, 4], [0.005, 0.01, 0.05]), ([I, Z, dZ]) => {
        const d = disparity({ I, Z, dZ }); const g = geo(I, Z, dZ);
        if (!ok(I, Z, dZ, d.exact)) return `disparity ${d.exact} vs geometry ${g}`;
        if (Math.abs(d.approx / g - 1 - dZ / Z) > 1e-2) return `approximation overshoots by ${d.approx / g - 1}, not ${dZ / Z}`;
        const r = g / geo(I, 2 * Z, dZ); if (Math.abs(r / ((2 * (2 * Z + dZ)) / (Z + dZ)) - 1) > 1e-2) return `doubling ratio ${r}`;
        const n = Math.round(Z * 4); const c = candidates(n); const x = crossings(n, I, Z);
        return x.total === c.total && x.onPin === c.correct && c.total === n * n && c.correct === n ? true : `crossings ${x.total}, on pins ${x.onPin}`;
      }), () => !ok(0.065, 0.5, 0.05, disparity({ I: 0.065, Z: 0.5, dZ: 0.05 }).approx), 'the small-angle approximation passed as exact');
    }),
  'c15.line-of-sight': P('One bead per thread: for 2 to 8 identical features per eye, with no disparity limit or a limit of 1 or 2 (21 cases), the disparity filter (stereo.js survivors on plane support) keeps exactly the pairings a hand-written filter keeps (plane support counted by a histogram, a pairing removed when a pairing on its left or right line has more), and that is exactly the n true matches, one on every left and every right line of sight; in the three-rectangle display the supports counted apart are 3, 2 and 1 and the RK4 network\'s true beads end above every false one. Negative control: when every bead weighs the same all nine pairings of three features survive, which the one-per-thread check catches.',
    () => {
      const tr = threeRectangles(); const hist = new Map(); for (const m of tr.matches) hist.set(m.d, (hist.get(m.d) ?? 0) + 1);
      const three = () => {
        if (!tr.matches.every((m, k) => tr.strength[k] === hist.get(m.d) && hist.get(m.d) === 3 - Math.abs(m.d))) return `supports ${tr.strength}`;
        const minTrue = Math.min(...tr.activity.filter((_, k) => tr.keep[k])); const maxFalse = Math.max(...tr.activity.filter((_, k) => !tr.keep[k]));
        return minTrue > maxFalse || 'the network left a false bead above a true one';
      };
      const onePerThread = (xs, ms, keep) => { const kept = ms.filter((_, k) => keep[k]); return kept.length === xs.length && kept.every((m) => m.d === 0) && xs.every((x) => kept.filter((m) => m.xL === x).length === 1 && kept.filter((m) => m.xR === x).length === 1); };
      const lattice = grid([2, 3, 4, 5, 6, 7, 8], [Infinity, 1, 2]).map(([n, dmax]) => () => {
        const xs = Array.from({ length: n }, (_, i) => i); const ms = matchLattice(xs, xs, { dmax });
        const keep = survivors(ms, planeSupport(ms)); const hand = filterByHand(ms);
        if (!keep.every((v, k) => v === hand[k])) return `n ${n}, dmax ${dmax}: survivors disagree with the hand filter`;
        return onePerThread(xs, ms, keep) || `n ${n}, dmax ${dmax}: not one bead per thread`;
      });
      return control(every([...lattice, three], (f) => f()), () => {
        const xs = [0, 1, 2]; const ms = matchLattice(xs, xs); return !onePerThread(xs, ms, survivors(ms, ms.map(() => 1)));
      }, 'equal weights passed as one bead per thread');
    }),
  'c15.chalk-line': P('A chalk line on every plate: for the Nakayama-Shimojo display moved by −3 to +3 and with its polarities reversed (26 cases), every boundary stereo.js davinci draws has the same strength and the same kept flag in the separately written staged pass of c15-depth.js, the thin bar\'s monocular left edge is kept on all five planes, and exactly two outlines close: the thick bar near (d = +1, from −0.5 to 3.5) and the thin bar far (d = −1, from 3 to 4.5). Negative control: with the thin bar taken out of the right eye the far outline does not close, which the check catches.',
    () => {
      const want = JSON.stringify([[-1, 3, 4.5], [1, -0.5, 3.5]]);
      const closedOf = (disp, s) => JSON.stringify(davinci(disp).closed.map((o) => [o.d, o.from - s, o.to - s]));
      return control(every(grid([-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3], [false, true]), ([s, rev]) => {
        const disp = nsVariant(s, rev); const r = davinci(disp); const st = depthStage(disp);
        if (r.boundaries.length !== st.boundaries.length) return 'the two passes draw different boundaries';
        for (const b of r.boundaries) { const o = st.boundaries.find((q) => eq(q.d, b.d) && eq(q.x, b.x)); if (!o || o.strength !== b.strength || o.kept !== b.kept) return `boundary d ${b.d}, x ${b.x} differs`; }
        for (const d of [-2, -1, 0, 1, 2]) { const b = r.boundaries.find((o) => eq(o.d, d) && eq(o.x, 3.5 + s + d / 2)); if (!b || !b.kept) return `green edge lost at ${d}`; }
        const c = closedOf(disp, s); return c === want ? true : `closed ${c}`;
      }), () => {
        const ns = NAKAYAMA_SHIMOJO; const cut = { left: ns.left, right: { edges: ns.right.edges.slice(0, 2), spans: ns.right.spans.slice(0, 1) } };
        return closedOf(cut, 0) !== want;
      }, 'a display without the thin bar closed both outlines');
    }),
  'c15.merge-or-not': P('Two heaps, one summit or two: for separations 0.5 to 3 and widths 0.5 to 1.5 (21 cases), the summits counted by scanning the summed heap agree with stereo.js (one summit exactly when D ≤ 2σ); the midpoint curvature 2e^(−a²/2σ²)(a² − σ²)/σ⁴ agrees with a finite second difference of the sum at 0 (to 10⁻⁴ of 1/σ² or of its size) and so is negative below the threshold and positive above; and two summits have zero slope (a finite difference of the sum) and stand higher than the dip. Negative control: a limit of D ≤ σ is refuted by the scan at D = 1.5, σ = 1, which finds one summit.',
    () => control(every(grid([0.5, 1, 1.5, 1.9, 2.1, 2.5, 3], [0.5, 1, 1.5]), ([D, sigma]) => {
      const r = sizeDisparity({ D, sigma }); const comps = [{ mu: -D / 2, sigma }, { mu: D / 2, sigma }];
      const n = summitsByScan(D, sigma);
      if (n !== (r.fuses ? 1 : 2) || r.fuses !== (D <= 2 * sigma + 1e-12)) return `scan finds ${n} summits, stereo.js fuses ${r.fuses}`;
      const h = sigma * 1e-3; const fd = (sumAt(comps, h) - 2 * sumAt(comps, 0) + sumAt(comps, -h)) / (h * h);
      if (Math.abs(fd - r.curvature) > 1e-4 * Math.max(Math.abs(r.curvature), 1 / (sigma * sigma))) return `curvature ${r.curvature} vs finite difference ${fd}`;
      if (Math.sign(r.curvature) !== Math.sign(D / 2 - sigma)) return `curvature sign ${r.curvature}`;
      if (r.fuses) return true;
      const x = r.peaks[1]; const e = 1e-5; const slope = (sumAt(comps, x + e) - sumAt(comps, x - e)) / (2 * e);
      return Math.abs(slope) < 1e-6 && sumAt(comps, x) > sumAt(comps, 0) ? true : `peak ${x}: slope ${slope}`;
    }), () => summitsByScan(1.5, 1) === 1 && !(1.5 <= 1), 'D ≤ σ as the fusion limit')),
  'c15.rivalry': P('Two fires, one draught: for signals 0.5 to 8 and recovery rates 0.05 to 1 (λ = 1), integrating dz/dt = ε(1 − z) − λSz by RK4 settles on z* = ε/(ε + λS), the gated output S·z* rises with S yet stays below ε/λ; and our rivalry toy alternates with its 0.01 head start, never switches without it, and never switches without habituation (λ = 0).',
    () => {
      const runs = [['bias 0.01', rivalryRun({}).switches.length >= 5], ['bias 0', rivalryRun({ bias: 0 }).switches.length === 0], ['λ = 0', rivalryRun({ lambda: 0 }).switches.length === 0]];
      const bad = runs.find(([, ok]) => !ok); if (bad) return { ok: false, cases: 3, fault: bad[0] };
      const r = every(grid([0.5, 1, 2, 4, 8], [0.05, 0.1, 0.5, 1]), ([S, eps]) => {
        const g = rivalryGate(S, { A: eps, lambda: 1 }); const z = integrateGate(S, eps, 1, 40 / (eps + S));
        if (!near(z, eps / (eps + S), 1e-6) || !near(g.z, z, 1e-6)) return `z* ${g.z} vs ${z}`;
        const g2 = rivalryGate(2 * S, { A: eps, lambda: 1 });
        return g2.T > g.T && g2.T < eps ? true : `output ${g.T} → ${g2.T}`;
      });
      return { ...r, cases: r.cases + 3 };
    }),
});

function halfUpSign(x) { return Math.abs(x) < 1e-12 ? 0 : x; }
