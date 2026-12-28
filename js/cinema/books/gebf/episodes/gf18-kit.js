/**
 * Station gf18 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf17's kit (and through it gf16's, gf15's and gf09's boards,
 * kerbs and the slate), gf13's water wheel and gf08's brass key, read-only.
 *   the knotted cord (a quipu): a primary cord tied between two wooden posts, one pendant cord hanging from it per prime, a
 *     cluster of knots near the foot of each, as many as the symbol's code (quipus hang pendant cords from a primary cord
 *     and record counts by clusters of knots; ours count code numbers, not decimal digits). An empty pendant is dyed red.
 *   the stamp mill: gf13's undershot water wheel turns an iron camshaft carried by a timber frame; on the shaft a cam under
 *     each stamp lifts a wooden stem with an iron head and lets it drop onto a stone die (a water-driven stamp mill: wheel,
 *     camshaft, cams, stamps in a frame, falling on the bed). The code a stamp tests stands on a plaque in front of its die.
 *   the lock: a brass lock plate on a stone wall with a dark keyhole and a brass key in it (a lever lock opens only when the
 *     key's bit lifts every lever to its gate); beside it an iron key ring on a hook, brass keys hanging from it.
 *   gear wheels (dive 1): brass spur gears with 3, 5, 7 ... teeth, each on its own iron axle out of a stone back plate,
 *     a gold mark on one tooth and an iron pointer above; all are turned by one iron drive shaft below.
 *   maps (dive 2): parchment sheets on a sloping wooden table, a valley's contours and a route in two inks (red, blue), a
 *     sheet of tracing paper laid between; a wooden slide rule (stock and slider) beside.
 * Words stand beside the things on plaques, kerbs, boards or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, textBoard, inkLine, inkLines, cross, seal, RED, GOLD_LAMP, DIM_LAMP, lamps } from './gf17-kit.js';
import { wheel, axleY, race } from './gf13-kit.js';
import { key } from './gf08-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, textBoard, inkLine, inkLines, cross, seal, RED, GOLD_LAMP, DIM_LAMP, lamps, wheel, axleY, race, key };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
export const HEMP = '#c8a464'; export const CORD_TINT = '#d8c08a'; export const KNOT = '#f0e0b0'; export const EMPTY = '#c0442c';

// ---- the knotted cord ------------------------------------------------------------------------------------------------------
/** The quipu's frame: x of its first pendant, pendant spacing, the primary cord's height, pendant length, knot pitch, depth. */
export const QP = Object.freeze({ x0: -3.9, dx: 0.72, top: GROUND + 2.8, len: 2.1, pitch: 0.15, z: -0.2 });
export const pendX = (i, Q = QP) => Q.x0 + i * Q.dx;
/** Posts and the primary cord, wide enough for n pendants. */
export function cordFrame(id, n, o = {}) {
  const s = sh(o); const Q = o.Q ?? QP; const a = Q.x0 - 0.45; const b = pendX(n - 1, Q) + 0.45;
  return [
    ...[a, b].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [x, GROUND, Q.z - 0.03], b: [x, Q.top + 0.14, Q.z - 0.03], thick: 0.07, g: 22, ...s })),
    { id: `${id}-primary`, kind: 'tubes', material: 'thread', channel: 1, tint: HEMP, paths: [[[a, Q.top, Q.z], [b, Q.top, Q.z]]], thick: 0.04, g: 80, float: 'the primary cord tied between its posts', ...s },
  ];
}
/** Pendant i with `knots` knots tied in a cluster near its foot; knots 0 dyes the empty pendant red. */
export function pendant(id, i, knots, o = {}) {
  const s = sh(o); const Q = o.Q ?? QP; const x = pendX(i, Q); const y1 = Q.top - Q.len; const empty = knots === 0 && !o.tag;
  return [
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 2, tint: empty ? EMPTY : (o.tint ?? CORD_TINT), paths: [[[x, Q.top - 0.02, Q.z], [x, y1, Q.z]]], thick: 0.028, g: 60, float: 'a pendant cord hanging from the primary cord', ...s },
    ...range(knots).map((k) => ({ id: `${id}-knot${k}`, kind: 'ring', material: 'thread', channel: 2, tint: KNOT, pos: [x, y1 + 0.2 + k * Q.pitch, Q.z], radius: 0.05, thick: 0.03, rot: [Math.PI / 2, 0, 0], g: 26, float: 'a knot tied round the cord', ...s })),
  ];
}
/** A whole cord for a list of exponents: frame and pendants. */
export const quipu = (id, ex, o = {}) => [...cordFrame(id, Math.max(1, ex.length), o), ...ex.flatMap((e, i) => pendant(`${id}p${i}`, i, e, o))];

// ---- the type case ---------------------------------------------------------------------------------------------------------
/**
 * The code table as a printer's type case: a wooden case on two legs, a brass sort standing in each compartment (one per
 * symbol of the table); the symbols and their codes are written on a dark board standing behind it.
 */
export function typeCase(id, x, n, o = {}) {
  const s = sh(o); const y = GROUND + 0.95; const w = 0.24 * n + 0.2; const z = o.z ?? 0.35;
  return [
    { id: `${id}-case`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y, z], size: [w, 0.1, 0.5], g: 50, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + k * (w / 2 - 0.08), GROUND, z], b: [x + k * (w / 2 - 0.08), y - 0.05, z], thick: 0.05, g: 14, ...s })),
    ...range(n).map((k) => ({ id: `${id}-sort${k}`, kind: 'slab', material: 'brass', channel: 1, pos: [x - w / 2 + 0.22 + k * 0.24, y + 0.05 + 0.11, z], size: [0.14, 0.22, 0.14], g: 14, float: 'a brass sort standing in the case', ...s })),
  ];
}

// ---- the stamp mill -----------------------------------------------------------------------------------------------------------
/** The wheel's place and radius, the camshaft's height, the stamps' x's, the die top, the frame depth. */
export const MILL = Object.freeze({ wx: -4.0, r: 0.85, xs: [-2.75, -1.9, -1.05], z: -0.1, die: GROUND + 0.55 });
export const SHAFT_Y = axleY(MILL.r);
/** The camshaft, the frame and three stamps; lift[i] in 0..1 raises stamp i. */
export function stamps(id, lift, o = {}) {
  const s = sh(o); const { xs, z, die } = MILL; const y = SHAFT_Y; const zs = z + 0.32; const x1 = xs.at(-1) + 0.55;
  const out = [
    { id: `${id}-shaft`, kind: 'bar', material: 'iron', channel: 1, a: [MILL.wx + 0.06, y, z - 0.32], b: [x1, y, z - 0.32], thick: 0.06, g: 30, float: 'the camshaft carried by the frame', ...s },
    { id: `${id}-postR`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x1, GROUND, z - 0.32], b: [x1, y + 1.25, z - 0.32], thick: 0.08, g: 20, ...s },
    { id: `${id}-postL`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [xs[0] - 0.55, GROUND, z - 0.32], b: [xs[0] - 0.55, y + 1.25, z - 0.32], thick: 0.08, g: 20, ...s },
    { id: `${id}-guide`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [xs[0] - 0.55, y + 1.2, z - 0.32], b: [x1, y + 1.2, z - 0.32], thick: 0.08, g: 30, float: 'the guide beam across the frame posts', ...s },
  ];
  xs.forEach((x, i) => {
    const up = 0.35 * clamp01(lift[i] ?? 0); const headY = die + 0.24 + up;
    out.push(
      { id: `${id}${i}-die`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, (GROUND + die) / 2, zs], size: [0.62, die - GROUND, 0.56], g: 40, ...s },
      { id: `${id}${i}-head`, kind: 'slab', material: 'iron', channel: 1, tint: '#7a808c', pos: [x, headY, zs], size: [0.3, 0.42, 0.3], g: 30, float: 'the iron head on its stem', ...s },
      { id: `${id}${i}-stem`, kind: 'bar', material: 'wood', channel: 1, tint: '#7a5634', a: [x, headY + 0.21, zs], b: [x, y + 1.3, zs], thick: 0.07, g: 24, float: 'the stem sliding in the guide', ...s },
      { id: `${id}${i}-tappet`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [x, y + 0.165 + up, zs], b: [x, y + 0.165 + up, z - 0.32], thick: 0.06, g: 12, float: 'the tappet fixed on the stem, resting on its cam', ...s },
      { id: `${id}-cam${i}`, kind: 'disc', material: 'iron', channel: 1, pos: [x, y, z - 0.32], radius: 0.13, thick: 0.08, rot: [0, Math.PI / 2, 0], g: 16, float: 'a cam fixed on the camshaft', ...s },
    );
  });
  return out;
}

// ---- the lock and the ring of keys -------------------------------------------------------------------------------------------
export const LOCK = Object.freeze({ x: -3.3, y: GROUND + 1.35, z: -0.5, ring: [-1.2, GROUND + 2.0, -0.3] });
/** The stone wall, the brass lock plate, the keyhole and (in) a brass key turned by `turn`. */
export function lockWall(id, keyIn, turn = 0, o = {}) {
  const s = sh(o); const { x, y, z } = LOCK; const face = z + 0.12 + 0.05;
  return [
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#4f4a44', pos: [x + 1.0, GROUND + 1.3, z - 0.1], size: [3.8, 2.6, 0.2], g: 140, ...s },
    { id: `${id}-plate`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y, face + 0.03], size: [0.9, 1.2, 0.06], g: 60, float: 'the lock plate fixed on the wall', ...s },
    { id: `${id}-hole`, kind: 'extrude', material: 'iron', channel: 1, tint: '#141210', pos: [x, y + 0.05, face + 0.115], outline: [[-0.06, 0.04], [0.06, 0.04], [0.06, 0.14], [-0.06, 0.14], [-0.06, 0.04], [-0.025, 0.04], [-0.04, -0.2], [0.04, -0.2], [0.025, 0.04]], depth: 0.01, bevel: 0.002, g: 16, float: 'the keyhole cut in the plate', ...s },
    { id: `${id}-bolt`, kind: 'slab', material: 'iron', channel: 1, pos: [x + 0.62 - 0.2 * clamp01(turn), y - 0.25, face + 0.04], size: [0.42, 0.14, 0.06], g: 20, float: 'the bolt lying on the plate', ...s },
    ...(keyIn ? [
      { id: `${id}-keyshank`, kind: 'bar', material: 'brass', channel: 1, a: [x, y + 0.02, face + 0.04], b: [x, y + 0.02, face + 0.5], thick: 0.025, g: 12, float: 'the key\'s shank held in the keyhole', ...s },
      { id: `${id}-keybow`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y + 0.02, face + 0.58], radius: 0.09, thick: 0.025, rot: [0, Math.PI / 2 * (1 - clamp01(turn)), 0], g: 16, float: 'the bow of the key in the lock', ...s },
    ] : []),
  ];
}
/** The iron ring on its hook with n brass keys hanging round its lower half. */
export function keyRing(id, n, o = {}) {
  const s = sh(o); const [x, y, z] = LOCK.ring; const R = 0.62;
  const keys = range(n).flatMap((k) => { const dx = (k - (n - 1) / 2) * 0.15; return key(`${id}k${k}`, [x + dx, y - Math.sqrt(R * R - dx * dx), z], { down: true, float: 'a key hung on the ring', ...s }); });
  return [
    { id: `${id}-hook`, kind: 'bar', material: 'iron', channel: 1, a: [x, y + R, LOCK.z + 0.1], b: [x, y + R, z], thick: 0.04, g: 10, float: 'the hook driven into the wall', ...s },
    { id: `${id}-ring`, kind: 'ring', material: 'iron', channel: 1, pos: [x, y, z], radius: R, thick: 0.03, g: 50, float: 'the key ring hanging on its hook', ...s },
    ...keys,
  ];
}

// ---- gear wheels (dive 1) ---------------------------------------------------------------------------------------------------
export const GEAR = Object.freeze({ y: GROUND + 1.75, z: 0.0, plate: -0.35 });
export const gearR = (m) => 0.32 + 0.028 * m;
/** Gears with the given tooth counts at xs, each turned by c clicks (one tooth a click); the mark is at the top when c mod m = 0. */
export function gears(id, ms, xs, c, o = {}) {
  const s = sh(o); const { y, z, plate } = GEAR; const x0 = Math.min(...xs) - gearR(ms[0]) - 0.35; const x1 = Math.max(...xs) + gearR(ms.at(-1)) + 0.35;
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(x0 + x1) / 2, GROUND + 1.25, plate], size: [x1 - x0, 2.5, 0.12], g: 120, ...s },
    { id: `${id}-drive`, kind: 'bar', material: 'iron', channel: 1, a: [x0 + 0.1, GROUND + 0.2, z], b: [x1 - 0.1, GROUND + 0.2, z], thick: 0.05, g: 30, float: 'the drive shaft held in its bearings', ...s },
    ...[x0 + 0.1, x1 - 0.1].map((x, k) => ({ id: `${id}-bearing${k}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, GROUND + 0.11, z], size: [0.1, 0.22, 0.1], g: 10, ...s })),
    ...ms.flatMap((m, i) => {
      const x = xs[i]; const R = (o.radius ?? gearR)(m); const turn = -(2 * Math.PI * (Number(BigInt(c) % BigInt(m)))) / m; const a = Math.PI / 2 + turn;
      return [
        { id: `${id}${i}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, plate + 0.06], b: [x, y, z + 0.08], thick: 0.06, g: 12, ...s },
        { id: `${id}${i}-gear`, kind: 'gear', material: 'brass', channel: 1, pos: [x, y, z], radius: R, teeth: m, angle: turn, thick: 0.08, g: 60 + 6 * m, float: 'a gear turning on its axle', ...s },
        { id: `${id}${i}-mark`, kind: 'spheres', material: 'gold', channel: 2, tint: GOLD_LAMP, points: [[x + (R - 0.08) * Math.cos(a), y + (R - 0.08) * Math.sin(a), z + 0.08]], radius: 0.06, g: 30, float: 'a mark painted on the gear', ...s },
        { id: `${id}${i}-pointer`, kind: 'bar', material: 'iron', channel: 1, a: [x, y + R + 0.32, plate + 0.06], b: [x, y + R + 0.1, z + 0.08], thick: 0.03, g: 10, float: 'the pointer fixed to the back plate', ...s },
      ];
    }),
  ];
}

// ---- maps and the slide rule (dive 2) ---------------------------------------------------------------------------------------
export const TABLE = Object.freeze({ x: -3.6, y: GROUND + 0.9, z: 0.0, w: 3.0, d: 1.4 });
export const INK_RED = '#a83a28'; export const INK_BLUE = '#2f55b0'; export const PARCH = '#d9c79c';
/** The table: a wooden top on four legs. */
export function mapTable(id, o = {}) {
  const s = sh(o); const { x, y, z, w, d } = TABLE;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y, z], size: [w, 0.08, d], g: 80, ...s },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + a * (w / 2 - 0.15), GROUND, z + b * (d / 2 - 0.15)], b: [x + a * (w / 2 - 0.15), y - 0.04, z + b * (d / 2 - 0.15)], thick: 0.07, g: 14, ...s })),
  ];
}
/** A valley's contours: closed curves round a centre (ellipses), and a route crossing them; points in the sheet's own plane. */
const contour = (cx, cy, rx, ry, k) => range(25).map((j) => { const t = (2 * Math.PI * j) / 24; return [cx + rx * Math.cos(t) * (1 + 0.08 * Math.sin(3 * t + k)), cy + ry * Math.sin(t)]; });
export const ROUTE = Object.freeze([[-0.7, -0.35], [-0.35, -0.15], [-0.05, 0.05], [0.25, 0.1], [0.6, 0.3]]);
/**
 * An upright parchment sheet standing on a wooden easel foot at [x, z], centre height y, w by h; its valley drawn in `ink`
 * (contours and a route). scrawl draws a tangle instead, with no route.
 */
export function mapSheet(id, x, y, z, ink, o = {}) {
  const s = sh(o); const w = o.w ?? 1.7; const h = o.h ?? 1.2; const face = z + 0.01 + 0.05 + 0.012;
  const at = ([u, v]) => [x + u * (w / 2) / 0.9, y + v * (h / 2) / 0.6, face];
  const lines = o.scrawl
    ? range(5).map((k) => range(9).map((j) => [x - w * 0.4 + (j / 8) * w * 0.8, y + 0.35 * Math.sin(j * 2.3 + k * 1.7) * Math.cos(k + j), face]))
    : [1, 2, 3].map((k) => contour(0.05 * k, 0, 0.25 * k, 0.15 * k, k).map(at));
  return [
    { id: `${id}-sheet`, kind: 'slab', material: 'wax', channel: 1, tint: o.tint ?? PARCH, pos: [x, y, z], size: [w, h, 0.02], g: 90, float: 'the sheet standing in its easel', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + k * (w / 2 - 0.15), GROUND, z - 0.1], b: [x + k * (w / 2 - 0.15), y - h / 2 + 0.03, z], thick: 0.04, g: 12, ...s })),
    { id: `${id}-lines`, kind: 'tubes', material: 'thread', channel: 2, tint: ink, straight: !!o.scrawl, paths: lines, thick: 0.012, g: 30 * lines.length, float: 'ink drawn on the sheet', ...s },
    ...(o.scrawl || o.route === false ? [] : [{ id: `${id}-route`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e8b04a', paths: [ROUTE.map(at)], thick: 0.022, g: 50, float: 'a route drawn on the sheet', ...s }]),
  ];
}
/** The tracing paper: a pale translucent sheet on its own foot between the two maps, the route traced on it. */
export function tracing(id, x, y, z, o = {}) {
  const s = sh(o); const w = 1.5; const h = 1.1; const face = z + 0.01 + 0.05 + 0.012; const at = ([u, v]) => [x + u * (w / 2) / 0.9, y + v * (h / 2) / 0.6, face];
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'glass', channel: 1, tint: '#e8e2d0', pos: [x, y, z], size: [w, h, 0.01], g: 60, float: 'the tracing paper in its frame', ...s },
    { id: `${id}-frame`, kind: 'tubes', material: 'wood', channel: 1, tint: '#6b4a2c', straight: true, paths: [[[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [x - w / 2, y - h / 2, z]]], thick: 0.03, g: 30, ...s },
    { id: `${id}-foot`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x, GROUND, z], b: [x, y - h / 2, z], thick: 0.04, g: 12, ...s },
    ...(o.route === false ? [] : [{ id: `${id}-route`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e8b04a', paths: [ROUTE.map(at)], thick: 0.02, g: 50, float: 'the route traced on the paper', ...s }]),
  ];
}
/** A wooden slide rule lying on the table: the stock and the slider pushed out by `slide`. */
export function slideRule(id, x, slide, o = {}) {
  const s = sh(o); const y = TABLE.y + 0.04; const z = TABLE.z + 0.45;
  return [
    { id: `${id}-stock`, kind: 'slab', material: 'wood', channel: 1, tint: '#a07a4a', pos: [x, y + 0.04, z], size: [1.8, 0.08, 0.3], g: 40, ...s },
    { id: `${id}-slider`, kind: 'slab', material: 'wood', channel: 1, tint: '#c8a070', pos: [x + slide, y + 0.11, z], size: [1.4, 0.06, 0.12], g: 30, float: 'the slider lying in the stock', ...s },
  ];
}
