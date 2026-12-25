// A built prop as one drawable thing: every part merged into a single geometry (solid and hull
// are two draw calls) and a single stroke set, with each part still addressable by id so that
// channels, cutaways, callouts and the lift can reach it. Pure data plus three's math: it
// assembles under node; toObject() is the only function that needs materials.
//
//   assemble(name, built, paint, opts?) -> Model
//   Model { name, geometry, strokeGeometry, parts, anchors, sockets, channels, ranges, paths,
//           footprint, eye, bounds, triangles, version, values,
//           pose(ids, matrix|null)          move a part rigidly (or scale it): solid and strokes together
//           tint(ids, material, tone, k)    blend a part's colour toward another material, k in 0..1
//           glow(ids, k)                    self-lit amount, added to the material's own
//           show(ids, on)                   collapse or restore a part
//           ids(prefix)                     part ids that start with a prefix, in build order
//           set(channel, value)             run a channel; unknown names are ignored and reported false
//           sketch()                        the 2D sketch of the model as it stands now
//           strokeLines(id?)                the 3D polylines of a part or of all
//   }
//   toObject(model, mats) -> THREE.Group    mesh (toon) with its hull child, plus LineSegments

import * as THREE from 'three';
import { sketch as sketchOf } from '../kit/sketch.js';

const qkey = (x, y, z) => `${Math.round(x * 1024)},${Math.round(y * 1024)},${Math.round(z * 1024)}`;

function weld(pos, nor, from, count, out) {
  const sum = new Map();
  for (let i = from; i < from + count; i += 1) {
    const k = qkey(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const acc = sum.get(k) ?? [0, 0, 0];
    acc[0] += nor[i * 3]; acc[1] += nor[i * 3 + 1]; acc[2] += nor[i * 3 + 2];
    sum.set(k, acc);
  }
  for (let i = from; i < from + count; i += 1) {
    const [x, y, z] = sum.get(qkey(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]));
    const l = Math.hypot(x, y, z) || 1;
    out.set([x / l, y / l, z / l], i * 3);
  }
}

/**
 * @param {string} name
 * @param {{ parts: object[], anchors?: object, sockets?: object, channels?: object, ranges?: object, paths?: object, footprint?: object, eye?: number[] }} built
 * @param {(material: string, tone?: string|null) => { color: THREE.Color, mt: number[], fx: number[] }} paint
 * @param {{ size?: number }} [opts]
 */
export function assemble(name, built, paint, opts = {}) {
  const size = opts.size ?? 1;
  const total = built.parts.reduce((n, p) => n + p.solid.getAttribute('position').count, 0);
  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  const hn = new Float32Array(total * 3);
  const color = new Float32Array(total * 3);
  const mt = new Float32Array(total * 4);
  const fx = new Float32Array(total * 3);
  const ol = new Float32Array(total); // 0: the scene's outline width; 1: no outline (part.outline is the share kept)
  const parts = {};
  const order = [];
  const segs = [];
  let at = 0;
  for (const part of built.parts) {
    if (parts[part.id]) throw new Error(`prop ${name}: part id ${JSON.stringify(part.id)} is used twice`);
    const n = part.solid.getAttribute('position').count;
    const p = part.solid.getAttribute('position').array;
    for (let i = 0; i < n * 3; i += 1) position[at * 3 + i] = p[i] * size;
    normal.set(part.solid.getAttribute('normal').array, at * 3);
    weld(position, normal, at, n, hn);
    const look = paint(part.material, part.tone);
    for (let i = at; i < at + n; i += 1) {
      color.set([look.color.r, look.color.g, look.color.b], i * 3); mt.set(look.mt, i * 4); fx.set(look.fx, i * 3);
      if (typeof part.cover === 'number') mt[i * 4 + 3] = part.cover; // a part may be a clear shell whatever it is made of (a flame's outer tongue)
      if (typeof part.outline === 'number') ol[i] = 1 - Math.max(0, Math.min(1, part.outline));
    }
    const s0 = segs.length / 3;
    for (const line of part.strokes) for (let i = 0; i < line.length - 1; i += 1) segs.push(...line[i].map((c) => c * size), ...line[i + 1].map((c) => c * size));
    parts[part.id] = { id: part.id, material: part.material, tone: part.tone ?? null, silhouette: part.silhouette === true, v0: at, vn: n, s0, sn: segs.length / 3 - s0, lines: part.strokes.map((l) => l.length), hidden: false, matrix: null };
    order.push(part.id);
    at += n;
  }
  const rest = { position: position.slice(), normal: normal.slice(), hn: hn.slice(), color: color.slice(), fx: fx.slice(), strokes: Float32Array.from(segs) };
  const geometry = new THREE.BufferGeometry();
  for (const [key, data, width] of [['position', position, 3], ['normal', normal, 3], ['hn', hn, 3], ['color', color, 3], ['mt', mt, 4], ['fx', fx, 3], ['ol', ol, 1]]) geometry.setAttribute(key, new THREE.BufferAttribute(data, width));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const strokeGeometry = new THREE.BufferGeometry();
  strokeGeometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(segs), 3));
  const live = strokeGeometry.getAttribute('position').array;

  const scalePt = (p) => p.map((c) => c * size);
  const mapObj = (o, f) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [k, f(v)]));
  const list = (ids) => (Array.isArray(ids) ? ids : [ids]).filter((id) => parts[id]);
  const [v, nm] = [new THREE.Vector3(), new THREE.Matrix3()];
  const touch = (...names) => { for (const n of names) geometry.getAttribute(n).needsUpdate = true; model.version += 1; };

  const model = {
    name, geometry, strokeGeometry, parts, order,
    anchors: mapObj(built.anchors, scalePt),
    sockets: mapObj(built.sockets, (s) => ({ at: scalePt(s.at), dir: s.dir ?? [0, 0, 1] })),
    paths: mapObj(built.paths, (p) => p.map(scalePt)),
    channels: built.channels ?? {},
    ranges: built.ranges ?? {},
    footprint: { w: (built.footprint?.w ?? 1) * size, d: (built.footprint?.d ?? 1) * size },
    eye: scalePt(built.eye ?? [0, 0, 0.5]),
    // true when the prop shows its own inside (a wedge cut out of a turned shell, or a glass wall)
    open: built.parts.some((p) => p.open === true || paint(p.material, p.tone).mt[3] < 0.999),
    // optional (js/scene/props/rig.js): the space a crowd fills, and how a rider on top moves with a channel
    bore: built.bore ? { r: built.bore.r * size, z0: built.bore.z0 * size, z1: built.bore.z1 * size } : null,
    carry: built.carry ? { channel: built.carry.channel, by: scalePt(built.carry.by), rest: built.carry.rest ?? 0 } : null,
    // optional (queue-lane): where what waits in a lane stands, place i at head + i * step; gate is where the one being served goes
    // optional (a cut organelle): places inside it for what is `in:` it, left to right; lumen: the inner compartment
    room: built.room ? { spots: built.room.spots.map(scalePt), lumen: (built.room.lumen ?? []).map(scalePt), r: (built.room.r ?? 0.1) * size } : null,
    lane: built.lane ? { head: scalePt(built.lane.head), step: scalePt(built.lane.step), gate: scalePt(built.lane.gate), n: built.lane.n, wide: (built.lane.wide ?? 0.4) * size } : null,
    // optional: idle motion the runtime may run each frame, animate(model, seconds) (a flame's flicker)
    animate: typeof built.animate === 'function' ? built.animate : null,
    bounds: geometry.boundingBox.clone(),
    triangles: total / 3,
    version: 0,
    values: {},
    size,
    paint,
    ids: (prefix) => order.filter((id) => id.startsWith(prefix)),
    pose(ids, matrix) {
      for (const id of list(ids)) {
        const part = parts[id];
        part.matrix = matrix ? matrix.clone() : null;
        const m = part.hidden ? new THREE.Matrix4().makeScale(0, 0, 0) : (part.matrix ?? new THREE.Matrix4());
        // matrices are authored at size 1: move the pivot with the prop's size
        const ms = m.clone();
        ms.elements[12] *= size; ms.elements[13] *= size; ms.elements[14] *= size;
        nm.getNormalMatrix(ms);
        const flat = Math.abs(ms.determinant()) < 1e-9;
        for (let i = part.v0; i < part.v0 + part.vn; i += 1) {
          v.fromArray(rest.position, i * 3).applyMatrix4(ms).toArray(position, i * 3);
          if (flat) continue;
          v.fromArray(rest.normal, i * 3).applyMatrix3(nm).normalize().toArray(normal, i * 3);
          v.fromArray(rest.hn, i * 3).applyMatrix3(nm).normalize().toArray(hn, i * 3);
        }
        for (let i = part.s0; i < part.s0 + part.sn; i += 1) v.fromArray(rest.strokes, i * 3).applyMatrix4(ms).toArray(live, i * 3);
      }
      strokeGeometry.getAttribute('position').needsUpdate = true;
      touch('position', 'normal', 'hn');
      return model;
    },
    show(ids, on) {
      for (const id of list(ids)) { if (parts[id].hidden === !on) continue; parts[id].hidden = !on; model.pose(id, parts[id].matrix); }
      return model;
    },
    tint(ids, material, tone, k) {
      const to = paint(material, tone).color;
      const f = Math.max(0, Math.min(1, k));
      for (const id of list(ids)) {
        const part = parts[id];
        for (let i = part.v0 * 3; i < (part.v0 + part.vn) * 3; i += 3) {
          color[i] = rest.color[i] + (to.r - rest.color[i]) * f;
          color[i + 1] = rest.color[i + 1] + (to.g - rest.color[i + 1]) * f;
          color[i + 2] = rest.color[i + 2] + (to.b - rest.color[i + 2]) * f;
        }
      }
      touch('color');
      return model;
    },
    glow(ids, k) {
      for (const id of list(ids)) { const part = parts[id]; for (let i = part.v0; i < part.v0 + part.vn; i += 1) fx[i * 3 + 1] = Math.min(1, rest.fx[i * 3 + 1] + k); }
      touch('fx');
      return model;
    },
    set(channel, value) {
      const fn = model.channels[channel];
      if (typeof fn !== 'function' || !Number.isFinite(value)) return false;
      model.values[channel] = value;
      fn(model, value);
      return true;
    },
    strokeLines(id) {
      const out = [];
      for (const pid of id ? list(id) : order) {
        const part = parts[pid];
        if (part.hidden) continue;
        let s = part.s0;
        for (const n of part.lines) {
          if (n < 2) continue;
          const pts = [[live[s * 3], live[s * 3 + 1], live[s * 3 + 2]]];
          for (let i = 0; i < n - 1; i += 1) pts.push([live[(s + i * 2 + 1) * 3], live[(s + i * 2 + 1) * 3 + 1], live[(s + i * 2 + 1) * 3 + 2]]);
          out.push({ part: pid, pts });
          s += (n - 1) * 2;
        }
      }
      return out;
    },
    sketch() {
      const partAt = (tri) => { const i = tri * 3; return order.find((id) => i >= parts[id].v0 && i < parts[id].v0 + parts[id].vn) ?? ''; };
      const opaque = new Float32Array(total);
      for (let i = 0; i < total; i += 1) opaque[i] = mt[i * 4 + 3];
      return sketchOf({ positions: position, opaque, strokes: model.strokeLines(), partOf: partAt });
    },
    dispose() { geometry.dispose(); strokeGeometry.dispose(); },
  };
  for (const [channel, range] of Object.entries(model.ranges)) if (range.length > 2) model.set(channel, range[2]);
  // the bounds are those of the prop as it first stands (channels at their initial values)
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  model.bounds = geometry.boundingBox.clone();
  if (!model.anchors.top) model.anchors.top = [(model.bounds.min.x + model.bounds.max.x) / 2, (model.bounds.min.y + model.bounds.max.y) / 2, model.bounds.max.z];
  return model;
}

/**
 * The model as scene objects: a toon mesh with its hull, and its strokes.
 * @param {ReturnType<typeof assemble>} model
 * @param {{ toon: THREE.Material, hull: THREE.Material, stroke: THREE.Material }} mats
 * @param {{ strokes?: boolean }} [opts]
 * @returns {THREE.Group}
 */
export function toObject(model, mats, opts = {}) {
  const group = new THREE.Group();
  group.name = model.name;
  const mesh = new THREE.Mesh(model.geometry, mats.toon);
  const hull = new THREE.Mesh(model.geometry, mats.hull);
  hull.raycast = () => {};
  hull.userData.hull = true;
  mesh.add(hull);
  group.add(mesh);
  if (opts.strokes !== false) {
    const lines = new THREE.LineSegments(model.strokeGeometry, mats.stroke);
    lines.raycast = () => {};
    lines.userData.strokes = true;
    group.add(lines);
  }
  // posed parts move outside the rest bounds: never cull a prop by a stale sphere
  for (const o of [mesh, hull, ...group.children]) o.frustumCulled = false;
  group.userData.model = model;
  return group;
}

// ---------------------------------------------------------------- matrices for channels

const M = () => new THREE.Matrix4();
/** Rotation by `angle` about the line through `point` along `axis`. */
export function rotAbout(point, axis, angle) {
  return M().makeTranslation(point[0], point[1], point[2]).multiply(M().makeRotationAxis(new THREE.Vector3(...axis).normalize(), angle)).multiply(M().makeTranslation(-point[0], -point[1], -point[2]));
}
/** Scale about a fixed point. */
export function scaleAbout(point, sx, sy = sx, sz = sx) {
  return M().makeTranslation(point[0], point[1], point[2]).multiply(M().makeScale(sx, sy, sz)).multiply(M().makeTranslation(-point[0], -point[1], -point[2]));
}
export const shift = (x, y, z) => M().makeTranslation(x, y, z);
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
