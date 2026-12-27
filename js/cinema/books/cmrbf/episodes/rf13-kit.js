/**
 * Station rf13 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf12's kits (read only:
 * floor, slates, text, the upright board and its plots, rf06's open mercury columns, rf07's columns about a rest ring, rf04's
 * theatre, props.balance, rf08's hearth, rf02's struck mark). New here, each built as the real thing is (sources in the films'
 * credits):
 * - open mercury columns on one brass tray, standing on two stone plinths when values below the tray must hang under it;
 * - a feed pipe on two wooden posts above the columns, and for each column a spout or a valve: a glass valve body (a hollow
 *   turned wall, so the plug inside shows) hung from the pipe, a brass plug inside lifted by an iron rod from a wooden float on
 *   the column's mercury, and a brass nozzle out of the body's side pouring mercury drops into the column. The plug's shape
 *   is the valve's characteristic, as a control valve's trim is: a flat disc opens quickly (slower than linear), a tall cone
 *   opens in proportion (linear), a slender contoured plug opens faster than linear (f = w², which only resembles a real equal-percentage plug, whose flow is exponential in travel), and the same
 *   contoured plug with a stop collar levels off at full flow (a sigmoid);
 * - a chalk drain line drawn round the glass of a column (props.jar-style ring of chalk) at the quenching threshold;
 * - market stalls: four wooden posts, a counter, a cloth awning, sacks of grain on the counter heaped as high as the stall's
 *   computed supply, a shutter let down when the stall closes; a chalk price board on two posts.
 * Every level, lift and heap is a computed value from ./rf13-values.js.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf12-kit.js';
import { mercuryColumn, jarLevelY } from './rf06-kit.js';
import { restColumn, restY, JR } from './rf07-kit.js';
import { theatre, figure, TH, SEATS } from './rf04-kit.js';
import { struck } from './rf02-kit.js';
import { hearth } from './rf08-kit.js';
import { balance } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash,
  mercuryColumn, restColumn, restY, JR, theatre, figure, TH, SEATS, struck, hearth, balance };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- columns on a tray ---------------------------------------------------------------------------------------------------------
export const CT = Object.freeze({ H: 1.5, r: 0.14, z: 0.15 });
/** The x of column i of n, spaced dx, centred on cx. */
export const colX = (i, n, cx = -3.65, dx = 0.6) => cx + (i - (n - 1) / 2) * dx;
/** The world height of level v (0..1 of B) in a column whose tray top is y. */
export const lvY = (y, v) => jarLevelY(y + 0.04, CT.H, v);
/**
 * Mercury columns on one brass tray at height y (TOP when on the floor): levels in 0..1 of B; o.lift raises the tray onto two
 * stone plinths of that height.
 */
export function hgTray(id, xs, levels, o = {}) {
  const lift = o.lift ?? 0; const y = TOP + lift; const x0 = Math.min(...xs); const x1 = Math.max(...xs); const cx = (x0 + x1) / 2; const W = x1 - x0 + 0.62 + (lift > 0 ? 0.5 : 0);
  return [
    ...(lift > 0 ? [-1, 1].map((k) => ({ id: `${id}-plinth${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#7a7266', pos: [cx + k * (W / 2 - 0.12), TOP + lift / 2, CT.z], size: [0.2, lift, 0.5], g: 30, ...sh(o) })) : []),
    { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [cx, y + 0.02, CT.z], size: [W, 0.04, 0.6], g: 60, ...sh(o) },
    ...levels.flatMap((v, i) => mercuryColumn(`${id}-j${i}`, [xs[i], y + 0.04, CT.z], v, { r: CT.r, ...sh(o) })),
  ];
}
/** A value below zero hung under the tray as a rust-tinted glass column (scale world units per unit), struck through. */
export function underColumn(id, x, v, scale, lift, o = {}) {
  const top = TOP + lift; const len = Math.min(lift - 0.04, Math.abs(v) * scale); if (len < 0.01) return [];
  return [
    { id: `${id}-glass`, kind: 'lathe', material: 'glass', channel: 3, tint: '#c86a4a', pos: [x, top - len, CT.z], profile: [[0, 0], [0.1, 0], [0.1, len], [0.085, len], [0.085, 0.012], [0, 0.012]], g: 30, float: 'hung under the tray, an impossible column', ...sh(o) },
    ...struck(`${id}-x`, [x, top - len / 2, CT.z + 0.16], Math.min(0.14, len / 2), sh(o)),
  ];
}
/** A chalk ring drawn round a column's glass at level v (0..1 of B): the drain line. */
export function drainLine(id, x, y, v, o = {}) {
  const ly = lvY(y, v); const r = CT.r * 1.05;
  return { id, float: 'a chalk line drawn round the column', kind: 'tubes', material: 'chalk', channel: 1, tint: o.tint, paths: [range(25).map((k) => [x + r * Math.cos((k / 24) * 2 * Math.PI), ly, CT.z + r * Math.sin((k / 24) * 2 * Math.PI)])], thick: o.thick ?? 0.012, g: 30, ...sh(o) };
}

// ---- the feed pipe, spouts and valves ---------------------------------------------------------------------------------------------
export const PIPE_Y = TOP + 2.2; const PY = PIPE_Y;
/** The feed pipe across the columns on two wooden posts standing behind the tray. */
export function feedPipe(id, xs, o = {}) {
  const ex = (o.lift ?? 0) > 0 ? 0.72 : 0.42; const x0 = Math.min(...xs) - ex; const x1 = Math.max(...xs) + ex; const z = CT.z - 0.32; const PIPE_Y = PY + (o.lift ?? 0);
  return [
    ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x, TOP, z], b: [x, PIPE_Y + 0.05, z], thick: 0.06, g: 16, ...sh(o) })),
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [x0, PIPE_Y, z], b: [x1, PIPE_Y, z], thick: 0.045, g: 24, ...sh(o) },
  ];
}
/** A plain spout from the pipe over column x, pouring `flow` (0..1) as falling mercury drops onto the level at height top. */
export function spout(id, x, flow, top, l, o = {}) {
  const z = CT.z - 0.32; const PIPE_Y = PY + (o.lift ?? 0); const mouth = PIPE_Y - 0.28; const n = Math.round(14 * clamp01(flow));
  return [
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, PIPE_Y, z + 0.05], b: [x, PIPE_Y, CT.z], thick: 0.03, g: 8, ...sh(o) },
    { id: `${id}-neck`, kind: 'bar', material: 'brass', channel: 1, a: [x, PIPE_Y + 0.015, CT.z], b: [x, mouth, CT.z], thick: 0.03, g: 8, ...sh(o) },
    ...(n > 0 ? [drops(`${id}-drops`, x, mouth - 0.03, top, n, l, o)] : []),
  ];
}
/** Mercury drops falling from y0 to y1 at x (n visible of 14; the rest wait inside the spout). */
export function drops(id, x, y0, y1, n, l, o = {}) {
  return { id, kind: 'cloud', material: 'mercury', body: false, g: 14, k: 0.6, points: (j) => { if (j >= n) return [x, y0 + 0.02, CT.z]; const u = (hash(j, 31) + l * 1.4) % 1; return [x + (hash(j, 33) - 0.5) * 0.02, y0 - u * Math.max(0.02, y0 - y1), CT.z]; }, ...sh(o) };
}
/** The plug profiles (turned, radius against height from the seat) of the four valves: their shapes are their characteristics. */
export const PLUGS = Object.freeze({
  quick: [[0, 0], [0.062, 0], [0.062, 0.02], [0.012, 0.03], [0.012, 0.13], [0, 0.13]], // a flat disc: opens fully at once
  linear: [[0, 0], [0.008, 0], [0.062, 0.1], [0.012, 0.11], [0.012, 0.13], [0, 0.13]], // a tall cone: opens in proportion
  equal: [[0, 0], [0.012, 0], [0.022, 0.05], [0.04, 0.08], [0.062, 0.1], [0.012, 0.11], [0.012, 0.13], [0, 0.13]], // a slender contoured plug
  sigmoid: [[0, 0], [0.012, 0], [0.022, 0.05], [0.04, 0.08], [0.062, 0.1], [0.012, 0.105], [0.035, 0.105], [0.035, 0.12], [0.012, 0.12], [0.012, 0.13], [0, 0.13]], // contoured, with a stop collar
});
export const BODY_Y = PIPE_Y - 0.5; // the valve body's base
/**
 * A valve over column x: the glass body hung from the pipe, the plug inside lifted by `lift` (0..1) on an iron rod from a
 * wooden float on the mercury at height top, and a brass nozzle pouring `flow` (0..1) as drops into the column.
 */
export function valve(id, x, kind, lift, flow, top, l, o = {}) {
  const z = CT.z; const zp = CT.z - 0.32; const by = BODY_Y; const bh = 0.3; const R = 0.085;
  const py = by + 0.03 + 0.1 * clamp01(lift); const nx = x + 0.12; const ny = by + 0.06; const n = Math.round(14 * clamp01(flow));
  return [
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, PIPE_Y, zp + 0.05], b: [x, PIPE_Y, z], thick: 0.03, g: 8, ...sh(o) },
    { id: `${id}-neck`, kind: 'bar', material: 'brass', channel: 1, a: [x, PIPE_Y + 0.015, z], b: [x, by + bh, z], thick: 0.03, g: 8, ...sh(o) },
    { id: `${id}-body`, kind: 'lathe', material: 'glass', channel: 1, tint: '#d8eef6', pos: [x, by, z], profile: [[0.02, 0], [R, 0.01], [R, bh], [0.03, bh + 0.02], [0.024, bh + 0.01], [R - 0.012, bh - 0.01], [R - 0.012, 0.022], [0.02, 0.012]], g: 50, ...sh(o) },
    { id: `${id}-seat`, kind: 'ring', material: 'brass', channel: 1, pos: [x, by + 0.03, z], rot: [Math.PI / 2, 0, 0], radius: 0.06, thick: 0.01, g: 10, ...sh(o) },
    { id: `${id}-plug`, kind: 'lathe', material: 'brass', channel: 2, pos: [x, py, z], profile: PLUGS[kind], g: 30, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'iron', channel: 1, a: [x, top + 0.03, z], b: [x, py + 0.005, z], thick: 0.008, g: 10, ...sh(o) },
    { id: `${id}-float`, kind: 'lathe', material: 'wood', channel: 1, tint: '#7a5a3a', pos: [x, top, z], profile: [[0, 0], [0.07, 0.005], [0.075, 0.02], [0.05, 0.035], [0, 0.04]], g: 12, ...sh(o) },
    { id: `${id}-nozzle`, kind: 'bar', material: 'brass', channel: 1, a: [x + R - 0.01, ny, z], b: [nx, ny - 0.04, z], thick: 0.022, g: 8, ...sh(o) },
    ...(n > 0 ? [drops(`${id}-drops`, nx, ny - 0.07, top, n, l, o)] : []),
  ];
}

// ---- the market ------------------------------------------------------------------------------------------------------------------
/** A market stall at x (depth z): posts, counter, awning, sacks heaped as high as supply (world), a shutter when closed (0..1). */
export function stall(id, x, z, heap, closed, o = {}) {
  const w = 0.82; const d = 0.5; const ch = 0.62; const ph = 1.35; const tint = o.tint ?? '#8a3a2a';
  const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x + a * (w / 2 - 0.03), TOP, z + b * (d / 2 - 0.03)], b: [x + a * (w / 2 - 0.03), TOP + ph + (b < 0 ? 0.12 : 0), z + b * (d / 2 - 0.03)], thick: 0.045, g: 12, ...sh(o) }));
  const hh = Math.max(0, heap); const sack = (k, dx) => ({ id: `${id}-sack${k}`, kind: 'lathe', material: 'wood', channel: 1, tint: '#b89a6a', pos: [x + dx, TOP + ch, z], profile: [[0, 0], [0.11, 0], [0.13, 0.08], [0.12, 0.16], [0.09, 0.2], [0.07, 0.2], [0.07, 0.19], [0.1, 0.16], [0.11, 0.08], [0.095, 0.012], [0, 0.012]], g: 24, ...sh(o) });
  return [
    ...posts,
    { id: `${id}-counter`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a5038', pos: [x, TOP + ch - 0.03, z], size: [w, 0.06, d], g: 40, ...sh(o) },
    { id: `${id}-front`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3828', pos: [x, TOP + (ch - 0.06) / 2, z + d / 2 - 0.04], size: [w - 0.1, ch - 0.06, 0.03], g: 30, ...sh(o) },
    { id: `${id}-awning`, kind: 'slab', material: 'wood', channel: 1, tint, pos: [x, TOP + ph + 0.075, z], size: [w + 0.12, 0.03, d + 0.16], rot: [-0.24, 0, 0], g: 50, ...sh(o) },
    ...(hh > 0.01 ? [sack(0, -0.2), sack(1, 0.2),
      { id: `${id}-grain`, kind: 'cloud', material: 'sand', body: false, g: 260, k: 0.9, points: (j) => { const a = hash(j, 71) * Math.PI * 2; const rr = 0.2 * Math.sqrt(hash(j, 73)); const hgt = hh * (1 - (rr / 0.2) ** 2) * hash(j, 75); return [x + rr * Math.cos(a), TOP + ch + 0.005 + hgt, z + rr * Math.sin(a) * 0.7]; }, ...sh(o) }] : []),
    ...(closed > 0.02 ? [{ id: `${id}-shutter`, kind: 'slab', material: 'wood', channel: 1, tint: '#3a2c20', pos: [x, TOP + ph - (ph - ch) * closed / 2, z + d / 2 - 0.02], size: [w - 0.1, (ph - ch) * closed, 0.025], g: 30, ...sh(o) }] : []),
  ];
}
/** A chalk price board on two wooden posts at x (depth z), the price written on it in chalk. */
export function priceBoard(id, x, z, text, o = {}) {
  const y = TOP + 2.05; const w = 1.0; const h = 0.42;
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x + k * (w / 2 - 0.05), TOP, z - 0.05], b: [x + k * (w / 2 - 0.05), y + h / 2, z - 0.05], thick: 0.05, g: 14, ...sh(o) })),
    { id: `${id}-slate`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b302c', pos: [x, y, z], size: [w, h, 0.04], g: 40, ...sh(o) },
    txt(`${id}-price`, text, [x, y - 0.08, z + 0.14], { h: 0.17, ink: 'gold', ...sh(o) }),
  ];
}
