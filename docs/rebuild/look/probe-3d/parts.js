// Geometry helpers: lathe profiles with fillets, rounded boxes, swept tubes, knurled posts, noise blobs.
import * as THREE from './vendor/three/three.module.js';
import { RoundedBoxGeometry } from './vendor/three/addons/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from './vendor/three/addons/BufferGeometryUtils.js';
import { noise3 } from './tex.js';

const V2 = (x, y) => new THREE.Vector2(x, y);

/** Rounded box: w,h,d with corner radius r (the cheapest big win: every edge catches a highlight). */
export function rbox(w, h, d, r = 0.08, seg = 3) { return new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)); }

/**
 * Lathe from a profile [[r, y], ...] (bottom to top). Corners listed in `fillet` (indices) are rounded
 * by radius f with a few arc points, so a turned part never shows a razor edge.
 */
export function lathe(profile, { segments = 40, fillet = 0.04, filletAll = true, phi = Math.PI * 2 } = {}) {
  const pts = [];
  for (let i = 0; i < profile.length; i++) {
    const p = V2(...profile[i]);
    if (!filletAll || i === 0 || i === profile.length - 1 || fillet <= 0) { pts.push(p); continue; }
    const a = V2(...profile[i - 1]), b = V2(...profile[i + 1]);
    const da = a.clone().sub(p), db = b.clone().sub(p);
    const f = Math.min(fillet, da.length() / 2.1, db.length() / 2.1);
    const pa = p.clone().add(da.normalize().multiplyScalar(f)), pb = p.clone().add(db.normalize().multiplyScalar(f));
    for (let k = 0; k <= 3; k++) { const t = k / 3; const q = pa.clone().multiplyScalar((1 - t) * (1 - t)).add(p.clone().multiplyScalar(2 * t * (1 - t))).add(pb.clone().multiplyScalar(t * t)); pts.push(q); }
  }
  pts.forEach((q) => { q.x = Math.max(q.x, 0.0001); });
  const g = new THREE.LatheGeometry(pts, segments, 0, phi);
  return g;
}

/** Brass binding post: knurled nut on a threaded stud on a washer. Returns geometry with base at y=0; top port at y=1.05*s. */
export function bindingPost(s = 1) {
  const prof = [[0, 0], [0.42, 0], [0.42, 0.08], [0.2, 0.08], [0.2, 0.3], [0.36, 0.3], [0.38, 0.34], [0.38, 0.72], [0.34, 0.76], [0.14, 0.78], [0.14, 1.0], [0.11, 1.05], [0, 1.05]].map(([r, y]) => [r * s, y * s]);
  const g = lathe(prof, { segments: 48, fillet: 0.025 * s });
  // knurl: radial ridges on the nut band
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / s; if (y < 0.33 || y > 0.75) continue;
    const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); if (r < 0.3 * s) continue;
    const a = Math.atan2(z, x); const k = 1 + 0.05 * Math.max(0, Math.cos(a * 18));
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** Tube along a smooth path through points (wires, leads, stalks). */
export function tube(points, radius = 0.1, { tubular = 96, radial = 10, closed = false, tension = 0.5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', tension);
  const g = new THREE.TubeGeometry(curve, tubular, radius, radial, closed);
  g.userData.curve = curve;
  return g;
}

/** A wire between two ports that sags under its own weight and rests on the board between them. */
export function sagWire(a, b, floorY, { lift = 0.6, rest = 0.22, bulge = [0, 0, 0] } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const up = (p, dy) => [p.x, p.y + dy, p.z];
  const lerp = (t) => A.clone().lerp(B, t).add(new THREE.Vector3(...bulge).multiplyScalar(Math.sin(t * Math.PI)));
  const m1 = lerp(0.28), m2 = lerp(0.5), m3 = lerp(0.72);
  return [up(A, 0), up(A, lift), [m1.x, floorY + rest + 0.25, m1.z], [m2.x, floorY + rest, m2.z], [m3.x, floorY + rest + 0.25, m3.z], up(B, lift), up(B, 0)];
}

/** Protein-like blob: icosphere displaced by 3D noise, smooth normals. scale = [sx, sy, sz]. */
export function blob(scale = [1, 1, 1], { detail = 4, amp = 0.18, freq = 1.6, seed = 1 } = {}) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const n = noise3(seed); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 1 + amp * (n(v.x * freq, v.y * freq, v.z * freq) + 0.5 * n(v.x * freq * 2.3 + 7, v.y * freq * 2.3, v.z * freq * 2.3));
    v.multiplyScalar(d); v.set(v.x * scale[0], v.y * scale[1], v.z * scale[2]);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export { mergeGeometries, mergeVertices };

/** Mesh helper: geometry + material, cast/receive shadow, placed. */
export function mesh(geo, mat, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos); m.rotation.set(...rot); if (Array.isArray(scale)) m.scale.set(...scale); else m.scale.setScalar(scale);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}
