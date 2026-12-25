// The shape kit (research note 18, B.2): the only code in the scene layer that makes geometry.
//
// Fourteen constructors, each returning a Solid { geometry, strokes, silhouette }:
//
//   box  cylinder  sphere  capsule  torus  lathe  extrude  tube  ribbon  rod  hull  shell  scatter  decal
//
//   geometry    THREE.BufferGeometry, non-indexed, `position` and `normal` only. Colour, the welded
//               hull normal `hn` and the material attributes are added once per prop by
//               js/scene/props/model.js, so a prop stays at two draw calls plus one stroke set.
//   strokes     feature strokes as 3D polylines [[x, y, z], ...]: box edges with overshoot, lathe
//               rims, tube centre lines, extrusion outlines, hull creases. They are the 2D sketch
//               (js/scene/kit/sketch.js projects them) and the ink that lifts off the page.
//   silhouette  true when the form has an analytic silhouette (sphere, cylinder, lathe, tube,
//               torus, capsule) that the runtime must add per view; false when the strokes are
//               the whole drawing (box, extrude, hull).
//
// Frame: z up, x right, y into the page; a solid's front faces -y. One unit is about the size of
// a prop. Solids are built at the origin and placed with .at() .rot() .scale() .warp(), which
// move geometry and strokes together. Pure: three's math and BufferGeometry only, no DOM, no
// WebGL, no unseeded randomness (seeds are numbers), so every prop builds under node --test.

import * as THREE from 'three';
import { mulberry32 } from '../../core/util/rng.js';

export const TAU = Math.PI * 2;
/** Segment budgets (note 18, D.7). */
export const SEG = Object.freeze({ lathe: 24, sphere: 16, sphereRows: 12, round: 16, ring: 24 });

const V3 = () => new THREE.Vector3();
const M4 = () => new THREE.Matrix4();

function plain(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  g.clearGroups();
  return prune(g);
}

/** Drop triangles of no area (a lathe's poles, a cone's tip): they have no normal to shade or outline by. */
function prune(g) {
  const pos = g.getAttribute('position').array;
  const nor = g.getAttribute('normal').array;
  const keep = [];
  for (let i = 0; i < pos.length; i += 9) {
    const [ux, uy, uz, vx, vy, vz] = [pos[i + 3] - pos[i], pos[i + 4] - pos[i + 1], pos[i + 5] - pos[i + 2], pos[i + 6] - pos[i], pos[i + 7] - pos[i + 1], pos[i + 8] - pos[i + 2]];
    if (Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) > 1e-12) keep.push(i);
  }
  if (keep.length * 9 === pos.length) return g;
  const [p, n] = [new Float32Array(keep.length * 9), new Float32Array(keep.length * 9)];
  keep.forEach((from, k) => { p.set(pos.subarray(from, from + 9), k * 9); n.set(nor.subarray(from, from + 9), k * 9); });
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return g;
}

function emptyGeometry() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(0), 3));
  return g;
}

const qkey = (x, y, z) => `${Math.round(x * 2048)},${Math.round(y * 2048)},${Math.round(z * 2048)}`;

/**
 * Normals from faces, averaged over the faces that meet at a point within `deg` of each other:
 * round where the form is round, creased where it is creased.
 * @param {THREE.BufferGeometry} g non-indexed @param {number} deg
 */
export function creaseNormals(g, deg = 40) {
  const pos = g.getAttribute('position');
  const faces = pos.count / 3;
  const fn = new Float32Array(faces * 3);
  const [a, b, c, e1, e2] = [V3(), V3(), V3(), V3(), V3()];
  const at = new Map();
  for (let f = 0; f < faces; f += 1) {
    a.fromBufferAttribute(pos, f * 3); b.fromBufferAttribute(pos, f * 3 + 1); c.fromBufferAttribute(pos, f * 3 + 2);
    e1.subVectors(b, a).cross(e2.subVectors(c, a));
    fn.set([e1.x, e1.y, e1.z], f * 3);
    for (const p of [a, b, c]) { const k = qkey(p.x, p.y, p.z); const list = at.get(k); if (list) list.push(f); else at.set(k, [f]); }
  }
  const cos = Math.cos((deg * Math.PI) / 180);
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) {
    const f = Math.floor(i / 3);
    const [fx, fy, fz] = [fn[f * 3], fn[f * 3 + 1], fn[f * 3 + 2]];
    const fl = Math.hypot(fx, fy, fz) || 1;
    let [x, y, z] = [0, 0, 0];
    for (const o of at.get(qkey(pos.getX(i), pos.getY(i), pos.getZ(i)))) {
      const [ox, oy, oz] = [fn[o * 3], fn[o * 3 + 1], fn[o * 3 + 2]];
      const ol = Math.hypot(ox, oy, oz);
      if (ol > 0 && (o === f || (fx * ox + fy * oy + fz * oz) / (fl * ol) >= cos)) { x += ox; y += oy; z += oz; }
    }
    const l = Math.hypot(x, y, z) || 1;
    out.set([x / l, y / l, z / l], i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return g;
}

/** Reverse the winding of every triangle (and the normals with it). */
function flip(g) {
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  for (let i = 0; i < pos.count; i += 3) {
    for (const attr of [pos, nor]) {
      const [x, y, z] = [attr.getX(i + 1), attr.getY(i + 1), attr.getZ(i + 1)];
      attr.setXYZ(i + 1, attr.getX(i + 2), attr.getY(i + 2), attr.getZ(i + 2));
      attr.setXYZ(i + 2, x, y, z);
    }
  }
  for (let i = 0; i < nor.count; i += 1) nor.setXYZ(i, -nor.getX(i), -nor.getY(i), -nor.getZ(i));
  return g;
}

function signedVolume(g) {
  const pos = g.getAttribute('position');
  const [a, b, c] = [V3(), V3(), V3()];
  let v = 0;
  for (let i = 0; i < pos.count; i += 3) v += a.fromBufferAttribute(pos, i).dot(b.fromBufferAttribute(pos, i + 1).cross(c.fromBufferAttribute(pos, i + 2)));
  return v / 6;
}

function mergeGeometry(list) {
  const total = list.reduce((n, g) => n + g.getAttribute('position').count, 0);
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) {
    const data = new Float32Array(total * 3);
    let at = 0;
    for (const g of list) { data.set(g.getAttribute(name).array, at); at += g.getAttribute(name).array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  for (const g of list) g.dispose();
  return out;
}

/** Split long segments so a warp can bend a stroke. */
function refine(line, step) {
  const out = [line[0]];
  for (let i = 1; i < line.length; i += 1) {
    const [p, q] = [line[i - 1], line[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / step));
    for (let k = 1; k <= n; k += 1) out.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, p[2] + ((q[2] - p[2]) * k) / n]);
  }
  return out;
}

export class Solid {
  /** @param {THREE.BufferGeometry} geometry @param {number[][][]} [strokes] @param {boolean} [silhouette] */
  constructor(geometry, strokes = [], silhouette = false) {
    this.geometry = plain(geometry);
    this.strokes = strokes;
    this.silhouette = silhouette;
  }

  get triangles() { return this.geometry.getAttribute('position').count / 3; }

  apply(m) {
    this.geometry.applyMatrix4(m);
    const v = V3();
    this.strokes = this.strokes.map((line) => line.map((p) => v.set(p[0], p[1], p[2]).applyMatrix4(m).toArray()));
    return this;
  }

  at(x = 0, y = 0, z = 0) { return this.apply(M4().makeTranslation(x, y, z)); }
  /** Euler angles in radians, applied about x, then y, then z. */
  rot(rx = 0, ry = 0, rz = 0) { return this.apply(M4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'ZYX'))); }
  scale(sx, sy = sx, sz = sx) { return this.apply(M4().makeScale(sx, sy, sz)); }
  /** Turn a solid built along z to lie along +x, or along +y. */
  alongX() { return this.rot(0, Math.PI / 2, 0); }
  alongY() { return this.rot(-Math.PI / 2, 0, 0); }
  /** Turn a solid built along z to point along a direction [x, y, z]. */
  aim(dir) {
    const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    return this.rot(0, Math.acos(Math.max(-1, Math.min(1, dir[2] / l))), Math.atan2(dir[1], dir[0]));
  }
  /** Stand a solid drawn in the xy plane upright, facing the viewer: y becomes up, depth runs toward -y. */
  upright() { return this.rot(Math.PI / 2, 0, 0); }

  /** Move every point through fn([x, y, z]) -> [x, y, z]; strokes bend with the solid. */
  warp(fn, crease = 50) {
    const pos = this.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i += 1) { const p = fn([pos.getX(i), pos.getY(i), pos.getZ(i)]); pos.setXYZ(i, p[0], p[1], p[2]); }
    this.strokes = this.strokes.map((line) => refine(line, 0.04).map(fn));
    creaseNormals(this.geometry, crease);
    return this;
  }
}

/** Several solids as one (a part is usually a join). */
export function join(...solids) {
  const list = solids.flat().filter(Boolean);
  const joined = new Solid(list.length > 0 ? mergeGeometry(list.map((s) => s.geometry)) : emptyGeometry(), list.flatMap((s) => s.strokes), list.some((s) => s.silhouette));
  if (list.some((s) => s.open === true)) joined.open = true;
  return joined;
}

// ---------------------------------------------------------------- outlines and stroke helpers

/** A circle or arc in the plane z, as a polyline (closed when the arc is whole). */
export function ring(r, z = 0, n = SEG.ring, a0 = 0, a1 = TAU) {
  const out = [];
  const steps = Math.max(2, Math.round((n * Math.abs(a1 - a0)) / TAU));
  for (let i = 0; i <= steps; i += 1) { const a = a0 + ((a1 - a0) * i) / steps; out.push([r * Math.cos(a), r * Math.sin(a), z]); }
  return out;
}

/** Outline of a rectangle with rounded corners, centred, counter-clockwise. */
export function roundRect(w, h, r = 0, n = 4) {
  const rr = Math.min(r, w / 2, h / 2);
  if (rr <= 0) return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const out = [];
  const corners = [[w / 2 - rr, -h / 2 + rr, -Math.PI / 2], [w / 2 - rr, h / 2 - rr, 0], [-w / 2 + rr, h / 2 - rr, Math.PI / 2], [-w / 2 + rr, -h / 2 + rr, Math.PI]];
  for (const [cx, cy, a0] of corners) for (let i = 0; i <= n; i += 1) { const a = a0 + (Math.PI / 2) * (i / n); out.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  return out;
}

/** Outline of an ellipse (or a regular polygon when n is small), counter-clockwise. */
export function oval(rx, ry = rx, n = 20, a0 = 0) {
  return Array.from({ length: n }, (_, i) => { const a = a0 + (TAU * i) / n; return [rx * Math.cos(a), ry * Math.sin(a)]; });
}

/**
 * A profile or outline [[a, b], ...] redrawn as a smooth curve through the same points, `per`
 * steps between each pair (Catmull-Rom): how a turned glass or a body gets a round silhouette.
 * The end points are kept; pass closed = true for a loop.
 */
export function smoothProfile(points, per = 4, closed = false) {
  const n = points.length;
  const at = (i) => (closed ? points[((i % n) + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const out = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < per; k += 1) {
      const t = k / per;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t * t * t)));
    }
  }
  if (!closed) out.push([...points[n - 1]]);
  return out;
}

const turnAngle = (a, b, c) => {
  const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]];
  return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
};

// ---------------------------------------------------------------- 1. box

/** A box standing on z = 0, centred in x and y. Strokes: its twelve edges, slightly overshot. */
export function box(w, d, h, o = {}) {
  const over = o.over ?? Math.min(0.012, Math.min(w, d, h) * 0.07);
  const [x, y] = [w / 2, d / 2];
  const strokes = [];
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) strokes.push([[sx * x, sy * y, -over], [sx * x, sy * y, h + over]]);
  for (const z of [0, h]) {
    for (const s of [1, -1]) strokes.push([[-x - over, s * y, z], [x + over, s * y, z]], [[s * x, -y - over, z], [s * x, y + over, z]]);
  }
  return new Solid(new THREE.BoxGeometry(w, d, h).translate(0, 0, h / 2), strokes, false);
}

// ---------------------------------------------------------------- 2. cylinder

/** A cylinder or cone frustum on z = 0 (r at the base, o.r2 at the top). Strokes: the two rims. */
export function cylinder(r, h, o = {}) {
  const r2 = o.r2 ?? r;
  const seg = o.seg ?? SEG.round;
  const g = new THREE.CylinderGeometry(r2, r, h, seg, 1, o.open === true).rotateX(Math.PI / 2).translate(0, 0, h / 2);
  const strokes = [];
  if (r > 0.003) strokes.push(ring(r, 0, seg));
  if (r2 > 0.003) strokes.push(ring(r2, h, seg));
  return new Solid(g, strokes, true);
}

// ---------------------------------------------------------------- 3. sphere

/** A sphere at the origin, poles on z; o.squash [sx, sy, sz] makes an ellipsoid. Stroke: the equator. */
export function sphere(r, o = {}) {
  const seg = o.seg ?? SEG.sphere;
  const g = new THREE.SphereGeometry(r, seg, o.rows ?? Math.max(5, Math.round(seg * 0.75))).rotateX(Math.PI / 2);
  const s = new Solid(g, o.bare ? [] : [ring(r, 0, seg)], true);
  if (o.squash) { s.scale(o.squash[0], o.squash[1], o.squash[2]); creaseNormals(s.geometry, 80); }
  return s;
}

// ---------------------------------------------------------------- 4. capsule

/** A capsule along z, centred: a cylinder of length len with round ends. Strokes: the two seams. */
export function capsule(r, len, o = {}) {
  const seg = o.seg ?? 12;
  const g = new THREE.CapsuleGeometry(r, len, o.cap ?? 4, seg).rotateX(Math.PI / 2);
  return new Solid(g, [ring(r, -len / 2, seg), ring(r, len / 2, seg)], true);
}

// ---------------------------------------------------------------- 5. torus

/** A torus in the xy plane, centred (o.arc for part of one). Strokes: outer and inner circle. */
export function torus(R, r, o = {}) {
  const arc = o.arc ?? TAU;
  const seg = o.seg ?? SEG.ring;
  const g = new THREE.TorusGeometry(R, r, o.radial ?? 8, Math.max(3, Math.round((seg * arc) / TAU)), arc);
  return new Solid(g, [ring(R + r, 0, seg, 0, arc), ring(Math.max(R - r, 0.001), 0, seg, 0, arc)], true);
}

// ---------------------------------------------------------------- 6. lathe

/**
 * A turned form: profile [[r, z], ...] revolved about z. o.cut removes a wedge of that many
 * radians facing the front right (where the viewer stands) and closes the cut faces, which is how
 * a bore, a shell or a cell shows its inside. o.smooth rounds every normal (a bulb, a body: no
 * facet shows in the shading). Strokes: a rim at every corner of the profile.
 */
export function lathe(profile, o = {}) {
  const seg = o.seg ?? SEG.lathe;
  const cut = o.cut ?? 0;
  const len = TAU - cut;
  const phi0 = cut > 0 ? Math.PI / 4 + cut / 2 : 0;
  const n = Math.max(3, Math.round((seg * len) / TAU));
  const pts = profile.map(([r, z]) => new THREE.Vector2(Math.max(r, 0), z));
  let g = plain(new THREE.LatheGeometry(pts, n, phi0, len).rotateX(Math.PI / 2));
  if (signedVolume(g) < 0) flip(g);
  const dir = (phi) => [Math.sin(phi), -Math.cos(phi)];
  if (cut > 0 && o.cap !== false) {
    const caps = [phi0, phi0 + len].map((phi, i) => {
      const [dx, dy] = dir(phi);
      const cap = plain(new THREE.ShapeGeometry(new THREE.Shape(pts)));
      cap.applyMatrix4(M4().set(dx, 0, 0, 0, dy, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
      cap.computeVertexNormals();
      const want = i === 0 ? [-Math.cos(phi), -Math.sin(phi)] : [Math.cos(phi), Math.sin(phi)];
      const nor = cap.getAttribute('normal');
      if (nor.count > 0 && nor.getX(0) * want[0] + nor.getY(0) * want[1] < 0) flip(cap);
      return cap;
    });
    g = mergeGeometry([g, ...caps]);
  }
  creaseNormals(g, o.crease ?? (o.smooth ? (cut > 0 ? 75 : 180) : 38));
  const strokes = [];
  const arcOf = (r, z) => Array.from({ length: n + 1 }, (_, i) => { const [dx, dy] = dir(phi0 + (len * i) / n); return [r * dx, r * dy, z]; });
  profile.forEach(([r, z], i) => {
    if (r < 0.004) return;
    const end = i === 0 || i === profile.length - 1;
    if (end || turnAngle(profile[i - 1], profile[i], profile[i + 1]) > (o.rim ?? 0.5)) strokes.push(arcOf(r, z));
  });
  if (cut > 0) for (const phi of [phi0, phi0 + len]) { const [dx, dy] = dir(phi); strokes.push(profile.map(([r, z]) => [r * dx, r * dy, z])); }
  const turned = new Solid(g, strokes, true);
  if (cut > 0) turned.open = true; // it already shows its inside: a cutaway has nothing more to remove
  return turned;
}

// ---------------------------------------------------------------- 7. extrude

/**
 * An outline [[x, y], ...] in the xy plane raised to `depth` along z, with an optional bevel and
 * o.holes. Strokes: the outline top and bottom, and an upright at every sharp corner.
 */
export function extrude(outline, depth, bevel = 0, o = {}) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const hole of o.holes ?? []) shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  const b = Math.max(0, Math.min(bevel, depth / 2 - 1e-4));
  const g = plain(new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 1, steps: 1 }));
  g.translate(0, 0, b);
  creaseNormals(g, o.crease ?? 35);
  const strokes = [];
  for (const loop of [outline, ...(o.holes ?? [])]) {
    for (const z of [0, depth]) strokes.push([...loop, loop[0]].map(([x, y]) => [x, y, z]));
    loop.forEach((p, i) => {
      const [prev, next] = [loop[(i + loop.length - 1) % loop.length], loop[(i + 1) % loop.length]];
      if (turnAngle(prev, p, next) > (o.corner ?? 0.6)) strokes.push([[p[0], p[1], 0], [p[0], p[1], depth]]);
    });
  }
  return new Solid(g, strokes, false);
}

// ---------------------------------------------------------------- 8. tube

/**
 * A round tube through points [[x, y, z], ...]. o.sharp keeps the corners; o.taper(t) scales the
 * radius along it; o.closed joins the ends. Stroke: the centre line.
 */
export function tube(path, r, o = {}) {
  const pts = path.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const closed = o.closed === true;
  const curve = pts.length === 2 ? new THREE.LineCurve3(pts[0], pts[1]) : new THREE.CatmullRomCurve3(pts, closed, o.sharp ? 'catmullrom' : 'centripetal', o.sharp ? 0.04 : 0.5);
  const seg = o.seg ?? (pts.length === 2 ? 1 : Math.min(96, (pts.length - 1) * (o.sharp ? 4 : 5)));
  const radial = o.radial ?? 7;
  const g = new THREE.TubeGeometry(curve, seg, r, radial, closed);
  const centre = [];
  const pos = g.getAttribute('position');
  for (let i = 0; i <= seg; i += 1) {
    const t = i / seg;
    const c = closed || pts.length === 2 ? curve.getPoint(t) : curve.getPointAt(t);
    centre.push(c.toArray());
    if (!o.taper) continue;
    const k = o.taper(t);
    for (let j = 0; j <= radial; j += 1) {
      const v = i * (radial + 1) + j;
      pos.setXYZ(v, c.x + (pos.getX(v) - c.x) * k, c.y + (pos.getY(v) - c.y) * k, c.z + (pos.getZ(v) - c.z) * k);
    }
  }
  const s = new Solid(g, [centre], true);
  if (closed || o.caps === false) return s;
  const ends = [[pts[0], o.taper ? o.taper(0) : 1], [pts[pts.length - 1], o.taper ? o.taper(1) : 1]]
    .filter(([, k]) => k * r > 0.004)
    .map(([p, k]) => sphere(r * k, { seg: Math.max(6, radial), rows: 4, bare: true }).at(p.x, p.y, p.z));
  const out = join(s, ...ends);
  out.silhouette = true;
  return out;
}

// ---------------------------------------------------------------- 9. ribbon

/** A flat strip of width w along a path, lying across o.up. Strokes: its two edges. */
export function ribbon(path, w, o = {}) {
  const up = new THREE.Vector3(...(o.up ?? [0, 0, 1])).normalize();
  const pts = path.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const [left, right] = [[], []];
  const [t, side] = [V3(), V3()];
  pts.forEach((p, i) => {
    t.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize();
    side.crossVectors(t, up);
    if (side.lengthSq() < 1e-8) side.set(1, 0, 0);
    side.normalize().multiplyScalar((w / 2) * (o.taper ? o.taper(i / (pts.length - 1)) : 1));
    left.push([p.x - side.x, p.y - side.y, p.z - side.z]);
    right.push([p.x + side.x, p.y + side.y, p.z + side.z]);
  });
  const tri = [];
  for (let i = 0; i < pts.length - 1; i += 1) tri.push(...left[i], ...right[i], ...right[i + 1], ...left[i], ...right[i + 1], ...left[i + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3));
  creaseNormals(g, 60);
  return new Solid(g, [left, right], false);
}

// ---------------------------------------------------------------- 10. rod

/**
 * A hand-made rod standing on z = 0: a stick, a lead, a stem. `wobble` is how far its line
 * wanders (in radii), `bend` how far its middle bows toward +x (in lengths). Stroke: its line.
 */
export function rod(length, r, wobble = 0, bend = 0, seed = 1, o = {}) {
  const rand = mulberry32(seed);
  const n = o.points ?? 5;
  const path = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const inner = i > 0 && i < n ? 1 : 0;
    return [bend * length * Math.sin(Math.PI * t) + inner * wobble * r * (rand() - 0.5) * 2, inner * wobble * r * (rand() - 0.5) * 2, length * t];
  });
  return tube(path, r, { radial: o.radial ?? 6, seg: o.seg ?? n * 2, taper: o.taper ?? ((t) => 1 - 0.18 * t), caps: o.caps });
}

// ---------------------------------------------------------------- 11. hull

function convexHull(P) {
  const far = (score) => { let best = 0; let at = -Infinity; P.forEach((p, i) => { const s = score(p); if (s > at) { at = s; best = i; } }); return best; };
  const i0 = far((p) => -p.x);
  const i1 = far((p) => p.distanceToSquared(P[i0]));
  const axis = V3().subVectors(P[i1], P[i0]);
  const i2 = far((p) => V3().subVectors(p, P[i0]).cross(axis).lengthSq());
  const normal = V3().subVectors(P[i2], P[i0]).cross(axis).normalize();
  const i3 = far((p) => Math.abs(V3().subVectors(p, P[i0]).dot(normal)));
  const centre = V3().add(P[i0]).add(P[i1]).add(P[i2]).add(P[i3]).multiplyScalar(0.25);
  const nOf = ([a, b, c]) => V3().subVectors(P[b], P[a]).cross(V3().subVectors(P[c], P[a]));
  const dist = (f, p) => nOf(f).normalize().dot(V3().subVectors(p, P[f[0]]));
  let faces = [[i0, i1, i2], [i0, i3, i1], [i1, i3, i2], [i2, i3, i0]].map((f) => (dist(f, centre) > 0 ? [f[0], f[2], f[1]] : f));
  const used = new Set([i0, i1, i2, i3]);
  P.forEach((p, i) => {
    if (used.has(i)) return;
    const seen = faces.filter((f) => dist(f, p) > 1e-7);
    if (seen.length === 0) return;
    const edges = new Map();
    for (const f of seen) for (let k = 0; k < 3; k += 1) {
      const [a, b] = [f[k], f[(k + 1) % 3]];
      if (edges.has(`${b}_${a}`)) edges.delete(`${b}_${a}`); else edges.set(`${a}_${b}`, [a, b]);
    }
    faces = faces.filter((f) => !seen.includes(f));
    for (const [a, b] of edges.values()) faces.push([a, b, i]);
  });
  return faces;
}

/**
 * The convex hull of points [[x, y, z], ...]: a stone, a lump, a faceted body. `boxiness` 1 keeps
 * every facet flat, 0 rounds them all. Strokes: the creases between facets.
 */
export function hull(points, boxiness = 1, o = {}) {
  const P = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const faces = convexHull(P);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(faces.flatMap((f) => f.flatMap((i) => P[i].toArray()))), 3));
  creaseNormals(g, (1 - Math.max(0, Math.min(1, boxiness))) * 170 + 4);
  const normals = faces.map(([a, b, c]) => V3().subVectors(P[b], P[a]).cross(V3().subVectors(P[c], P[a])).normalize());
  const twin = new Map();
  faces.forEach((f, fi) => { for (let k = 0; k < 3; k += 1) twin.set(`${f[k]}_${f[(k + 1) % 3]}`, fi); });
  const strokes = [];
  const limit = Math.cos(o.crease ?? 0.42);
  faces.forEach((f, fi) => {
    for (let k = 0; k < 3; k += 1) {
      const [a, b] = [f[k], f[(k + 1) % 3]];
      const other = twin.get(`${b}_${a}`);
      if (a < b && other !== undefined && normals[fi].dot(normals[other]) < limit) strokes.push([P[a].toArray(), P[b].toArray()]);
    }
  });
  return new Solid(g, strokes, boxiness < 0.5);
}

// ---------------------------------------------------------------- 12. shell

/**
 * A surface over a heightfield: `height(u, v)` with u, v in 0..1 gives z over a w x d patch
 * (o.round makes the patch an ellipse). o.base adds a wall down to that z. Strokes: the border
 * and the two middle sections.
 */
export function shell(height, o = {}) {
  const { w = 1, d = 1, res = 12, round = false } = o;
  const h = typeof height === 'function' ? height : (u, v) => {
    const rows = height.length - 1; const cols = height[0].length - 1;
    const [fy, fx] = [v * rows, u * cols];
    const [y0, x0] = [Math.min(rows - 1, Math.floor(fy)), Math.min(cols - 1, Math.floor(fx))];
    const [ty, tx] = [fy - y0, fx - x0];
    return (height[y0][x0] * (1 - tx) + height[y0][x0 + 1] * tx) * (1 - ty) + (height[y0 + 1][x0] * (1 - tx) + height[y0 + 1][x0 + 1] * tx) * ty;
  };
  const at = (u, v) => [(u - 0.5) * w, (v - 0.5) * d, h(u, v)];
  const tri = [];
  const quad = (a, b, c, e) => tri.push(...a, ...b, ...c, ...a, ...c, ...e);
  let border = [];
  const strokes = [];
  if (round) {
    const rings = Math.max(2, Math.round(res / 2));
    const seg = res * 2;
    const polar = (i, j) => { const [rho, a] = [i / rings, (TAU * j) / seg]; return at(0.5 + 0.5 * rho * Math.cos(a), 0.5 + 0.5 * rho * Math.sin(a)); };
    for (let i = 0; i < rings; i += 1) for (let j = 0; j < seg; j += 1) {
      if (i === 0) tri.push(...polar(0, 0), ...polar(1, j), ...polar(1, j + 1));
      else quad(polar(i, j), polar(i + 1, j), polar(i + 1, j + 1), polar(i, j + 1));
    }
    border = Array.from({ length: seg + 1 }, (_, j) => polar(rings, j));
    strokes.push(Array.from({ length: rings * 2 + 1 }, (_, i) => (i <= rings ? polar(rings - i, seg / 2) : polar(i - rings, 0))));
  } else {
    for (let i = 0; i < res; i += 1) for (let j = 0; j < res; j += 1) quad(at(i / res, j / res), at((i + 1) / res, j / res), at((i + 1) / res, (j + 1) / res), at(i / res, (j + 1) / res));
    const line = (f) => Array.from({ length: res + 1 }, (_, i) => f(i / res));
    border = [...line((t) => at(t, 0)), ...line((t) => at(1, t)), ...line((t) => at(1 - t, 1)), ...line((t) => at(0, 1 - t))];
    strokes.push(line((t) => at(t, 0.5)), line((t) => at(0.5, t)));
  }
  strokes.push(border);
  if (typeof o.base === 'number') {
    for (let i = 0; i < border.length - 1; i += 1) {
      const [p, q] = [border[i], border[i + 1]];
      quad([p[0], p[1], o.base], [q[0], q[1], o.base], q, p);
    }
    strokes.push(border.map((p) => [p[0], p[1], o.base]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3));
  creaseNormals(g, o.crease ?? 60);
  return new Solid(g, strokes, false);
}

// ---------------------------------------------------------------- 13. scatter

/**
 * `count` copies of a solid thrown over a region, merged. region: { box: [w, d, h] } |
 * { disc: r } | { ball: r } | { ring: [r0, r1] } | { on: (rand, i) => [x, y, z] }, with optional
 * avoid: [{ x, y, r }]. o.scale [lo, hi], o.spin (about z) and o.tumble (any axis) vary the
 * copies. The copies' matrices are returned too (`.matrices`), for callers that instance instead.
 */
export function scatter(instance, count, region, seed = 1, o = {}) {
  const rand = mulberry32(seed);
  const [lo, hi] = o.scale ?? [1, 1];
  const place = () => {
    if (region.on) return region.on(rand, 0);
    if (region.box) return [(rand() - 0.5) * region.box[0], (rand() - 0.5) * region.box[1], rand() * (region.box[2] ?? 0)];
    if (region.ball) { for (;;) { const p = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1]; if (Math.hypot(...p) <= 1) return p.map((c) => c * region.ball); } }
    const [r0, r1] = region.ring ?? [0, region.disc ?? 1];
    const [a, rr] = [rand() * TAU, Math.sqrt(r0 * r0 + rand() * (r1 * r1 - r0 * r0))];
    return [rr * Math.cos(a), rr * Math.sin(a), 0];
  };
  const matrices = [];
  const pieces = [];
  const q = new THREE.Quaternion();
  for (let i = 0, tries = 0; i < count && tries < count * 30; tries += 1) {
    const p = region.on ? region.on(rand, i) : place();
    if ((region.avoid ?? []).some((c) => Math.hypot(p[0] - c.x, p[1] - c.y) < c.r)) continue;
    const s = lo + (hi - lo) * rand();
    if (o.tumble) q.setFromEuler(new THREE.Euler(rand() * TAU, rand() * TAU, rand() * TAU));
    else q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), o.spin === false ? 0 : rand() * TAU);
    const m = M4().compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(s, s, s));
    matrices.push(m);
    const copy = new Solid(instance.geometry.clone(), i < (o.strokes ?? count) ? instance.strokes : [], instance.silhouette).apply(m);
    pieces.push(copy);
    i += 1;
  }
  const out = join(pieces);
  out.matrices = matrices;
  return out;
}

// ---------------------------------------------------------------- 14. decal

// A single-stroke alphabet on a 4 x 6 grid: each glyph is polylines of "xy" digit pairs.
const FONT = {
  A: '00 26 40|12 32', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '00 06 26 44 42 20 00', E: '40 00 06 46|03 33',
  F: '00 06 46|03 33', G: '45 36 16 05 01 10 30 41 43 23', H: '00 06|40 46|03 43', I: '10 30|20 26|16 36', J: '01 10 20 31 36', K: '00 06|46 03 40',
  L: '06 00 40', M: '00 06 23 46 40', N: '00 06 40 46', O: '10 01 05 16 36 45 41 30 10', P: '00 06 36 45 44 33 03', Q: '10 01 05 16 36 45 41 30 10|22 40',
  R: '00 06 36 45 44 33 03|23 40', S: '45 36 16 05 04 13 33 42 41 30 10 01', T: '06 46|20 26', U: '06 01 10 30 41 46', V: '06 20 46', W: '06 10 23 30 46',
  X: '00 46|06 40', Y: '06 23 46|23 20', Z: '06 46 00 40', 0: '10 01 05 16 36 45 41 30 10|01 45', 1: '15 26 20|10 30', 2: '04 05 16 36 45 44 33 00 40',
  3: '05 16 36 45 44 33 13|33 42 41 30 10 01', 4: '30 36 02 42', 5: '46 06 03 33 42 41 30 10 01', 6: '36 16 05 01 10 30 41 42 33 03', 7: '06 46 20',
  8: '13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33', 9: '10 30 41 45 36 16 05 04 13 43', '+': '03 43|21 25', '-': '03 43', '.': '20 21', '/': '00 46',
  'Ω': '00 10 12 03 05 16 36 45 43 32 30 40',
};

/** Polylines [[x, y], ...] for a line of text, cap height `size`: starting at (x, y) ('left'), ending there ('right') or centred on it. */
export function textStrokes(text, x = 0, y = 0, size = 0.1, align = 'centre') {
  const u = size / 6;
  const chars = [...String(text).toUpperCase()];
  const width = chars.length * 6 * u - 2 * u;
  const x0 = align === 'left' ? x : align === 'right' ? x - width : x - width / 2;
  return chars.flatMap((ch, i) => (FONT[ch] ?? '').split('|').filter(Boolean).map((line) => line.split(' ').map((pt) => [x0 + (i * 6 + Number(pt[0])) * u, y + (Number(pt[1]) - 3) * u])));
}

/**
 * Marks on a surface, as vector art (no texture): `painter(pen)` draws in the xy plane, the
 * result lies on z = 0 facing +z, a hair above the surface. pen: line(pts), ring(x, y, r),
 * rect(x, y, w, h, filled), dot(x, y, r), fill(polygon), text(str, x, y, size, align).
 * Lines become strokes (so they are in the 2D sketch too); fills become thin geometry.
 */
export function decal(painter, o = {}) {
  const lift = o.lift ?? 0.003;
  const fills = [];
  const strokes = [];
  const pen = {
    line(pts) { strokes.push(pts.map(([x, y]) => [x, y, lift])); return pen; },
    ring(x, y, r, n = 16) { strokes.push(ring(r, lift, n).map((p) => [p[0] + x, p[1] + y, lift])); return pen; },
    fill(poly) { fills.push(plain(new THREE.ShapeGeometry(new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, y))))).translate(0, 0, lift)); return pen; },
    rect(x, y, w, h, filled = false) {
      const poly = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
      return filled ? pen.fill(poly) : pen.line([...poly, poly[0]]);
    },
    dot(x, y, r, n = 8) { return pen.fill(oval(r, r, n).map(([px, py]) => [px + x, py + y])); },
    text(str, x, y, size, align) { for (const line of textStrokes(str, x, y, size, align)) pen.line(line); return pen; },
  };
  painter(pen);
  return new Solid(fills.length > 0 ? mergeGeometry(fills) : emptyGeometry(), strokes, false);
}

/** The fourteen constructors by name (the test walks this list). */
export const KIT = Object.freeze({ box, cylinder, sphere, capsule, torus, lathe, extrude, tube, ribbon, rod, hull, shell, scatter, decal });
