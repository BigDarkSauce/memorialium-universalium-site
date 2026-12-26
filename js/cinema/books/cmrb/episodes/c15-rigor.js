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
import { angularDisparity } from '../../../../core/cmrb/c15-depth.js';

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

export const PROOFS = Object.freeze({
  'c15.lanterns-threads': P('Two lanterns: for eyes 5.5 to 7.5 cm apart, fixation at 0.5 to 4 m and a pin 0.5 to 5 cm deeper, the disparity equals the difference of the two small-angle convergence angles I/Z − I/(Z+ΔZ), is within 1% of the difference of the exact angles 2·atan(I/2Z), its approximation I·ΔZ/Z² is high by exactly ΔZ/Z, and doubling Z divides it by 2(2Z+ΔZ)/(Z+ΔZ); n pins per eye give n² crossings, n true.',
    () => every(grid([0.055, 0.065, 0.075], [0.5, 1, 2, 4], [0.005, 0.01, 0.05]), ([I, Z, dZ]) => {
      const d = disparity({ I, Z, dZ }); const a = angularDisparity({ I, Z, dZ });
      if (!near(d.exact, I / Z - I / (Z + dZ), 1e-12)) return `exact ${d.exact}`;
      if (Math.abs(a.delta / d.exact - 1) > 1e-2) return `atan form off by ${a.delta / d.exact - 1}`;
      if (!near(d.approx / d.exact - 1, dZ / Z, 1e-9)) return `relative error ${d.relError}`;
      const r = d.exact / disparity({ I, Z: 2 * Z, dZ }).exact; if (!near(r, (2 * (2 * Z + dZ)) / (Z + dZ), 1e-9)) return `doubling ratio ${r}`;
      const n = Math.round(Z * 4); const c = candidates(n); return c.total === n * n && c.correct === n && c.false === n * n - n ? true : 'n²';
    })),
  'c15.line-of-sight': P('One bead per thread: for 2 to 8 identical features per eye, with no disparity limit or a limit of 1 or 2, grouping support (matches in a depth plane) lets the disparity filter keep exactly the n true matches, one on every left and every right line of sight; when every bead weighs the same, all of them survive (equals coexist); and in the three-rectangle display the supports are 3, 2 and 1 and the network\'s true beads end above every false one.',
    () => {
      const tr = threeRectangles(); const sup = tr.matches.map((m) => 3 - Math.abs(m.d));
      if (JSON.stringify(sup) !== JSON.stringify(tr.strength)) return { ok: false, cases: 1, fault: `supports ${tr.strength}` };
      const minTrue = Math.min(...tr.activity.filter((_, k) => tr.keep[k])); const maxFalse = Math.max(...tr.activity.filter((_, k) => !tr.keep[k]));
      if (!(minTrue > maxFalse)) return { ok: false, cases: 1, fault: 'network' };
      return every(grid([2, 3, 4, 5, 6, 7, 8], [Infinity, 1, 2]), ([n, dmax]) => {
        const xs = Array.from({ length: n }, (_, i) => i); const ms = matchLattice(xs, xs, { dmax });
        const keep = survivors(ms, planeSupport(ms)); const kept = ms.filter((_, k) => keep[k]);
        if (kept.length !== n || !kept.every((m) => m.d === 0)) return `kept ${kept.length}`;
        if (!xs.every((x) => kept.filter((m) => m.xL === x).length === 1 && kept.filter((m) => m.xR === x).length === 1)) return 'one per thread';
        if (!ms.every((_, k) => competitors(ms, k).every((c) => ms[c].xL === ms[k].xL || ms[c].xR === ms[k].xR))) return 'competitors share a thread';
        return survivors(ms, ms.map(() => 1)).every(Boolean) ? true : 'equals should coexist';
      });
    }),
  'c15.chalk-line': P('A chalk line on every plate: the Nakayama-Shimojo display moved by −3 to +3 and with its polarities reversed gives every left-eye edge a copy at x_L − d/2 on each of five planes, keeps the thin bar\'s monocular left edge on every plane, and closes exactly two outlines: the thick bar near (d = +1) and the thin bar far (d = −1).',
    () => every(grid([-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3], [false, true]), ([s, rev]) => {
      const disp = nsVariant(s, rev); const r = davinci(disp);
      for (const e of disp.left.edges) for (const d of [-2, -1, 0, 1, 2]) if (!r.boundaries.some((b) => eq(b.d, d) && eq(b.x, e.x - d / 2))) return `no copy of ${e.x} at ${d}`;
      for (const d of [-2, -1, 0, 1, 2]) { const b = r.boundaries.find((o) => eq(o.d, d) && eq(o.x, 3.5 + s + d / 2)); if (!b || !b.kept) return `green edge lost at ${d}`; }
      const c = r.closed.map((o) => [o.d, o.from - s, o.to - s]);
      return JSON.stringify(c) === JSON.stringify([[-1, 3, 4.5], [1, -0.5, 3.5]]) ? true : `closed ${JSON.stringify(c)}`;
    })),
  'c15.merge-or-not': P('Two heaps, one summit or two: for separations 0.5 to 3 and widths 0.5 to 1.5, the sum of two Gaussians has one summit exactly when D ≤ 2σ; the midpoint curvature 2e^(−a²/2σ²)(a² − σ²)/σ⁴ is negative below the threshold and positive above; and two summits have zero slope (checked by a finite difference of the sum) and stand higher than the dip between them.',
    () => every(grid([0.5, 1, 1.5, 1.9, 2.1, 2.5, 3], [0.5, 1, 1.5]), ([D, sigma]) => {
      const r = sizeDisparity({ D, sigma }); const comps = [{ mu: -D / 2, sigma }, { mu: D / 2, sigma }];
      if (r.fuses !== (D <= 2 * sigma + 1e-12)) return `fuses ${r.fuses}`;
      const want = Math.sign(D / 2 - sigma); if (Math.sign(halfUpSign(r.curvature)) !== want) return `curvature ${r.curvature}`;
      if (r.fuses) return true;
      const x = r.peaks[1]; const h = 1e-5; const slope = (sumAt(comps, x + h) - sumAt(comps, x - h)) / (2 * h);
      return Math.abs(slope) < 1e-6 && sumAt(comps, x) > sumAt(comps, 0) ? true : `peak ${x}: slope ${slope}`;
    })),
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
