/**
 * Figure and ground as regions the cinema can draw and prove (episode 3, js/cinema/episodes/ep03-*.js). Pure: no DOM,
 * no clock, no randomness. Built on the interlocking cell of js/core/geb/tiling.js.
 *
 * Everything lives in the unit square [0, 1]²: a cell is cut by the interlock curve into a figure and a ground; a tiling
 * repeats the cell n × n times, every other cell turned a quarter (as the lesson's tiling plate does); an island is a
 * blob in the middle of a cell, so its ground reaches all round it.
 *
 *   cell({ seed, bump, samples }) -> { curve, figure, ground }           polygons in [0, 1]²
 *   inside(poly, [x, y]) -> boolean                                    even-odd rule
 *   halfTurn([x, y]) -> [1 - x, 1 - y]
 *   island({ seed, r, points }) -> polygon                             a radial blob about the centre
 *   tileTone(n, { seed, bump }) -> ([x, y]) -> 1 figure | 0 ground     the tiling, cells (i, j) turned when i + j is odd
 *   tileCurves(n, opts) -> [polyline]                                  each cell's dividing curve, in the square
 *   tileEdges(n, opts) -> [polyline]                                   every line where the tone changes: curves and border runs
 *   raster(toneAt, res) -> Uint8Array(res²)                            the tone at each cell centre
 *   shapes(grid, res, { minHole }) -> [{ tone, cells, holes, touches }] 4-connected regions, holes = enclosed pieces of the
 *     rest of at least minHole cells (a raster leaves stray pixels where four tiles meet at a point)
 *   isFigure(region) -> boolean                                        one piece with one edge: no hole
 */
import { interlock } from './tiling.js';

export function cell({ seed = 2, bump = 0.26, samples = 32 } = {}) {
  const t = interlock({ cell: 1, seed, bump, samples });
  return { curve: t.curve, figure: t.figure, ground: t.ground };
}

export function inside(poly, [x, y]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export const halfTurn = ([x, y]) => [1 - x, 1 - y];

/** A blob about the centre: radius r with three slow lobes, so it reads as an island and never touches the cell's edge. */
export function island({ seed = 1, r = 0.27, points = 64 } = {}) {
  return Array.from({ length: points }, (_, k) => {
    const a = (k / points) * Math.PI * 2;
    const q = r * (1 + 0.22 * Math.sin(3 * a + seed) + 0.12 * Math.sin(5 * a + 2.1 * seed) + 0.06 * Math.cos(7 * a - seed));
    return [0.5 + q * Math.cos(a), 0.5 + q * Math.sin(a)];
  });
}

const quarter = ([x, y]) => [1 - y, x]; // the lesson's quarter turn [c - y, x], in the unit cell
const unquarter = ([x, y]) => [y, 1 - x];

export function tileTone(n, { seed = 2, bump = 0.26 } = {}) {
  const { figure } = cell({ seed, bump, samples: 48 });
  return ([x, y]) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(x * n))); const j = Math.min(n - 1, Math.max(0, Math.floor(y * n)));
    let p = [x * n - i, y * n - j];
    if ((i + j) % 2) p = unquarter(p);
    return inside(figure, p) ? 1 : 0;
  };
}

export function tileCurves(n, { seed = 2, bump = 0.26, samples = 24 } = {}) {
  const { curve } = cell({ seed, bump, samples });
  const out = [];
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
    out.push(curve.map((p) => { const q = (i + j) % 2 ? quarter(p) : p; return [(i + q[0]) / n, (j + q[1]) / n]; }));
  }
  return out;
}

/** The dividing curves and every half of a cell border where the tone differs on its two sides. */
export function tileEdges(n, opts = {}) {
  const tone = tileTone(n, opts); const out = tileCurves(n, opts); const e = 1e-3;
  for (let k = 1; k < n; k += 1) for (let m = 0; m < 2 * n; m += 1) {
    const a = m / (2 * n); const b = (m + 1) / (2 * n); const mid = (a + b) / 2; const x = k / n;
    if (tone([x - e, mid]) !== tone([x + e, mid])) out.push([[x, a], [x, b]]);
    if (tone([mid, x - e]) !== tone([mid, x + e])) out.push([[a, x], [b, x]]);
  }
  return out;
}

export function raster(toneAt, res = 96) {
  const g = new Uint8Array(res * res);
  for (let y = 0; y < res; y += 1) for (let x = 0; x < res; x += 1) g[y * res + x] = toneAt([(x + 0.5) / res, (y + 0.5) / res]);
  return g;
}

function flood(res, start, member, mark, label) {
  const stack = [start]; mark[start] = label; let size = 0; let touches = false;
  while (stack.length) {
    const k = stack.pop(); size += 1; const x = k % res; const y = (k - x) / res;
    if (x === 0 || y === 0 || x === res - 1 || y === res - 1) touches = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx; const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= res || ny >= res) continue;
      const q = ny * res + nx;
      if (!mark[q] && member(q)) { mark[q] = label; stack.push(q); }
    }
  }
  return { size, touches };
}

export function shapes(grid, res, { minHole = 1 } = {}) {
  const label = new Int32Array(res * res); const out = [];
  for (let k = 0; k < grid.length; k += 1) {
    if (label[k]) continue;
    const tone = grid[k]; const id = out.length + 1;
    const { size, touches } = flood(res, k, (q) => grid[q] === tone, label, id);
    out.push({ tone, cells: size, touches, holes: 0, id });
  }
  for (const r of out) {
    const seen = new Uint8Array(res * res); let holes = 0;
    for (let k = 0; k < grid.length; k += 1) {
      if (label[k] === r.id || seen[k]) continue;
      const h = flood(res, k, (q) => label[q] !== r.id, seen, 1); if (!h.touches && h.size >= minHole) holes += 1;
    }
    r.holes = holes;
  }
  return out.map(({ id, ...r }) => r);
}

export const isFigure = (region) => region.holes === 0;

// ---- an interlocking tessellation: every edge of a square lattice bent by one curve that a half turn about the edge's
// midpoint carries onto itself, so neighbouring tiles fit and all tiles are translates of one prototile ---------------
/** The bend of an edge at fraction t along it (odd about t = 1/2, zero at the corners). */
export const bend = (t, { a = 0.13, b = -0.035 } = {}) => a * Math.sin(2 * Math.PI * t) + b * Math.sin(4 * Math.PI * t);
/** Which tile [i, j] holds a point given in cell units (vertical edges x = i + bend(y), horizontal y = j + bend(x)). */
export const tileAt = ([x, y], opts) => [Math.floor(x - bend(y, opts)), Math.floor(y - bend(x, opts))];
/** The tessellation of the unit square by n x n tiles, coloured like a chessboard: 1 figure, 0 ground. */
export function puzzleTone(n, opts = {}) {
  return ([u, v]) => {
    const [i, j] = tileAt([u * n, v * n], opts).map((k) => Math.min(n - 1, Math.max(0, k)));
    return (i + j) % 2 === 0 ? 1 : 0;
  };
}
/** The inner edges of the tessellation as polylines in the unit square. */
export function puzzleEdges(n, opts = {}, k = 48) {
  const out = [];
  for (let j = 1; j < n; j += 1) out.push(Array.from({ length: k + 1 }, (_, s) => { const x = (n * s) / k; return [x / n, (j + bend(x, opts)) / n]; }));
  for (let i = 1; i < n; i += 1) out.push(Array.from({ length: k + 1 }, (_, s) => { const y = (n * s) / k; return [(i + bend(y, opts)) / n, y / n]; }));
  return out;
}

// ---- the formal systems of Chapter III, run by their own typographical rules (hyphen strings) ---------------------
const H = (k) => '-'.repeat(k);
const TQ = /^(-+)t(-+)q(-+)$/;
/** tq-system: axioms x t - q x; rule x t y q z -> x t y- q z x. */
export const tq = Object.freeze({
  axiom: (x) => `${H(x)}t-q${H(x)}`,
  step: (s) => { const m = TQ.exec(s); if (!m) throw new RangeError(`${s} is not a tq string`); return `${m[1]}t${m[2]}-q${m[3]}${m[1]}`; },
  parse: (s) => { const m = TQ.exec(s); return m ? { x: m[1].length, y: m[2].length, z: m[3].length } : null; },
});
/** Every tq theorem whose last hyphen string has at most max hyphens. */
export function tqTheorems(max) {
  const out = [];
  for (let x = 1; x <= max; x += 1) for (let s = tq.axiom(x); tq.parse(s).z <= max; s = tq.step(s)) out.push(s);
  return out;
}
/** The C-system: if x- t y- q z is a tq theorem, C z is a theorem. The numbers of hyphens of C theorems up to max. */
export const cTheorems = (max) => [...new Set(tqTheorems(max).filter((s) => /^--+t--+q-+$/.test(s)).map((s) => tq.parse(s).z))].sort((a, b) => a - b);
/**
 * The P-system, primes as figure: DND (does not divide) with axiom x y DND x and rule x DND y -> x DND x y; DF (divisor
 * free) with z DF -- when -- DND z, and z DF x- when z DF x and x- DND z; P z- when z- DF z; axiom P --. Run upward only.
 */
export function pTheorems(max) {
  const dnd = new Set(); const key = (a, b) => `${a},${b}`; const queue = [];
  for (let x = 1; x <= max; x += 1) for (let y = 1; x + y <= max; y += 1) { dnd.add(key(x + y, x)); queue.push([x + y, x]); }
  while (queue.length) { const [a, b] = queue.pop(); if (a + b <= max && !dnd.has(key(a, a + b))) { dnd.add(key(a, a + b)); queue.push([a, a + b]); } }
  const df = new Set();
  for (let z = 1; z <= max; z += 1) if (dnd.has(key(2, z))) { let x = 2; df.add(key(z, x)); while (dnd.has(key(x + 1, z))) { x += 1; df.add(key(z, x)); } }
  const p = new Set([2]);
  for (let z = 3; z <= max; z += 1) if (df.has(key(z, z - 1))) p.add(z);
  return [...p].sort((a, b) => a - b);
}
/** The figure-figure sequence: R grows by steps that are exactly the numbers R leaves out. -> { R, S } (first n of each). */
export function figureFigure(n) {
  const R = [1]; const S = [2]; const inR = new Set([1]);
  while (R.length < n) {
    R.push(R.at(-1) + S.at(-1)); inR.add(R.at(-1));
    let s = S.at(-1) + 1; while (inR.has(s)) s += 1; S.push(s);
  }
  return { R, S };
}

// ---- the P-system written out: its DND and DF theorems, and the derivation of one prime ---------------------------------
/** Every DND theorem x DND y with both at most max, made by the axiom schema and the rule only: [[x, y], ...]. */
export function dndTheorems(max) {
  const seen = new Set(); const out = []; const queue = [];
  for (let x = 1; x <= max; x += 1) for (let y = 1; x + y <= max; y += 1) queue.push([x + y, x]);
  while (queue.length) { const [a, b] = queue.shift(); const k = `${a},${b}`; if (seen.has(k) || b > max) continue; seen.add(k); out.push([a, b]); queue.push([a, a + b]); }
  return out;
}
/** z DF x theorems with z up to max: z is divisor-free up to x. */
export function dfTheorems(max) {
  const dnd = new Set(dndTheorems(max).map(([a, b]) => `${a},${b}`)); const out = [];
  for (let z = 1; z <= max; z += 1) if (dnd.has(`2,${z}`)) { let x = 2; out.push([z, x]); while (dnd.has(`${x + 1},${z}`)) { x += 1; out.push([z, x]); } }
  return out;
}
/** The P-system's derivation of P z for a prime z, line by line: { line, why } with hyphen strings. */
export function derivePrime(z) {
  const H2 = (k) => '-'.repeat(k); const out = [];
  for (let d = 2; d < z; d += 1) {
    const r = z % d; if (r === 0) return null;
    out.push({ line: `${H2(d)}DND${H2(r)}`, why: `axiom: ${d} does not divide ${r}` });
    for (let y = r + d; y <= z; y += d) out.push({ line: `${H2(d)}DND${H2(y)}`, why: 'rule: add x to y' });
    out.push({ line: `${H2(z)}DF${H2(d)}`, why: d === 2 ? 'DF begins' : 'DF climbs' });
  }
  out.push({ line: `P${H2(z)}`, why: 'P from DF' });
  return out;
}
