// What the rule is doing, drawn in the scene (research note 18, B.6 and B.7): the picture carries
// what the numbers say. The world calls update() once per drawn state, after the kernel has been
// brought to that moment; everything here is a function of the live kernel state, the variables
// and the step's clock, so seeking back and forth shows the same thing.
//
//   createDynamics({ scene, libs, look, mats, paint, hex, world, seed }) ->
//     { root, update(state), markers, dispose() }
//
//   charge     a circuit's leads carry beads; their speed and their spacing follow each branch's
//              own current, so a branch with twice the current is visibly busier (harness.js leads)
//   links      the lasting effects of `emit` (steps/compile.js Link): `dashes` (a beam of dashes
//              from a light, as strong as the light's own glow), `stream` (a tube that grows from
//              one actor to another), `flow` (darts), `trail` (where an actor has just been)
//   reaction   molecules leave their crowd, break up over the catalyst and the same atoms come
//              out as the products (troupe.js); in a cut organelle protons pass its membrane one at a time (passage.js)
//   gas        particles flash where they strike the piston; heat is drawn going in from the hot
//              source and out to the cold sink while those are in contact (gasfx.js)
//   compare    for each actor of a `compare`: its value at the start of the step beside its value now
//   stands     a vessel standing on a flame gets a trivet, so it does not hang in the air

import * as THREE from 'three';
import { compile as compileExpr } from '../../core/util/expr.js';
import { createFlow } from '../fx/flow.js';
import { evaluate } from '../steps/compile.js';
import { flatten, liveRun } from '../steps/sim.js';
import { R_WIRE } from './harness.js';
import { createTroupe } from './troupe.js';
import { createGasFx } from './gasfx.js';
import { createQueueFx } from './queuefx.js';
import { createPassage } from './passage.js';

const LIGHTS = new Set(['sun', 'lamp', 'star', 'flame', 'bulb']);
const TRAIL_SECONDS = 2.4;
const TRAIL_POINTS = 32;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (u) => { const x = clamp01(u); return x * x * (3 - 2 * x); };

/** A value as the few characters a compare card has room for. Pure. */
export function compareText(x) {
  const a = Math.abs(x);
  if (!Number.isFinite(x)) return '-';
  const t = a >= 10000 ? `${+(x / 1000).toFixed(a >= 100000 ? 0 : 1)}K` : a >= 100 ? String(Math.round(x)) : a >= 10 ? String(+x.toFixed(1)) : String(+x.toFixed(2));
  return t.replace(/^(-?)0\./, '$1.');
}

/**
 * How wide a shaft of light is where it leaves its source and where it lands: narrower than its source's own disc
 * (round 5's shaft opened to three quarters of the sun and a third of the organelle, a yellow column over half the
 * frame, critic r5, 12). Pure. @param {{ min: number[], max: number[] }} from @param {{ min: number[], max: number[] }} to
 */
export function beamWidths(from, to) {
  const src = from.max[0] - from.min[0];
  const wide = Math.min(Math.min(to.max[0] - to.min[0], to.max[1] - to.min[1]) * 0.1, src * 0.2);
  return { wide, thin: Math.min(wide, src * 0.06) };
}

/** How many markers per length and how fast, for a share x (0..1) of the largest current in the net. Pure. */
export function beadPlan(x, size) {
  const k = clamp01(Math.abs(x));
  return { spacing: (size * 1.4) / (0.16 + 0.84 * k), speed: Math.sign(x) * size * (k > 1e-4 ? 2 + 20 * k ** 0.9 : 0) };
}

export function createDynamics({ scene, libs, look, mats, paint, hex, world, seed }) {
  const root = new THREE.Group();
  root.name = 'mu-scene-dynamics';
  const { unit } = world;
  const owned = [];
  const own = (x) => { owned.push(x); return x; };
  const kit = libs.kit;
  const assemble = libs.model.assemble;
  const actors = world.actors;
  const quantities = (scene.quantities ?? []).filter((q) => q && typeof q.id === 'string');
  const exprs = new Map();
  const evalExpr = (src, env) => {
    if (!exprs.has(src)) { try { exprs.set(src, compileExpr(src)); } catch { exprs.set(src, null); } }
    try { return Number(exprs.get(src)?.eval(env)); } catch { return NaN; }
  };
  const lifted = (id) => { const a = actors.get(id); return Boolean(a?.state && a.state.lift >= 0.75 && a.state.alpha > 0.3); };
  /** The first of the named anchors or sockets an actor has, in world coordinates; else its centre. */
  const spot = (id, names) => {
    const a = actors.get(id);
    if (!a) return null;
    for (const n of names) {
      const p = a.model.anchors?.[n] ?? a.model.sockets?.[n]?.at;
      if (p) return world.toWorld(id, [p])[0];
    }
    return world.centreOf(id);
  };
  const solidOf = (name, parts) => {
    const model = assemble(name, { parts: parts.map((p) => ({ strokes: [], silhouette: false, ...p, solid: p.solid.geometry ?? p.solid })) }, paint);
    own(model.geometry);
    return model;
  };

  // ---------------------------------------------------------------- charge on a circuit's leads
  const beads = createFlow(look, { unit, shape: 'bead', max: 200 });
  const darts = createFlow(look, { unit, max: 160 });
  root.add(beads.object, darts.object);
  const beadSize = R_WIRE * 3.3;
  let lastT = null;
  let lastIndex = -1;

  /** The path charge takes through a part of the net: in at terminal a, over the body, out at b (the prop's `run` path). */
  const through = (a) => {
    const run = a.model.paths?.run;
    if (!run || run.length < 2 || a.model.leads) return null;
    const top = a.box.max[2] + beadSize * 0.55;
    return world.toWorld(a.id, run.map((p, i) => (i === 0 || i === run.length - 1 ? p : [p[0], p[1], top])));
  };

  function drawCharge(values) {
    const net = Array.isArray(scene.rule?.net?.parts) ? scene.rule.net.parts : [];
    // one scale for the whole net: a branch with half the current has half the traffic, on its leads and through its part
    let top = 0;
    for (const q of net) top = Math.max(top, Math.abs(Number(values[`${q.id}.I`]) || 0));
    let wired = false;
    for (const a of actors.values()) {
      const leads = a.model.leads;
      if (!leads) continue;
      wired = wired || lifted(a.id);
      a.leadPaths ??= leads.map((l) => world.toWorld(a.id, l.path));
      const on = lifted(a.id);
      for (const l of leads) top = Math.max(top, Math.abs(Number(values[l.value]) || 0));
      leads.forEach((l, i) => {
        const x = top > 1e-12 ? ((Number(values[l.value]) || 0) * l.sign) / top : 0;
        const plan = beadPlan(x, beadSize);
        beads.set(`${a.id}/${i}`, { points: a.leadPaths[i], speed: on ? plan.speed : 0, spacing: plan.spacing, size: beadSize, tone: 'accent', still: on });
      });
    }
    // through each part: the beads cross a resistor at that resistor's own current, so two branches are seen to differ
    for (const q of net) {
      const a = actors.get(q.id);
      if (!a || q.kind === 'cell') continue;
      const on = wired && lifted(q.id) && a.state.lift >= 1;
      if (on && !a.throughPath) a.throughPath = through(a) ?? false;
      if (!a.throughPath) continue;
      const x = top > 1e-12 ? (Number(values[`${q.id}.I`]) || 0) / top : 0;
      const plan = beadPlan(x, beadSize);
      beads.set(`through/${q.id}`, { points: a.throughPath, speed: on ? plan.speed : 0, spacing: plan.spacing, size: beadSize, tone: 'accent', still: on && Math.abs(x) > 1e-4 });
    }
  }

  // ---------------------------------------------------------------- links: dashes, stream, flow, trail
  const beamGeo = own(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true));
  beamGeo.rotateX(Math.PI / 2); // along +z, from z = -0.5 to 0.5
  const beams = new Map();
  const streams = new Map();
  const trails = new Map();
  const v3 = new THREE.Vector3();
  const up = new THREE.Vector3(0, 0, 1);
  const q4 = new THREE.Quaternion();

  function ends(link) {
    const a = actors.get(link.from);
    const b = actors.get(link.to);
    if (!a || !b) return null;
    const A = spot(link.from, ['centre', 'heart', 'bulb', 'out', 'tip']);
    const B = spot(link.to, ['light', 'inside', 'in', 'top']);
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const l = Math.hypot(d[0], d[1], d[2]);
    if (l < 1e-6) return null;
    // leave the source's own body before the effect starts
    const skip = Math.min(l * 0.4, Math.min(a.box.max[0] - a.box.min[0], a.box.max[2] - a.box.min[2]) * 0.3);
    return { A: [A[0] + (d[0] / l) * skip, A[1] + (d[1] / l) * skip, A[2] + (d[2] / l) * skip], B, length: l - skip, dir: d.map((c) => c / l), from: a, to: b };
  }
  /** How strongly a source is acting: the level of its glow, heat or speed channel, when a quantity drives one. */
  const strengthOf = (a) => clamp01(a.levels?.glow ?? a.levels?.heat ?? a.levels?.speed ?? 1);

  function drawLinks(clock) {
    const live = new Set();
    for (const link of clock.step.links ?? []) {
      const key = `${link.fx}/${link.from}/${link.to ?? ''}`;
      const since = clock.t - link.at;
      if (link.fx === 'trail') { if (since > 0 && lifted(link.from)) { live.add(key); drawTrail(key, link, clock); } continue; }
      if (since <= 0 || !lifted(link.from) || !lifted(link.to)) continue;
      // the eye is inside the source (point of view, its body hidden): its own beam would wash the whole view
      if (actors.get(link.from)?.bodyMode === 'hidden') continue;
      const e = ends(link);
      if (!e) continue;
      const strength = strengthOf(e.from) * ease(since / 0.5);
      if (strength < 0.02) continue;
      live.add(key);
      const tone = e.from.spec.p?.tone ?? 'accent';
      if (link.fx === 'dashes') {
        const { thin, wide } = beamWidths(e.from.box, e.to.box);
        if (LIGHTS.has(e.from.spec.prop)) drawBeam(key, e, thin, wide, strength, tone);
        // three lanes of dashes inside the beam: more of them, and faster, as the source strengthens
        const side = v3.set(e.dir[0], e.dir[1], e.dir[2]).cross(up).normalize().toArray();
        [-1, 0, 1].forEach((lane, i) => {
          const off = (r) => side.map((c) => c * lane * r * 0.55);
          const [o0, o1] = [off(thin), off(wide)];
          darts.set(`${key}/${i}`, {
            points: [[e.A[0] + o0[0], e.A[1] + o0[1], e.A[2] + o0[2]], [e.B[0] + o1[0], e.B[1] + o1[1], e.B[2] + o1[2]]],
            speed: unit * (14 + 34 * strength), spacing: unit * (5 + 16 * (1 - strength)), size: unit * (1.1 + 0.9 * strength), tone, style: 'dash', from: 0, to: ease(since / 0.6),
          });
        });
      } else if (link.fx === 'stream') {
        const grown = ease(since / 0.8);
        const path = drawStream(key, e, grown, 0.35 + 0.4 * strength, tone);
        darts.set(`${key}/0`, { points: path, speed: unit * (10 + 24 * strength), spacing: unit * 7, size: unit * 1.3, tone: 'paper-lit', style: 'dash', from: 0, to: grown });
      } else {
        darts.set(`${key}/0`, { points: [e.A, e.B], speed: unit * (10 + 30 * strength), spacing: unit * (5 + 10 * (1 - strength)), size: unit * 1.5, tone, style: 'dart', from: 0, to: ease(since / 0.6) });
      }
    }
    for (const [key, m] of beams) m.visible = live.has(key);
    for (const [key, st] of streams) { const on = live.has(key); st.mesh.visible = on && st.shown > 0; st.rim.visible = st.mesh.visible; }
    for (const [key, tr] of trails) tr.line.visible = live.has(key);
    for (const k of [...linkKeys]) if (!live.has(k.split('/').slice(0, 3).join('/'))) { darts.remove(k); linkKeys.delete(k); }
    return live.size;
  }
  const linkKeys = new Set();
  const dartSet = darts.set.bind(darts);
  darts.set = (key, spec) => { linkKeys.add(key); dartSet(key, spec); };

  function drawBeam(key, e, r0, r1, strength, tone) {
    let m = beams.get(key);
    if (!m) {
      // a shaft of light: the one translucent thing here, drawn after the solids and never written to depth
      m = new THREE.Mesh(beamGeo, own(new THREE.MeshBasicMaterial({ color: hex[tone] ?? hex.c, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
      m.raycast = () => {}; m.renderOrder = 3; m.frustumCulled = false;
      root.add(m);
      beams.set(key, m);
    }
    const r = (r0 + r1) / 2 * (0.55 + 0.45 * strength);
    m.position.set((e.A[0] + e.B[0]) / 2, (e.A[1] + e.B[1]) / 2, (e.A[2] + e.B[2]) / 2);
    m.quaternion.copy(q4.setFromUnitVectors(up, v3.set(e.dir[0], e.dir[1], e.dir[2])));
    m.scale.set(r, r, e.length);
    m.material.opacity = 0.08 + 0.3 * strength;
  }

  function drawStream(key, e, grown, thick, tone) {
    let st = streams.get(key);
    const mid = [(e.A[0] + e.B[0]) / 2, (e.A[1] + e.B[1]) / 2, Math.max(e.A[2], e.B[2]) + Math.hypot(e.B[0] - e.A[0], e.B[1] - e.A[1]) * 0.22];
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...e.A), new THREE.Vector3(...mid), new THREE.Vector3(...e.B));
    const sig = [...e.A, ...e.B, thick].map((x) => x.toFixed(2)).join();
    if (!st || st.sig !== sig) {
      if (st) { root.remove(st.mesh, st.rim); st.mesh.geometry.dispose(); }
      const geo = new THREE.TubeGeometry(curve, 28, unit * 0.9 * thick, 7, false).toNonIndexed();
      geo.deleteAttribute('uv');
      geo.setAttribute('hn', geo.getAttribute('normal').clone());
      const mesh = new THREE.Mesh(geo, st?.mesh.material ?? own(new THREE.MeshBasicMaterial({ color: hex[tone] ?? hex.b })));
      const rim = new THREE.Mesh(geo, look.materials.hull);
      for (const o of [mesh, rim]) { o.raycast = () => {}; o.frustumCulled = false; }
      root.add(mesh, rim);
      st = { mesh, rim, sig, total: geo.getAttribute('position').count, shown: 0, path: curve.getPoints(28).map((p) => [p.x, p.y, p.z + unit * 0.9 * thick]) };
      streams.set(key, st);
    }
    st.shown = Math.floor((st.total * clamp01(grown)) / 42) * 42; // whole rings of the tube
    st.mesh.geometry.setDrawRange(0, st.shown);
    return st.path;
  }

  function drawTrail(key, link, clock) {
    let tr = trails.get(key);
    if (!tr) {
      const geo = own(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
      const line = new THREE.Line(geo, own(new THREE.LineDashedMaterial({ color: hex.accent, dashSize: unit * 1.6, gapSize: unit })));
      line.frustumCulled = false; line.raycast = () => {};
      root.add(line);
      tr = { line };
      trails.set(key, tr);
    }
    // where the actor was over the last moments of this step: a pure function of the step's clock
    const a = actors.get(link.from);
    const attr = tr.line.geometry.getAttribute('position');
    const t0 = Math.max(link.at, clock.t - TRAIL_SECONDS);
    for (let i = 0; i < TRAIL_POINTS; i += 1) {
      const t = t0 + ((clock.t - t0) * i) / (TRAIL_POINTS - 1);
      const p = evaluate(clock.step, t).actors[link.from]?.pos ?? a.home.pos;
      attr.setXYZ(i, p[0] + a.centre[0], p[1] + a.centre[1], p[2] + a.centre[2]);
    }
    attr.needsUpdate = true;
    tr.line.computeLineDistances();
  }

  // ---------------------------------------------------------------- compare: a card that says "was" and "now"
  // For each compared actor a small card stands on the ground beside it, facing the reader: the value at the start
  // of the step as a pale bar marked WAS, the value now as a coloured bar marked NOW, each with its number.
  // (Round 2: two unlabelled blocks floated over the actor and read as nothing.)
  const COMPARE_MAX = 4;
  const pair = solidOf('compare', Array.from({ length: COMPARE_MAX }, (_, i) => [
    { id: `board${i}`, material: 'paper', tone: null, solid: kit.box(1, 1, 1) },
    { id: `was${i}`, material: 'stone', tone: null, solid: kit.box(1, 1, 1) },
    { id: `now${i}`, material: 'cloth', tone: 'accent', solid: kit.box(1, 1, 1) },
    { id: `foot${i}`, material: 'wood', tone: null, solid: kit.box(1, 1, 1) },
  ]).flat());
  const pairMesh = new THREE.Mesh(pair.geometry, mats.toon);
  const pairHull = new THREE.Mesh(pair.geometry, mats.hull);
  for (const o of [pairMesh, pairHull]) { o.raycast = () => {}; o.frustumCulled = false; o.visible = false; }
  const INK_MAX = 420;
  const inkGeo = own(new THREE.BoxGeometry(1, 1, 1));
  const ink = new THREE.InstancedMesh(inkGeo, own(new THREE.MeshBasicMaterial({ color: hex.ink })), INK_MAX);
  ink.count = 0; ink.frustumCulled = false; ink.raycast = () => {};
  root.add(pairMesh, pairHull, ink);
  own({ dispose: () => ink.dispose() });
  const before = new Map(); // step index -> values at its start
  const hide = new THREE.Matrix4().makeScale(0, 0, 0);
  // a card turns on the spot to face the reader (face() is told where the camera is): its parts are set in the card's own frame
  const card = new THREE.Matrix4();
  const eyeAt = [0, -1e6];
  const box = (x, y, z, w, d, h) => card.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeScale(w, d, Math.max(h, 1e-4)));
  /** The quantity a compared actor is judged by: the first shown on it. */
  const measureOf = (id) => quantities.find((q) => q.show?.on === id) ?? null;
  let inkSig = '';
  const mi = new THREE.Matrix4();
  const mr = new THREE.Matrix4();
  /** Letters as ink: every stroke of the kit's alphabet is one thin bar on the card's face. */
  const write = (text, x, y, z, size, thick) => {
    for (const line of kit.textStrokes(text, 0, 0, size)) {
      for (let i = 0; i < line.length - 1 && ink.count < INK_MAX; i += 1) {
        const [a, b] = [line[i], line[i + 1]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        mi.copy(card).multiply(mr.makeTranslation(x + (a[0] + b[0]) / 2, y, z + (a[1] + b[1]) / 2)).multiply(mr.makeRotationY(-Math.atan2(b[1] - a[1], b[0] - a[0]))).multiply(mr.makeScale(len + thick, thick * 0.6, thick));
        ink.setMatrixAt(ink.count, mi);
        ink.count += 1;
      }
    }
  };

  function drawCompare(clock, values) {
    const who = (clock.step.compared ?? []).filter((id) => lifted(id) && measureOf(id)).slice(0, COMPARE_MAX);
    const was = before.get(clock.index);
    const on = who.length > 0 && Boolean(was);
    pairMesh.visible = on; pairHull.visible = on; ink.visible = on;
    if (!on) { inkSig = ''; return; }
    const grow = ease((clock.t - 0.2) / 0.5);
    const rows = who.map((id) => { const q = measureOf(id); return { id, a: Number(was[q.id]) || 0, b: Number(values[q.id]) || 0 }; });
    const top = Math.max(1e-12, ...rows.flatMap((r) => [Math.abs(r.a), Math.abs(r.b)]));
    const H = world.span * 0.06; // the height of a full bar
    const taken = [];
    const w = H * 0.34;
    const sig = rows.map((r) => `${r.id}:${compareText(r.a)}:${compareText(r.b)}:${grow.toFixed(2)}:${world.boxOf(r.id).min.map((c) => c.toFixed(2)).join()}`).join('|') + eyeAt.map((c) => (c / (world.span * 0.2)).toFixed(0)).join();
    const redraw = sig !== inkSig;
    if (redraw) { inkSig = sig; ink.count = 0; }
    for (let i = 0; i < COMPARE_MAX; i += 1) {
      const r = rows[i];
      if (!r) { for (const p of ['board', 'was', 'now', 'foot']) pair.pose(`${p}${i}`, hide); continue; }
      const b = world.boxOf(r.id);
      // on the ground in front of the actor, facing the reader; two cards never stand in one place
      const [W, T] = [w * 4.2, w * 0.16];
      let [x, y, z] = [(b.min[0] + b.max[0]) / 2, b.min[1] - w * 2.6, unit * 0.2];
      while (taken.some((c) => Math.abs(c[0] - x) < W * 1.1 && Math.abs(c[1] - y) < w * 3)) x += W * 1.15;
      taken.push([x, y]);
      card.makeTranslation(x, y, 0).multiply(mr.makeRotationZ(Math.atan2(eyeAt[0] - x, -(eyeAt[1] - y))));
      [x, y] = [0, 0];
      const base = z + H * 0.42;
      pair.pose(`foot${i}`, box(x, y, z, W * 1.06, w * 1.1, w * 0.16));
      pair.pose(`board${i}`, box(x, y + T, z + w * 0.16, W, T, H * 1.86));
      pair.pose(`was${i}`, box(x - w * 0.95, y - T * 0.2, base, w, T * 1.4, (Math.abs(r.a) / top) * H * grow));
      pair.pose(`now${i}`, box(x + w * 0.95, y - T * 0.2, base, w, T * 1.4, (Math.abs(r.b) / top) * H * grow));
      if (!redraw) continue;
      const face = y - T * 0.62;
      const th = H * 0.03;
      write('WAS', x - w * 0.95, face, z + H * 0.24, H * 0.17, th);
      write('NOW', x + w * 0.95, face, z + H * 0.24, H * 0.17, th);
      write(compareText(r.a), x - w * 0.95, face, base + (Math.abs(r.a) / top) * H * grow + H * 0.16, H * 0.16, th);
      write(compareText(r.b), x + w * 0.95, face, base + (Math.abs(r.b) / top) * H * grow + H * 0.16, H * 0.16, th);
    }
    if (redraw) ink.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- stands: a trivet under what rests on a flame
  const stands = [];
  for (const a of actors.values()) {
    const host = typeof a.spec.at === 'string' && a.spec.at.startsWith('on:') ? actors.get(a.spec.at.slice(3)) : null;
    if (!host || !['flame', 'heater'].includes(host.spec.prop)) continue;
    const top = a.home.pos[2];
    if (!(top > unit * 4)) continue;
    const r = Math.min(a.footprint.w, a.footprint.d) * 0.46;
    const legs = [0, 1, 2].map((k) => { const ang = (k * 2 * Math.PI) / 3 + Math.PI / 6; return kit.tube([[Math.cos(ang) * r * 1.25, Math.sin(ang) * r * 1.25, 0], [Math.cos(ang) * r, Math.sin(ang) * r, top - 0.012]], 0.022, { radial: 6 }); });
    const model = solidOf(`stand/${a.id}`, [{ id: 'ring', material: 'iron', tone: null, solid: kit.join(kit.torus(r, 0.024, { radial: 6, seg: 28 }).at(0, 0, top - 0.024), ...legs) }]);
    const mesh = new THREE.Mesh(model.geometry, a.solidMat);
    const hull = new THREE.Mesh(model.geometry, a.hullMat);
    for (const o of [mesh, hull]) { o.raycast = () => {}; o.frustumCulled = false; }
    const g = new THREE.Group();
    g.position.set(a.home.pos[0], a.home.pos[1], 0);
    g.add(mesh, hull);
    root.add(g);
    stands.push({ g, a });
  }

  const troupe = scene.rule?.kernel === 'reaction' ? createTroupe({ scene, libs, mats, paint, world, seed, own, solidOf }) : null;
  const gasfx = scene.rule?.kernel === 'particles' ? createGasFx({ scene, hex, world, darts: { set: dartSet }, own }) : null;
  const queuefx = scene.rule?.kernel === 'queue' ? createQueueFx({ scene, world }) : null;
  if (queuefx) root.add(queuefx.root);
  if (troupe) root.add(troupe.root);
  const passage = troupe ? createPassage({ scene, world, libs, mats, solidOf, own }) : null;
  if (passage) root.add(passage.root);
  if (gasfx) root.add(gasfx.root);

  return {
    root,
    /** Draw everything for the state the world has just been given (after the kernel was brought to it). */
    update(state) {
      const clock = state?.clock;
      if (!clock) return;
      const run = liveRun(scene.rule?.wire);
      const out = run ? run.values() : {};
      const values = flatten(out, state.vars ?? {}, scene.rule?.wire ?? {});
      for (const q of quantities) if (typeof q.expr === 'string') values[q.id] = evalExpr(q.expr, values);
      if (clock.index !== lastIndex || !before.has(clock.index) || clock.t <= 1e-9) { if (clock.t <= 0.05 || !before.has(clock.index)) before.set(clock.index, { ...values }); }
      // markers move with the step's clock; a jump (a seek, a new step) sets them, it does not sweep them
      const dt = lastT !== null && clock.index === lastIndex ? clock.t - lastT : 0;
      lastT = clock.t; lastIndex = clock.index;
      drawCharge(values);
      drawLinks(clock);
      gasfx?.update(run, clock);
      troupe?.update(run, clock);
      passage?.update(run);
      queuefx?.update(run, clock);
      if (dt > 0 && dt < 0.5) { beads.advance(dt); darts.advance(dt); }
      beads.update();
      darts.update();
      drawCompare(clock, values);
      for (const s of stands) { const k = ease(((s.a.state?.lift ?? 0) - 0.55) / 0.4) * (s.a.state?.alpha ?? 1); s.g.visible = k > 0.02; s.g.scale.set(1, 1, Math.max(k, 1e-3)); }
    },
    /** Where the camera stands (world.frame tells it): what must be read turns to face it. */
    face(camera) { eyeAt[0] = camera.position.x; eyeAt[1] = camera.position.y; },
    get markers() { return beads.count + darts.count; },
    dispose() {
      beads.dispose(); darts.dispose(); troupe?.dispose(); passage?.dispose(); gasfx?.dispose(); queuefx?.dispose();
      for (const st of streams.values()) st.mesh.geometry.dispose();
      for (const o of owned) o.dispose?.();
      root.clear();
    },
  };
}
