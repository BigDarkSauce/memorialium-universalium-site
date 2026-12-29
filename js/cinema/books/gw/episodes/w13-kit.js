/**
 * Film w13 (book gw): crystals of alum on threads in one closed jar, built as the real things are (sources in the film's credit and notes):
 * alum grows as an octahedron with cut corners: eight faces like triangles with their tips off, six small square ones. Every face here is a flat
 * plate of its own, set at the exact angle, so a crystal that grows or dissolves keeps every angle. Threads hang from the lid. A hydrometer of
 * glass, weighted with shot, floats higher in stronger water. Ours: the block of ice at one side as the better place, the float as the toll.
 *
 * A CRYSTAL'S WIDTH FROM TIP TO TIP (tips uncut) IS `scale` TIMES ITS SIZE x; THE STEM STANDS OUT OF THE WATER BY stemOf(toll).
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, board, ground, slate } from './w18-kit.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, board, ground, slate };
export const TINT = Object.freeze({ one: '#ffb84d', two: '#8fd6ff', three: '#c7a4ff', lid: '#8a633d', ice: '#bfe4ff', water: '#9fd3dc', gold: '#ffcf5a', dim: '#59626a', red: '#ff6a52', tag: '#2b3034' });
export const HUES = Object.freeze([TINT.one, TINT.two, TINT.three]);
/** Alum is clear; the crystals are faintly tinted only to tell them apart. */
export const CLEAR = Object.freeze(['#ffd9a0', '#d3f0ff', '#dcc2ff']);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const unit = (a) => { const m = Math.hypot(...a); return a.map((v) => v / m); };
/** The angles (x, then y, then z, as the renderer turns a body) that carry the axes to u, v, w. */
const turnTo = (u, v, w) => { const y = Math.asin(Math.max(-1, Math.min(1, w[0]))); return Math.abs(w[0]) < 0.99999 ? [Math.atan2(-w[1], w[2]), y, Math.atan2(-v[0], u[0])] : [Math.atan2(v[2], v[1]), y, 0]; };

/** How much of each corner is cut off, as a share of the way from the centre to the tip. */
export const CUT = 0.17;
/** The fourteen faces of a crystal of half-width 1: { n: outward normal, d: distance from the centre, pts: corners }. */
export const FACES = Object.freeze((() => {
  const c = CUT; const out = []; const signs = [1, -1];
  for (const sx of signs) for (const sy of signs) for (const sz of signs) out.push({ n: unit([sx, sy, sz]), d: 1 / Math.sqrt(3), pts: [[1 - c, c, 0], [1 - c, 0, c], [c, 0, 1 - c], [0, c, 1 - c], [0, 1 - c, c], [c, 1 - c, 0]].map(([x, y, z]) => [x * sx, y * sy, z * sz]) });
  for (const ax of [0, 1, 2]) for (const s of signs) { const n = [0, 0, 0]; n[ax] = s; const at = (i, v) => { const p = [0, 0, 0]; p[ax] = s * (1 - c); p[(ax + i) % 3] = v; return p; }; out.push({ n, d: 1 - c, pts: [at(1, c), at(2, c), at(1, -c), at(2, -c)] }); }
  return out;
})());
const yawed = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
/** A crystal `w` wide from tip to tip, centre at c, one tip up, turned by yaw. */
export function crystal(id, c, w, tint, yaw = 0.42, o = {}) {
  const a = Math.round((w / 2) * 500) / 500; if (a < 0.006) return []; const t = 0.004;
  return FACES.map(({ n, d, pts }, i) => {
    const N = yawed(n, yaw); const P = pts.map((p) => yawed(p, yaw)); const mid = N.map((v) => v * d); const U = unit(P[0].map((v, k) => v - mid[k])); const V = cross(N, U);
    return { id: `${id}-face${i}`, kind: 'extrude', material: 'wax', channel: 3, tint, pos: c.map((v, k) => v + N[k] * (d * a - t / 2)), rot: turnTo(U, V, N), outline: P.map((p) => { const q = p.map((v, k) => v - mid[k]); return [dot(q, U) * a, dot(q, V) * a]; }), depth: t, bevel: 0, g: i < 8 ? 9 : 3, ...o };
  });
}

/** The jar's measures at size 1. */
export const JAR = Object.freeze({ r: 1.08, h: 2.2, water: 1.72, seed: 0.72, scale: 0.86, spots: [-0.57, 0.57], z: 0.35 });
export const stemOf = (toll) => Math.max(0.03, 0.42 - 0.27 * toll);
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 1, pos, profile, g: 50, ...o });
/** The closed jar. sizes: the crystals' sizes; B: weights written on the tags; toll: what each pays per unit of its size; ice: 0 far, 1 close to the wall, null none. */
export function jar(q, { x = -1.3, k = 1, sizes, B, toll, ice = 1, spots = JAR.spots, scale = JAR.scale, float = 0, tags = true, names = true, depth = [], hues = CLEAR }) {
  const W = ([a, b, c = 0]) => [x + k * a, TOP + k * b, JAR.z + k * c]; const pr = (p) => p.map(([r, y]) => [r * k, y * k]); const { r, h, water } = JAR; const e = stemOf(toll); const fy = water + e - 0.86;
  const out = [
    lathe(`${q}-jar-glass`, W([0, 0]), pr([[0, 0], [r - 0.06, 0], [r, 0.06], [r, h], [r - 0.03, h], [r - 0.03, 0.08], [0, 0.05]]), 'glass', { alpha: 0.32, g: 120 }),
    lathe(`${q}-jar-water`, W([0, 0.06]), pr([[0, 0], [r - 0.05, 0], [r - 0.05, water - 0.06], [0, water - 0.06]]), 'glass', { channel: 2, tint: TINT.water, alpha: 0.17 - 0.09 * Math.min(1, toll / 1.35), g: 120 }),
    { id: `${q}-jar-level`, kind: 'ring', material: 'glass', channel: 2, tint: '#d8f4ff', pos: W([0, water]), rot: [Math.PI / 2, 0, 0], radius: (r - 0.045) * k, thick: 0.009 * k, g: 30, float: 'the edge of the water against the glass' },
    lathe(`${q}-jar-lid`, W([0, h]), pr([[0, 0], [r + 0.05, 0], [r + 0.06, 0.03], [r + 0.05, 0.14], [0, 0.14]]), 'wood', { tint: TINT.lid, g: 60 }),
    lathe(`${q}-float-bulb`, W([float, fy]), pr([[0, 0], [0.05, 0.02], [0.085, 0.1], [0.085, 0.22], [0.04, 0.31], [0.022, 0.34], [0, 0.34]]), 'glass', { channel: 3, tint: '#ffe0a8', alpha: 0.75, g: 16, float: 'it floats in the water' }),
    { id: `${q}-float-shot`, kind: 'spheres', material: 'stone', channel: 3, tint: '#3d434a', points: [[-0.03, 0.06, 0], [0.03, 0.06, 0], [0, 0.07, 0.03], [0, 0.1, -0.01]].map(([a, b, c]) => W([float + a, fy + b, c])), radius: 0.026 * k, g: 6, float: 'shot in the bulb of the float' },
    lathe(`${q}-float-stem`, W([float, fy + 0.34]), pr([[0, 0], [0.02, 0], [0.02, 0.52], [0, 0.52]]), 'wax', { channel: 3, tint: '#fff6e0', g: 14, float: 'the stem of the float' }),
    ...range(4).map((i) => ({ id: `${q}-float-mark${i}`, kind: 'ring', material: 'brass', channel: 3, tint: TINT.red, pos: W([float, fy + 0.46 + 0.1 * i]), rot: [Math.PI / 2, 0, 0], radius: 0.022 * k, thick: 0.006 * k, g: 4, float: 'a mark on the stem of the float' })),
  ];
  sizes.forEach((v, i) => {
    const w = scale * v; const dz = depth[i] ?? 0; const top = v * scale < 0.012 ? JAR.seed - 0.02 : JAR.seed + (w / 2) * (1 - CUT) - 0.004;
    out.push({ id: `${q}-thread${i + 1}`, kind: 'tubes', straight: true, material: 'thread', channel: 2, tint: '#f3ecd9', paths: [[W([spots[i], h + 0.01, dz]), W([spots[i], top, dz])]], thick: 0.009 * k, g: 14 }, ...crystal(`${q}-crystal${i + 1}`, W([spots[i], JAR.seed, dz]), w * k, hues[i]));
    if (names) { const g = Math.max(0.85, k); const wide = tags && B ? (spots.length > 2 ? 0.62 : 0.84 * g) : 0.32 * g; const rows = tags && B && spots.length > 2; const tall = rows ? 0.54 : 0.34; const ty = h + 0.14 + tall / 2; const tz = 0.45 + 0.03 + 0.1 / k; const lift = rows ? 0.12 : 0;
      out.push({ id: `${q}-tag${i + 1}`, kind: 'slab', material: 'stone', channel: 1, tint: TINT.tag, pos: W([spots[i], ty, 0.45]), size: [wide, tall * k, 0.06 * k], g: 20 }, txt(`${q}-name${i + 1}`, String(i + 1), W([spots[i] - (tags && B && !rows ? 0.3 * g / k : 0), ty + lift, tz]), { h: 0.19 * g, ink: 'gold' }));
      if (tags && B) out.push(txt(`${q}-b${i + 1}`, `B ${B[i]}`, W([spots[i] + (rows ? 0 : 0.1 * g / k), ty - lift, tz]), { h: 0.17 * g })); }
  });
  if (ice !== null) { const far = 0.36 * (1 - ice); const ix = r + 0.24 + far;
    out.push({ id: `${q}-ice-tray`, kind: 'slab', material: 'brass', channel: 1, pos: W([ix, 0.03, 0]), size: [0.42 * k, 0.06 * k, 1.0 * k], g: 16 }, { id: `${q}-ice-block`, kind: 'extrude', material: 'ice', channel: 1, tint: TINT.ice, pos: W([ix, 0.06, 0]), outline: [[-0.17, 0], [0.17, 0], [0.16, 0.6], [0.17, 1.2], [0.1, 1.3], [-0.12, 1.32], [-0.17, 1.22]].map(([a, b]) => [a * k, b * k]), depth: 0.8 * k, bevel: 0.03 * k, g: 60 }); }
  return out;
}

/** The slate stands behind the jar; a point on its face. */
export const BZ = -1.0; export const on = (x, y, z = 0) => [x, TOP + y, BZ + 0.12 + z];
export const backdrop = (q) => [ground(q, 4.2), ...board(q, 3.05, 5.7, 0, BZ)];
export const say = (id, text, x, y, o = {}) => txt(id, text, on(x, y), { h: 0.2, align: 'left', ...o });
export const lines = (q, rows, x, y, o = {}) => rows.map((r, i) => (r ? say(`${q}-line${i}`, r[0], x, y - (o.gap ?? 0.36) * i, { h: o.h ?? 0.2, ink: r[1] ?? 'chalk' }) : null)).filter(Boolean);

/** Two uprights on the slate, what each gains per unit of its size, and one bar across both: the toll that both pay. */
export const SCALE = Object.freeze({ xs: [1.1, 1.85], y0: 0.76, up: 0.65 });
export function scales(q, gains, pay, { names = ['1', '2'], hues = HUES } = {}) {
  const { xs, y0, up } = SCALE; const rod = (id, a, b, tint, thick, material = 'chalk', z = 0.05) => ({ id: `${q}-${id}`, kind: 'bar', material, channel: 3, tint, a: on(...a, z), b: on(...b, z), thick, g: 24, float: 'drawn on the slate' });
  return [rod('base', [0.78, y0], [2.2, y0], '#aab4bc', 0.012), ...gains.flatMap((g, i) => [...(g * up > 0.012 ? [rod(`gain${i + 1}`, [xs[i], y0], [xs[i], y0 + up * g], hues[i], 0.085)] : []), say(`${q}-who${i + 1}`, names[i], xs[i], y0 - 0.17, { align: 'center', h: 0.19 })]), rod('toll', [0.78, y0 + up * pay], [2.2, y0 + up * pay], TINT.red, 0.018, 'chalk', 0.2), say(`${q}-tollname`, 'toll', 2.28, y0 + up * pay, { h: 0.17, ink: 'chalk' })];
}
