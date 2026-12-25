/**
 * Set for plates of kind `tribar` (js/arche/c1-plates/kinds/tribar.js): the impossible tribar built for real, n chalk
 * cubes a bar along x, y and z (js/core/geb/tiling.js tribar). Step 0 looks at it exactly along the diagonal (1, 1, 1)
 * through a long lens, so the last cube lands on the first and the three bars close into a triangle. Step 1 turns the
 * same cubes a little about the vertical, and the triangle breaks open: two gold beads mark the ends. Step 2 swings the
 * camera round and lays a glass rod across the gap, (n - 1)√3 edges long. An open act keeps the length off the set.
 */
import { tiling } from '../../core/geb/index.js';
import { craft } from './godel-code.js';

const TURN = 0.42; // radians about the vertical: enough to part the ends by about three edges
const D = 130; const ISO_FOV = 4.4;

export default function make(kit) {
  const C = craft(kit); const { settle, GATHER } = kit;
  const geo = (n) => {
    const cubes = [];
    for (let i = 0; i < n; i += 1) cubes.push([i, 0, 0]);
    for (let j = 1; j < n; j += 1) cubes.push([n - 1, j, 0]);
    for (let k = 1; k < n; k += 1) cubes.push([n - 1, n - 1, k]);
    const m = [0, 1, 2].map((a) => cubes.reduce((s, c) => s + c[a] + 0.5, 0) / cubes.length);
    const at = (c, th) => { const x = c[0] + 0.5 - m[0]; const y = c[1] + 0.5 - m[1]; const z = c[2] + 0.5 - m[2]; return [x * Math.cos(th) + z * Math.sin(th), y, -x * Math.sin(th) + z * Math.cos(th)]; };
    return { cubes, at };
  };
  const gapOf = (plate) => tiling.tribar({ n: plate.n, unit: 1 }).gapInSpace;
  // A bead on the corner of an end cube that faces the camera's diagonal, so it shows in front of the cube.
  const bead = (p) => p.map((x) => x + 0.62);
  const thetaAt = (step, local) => (step === 0 ? 0 : step === 1 ? settle(0, TURN, local - (GATHER + 1.6), 1.1) : TURN);

  // An open act on the gap is shown what it measures: the turned cubes and the rod across the gap (its length '?').
  const stepOf = (step, hide) => (hide?.what === 'gap' ? 2 : step);
  function parts(plate, step0, hide) {
    const step = stepOf(step0, hide);
    const g = geo(plate.n); const th0 = step >= 2 ? TURN : 0; const out = [];
    g.cubes.forEach((c, i) => {
      out.push({ id: `c${i}`, kind: 'slab', material: 'chalk', pos: g.at(c, th0), size: [0.94, 0.94, 0.94], rot: [0, th0, 0], grains: 64, appear: 0.04 * i,
        move: (local) => { const th = thetaAt(step, local); return { pos: g.at(c, th), rot: [0, th, 0] }; } });
    });
    if (step >= 1) {
      const ends = [g.cubes[0], g.cubes.at(-1)];
      out.push({ id: 'ends', kind: 'spheres', material: 'gold', channel: 3, radius: 0.2, points: ends.map((c) => bead(g.at(c, th0))), appear: 1.2,
        move: (local) => { const th = thetaAt(step, local); return { points: ends.map((c) => bead(g.at(c, th))) }; } });
    }
    if (step >= 2) {
      const a = g.at(g.cubes[0], TURN); const b = g.at(g.cubes.at(-1), TURN);
      out.push({ id: 'rod', kind: 'bar', material: 'glass', channel: 3, a, b, thick: 0.05, appear: 0.6 });
      if (hide?.what !== 'gap') out.push({ id: 'ticks', kind: 'dots', material: 'light', radius: 0.05, points: Array.from({ length: plate.n }, (_, k) => a.map((x, d) => x + ((b[d] - x) * k) / (plate.n - 1))) });
    }
    return out;
  }
  function labels(plate, step0, local, lang, hide) {
    const step = stepOf(step0, hide);
    const g = geo(plate.n); const a = C.fade(local, GATHER + 1.0, GATHER + 1.8); const out = [];
    const top = g.at([plate.n - 1, plate.n - 1, 0], 0);
    if (step === 0) out.push(C.L('l-iso', 'seen along the diagonal: a closed triangle', [top[0], top[1] + 1.4, top[2]], { alpha: a }));
    if (step === 1) out.push(C.L('l-turn', 'the same cubes, turned a little: the ends part', [top[0], top[1] + 2.1, top[2]], { alpha: C.fade(local, GATHER + 3.0, GATHER + 3.8) }));
    if (step >= 2) {
      const p = g.at(g.cubes[0], TURN); const q = g.at(g.cubes.at(-1), TURN); const mid = p.map((x, d) => (x + q[d]) / 2 + (d === 1 ? 0.5 : 0));
      const gap = gapOf(plate).toFixed(2);
      out.push(C.L('l-gap', hide?.what === 'gap' ? 'the gap: ? edges' : `the gap: ${plate.n - 1}√3 ≈ ${gap} edges`, mid, { tone: 'gold', size: 'md', alpha: C.fade(local, GATHER + 1.2, GATHER + 2) }));
    }
    return out;
  }
  const iso = () => { const u = D / Math.sqrt(3); return { pos: [u, u, u], look: [0, 0, 0], fov: ISO_FOV, span: 9.4 }; };
  const camera = (plate, step) => (step >= 2 ? { pos: [8.6, 5.2, 12.6], look: [0, 0.2, 0], fov: 32, span: 8.2 } : iso());
  return {
    form: (plate, step, hide) => C.form(parts(plate, step, hide)),
    bodies: (plate, step, local, hide) => C.bodies(parts(plate, step, hide), local),
    labels, camera: (plate, step, hide) => camera(plate, stepOf(step, hide)), focus: (plate, step, hide) => camera(plate, stepOf(step, hide)),
    cue(plate, step, hide) {
      if (step === 0) return `${tiling.tribar({ n: plate.n, unit: 1 }).cubes} cubes, closed on paper`;
      if (step === 1) return 'turned: the ends part';
      return hide?.what === 'gap' ? 'the gap: ? edges' : `the gap ${plate.n - 1}√3 ≈ ${gapOf(plate).toFixed(2)}`;
    },
  };
}
