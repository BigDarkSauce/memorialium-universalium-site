/**
 * Station rf16 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf15's kits (read only:
 * floor, slates, text, the upright board and its plots, rf06's open mercury columns, rf13's tray and hung columns). New here,
 * each built as the real thing is (sources in the films' credits):
 * - a curved sea wall of dressed stone blocks round a round basin of sea water (a curved face, as the curved seawalls that
 *   make waves break are built), its crest the criterion; waves as columns of water drops whose crests stand at the noise
 *   quantiles above the tide, the ones that top the crest spilling onto the stone quay behind; a wooden bucket (staves
 *   turned as one hollow wall, an iron hoop) thrown over the wall for a lapse;
 * - stepping stones on stone pillars, one per trial, as tall as the staircase's level, dry (pale) or wet (dark), with a brass
 *   marker on the current stone, a gold ring on each reversal and a cord stretched between two posts at the reversal mean;
 * - three stone rooms open at the front (floor, back wall, two side walls, a lintel) lit by candles: wax candles with
 *   braided cotton wicks on brass candlesticks with drip pans in the dim room, trough candles of many wicks on iron racks
 *   in the bright ones; flames are fire grains, the added candles burn gold;
 * - grey papers (chalk sheets) on a low wooden table, a wooden screen on two posts casting a shadow (shadow grains);
 * - a glass staircase of open treads on two glass stringers over a floor of tiles brightening by ratios, and a curved
 *   glass ramp beside it (a band);
 * - a slide rule: a brass stock of two strips, a wooden slide between them, logarithmic chalk ticks on both, a glass cursor
 *   with its hairline, standing on two brass feet.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf12-kit.js';
import { mercuryColumn, jarLevelY } from './rf06-kit.js';
import { hgTray, underColumn, colX, CT, lvY } from './rf13-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash,
  mercuryColumn, jarLevelY, hgTray, underColumn, colX, CT, lvY };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- the sea wall, its basin and the waves ---------------------------------------------------------------------------------------
/** The basin centre, its radius, the wall's arc (front half, radius R), its crest height above the floor, and the tide scale. */
export const SW = Object.freeze({ x: -3.55, z: -0.3, r: 1.12, R: 1.26, crest: 0.8, s: 0.085, n: 11, quay: 0.5 });
/** World height of a stimulus x (intensity units): the crest stands at the observer's threshold 10. */
export const tideY = (x) => TOP + SW.crest + SW.s * (x - 10);
/** The curved wall: n stone blocks along the basin's front arc, each standing on the floor, plus a stone quay behind it. */
export function seaWall(id, o = {}) {
  const H = SW.crest - (o.drop ?? 0);
  const blocks = range(SW.n).map((k) => {
    const a = Math.PI * (0.06 + (0.88 * (k + 0.5)) / SW.n); const x = SW.x + SW.R * Math.cos(a); const z = SW.z + SW.R * Math.sin(a);
    const len = (2 * SW.R * Math.sin((0.88 * Math.PI) / SW.n / 2)) * 0.99;
    return { id: `${id}-block${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k % 2 ? '#8a8174' : '#9a9184', pos: [x, TOP + H / 2, z], size: [len, H, 0.16], rot: [0, -(a - Math.PI / 2), 0], g: 24, ...sh(o) };
  });
  return [
    ...blocks,
    { id: `${id}-bed`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a4640', pos: [SW.x, TOP, SW.z], profile: [[0, 0], [SW.r + 0.02, 0], [SW.r + 0.02, 0.06], [0, 0.06]], g: 40, ...sh(o) },
  ];
}
/** The sea: a round water surface in the basin at the tide of stimulus x. */
export const sea = (id, x, o = {}) => ({ id, kind: 'water', material: 'water', channel: 2, pos: [SW.x, tideY(x), SW.z], radius: SW.r, ripples: 2, g: 80, ...sh(o) });
/** The quantile of wave j of m (interleaved so neighbours differ), as a standard normal value. */
export const waveZ = (j, m, inv) => inv(((j * 7) % m + 0.5) / m);
/**
 * m waves along the inner side of the wall: wave j a column of drops from the tide up to tide + σ·z_j (σ in intensity units);
 * those whose crest tops the wall send one drop onto the quay (the spills). Returns the bodies and the count spilled.
 */
export function waves(id, x, sigma, m, inv, l, o = {}) {
  const base = tideY(x); const crest = TOP + SW.crest - (o.drop ?? 0); const cols = []; const spill = [];
  for (let j = 0; j < m; j += 1) {
    const a = Math.PI * (0.1 + (0.8 * (j + 0.5)) / m); const rr = SW.R - 0.14; const wx = SW.x + rr * Math.cos(a); const wz = SW.z + rr * Math.sin(a);
    const top = base + SW.s * sigma * waveZ(j, m, inv); const bob = 0.012 * Math.sin(l * 2.2 + j);
    if (top > base + 0.02) for (let q = 1; q <= 3; q += 1) cols.push([wx, base + ((top - base) * q) / 3 + bob, wz]);
    if (top > crest) { const ox = SW.x + (SW.R + 0.32) * Math.cos(a); const oz = SW.z + (SW.R + 0.32) * Math.sin(a); spill.push([ox, TOP + 0.03, oz]); }
  }
  return {
    bodies: [
      ...(cols.length ? [{ id: `${id}-crests`, float: 'drops of the waves rising off the sea', kind: 'spheres', material: 'water', channel: 2, points: cols, radius: 0.04, g: 4 * cols.length, ...sh(o) }] : []),
      ...(spill.length ? [{ id: `${id}-spill`, kind: 'spheres', material: 'water', channel: 2, points: spill, radius: 0.045, g: 6 * spill.length, ...sh(o) }] : []),
    ],
    spilled: spill.length,
  };
}
/** A wooden bucket (a hollow turned wall of staves, an iron hoop) tipped over the wall, pouring a stream of drops. */
export function bucket(id, pour, o = {}) {
  const p = [SW.x + 0.15, TOP + SW.crest + 0.42, SW.z + SW.R - 0.25];
  const tilt = 1.9 * clamp01(pour);
  const drops = range(10).map((k) => { const u = (k + 0.5) / 10; return [p[0] + 0.12 + 0.05 * u, p[1] - 0.05 - 0.75 * u * u, p[2] + 0.25 + 0.35 * u]; });
  return [
    { id: `${id}-staves`, kind: 'lathe', material: 'wood', channel: 1, tint: '#7a5a3a', pos: p, rot: [tilt, 0, 0], profile: [[0, 0], [0.11, 0], [0.14, 0.24], [0.125, 0.24], [0.1, 0.02], [0, 0.02]], g: 30, float: 'a bucket swung in the air over the wall', ...sh(o) },
    { id: `${id}-hoop`, kind: 'ring', material: 'iron', channel: 1, pos: p, rot: [Math.PI / 2 + tilt, 0, 0], radius: 0.125, thick: 0.012, g: 10, float: 'the bucket\'s hoop', ...sh(o) },
    ...(pour > 0.5 ? [{ id: `${id}-drops`, kind: 'spheres', material: 'water', channel: 2, points: drops, radius: 0.03, g: 30, float: 'water poured from the bucket', ...sh(o) }] : []),
  ];
}

/**
 * Activity below zero hung under a lifted tray as a rust-tinted glass column (a hollow turned wall: up the outside, back down
 * the inside), scale world units per unit of activity. Unlike rf13's struck column, a value below zero is real here.
 */
export function hungColumn(id, x, v, scale, lift, o = {}) {
  const top = TOP + lift; const len = Math.min(lift - 0.06, Math.abs(v) * scale); if (len < 0.01) return [];
  return [{ id: `${id}-glass`, kind: 'lathe', material: 'glass', channel: 3, tint: '#c86a4a', pos: [x, top - len, CT.z], profile: [[0, 0], [0.1, 0], [0.1, len], [0.085, len], [0.085, 0.012], [0, 0.012]], g: 30, float: 'hung under the tray: activity below zero', ...sh(o) }];
}

// ---- stepping stones: the staircase ---------------------------------------------------------------------------------------------------
export const ST = Object.freeze({ x0: -5.55, dx: 0.118, z: 0.25, y0: TOP, sy: 0.16, ref: 7 });
/** World height of level v on the stones (levels 6 … 20 mapped above the floor). */
export const stoneY = (v) => ST.y0 + 0.1 + ST.sy * (v - ST.ref);
export const stoneX = (t) => ST.x0 + ST.dx * t;
/**
 * The first n trials of a run: trial t a pillar as tall as its level with a stone on top, dry (pale) when the answer was
 * right, wet (dark) when wrong; a gold ring on every reversal; a brass marker on the stone of trial `at`.
 */
export function stones(id, levels, wet, revs, n, at, o = {}) {
  const ps = range(Math.min(n, levels.length)).map((t) => [stoneX(t), stoneY(levels[t]), ST.z]);
  const dry = ps.filter((_, t) => !wet[t]); const dark = ps.filter((_, t) => wet[t]);
  const ringPts = revs.filter((t) => t < n);
  return [
    { id: `${id}-pillars`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a645c', straight: true, paths: ps.map(([x, y, z]) => [[x, TOP, z], [x, y - 0.02, z]]), thick: 0.022, g: 6 * ps.length, ...sh(o) },
    ...(dry.length ? [{ id: `${id}-dry`, kind: 'spheres', material: 'stone', channel: 2, tint: '#d8cfbf', points: dry, radius: 0.055, g: 6 * dry.length, ...sh(o) }] : []),
    ...(dark.length ? [{ id: `${id}-wet`, kind: 'spheres', material: 'stone', channel: 2, tint: '#4a6070', points: dark, radius: 0.055, g: 6 * dark.length, ...sh(o) }] : []),
    ...ringPts.map((t, k) => ({ id: `${id}-rev${k}`, kind: 'ring', material: 'brass', channel: 3, tint: '#e0b04a', pos: [ps[t][0], ps[t][1], ps[t][2]], rot: [Math.PI / 2, 0, 0], radius: 0.07, thick: 0.01, g: 8, float: 'a gold ring laid round a reversal stone', ...sh(o) })),
    ...(at < ps.length ? [{ id: `${id}-marker`, kind: 'lathe', material: 'brass', channel: 3, pos: [ps[at][0], ps[at][1] + 0.04, ps[at][2]], profile: [[0, 0], [0.04, 0], [0.025, 0.05], [0.015, 0.1], [0.03, 0.13], [0, 0.15]], g: 14, ...sh(o) }] : []),
  ];
}
/** A cord stretched between two wooden posts at level v, across the stones. */
export function levelCord(id, v, n, o = {}) {
  const y = stoneY(v); const x0 = stoneX(-1); const x1 = stoneX(n);
  return [
    ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x, TOP, ST.z - 0.12], b: [x, y + 0.05, ST.z - 0.12], thick: 0.03, g: 10, ...sh(o) })),
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 3, tint: o.tint ?? '#e0b04a', straight: true, paths: [[[x0, y, ST.z - 0.12], [x1, y, ST.z - 0.12]]], thick: 0.007, g: 30, float: 'a cord stretched between two posts', ...sh(o) },
  ];
}

// ---- the candle rooms ------------------------------------------------------------------------------------------------------------------
export const RM = Object.freeze({ xs: [-5.0, -3.75, -2.5], w: 1.12, d: 0.62, h: 1.15, z: 0.0 });
/** A stone room open at the front: floor, back wall, two side walls and a lintel across the top. */
export function room(id, cx, o = {}) {
  const { w, d, h, z } = RM; const m = { kind: 'slab', material: 'stone', channel: 1, ...sh(o) };
  return [
    { id: `${id}-floor`, ...m, tint: '#3a3632', pos: [cx, TOP + 0.03, z], size: [w, 0.06, d], g: 30 },
    { id: `${id}-back`, ...m, tint: '#4a453f', pos: [cx, TOP + 0.06 + h / 2, z - d / 2 + 0.03], size: [w, h, 0.06], g: 40 },
    { id: `${id}-sideL`, ...m, tint: '#57514a', pos: [cx - w / 2 + 0.03, TOP + 0.06 + h / 2, z], size: [0.06, h, d - 0.12], g: 24 },
    { id: `${id}-sideR`, ...m, tint: '#57514a', pos: [cx + w / 2 - 0.03, TOP + 0.06 + h / 2, z], size: [0.06, h, d - 0.12], g: 24 },
    { id: `${id}-lintel`, ...m, tint: '#5e574f', pos: [cx, TOP + 0.06 + h + 0.04, z], size: [w, 0.08, d], g: 24 },
  ];
}
const FLOOR_R = TOP + 0.06;
/** A wax candle with a braided wick on a brass candlestick with a drip pan, burning a flame of fire grains (size 0..1). */
export function candle(id, x, z, size = 1, o = {}) {
  const foot = o.foot ?? FLOOR_R; const stem = 0.16; const wax = 0.22; const top = foot + stem + wax;
  return [
    { id: `${id}-stick`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, foot, z], profile: [[0, 0], [0.055, 0], [0.05, 0.015], [0.016, 0.03], [0.016, stem - 0.02], [0.045, stem - 0.01], [0.045, stem], [0, stem]], g: 14, ...sh(o) },
    { id: `${id}-wax`, kind: 'lathe', material: 'wax', channel: 2, tint: '#efe6d0', pos: [x, foot + stem, z], profile: [[0, 0], [0.022, 0], [0.022, wax], [0.012, wax + 0.008], [0, wax + 0.004]], g: 14, ...sh(o) },
    flame(`${id}-fl`, [[x, top + 0.02, z]], size, o),
  ];
}
/** Flames as fire grains at the given wick tips (size scales each flame; tone 'gold' for the added ones). */
export function flame(id, tips, size = 1, o = {}) {
  const per = o.per ?? 7; const hgt = 0.09 * size; const r = 0.022 * size;
  return { id, kind: 'cloud', material: 'fire', body: false, ...(o.tone ? { tone: o.tone } : {}), g: Math.max(per, per * tips.length), k: o.k ?? 1.3,
    points: (j) => { const tip = tips[Math.floor(j / per) % tips.length]; const u = hash(j, 81); const a = 6.283 * hash(j, 83); const rr = r * (1 - u) * Math.sqrt(hash(j, 85)); return [tip[0] + rr * Math.cos(a), tip[1] + u * hgt, tip[2] + rr * Math.sin(a)]; }, ...sh(o) };
}
/**
 * A trough candle: rows of wicks along wax troughs on an iron rack in a room at cx; `count` wicks, `rows` rows. Returns the
 * rack and troughs and the wick tips (for the flames).
 */
export function troughs(id, cx, count, rows, o = {}) {
  const per = Math.ceil(count / rows); const w = RM.w - 0.2; const rack = []; const tips = [];
  for (let r = 0; r < rows; r += 1) {
    const y = FLOOR_R + 0.12 + r * (0.9 / rows); const z = RM.z - RM.d / 2 + 0.14 + (r % 2) * 0.12;
    rack.push({ id: `${id}-trough${r}`, kind: 'slab', material: 'wax', channel: 2, tint: '#e8dcc0', pos: [cx, y, z], size: [w, 0.04, 0.05], g: 16, ...sh(o) });
    for (let k = 0; k < per && tips.length < count; k += 1) tips.push([cx - w / 2 + (w * (k + 0.5)) / per, y + 0.03, z]);
  }
  const shelf = { id: `${id}-rack`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [-1, 1].map((s) => [[cx + s * (w / 2 + 0.02), FLOOR_R, RM.z - RM.d / 2 + 0.2], [cx + s * (w / 2 + 0.02), FLOOR_R + 1.0, RM.z - RM.d / 2 + 0.2]]), thick: 0.02, g: 20, float: 'iron rack uprights fixed to the back wall', ...sh(o) };
  return { bodies: [shelf, ...rack], tips };
}

// ---- papers, the table and the screen ----------------------------------------------------------------------------------------------
export const PT = Object.freeze({ x: -3.6, z: 0.25, w: 3.2, d: 1.0, y: TOP + 0.42 });
/** A low wooden table (top and four legs). */
export function table(id, o = {}) {
  const { x, z, w, d, y } = PT;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a5038', pos: [x, y - 0.025, z], size: [w, 0.05, d], g: 50, ...sh(o) },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3828', a: [x + a * (w / 2 - 0.08), TOP, z + b * (d / 2 - 0.08)], b: [x + a * (w / 2 - 0.08), y - 0.05, z + b * (d / 2 - 0.08)], thick: 0.05, g: 10, ...sh(o) })),
  ];
}
/** A grey paper sheet lying on the table (a thin chalk slab), centre (x, z), size (w, d), grey g (0 black … 1 white). */
export const sheet = (id, x, z, w, d, grey, o = {}) => {
  const c = Math.round(40 + 200 * grey).toString(16).padStart(2, '0');
  return { id, kind: 'slab', material: 'chalk', channel: 1, tint: `#${c}${c}${c}`, pos: [x, PT.y + 0.006 + (o.lift ?? 0), z], size: [w, 0.012, d], g: o.g ?? 30, ...sh(o) };
};
/** A shadow over the table from x0 to x1 (shadow grains lying on the papers), with a wooden screen on two posts casting it. */
export function shadow(id, x0, x1, o = {}) {
  const n = o.n ?? 900; const sx = (x0 + x1) / 2; const sz = PT.z - PT.d / 2 - 0.12;
  return [
    { id: `${id}-dark`, kind: 'cloud', material: 'shadow', body: false, g: n, k: 0.6, points: (j) => [x0 + (x1 - x0) * hash(j, 91), PT.y + 0.02 + 0.01 * hash(j, 93), PT.z - PT.d / 2 + 0.05 + (PT.d - 0.1) * hash(j, 95)], ...sh(o) },
    ...[-1, 1].map((s) => ({ id: `${id}-post${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3828', a: [sx + s * ((x1 - x0) / 2 - 0.05), TOP, sz], b: [sx + s * ((x1 - x0) / 2 - 0.05), TOP + 1.62, sz], thick: 0.04, g: 10, ...sh(o) })),
    { id: `${id}-screen`, kind: 'slab', material: 'wood', channel: 1, tint: '#3a2c20', pos: [sx, TOP + 1.35, sz], size: [x1 - x0, 0.5, 0.04], g: 40, ...sh(o) },
  ];
}

// ---- the glass staircase and ramp (dive 1) ----------------------------------------------------------------------------------------
export const GS = Object.freeze({ x0: -5.2, run: 0.62, rise: 0.36, z: 0.1, w: 0.5, steps: 4 });
/** Floor tiles brightening by ratios: tile k of n as bright as 10^(k/(n−1)·3) on a log grey scale. */
export function tiles(id, n, o = {}) {
  return range(n).map((k) => { const g = 0.08 + (0.8 * k) / (n - 1); const c = Math.round(30 + 200 * g).toString(16).padStart(2, '0'); return { id: `${id}-t${k}`, kind: 'slab', material: 'stone', channel: 1, tint: `#${c}${c}${Math.min(255, Math.round(40 + 200 * g)).toString(16).padStart(2, '0')}`, pos: [GS.x0 + GS.run * (k + 0.5), TOP + 0.01, GS.z], size: [GS.run - 0.03, 0.02, GS.w + 0.2], g: 12, ...sh(o) }; });
}
/** Open glass treads on two glass stringers: tread k at height (k + 1)·rise, its front at x0 + k·run. */
export function glassStair(id, o = {}) {
  const { x0, run, rise, z, w, steps } = GS; const top = rise * steps; const xEnd = x0 + run * steps;
  return [
    ...range(steps).map((k) => ({ id: `${id}-tread${k}`, kind: 'slab', material: 'glass', channel: 2, tint: '#d8eef6', pos: [x0 + run * (k + 0.5), TOP + rise * (k + 1) - 0.02, z], size: [run - 0.02, 0.04, w], g: 30, ...sh(o) })),
    ...[-1, 1].map((s) => ({ id: `${id}-stringer${s < 0 ? 'B' : 'F'}`, kind: 'extrude', material: 'glass', channel: 2, tint: '#c8e2ee', pos: [0, 0, z + s * (w / 2 + 0.015) - 0.01], outline: [[x0, TOP], [xEnd, TOP], [xEnd, TOP + top - 0.04], [xEnd - run, TOP + top - 0.04], [x0, TOP + rise - 0.04]], depth: 0.02, bevel: 0.002, g: 40, ...sh(o) })),
  ];
}
/** The curved glass ramp beside the stair: glass plates laid end to end along the points [x, height] (world), at depth z. */
export const glassRamp = (id, pts, z, o = {}) => range(pts.length - 1).map((k) => {
  const [x0, y0] = pts[k]; const [x1, y1] = pts[k + 1]; const len = Math.hypot(x1 - x0, y1 - y0);
  return { id: `${id}-plate${k}`, kind: 'slab', material: 'glass', channel: 2, tint: '#a8d8ea', pos: [(x0 + x1) / 2, (y0 + y1) / 2, z], size: [len + 0.01, 0.035, 0.34], rot: [0, 0, Math.atan2(y1 - y0, x1 - x0)], g: 10, float: 'a glass plate of the ramp, borne on brass posts', ...sh(o) };
});
/** Posts under the ramp at every k-th point. */
export const rampPosts = (id, pts, z, o = {}) => ({ id, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: pts.filter((_, i) => i > 0 && i % 3 === 0).map(([x, y]) => [[x, TOP, z], [x, y - 0.02, z]]), thick: 0.016, g: 20, ...sh(o) });

// ---- the slide rule (dive 2) --------------------------------------------------------------------------------------------------------
export const SR = Object.freeze({ cx: -3.6, y: TOP + 1.25, z: 0.3, L: 2.4, h: 0.12, u: 0.5 });
/** World x of a log value K on the rule (K = 0 at the stock's left index). */
export const srX = (K) => SR.cx - SR.L / 2 + 0.15 + SR.u * K;
/**
 * The slide rule standing on two brass feet: the stock (two brass strips), the wooden slide between them shifted by `shift`
 * (in log units), chalk ticks of ln on both (every whole and half unit), a glass cursor with a hairline at K = `cursor`.
 */
export function slideRule(id, shift, cursor, o = {}) {
  const { cx, y, z, L, h } = SR; const m = { channel: 1, ...sh(o) };
  const ticks = (y0, dir, off) => range(9).map((k) => { const x = srX(k / 2 + off); return [[x, y0, z + 0.035], [x, y0 + dir * (k % 2 ? 0.03 : 0.055), z + 0.035]]; }).filter(([[x]]) => x > cx - L / 2 + 0.05 && x < cx + L / 2 - 0.05);
  return [
    ...[-1, 1].map((s) => ({ id: `${id}-foot${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', a: [cx + s * (L / 2 - 0.2), TOP, z - 0.05], b: [cx + s * (L / 2 - 0.2), y - 1.5 * h - 0.01, z - 0.05], thick: 0.03, g: 12, ...m })),
    { id: `${id}-stockT`, kind: 'slab', material: 'brass', pos: [cx, y + h, z], size: [L, h, 0.06], g: 40, ...m },
    { id: `${id}-stockB`, kind: 'slab', material: 'brass', pos: [cx, y - h, z], size: [L, h, 0.06], g: 40, ...m },
    { id: `${id}-slide`, kind: 'slab', material: 'wood', channel: 1, tint: '#c49a6a', pos: [cx + SR.u * shift, y, z - 0.004], size: [L, h * 0.92, 0.05], g: 40, ...sh(o) },
    { id: `${id}-ticksA`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: ticks(y + h / 2 + 0.005, 1, 0), thick: 0.006, g: 20, float: 'chalk ticks ruled on the stock\'s face', ...sh(o) },
    { id: `${id}-ticksB`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: ticks(y + h / 2 - 0.012, -1, shift), thick: 0.006, g: 20, float: 'chalk ticks ruled on the slide\'s face', ...sh(o) },
    { id: `${id}-cursor`, kind: 'slab', material: 'glass', channel: 2, tint: '#e0f2f8', pos: [srX(cursor), y, z + 0.06], size: [0.16, 3.4 * h, 0.012], g: 24, float: 'the glass cursor riding on the stock', ...sh(o) },
    { id: `${id}-hair`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[[srX(cursor), y - 1.6 * h, z + 0.07], [srX(cursor), y + 1.6 * h, z + 0.07]]], thick: 0.004, g: 10, float: 'the hairline scribed on the cursor', ...sh(o) },
  ];
}
