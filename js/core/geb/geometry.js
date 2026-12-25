/**
 * Triangles in three geometries, for GEB lesson 11 (consistency, completeness and the parallel postulate). Pure.
 *
 * On a sphere the sides of a triangle are great circles and its angles add to more than 180 degrees: the excess,
 * in radians, times R² is its area. On the page they add to exactly 180. On a hyperbolic plane they add to less, and
 * the defect, in radians, times R² is the area there. All angles are in degrees.
 *
 *   point(lat, lon) -> unit vector             sphericalAngles([[lat, lon] x3]) -> [A, B, C]
 *   angleSum, excess, excessRad, defect, sphereArea(angles, R), hyperbolicArea(angles, R), areaChain(angles, R)
 *   geometryOf(angles) -> 'elliptic' | 'euclidean' | 'hyperbolic'
 *   flatTriangle(angles) -> three points of the page        flatAngles(points) -> angles
 *   checkSphere(vertices) -> faults     view(lat0, lon0) -> v -> [x, y, depth]     greatArc(a, b, n) -> n + 1 points
 */
export const BUILT = true;

const RAD = Math.PI / 180;
const EPS = 1e-9;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const scale = (a, k) => a.map((x) => x * k);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The unit vector at a latitude and longitude, in degrees: x towards (0, 0), y towards (0, 90), z to the north pole. */
export function point(lat, lon) {
  const p = lat * RAD; const l = lon * RAD;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}

/** The angle at a between the great circles to b and to c, in degrees. */
export function angleAt(a, b, c) {
  const tb = sub(b, scale(a, dot(a, b)));
  const tc = sub(c, scale(a, dot(a, c)));
  return Math.atan2(len(cross(tb, tc)), dot(tb, tc)) / RAD;
}

/** The three angles of a spherical triangle given by its vertices [[lat, lon], ...]. */
export function sphericalAngles(vertices) {
  const [a, b, c] = vertices.map(([la, lo]) => point(la, lo));
  return [angleAt(a, b, c), angleAt(b, c, a), angleAt(c, a, b)];
}

export const angleSum = (angles) => angles.reduce((s, x) => s + x, 0);
export const excess = (angles) => angleSum(angles) - 180;
export const excessRad = (angles) => excess(angles) * RAD;
export const defect = (angles) => 180 - angleSum(angles);
/** Area on a sphere of radius R: the excess in radians times R². */
export const sphereArea = (angles, R) => excessRad(angles) * R * R;
/** Area on a hyperbolic plane of curvature −1/R²: the defect in radians times R². */
export const hyperbolicArea = (angles, R) => defect(angles) * RAD * R * R;
/** The steps from the angles to the area on the sphere: [sum, excess, excess in radians, area]. */
export const areaChain = (angles, R) => [angleSum(angles), excess(angles), excessRad(angles), sphereArea(angles, R)];

/** Which geometry a triangle with these angles lives in, by its angle sum. */
export function geometryOf(angles) {
  const s = angleSum(angles);
  if (s > 180 + EPS) return 'elliptic';
  if (s < 180 - EPS) return 'hyperbolic';
  return 'euclidean';
}

/** A flat triangle with these angles: A at the origin, B on the x axis (y up), side AB of length 1. */
export function flatTriangle(angles) {
  if (angles.length !== 3 || angles.some((x) => !(x > 0)) || Math.abs(angleSum(angles) - 180) > 1e-6) throw new RangeError('a flat triangle has three positive angles adding to 180');
  const [A, , C] = angles.map((x) => x * RAD);
  const b = Math.sin(angles[1] * RAD) / Math.sin(C); // the side opposite B, with AB = 1
  return [[0, 0], [1, 0], [b * Math.cos(A), b * Math.sin(A)]];
}

/** The angles of a flat triangle at its three points. */
export function flatAngles(pts) {
  const at = (p, q, r) => {
    const u = [q[0] - p[0], q[1] - p[1]]; const v = [r[0] - p[0], r[1] - p[1]];
    return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]) / RAD;
  };
  return [at(pts[0], pts[1], pts[2]), at(pts[1], pts[2], pts[0]), at(pts[2], pts[0], pts[1])];
}

/** A spherical triangle has three distinct, non-opposite vertices that do not lie on one great circle. */
export function checkSphere(vertices) {
  if (!Array.isArray(vertices) || vertices.length !== 3) return ['a triangle has three vertices'];
  const out = [];
  vertices.forEach((v, i) => {
    if (!Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite)) out.push(`vertex ${i + 1} is [latitude, longitude]`);
    else if (Math.abs(v[0]) > 90) out.push(`vertex ${i + 1} has a latitude past a pole`);
  });
  if (out.length) return out;
  const P = vertices.map(([la, lo]) => point(la, lo));
  for (let i = 0; i < 3; i += 1) for (let j = i + 1; j < 3; j += 1) if (len(cross(P[i], P[j])) < 1e-6) out.push(`vertices ${i + 1} and ${j + 1} are the same point or opposite points`);
  if (!out.length && Math.abs(dot(cross(P[0], P[1]), P[2])) < 1e-6) out.push('the three vertices lie on one great circle');
  return out;
}

/** An orthographic view centred on (lat0, lon0): x to the east, y to the north, depth towards the viewer. */
export function view(lat0, lon0) {
  const p = lat0 * RAD; const l = lon0 * RAD;
  const east = [-Math.sin(l), Math.cos(l), 0];
  const north = [-Math.sin(p) * Math.cos(l), -Math.sin(p) * Math.sin(l), Math.cos(p)];
  const toward = point(lat0, lon0);
  return (v) => [dot(v, east), dot(v, north), dot(v, toward)];
}

/** n + 1 points along the shorter great arc from a to b (unit vectors). */
export function greatArc(a, b, n) {
  const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const s = Math.sin(w);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    if (s < EPS) return [...a];
    const ka = Math.sin((1 - t) * w) / s; const kb = Math.sin(t * w) / s;
    return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
  });
}

/** A small arc on the sphere around vertex a, from the direction of b to the direction of c, at angular radius r (radians). */
export function cornerArc(a, b, c, r, n = 8) {
  const unit = (v) => scale(v, 1 / len(v));
  const tb = unit(sub(b, scale(a, dot(a, b)))); const tc = unit(sub(c, scale(a, dot(a, c))));
  const w = Math.atan2(len(cross(tb, tc)), dot(tb, tc)); const s = Math.sin(w);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n; const k1 = Math.sin((1 - t) * w) / s; const k2 = Math.sin(t * w) / s;
    const d = [tb[0] * k1 + tc[0] * k2, tb[1] * k1 + tc[1] * k2, tb[2] * k1 + tc[2] * k2];
    return [a[0] * Math.cos(r) + d[0] * Math.sin(r), a[1] * Math.cos(r) + d[1] * Math.sin(r), a[2] * Math.cos(r) + d[2] * Math.sin(r)];
  });
}
