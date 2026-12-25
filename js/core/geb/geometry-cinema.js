/**
 * Computations behind episode 4 of the cinema, "Consistency and geometry" (js/cinema/episodes/ep04-*.js). Pure.
 *
 *   saddle: the surface y = h(x, z) = y0 + k (x² − z²); geodesic(a, b) relaxes a chain of points on the surface until it is
 *     the shortest path between a and b (a discrete geodesic); angleAt(side1, side2) measures the angle between two sides
 *     at their common start in 3D; geodesicTriangle(vertices) -> { sides, angles, sum }.
 *   pq2: the modified pq-system (axiom schemas xp-qx- and xp-qx, rule xpyqz -> xpy-qz-); theorem(x, y, z); READINGS of q
 *     (equals, at least, less than, equals or exceeds by one); verdict(reading, bounds) -> { falseTheorems, trueNonTheorems,
 *     consistent, complete }.
 *   cycle: the three theorems TbZ, ZbE, EbT; satisfiable(relation, values) counts assignments that make all three true.
 *   resonance: amplitude(f, f0, damping) of a glass driven at f with its own note f0; BREAK the amplitude that shatters it.
 */

// ---- the saddle and its geodesics -----------------------------------------------------------------------------------
export const SADDLE = Object.freeze({ y0: 0.1, k: 0.16 });
export const saddleY = (x, z, s = SADDLE) => s.y0 + s.k * (x * x - z * z);
const onSaddle = ([x, , z], s) => [x, saddleY(x, z, s), z];
/** The nearest point of the surface to q (a few Newton steps along the gradient of y − h(x, z)). */
function toSurface(q, s) {
  let p = q;
  for (let i = 0; i < 4; i += 1) { const F = p[1] - saddleY(p[0], p[2], s); const g = [-2 * s.k * p[0], 1, 2 * s.k * p[2]]; const gg = g[0] * g[0] + 1 + g[2] * g[2]; p = [p[0] - (F * g[0]) / gg, p[1] - F / gg, p[2] - (F * g[2]) / gg]; }
  return p;
}
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The length of a chain of points. */
export const chainLength = (pts) => pts.reduce((sum, p, i) => (i ? sum + len(sub(p, pts[i - 1])) : 0), 0);

/**
 * A discrete geodesic on the saddle from a to b (each [x, z]): n + 1 points, relaxed by moving every inner point to the
 * middle of its neighbours and back onto the surface until the chain stops getting shorter.
 */
export function geodesic(a, b, { n = 32, rounds = 1500, s = SADDLE } = {}) {
  let pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return onSaddle([a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u], s); });
  for (let r = 0; r < rounds; r += 1) {
    const next = pts.map((p, i) => (i === 0 || i === n ? p : toSurface([(pts[i - 1][0] + pts[i + 1][0]) / 2, (pts[i - 1][1] + pts[i + 1][1]) / 2, (pts[i - 1][2] + pts[i + 1][2]) / 2], s)));
    pts = next;
  }
  return pts;
}

/** The angle in degrees between two sides leaving the same point (each a chain starting at that point). */
export function angleAt(side1, side2) {
  const u = sub(side1[2], side1[0]); const v = sub(side2[2], side2[0]);
  const c = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (len(u) * len(v));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** A triangle of geodesics with vertices [[x, z] x3]: its three sides (AB, BC, CA) and its three angles measured from them. */
export function geodesicTriangle(vertices, opts = {}) {
  const [A, B, C] = vertices;
  const sides = [geodesic(A, B, opts), geodesic(B, C, opts), geodesic(C, A, opts)];
  const rev = (p) => [...p].reverse();
  const angles = [angleAt(sides[0], rev(sides[2])), angleAt(sides[1], rev(sides[0])), angleAt(sides[2], rev(sides[1]))];
  return { sides, angles, sum: angles[0] + angles[1] + angles[2] };
}

// ---- the modified pq-system and its readings ------------------------------------------------------------------------
/** A string x p y q z is a theorem of the modified pq-system exactly when z = x + y or z = x + y − 1 (by its rules). */
export function pq2Theorems({ max = 6, zMax = 13 } = {}) {
  const out = new Set(); const key = (x, y, z) => `${x},${y},${z}`; const queue = [];
  for (let x = 1; x <= max; x += 1) { queue.push([x, 1, x + 1], [x, 1, x]); } // schema I: xp-qx- ; schema II: xp-qx
  while (queue.length) {
    const [x, y, z] = queue.pop(); if (y > max || z > zMax || out.has(key(x, y, z))) continue;
    out.add(key(x, y, z)); queue.push([x, y + 1, z + 1]); // the rule: xpyqz -> xpy-qz-
  }
  return out;
}
export const READINGS = Object.freeze({
  equals: Object.freeze({ says: 'equals', holds: (s, z) => z === s }),
  atLeast: Object.freeze({ says: 'is at least', holds: (s, z) => s >= z }),
  lessThan: Object.freeze({ says: 'is less than', holds: (s, z) => s < z }),
  equalsOrOne: Object.freeze({ says: 'equals, or exceeds by 1', holds: (s, z) => s === z || s === z + 1 }),
});
/** How a reading of q fares over every string x p y q z with x, y up to max and z up to zMax. */
export function verdict(reading, { max = 6, zMax = 13 } = {}) {
  const T = pq2Theorems({ max, zMax }); const r = READINGS[reading]; let falseTheorems = 0; let trueNonTheorems = 0;
  for (let x = 1; x <= max; x += 1) for (let y = 1; y <= max; y += 1) for (let z = 1; z <= zMax; z += 1) {
    const th = T.has(`${x},${y},${z}`); const tr = r.holds(x + y, z);
    if (th && !tr) falseTheorems += 1; if (!th && tr) trueNonTheorems += 1;
  }
  return { falseTheorems, trueNonTheorems, consistent: falseTheorems === 0, complete: trueNonTheorems === 0 };
}

// ---- three players, or three numbers: internal consistency ------------------------------------------------------------
export const CYCLE = Object.freeze([['T', 'Z'], ['Z', 'E'], ['E', 'T']]);
/** How many assignments of values to T, Z, E make all three theorems x b y true when b is read as `relation`. */
export function satisfiable(relation, values) {
  let n = 0;
  for (const T of values) for (const Z of values) for (const E of values) { const v = { T, Z, E }; if (CYCLE.every(([a, b]) => relation(v[a], v[b]))) n += 1; }
  return n;
}

// ---- a glass and its own note -----------------------------------------------------------------------------------------
export const BREAK = 12;
/** The steady swing of a glass with its own note f0 driven at f (unit force; damping as a fraction of f0). */
export const amplitude = (f, f0, damping = 0.04) => f0 * f0 / Math.sqrt((f0 * f0 - f * f) ** 2 + (damping * f0 * f) ** 2);

// ---- areas on the unit sphere by counting (deep dive 1 of episode 4) ---------------------------------------------------
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** n points spread evenly over the unit sphere (a Fibonacci lattice). */
export const spherePoints = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n; const r = Math.sqrt(1 - y * y); const a = i * Math.PI * (3 - Math.sqrt(5)); return [r * Math.cos(a), r * Math.sin(a), y]; });
/** Is p inside the spherical triangle a, b, c (unit vectors)? On the same side of each side's plane as the third corner. */
export const inTriangle = (p, a, b, c) => [[a, b, c], [b, c, a], [c, a, b]].every(([u, v, w]) => { const nrm = cross3(u, v); return Math.sign(dot3(p, nrm)) === Math.sign(dot3(w, nrm)); });
/** Is p in the lune between the half great circles from pole to pole at longitudes 0 and theta (radians)? */
export const inLune = (p, theta) => { let lon = Math.atan2(p[1], p[0]); if (lon < 0) lon += 2 * Math.PI; return lon <= theta; };
/** An area on the unit sphere counted as the share of the lattice's points inside, times 4π. */
export const countedArea = (inside, n = 60000) => { const pts = spherePoints(n); let k = 0; for (const p of pts) if (inside(p)) k += 1; return (4 * Math.PI * k) / n; };
