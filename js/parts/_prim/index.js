/**
 * Part primitives. Every hard edge is bevelled here, so no part can show a razor edge (note 26 section 5).
 * This is the only place allowed to call BoxGeometry or CylinderGeometry; a test enforces it.
 */
import * as THREE from '../../../vendor/three/three.module.js';

const V2 = (x, y) => new THREE.Vector2(x, y);

/**
 * Rounded box. A unit cube with an odd number of segments has no vertex on a mid-plane, so pushing each
 * vertex to its corner and out along its direction spends every segment on the rounding.
 */
export function rbox(w, h, d, r = 0.08, seg = 3) {
  const radius = Math.max(1e-4, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
  const n = seg * 2 + 1;
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const inner = [w / 2 - radius, h / 2 - radius, d / 2 - radius];
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const sign = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)];
    // The innermost ring of each face maps to the face normal exactly, so flat faces stay flat.
    const bend = (c) => Math.sign(c) * Math.max(0, (Math.abs(c) * 2 - 1 / n) / (1 - 1 / n));
    v.set(bend(v.x), bend(v.y), bend(v.z)).normalize();
    nor.setXYZ(i, v.x, v.y, v.z);
    pos.setXYZ(i, inner[0] * sign[0] + v.x * radius, inner[1] * sign[1] + v.y * radius, inner[2] * sign[2] + v.z * radius);
  }
  g.computeBoundingSphere();
  return g;
}

/** Lathe from a profile [[radius, y], ...] bottom to top, inner corners rounded by `fillet`. */
export function lathe(profile, { segments = 40, fillet = 0.04, filletAll = true } = {}) {
  const pts = [];
  profile.forEach(([r, y], i) => {
    const p = V2(r, y);
    if (!filletAll || i === 0 || i === profile.length - 1 || fillet <= 0) { pts.push(p); return; }
    const da = V2(...profile[i - 1]).sub(p);
    const db = V2(...profile[i + 1]).sub(p);
    const f = Math.min(fillet, da.length() / 2.1, db.length() / 2.1);
    const pa = p.clone().add(da.normalize().multiplyScalar(f));
    const pb = p.clone().add(db.normalize().multiplyScalar(f));
    for (let k = 0; k <= 3; k += 1) {
      const t = k / 3;
      pts.push(pa.clone().multiplyScalar((1 - t) ** 2).add(p.clone().multiplyScalar(2 * t * (1 - t))).add(pb.clone().multiplyScalar(t * t)));
    }
  });
  for (const q of pts) q.x = Math.max(q.x, 1e-4);
  return new THREE.LatheGeometry(pts, segments);
}

/** Cylinder with bevelled rims, base at y = 0. */
export function cyl(radius, height, { bevel = 0.03, segments = 24 } = {}) {
  const b = Math.min(bevel, radius / 2, height / 2);
  return lathe([[0, 0], [radius - b, 0], [radius, b], [radius, height - b], [radius - b, height], [0, height]], { segments, filletAll: false });
}

/** Open cylinder wall carrying a wrapped label (u round, v along the axis), centred on the origin. */
export function sleeve(radius, length, segments = 72) {
  return new THREE.CylinderGeometry(radius, radius, length, segments, 1, true);
}

/** Tube along a smooth path through points. The curve is kept on geometry.userData.curve. */
export function tube(points, radius, { tubular = 96, radial = 10, tension = 0.5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', tension);
  const g = new THREE.TubeGeometry(curve, tubular, radius, radial, false);
  g.userData.curve = curve;
  return g;
}

export const ball = (radius, w = 12, h = 8) => new THREE.SphereGeometry(radius, w, h);

/** A flat filled circle in the x-y plane, facing +z (a cut face seen end on, a space seen in section). */
export const disc = (radius, segments = 32) => new THREE.CircleGeometry(radius, segments);

/** Brass binding post: knurled nut on a stud on a washer. Base at y = 0, top at POST_TOP * s. */
export const POST_TOP = 1.05;
export function bindingPost(s = 1) {
  const profile = [[0, 0], [0.42, 0], [0.42, 0.08], [0.2, 0.08], [0.2, 0.3], [0.36, 0.3], [0.38, 0.34], [0.38, 0.72], [0.34, 0.76], [0.14, 0.78], [0.14, 1.0], [0.11, POST_TOP], [0, POST_TOP]];
  const g = lathe(profile.map(([r, y]) => [r * s, y * s]), { segments: 48, fillet: 0.025 * s });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const y = p.getY(i) / s;
    const x = p.getX(i);
    const z = p.getZ(i);
    if (y < 0.33 || y > 0.75 || Math.hypot(x, z) < 0.3 * s) continue;
    const k = 1 + 0.05 * Math.max(0, Math.cos(Math.atan2(z, x) * 18));
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** Merge geometries that have position and normal (indexed or not) into one non-indexed geometry. */
export function merge(geometries) {
  const flat = geometries.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = flat.reduce((n, g) => n + g.attributes.position.count, 0);
  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  let at = 0;
  for (const g of flat) {
    position.set(g.attributes.position.array, at);
    normal.set(g.attributes.normal.array, at);
    at += g.attributes.position.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  for (const g of flat) g.dispose();
  for (const g of geometries) g.dispose();
  return out;
}

/** Mesh with shadows set and a pose. */
export function mesh(geometry, material, { pos = [0, 0, 0], rot = [0, 0, 0], cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

/** A wire's path between two world points: rises off each post, sags, and rests just above `floorY`. */
export function sagPath(a, b, floorY, { lift = 0.7, rest = 0.22, bulge = [0, 0, 0] } = {}) {
  const at = (t) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t + bulge[k] * Math.sin(t * Math.PI));
  const down = (t, extra) => { const p = at(t); return [p[0], floorY + rest + extra, p[2]]; };
  return [a, [a[0], a[1] + lift, a[2]], down(0.28, 0.25), down(0.5, 0), down(0.72, 0.25), [b[0], b[1] + lift, b[2]], b];
}
