/**
 * Pieces station c10's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): lit wax shapes
 * on a table, the glowing cloth (the attentional shroud: a mesh of thread tubes whose drape over each shape is that shape's
 * computed shroud activity), a string of glass beads on a thread (views bound to one object), the iron reset box with its
 * hammer, a hung brass bell, a lens, and candles. Pure: every position is a closed form of its arguments.
 * Everything stands: every set is laid on station c03's stone floor, a table is a stone bench down to that floor, and a slate
 * stands on c09's easel (c03 standSlate). A piece named `scene-thing` is its own object for the contact check
 * (js/core/cinema/contact.js groups by the name before its last dash), so parts of one object are named `scene-thing-part`.
 */
import { standSlate as slate, txt, curve, floor as stoneFloor, FLOOR_TOP, phonedAt, easel } from './c03-kit.js';
import { win, lab, set as kitSet, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';

export { slate, txt, curve, win, lab, clamp01, ease, cloud, trail, flame, FLOOR_TOP, phonedAt, easel };

/** A piece named `scene-thing` becomes `scene-thing-body`, so that the contact check sees it as an object of its own. */
const own = (p) => (/^[^-]+-[^-]+$/.test(p.id ?? '') ? { ...p, id: `${p.id}-body` } : p);
/** The kit's set, on the stone floor, every unnamed-part piece its own object. */
export const set = (name, layout, labels) => kitSet(name, (l) => [stoneFloor(name), ...layout(l)].filter(Boolean).map(own), labels);

export const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const al = (alpha) => (alpha !== undefined ? { alpha: clamp01(alpha) } : {});
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const FY = -1.5;

/** A stone bench whose top is at height y, centred at c, of size w × d, standing on the floor. */
export const table = (id, c, w, d, { y = FY, tint = '#2b2724', from, to, alpha } = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint, pos: [c[0], (y + FLOOR_TOP) / 2, c[1]], size: [w, y - FLOOR_TOP, d], g: 140, k: 0.3, ...sh(from, to), ...al(alpha) });

/** A lit wax shape: a block of wax standing on the table at (x, z), its glow (light grains) scaled by `lit`. */
export function waxShape(id, c, size, { y = FY, tint = '#efe2c4', lit = 1, from, to, alpha, glow = true } = {}) {
  const [w, h, d] = size;
  return [
    { id, kind: 'slab', material: 'wax', channel: 2, tint, pos: [c[0], y + h / 2, c[1]], size, g: 160, k: 0.4 + 0.6 * lit, ...sh(from, to), ...al(alpha) },
    glow ? { ...cloud('light', [c[0], y + h + 0.05, c[1]], [w * 0.9, 0.12, d * 0.9], { g: Math.round(60 + 140 * lit), k: 0.4 + lit, ...sh(from, to) }), id: `${id}-glow` } : null,
  ].filter(Boolean);
}

/**
 * The glowing cloth: one patch over each shape [{ c: [x, z], w, d, top }]. drape[i] (0..1) is that shape's share of the shroud
 * (its computed activity, scaled): the patch hovers at height Y when 0 and settles onto the shape when 1, its margin falling
 * down the shape's sides as it fits. Drawn as a mesh of thread tubes; a patch that holds little of the shroud is faint.
 */
export function clothPatch(s, d, { Y = 1.0, m = 0.32, rows = 9, cols = 12, pts = 22 } = {}) {
  const dd = clamp01(d); const hy = Y + (s.top + 0.04 - Y) * dd;
  const X0 = s.c[0] - s.w / 2 - m; const X1 = s.c[0] + s.w / 2 + m; const Z0 = s.c[1] - s.d / 2 - m; const Z1 = s.c[1] + s.d / 2 + m;
  const yAt = (x, z) => {
    const o = Math.max(Math.max(0, Math.abs(x - s.c[0]) - s.w / 2), Math.max(0, Math.abs(z - s.c[1]) - s.d / 2)) / m;
    const u = (2 * (x - s.c[0])) / (X1 - X0); const v = (2 * (z - s.c[1])) / (Z1 - Z0);
    return hy - dd * 0.42 * ease(o) - (1 - dd) * 0.1 * (1 - u * u) * (1 - v * v);
  };
  const paths = [];
  for (let r = 0; r < rows; r += 1) { const z = Z0 + ((Z1 - Z0) * r) / (rows - 1); paths.push(Array.from({ length: pts }, (_, k) => { const x = X0 + ((X1 - X0) * k) / (pts - 1); return [x, yAt(x, z), z]; })); }
  for (let c = 0; c < cols; c += 1) { const x = X0 + ((X1 - X0) * c) / (cols - 1); paths.push(Array.from({ length: pts }, (_, k) => { const z = Z0 + ((Z1 - Z0) * k) / (pts - 1); return [x, yAt(x, z), z]; })); }
  return paths;
}
/** The cloth as pieces, one per shape: solidity follows its share (a faint 0.3 when it holds none). */
export const cloth = (id, shapes, drape, o = {}) => {
  const { from, to, alpha = 1, g = 500, k = 1.1, channel = 3, ...geo } = o;
  return shapes.map((s, i) => ({ id: `${id}${i}`, kind: 'tubes', material: 'thread', channel, tint: '#f3d98a', paths: clothPatch(s, drape[i] ?? 0, geo), float: 'attention: activity that hovers over the surface it fits, settling as it wins', thick: 0.013, g, k, ...sh(from, to), alpha: clamp01(alpha * (0.3 + 0.7 * clamp01(drape[i] ?? 0))) }));
};

/** A string of glass beads on a thread from a to b (n beads), the thread in its own tint. */
export function beadString(id, a, b, n, { from, to, alpha, tint = '#d8ecf2', thread = '#f0d38a', r = 0.085 } = {}) {
  const pts = Array.from({ length: n }, (_, k) => a.map((v, d) => v + ((b[d] - v) * (k + 0.5)) / Math.max(1, n)));
  return [
    { id: `${id}-t`, kind: 'tubes', material: 'thread', channel: 1, tint: thread, paths: [[a, b]], thick: 0.014, g: 40, ...sh(from, to), ...al(alpha) },
    n ? { id: `${id}-b`, kind: 'spheres', material: 'glass', channel: 2, tint, radius: r, points: pts, g: 30, ...sh(from, to), ...al(alpha) } : null,
  ].filter(Boolean);
}

/** The iron reset box (category store) at c, with a hammer on a post: `strike` 0 held up, 1 down on the lid. */
export function resetBox(id, c, { strike = 0, from, to, alpha } = {}) {
  const [x, y, z] = c; const head = hammerHead(c, strike); const pivot = [x + 1.05, y + 0.95, z];
  return [
    { id: `${id}-box`, kind: 'slab', material: 'iron', channel: 1, tint: '#4a4644', pos: [x, y + 0.3, z], size: [1.5, 0.6, 0.9], g: 160, k: 0.4, ...sh(from, to), ...al(alpha) },
    { id: `${id}-lid`, kind: 'slab', material: 'iron', channel: 1, tint: '#5a5552', pos: [x, y + 0.64, z], size: [1.58, 0.07, 0.98], g: 60, ...sh(from, to), ...al(alpha) },
    { id: `${id}-foot`, kind: 'slab', material: 'iron', channel: 1, pos: [pivot[0], y + 0.02, z], size: [0.3, 0.04, 0.3], g: 16, ...sh(from, to), ...al(alpha) },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [pivot[0], y + 0.04, z], b: pivot, thick: 0.05, g: 30, ...sh(from, to), ...al(alpha) },
    { id: `${id}-arm`, kind: 'bar', material: 'iron', channel: 1, a: pivot, b: head, thick: 0.04, g: 30, ...sh(from, to), ...al(alpha) },
    { id: `${id}-head`, kind: 'slab', material: 'iron', channel: 1, pos: head, size: [0.32, 0.22, 0.3], g: 40, ...sh(from, to), ...al(alpha) },
  ];
}
/** Where the hammer head of resetBox hangs (for the restraining thread). */
export function hammerHead(c, strike = 0) { const ang = 0.95 - 1.15 * clamp01(strike); const pivot = [c[0] + 1.05, c[1] + 0.95, c[2]]; return [pivot[0] - 1.2 * Math.cos(ang), pivot[1] + 1.2 * Math.sin(ang), c[2]]; }

/** A brass bell hung at pos, swinging by `swing` radians. */
export const bell = (id, pos, { swing = 0, radius = 0.42, from, to, alpha } = {}) => ({ id, kind: 'bowl', material: 'brass', channel: 2, pos, rot: [Math.PI, 0, swing], radius, depth: radius * 1.2, g: 160, ...sh(from, to), ...al(alpha) });

/** A lens (glass) facing the viewer at pos. */
export const lens = (id, pos, { radius = 0.42, from, to, alpha, rot = [0, 0, 0] } = {}) => ({ id, kind: 'lens', material: 'glass', channel: 2, pos, radius, thick: 0.1, rot, g: 140, ...sh(from, to), ...al(alpha) });

/** A candle of height h at (x, y, z): wax stem and, if lit, a flame of fire grains. */
export const candle = (id, p, h, { lit = 1, from, to } = {}) => [
  { id: `${id}-s`, kind: 'bar', material: 'wax', channel: 2, tint: '#f1e6cc', a: p, b: [p[0], p[1] + h, p[2]], thick: 0.05, g: 20, ...sh(from, to) },
  lit > 0.02 ? { ...flame([p[0], p[1] + h + 0.12, p[2]], { g: Math.round(40 + 120 * lit), h: 0.14 + 0.22 * lit, w: 0.06, ...sh(from, to) }), id: `${id}-f` } : null,
].filter(Boolean);
