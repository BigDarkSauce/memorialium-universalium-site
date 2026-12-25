// The bench in 3D: a drafting board, a plinth in the role colour under every slot, each part as a
// ghost until it is placed, links for what has been joined or connected, blob shadows, the effect
// layer. A pure function of (instrument, bench state, view state): sync() can be called at any
// time and after a lost context the whole scene is rebuilt from the same data.
//
// Frame: x right, y away from the viewer, z up. One part is two draw calls.

import * as THREE from 'three';
import { glyphObject, defaultGlyph, boxSolid, tubeSolid, mergeSolids, finishSolid, solidWithHull, planDots } from './shapes.js';
import { effectLayer, degraded, partMotion } from './effects.js';
import { fitSlots, orientAngle, ROLE_TONE } from './bench-logic.js';
import { disposeTree } from './look.js';

const PITCH = (40 * Math.PI) / 180;
const FOV = 30;
const DROP_MS = 260;
const CLOSE_UP = 1.7; // the most the camera closes in on a focused part
// share of the view the board may fill; lift keeps it clear of the instruction line at the top
const FILL = Object.freeze({ x: 0.9, y: 0.8, lift: -0.06 });

function furniture(inst, fit, look) {
  const { hex } = look.tokens;
  const [hw, hd] = fit.half;
  // a drafting board: a dark base, a pale sheet pinned on it
  const solids = [
    boxSolid(hw * 2 + 40, hd * 2 + 40, 12, hex['ink-4'], hex['paper-3']).translate(0, 0, -17),
    boxSolid(hw * 2, hd * 2, 5, hex['paper-3'], hex['paper-lit']).translate(0, 0, -5),
  ];
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const pin = new THREE.SphereGeometry(4.2, 10, 6).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(sx * (hw - 12), sy * (hd - 12), 1);
    solids.push(finishSolid(pin, hex['ink-2'], true));
  }
  for (const part of inst.parts) {
    const [x, y, z] = fit.at[part.id];
    const tone = ROLE_TONE[part.role] ?? 'b';
    const disc = new THREE.CylinderGeometry(fit.size * 0.56, fit.size * 0.6, 3, 28).rotateX(Math.PI / 2).translate(x, y, z + 1.5);
    const solid = finishSolid(disc, hex[`${tone}-wash-2`], false);
    const [pos, nor, col] = ['position', 'normal', 'color'].map((n) => solid.getAttribute(n));
    const top = new THREE.Color(hex[`${tone}-wash`]);
    for (let i = 0; i < pos.count; i += 1) if (nor.getZ(i) > 0.9) col.setXYZ(i, top.r, top.g, top.b);
    solids.push(solid);
    solids.push(finishSolid(new THREE.TorusGeometry(fit.size * 0.5, 1.1, 5, 36).translate(x, y, z + 3.2), hex[tone], true));
  }
  return solidWithHull(mergeSolids(solids), look);
}

/** Ink ruled on the sheet: a border and a field of registration ticks, one hull-less draw call. */
function engraving(fit, look) {
  const { hex } = look.tokens;
  const [hw, hd] = [fit.half[0] - 7, fit.half[1] - 7];
  const rule = (a, b, r = 0.5) => tubeSolid([[a[0], a[1], 0.3], [b[0], b[1], 0.3]], r, hex['ink-3'], { radial: 4, caps: false });
  const solids = [rule([-hw, -hd], [hw, -hd]), rule([hw, -hd], [hw, hd]), rule([hw, hd], [-hw, hd]), rule([-hw, hd], [-hw, -hd])];
  const step = 65;
  for (let x = -Math.floor(hw / step) * step; x <= hw - 4; x += step) {
    for (let y = -Math.floor(hd / step) * step; y <= hd - 4; y += step) {
      solids.push(rule([x - 3, y], [x + 3, y], 0.4), rule([x, y - 3], [x, y + 3], 0.4));
    }
  }
  return new THREE.Mesh(mergeSolids(solids), look.materials.toon);
}

/** Links between a part and what it needs: low bars for "join", arcing wires for "connect". */
function linkSolids(inst, state, fit, look) {
  const { hex } = look.tokens;
  const out = [];
  const placed = new Set(state.placed);
  for (const op of inst.ops) {
    if (!state.done.includes(op.id) || !placed.has(op.part) || (op.verb !== 'join' && op.verb !== 'connect')) continue;
    const part = inst.parts.find((p) => p.id === op.part);
    const from = fit.at[op.part];
    const targets = (part.needs ?? []).filter((id) => placed.has(id));
    const others = targets.length > 0 ? targets : inst.parts.filter((p) => (p.needs ?? []).includes(op.part) && placed.has(p.id)).map((p) => p.id);
    for (const id of others) {
      const to = fit.at[id];
      if (op.verb === 'join') out.push(tubeSolid([[from[0], from[1], from[2] + 5], [to[0], to[1], to[2] + 5]], 3, hex['ink-3'], { radial: 6 }));
      else {
        const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, Math.max(from[2], to[2]) + fit.size * 0.42];
        out.push(tubeSolid([[from[0], from[1], from[2] + 6], mid, [to[0], to[1], to[2] + 6]], 2, hex[state.power ? 'accent' : 'b'], { segments: 18, radial: 6 }));
      }
    }
  }
  return out;
}

function markSolids(inst, state, committed, probed, fit, look) {
  const { hex } = look.tokens;
  const out = [];
  for (const b of state.broken) {
    if (!committed.has(b.id) || !fit.at[b.at]) continue;
    const [x, y, z] = fit.at[b.at];
    const { mark } = degraded(b.effect);
    if (!mark) continue;
    const tone = mark === 'puddle' ? 'd-wash-2' : mark === 'scorch' ? 'ink-2' : 'paper-4';
    const disc = new THREE.SphereGeometry(1, 14, 8).rotateX(Math.PI / 2).scale(fit.size * 0.62, fit.size * 0.5, 1.4).translate(x + fit.size * 0.1, y - fit.size * 0.08, z + 3.4);
    disc.computeVertexNormals();
    out.push(finishSolid(disc, hex[tone], true));
  }
  for (const id of probed) {
    if (!fit.at[id] || !state.placed.includes(id)) continue;
    const [x, y, z] = fit.at[id];
    // the probe lead: a pin standing at the part, with its wire running off the board
    out.push(tubeSolid([[x + fit.size * 0.34, y - fit.size * 0.34, z + 3], [x + fit.size * 0.46, y - fit.size * 0.5, z + fit.size * 0.55]], 1.6, hex.accent, { radial: 6 }));
    out.push(tubeSolid([[x + fit.size * 0.46, y - fit.size * 0.5, z + fit.size * 0.55], [x + fit.size * 0.8, y - fit.size * 0.9, z + fit.size * 0.3], [x + fit.size * 1.1, y - fit.size * 1.4, z + 2]], 1.1, hex.ink, { segments: 12, radial: 5 }));
  }
  return out;
}

/**
 * @param {object} inst a bench instrument
 * @param {ReturnType<import('./look.js').acquireLook>} look
 * @param {import('./look.js').View} view
 * @param {{ seed: string, reducedMotion?: boolean }} opts
 */
export function benchScene(inst, look, view, opts) {
  const fit = fitSlots(inst.parts);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 6000);
  camera.up.set(0, 0, 1);
  view.camera = camera;
  const reach = Math.hypot(fit.half[0], fit.half[1]) + fit.size * 0.5;
  const pose = { yaw: -0.42, target: new THREE.Vector3(0, 0, fit.size * 0.2), zoom: 1 };
  let parts = new Map();
  let dynamic = null;
  let shadows = null;
  let fx = null;
  let last = { state: null, shown: null, committed: new Set(), probed: [], focus: null, picked: null };
  const drops = new Map(); // part id -> start time of its settling fall
  const breaking = new Map(); // part id -> { effect, start, commit }

  function build() {
    disposeTree(view.scene);
    look.light(view.scene);
    view.scene.add(furniture(inst, fit, look), engraving(fit, look));
    const withDots = inst.parts.filter((p) => (p.glyph ?? defaultGlyph(p.role)).shapes.some((s) => s.t === 'dots')).length;
    const plan = planDots(inst.parts.length, withDots, 12);
    parts = new Map();
    for (const part of inst.parts) {
      const obj = glyphObject(part.glyph ?? defaultGlyph(part.role), look, { seed: `${opts.seed}/${part.id}`, instanceDots: plan.instanced, scale: fit.size / 100 });
      const [x, y, z] = fit.at[part.id];
      obj.position.set(x, y, z + 3);
      obj.userData.home = [x, y, z + 3];
      view.scene.add(obj);
      parts.set(part.id, obj);
    }
    shadows = look.shadows(inst.parts.length);
    view.scene.add(shadows);
    fx = effectLayer(look);
    view.scene.add(fx.group);
    dynamic = new THREE.Group();
    view.scene.add(dynamic);
    if (last.state) sync(last.state, last);
  }

  /** solid: placed (toon) or still a ghost; hot: outlined in the accent; tint: a token the solid is multiplied by. */
  function dress(obj, solid, hot, tint) {
    const m = look.materials;
    obj.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.hull) o.material = hot ? m.hullAccent : solid ? m.hull : m.hullGhost;
      else o.material = solid ? (tint ? look.tint(tint) : m.toon) : m.ghost;
    });
  }

  /** Make the scene show this state. */
  function sync(state, ui) {
    last = { ...last, ...ui, state };
    const placed = new Set(state.placed);
    const broken = new Map(state.broken.filter((b) => last.committed.has(b.id)).map((b) => [b.at, b]));
    const m = new THREE.Matrix4();
    let n = 0;
    for (const part of inst.parts) {
      const obj = parts.get(part.id);
      const shown = last.shown === null || last.shown.has(part.id);
      const on = placed.has(part.id);
      obj.visible = shown;
      const rest = broken.has(part.id) ? degraded(broken.get(part.id).effect) : null;
      const hot = on ? breaking.has(part.id) || last.focus === part.id : last.picked === part.id;
      dress(obj, on, hot, on ? rest?.tint : null);
      const s = (fit.size / 100) * (rest?.scale ?? 1);
      obj.scale.set(s, s, s);
      obj.rotation.set(rest?.tiltX ?? 0, rest?.tiltY ?? 0, part.orient ? orientAngle(part.orient.options, state.orient[part.id]) : 0);
      obj.position.set(...obj.userData.home);
      if (on && shown) {
        const [x, y, z] = fit.at[part.id];
        m.makeScale(fit.size * 1.12, fit.size * 0.92, 1).setPosition(x + fit.size * 0.09, y - fit.size * 0.1, z + 3.3);
        shadows.setMatrixAt(n, m);
        n += 1;
      }
    }
    shadows.count = n;
    shadows.instanceMatrix.needsUpdate = true;
    disposeTree(dynamic);
    const solids = [...linkSolids(inst, state, fit, look), ...markSolids(inst, state, last.committed, last.probed, fit, look)];
    if (solids.length > 0) dynamic.add(solidWithHull(mergeSolids(solids), look));
    view.invalidate();
  }

  function aim() {
    const { width, height } = view.stats;
    if (width < 1 || height < 1) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const look3 = pose.target.clone();
    const place = (dist) => {
      camera.position.set(look3.x + Math.sin(pose.yaw) * Math.cos(PITCH) * dist, look3.y - Math.cos(pose.yaw) * Math.cos(PITCH) * dist, look3.z + Math.sin(PITCH) * dist);
      camera.lookAt(look3);
      camera.updateMatrixWorld();
    };
    let dist = reach / Math.sin((FOV * Math.PI) / 360);
    place(dist);
    if (pose.zoom === 1) {
      // frame the whole board: fit the projected corners of its content box, then centre them
      const [hw, hd, top] = [fit.half[0] + 20, fit.half[1] + 20, fit.size * 0.95];
      const corners = [-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-17, top].map((z) => new THREE.Vector3(sx * hw, sy * hd, z))));
      const v = new THREE.Vector3();
      for (let pass = 0; pass < 4; pass += 1) {
        const b = new THREE.Box2();
        for (const c of corners) { v.copy(c).project(camera); b.expandByPoint(new THREE.Vector2(v.x, v.y)); }
        const span = Math.max((b.max.x - b.min.x) / (2 * FILL.x), (b.max.y - b.min.y) / (2 * FILL.y));
        const mid = b.getCenter(new THREE.Vector2());
        const halfH = Math.tan((FOV * Math.PI) / 360) * dist;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
        look3.addScaledVector(right, mid.x * halfH * camera.aspect).addScaledVector(up, (mid.y - FILL.lift) * halfH);
        dist *= span;
        place(dist);
      }
    } else place(dist / pose.zoom);
    view.invalidate();
  }

  /** Per-frame motion: falling parts, breaking parts, particles. Returns false when all is still. */
  function tick(now) {
    let busy = false;
    for (const [id, began] of drops) {
      const start = began ?? now;
      if (began === null) drops.set(id, now);
      const u = opts.reducedMotion ? 1 : Math.min(1, (now - start) / DROP_MS);
      const obj = parts.get(id);
      const lift = (1 - u) * (1 - u) * fit.size * 0.7;
      obj.position.z = obj.userData.home[2] + lift;
      if (u >= 1) drops.delete(id); else busy = true;
    }
    for (const [id, b] of breaking) {
      const t = now - b.start;
      const obj = parts.get(id);
      const mo = partMotion(b.effect, t, b.commit);
      const s = (fit.size / 100) * mo.scale;
      obj.scale.set(s, s, s);
      obj.rotation.x = mo.tiltX;
      obj.rotation.y = mo.tiltY;
      obj.position.x = obj.userData.home[0] + mo.dx * fit.size;
      if (t > b.commit + 400) breaking.delete(id); else busy = true;
    }
    if (fx.update(now)) busy = true;
    return busy;
  }

  build();
  view.onRebuild(build);

  return {
    fit, camera, sync, aim, tick,
    /** Screen position of a part's slot, CSS pixels in the view. */
    screenOf(id, lift = 0) {
      const at = fit.at[id];
      if (!at) return null;
      const v = new THREE.Vector3(at[0], at[1], at[2] + lift).project(camera);
      return { x: (v.x + 1) / 2 * view.stats.width, y: (1 - v.y) / 2 * view.stats.height };
    },
    /** Screen position just in front of a slot (towards the viewer): where its name tag sits. */
    screenFront(id) {
      const at = fit.at[id];
      if (!at) return null;
      const reachOut = fit.size * 0.74;
      const v = new THREE.Vector3(at[0] + Math.sin(pose.yaw) * reachOut, at[1] - Math.cos(pose.yaw) * reachOut, at[2] + 3).project(camera);
      return { x: (v.x + 1) / 2 * view.stats.width, y: (1 - v.y) / 2 * view.stats.height };
    },
    heightOf: (id) => parts.get(id)?.userData.height ?? fit.size * 0.5,
    /** Let a part that was just placed settle onto its slot (timed from the next frame). */
    drop(id) { drops.set(id, null); },
    startBreak(id, effect, now, commit) { breaking.set(id, { effect, start: now, commit }); },
    playEffect(effect, id, seed, now) { const at = fit.at[id]; return at ? fx.play(effect, [at[0], at[1], at[2] + 3], fit.size, seed, now) : 0; },
    stopEffects() { fx.clear(); breaking.clear(); drops.clear(); },
    orbit(dyaw) { pose.yaw = Math.min(1.1, Math.max(-1.1, pose.yaw + dyaw)); aim(); },
    /**
     * Frame the given parts (all of them: a step that focuses two parts must show both), or the
     * whole board when there are none.
     * @param {string[]|string|null} ids
     */
    frame(ids) {
      const pts = (Array.isArray(ids) ? ids : ids ? [ids] : []).map((id) => fit.at[id]).filter(Boolean);
      if (pts.length === 0) { pose.target.set(0, 0, fit.size * 0.2); pose.zoom = 1; aim(); return; }
      const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
      const spread = Math.max(...pts.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
      pose.target.set(c[0], c[1], c[2] + fit.size * 0.2);
      pose.zoom = Math.min(CLOSE_UP, Math.max(1, reach / (spread + fit.size * 1.1)));
      aim();
    },
    get yaw() { return pose.yaw; },
    set yaw(v) { pose.yaw = v; aim(); },
    dispose() { disposeTree(view.scene); },
  };
}
