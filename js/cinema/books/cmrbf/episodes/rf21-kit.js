/**
 * Station rf21 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf20's kits (read only: floor,
 * text, slates, the upright board and its plots, rf09's sand bowl and gauge tube, rf16's candle and flame, the props' lantern and
 * balance). New here, each built as the real thing is (sources in the films' credits):
 * - a meadow: a turf bed (leaf over earth) cut by one footpath, or two, running front to back; a path is a trench whose floor sinks
 *   as deep as the computed weight (a desire path: trampling kills the grass, the bare strip draws more walkers);
 * - a wax tablet on two wooden trestles: a boxwood frame holding columns of dark beeswax (one a weight), a brass stamp held over it
 *   in a press frame by two iron posts, its teeth reaching down to the target heights, and a candle beneath that burns only while
 *   the gate is open (a wax tablet is wood with a layer of beeswax; warmed wax gives way);
 * - an oil lantern on a stone step, three pillar candles on a bench whose flames stand as tall as the targets, and three brass moulds
 *   in front filling with wax to the learned weights; beams of light from the lantern to the moulds while it burns;
 * - a row of stone stacks (the samples) under two sliding level rods on posts (the running estimates);
 * - a beam balance (props) whose left pan carries the output and right pan the target, so its tilt is the error.
 * Every height, depth, fill, position and tilt is a computed value from the scene's own rule.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve as curve0, baseLine, PB, bP, hash } from './rf20-kit.js';
import { sandBowl, gauge } from './rf09-kit.js';
import { candle, flame } from './rf16-kit.js';
import { lantern, balance } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, baseLine, PB, bP, hash, sandBowl, gauge, candle, flame, lantern, balance };

/** rf12's board curve, a path of one point drawn as a dot's width (a run that has only begun). */
export const curve = (id, pts, o = {}) => { const paths = Array.isArray(pts[0][0]) ? pts : [pts]; return curve0(id, paths.map((q) => (q.length > 1 ? q : [q[0], [q[0][0] + 0.004, q[0][1]]])), o); };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const slab = (id, material, pos, size, o = {}) => ({ id, kind: 'slab', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, size, g: o.g ?? 40, ...(o.float ? { float: o.float } : {}), ...(o.rot ? { rot: o.rot } : {}), ...sh(o) });
const bar = (id, a, b, material, thick, o = {}) => ({ id, kind: 'bar', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), a, b, thick, g: o.g ?? 10, ...(o.float ? { float: o.float } : {}), ...sh(o) });

// ---- the meadow -----------------------------------------------------------------------------------------------------------------
export const MD = Object.freeze({ X0: -5.55, X1: -2.75, Z0: -0.55, Z1: 0.75, H: 0.4, PW: 0.36, MAXD: 0.3, R: 0.09 });
export const mdTop = TOP + MD.H;
/** A low bank of turf from x0 to x1 across the bed: leaf cut along an outline whose top edges are rounded (a soft edge). */
const ROUND = range(5).map((k) => (k * Math.PI) / 8);
const turf = (id, x0, x1, o = {}) => {
  const w = x1 - x0; const r = Math.min(MD.R, w / 2); const H = MD.H;
  const right = ROUND.map((a) => [w - r + r * Math.sin(a), H - r + r * Math.cos(a)]).reverse(); const left = ROUND.map((a) => [r - r * Math.sin(a), H - r + r * Math.cos(a)]);
  return { id, kind: 'extrude', material: 'leaf', channel: 1, tint: '#4f6f2b', pos: [x0, TOP, MD.Z0], outline: [[0, 0], [w, 0], ...right, ...left], depth: MD.Z1 - MD.Z0, bevel: 0.03, g: 110, ...sh(o) };
};
/** Blades of grass: fixed places across the bed (a seeded scatter), a height and a lean each. */
const BLADES = Object.freeze(range(400).map((j) => ({ u: hash(j, 11), v: hash(j, 13), h: 0.05 + 0.05 * hash(j, 17), dx: 0.025 * (hash(j, 19) - 0.5), dz: 0.025 * (hash(j, 23) - 0.5) })));
const bladeX = (b) => MD.X0 + 0.03 + b.u * (MD.X1 - MD.X0 - 0.06);
const bladeZ = (b) => MD.Z0 + 0.06 + b.v * (MD.Z1 - MD.Z0 - 0.12);
/** One body of blades standing on y over [x0, x1], each scaled by `grow` (0..1). */
function blades(id, x0, x1, y, grow, o = {}) {
  const paths = []; for (const b of BLADES) { const x = bladeX(b); if (x < x0 || x > x1) continue; const z = bladeZ(b); const g = Math.max(0.12, grow); paths.push([[x, y - 0.008, z], [x + b.dx * g, y + b.h * g, z + b.dz * g]]); }
  return paths.length ? [{ id, kind: 'tubes', material: 'leaf', channel: 2, tint: '#86ab4a', straight: true, paths, thick: 0.007, g: Math.max(70, Math.min(260, 2 * paths.length)), ...sh(o) }] : [];
}
/**
 * A turf bed with footpaths [{ x, depth }] (depth 0..1 of MD.MAXD), each a worn trench across the bed, front to back, with earth on
 * its floor. Grass blades stand on the banks and come back on a trench's floor as it fills (their height 1 − depth).
 */
export function meadow(id, paths, o = {}) {
  const ps = paths.slice().sort((a, b) => a.x - b.x); const out = []; let x = MD.X0; const zc = (MD.Z0 + MD.Z1) / 2; const zd = MD.Z1 - MD.Z0;
  const bank = (k, a, b) => { out.push(turf(`${id}-turf${k}`, a, b, o), ...blades(`${id}-grass${k}`, a + MD.R, b - MD.R, mdTop, 1, o)); };
  ps.forEach((p, k) => {
    const a = p.x - MD.PW / 2; if (a - x > 0.02) bank(k, x, a);
    const d = clamp01(p.depth) * MD.MAXD; const fl = MD.H - d;
    const ph = Math.max(0.02, fl - 0.1); out.push(slab(`${id}-path${k}`, 'earth', [p.x, TOP + fl - (ph + 0.1) / 2, zc], [MD.PW - 0.1, ph, zd - 0.1], { tint: '#6e5236', g: 50, ...o }));
    out.push(...blades(`${id}-regrow${k}`, p.x - MD.PW / 2 + 0.06, p.x + MD.PW / 2 - 0.06, TOP + fl, 1 - clamp01(p.depth) * 1.15, o));
    x = p.x + MD.PW / 2;
  });
  if (MD.X1 - x > 0.02) bank('E', x, MD.X1);
  return out;
}
/** Walkers' footprints: stone dots along a path's floor, as many as `n`, the newest at the front. */
export function steps(id, x, depth, n, o = {}) {
  const k = Math.max(0, Math.min(16, Math.round(n))); if (!k) return [];
  const y = TOP + MD.H - clamp01(depth) * MD.MAXD + 0.06; const zd = MD.Z1 - MD.Z0;
  return [{ id, kind: 'spheres', material: 'stone', channel: 2, tint: '#d8cfbf', points: range(k).map((i) => [x + (i % 2 ? 0.06 : -0.06), y, MD.Z1 - 0.12 - (i * (zd - 0.25)) / 16]), radius: 0.025, g: 70, float: 'footprints pressed into the path\'s floor', ...sh(o) }];
}

/**
 * The gate: a candle on the floor at (x, z). Lit, a tall flame and a pool of warm light round it; out, a cold wick and a thread of
 * smoke. Easy to tell apart at a glance: the flame is the film's idea.
 */
export function gateCandle(id, x, z, lit, o = {}) {
  const on = lit > 0.02; const base = candle(`${id}`, x, z, 0.01, { foot: TOP, ...o }).filter((p) => p.kind !== 'cloud'); const tip = [x, TOP + 0.4, z];
  if (on) return [...base, flame(`${id}-fl`, [tip], 3.0 * lit, { per: 34, ...o }),
    { id: `${id}-glow`, kind: 'cloud', material: 'light', body: false, g: 120, k: 0.8, points: (j) => { const a = 6.283 * hash(j, 41); const b = Math.acos(2 * hash(j, 43) - 1); const r = 0.12 + 0.16 * hash(j, 47); return [tip[0] + r * Math.sin(b) * Math.cos(a), tip[1] + 0.08 + r * Math.cos(b) * 0.8, tip[2] + r * Math.sin(b) * Math.sin(a)]; }, ...sh(o) }];
  return [...base, { id: `${id}-smoke`, kind: 'cloud', material: 'smoke', body: false, g: 18, k: 0.5, points: (j) => { const u = (j + 0.5) / 18; return [tip[0] + 0.015 * Math.sin(9 * u), tip[1] + 0.02 + 0.14 * u, tip[2]]; }, ...sh(o) }];
}

// ---- the wax tablet --------------------------------------------------------------------------------------------------------------
export const WT = Object.freeze({ H: 0.9, TRAY: TOP + 0.62, W: 1.3, D: 0.5 });
/**
 * A wax tablet at (x, z): columns of wax at heights vals (0..1 of WT.H), a stamp whose teeth reach target heights (or none), a candle
 * beneath burning while lit (0..1, its flame's size). Returns { pieces, top(i) the world top of column i }.
 */
export function tablet(id, x, z, vals, target, lit, o = {}) {
  const n = vals.length; const w = o.w ?? WT.W; const y0 = WT.TRAY; const cx = (i) => x - w / 2 + 0.16 + ((w - 0.32) * (i + 0.5)) / n; const cw = Math.min(0.2, ((w - 0.32) / n) * 0.62);
  const top = (i) => y0 + 0.06 + WT.H * clamp01(vals[i]);
  const pieces = [
    slab(`${id}-legL`, 'wood', [x - w / 2 + 0.1, TOP + (y0 - 0.055 - TOP) / 2, z], [0.08, y0 - 0.055 - TOP - 0.1, WT.D - 0.1], { tint: '#5a3c22', ...o }),
    slab(`${id}-legR`, 'wood', [x + w / 2 - 0.1, TOP + (y0 - 0.055 - TOP) / 2, z], [0.08, y0 - 0.055 - TOP - 0.1, WT.D - 0.1], { tint: '#5a3c22', ...o }),
    slab(`${id}-frame`, 'wood', [x, y0, z], [w - 0.1, 0.03, WT.D - 0.1], { tint: '#b58a52', g: 60, ...o }),
    ...range(n).map((i) => slab(`${id}-wax${i}`, 'wax', [cx(i), (y0 + 0.045 + top(i)) / 2, z], [cw, Math.max(0.004, top(i) - y0 - 0.045 - 0.1), 0.2], { ...o, tint: lit > 0.02 ? '#ffd56a' : (o.waxTint ?? '#9a7036'), channel: 2, g: 50 })),
    ...gateCandle(`${id}-cd`, x, z, lit, o),
  ];
  if (target) {
    const yTop = y0 + 0.06 + WT.H + 0.22;
    pieces.push(
      bar(`${id}-postL`, [x - w / 2 + 0.05, y0 + 0.06, z - 0.03], [x - w / 2 + 0.05, yTop + 0.1, z - 0.03], 'iron', 0.03, o),
      bar(`${id}-postR`, [x + w / 2 - 0.05, y0 + 0.06, z - 0.03], [x + w / 2 - 0.05, yTop + 0.1, z - 0.03], 'iron', 0.03, o),
      slab(`${id}-head`, 'brass', [x, yTop + 0.05, z - 0.03], [w - 0.02, 0.06, 0.06], o),
      ...range(n).map((i) => bar(`${id}-tooth${i}`, [cx(i), yTop + 0.02, z - 0.03], [cx(i), y0 + 0.06 + WT.H * clamp01(target[i]) + 0.035, z - 0.03], 'brass', 0.035, { float: 'a tooth of the stamp held in its press frame', ...o })),
      { id: `${id}-tips`, kind: 'spheres', material: 'gold', channel: 2, points: range(n).map((i) => [cx(i), y0 + 0.06 + WT.H * clamp01(target[i]) + 0.035, z - 0.03]), radius: 0.03, g: 12 * n, float: 'gilt tips on the stamp\'s teeth', ...sh(o) },
    );
  }
  return { pieces, top, cx };
}

// ---- the lantern, its candles and moulds -----------------------------------------------------------------------------------------
export const LN = Object.freeze({ LX: -5.25, X0: -4.35, DX: 0.55, ZC: -0.2, ZM: 0.45, BENCH: TOP + 0.3, MH: 0.5 });
export const lnX = (i) => LN.X0 + i * LN.DX;
/**
 * The lantern lit by f (0..1), three pillar candles on a bench with flames of sizes c·targets, and three brass moulds filled to
 * fills (0..1 of LN.MH). o.beams draws the light from the lantern to each mould while it burns.
 */
export function lanternRow(id, f, targets, fills, o = {}) {
  const L = lantern(`${id}-lamp`, { foot: [LN.LX, TOP + 0.12, LN.ZC], height: 0.9, level: 0.6, ...sh(o) });
  const out = [slab(`${id}-step`, 'stone', [LN.LX, TOP + 0.06, LN.ZC], [0.55, 0.02, 0.55], { tint: '#7d766c', ...o }), ...L.pieces];
  if (f > 0.02) out.push(flame(`${id}-lampfl`, [L.at.flame], 1.4 * f, { per: 9, ...o }));
  out.push(slab(`${id}-bench`, 'wood', [lnX(1), LN.BENCH - 0.03, LN.ZC], [3 * LN.DX + 0.1, 0.03, 0.4], { tint: '#6b4a2a', ...o }));
  [-1, 1].forEach((k) => out.push(slab(`${id}-benchleg${k < 0 ? 'L' : 'R'}`, 'wood', [lnX(1) + k * (1.5 * LN.DX - 0.05), TOP + (LN.BENCH - TOP - 0.08) / 2, LN.ZC], [0.06, LN.BENCH - TOP - 0.18, 0.3], { tint: '#5a3c22', ...o })));
  range(3).forEach((i) => {
    const h = 0.12 + 0.55 * targets[i]; const x = lnX(i);
    out.push({ id: `${id}-pillar${i}`, kind: 'lathe', material: 'wax', channel: 2, tint: '#efe6d0', pos: [x, LN.BENCH + 0.05, LN.ZC], profile: [[0, 0], [0.07, 0], [0.07, h], [0.04, h + 0.01], [0, h + 0.01]], g: 40, ...sh(o) });
    if ((o.c ?? 1) > 0.02) out.push(flame(`${id}-pfl${i}`, [[x, LN.BENCH + 0.08 + h, LN.ZC]], 1.2 * (o.c ?? 1), { per: 7, ...o }));
    const fill = clamp01(fills[i]) * LN.MH;
    out.push({ id: `${id}-mould${i}`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, TOP, LN.ZM], profile: [[0, 0], [0.15, 0], [0.16, 0.03], [0.16, LN.MH + 0.04], [0.14, LN.MH + 0.04], [0.14, 0.03], [0, 0.03]], g: 60, ...sh(o) });
    if (fill > 0.004) out.push({ id: `${id}-fill${i}`, kind: 'lathe', material: 'wax', channel: 2, tint: '#d9b25c', pos: [x, TOP + 0.035, LN.ZM], profile: [[0, 0], [0.13, 0], [0.13, fill], [0, fill]], g: 40, ...sh(o) });
    if (o.beams && f > 0.02) { const a0 = L.at.flame; const a1 = [x, TOP + 0.08 + LN.MH, LN.ZM]; out.push({ id: `${id}-beam${i}`, kind: 'cloud', material: 'light', body: false, g: 60, k: 0.5 + 0.5 * Math.min(1, f), points: (j) => { const u = (j + 0.5) / 60; return a0.map((v, d) => v + (a1[d] - v) * u); }, ...sh(o) }); }
  });
  return out;
}

// ---- stone stacks and level rods ---------------------------------------------------------------------------------------------------
export const TL = Object.freeze({ X0: -5.3, DX: 0.36, Z: 0.2, R: 0.06, PLANK: TOP + 0.08 });
export const tlX = (i) => TL.X0 + i * TL.DX;
export const tlY = (v) => TL.PLANK + 0.04 + 2 * TL.R * v;
/** Stacks of v stones for each sample shown (n of them), and level rods at the estimates [{ v, material }]. */
export function stacks(id, samples, n, rods, o = {}) {
  const k = Math.max(0, Math.min(samples.length, n)); const pts = []; for (let i = 0; i < k; i += 1) for (let s = 0; s < samples[i]; s += 1) pts.push([tlX(i), TL.PLANK + 0.04 + TL.R + 2 * TL.R * s, TL.Z]);
  const x0 = tlX(0) - 0.28; const x1 = tlX(samples.length - 1) + 0.28;
  const out = [slab(`${id}-plank`, 'wood', [(x0 + x1) / 2, TL.PLANK - 0.02, TL.Z], [x1 - x0, 0.04, 0.4], { tint: '#6b4a2a', ...o })];
  if (pts.length) out.push({ id: `${id}-stones`, kind: 'spheres', material: 'stone', channel: 2, tint: '#a59c8c', points: pts, radius: TL.R * 0.95, g: 6 * pts.length + 10, ...sh(o) });
  [-1, 1].forEach((s) => out.push(bar(`${id}-post${s < 0 ? 'L' : 'R'}`, [s < 0 ? x0 + 0.04 : x1 - 0.04, TL.PLANK, TL.Z + 0.26], [s < 0 ? x0 + 0.04 : x1 - 0.04, tlY(7.2), TL.Z + 0.26], 'wood', 0.035, { tint: '#5a3c22', ...o })));
  rods.forEach((r, j) => out.push(bar(`${id}-rod${j}`, [x0 + 0.04, tlY(r.v), TL.Z + 0.26 + 0.05 * j], [x1 - 0.04, tlY(r.v), TL.Z + 0.26 + 0.05 * j], r.material ?? 'brass', 0.025, { tint: r.tint, float: 'a level rod sliding on its two posts', ...o })));
  return out;
}

// ---- the bowl ------------------------------------------------------------------------------------------------------------------------
export const BW = Object.freeze({ X: -4.1, Z: 0.15, R: 1.05, D: 0.5 });
/** The sand bowl with a marble at distance r (0..1 of the rim) from the bottom along angle a, and a candle beside it, lit 0..1. */
export function bowl(id, r, a, lit, o = {}) {
  const b = sandBowl(`${id}-bw`, BW.X, BW.Z, BW.R, BW.D, { g: 260, ...sh(o) }); const rr = clamp01(r) * BW.R * 0.86;
  const p = b.surf(rr * Math.cos(a), rr * Math.sin(a), 0.15);
  const out = [...b.pieces, { id: `${id}-marble`, kind: 'spheres', material: 'glass', channel: 2, tint: '#f4fbff', points: [p], radius: 0.15, g: 90, k: 1.4, float: 'resting on the sand', ...sh(o) },
    { id: `${id}-low`, kind: 'spheres', material: 'stone', channel: 1, tint: '#4a4440', points: [b.surf(0, 0, 0.03)], radius: 0.03, g: 10, float: 'a small stone set in the sand at the lowest point', ...sh(o) },
    ...gateCandle(`${id}-cd`, BW.X + BW.R + 0.35, BW.Z + 0.3, lit, o)];
  return out;
}

// ---- the balance -----------------------------------------------------------------------------------------------------------------
export const BL = Object.freeze({ X: -4.0, Y: TOP + 1.25, Z: 0.15, ARM: 0.95 });
/** A balance tilted by err (target − output; positive lowers the right pan), weights as brass cylinders of the given heights. */
export function errBalance(id, out, target, o = {}) {
  const tilt = Math.max(-0.3, Math.min(0.3, 0.35 * (target - out)));
  const B = balance(`${id}-bal`, { pivot: [BL.X, BL.Y, BL.Z], arm: BL.ARM, tilt: -tilt, floorY: TOP, ...sh(o) });
  const wt = (k, at, v, mat) => (v > 0.01 ? [{ id: `${id}-wt${k}`, kind: 'lathe', material: mat, channel: 2, pos: [at[0], at[1] + 0.02, at[2]], profile: [[0, 0], [0.09, 0], [0.09, 0.18 * v], [0.07, 0.18 * v + 0.015], [0, 0.18 * v + 0.015]], g: 30, ...sh(o) }] : []);
  return [...B.pieces, ...wt('L', B.at.left, out, 'brass'), ...wt('R', B.at.right, target, 'gold')];
}
void ease; void lerp; void board; void BZ; void FL; void PL; void pP; void bars; void hash; void txt; void lab; void win; void set; void floor; void gauge; void plotBoard; void curve; void baseLine; void PB; void bP;
