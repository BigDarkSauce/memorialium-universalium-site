/**
 * Station rf08 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf07's kits (read only:
 * floor, slates, text, the upright board, drops, cisterns). New here, each built as the real thing is (sources in the
 * films' credits):
 * - a still pool: a turned stone basin on the floor holding water; leaves (cut from leaf, laid flat) float on it and drift
 *   along the current, which pale ripple arrows mark on the surface; each leaf's path is traced on the water behind it;
 * - two undershot mill wheels on one supply: a round stone mill pond, two wooden flumes on posts running down from it, an
 *   iron sluice plate in a wooden frame at the head of each flume, and each wheel (two iron rims, iron spokes, wooden
 *   paddles) on an iron axle between two wooden posts, its lowest paddles in the water from the flume (an undershot wheel is
 *   turned by water striking its bottom quarter);
 * - a chalk phase plane on an upright board: chalk axes, small chalk arrows of the field, red threads along the nullclines,
 *   gold threads along trajectories, brass beads at rest points and a gold bead for the moving state;
 * - a sand tray: a wooden box on the floor holding sand raked to a computed surface, a glass marble on it; and a glass bowl
 *   turned to a paraboloid, its inside the surface the marble rides;
 * - a brass-rimmed reading lens on a brass stand;
 * - a stone hearth with a fire (grains) and its ash (grains).
 * Every position is a computed value from ./rf08-values.js and js/core/cmrbf.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, boardTop, BZ, P, FL, lineOn } from './rf07-kit.js';
import { drops } from './rf04-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_TRACE = 'a path traced on a curved surface';
const SMOOTH_RAKED = 'a raked line follows a curving path';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, boardTop, BZ, P, FL, lineOn, drops };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const WATER = '#4aa3e0';

/** A row of words standing at height y above floor things, starting at x. */
export const head = (id, s, x, y, o = {}) => txt(id, s, [x, y, o.z ?? 0.9], { h: o.h ?? 0.15, ink: o.ink ?? 'gold', align: 'left' });

// ---- the floor plane: plane point (x, y) lies at [cx + u x, y0 + h, cz − u y] -----------------------------------------------
export const FP = (pf, p, h = 0) => [pf.cx + pf.u * p[0], pf.y + h, pf.cz - pf.u * p[1]];

// ---- the still pool, its leaves and its current ------------------------------------------------------------------------------
export const POOL = Object.freeze({ cx: -2.75, cz: 0.05, R: 1.85, y: TOP + 0.14 });
/** The pool: a turned stone basin and its water surface. */
export function pool(id, o = {}) {
  const R = POOL.R;
  return [
    { id: `${id}-basin`, kind: 'lathe', material: 'stone', channel: 1, tint: '#7d766c', pos: [POOL.cx, TOP, POOL.cz], profile: [[0, 0], [R + 0.14, 0], [R + 0.16, 0.12], [R + 0.12, 0.2], [R + 0.03, 0.2], [R + 0.02, 0.05], [0, 0.05]], g: 120, ...sh(o) },
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [POOL.cx, POOL.y, POOL.cz], radius: R, ripples: o.ripples ?? 2, g: 160, ...sh(o) },
  ];
}
const LEAF = range(14).map((k) => { const s = (k / 14) * Math.PI * 2; return [0.11 * Math.cos(s), 0.045 * Math.sin(s) * (1 - 0.35 * Math.cos(s))]; });
/** A leaf floating at plane point p of the floor plane pf, its tip along the direction d. */
export function leaf(id, pf, p, d, o = {}) {
  const a = Math.atan2(d[1], d[0]); const c = Math.cos(a); const s = Math.sin(a); const k = o.size ?? 1.7;
  return { id, float: 'a leaf floating on the water', kind: 'extrude', material: 'leaf', channel: 2, tint: o.tint ?? '#d9a441', pos: FP(pf, p, 0.012), rot: [-Math.PI / 2, 0, 0], outline: LEAF.map(([x, y]) => [k * (x * c - y * s), k * (x * s + y * c)]), depth: 0.012, bevel: 0.002, g: 40, ...sh(o) };
}
/** A path traced on the water from plane points pts. */
export const trail = (id, pf, pts, o = {}) => ({ id, float: 'a path traced on the water', kind: 'tubes', material: o.material ?? 'leaf', channel: o.channel ?? 2, tint: o.tint, paths: [pts.map((p) => FP(pf, p, 0.006))], thick: o.thick ?? 0.012, g: 60, ...sh(o) });
/** Pale ripple arrows of the field f on a grid inside radius rmax (plane units). */
export function current(id, pf, f, o = {}) {
  const paths = []; const L = o.len ?? 0.14; const step = o.step ?? 0.3; const rmax = o.rmax ?? 1.25;
  for (let x = -1.08; x <= 1.09; x += step) for (let y = -1.08; y <= 1.09; y += step) {
    if (Math.hypot(x, y) > rmax || Math.hypot(x, y) < 0.08) continue;
    const v = f([x, y]); const n = Math.hypot(...v); if (n < 1e-9) continue; const u = [v[0] / n, v[1] / n];
    const a = FP(pf, [x - (u[0] * L) / (2 * pf.u), y - (u[1] * L) / (2 * pf.u)], 0.004); const b = FP(pf, [x + (u[0] * L) / (2 * pf.u), y + (u[1] * L) / (2 * pf.u)], 0.004);
    const back = (s) => { const q = [-u[0] * Math.cos(0.5) + s * u[1] * Math.sin(0.5), -u[1] * Math.cos(0.5) - s * u[0] * Math.sin(0.5)]; return [b[0] + 0.04 * q[0], b[1], b[2] - 0.04 * q[1]]; };
    paths.push([a, b], [b, back(1)], [b, back(-1)]);
  }
  return { id, float: 'ripples marking the current on the water', kind: 'tubes', material: 'thread', channel: 1, tint: o.tint ?? '#a9cbe0', straight: true, paths, thick: 0.004, g: 160, ...sh(o) };
}

// ---- the mill pond, the flumes, the sluices and two undershot wheels ---------------------------------------------------------
export const MILL = Object.freeze({ PX: -4.1, PZ: -0.6, PR: 0.42, WY: TOP + 0.62, WR: 0.45, WZ: 0.4, XL: -4.95, XR: -3.4 });
function wheel(id, x, turn, o) {
  const z = MILL.WZ; const Pw = (a, r, dz) => [x + r * Math.cos(a), MILL.WY + r * Math.sin(a), z + dz];
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-rim${k < 0 ? 'B' : 'F'}`, kind: 'ring', material: 'iron', channel: 1, pos: [x, MILL.WY, z + k * 0.11], radius: MILL.WR, thick: 0.022, g: 36, ...sh(o) })),
    ...range(8).map((k) => ({ id: `${id}-spoke${k}`, kind: 'bar', material: 'iron', channel: 1, a: Pw(turn + (k * Math.PI) / 4, 0.04, 0), b: Pw(turn + (k * Math.PI) / 4, MILL.WR, 0), thick: 0.022, g: 8, ...sh(o) })),
    ...range(12).map((k) => ({ id: `${id}-pad${k}`, kind: 'bar', material: 'wood', channel: 1, a: Pw(turn + (k * Math.PI) / 6, MILL.WR - 0.02, -0.11), b: Pw(turn + (k * Math.PI) / 6, MILL.WR - 0.02, 0.11), thick: 0.06, g: 6, ...sh(o) })),
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, MILL.WY, z - 0.28], b: [x, MILL.WY, z + 0.28], thick: 0.045, g: 10, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'B' : 'F'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, z + k * 0.28], b: [x, MILL.WY + 0.03, z + k * 0.28], thick: 0.055, g: 14, ...sh(o) })),
  ];
}
/**
 * The mill: the pond, a flume to each wheel with a sluice (lift 0..1: how much of the supply reaches that wheel), water in
 * each flume in proportion to its flow (0..1), the wheels turned by turnL and turnR radians.
 */
export function mill(id, { turnL = 0, turnR = 0, liftL = 1, liftR = 1, flowL = 0.5, flowR = 0.5, t = 0 } = {}, o = {}) {
  const pr = MILL.PR; const py = TOP + 0.34;
  const side = (k, x, turn, lift, flow) => {
    const s = k < 0 ? 'L' : 'R'; const hx = MILL.PX + k * (pr + 0.12); const hz = MILL.PZ + 0.1; const end = [x - k * (MILL.WR + 0.12), TOP + 0.12, MILL.WZ];
    const g = [MILL.PX + k * (pr + 0.02), py - 0.05, MILL.PZ + 0.05];
    return [
      { id: `${id}-fl${s}`, kind: 'bar', material: 'wood', channel: 1, a: [hx, py - 0.08, hz], b: end, thick: 0.07, g: 30, ...sh(o) },
      { id: `${id}-fp${s}`, kind: 'bar', material: 'wood', channel: 1, a: [end[0], TOP, end[2]], b: [end[0], end[1] - 0.035, end[2]], thick: 0.035, g: 6, ...sh(o) },
      ...[-1, 1].map((q) => ({ id: `${id}-gf${s}${q < 0 ? 'a' : 'b'}`, kind: 'bar', material: 'wood', channel: 1, a: [g[0], TOP, g[2] + q * 0.11], b: [g[0], py + 0.32, g[2] + q * 0.11], thick: 0.03, g: 8, ...sh(o) })),
      { id: `${id}-gate${s}`, kind: 'slab', material: 'iron', channel: 1, pos: [g[0], py + 0.06 + 0.2 * clamp01(lift), g[2]], size: [0.04, 0.16, 0.19], g: 16, float: 'a sluice plate held in its frame', ...sh(o) },
      ...(flow > 0.03 ? [drops(`${id}-run${s}`, [[hx, py - 0.02, hz], [end[0], end[1] + 0.05, end[2]], [x, TOP + 0.13, MILL.WZ]], t, { n: Math.max(2, Math.round(2 + 6 * flow)), speed: 0.35 + 0.7 * flow, r: 0.022 + 0.018 * flow, float: 'water running down the flume', ...sh(o) })] : []),
      ...wheel(`${id}-w${s}`, x, turn, o),
    ];
  };
  return [
    { id: `${id}-pond`, kind: 'lathe', material: 'stone', channel: 1, tint: '#7d766c', pos: [MILL.PX, TOP, MILL.PZ], profile: [[0, 0], [pr + 0.1, 0], [pr + 0.12, 0.3], [pr + 0.05, 0.36], [pr + 0.01, 0.36], [pr, 0.08], [0, 0.08]], g: 60, ...sh(o) },
    { id: `${id}-pondw`, kind: 'water', material: 'water', channel: 2, pos: [MILL.PX, py - 0.04, MILL.PZ], radius: pr, ripples: 2, g: 60, ...sh(o) },
    ...side(-1, MILL.XL, turnL, liftL, flowL), ...side(1, MILL.XR, turnR, liftR, flowR),
  ];
}

// ---- the chalk phase plane on an upright board --------------------------------------------------------------------------------
/** Chalk axes of the box [lo, hi] (plane units) with letters at their ends; o.ax = [dx, dy] nudges the x letter. */
export function axes(id, pl, lo, hi, names = ['x', 'y'], o = {}) {
  return [
    { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(pl, [lo[0], 0], 0.01), P(pl, [hi[0], 0], 0.01)], [P(pl, [0, lo[1]], 0.01), P(pl, [0, hi[1]], 0.01)]], thick: 0.009, g: 70, ...sh(o) },
    txt(`${id}-ax`, names[0], [pl.ox + pl.u * hi[0] + 0.05 + (o.ax?.[0] ?? 0), pl.oy - 0.05 + (o.ax?.[1] ?? 0), BZ + 0.15], { h: o.h ?? 0.16, ink: 'chalk', align: 'left' }),
    txt(`${id}-ay`, names[1], [pl.ox + 0.05, pl.oy + pl.u * hi[1] - 0.02, BZ + 0.15], { h: o.h ?? 0.16, ink: 'chalk', align: 'left' }),
  ];
}
/** Small chalk arrows of the field f on a grid in [lo, hi]. */
export function field(id, pl, f, lo, hi, n = 7, o = {}) {
  const paths = []; const L = o.len ?? 0.09;
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
    const p = [lo[0] + ((i + 0.5) / n) * (hi[0] - lo[0]), lo[1] + ((j + 0.5) / n) * (hi[1] - lo[1])]; const v = f(p); const m = Math.hypot(...v); if (m < 1e-9) continue;
    const u = [v[0] / m, v[1] / m]; const a = P(pl, p, 0.008); const b = [a[0] + L * u[0], a[1] + L * u[1], a[2]];
    const barb = (s) => [b[0] - 0.035 * (u[0] * Math.cos(0.5) - s * u[1] * Math.sin(0.5)), b[1] - 0.035 * (u[1] * Math.cos(0.5) + s * u[0] * Math.sin(0.5)), b[2]];
    paths.push([a, b], [b, barb(1)], [b, barb(-1)]);
  }
  return { id, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths, thick: 0.004, g: 120, ...sh(o) };
}
/** A trajectory drawn as a thread through plane points. */
export const pathOn = (id, pl, pts, o = {}) => ({ id, float: FL, kind: 'tubes', smooth: SMOOTH_TRACE, material: 'thread', channel: o.channel ?? 3, tint: o.tint ?? '#e0b04a', paths: [pts.map((p) => P(pl, p, o.h ?? 0.018))], thick: o.thick ?? 0.01, g: 70, ...sh(o) });
/** Beads on the board at plane points. */
export const beads = (id, pl, pts, o = {}) => ({ id, float: FL, kind: 'spheres', material: o.material ?? 'brass', channel: o.channel ?? 2, points: pts.map((p) => P(pl, p, 0.035)), radius: o.r ?? 0.045, g: 40, ...sh(o) });
/** The two nullcline threads of competition(a) inside [0, hi]: x + a y = 1 (red) and y + a x = 1 (amber). */
export const nullclines = (id, pl, a, hi = [1.1, 1.1], o = {}) => [
  ...lineOn(`${id}-nx`, pl, [1, a, 1], [0, 0], hi, { ...o }), ...lineOn(`${id}-ny`, pl, [a, 1, 1], [0, 0], hi, { tint: '#d98a3a', ...o }),
];

// ---- the sand tray, the glass bowl, the marble ---------------------------------------------------------------------------------
/** tr = { cx, cz, u, half, k, h(x, y) } : sand at height TOP + 0.05 + k·h(x, y) over plane points in [−half, half]². */
export const sandY = (tr, p) => TOP + 0.05 + tr.k * tr.h(p);
export const onSand = (tr, p, lift = 0) => [tr.cx + tr.u * p[0], sandY(tr, p) + lift, tr.cz - tr.u * p[1]];
export function tray(id, tr, o = {}) {
  const w = 2 * tr.half * tr.u + 0.12; const H = o.wall ?? 0.16;
  return [
    { id: `${id}-base`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3a2a', pos: [tr.cx, TOP + 0.02, tr.cz], size: [w, 0.04, w], g: 50, ...sh(o) },
    ...[[0, w / 2], [0, -w / 2], [w / 2, 0], [-w / 2, 0]].map(([dx, dz], i) => ({ id: `${id}-side${i}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [tr.cx + dx, TOP + H / 2, tr.cz + dz], size: dx ? [0.05, H, w + 0.05] : [w + 0.05, H, 0.05], g: 24, ...sh(o) })),
    ...(o.sand === false ? [] : [{ id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 520, k: 1.1, points: (j) => { const x = (hash(j, 11) * 2 - 1) * tr.half; const y = (hash(j, 13) * 2 - 1) * tr.half; return onSand(tr, [x, y], 0.005 * hash(j, 17)); }, ...sh(o) }]),
  ];
}
/** A glass marble resting on a surface point. */
export const marble = (id, w, o = {}) => ({ id, float: 'a marble resting on the sand', kind: 'spheres', material: 'glass', channel: o.channel ?? 2, tint: o.tint ?? '#bfe8ff', points: [[w[0], w[1] + (o.r ?? 0.07), w[2]]], radius: o.r ?? 0.07, g: 80, ...sh(o) });
/** A line raked in the sand through plane points (following the surface). */
export const raked = (id, tr, pts, o = {}) => ({ id, float: 'a line drawn in the sand', kind: 'tubes', smooth: SMOOTH_RAKED, material: o.material ?? 'chalk', channel: o.channel ?? 1, tint: o.tint, paths: [pts.map((p) => onSand(tr, p, 0.012))], thick: o.thick ?? 0.008, g: 60, ...sh(o) });
/** Points along the straight plane line from a to b (n samples), so a raked line follows the sand. */
export const along = (a, b, n = 16) => range(n + 1).map((k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
/** A glass bowl turned to a paraboloid: inside height 0.02 + D (r/R)²; returns pieces and the surface point of plane point p. */
export function glassBowl(id, c, R, D, u, o = {}) {
  const inner = range(9).map((k) => { const r = R * (1 - k / 8); return [r, 0.02 + D * (r / R) ** 2]; });
  const surf = (p, lift = 0) => { const r = Math.hypot(p[0] * u, p[1] * u); return [c[0] + u * p[0], TOP + 0.02 + D * (r / R) ** 2 + lift, c[1] - u * p[1]]; };
  return {
    surf,
    pieces: [{ id: `${id}-bowl`, kind: 'lathe', material: 'glass', channel: 1, tint: '#d8eef6', pos: [c[0], TOP, c[1]], profile: [[0, 0], [R + 0.05, 0], [R + 0.06, D + 0.03], [R + 0.01, D + 0.04], ...inner], g: 120, ...sh(o) }],
  };
}

// ---- the lens on its stand ----------------------------------------------------------------------------------------------------
/** A brass-rimmed lens of radius r centred at c (world), on a brass stand down to the floor. */
export function lens(id, c, r = 0.3, o = {}) {
  return [
    { id: `${id}-glass`, kind: 'lens', material: 'glass', channel: 2, tint: '#eef6ff', pos: c, rot: [0, 0, 0], radius: r, thick: 0.05, g: 70, ...sh(o) },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: c, radius: r + 0.01, thick: 0.018, g: 30, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [c[0], TOP + 0.03, c[2]], b: [c[0], c[1] - r - 0.02, c[2]], thick: 0.022, g: 20, ...sh(o) },
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [c[0], TOP, c[2]], profile: [[0, 0], [0.16, 0], [0.15, 0.025], [0.05, 0.04], [0, 0.045]], g: 20, ...sh(o) },
  ];
}

// ---- the hearth, its fire and its ash ------------------------------------------------------------------------------------------
/** A stone hearth at (x, z) with a fire of height `flame` (world) and an ash heap of height `ash`. */
export function hearth(id, x, z, flame, ash, o = {}) {
  const top = TOP + 0.2; const fh = Math.max(0.04, flame); const ah = Math.max(0.02, ash);
  return [
    { id: `${id}-stone`, kind: 'lathe', material: 'stone', channel: 1, tint: '#6f675e', pos: [x, TOP, z], profile: [[0, 0], [0.62, 0], [0.64, 0.12], [0.58, 0.2], [0, 0.2]], g: 90, ...sh(o) },
    ...range(3).map((k) => ({ id: `${id}-log${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#3a2a1c', a: [x - 0.22 * Math.cos(k * 2.1), top + 0.04, z - 0.22 * Math.sin(k * 2.1)], b: [x + 0.22 * Math.cos(k * 2.1), top + 0.04, z + 0.22 * Math.sin(k * 2.1)], thick: 0.06, g: 14, ...sh(o) })),
    { id: `${id}-fire`, kind: 'cloud', material: 'fire', body: false, g: o.gf ?? 420, k: 1.4, points: (j) => { const u = hash(j, 3); const a = j * 2.39996; const rr = 0.2 * (1 - u) * Math.sqrt(hash(j, 5)); return [x + rr * Math.cos(a), top + 0.07 + u * fh, z + rr * Math.sin(a)]; }, ...sh(o) },
    { id: `${id}-ash`, kind: 'cloud', material: 'ash', body: false, g: o.ga ?? 300, k: 0.9, points: (j) => { const a = hash(j, 7) * Math.PI * 2; const rr = 0.18 * Math.sqrt(hash(j, 9)); const hh = ah * (1 - (rr / 0.18) ** 2) * hash(j, 11); return [x + 0.36 + rr * Math.cos(a) * 0.7, top + 0.01 + hh, z + 0.18 + rr * Math.sin(a) * 0.6]; }, ...sh(o) },
  ];
}
export { WATER };
