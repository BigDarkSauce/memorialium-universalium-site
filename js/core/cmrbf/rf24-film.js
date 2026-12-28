/**
 * Station rf24 (book cmrbf, "Two eyes: binocular geometry and disparity"): the helpers its films need beyond binocular.js and
 * the read-only cmrb stereo.js. Pure: no DOM, no Math.random, no clock. Eyes at (-I/2, 0) and (+I/2, 0) look along +y; metres.
 *
 *   angleByVectors(I, p)        the angle between the two lines of sight to p, from the dot product of unit vectors (degrees):
 *                               an independent route to the vergence 2 atan(I/2Z)
 *   vergenceRate(I, Z)          the exact derivative of the vergence, I/(Z² + I²/4) rad a metre (the small-angle one is I/Z²)
 *   horopterOnRay(I, Z, theta)  how far from the eyes' midpoint, along a ray theta degrees off the midline, the Vieth-Müller
 *                               circle of fixation Z lies
 *   shadowGap(I, d, W)          two lamps I apart, a post on the midline at d, a wall at W: where its two shadows fall, gap I(W-d)/d
 *   imageX(eyeX, p)             the horizontal image coordinate of p for an eye at eyeX (tangent of its angle off straight ahead)
 *   order(I, a, b)              in each eye, is a left of b?
 *   rds({...})                  a one-row random-dot stereogram from a seeded generator, a centre band shifted in the right image
 *   matchFraction(L, R, d, a, b) the share of positions in [a, b) where L at x + d equals R at x
 *   stripLandings(I, Z, Zb, e)  where the two eyes' rays grazing an edge at (e, Z) land on a wall at Zb
 *   rds2d({...}), match2d(...)  Julesz's square: two n × n seeded dot images, a central square shifted in the right one
 */

const DEG = Math.PI / 180;

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** Angle between the lines of sight from both eyes to p = [x, y], by acos of the dot product of the unit vectors. @returns {number} degrees */
export function angleByVectors(I, p) {
  positive('I', I);
  if (!(Array.isArray(p) && p.length === 2 && p[1] > 0)) throw new RangeError('p must be [x, y] in front of the eyes');
  const a = [p[0] + I / 2, p[1]]; const b = [p[0] - I / 2, p[1]];
  const c = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
  return Math.acos(Math.min(1, Math.max(-1, c))) / DEG;
}

/** Exact rate at which the vergence falls with distance: |dv/dZ| = I/(Z² + I²/4) (radians a metre). */
export function vergenceRate(I, Z) {
  positive('I', I); positive('Z', Z);
  return I / (Z * Z + (I * I) / 4);
}

/** Distance from the eyes' midpoint, along a ray theta degrees off the midline, to the Vieth-Müller circle of fixation Z. */
export function horopterOnRay(I, Z, theta) {
  positive('I', I); positive('Z', Z);
  if (!(Z > I / 2)) throw new RangeError('fixation must lie beyond half the interocular distance');
  if (!(Math.abs(theta) < 90)) throw new RangeError('the ray must point forward');
  const c = (Z * Z - (I * I) / 4) / (2 * Z); const R = Z - c; const u = [Math.sin(theta * DEG), Math.cos(theta * DEG)];
  const uc = u[1] * c;
  return uc + Math.sqrt(uc * uc - c * c + R * R);
}

/** Two lamps at (-I/2, 0) and (I/2, 0), a post at (0, d), a wall at y = W: the shadows' x on the wall and their gap. */
export function shadowGap(I, d, W) {
  positive('I', I); positive('d', d);
  if (!(W > d)) throw new RangeError('the wall must stand behind the post');
  const land = (l) => l * (1 - W / d);
  return { ofLeft: land(-I / 2), ofRight: land(I / 2), gap: (I * (W - d)) / d };
}

/** Horizontal image coordinate of p = [x, y] for an eye at (eyeX, 0): (x - eyeX)/y. */
export function imageX(eyeX, p) {
  if (!(p[1] > 0)) throw new RangeError('the point must lie in front');
  return (p[0] - eyeX) / p[1];
}

/** In the left and the right eye, does point a lie to the left of point b? */
export function order(I, a, b) {
  positive('I', I);
  return { left: imageX(-I / 2, a) < imageX(-I / 2, b), right: imageX(I / 2, a) < imageX(I / 2, b) };
}

/** A small linear congruential generator (Numerical Recipes constants), seeded: bits 0 or 1. */
export function bits(seed, n) {
  let s = (seed >>> 0) || 1; const out = new Array(n);
  for (let i = 0; i < n; i += 1) { s = (Math.imul(1664525, s) + 1013904223) >>> 0; out[i] = s >>> 31; }
  return out;
}

/**
 * A one-row random-dot stereogram: the left image is n seeded dots; the right copies it, but the band [lo, hi) is taken from
 * `shift` places to the right (so it is matched at disparity `shift`), and the dots it uncovers are fresh ones.
 * @param {{ n?: number, seed?: number, lo?: number, hi?: number, shift?: number }} [p]
 * @returns {{ left: number[], right: number[], lo: number, hi: number, shift: number }}
 */
export function rds({ n = 40, seed = 7, lo = 14, hi = 26, shift = 2 } = {}) {
  if (!(Number.isInteger(n) && Number.isInteger(lo) && Number.isInteger(hi) && Number.isInteger(shift))) throw new RangeError('integers only');
  if (!(lo >= 0 && hi <= n - shift && lo < hi)) throw new RangeError('the band must fit inside the row');
  const left = bits(seed, n); const fresh = bits(seed + 101, n); const right = left.slice();
  for (let x = lo; x < hi; x += 1) right[x] = left[x + shift];
  for (let x = hi; x < hi + shift; x += 1) right[x] = fresh[x];
  return { left, right, lo, hi, shift };
}

/** Share of x in [a, b) where left[x + d] equals right[x] (both inside the row). */
export function matchFraction(left, right, d, a, b) {
  let k = 0; let n = 0;
  for (let x = a; x < b; x += 1) { const y = x + d; if (y < 0 || y >= left.length || x < 0 || x >= right.length) continue; n += 1; if (left[y] === right[x]) k += 1; }
  if (!n) throw new RangeError('no positions to compare');
  return k / n;
}

/** The disparity in [-dmax, dmax] with the largest match fraction over [a, b) (the smallest |d| on a tie). */
export function bestDisparity(left, right, a, b, dmax = 4) {
  let best = 0; let bf = -1;
  for (let m = 0; m <= dmax; m += 1) for (const d of m ? [m, -m] : [0]) { const f = matchFraction(left, right, d, a, b); if (f > bf + 1e-12) { bf = f; best = d; } }
  return { d: best, fraction: bf };
}

/**
 * Rays from each eye grazing an edge at (e, Z) land on a wall at Zb: x0 + (e - x0) Zb/Z. The strip between the two landings
 * is seen by one eye only.
 */
export function stripLandings(I, Z, Zb, e = 0) {
  positive('I', I); positive('Z', Z);
  if (!(Zb > Z)) throw new RangeError('the wall must lie behind the edge');
  const land = (x0) => x0 + ((e - x0) * Zb) / Z;
  const L = land(-I / 2); const R = land(I / 2);
  return { left: L, right: R, width: L - R };
}

/**
 * A two-dimensional random-dot stereogram (Julesz): the left image is n × n seeded dots; the right copies it, but its central
 * square [lo, hi)² is taken from `shift` places to the right (so it matches at disparity `shift`), and the dots it uncovers are
 * fresh ones. Neither image alone shows the square.
 * @returns {{ left: number[][], right: number[][], n: number, lo: number, hi: number, shift: number }}
 */
export function rds2d({ n = 20, seed = 7, lo = 6, hi = 14, shift = 2 } = {}) {
  if (!(Number.isInteger(n) && Number.isInteger(lo) && Number.isInteger(hi) && Number.isInteger(shift))) throw new RangeError('integers only');
  if (!(lo >= 0 && lo < hi && hi + shift <= n)) throw new RangeError('the square must fit inside the image');
  const flat = bits(seed, n * n); const fresh = bits(seed + 101, n * n);
  const left = Array.from({ length: n }, (_, y) => flat.slice(y * n, y * n + n));
  const right = left.map((row, y) => row.map((v, x) => {
    if (y < lo || y >= hi) return v;
    if (x >= lo && x < hi) return row[x + shift];
    if (x >= hi && x < hi + shift) return fresh[y * n + x];
    return v;
  }));
  return { left, right, n, lo, hi, shift };
}
/** Share of the cells (x, y) with `inside(x, y)` where left[y][x + d] equals right[y][x]. */
export function match2d(left, right, d, inside) {
  let k = 0; let m = 0; const n = left.length;
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const u = x + d; if (u < 0 || u >= n || !inside(x, y)) continue; m += 1; if (left[y][u] === right[y][x]) k += 1; }
  if (!m) throw new RangeError('no cells to compare');
  return k / m;
}
