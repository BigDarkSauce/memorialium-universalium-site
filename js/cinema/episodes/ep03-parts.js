/**
 * Pieces episode 3's planned deep dives (ep03-d3 onwards) draw again and again, for the shared dive kit
 * (js/cinema/dive-kit.js): grains filling a shape, prints in snow or sand, a brass frame, a pixel sheet laid as slab runs,
 * the two-creature tiling. Pure; every piece is a body spec plus the kit's fields.
 */
import { runs, bend6, creatureTone, TILE_COLS, TILE_ROWS } from '../../core/geb/figure-dives-cinema.js';

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const frac = (x) => x - Math.floor(x);

/** Points spread evenly (a low-discrepancy walk) over a box, kept where inside(x, y) holds: a list made once. */
export function fillPoints(inside, [x0, y0, x1, y1], want = 600) {
  const out = [];
  for (let j = 0; out.length < want && j < want * 40; j += 1) {
    const x = x0 + (x1 - x0) * frac(j * 0.7548777 + 0.31); const y = y0 + (y1 - y0) * frac(j * 0.5698403 + 0.17);
    if (inside(x, y)) out.push([x, y]);
  }
  return out;
}
/** Grains over a list of 2D points, placed by map([x, y], j) -> [x, y, z]. */
export const grainsOver = (mat, pts, map, { g = 400, k = 0.9, from, to } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j) => map(pts[j % pts.length], j) });

/** A print (a hollow): grains in a small oval at [x, y, z], turned by angle a about the vertical. */
export const print = (mat, [x, y, z], { a = 0, len = 0.2, wid = 0.09, g = 46, k = 0.9, from, to } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j) => { const u = frac(j * 0.618034) * 2 - 1; const v = frac(j * 0.7548777) * 2 - 1; const s = Math.sqrt(Math.max(0, 1 - u * u)) * v;
    const lx = u * len * 0.5; const lz = s * wid * 0.5; return [x + lx * Math.cos(a) - lz * Math.sin(a), y + 0.01 * frac(j * 0.5698), z + lx * Math.sin(a) + lz * Math.cos(a)]; } });

/** A rectangular frame of four bars in the plane z (a window, a frame laid over a picture); with an id its bars are `${id}-bar0..3`. */
export function frame([cx, cy, z], w, h, { mat = 'brass', thick = 0.035, from, to, alpha, id } = {}) {
  const a = alpha !== undefined ? { alpha } : {};
  const c = [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  return c.map((p, i) => ({ ...(id ? { id: `${id}-bar${i}` } : {}), kind: 'bar', material: mat, channel: 2, a: [p[0], p[1], z], b: [c[(i + 1) % 4][0], c[(i + 1) % 4][1], z], thick, g: 30, ...sh(from, to), ...a }));
}

/** A pixel set laid as slabs, one per horizontal run; px is a Set of "x,y" (y down). */
export function pixelSlabs(px, { origin = [0, 0, 0], cell = 0.1, depth = 0.06, mat = 'gold', tint, channel = 2, from, to, alpha, g = 14, lift = [0, 0, 0] } = {}) {
  const a = alpha !== undefined ? { alpha } : {};
  return runs(px).map(({ x, y, w }) => ({ kind: 'slab', material: mat, channel, ...(tint ? { tint } : {}),
    pos: [origin[0] + (x + w / 2) * cell + lift[0], origin[1] - (y + 0.5) * cell + lift[1], origin[2] + lift[2]], size: [w * cell * 0.98, cell * 0.98, depth], g, ...sh(from, to), ...a }));
}

/** The two-creature tiling of 6 x 4 cells on a wall: grains for the creatures, one thread body for every edge. */
export function tiling([cx, cy, z], cell, { from, to, g = 1400, k = 1.0 } = {}) {
  const w = TILE_COLS * cell; const h = TILE_ROWS * cell; const x0 = cx - w / 2; const y0 = cy - h / 2;
  const dark = fillPoints((x, y) => creatureTone([x, y]) === 0, [0, 0, TILE_COLS, TILE_ROWS], 900);
  const light = fillPoints((x, y) => creatureTone([x, y]) === 1, [0, 0, TILE_COLS, TILE_ROWS], 900);
  const at = ([u, v]) => [x0 + u * cell, y0 + v * cell, z];
  const paths = [];
  for (let i = 0; i <= TILE_COLS; i += 1) paths.push(Array.from({ length: 25 }, (_, s) => { const v = (TILE_ROWS * s) / 24; return at([i + (i % TILE_COLS ? bend6(v) : 0), v]); }));
  for (let j = 0; j <= TILE_ROWS; j += 1) paths.push(Array.from({ length: 37 }, (_, s) => { const u = (TILE_COLS * s) / 36; return at([u, j + (j % TILE_ROWS ? bend6(u) : 0)]); }));
  return [
    grainsOver('shadow', dark, (p) => at(p), { g, k: k * 1.1, from, to }),
    grainsOver('light', light, (p) => at(p), { g, k, from, to }),
    { kind: 'tubes', material: 'thread', channel: 2, paths, thick: 0.02, g: 260, ...sh(from, to) },
  ];
}
