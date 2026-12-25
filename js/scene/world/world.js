// The world of one scene (research note 18, B.3, B.5, C.1): the page on the floor, the place
// round it, and one actor per spec entry, built once from the prop library. An actor is
//
//   group (pose)  >  body (squash, generic scale channels)  >  solid mesh + ink hull (one geometry: js/scene/props/model.js)
//                 >  ribbons: every feature stroke of the prop in one buffer (lift/ribbons.js)
//
// so a prop costs three draw calls. The world holds no time: apply(state) sets every actor from
// the plain state object that steps/compile.js evaluates, so a frame is a pure function of
// (step, t, variables).

import * as THREE from 'three';
import { stream } from '../../core/util/rng.js';
import { modelFor, toPoint } from './adapt.js';
import { resolveAll, resolveOne } from './layout.js';
import { createRibbonBase, ribbonGeometry } from '../lift/ribbons.js';
import { liftPhases } from '../lift/phases.js';
import { buildGround } from './ground.js';
import { silhouetteLines } from '../lift/silhouette.js';
import { buildHarness, terminalSocket } from './harness.js';
import { isCrowd, planCluster, planRack, laneSlots, roomSlots, planTally, crowdSpan, countSize, crowdShadowBox, tallyTilt, CROWD_MAX, TALLY_FROM, RACK_FROM } from './crowd.js';
import { sketchInk, riseInPlace, shadowPose, partBoxes, poseBox, sampleVertices, SAMPLE_MOST } from './shade.js';
import { createDynamics } from './dynamics.js';
import { isGate, gateSpot } from './passage.js';
import { HANGING, shineTarget, hangOver } from './hang.js';
import { tallyOf } from '../props/round6.js';
import { liftAt } from '../steps/compile.js';

/** Where particle i of a gas stands in its vessel: across the bore by the kernel, in depth by a fixed seeded share (the kernel is flat). */
export function gasSpot(bore, along, across, i) {
  const X = (across * 2 - 1) * bore.r * 0.9;
  const depth = Math.sin(i * 39.3467 + 1.7) * Math.sqrt(Math.max(0, (bore.r * 0.9) ** 2 - X * X));
  return [X, depth, bore.z0 + (bore.z1 - bore.z0) * along];
}

const CROWD_SHADE = 0.6; // a free crowd is mostly air: its contact shadow is the pool under its middle, not a disc as wide as the whole of it
const INNER = /lumen|inside|interior|proton/i; // what is `in:` a cut organelle and named for its inner compartment stands there
const PALE_MOST = 0.45; // how far towards the paper a body that is pointed away from is washed
const DIM_KEEP = 0.25; // `point` leaves the others at a quarter of their ink (B.7)
const RIBBON_BUDGET = 4400; // per actor; nine actors stay under the 40,000 of D.7
const SPIN_TICKS = 8; // how often a turning rotor is moved and its strokes drawn again, per second of the step
const SPIN_RATE = 2.4; // radians a second at full speed

/** A clone of a shared scene material with its own `fade`, everything else still shared. */
function ownFade(material, sharedUniforms) {
  const m = material.clone();
  for (const key of Object.keys(sharedUniforms)) if (key !== 'fade' && key !== 'pale') m.uniforms[key] = sharedUniforms[key];
  m.uniforms.fade = { value: 1 };
  m.uniforms.pale = { value: 0 };
  return m;
}

/** The cutaway variant of the toon program: the same shader with three's clipping chunks let in. */
function withClipping(material) {
  const vs = material.vertexShader;
  const fs = material.fragmentShader;
  if (!vs.includes('gl_Position = projectionMatrix * vp;') || !fs.includes('void main() {')) return null;
  const m = material.clone();
  m.uniforms = material.uniforms; // one actor, one set of values
  m.vertexShader = vs.replace('void main() {', '#include <clipping_planes_pars_vertex>\nvoid main() {')
    .replace('gl_Position = projectionMatrix * vp;', 'gl_Position = projectionMatrix * vp;\n  vec4 mvPosition = vp;\n  #include <clipping_planes_vertex>');
  m.fragmentShader = fs.replace('void main() {', '#include <clipping_planes_pars_fragment>\nvoid main() {\n  #include <clipping_planes_fragment>');
  m.clipping = true;
  return m;
}

/**
 * @param {object} o
 * @param {object} o.scene mu-scene/1
 * @param {object} o.libs from adapt.loadLibs (kit, model, materials, props, places, layout)
 * @param {object} o.look the shared look (js/stage/look.js): renderer, blob shadows
 * @param {object} o.mats createSceneMaterials(tokens) of js/scene/materials.js
 * @param {(material: string, tone?: string) => object} o.paint painter(tokens)
 * @param {object} o.hex token colours by name
 * @param {string} o.seed identity for seeded strokes
 * @returns {object} the world (see the header of js/scene/index.js)
 */
export function buildWorld({ scene, libs, look, mats, paint, hex, seed }) {
  const root = new THREE.Group();
  root.name = 'mu-scene-world';
  const ribbonBase = createRibbonBase({ ink: hex.ink, tip: hex.accent });
  const faults = [];
  const actors = new Map();
  const owned = []; // geometries and materials this world made and must dispose

  // ---- build every actor once
  // the stretch of each quantity drawn across a channel (Quantity.show.span), by actor: a chart numbers its axis by it
  const spansOf = {};
  for (const q of scene.quantities ?? []) if (q?.show?.on && Array.isArray(q.show.span)) (spansOf[q.show.on] ??= {})[q.show.as] = q.show.span;
  for (const spec0 of scene.actors ?? []) {
    // one molecule standing for "some sugar" is never drawn bigger than half the largest other thing (crowd.js countSize)
    const capped = countSize(spec0, scene.actors);
    const spec = capped === null ? spec0 : { ...spec0, p: { ...(spec0.p ?? {}), size: capped } };
    // a document or vessel the scene counts is a rack of countable members (props/round6.js), not one sheet or one jar
    const tally = tallyOf(spec, scene.quantities);
    try {
      const model = modelFor(libs, spansOf[spec.id] || tally ? { ...spec, p: { ...(spec.p ?? {}), spans: spansOf[spec.id], tally } } : spec, paint, `${seed}/${spec.id}`);
      if (!model) { faults.push({ code: spec.prop === 'relief' ? 'actor-undepicted' : 'prop-unknown', actor: spec.id, message: `No builder for prop "${spec.prop}"` }); continue; }
      actors.set(spec.id, { id: spec.id, name: spec.name ?? spec.id, spec, model });
    } catch (err) {
      faults.push({ code: 'prop-failed', actor: spec.id, message: err instanceof Error ? err.message : String(err) });
    }
  }

  // ---- where everything stands
  const shapes = {};
  const hostOf = (spec, word) => (typeof spec.at === 'string' && spec.at.startsWith(`${word}:`) ? spec.at.slice(word.length + 1) : null);
  // what is `in:` a host with a room (a cut organelle) shares its places out, left to right in spec order
  const roomBand = (a, hostId) => {
    const inner = INNER.test(`${a.spec.name ?? ''} ${a.id}`);
    const kids = [...actors.values()].filter((b) => hostOf(b.spec, 'in') === hostId && !INNER.test(`${b.spec.name ?? ''} ${b.id}`));
    return { inner, band: Math.max(0, kids.indexOf(a)), bands: Math.max(1, kids.length) };
  };
  function measure(a) {
    const b = a.model.bounds;
    a.box = { min: b.min.toArray(), max: b.max.toArray() };
    let w = a.model.footprint?.w ?? b.max.x - b.min.x;
    let d = a.model.footprint?.d ?? b.max.y - b.min.y;
    a.unitCentre = [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
    a.unitSize = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);
    a.crowd = null;
    if (isCrowd(a.spec)) {
      const n = Math.min(CROWD_MAX, Math.round(a.spec.p.count));
      const host = actors.get(hostOf(a.spec, 'in'));
      if (host?.model.bore) {
        // a gas in a vessel: the kernel says where each particle is (world.fill)
        const r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
        a.crowd = { n, shown: n, host: host.id, k: Math.min(1, (host.model.bore.r * 0.075) / Math.max(r, 1e-6)), slots: null, along: null, across: null, dirty: true, spread: -1 };
      } else if (host?.model.lane) {
        // what waits in a lane stands in it, one behind another from the head (crowd.js laneSlots)
        const plan = laneSlots(n, host.model.lane, { w: b.max.x - b.min.x, d: b.max.y - b.min.y, h: b.max.z - b.min.z });
        a.crowd = { n, shown: n, host: null, lane: host.id, k: plan.k, slots: plan.slots, step: host.model.lane.step, shift: 0, dirty: true, spread: -1 };
        a.box = plan.box;
        w = plan.box.max[0] - plan.box.min[0];
        d = plan.box.max[1] - plan.box.min[1];
        host.model.set('count', 0); // the lane's own stand-ins give way to the real ones
      } else if (host?.model.room) {
        // inside a cut organelle: each member on a place of the room, the crowd's own share of it
        const { inner, band, bands } = roomBand(a, host.id);
        const plan = roomSlots(n, host.model.room, { w: b.max.x - b.min.x, d: b.max.y - b.min.y, h: b.max.z - b.min.z }, band, bands, inner);
        a.crowd = { n, shown: n, host: null, room: host.id, k: plan.k, slots: plan.slots, dirty: true, spread: -1 };
        a.box = plan.box;
        w = plan.box.max[0] - plan.box.min[0];
        d = plan.box.max[1] - plan.box.min[1];
      } else {
        // a large count is laid out in rows of ten; a handful floats or lies in a loose cluster
        const unitBox = { w, d, h: b.max.z - b.min.z };
        // from RACK_FROM up a counted crowd stands in rows on the floor (a rack), so it is counted, not seen as a heap
        const counted = a.spec.prop !== 'atom';
        const plan = n >= TALLY_FROM && counted ? planTally(n, unitBox) : n >= RACK_FROM && counted ? planRack(n, unitBox, 1.3, 0.7) : planCluster(n, unitBox, stream(`${seed}/${a.id}/crowd`).next, a.spec.prop === 'molecule');
        a.crowd = { n, shown: n, host: null, k: plan.k, slots: plan.slots, reach: plan.reach, unitW: Math.max(w, d) * plan.k, tilt: tallyTilt(a.spec, n), ranked: counted && n >= RACK_FROM, dirty: true, spread: -1 };
        a.box = { min: [b.min.x * plan.k - plan.r, b.min.y * plan.k - plan.r, b.min.z * plan.k], max: [b.max.x * plan.k + plan.r, b.max.y * plan.k + plan.r, b.max.z * plan.k + plan.lift] };
        w = plan.r * 2 + w * plan.k;
        d = plan.r * 2 + d * plan.k;
      }
    }
    a.footprint = { w, d, r: Math.hypot(w, d) / 2 };
    const sockets = {};
    for (const [name, s] of Object.entries(a.model.sockets ?? {})) { const pos = toPoint(s); if (pos) sockets[name] = { pos, rot: 0 }; }
    shapes[a.id] = { footprint: a.footprint, height: a.box.max[2], sockets, box: a.box };
  }
  for (const a of actors.values()) measure(a);
  const specs = [...actors.values()].map((a) => a.spec);
  // a circuit's wires are laid between the props afterwards: they take no place of their own
  const wireId = [scene.rule?.wire?.wires ?? []].flat()[0];
  const netted = Boolean(wireId && actors.has(wireId) && Array.isArray(scene.rule?.net?.parts));
  const placed = netted ? specs.filter((sp) => sp.id !== wireId).map((sp) => (hostOf(sp, 'on') === wireId || hostOf(sp, 'in') === wireId ? { ...sp, at: 'centre' } : sp)) : specs;
  let homes = null;
  if (typeof libs.layout?.resolvePlaces === 'function') {
    // js/core/scene/places.js works in a y-up frame (z towards the reader): [x, y, z] there is [x, -z, y] here
    try {
      const footprints = Object.fromEntries(Object.entries(shapes).map(([id, sh]) => [id, { w: sh.footprint.w, d: sh.footprint.d, h: sh.height }]));
      const got = libs.layout.resolvePlaces({ ...scene, actors: placed.map((sp) => (sp.p?.size ? { ...sp, p: { ...sp.p, size: 1 } } : sp)) }, { footprints });
      homes = {};
      for (const sp of placed) {
        const q = got?.places?.[sp.id];
        if (q && Number.isFinite(q.x) && Number.isFinite(q.z)) homes[sp.id] = { pos: [q.x, -q.z, q.y ?? 0], rot: q.rot ?? 0 };
      }
      if (netted) homes[wireId] = { pos: [0, 0, 0], rot: 0 };
      if (Object.keys(homes).length !== specs.length) homes = null;
    } catch (err) { faults.push({ code: 'layout-failed', message: err instanceof Error ? err.message : String(err) }); homes = null; }
  }
  if (!homes) homes = resolveAll(specs, shapes);
  for (const a of actors.values()) if (a.crowd?.lane && homes[a.crowd.lane]) homes[a.id] = { pos: homes[a.crowd.lane].pos.slice(), rot: homes[a.crowd.lane].rot ?? 0 };
  // a crowd in a room stands on the host's own places; one thing in a room stands on the first place of its share
  for (const a of actors.values()) {
    const host = actors.get(a.crowd?.room ?? hostOf(a.spec, 'in'));
    if (!host?.model.room || !homes[host.id] || !homes[a.id]) continue;
    const hp = homes[host.id].pos;
    if (a.crowd?.room) { homes[a.id] = { pos: hp.slice(), rot: 0 }; continue; }
    if (a.crowd) continue;
    const { inner, band, bands } = roomBand(a, host.id);
    // the gate a passage goes through (a synthase) stands where the passage leaves the membrane (passage.js)
    const gated = isGate(a.spec) ? gateSpot(host.model.room, host.model.paths?.passage) : null;
    const spot = gated ?? roomSlots(1, host.model.room, { w: a.footprint.w, d: a.footprint.d, h: a.box.max[2] }, band, bands, inner).slots[0];
    homes[a.id] = { pos: [hp[0] + spot[0], hp[1] + spot[1], hp[2] + spot[2]], rot: 0 };
  }
  // a gas in a vessel is where the vessel's bore is: that is what a shot on the gas frames, and where a label points
  for (const a of actors.values()) {
    const host = a.crowd?.host ? actors.get(a.crowd.host) : null;
    if (!host?.model.bore || !homes[host.id] || !homes[a.id]) continue;
    const off = homes[host.id].pos.map((c, i) => c - homes[a.id].pos[i]);
    const { r, z0, z1 } = host.model.bore;
    a.box = { min: [off[0] - r, off[1] - r, off[2] + z0], max: [off[0] + r, off[1] + r, off[2] + z1] };
  }

  // ---- a sun beside a cut organelle hangs over the organelle's back corner, where a shot of the organelle has it (hang.js)
  const areas = Object.fromEntries([...actors.values()].filter((a) => homes[a.id]).map((a) => [a.id, a.footprint.w * a.footprint.d]));
  for (const a of actors.values()) {
    if (!HANGING.includes(a.spec.prop) || !homes[a.id] || hostOf(a.spec, 'on') || hostOf(a.spec, 'in') || specs.some((sp) => hostOf(sp, 'on') === a.id || hostOf(sp, 'in') === a.id)) continue;
    const t = actors.get(shineTarget(scene, a.id, areas));
    const to = t?.model.room && homes[t.id] ? hangOver({ pos: homes[a.id].pos, box: a.box }, { pos: homes[t.id].pos, box: t.box }) : null;
    if (to) homes[a.id] = { pos: to, rot: homes[a.id].rot ?? 0 };
  }

  // ---- a circuit's wires are the net of its rule, laid between the props where they stand (harness.js)
  if (netted) {
    const terminal = (id, end) => {
      const t = id !== wireId && shapes[id] && homes[id] ? terminalSocket(shapes[id].sockets, end) : null;
      if (!t) return null;
      const size = actors.get(id).model.size ?? 1;
      const p = [t.at[0] + (t.shared ? (end === 'a' ? -0.08 : 0.08) * size : 0), t.at[1], t.at[2]];
      const [c, s] = [Math.cos(homes[id].rot ?? 0), Math.sin(homes[id].rot ?? 0)];
      return [homes[id].pos[0] + p[0] * c - p[1] * s, homes[id].pos[1] + p[0] * s + p[1] * c, homes[id].pos[2] + p[2]];
    };
    // a lead leaves its terminal away from the middle of its own prop, and passes under none
    const outward = (id, end) => {
      const at = terminal(id, end);
      if (!at) return null;
      const d = [at[0] - homes[id].pos[0], at[1] - homes[id].pos[1]];
      return Math.hypot(d[0], d[1]) > 0.04 ? d : [end === 'a' ? -1 : 1, 0];
    };
    const obstacles = [...actors.values()].filter((a) => a.id !== wireId && homes[a.id] && homes[a.id].pos[2] < 0.05 && hostOf(a.spec, 'on') !== wireId).map((a) => {
      const h = homes[a.id].pos;
      return { x0: h[0] + a.box.min[0], y0: h[1] + a.box.min[1], x1: h[0] + a.box.max[0], y1: h[1] + a.box.max[1] };
    });
    try {
      const built = buildHarness({ kit: libs.kit, parts: scene.rule.net.parts, terminal, outward, obstacles, ground: scene.rule.net.ground });
      if (built) {
        const a = actors.get(wireId);
        const model = libs.model.assemble('harness', built, paint, { size: 1 });
        model.flows = built.flows;
        model.leads = built.leads;
        if (built.forced > 0) faults.push({ code: 'lead-forced', message: `${built.forced} lead${built.forced === 1 ? '' : 's'} could not be routed round the props and run straight` });
        model.channels.speed = () => {};
        a.model.dispose?.();
        a.model = model;
        measure(a);
        homes[wireId] = { pos: [0, 0, 0], rot: 0 };
        // whoever stands on the wires stands on a lead, not on the middle of the board
        for (const sp of specs) if (hostOf(sp, 'on') === wireId) homes[sp.id] = { pos: [model.anchors.mid[0], model.anchors.mid[1], model.anchors.mid[2]], rot: 0 };
      }
    } catch (err) { faults.push({ code: 'harness-failed', message: err instanceof Error ? err.message : String(err) }); }
  }

  // ---- the ground: the page painted as the place's own floor, and the place round it (ground.js)
  const { page, unit, span, tallest, place, backdrop, wall, ribbonVertices: pageVertices } = buildGround({ scene, libs, mats, paint, seed, actors, homes, ribbonBase, root, faults, owned });

  // ---- meshes
  const underfoot = root.children.slice(); // the page, its rule and the place: what a host's own page may stand in for
  const shadows = look.shadows(actors.size);
  root.add(shadows);
  const ringGeo = new THREE.RingGeometry(0.9, 1, 48);
  owned.push(ringGeo);
  let ribbonVertices = pageVertices;
  let triangles = 0;
  let index = 0;
  for (const a of actors.values()) {
    const group = new THREE.Group();
    const body = new THREE.Group();
    group.name = `actor:${a.id}`;
    group.add(body);
    const solidMat = ownFade(mats.toon, mats.uniforms);
    const hullMat = ownFade(mats.hull, mats.uniforms);
    hullMat.uniforms.fade = solidMat.uniforms.fade;
    hullMat.uniforms.pale = solidMat.uniforms.pale;
    const cutMat = withClipping(solidMat);
    owned.push(solidMat, hullMat);
    if (cutMat) owned.push(cutMat);
    const mesh = a.crowd ? new THREE.InstancedMesh(a.model.geometry, solidMat, a.crowd.n) : new THREE.Mesh(a.model.geometry, solidMat);
    mesh.userData.actor = a.id;
    const hull = a.crowd ? new THREE.InstancedMesh(a.model.geometry, hullMat, a.crowd.n) : new THREE.Mesh(a.model.geometry, hullMat);
    if (a.crowd) { hull.instanceMatrix = mesh.instanceMatrix; mesh.count = 1; hull.count = 1; mesh.setMatrixAt(0, new THREE.Matrix4()); }
    hull.raycast = () => {};
    mesh.frustumCulled = false;
    hull.frustumCulled = false;
    body.add(mesh, hull);
    triangles += (a.model.triangles ?? 0) * (a.crowd?.n ?? 1);
    const { min, max } = a.box;
    const size = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: hex.accent, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    ring.visible = false;
    ring.raycast = () => {};
    owned.push(ring.material);
    root.add(ring, group);
    Object.assign(a, {
      group, body, mesh, hull, ring, solidMat, hullMat, cutMat, size, index, home: homes[a.id], ribbon: null, ribbonVersion: -1,
      centre: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
      plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), state: null, bodyMode: null, channelScale: [1, 1, 1], live: false,
      rides: actors.get(hostOf(a.spec, 'on'))?.model.carry ? hostOf(a.spec, 'on') : null, offset: [0, 0, 0],
    });
    inkActor(a);
    index += 1;
  }
  look.renderer.localClippingEnabled = true;

  /** (Re)build an actor's ribbons from its model's strokes as they stand now. */
  function inkActor(a) {
    const lines = a.model.strokeLines().map((l) => ({ points: l.pts, closed: false, w: 1, keep: 1 }));
    // the side lines of round forms, as the flat sketch sees them; an opaque part hands them to its hull once shaded
    const position = a.model.geometry.getAttribute('position').array;
    const cover = a.model.geometry.getAttribute('mt')?.array;
    for (const id of a.model.order ?? []) {
      const part = a.model.parts[id];
      if (part.hidden || part.vn === 0) continue;
      const glass = cover ? cover[part.v0 * 4 + 3] < 0.999 : false;
      for (const line of silhouetteLines(position, part.v0, part.vn)) lines.push({ points: line, closed: false, w: 1.15, keep: 0 });
    }
    const made = ribbonGeometry(lines, { size: a.size, rng: stream(`${seed}/${a.id}/ink`).next, budget: RIBBON_BUDGET });
    a.ribbonVersion = a.model.version;
    if (!made) return;
    if (a.ribbon) {
      ribbonVertices -= a.ribbon.userData.vertices;
      a.ribbon.geometry.dispose();
      a.ribbon.geometry = made.geometry;
    } else {
      a.ribbon = new THREE.Mesh(made.geometry, ribbonBase.material(a.box.min[1], unit * 0.25));
      a.ribbon.frustumCulled = false;
      a.ribbon.raycast = () => {};
      a.ribbon.renderOrder = 2;
      a.group.add(a.ribbon);
      owned.push(a.ribbon.material);
    }
    a.ribbon.userData.vertices = made.vertices;
    ribbonVertices += made.vertices;
  }

  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const qt = new THREE.Quaternion();
  const mode = { reduced: false, cheap: false };
  let clock = null; // { index, t, step } of the state last applied (steps/compile.js evaluate)
  let lastState = null;
  let dynamics = null;
  for (const a of actors.values()) { a.hosted = hostOf(a.spec, 'on') !== null || hostOf(a.spec, 'in') !== null; a.levels = {}; }

  /** Write the instance matrices of a crowd: from one unit at the origin out to every slot. */
  function layCrowd(a, spread) {
    const c = a.crowd;
    if (!c.dirty && c.spread === spread) return;
    c.dirty = false;
    c.spread = spread;
    const shown = spread <= 0 ? 1 : Math.max(0, Math.min(c.n, c.shown) - (c.hold ?? 0));
    const k = 1 + (c.k - 1) * spread;
    const u = a.unitCentre;
    let host = null;
    if (c.host) {
      const h = actors.get(c.host);
      const hp = h.state?.pos ?? h.home.pos;
      const p = a.state?.pos ?? a.home.pos;
      host = { x: hp[0] - p[0], y: hp[1] - p[1], z: hp[2] - p[2], bore: h.model.bore };
    }
    const lay = [Infinity, -Infinity, Infinity, -Infinity]; // where the members that are drawn stand (their shadow goes there)
    for (let i = 0; i < shown; i += 1) {
      let x; let y; let z; let yaw = 0;
      if (host) {
        const b = host.bore;
        const g = gasSpot(b, c.along ? c.along[i] : 0.3 + 0.3 * Math.sin(i * 78.233) ** 2, c.across ? c.across[i] : 0.5 + Math.sin(i * 12.9898) * 0.4, i);
        x = host.x + g[0] - u[0] * k; y = host.y + g[1] - u[1] * k; z = host.z + g[2] - u[2] * k;
      } else { const sl = c.slots[i]; x = sl[0]; y = sl[1]; z = sl[2]; yaw = sl[3]; if (c.lane && c.shift) { x += c.step[0] * c.shift; y += c.step[1] * c.shift; z += c.step[2] * c.shift; } }
      q4.setFromAxisAngle(s3.set(0, 0, 1), yaw * spread);
      // a tally of flat things (envelopes, cards) leans back in its rows, so its faces are seen from above and from the side
      if (c.tilt) q4.multiply(qt.setFromAxisAngle(s3.set(1, 0, 0), c.tilt * spread));
      m4.compose(v3.set(x * spread, y * spread, z * spread), q4, s3.set(k, k, k));
      a.mesh.setMatrixAt(i, m4);
      lay[0] = Math.min(lay[0], x * spread); lay[1] = Math.max(lay[1], x * spread); lay[2] = Math.min(lay[2], y * spread); lay[3] = Math.max(lay[3], y * spread);
    }
    c.lay = shown > 0 ? lay : null;
    a.mesh.count = shown;
    a.hull.count = shown;
    a.mesh.instanceMatrix.needsUpdate = true;
    a.mesh.boundingSphere = null;
    q4.identity();
  }

  /** The contact shadow under what an actor draws now; a free crowd's under the members that are there (crowdShadowBox). */
  function placeShadow(a) {
    const s = a.state;
    if (!s) return;
    const risen = s.lift >= 0.75;
    const box = risen ? crowdShadowBox(a.crowd, a.box) : null;
    const span = !box && a.crowd?.reach && risen ? crowdSpan(a.crowd, Math.min(a.crowd.n, a.crowd.shown) - (a.crowd.hold ?? 0)) * CROWD_SHADE : 0;
    const sp = shadowPose({ pos: [s.pos[0] + a.offset[0], s.pos[1] + a.offset[1], s.pos[2] + a.offset[2]], rot: s.rot, scale: s.scale, box: box ?? a.box, crowdSpan: span, hosted: a.hosted, unit });
    const sk = (a.shade ?? 0) * Math.sqrt(sp.k);
    m4.compose(v3.set(sp.x, sp.y, unit * 0.12), q4.setFromAxisAngle(s3.set(0, 0, 1), sp.rot), s3.set(sp.sx * sk, sp.sy * sk, 1));
    q4.identity();
    shadows.setMatrixAt(a.index, m4);
    shadows.instanceMatrix.needsUpdate = true;
  }

  function applyActor(a, s) {
    // raised by its own step while the scene stands (not by the lift off the plate): an object rises, not a wireframe
    const own = Boolean(clock) && !mode.flat && !mode.reduced && s.lift > 0 && s.lift < 1 && Math.abs(liftAt(clock.step, a.id, clock.t) - s.lift) < 0.02;
    const ph = own ? riseInPlace(liftPhases(s.lift, { ...mode, cheap: true }), s.lift) : liftPhases(s.lift, mode);
    a.state = s;
    a.live = ph.live;
    a.group.position.set(s.pos[0] + a.offset[0], s.pos[1] + a.offset[1], s.pos[2] + a.offset[2]);
    a.group.rotation.z = s.rot;
    a.group.scale.setScalar(Math.max(s.scale, 1e-4));
    const sq = ph.squash + s.squash;
    a.body.scale.set(a.channelScale[0] * (1 + sq * 0.6), a.channelScale[1] * (1 + sq * 0.6), a.channelScale[2] * (1 - sq));
    const keep = 1 - s.dim * (1 - DIM_KEEP);
    // the director may ask for a body to be hidden (the eye is inside it) or ghosted (it blocks the view)
    // a ghost the eye is inside would be a screen door over the whole view: it is not drawn at all
    const bodyMode = a.bodyMode === 'ghost' && a.eyeInside ? 'hidden' : a.bodyMode;
    // what a step points away from stays whole and is washed towards the paper (a ghost is for the camera only)
    const cover = ph.solid * s.alpha * (bodyMode === 'ghost' ? 0.22 : 1);
    a.solidMat.uniforms.pale.value = s.dim * PALE_MOST;
    a.body.visible = cover > 0.02 && bodyMode !== 'hidden';
    a.solidMat.uniforms.fade.value = cover;
    const cutting = s.cut > 0.001 && a.cutMat !== null && !a.model.open; // a prop that is open already keeps its own section
    a.mesh.material = cutting ? a.cutMat : a.solidMat;
    if (cutting) a.cutMat.clippingPlanes = [a.plane];
    a.hull.visible = !cutting;
    if (a.ribbon) {
      const u = a.ribbon.material.uniforms;
      u.uPen.value = ph.pen;
      u.uAll.value = s.lift >= 1 ? 1 : ph.all;
      // a body the camera hides or ghosts takes its lines with it (thin for a ghost, none for the eye's own body)
      // a drawing whose step has not come lies on the floor of a finished frame as a faint footprint (critic r3, 8)
      // but a drawing whose step has come and which only waits its turn in the staggered lift keeps its ink (else the page goes blank mid-lift)
      const due = Boolean(clock) && s.lift < 1 && liftAt(clock.step, a.id, clock.t) > 0;
      u.uAlpha.value = ph.ink * (s.lift > 0 ? Math.max(s.alpha, 0) : 1) * (1 - s.dim * 0.7) * (bodyMode === 'hidden' ? 0 : bodyMode === 'ghost' ? 0.25 : 1) * sketchInk(s.lift, mode.flat === true || due);
      u.uFrontOn.value = ph.front;
      u.uShaded.value = ph.solid;
      // something that will stand on or in another thing is not in the picture before its step brings it in
      const absent = !mode.flat && a.hosted && clock && liftAt(clock.step, a.id, clock.t) <= 0 && s.lift < 0.999;
      a.ribbon.visible = u.uAlpha.value > 0.01 && !(a.crowd && s.lift >= 0.75) && !cutting && !absent; // a cut body shows its section, not the lines of what was cut away
    }
    if (a.crowd) { const e = Math.min(1, Math.max(0, (s.lift - 0.75) / 0.25)); layCrowd(a, e * e * (3 - 2 * e)); }
    // a crowd with no member left (all used up by a reaction) casts nothing
    const gone = a.crowd && s.lift >= 0.75 && Math.min(a.crowd.n, a.crowd.shown) - (a.crowd.hold ?? 0) <= 0;
    // what waits in a lane is over the lane's own shadow; a free crowd's shadow is as wide as the members that are there
    // a contact shadow under what is drawn, sized to it, lighter and smaller the higher it floats (critic r3, 9);
    // the blob material has one opacity, so darkness is spent as size (a faint shadow is a small one)
    a.shade = gone || a.crowd?.lane || a.crowd?.room || a.crowd?.tilt || a.model.flows ? 0 : ph.shadow * s.alpha * keep; // wires lie flat on the board: no pool under the whole circuit
    placeShadow(a);
    a.ring.visible = s.ring > 0.001 && s.ring < 0.999;
    if (a.ring.visible) {
      const k = a.footprint.r * (0.9 + s.ring * 1.1);
      a.ring.position.set(s.pos[0], s.pos[1], s.pos[2] + unit * 0.3);
      a.ring.scale.set(k, k, 1);
      a.ring.material.opacity = Math.sin(Math.PI * s.ring) * 0.9;
    }
  }

  const world = {
    root, actors, page, unit, span, tallest, faults, place, backdrop, homes, shapes,
    get stats() { return { ribbonVertices, triangles: triangles + 12, actors: actors.size }; },
    /** Set every actor from a state of steps/compile.js. */
    apply(state, how = {}) {
      mode.reduced = how.reduced === true;
      mode.cheap = how.cheap === true;
      mode.flat = how.flat === true; // the sheet lies flat: every drawing has its own slot on the page and is shown
      clock = state.clock ?? null;
      lastState = state;
      for (const a of actors.values()) if (state.actors[a.id]) applyActor(a, state.actors[a.id]);
      shadows.instanceMatrix.needsUpdate = true;
    },
    /** Per-frame work that depends on the camera and the canvas: outline widths, cutaway planes, moved strokes. */
    frame(camera, stats) {
      const w = Math.max(1, stats.width * stats.dpr);
      const h = Math.max(1, stats.height * stats.dpr);
      mats.setView(w, h, stats.dpr);
      ribbonBase.shared.uRes.value.set(w / 2, h / 2);
      ribbonBase.shared.uPx.value = 0.95 * stats.dpr;
      dynamics?.face?.(camera);
      if (wall && place?.wallY !== null) wall.visible = camera.position.y < page.cy + place.wallY - unit * 4;
      for (const a of actors.values()) {
        if (a.bodyMode === 'ghost' && a.state) {
          const b = world.boxOf(a.id);
          const p = camera.position;
          const inside = p.x > b.min[0] && p.x < b.max[0] && p.y > b.min[1] && p.y < b.max[1] && p.z > b.min[2] && p.z < b.max[2];
          if (inside !== (a.eyeInside === true)) { a.eyeInside = inside; applyActor(a, a.state); }
        }
        // a channel moved a part: its strokes moved with it, so the ink is drawn again
        if (a.model.version !== a.ribbonVersion && a.state && a.state.lift >= 1) inkActor(a);
        if (!a.state || a.state.cut <= 0.001 || a.model.open) continue;
        const c = world.centreOf(a.id);
        v3.set(c[0] - camera.position.x, c[1] - camera.position.y, 0).normalize();
        a.plane.normal.copy(v3);
        a.plane.constant = -(v3.x * c[0] + v3.y * c[1]) + (1 - a.state.cut) * a.size * 0.75;
      }
    },
    /** How an actor's body is drawn for the camera's sake: 'hidden' | 'ghost' | null. */
    setBody(id, how) {
      const a = actors.get(id);
      if (!a || a.bodyMode === (how ?? null)) return;
      if (how === 'ghost' && a.model.flows) return; // wires lie on the board under everything: they block no view
      a.bodyMode = how ?? null;
      a.eyeInside = false;
      if (a.state) applyActor(a, a.state);
    },
    /** A named anchor of an actor in world coordinates (default: above its top). */
    anchor(id, name) {
      const a = actors.get(id);
      if (!a) return null;
      const anchors = a.model.anchors ?? {};
      const local = (name && anchors[name]) || anchors.label || anchors.top || [a.centre[0], a.centre[1], a.box.max[2]];
      if (a.state && a.state.lift < 0.5) {
        // still a sketch: the label points at the drawing where it lies on the page
        return [a.state.pos[0] + a.centre[0], a.state.pos[1] + a.box.min[1] + a.box.max[2] * 0.55, unit];
      }
      a.group.updateWorldMatrix(true, true);
      return v3.set(local[0], local[1], local[2]).applyMatrix4(a.body.matrixWorld).toArray();
    },
    /** A local polyline of an actor in world coordinates. */
    toWorld(id, points) {
      const a = actors.get(id);
      if (!a) return [];
      a.group.updateWorldMatrix(true, true);
      return points.map((p) => v3.set(p[0], p[1], p[2]).applyMatrix4(a.body.matrixWorld).toArray());
    },
    centreOf(id) {
      const a = actors.get(id);
      if (!a) return null;
      const p = a.state?.pos ?? a.home.pos;
      return [p[0] + a.offset[0] + a.centre[0], p[1] + a.offset[1] + a.centre[1], p[2] + a.offset[2] + a.centre[2]];
    },
    /** World box of an actor where it stands now (its drawing on the page while it is a sketch). */
    boxOf(id) {
      const a = actors.get(id);
      if (!a) return null;
      const p0 = a.state?.pos ?? a.home.pos;
      const p = [p0[0] + a.offset[0], p0[1] + a.offset[1], p0[2] + a.offset[2]];
      const k = a.state?.scale ?? 1;
      const { min, max } = a.box;
      const stand = { min: [p[0] + min[0] * k, p[1] + min[1] * k, p[2] + min[2] * k], max: [p[0] + max[0] * k, p[1] + max[1] * k, p[2] + max[2] * k] };
      const lift = a.state?.lift ?? 0;
      if (lift >= 0.6) return stand;
      // while it rises the box grows from the drawing on the page to the standing model, without a jump
      const flat = { min: [p[0] + min[0], p[1] + min[1], 0], max: [p[0] + max[0], p[1] + min[1] + max[2], unit] };
      const u = Math.min(1, Math.max(0, (lift - 0.05) / 0.55));
      const e = u * u * (3 - 2 * u);
      return { min: flat.min.map((v, i) => v + (stand.min[i] - v) * e), max: flat.max.map((v, i) => v + (stand.max[i] - v) * e) };
    },
    /** Finer bounds of one actor for the camera (each part's world box where it stands); its one box while it is a sketch. */
    partsOf(id) {
      const a = actors.get(id);
      if (!a) return null;
      if (a.crowd && a.state && a.state.lift >= 0.75) {
        // one box per drawn member (a used-up crowd has none), not the box its members were laid out in
        const pts = world.drawnPoints(id) ?? [];
        const per = Math.max(1, a.samples?.length ?? 1);
        const boxes = [];
        for (let i = 0; i + per <= pts.length; i += per) {
          const chunk = pts.slice(i, i + per);
          boxes.push({ min: [0, 1, 2].map((k) => Math.min(...chunk.map((p) => p[k]))), max: [0, 1, 2].map((k) => Math.max(...chunk.map((p) => p[k]))) });
        }
        return boxes;
      }
      if (!a.state || a.state.lift < 0.6 || a.crowd) return [world.boxOf(id)];
      if (a.partVersion !== a.model.version) { a.partBoxes = partBoxes(a.model.geometry.getAttribute('position').array, a.model.parts, a.model.order); a.partVersion = a.model.version; }
      const p = a.state.pos;
      const at = [p[0] + a.offset[0], p[1] + a.offset[1], p[2] + a.offset[2]];
      const out = Object.entries(a.partBoxes).filter(([pid]) => !a.model.parts[pid]?.hidden).map(([, b]) => poseBox(b, at, a.state.rot, a.state.scale));
      return out.length > 0 ? out : [world.boxOf(id)];
    },
    /**
     * World points of what an actor draws (its shown parts' vertices, thinned; each drawn member of a crowd), for the
     * camera to fit a shot to what is drawn rather than to the actor's box. null while it is still a sketch; [] when
     * a crowd has no member drawn. Local samples are kept per model version.
     */
    drawnPoints(id) {
      const a = actors.get(id);
      if (!a || !a.state || a.state.lift < (a.crowd ? 0.75 : 0.6)) return null;
      if (a.sampleVersion !== a.model.version) {
        const most = a.crowd ? Math.max(8, Math.round(SAMPLE_MOST / Math.max(1, a.crowd.n))) : SAMPLE_MOST;
        a.samples = sampleVertices(a.model.geometry.getAttribute('position').array, a.model.parts ?? null, a.model.order ?? null, most);
        a.sampleVersion = a.model.version;
      }
      a.group.updateWorldMatrix(true, true);
      const out = [];
      if (!a.crowd) { for (const p of a.samples) out.push(v3.set(p[0], p[1], p[2]).applyMatrix4(a.mesh.matrixWorld).toArray()); return out; }
      for (let i = 0; i < a.mesh.count; i += 1) {
        a.mesh.getMatrixAt(i, m4);
        m4.premultiply(a.mesh.matrixWorld);
        for (const p of a.samples) out.push(v3.set(p[0], p[1], p[2]).applyMatrix4(m4).toArray());
      }
      return out;
    },
    /** Show or hide what lies under the actors (page, rule, place); a host that lifts the scene off its own page hides it. */
    ground(visible) { for (const o of underfoot) o.visible = visible !== false; },
    pageBox() { return { min: [page.cx - page.w / 2, page.cy - page.d / 2, -unit], max: [page.cx + page.w / 2, page.cy + page.d / 2, 0] }; },
    /** Where a PlaceRef resolves now, for `move` and `attach`. */
    pose(ref) {
      const poses = {};
      for (const a of actors.values()) poses[a.id] = { pos: a.state?.pos ?? a.home.pos, rot: a.state?.rot ?? a.home.rot };
      return resolveOne(ref, null, shapes, poses);
    },
    /** Drive one visual channel of an actor from a value. Returns false when nothing can show it. */
    channel(id, name, value, span = null) {
      const a = actors.get(id);
      if (!a || !Number.isFinite(value)) return false;
      if (a.crowd && name === 'count') {
        const shown = Math.min(a.crowd.n, Math.max(0, Math.round(value)));
        if (shown !== a.crowd.shown) { a.crowd.shown = shown; a.crowd.dirty = true; }
        return true;
      }
      if (name === 'count' && a.model.lane && [...actors.values()].some((b) => b.crowd?.lane === a.id)) return true; // the crowd in it is the count
      // a speed on a prop that turns by an angle (a turbine's rotor): it turns while the speed lasts (settle)
      if (name === 'speed' && a.model.ranges?.angle && typeof a.model.channels?.angle === 'function') { a.spin = Math.max(-1, Math.min(1, value)); return true; }
      const range = a.model.ranges?.[name];
      // show.span [lo, hi]: the stretch of the quantity that is drawn across the whole of the channel
      if (Array.isArray(span) && span.length === 2 && span[1] !== span[0]) {
        const t = Math.min(1, Math.max(0, (value - span[0]) / (span[1] - span[0])));
        a.levels[name] = t; // how strongly this actor is acting, for what it sends out (a beam, a stream)
        value = range ? range[0] + (range[1] - range[0]) * t : t;
      } else a.levels[name] = Math.min(1, Math.max(0, range && range[1] !== range[0] ? (value - range[0]) / (range[1] - range[0]) : value));
      const v = range ? Math.min(range[1], Math.max(range[0], value)) : value;
      if (a.model.values?.[name] === v) return true;
      if (typeof a.model.set === 'function' && a.model.set(name, v)) return true;
      const n = Math.min(1.6, Math.max(0, v));
      if ((name === 'glow' || name === 'heat') && typeof a.model.glow === 'function') { a.model.glow(a.model.order, n); a.model.values[name] = v; return true; }
      if (name === 'height' || name === 'level') { a.channelScale[2] = 0.15 + n; return true; }
      if (name === 'length') { a.channelScale[0] = 0.15 + n; return true; }
      if (name === 'width') { a.channelScale[1] = 0.15 + n; return true; }
      if (name === 'angle') { a.body.rotation.z = v; return true; }
      return false;
    },
    /** Where each particle of a hosted crowd is, as shares of its vessel: along the bore and across it (0..1). */
    fill(id, along, across) {
      const a = actors.get(id);
      if (!a?.crowd?.host) return;
      a.crowd.along = along; a.crowd.across = across; a.crowd.dirty = true;
    },
    /** After the channels of a frame are set: riders follow their hosts, crowds take their places. */
    settle() {
      for (const a of actors.values()) {
        if (a.rides) {
          const h = actors.get(a.rides);
          const c = h.model.carry;
          const d = (h.model.values?.[c.channel] ?? c.rest ?? 0) - (c.rest ?? 0);
          a.offset = [c.by[0] * d, c.by[1] * d, c.by[2] * d];
          if (a.state) a.group.position.set(a.state.pos[0] + a.offset[0], a.state.pos[1] + a.offset[1], a.state.pos[2] + a.offset[2]);
        }
      }
      // idle motion a prop brings with it (a flame's flicker). It runs on the step's clock, so a held
      // scene stays still and asks for no frames; the ink is not drawn again for so small a sway.
      if (clock && !mode.reduced) {
        for (const a of actors.values()) {
          if (!a.model.animate || !a.state || a.state.lift < 1) continue;
          const moved = a.model.version !== a.ribbonVersion;
          a.model.animate(a.model, clock.index * 7.3 + clock.t);
          if (!moved) a.ribbonVersion = a.model.version;
        }
      }
      // a rotor driven by a speed turns with the step's clock; its strokes are drawn again SPIN_TICKS times a second
      if (clock) {
        for (const a of actors.values()) {
          if (!a.spin || Math.abs(a.spin) < 0.01 || !a.state || a.state.lift < 1 || a.drivenBy) continue; // a gate a passage turns (passage.js) turns by its protons
          const tick = Math.floor((clock.index * 7.3 + clock.t) * SPIN_TICKS);
          if (tick === a.spinTick) continue;
          a.spinTick = tick;
          a.spinAngle = ((a.spinAngle ?? 0) + (a.spin * SPIN_RATE) / SPIN_TICKS) % (Math.PI * 2);
          a.model.set('angle', a.spinAngle < 0 ? a.spinAngle + Math.PI * 2 : a.spinAngle);
        }
      }
      // what the rule is doing, drawn: after the kernel was brought to this moment, before the crowds are laid
      if (lastState) dynamics?.update(lastState);
      for (const a of actors.values()) if (a.crowd && a.state && a.crowd.dirty) { layCrowd(a, a.crowd.spread < 0 ? 0 : a.crowd.spread); placeShadow(a); }
    },
    gasSpot,
    /** Members of a crowd that are away just now (in transit in a reaction); Infinity hides them all. */
    crowdHold(id, n) {
      const c = actors.get(id)?.crowd;
      if (!c || (c.hold ?? 0) === n) return;
      c.hold = n; c.dirty = true;
    },
    /** How far (in places, 0..1) a crowd in a lane still has to move up: the line closes up after its head was taken. */
    crowdShift(id, k) {
      const c = actors.get(id)?.crowd;
      if (!c?.lane || c.shift === k) return;
      c.shift = k; c.dirty = true;
    },
    /** Where member i of a crowd stands in the world: { pos, yaw, k }. An actor that is one thing is its own member 0. */
    slotOf(id, i) {
      const a = actors.get(id);
      if (!a) return null;
      const p = a.state?.pos ?? a.home.pos;
      const base = [p[0] + a.offset[0], p[1] + a.offset[1], p[2] + a.offset[2]];
      if (!a.crowd?.slots) return { pos: base, yaw: a.state?.rot ?? 0, k: a.state?.scale ?? 1 };
      const sl = a.crowd.slots[Math.min(a.crowd.slots.length - 1, Math.max(0, i))];
      return { pos: [base[0] + sl[0], base[1] + sl[1], base[2] + sl[2]], yaw: sl[3], k: a.crowd.k };
    },
    /**
     * The members of an actor as they are drawn now, for a point of view that rides one of them (critic r4, 1):
     * { n, alive: boolean[], at(i) -> [x, y, z] | null, size }. `alive[i]` is true while member i is drawn (not used
     * up by a reaction, not away in transit, the crowd risen); `at(i)` is its middle in world coordinates (null when
     * it is not drawn); `size` is one member's largest extent in the world. An actor that is one thing is a crowd of one.
     */
    members(id) {
      const a = actors.get(id);
      if (!a) return null;
      const k = a.state?.scale ?? 1;
      if (!a.crowd) {
        const on = Boolean(a.state) && a.state.lift >= 0.6 && a.body.visible;
        return { n: 1, alive: [on], at: (i) => (i === 0 && on ? world.centreOf(id) : null), size: a.size * k };
      }
      const risen = Boolean(a.state) && a.state.lift >= 0.75;
      const drawn = risen ? a.mesh.count : 0;
      const alive = Array.from({ length: a.crowd.n }, (_, i) => i < drawn && (a.crowd.spread > 0 || i === 0));
      const u = a.unitCentre;
      return {
        n: a.crowd.n, alive,
        at(i) {
          if (!alive[i]) return null;
          a.group.updateWorldMatrix(true, true);
          a.mesh.getMatrixAt(i, m4);
          m4.premultiply(a.mesh.matrixWorld);
          return v3.set(u[0], u[1], u[2]).applyMatrix4(m4).toArray();
        },
        size: a.unitSize * a.crowd.k * k,
      };
    },
    /** The actor under a ray, nearest first; null when none. */
    pick(raycaster) {
      const targets = [];
      for (const a of actors.values()) if (a.body.visible) targets.push(a.mesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const a = actors.get(hits[0].object.userData.actor);
        const vertex = (hits[0].faceIndex ?? 0) * 3;
        const part = a.model.order?.find((pid) => vertex >= a.model.parts[pid].v0 && vertex < a.model.parts[pid].v0 + a.model.parts[pid].vn) ?? null;
        return { actor: a.id, part, point: hits[0].point.toArray() };
      }
      // a sketch is picked by its drawing on the page
      const hit = raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), v3);
      if (!hit) return null;
      for (const a of actors.values()) {
        const b = world.boxOf(a.id);
        if (hit.x >= b.min[0] && hit.x <= b.max[0] && hit.y >= b.min[1] && hit.y <= b.max[1]) return { actor: a.id, part: null, point: hit.toArray() };
      }
      return null;
    },
    dispose() {
      dynamics?.dispose();
      for (const a of actors.values()) { a.model.dispose?.(); a.ribbon?.geometry.dispose(); }
      for (const o of owned) o.dispose();
      shadows.geometry.dispose();
      shadows.dispose?.();
      ribbonBase.dispose();
      place?.ground?.dispose?.();
      place?.clutter?.model?.dispose?.();
      place?.set?.dispose?.();
      place?.wall?.dispose?.();
      root.clear();
    },
  };
  try {
    dynamics = createDynamics({ scene, libs, look, mats, paint, hex, world, seed });
    root.add(dynamics.root);
  } catch (err) { faults.push({ code: 'dynamics-failed', message: err instanceof Error ? err.message : String(err) }); dynamics = null; }
  return world;
}
