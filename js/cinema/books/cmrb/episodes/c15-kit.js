/**
 * Pieces station c15's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): two lanterns
 * (the eyes) on brass posts, taut threads, pins, glass shelves for depth planes, chalk marks, sand heaps whose outline is a
 * computed profile, hearths with logs, gauges and plotted curves. Pure: every position is a closed form of its arguments.
 * Slates, the floor and strike bars come from stations c03 and c04 (./c03-kit.js, ./c04-parts.js).
 */
import { slate, txt, curve } from './c03-kit.js';
import { floor, FLOOR_Y, strike } from './c04-parts.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';

export { slate, txt, curve, floor, FLOOR_Y, strike, win, lab, set, clamp01, ease, cloud, trail, flame };

export const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const al = (alpha) => (alpha !== undefined ? { alpha: clamp01(alpha) } : {});
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };
export const shot = (at, dur = 1.0, stagger = 0.2) => ({ at, dur, stagger });

/** A lantern: a brass cup on a post with a glow of light grains above it. */
export function lantern(id, p, { glow = 1, from, to, h = 0.6 } = {}) {
  return [
    { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1], p[2]], b: [p[0], p[1] + h, p[2]], thick: 0.05, g: 20, ...sh(from, to) },
    { id: `${id}-cup`, kind: 'bowl', material: 'brass', channel: 1, pos: [p[0], p[1] + h, p[2]], radius: 0.16, depth: 0.12, g: 40, ...sh(from, to) },
    { ...cloud('light', [p[0], p[1] + h + 0.14, p[2]], [0.22, 0.26, 0.22], { g: Math.round(60 + 160 * clamp01(glow)), k: 0.6 + glow, ...sh(from, to) }), id: `${id}-glow` },
  ];
}

/** Threads (tubes) along straight segments [[a, b], ...]. */
export const threads = (id, segs, { tint = '#f0d38a', thick = 0.012, from, to, alpha, g = 120, channel = 2 } = {}) => ({ id, kind: 'tubes', material: 'thread', channel, tint, paths: segs, thick, g, ...sh(from, to), ...al(alpha) });

/** A pin: an iron rod standing at p. */
export const pin = (id, p, { h = 0.45, from, to, alpha } = {}) => ({ id, kind: 'bar', material: 'iron', channel: 1, a: p, b: [p[0], p[1] + h, p[2]], thick: 0.035, g: 20, ...sh(from, to), ...al(alpha) });

/** A glass shelf (a depth plane) centred at p, w × d, at its height. */
export const shelf = (id, p, w, d, { from, to, alpha, tint = '#5b7c88', g = 120 } = {}) => ({ id, kind: 'slab', material: 'glass', channel: 1, pos: p, size: [w, 0.04, d], g, k: 0.5, ...(tint ? { tint } : {}), ...sh(from, to), ...al(alpha) });

/** A chalk mark (a vertical boundary) standing on a shelf at (x, y, z), height h. */
export const chalkMark = (id, p, { h = 0.5, tint, from, to, alpha, thick = 0.06 } = {}) => ({ id, kind: 'bar', material: 'chalk', channel: 2, a: p, b: [p[0], p[1] + h, p[2]], thick, g: 24, ...(tint ? { tint } : {}), ...sh(from, to), ...al(alpha) });

/**
 * A heap of sand whose silhouette follows prof(x) (x in [x0, x1], heights scaled by H) at depth z: grains fill the area
 * under the curve, thinning toward its top.
 */
export const heap = (id, prof, x0, x1, base, H, z, { g = 700, from, to, depth = 0.6, mat = 'sand', k = 0.8 } = {}) => ({
  id, kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j) => {
    const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1;
    const x = x0 + (x1 - x0) * u; const top = H * prof(x); const y = base + top * Math.sqrt(v);
    return [x, y, z + (q - 0.5) * depth * (1 - Math.sqrt(v) * 0.8)];
  },
});

/** A funnel above x: a brass bowl turned upside down over a short spout. */
export const funnel = (id, p, { r = 0.24, from, to } = {}) => [
  { id: `${id}-b`, kind: 'bowl', material: 'brass', channel: 1, pos: p, rot: [Math.PI, 0, 0], radius: r, depth: r * 0.9, g: 40, ...sh(from, to) },
  { id: `${id}-s`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1] - r * 0.9, p[2]], b: [p[0], p[1] - r * 0.9 - 0.18, p[2]], thick: 0.03, g: 12, ...sh(from, to) },
];

/** A brass gauge: a column of height h·v standing at p (its empty glass sleeve to full height h). */
export const gauge = (id, p, v, { h = 1.0, from, to, mat = 'brass' } = {}) => [
  { id: `${id}-sl`, kind: 'slab', material: 'glass', channel: 1, pos: [p[0], p[1] + h / 2, p[2]], size: [0.16, h, 0.16], g: 40, ...sh(from, to) },
  { id: `${id}-c`, kind: 'bar', material: mat, channel: 2, a: p, b: [p[0], p[1] + Math.max(0.02, h * clamp01(v)), p[2]], thick: 0.09, g: 30, ...sh(from, to) },
];

/** A plotted curve of fn over [x0, x1] mapped into a box at o of size [w, h] with ranges xr, yr (brass tube). */
export function plotFn(id, fn, { o, w, h, xr, yr, n = 60, mat = 'brass', from, to, tint, thick = 0.025 }) {
  const pts = Array.from({ length: n }, (_, k) => { const x = xr[0] + ((xr[1] - xr[0]) * k) / (n - 1); return [o[0] + (w * (x - xr[0])) / (xr[1] - xr[0]), o[1] + (h * (fn(x) - yr[0])) / (yr[1] - yr[0]), o[2]]; });
  return { id, ...curve(pts, { mat, thick, from, to, ...(tint ? { tint } : {}) }) };
}

/** A hearth: a stone base, logs (root bars) laid vertical or horizontal, and a flame whose size is `burn` (0..1). */
export function hearth(id, c, orient, burn, { from, to } = {}) {
  const [x, y, z] = c; const logs = [];
  for (let k = 0; k < 4; k += 1) {
    const o = -0.36 + 0.24 * k;
    logs.push(orient === 'V'
      ? { id: `${id}-l${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x + o, y + 0.12, z], b: [x + o, y + 0.95, z], thick: 0.06, g: 18, ...sh(from, to) }
      // laid one on another (each log rests on the one below, the lowest on the base)
      : { id: `${id}-l${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x - 0.5, y + 0.16 + 0.12 * k, z], b: [x + 0.5, y + 0.16 + 0.12 * k, z], thick: 0.06, g: 18, ...sh(from, to) });
  }
  const b = clamp01(burn);
  return [
    { id: `${id}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a332d', pos: [x, y + 0.05, z], size: [1.3, 0.1, 0.7], g: 60, ...sh(from, to) },
    ...logs,
    { ...flame([x, y + 0.2, z + 0.05], { g: Math.round(60 + 900 * b), h: 0.4 + 1.5 * b, w: 0.25 + 0.5 * b, ...sh(from, to) }), id: `${id}-fire` },
    { ...cloud('ember', [x, y + 0.35, z + 0.1], [0.9, 0.35, 0.4], { g: Math.round(20 + 260 * b), k: 0.6 + b, ...sh(from, to) }), id: `${id}-emb` },
    { ...cloud('ash', [x, y + 0.14, z + 0.2], [1.0, 0.08, 0.3], { g: Math.round(20 + 120 * (1 - b)), ...sh(from, to) }), id: `${id}-ash` },
  ];
}

// ---- standing pieces (the repair: every object stands on the floor or on something that does; added, nothing above changed
// except the horizontal hearth's logs, which now lie on one another) ------------------------------------------------------
import { slateOn, ownSet, rod, FT, easel } from './c14-kit.js';
import { shelf as woodShelf } from './c09-kit.js';
import { chalkBoard } from './c03-kit.js';
export { slateOn, ownSet, rod, FT, easel, woodShelf, chalkBoard };
export { phonedAt } from './c04-parts.js';
/** A block standing on the floor whose top face is at topY (a table, a bench or a wall seen from the front). */
export const block = (id, x, z, topY, w, d, { tint = '#2c2824', mat = 'stone', from, to, alpha } = {}) => ({ id, kind: 'slab', material: mat, channel: 1, tint, pos: [x, (topY + FT) / 2, z], size: [w, topY - FT, d], g: 160, k: 0.4, ...sh(from, to), ...al(alpha) });
/**
 * Straight thread segments [a, b] cut where they pass through something: `gaps` are functions of a segment giving the parameter
 * u (0..1) where it meets an obstacle and the half-gap du there, or null. The drawn line is the same; only the cut leaves room.
 */
export function cutSegs(segs, gaps) {
  const out = [];
  for (const [a, b] of segs) {
    const cuts = gaps.map((g) => g(a, b)).filter(Boolean).sort((p, q) => p[0] - q[0]);
    let u0 = 0; const at = (u) => a.map((v, i) => v + (b[i] - v) * u);
    for (const [u, du] of cuts) { if (u - du > u0) out.push([at(u0), at(u - du)]); u0 = Math.max(u0, u + du); }
    if (u0 < 1) out.push([at(u0), b]);
  }
  return out;
}
/** A gap where a segment crosses the plane z = z0 (a glass plate of half-thickness half). */
export const plateGap = (z0, half = 0.04) => (a, b) => { const dz = b[2] - a[2]; if (Math.abs(dz) < 1e-9) return null; const u = (z0 - a[2]) / dz; return u > 0 && u < 1 ? [u, half / Math.abs(dz)] : null; };
/** A gap where a segment comes within r of an upright rod at (x, z) (a pin or a post), or ends at it. */
export const rodGap = (x, z, r = 0.07) => (a, b) => {
  const dx = b[0] - a[0]; const dz = b[2] - a[2]; const L2 = dx * dx + dz * dz; if (L2 < 1e-12) return null;
  const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / L2)); const d = Math.hypot(a[0] + u * dx - x, a[2] + u * dz - z);
  if (d > r) return null; const du = Math.sqrt(r * r - d * d) / Math.sqrt(L2); return [u, du];
};
/** The lantern with a brass foot plate under its post, so it stands on a table or the floor. */
export const lanternOn = (id, p, o = {}) => [...lantern(id, p, o), { id: `${id}-foot`, kind: 'slab', material: 'brass', channel: 1, pos: [p[0], p[1] + 0.02, p[2]], size: [0.3, 0.04, 0.3], g: 20, ...sh(o.from, o.to) }];
/** A funnel the right way up: a brass bowl, mouth up (its rim at p), and the spout below its bottom. */
export const funnelUp = (id, p, { r = 0.24, from, to } = {}) => [
  { id: `${id}-b`, kind: 'bowl', material: 'brass', channel: 1, pos: p, radius: r, depth: r * 0.9, g: 40, ...sh(from, to) },
  { id: `${id}-s`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1] - r * 0.9, p[2]], b: [p[0], p[1] - r * 0.9 - 0.18, p[2]], thick: 0.03, g: 12, ...sh(from, to) },
];
