/**
 * Pieces station c14's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): the cast-iron
 * loom of six bars with its brass shuttle path folding back at the fourth bar, a glass pane for frost and breath, a brass trough
 * split into channels (station c04's cisterns), candles on wax pedestals over an iron hot plate, a staircase of stone basins and
 * a row of stepping stones. Pure: every position is a closed form of its arguments.
 */
import { cistern, floor, FLOOR_Y } from './c04-parts.js';
import { slate, txt, curve as tube } from './c03-kit.js';
import { bridge } from './c11-kit.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';

export { slate, txt, tube, win, lab, set, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, cistern, bridge };

export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });

/** The loom's six bars from the top (layer 1) down (layer 6): their heights relative to the frame's top. */
export const BAR_DY = Object.freeze([0, 0.55, 1.1, 1.65, 2.2, 2.75]);
export const BAR_NAMES = Object.freeze(['1', '2', '3', '4', '5', '6']);

/**
 * The shuttle path of one frame (top at y0, centre x0): in at the top, down the right side to the sixth bar, and folding back
 * up to the fourth: 2/3 -> 6 -> 4, the folded feedback.
 */
export function shuttlePath(x0, y0, w, z = 0.12) {
  const xr = x0 + w / 2 + 0.22; const y = (k) => y0 - BAR_DY[k];
  return [[xr, y(0) + 0.3, z], [xr, y(1), z], [xr, y(5), z], [xr - 0.32, y(5) - 0.15, z], [xr - 0.45, y(4), z], [xr - 0.32, y(3), z], [x0 + w / 2 - 0.1, y(3), z]];
}

/** A point at fraction u of a polyline (by vertex count, smooth enough for a bead). */
export function along(pts, u) {
  const s = clamp01(u) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(s)); const f = s - i;
  return pts[i].map((v, d) => v + (pts[i + 1][d] - v) * f);
}

/**
 * One iron loom frame of six bars, top at y0, width w, with warp threads of `thread` (a material: thread, gold or wax) tinted
 * `tint`, a brass shuttle path and the shuttle bead at fraction `u` of it; the bars carry their layer numbers when `names`.
 */
export function loom(p, { x0 = 0, y0 = 1.6, w = 2.2, z = 0, thread = 'thread', tint, u = null, names = true, warp = 1, from, to, alpha, path = true } = {}) {
  const s = sh(from, to, alpha); const H = BAR_DY[5] + 0.5; const out = [];
  out.push({ id: `${p}-ul`, kind: 'bar', material: 'iron', channel: 1, a: [x0 - w / 2, y0 + 0.35, z], b: [x0 - w / 2, y0 - H, z], thick: 0.07, g: 50, ...s });
  out.push({ id: `${p}-ur`, kind: 'bar', material: 'iron', channel: 1, a: [x0 + w / 2, y0 + 0.35, z], b: [x0 + w / 2, y0 - H, z], thick: 0.07, g: 50, ...s });
  BAR_DY.forEach((dy, k) => {
    out.push({ id: `${p}-b${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x0 - w / 2, y0 - dy, z], b: [x0 + w / 2, y0 - dy, z], thick: 0.045, g: 30, ...s });
    if (names) out.push({ id: `${p}-n${k}`, ...txt(BAR_NAMES[k], [x0 - w / 2 - 0.28, y0 - dy - 0.09, z + 0.14], { h: 0.24, ink: 'gold', ...sh(from, to, alpha) }) });
  });
  if (warp > 0) {
    const xs = Array.from({ length: 7 }, (_, i) => x0 - w / 2 + 0.25 + (i * (w - 0.5)) / 6);
    out.push({ id: `${p}-warp`, kind: 'tubes', material: thread, channel: 2, ...(tint ? { tint } : {}), paths: xs.map((x) => [[x, y0, z + 0.03], [x, y0 - BAR_DY[5], z + 0.03]]), thick: 0.016, g: 120, straight: true, ...sh(from, to, (alpha ?? 1) * warp) });
  }
  if (path) {
    const P = shuttlePath(x0, y0, w);
    out.push({ id: `${p}-path`, kind: 'tubes', material: 'brass', channel: 1, paths: [P], thick: 0.035, g: 70, ...s });
    if (u !== null) out.push({ id: `${p}-shut`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.11, points: [along(P, u)], g: 30, ...s });
  }
  return out;
}

/** The brass trough: n channels between x0 and x1 standing on the floor, water levels lv[i] (0..1 of the channel), spout at G. */
export function trough(p, n, levels, { x0 = -4.4, x1 = -0.6, G = 0.3, h = 2.0, spout = true, from, to, alpha } = {}) {
  const w = (x1 - x0) / n; const out = [];
  for (let i = 0; i < n; i += 1) out.push(...cistern(`${p}-c${i}`, [x0 + w * (i + 0.5), FLOOR_Y + 0.02, 0], levels[i], { w: w - 0.04, h, d: 0.9, from, to, alpha }));
  const ys = FLOOR_Y + 0.02 + 0.12 + G * (h - 0.24);
  if (spout) out.push({ id: `${p}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - 0.2, ys, 0.52], b: [x1 + 0.2, ys, 0.52], thick: 0.035, g: 40, ...sh(from, to, alpha) });
  return out;
}
/** Height of a channel's water surface for a level (matches c04's cistern). */
export const levelY = (lv, h = 2.0) => FLOOR_Y + 0.02 + 0.12 + clamp01(lv) * (h - 0.24);

/** A candle on a wax pedestal: pedestal height `ped` (its support), candle, flame of size `fl` (0 out), brass chimney behind. */
export function candle(p, x, { ped = 0.8, fl = 1, z = 0, chimney = true, ash = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const y0 = -0.95; const top = y0 + ped;
  const out = [
    { id: `${p}-ped`, kind: 'slab', material: 'wax', channel: 1, tint: '#d9c08a', pos: [x, y0 + ped / 2, z], size: [0.7, ped, 0.7], g: 70, ...s },
    { id: `${p}-c`, kind: 'bar', material: 'wax', channel: 1, a: [x, top, z], b: [x, top + 0.7, z], thick: 0.11, g: 40, ...s },
  ];
  if (fl > 0.02) out.push({ id: `${p}-f`, ...flame([x, top + 0.78, z], { g: Math.round(80 + 260 * fl), h: 0.2 + 0.55 * fl, w: 0.06 + 0.1 * fl, from, to }) });
  if (ash > 0.02) out.push({ id: `${p}-a`, ...cloud('ash', [x, top + 0.9, z], [0.2, 0.25 * ash, 0.2], { g: 60, from, to }) });
  if (chimney) out.push({ id: `${p}-ch`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[x + 0.55, top + 1.1, z - 0.5], [x + 0.55, -1.0, z - 0.5]]], thick: 0.045, g: 50, straight: true, ...s });
  return out;
}

/** A stone basin of the aqueduct staircase: a cistern on a stone step, its spill gate (iron) raised by `gate` (0..1). */
export function basin(p, c, level, { gate = 0, from, to, alpha } = {}) {
  const [x, y, z] = c; const s = sh(from, to, alpha);
  return [
    { id: `${p}-step`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [x, y - 0.25, z], size: [1.7, 0.5, 1.2], g: 70, k: 0.45, ...s },
    ...cistern(`${p}-cs`, [x, y, z], level, { w: 1.2, h: 1.0, d: 0.9, from, to, alpha }),
    { id: `${p}-gate`, kind: 'slab', material: 'iron', channel: 1, pos: [x + 0.66, y + 0.55 + 0.5 * clamp01(gate), z], size: [0.08, 0.6, 0.8], g: 40, ...s },
  ];
}

/** A flat stepping stone at c (radius r), with a chalk seam of mortar under it of depth `mortar` (0..1). */
export function stone(p, c, { r = 0.36, mortar = 0, sink = 0, tint = '#8f867b', from, to, alpha } = {}) {
  const [x, y, z] = c; const s = sh(from, to, alpha);
  return [
    { id: `${p}-s`, kind: 'disc', material: 'stone', channel: 1, tint, pos: [x, y - 0.25 * sink, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.14, g: 60, ...s },
    { id: `${p}-m`, kind: 'disc', material: 'stone', channel: 2, tint: '#ece6da', pos: [x, y - 0.07 - 0.25 * sink, z], rot: [Math.PI / 2, 0, 0], radius: r + 0.06 + 0.3 * clamp01(mortar), thick: 0.04, g: 60, ...sh(from, to, (alpha ?? 1) * clamp01(mortar / 0.1)) },
  ];
}

// ---- standing pieces (the repair: every object stands on the floor or on something that does; added, nothing above changed) --
import { easel } from './c09-kit.js';
import { ownSet, rod, phonedAt, FT } from './c12-kit.js';
import { slate as slate3 } from './c03-kit.js';
export { easel, ownSet, rod, phonedAt, FT };
/**
 * A c03 slate (same size and line places as `slate`) that stands on a wooden easel on the floor and enters with its first line:
 * the slab is `${id}-slate`, line i `${id}-slate-l${i}`. stand: false leaves the easel out (one easel shared by slates in turn).
 */
export function slateOn(id, pos, lines, o = {}) {
  const froms = (o.froms ?? []).filter((x) => x !== undefined); const first = Math.min(o.from ?? Infinity, ...froms);
  const f0 = Number.isFinite(first) ? first : undefined;
  const [slab, ...rest] = slate3(pos, lines, { ...o, ...(f0 !== undefined ? { from: f0, froms: lines.map((_, i) => o.froms?.[i] ?? o.from ?? f0) } : {}) });
  const parts = [{ ...slab, id: `${id}-slate` }, ...rest.map((p, i) => ({ ...p, id: `${id}-slate-l${i}` }))];
  if (o.stand === false) return parts;
  const [w, h, d] = slab.size;
  return [...parts, ...easel(`${id}-ez`, { x: [pos[0] - w / 2, pos[0] + w / 2], y: [pos[1] - h / 2, pos[1] + h / 2], z: pos[2], d, floorY: o.floorY ?? FT, ...sh(f0, o.to) })];
}

/** The trough with a hand's breadth between its channels' walls, so neighbouring cisterns stand apart, and the spout clear of the
 *  water lines in front (same levels, heights and spout height as `trough`). */
export function troughApart(p, n, levels, { x0 = -4.4, x1 = -0.6, G = 0.3, h = 2.0, spout = true, from, to, alpha } = {}) {
  const w = (x1 - x0) / n; const out = [];
  for (let i = 0; i < n; i += 1) out.push(...cistern(`${p}-c${i}`, [x0 + w * (i + 0.5), FLOOR_Y + 0.02, 0], levels[i], { w: w - 0.16, h, d: 0.9, from, to, alpha }));
  const ys = FLOOR_Y + 0.02 + 0.12 + G * (h - 0.24);
  if (spout) out.push({ id: `${p}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - 0.2, ys, 0.58], b: [x1 + 0.2, ys, 0.58], thick: 0.035, g: 40, ...sh(from, to, alpha) });
  return out;
}
/** A basin of the aqueduct on a stone pier from the floor (its step reaches down to the floor), the gate clear of the wall. */
export function basinOn(p, c, level, { gate = 0, from, to, alpha } = {}) {
  const [x, y, z] = c; const s = sh(from, to, alpha);
  return [
    { id: `${p}-pier`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [x, (y + FT) / 2, z], size: [1.7, y - FT, 1.2], g: 90, k: 0.45, ...s },
    ...cistern(`${p}-cs`, [x, y, z], level, { w: 1.2, h: 1.0, d: 0.9, from, to, alpha }),
    { id: `${p}-gate`, kind: 'slab', material: 'iron', channel: 1, pos: [x + 0.7, y + 0.55 + 0.5 * clamp01(gate), z], size: [0.08, 0.6, 0.8], g: 40, ...s },
  ];
}
