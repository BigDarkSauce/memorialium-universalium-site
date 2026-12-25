// Flow markers (research note 18, B.7; D 14 section 2.3): small darts sliding along any polyline
// at a signed speed, so a quantity is seen moving through the geometry that carries it. Every flow
// of a scene shares one pool of instances: two draw calls in all (the darts and their ink rims).
//
//   createFlow(look, { unit, max, shape }) -> { object, set(key, spec), remove(key), advance(dt), setTime(t), update(), count, dispose() }
//     shape  'dart' (default) or 'bead': a pool of small balls, for carriers strung along a wire
//   spec = { points: [[x,y,z], ...] world polyline, speed: units per second (sign = direction, 0 hides),
//            tone?: token name, spacing?: world units, size?: world units, style?: 'dart' | 'dash',
//            still?: true keeps the markers drawn when the speed is zero (a wire holds its charge at rest),
//            from?, to?: 0..1 the part of the path that carries markers }

import * as THREE from 'three';

/** D.7: at most 200 flow markers in a scene. */
export const FLOW_MAX = 200;

function dartGeometry() {
  // a dart pointing along +x, flat underneath so it reads on a wire seen from above
  const g = new THREE.ConeGeometry(0.5, 1.6, 5, 1).toNonIndexed();
  g.rotateZ(-Math.PI / 2);
  g.scale(1, 1, 0.6);
  g.deleteAttribute('uv');
  g.setAttribute('hn', g.getAttribute('normal').clone());
  return g;
}

function measure(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i += 1) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1], points[i][2] - points[i - 1][2]));
  return cum;
}

/**
 * @param {object} look the shared look (materials.hull is the ink rim)
 * @param {{ unit: number, max?: number }} opts unit: one hundredth of the scene
 */
function beadGeometry() {
  const g = new THREE.IcosahedronGeometry(0.5, 1);
  const flat = g.index ? g.toNonIndexed() : g;
  flat.deleteAttribute('uv');
  flat.setAttribute('hn', flat.getAttribute('normal').clone());
  return flat;
}

export function createFlow(look, opts) {
  const max = Math.min(opts.max ?? FLOW_MAX, FLOW_MAX);
  const geo = opts.shape === 'bead' ? beadGeometry() : dartGeometry();
  const mat = new THREE.MeshBasicMaterial({ color: look.tokens.hex['paper-lit'] });
  const darts = new THREE.InstancedMesh(geo, mat, max);
  const rims = new THREE.InstancedMesh(geo, look.materials.hull, max);
  for (const m of [darts, rims]) { m.count = 0; m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 3; }
  const object = new THREE.Group();
  object.add(rims, darts);
  const flows = new Map();
  const colour = new THREE.Color();
  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);

  function place(f, s, flip, i) {
    const { points, cum } = f;
    let k = 1;
    while (k < cum.length - 1 && cum[k] < s) k += 1;
    const a = points[k - 1];
    const b = points[k];
    const seg = cum[k] - cum[k - 1] || 1;
    const u = (s - cum[k - 1]) / seg;
    pos.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
    dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    if (flip) dir.negate();
    quat.setFromUnitVectors(X, dir);
    // markers fade in and out at the ends of the path by size, never by alpha
    const edge = Math.min(1, Math.min(s, f.length - s) / (f.size * 1.5));
    const k2 = f.size * (0.35 + 0.65 * edge);
    scl.set(k2 * (f.style === 'dash' ? 1.9 : 1), k2 * (f.style === 'dash' ? 0.45 : 1), k2 * (f.style === 'dash' ? 0.45 : 1));
    m4.compose(pos, quat, scl);
    darts.setMatrixAt(i, m4);
    rims.setMatrixAt(i, m4);
    darts.setColorAt(i, colour.set(look.tokens.hex[f.tone] ?? look.tokens.hex.accent));
  }

  const flow = {
    object,
    get count() { return darts.count; },
    get moving() { for (const f of flows.values()) if (Math.abs(f.speed) > 1e-6) return true; return false; },
    set(key, spec) {
      const prev = flows.get(key);
      const points = spec.points ?? prev?.points;
      if (!points || points.length < 2) return;
      const cum = spec.points || !prev ? measure(points) : prev.cum;
      const length = cum[cum.length - 1];
      const size = spec.size ?? prev?.size ?? opts.unit * 2.2;
      flows.set(key, {
        points, cum, length, size, speed: spec.speed ?? prev?.speed ?? 0, tone: spec.tone ?? prev?.tone ?? 'accent', style: spec.style ?? prev?.style ?? 'dart',
        spacing: Math.max(spec.spacing ?? prev?.spacing ?? size * 4.2, size * (opts.shape === 'bead' ? 1.15 : 2.4)), phase: prev?.phase ?? 0,
        still: spec.still ?? prev?.still ?? false, from: spec.from ?? prev?.from ?? 0, to: spec.to ?? prev?.to ?? 1,
      });
    },
    remove(key) { flows.delete(key); },
    clear() { flows.clear(); },
    /** Simulated time passed: every marker moves by its flow's speed. */
    advance(dt) { for (const f of flows.values()) f.phase += f.speed * dt; },
    /** Phases as a pure function of simulated time (after a seek). */
    setTime(t) { for (const f of flows.values()) f.phase = f.speed * t; },
    /** Write the instance matrices. Call after set / advance, before the frame. */
    update() {
      let i = 0;
      for (const f of flows.values()) {
        if ((Math.abs(f.speed) < 1e-6 && !f.still) || f.length <= 0) continue;
        const [s0, s1] = [f.length * Math.min(f.from, f.to), f.length * Math.max(f.from, f.to)];
        const run = s1 - s0;
        if (run <= 1e-9) continue;
        const n = Math.max(1, Math.floor(run / f.spacing));
        const gap = run / n;
        const off = ((f.phase % gap) + gap) % gap;
        for (let k = 0; k < n && i < max; k += 1) { place(f, Math.min(s1, s0 + off + k * gap), f.speed < 0, i); i += 1; }
      }
      darts.count = i;
      rims.count = i;
      darts.instanceMatrix.needsUpdate = true;
      rims.instanceMatrix.needsUpdate = true;
      if (darts.instanceColor) darts.instanceColor.needsUpdate = true;
    },
    dispose() { geo.dispose(); mat.dispose(); darts.dispose(); rims.dispose(); },
  };
  return flow;
}
