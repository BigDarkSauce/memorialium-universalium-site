// The other seven effects of research note 18, B.7 (flow is fx/flow.js; `dashes` is a flow drawn
// with the dash style). One-shot effects are pure functions of the step's time: emit() records
// { kind, at, t0, n, seed } and draw(t) places every pooled instance from t - t0, so scrubbing
// back and forth replays them exactly and a replayed step that is already past them shows nothing.
//
//   puffs   pool of 120 paper spheres with ink rims, rising and swelling, leaving by size
//   sparks  pool of 60 accent shards on ballistic paths
//   ripple  pool of 6 rings spreading on the floor
//   glow    pool of 4 soft discs pulsing at a point
//   stream  a tube along a bezier with a drawn range (kept between frames, keyed)
//   trail   a fading polyline of the last 120 positions of something (keyed)
//
//   createEffects(look, { unit }) -> { object, emit(kind, at, t0, n, seed), clear(), draw(t) -> active,
//       stream(key, from, to, amount, tone?), trail(key, point | null), dispose() }

import * as THREE from 'three';
import { mulberry32 } from '../../core/util/rng.js';

export const POOL = Object.freeze({ puffs: 120, sparks: 60, ripple: 6, glow: 4 });
const LIFE = Object.freeze({ puffs: 1.5, sparks: 0.75, ripple: 1.2, glow: 0.9 });
const TRAIL_MAX = 120;

function withHull(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.setAttribute('hn', g.getAttribute('normal').clone());
  return g;
}

/**
 * @param {object} look the shared look
 * @param {{ unit: number }} opts unit: one hundredth of the scene
 */
export function createEffects(look, opts) {
  const { unit } = opts;
  const hex = look.tokens.hex;
  const object = new THREE.Group();
  const owned = [];
  const own = (x) => { owned.push(x); return x; };
  const instanced = (geo, mat, n) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.count = 0; m.frustumCulled = false; m.raycast = () => {};
    object.add(m);
    return m;
  };
  const puffGeo = own(withHull(new THREE.IcosahedronGeometry(1, 1)));
  const puffs = instanced(puffGeo, own(new THREE.MeshBasicMaterial({ color: hex['paper-lit'] })), POOL.puffs);
  const puffRims = instanced(puffGeo, look.materials.hull, POOL.puffs);
  const sparks = instanced(own(new THREE.TetrahedronGeometry(1)), own(new THREE.MeshBasicMaterial({ color: hex.accent })), POOL.sparks);
  const ringGeo = own(new THREE.RingGeometry(0.9, 1, 40));
  const rings = Array.from({ length: POOL.ripple }, () => {
    const m = new THREE.Mesh(ringGeo, own(new THREE.MeshBasicMaterial({ color: hex.b, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
    m.visible = false; m.raycast = () => {};
    object.add(m);
    return m;
  });
  const discGeo = own(new THREE.CircleGeometry(1, 28));
  const glows = Array.from({ length: POOL.glow }, () => {
    const m = new THREE.Mesh(discGeo, own(new THREE.MeshBasicMaterial({ color: hex.accent, map: look.materials.shadow.map, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
    m.visible = false; m.raycast = () => {}; m.renderOrder = 4;
    object.add(m);
    return m;
  });
  const emits = [];
  const streams = new Map();
  const trails = new Map();
  const m4 = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();

  function drawPuffs(t) {
    let i = 0;
    for (const e of emits) {
      if (e.kind !== 'puffs') continue;
      const rnd = mulberry32(e.seed);
      for (let k = 0; k < e.n && i < POOL.puffs; k += 1) {
        const [a, r, rise, size] = [rnd() * 6.283, rnd(), 0.7 + rnd() * 0.6, 0.7 + rnd() * 0.7];
        const age = t - e.t0 - k * 0.045;
        if (age <= 0 || age >= LIFE.puffs) continue;
        const u = age / LIFE.puffs;
        const out = unit * 5 * r * Math.sqrt(u);
        p.set(e.at[0] + Math.cos(a) * out, e.at[1] + Math.sin(a) * out, e.at[2] + unit * 16 * rise * u);
        s.setScalar(unit * 2.2 * size * (0.5 + 1.6 * u) * (1 - u ** 3));
        m4.compose(p, q.identity(), s);
        puffs.setMatrixAt(i, m4); puffRims.setMatrixAt(i, m4);
        i += 1;
      }
    }
    puffs.count = i; puffRims.count = i;
    puffs.instanceMatrix.needsUpdate = true; puffRims.instanceMatrix.needsUpdate = true;
    return i;
  }

  function drawSparks(t) {
    let i = 0;
    for (const e of emits) {
      if (e.kind !== 'sparks') continue;
      const rnd = mulberry32(e.seed);
      for (let k = 0; k < e.n && i < POOL.sparks; k += 1) {
        const [a, up, v] = [rnd() * 6.283, 0.5 + rnd() * 0.9, 0.6 + rnd() * 0.8];
        const age = t - e.t0;
        if (age <= 0 || age >= LIFE.sparks) continue;
        const u = age / LIFE.sparks;
        const reach = unit * 22 * v * age;
        p.set(e.at[0] + Math.cos(a) * reach, e.at[1] + Math.sin(a) * reach, Math.max(0, e.at[2] + unit * (38 * up * age - 60 * age * age)));
        s.setScalar(unit * 0.9 * (1 - u));
        m4.compose(p, q.setFromAxisAngle(s.clone().set(0.3, 0.5, 0.8).normalize(), a + age * 12), s);
        sparks.setMatrixAt(i, m4);
        i += 1;
      }
    }
    sparks.count = i;
    sparks.instanceMatrix.needsUpdate = true;
    return i;
  }

  function drawPooled(kind, pool, t, fn) {
    let i = 0;
    for (const e of emits) {
      if (e.kind !== kind || i >= pool.length) continue;
      const age = t - e.t0;
      if (age <= 0 || age >= LIFE[kind]) continue;
      fn(pool[i], e, age / LIFE[kind]);
      pool[i].visible = true;
      i += 1;
    }
    for (let k = i; k < pool.length; k += 1) pool[k].visible = false;
    return i;
  }

  const fx = {
    object,
    /** Record a one-shot effect at a world point, starting at step time t0. */
    emit(kind, at, t0, n = 12, seed = 1) {
      if (!Object.hasOwn(LIFE, kind) || !at) return;
      emits.push({ kind, at: at.slice(), t0, n: Math.max(1, Math.min(n, 40)), seed: (seed + emits.length * 7919) >>> 0 });
    },
    clear() { emits.length = 0; fx.draw(-1); },
    /** Place everything for step time t. @returns {boolean} whether anything is still on screen */
    draw(t) {
      let live = drawPuffs(t) + drawSparks(t);
      live += drawPooled('ripple', rings, t, (m, e, u) => {
        const r = unit * (4 + 30 * u) * Math.max(1, e.n / 12);
        m.position.set(e.at[0], e.at[1], unit * 0.4);
        m.scale.set(r, r, 1);
        m.material.opacity = (1 - u) * 0.9;
      });
      live += drawPooled('glow', glows, t, (m, e, u) => {
        const r = unit * (5 + 7 * Math.sin(Math.PI * u));
        m.position.set(e.at[0], e.at[1], e.at[2]);
        m.scale.set(r, r, r);
        m.material.opacity = Math.sin(Math.PI * u) * 0.6;
        m.userData.billboard = true;
      });
      return live > 0;
    },
    /** Turn the glow discs to the camera (call once per frame before drawing). */
    face(camera) { for (const m of glows) if (m.visible) m.quaternion.copy(camera.quaternion); },
    /** A stream between two points, drawn up to `amount` of its length (0 removes it from view). */
    stream(key, from, to, amount, tone = 'b') {
      let st = streams.get(key);
      if (!st) {
        const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, Math.max(from[2], to[2]) + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.25];
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(...mid), new THREE.Vector3(...to));
        const geo = withHull(new THREE.TubeGeometry(curve, 24, unit * 0.9, 6, false));
        const mesh = new THREE.Mesh(geo, own(new THREE.MeshBasicMaterial({ color: hex[tone] ?? hex.b })));
        const rim = new THREE.Mesh(geo, look.materials.hull);
        mesh.raycast = () => {}; rim.raycast = () => {};
        object.add(mesh, rim);
        owned.push(geo);
        st = { mesh, rim, total: geo.getAttribute('position').count };
        streams.set(key, st);
      }
      const n = Math.floor((st.total * Math.min(1, Math.max(0, amount))) / 36) * 36;
      st.mesh.geometry.setDrawRange(0, n);
      st.mesh.visible = n > 0; st.rim.visible = n > 0;
    },
    /** Add a point to a trail (null clears it). */
    trail(key, point) {
      let tr = trails.get(key);
      if (!tr) {
        const geo = own(new THREE.BufferGeometry());
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_MAX * 3), 3));
        const line = new THREE.Line(geo, own(new THREE.LineBasicMaterial({ color: hex['ink-3'] })));
        line.frustumCulled = false; line.raycast = () => {};
        object.add(line);
        tr = { line, points: [] };
        trails.set(key, tr);
      }
      if (point === null) tr.points.length = 0;
      else { tr.points.push(point.slice()); if (tr.points.length > TRAIL_MAX) tr.points.shift(); }
      const attr = tr.line.geometry.getAttribute('position');
      tr.points.forEach((pt, i) => attr.setXYZ(i, pt[0], pt[1], pt[2]));
      attr.needsUpdate = true;
      tr.line.geometry.setDrawRange(0, tr.points.length);
    },
    dispose() { for (const o of owned) o.dispose(); for (const m of [puffs, puffRims, sparks]) m.dispose(); object.clear(); },
  };
  return fx;
}
