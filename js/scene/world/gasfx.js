// A gas at work, drawn (research note 18, B.6 `particles`): where a particle has just struck the
// piston there is a flash on the piston's face; while the hot source is in contact, heat is drawn
// rising from it through the base into the gas, and particles leave the base glowing; while the
// cold sink is in contact, heat is drawn leaving through the wall on its side. All of it is read
// from the kernel's state of this instant (positions and velocities, L, the contacts), so a held
// frame shows exactly the strikes of that moment and seeking shows them again.
//
// Geometry: the kernel's x runs along the bore from the base (x = 0, the hot wall) to the piston
// (x = L); its y runs across, and y = height is the wall the cold sink touches.

import * as THREE from 'three';

const FLASH = 48;
/** A strike's burst, in hundredths of the scene: about twice a particle, so it is seen at the size a step is filmed. */
export const STRIKE_SIZE = 3.4;
const GLINT = 40;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/** Which particles have just struck the piston, and how lately (1 = this instant). Pure. */
export function strikes(state, reach) {
  const out = [];
  if (!state?.x || !state.vx) return out;
  for (let i = 0; i < state.x.length; i += 1) {
    const gap = state.L - state.x[i];
    if (gap < reach && state.vx[i] < state.u) out.push({ i, k: clamp01(1 - gap / reach) });
  }
  return out;
}

export function createGasFx({ scene, hex, world, darts, own }) {
  const root = new THREE.Group();
  root.name = 'mu-scene-gasfx';
  const wire = scene.rule?.wire ?? {};
  const one = (v) => (Array.isArray(v) ? v[0] : v) ?? null;
  const [boxId, hotId, coldId, gasId] = [one(wire.box), one(wire.hot), one(wire.cold), one(wire.species)];
  const { unit } = world;
  const geo = own(new THREE.OctahedronGeometry(1, 0));
  const pool = (color, n) => {
    const m = new THREE.InstancedMesh(geo, own(new THREE.MeshBasicMaterial({ color })), n);
    m.count = 0; m.frustumCulled = false; m.raycast = () => {};
    root.add(m);
    return m;
  };
  const flashes = pool(hex.accent, FLASH);
  const glints = pool(hex.c, GLINT);
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3(0.3, 0.5, 0.81).normalize();
  const param = (run, name) => { const x = run.state.p?.[name]; return Number.isFinite(x) ? x : run.kernel?.params?.[name]?.default ?? 1; };
  const lanes = (key, path, strength, tone) => {
    [-1, 0, 1].forEach((lane, k) => {
      const pts = path(lane);
      darts.set(`${key}/${k}`, { points: pts, speed: strength > 0.02 ? unit * (7 + 20 * strength) : 0, spacing: unit * (5 + 6 * (1 - strength)), size: unit * (2.1 + 0.9 * strength), tone, style: 'dart' });
    });
  };

  function update(run) {
    flashes.count = 0; glints.count = 0;
    const host = world.actors.get(boxId);
    const state = run?.state;
    const bore = host?.model.bore;
    const shown = host?.state?.lift >= 0.75 && world.actors.get(gasId)?.state?.lift >= 0.75;
    if (!state?.x || !bore || !shown) { for (const key of ['heat/in', 'heat/out']) for (let k = 0; k < 3; k += 1) darts.set(`${key}/${k}`, { points: [[0, 0, 0], [0, 0, 1]], speed: 0 }); return; }
    const Lmax = param(run, 'Lmax');
    const height = param(run, 'height');
    const reach = 0.07 * Lmax;
    const place = (mesh, i, along, k, size, flat = 0.4) => {
      if (mesh.count >= mesh.instanceMatrix.count) return;
      const local = world.gasSpot(bore, along, state.y[i] / height, i);
      const p = world.toWorld(boxId, [local])[0];
      mesh.setMatrixAt(mesh.count, m4.compose(v.set(p[0], p[1], p[2]), q.setFromAxisAngle(axis, i * 2.399963), s.set(size * k, size * k, size * k * flat)));
      mesh.count += 1;
    };
    // a strike: a pale flash on the piston's face, widest at the instant of the blow
    // a strike: a burst on the piston's face, largest at the instant of the blow (a solid star, so it reads from the side too)
    for (const hit of strikes(state, reach)) place(flashes, hit.i, state.L / Lmax - 0.02, 0.35 + 0.65 * hit.k, unit * STRIKE_SIZE, 1);
    const hot = param(run, 'hot') >= 0.5;
    const cold = param(run, 'cold') >= 0.5;
    const T = Number(run.values().T) || 0;
    if (hot) for (let i = 0; i < state.x.length; i += 1) { if (state.x[i] < reach && state.vx[i] > 0) place(glints, i, 0.01, 1 - state.x[i] / reach, unit * 1.9); }
    flashes.instanceMatrix.needsUpdate = true;
    glints.instanceMatrix.needsUpdate = true;

    // heat on its way in: from the source up through the base, a little way into the gas
    const sIn = hot && world.actors.get(hotId)?.state?.lift >= 0.75 ? clamp01(0.3 + (param(run, 'Th') - T) / param(run, 'Th')) : 0;
    const floor = world.toWorld(boxId, [[0, 0, bore.z0]])[0];
    const src = hotId && world.actors.has(hotId) ? world.centreOf(hotId) : [floor[0], floor[1], 0];
    const from = [src[0], src[1], Math.min(src[2], floor[2] - unit * 2)];
    const rise = (bore.z1 - bore.z0) * 0.3;
    lanes('heat/in', (lane) => Array.from({ length: 9 }, (_, i) => {
      const u = i / 8;
      const z = from[2] + (floor[2] + rise - from[2]) * u;
      return [floor[0] + lane * bore.r * 0.55 + Math.sin(u * 7 + lane * 2) * bore.r * 0.14, floor[1] - bore.r * (0.75 - 0.5 * u), z];
    }), sIn, 'accent');
    // heat on its way out: from the wall on the sink's side across to the sink
    const sink = coldId && world.actors.has(coldId) ? world.boxOf(coldId) : null;
    const sOut = cold && sink && world.actors.get(coldId)?.state?.lift >= 0.75 ? clamp01(0.3 + (T - param(run, 'Tc')) / Math.max(T, 1e-9)) : 0;
    if (sink) {
      const mid = bore.z0 + (bore.z1 - bore.z0) * (state.L / Lmax) * 0.5;
      const to = [(sink.min[0] + sink.max[0]) / 2, (sink.min[1] + sink.max[1]) / 2, (sink.min[2] + sink.max[2]) / 2];
      const side = Math.sign(to[0] - floor[0]) || 1;
      lanes('heat/out', (lane) => {
        const a = world.toWorld(boxId, [[side * bore.r, 0, mid + lane * (bore.z1 - bore.z0) * 0.12]])[0];
        const b = [side > 0 ? sink.min[0] : sink.max[0], to[1], to[2] + lane * (sink.max[2] - sink.min[2]) * 0.2];
        return Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - unit * 2, a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI * 2 + lane) * unit * 1.5]; });
      }, sOut, 'accent');
    }
  }

  return { root, update, dispose() { flashes.dispose(); glints.dispose(); root.clear(); } };
}
