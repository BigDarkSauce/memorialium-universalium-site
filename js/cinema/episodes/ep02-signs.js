/**
 * Episode 2's Chapter VI dives: shared picture parts (pure). Twelve invented signs for the toy bilingual of
 * js/core/geb/location-cinema.js (our own drawing; no Egyptian sign is reproduced), drawn as polylines for `tubes`
 * bodies, and small builders the dives share.
 */
const C = (n = 16, rx = 0.42, ry = 0.42, cx = 0, cy = 0, a0 = 0, a1 = Math.PI * 2) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });

/** Sign j in a unit box (-0.5..0.5): a list of polylines in 2D. */
export const SIGN_SHAPES = Object.freeze([
  [C()], // a ring
  [[[0, 0.45], [0, -0.45]], [[-0.25, -0.45], [0.25, -0.45]]], // a post on a foot
  [[[-0.45, 0], [-0.3, 0.2], [-0.15, 0], [0, 0.2], [0.15, 0], [0.3, 0.2], [0.45, 0]]], // water
  [[[-0.42, -0.4], [0, 0.42], [0.42, -0.4], [-0.42, -0.4]]], // a hill
  [[[-0.38, -0.38], [-0.38, 0.38], [0.38, 0.38], [0.38, -0.38], [-0.38, -0.38]]], // a house
  [[[0, 0.45], [0, -0.45]], [[-0.4, 0.1], [0.4, 0.1]]], // a cross
  [C(10, 0.45, 0.22, 0, 0, 0, Math.PI), C(10, 0.45, 0.22, 0, 0, Math.PI, Math.PI * 2), C(8, 0.1, 0.1)], // an eye
  [C(12, 0.4, 0.45, 0, -0.4, 0, Math.PI)], // an arch
  [C(18, 0.4, 0.4, 0, 0, 0, Math.PI * 1.6).map(([x, y], i) => [x * (0.4 + i / 30), y * (0.4 + i / 30)])], // a coil
  [[[-0.45, 0.3], [0, -0.1], [0.45, 0.3]], [[0, -0.1], [0, -0.45]]], // a bird
  [[[-0.18, 0.45], [-0.18, -0.45]], [[0.18, 0.45], [0.18, -0.45]]], // two reeds
  [C(), [[-0.42, 0], [0.42, 0]]], // a sun on the horizon
]);

/** Sign j drawn at (cx, cy, z) with size s: polylines in 3D. */
export const signAt = (j, cx, cy, s, z = 0) => SIGN_SHAPES[j].map((line) => line.map(([x, y]) => [cx + x * s, cy + y * s, z]));
/** A row of signs: polylines for one tubes body. */
export const signRow = (signs, x0, y, step, s, z = 0) => signs.flatMap((j, i) => signAt(j, x0 + i * step, y, s, z));
/** An oval (a cartouche) as one closed polyline. */
export const oval = (cx, cy, rx, ry, z = 0, n = 32) => C(n, rx, ry, cx, cy).map(([x, y]) => [x, y, z]);
/** A wavy line of cursive across [x0, x1] at y. */
export const cursive = (x0, x1, y, z, seed) => Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [x0 + (x1 - x0) * u, y + 0.07 * Math.sin(u * 37 + seed) + 0.04 * Math.sin(u * 91 + seed * 2), z]; });
/** Points j of count spread over a box, from a golden-ratio sequence (a cloud's grains). */
export const boxPoint = (j, [x0, x1], [y0, y1], [z0, z1]) => [x0 + ((j * 0.618034) % 1) * (x1 - x0), y0 + ((j * 0.754878) % 1) * (y1 - y0), z0 + ((j * 0.569840) % 1) * (z1 - z0)];
