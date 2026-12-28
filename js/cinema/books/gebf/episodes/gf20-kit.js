/**
 * Station gf20 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf19's kit (and through it gf18's and gf17's boards, kerbs,
 * plaques, lamps and the slate) and the props balance and lantern, read-only.
 *   the darkroom and the view camera: a dark wall with a red safelight; a view camera on a three-legged stand (a wooden rail on
 *     the stand's head, the rear standard holding the film holder, cloth bellows, the front standard with a brass lens: a view
 *     camera's two standards joined by bellows on a rail); facing it, an upright slate in a wooden frame on its easel legs with a
 *     brass slot outlined on its face; the print, a dark photographic sheet with gold figures, leaves the camera's back and slides
 *     into that slot.
 *   the weighing room: an equal-arm beam balance (props.balance: knife edge, beam, pans on chains, needle) beside a stone
 *     plinth; the weight G is a brass weight that moves between the plinth and the pans.
 *   the ladder: a wooden ladder (two stiles, round rungs) leaning on a stone wall; the wall carries the systems' names.
 *   the tables: four wooden tables, each a top on four legs; a missing leg lies on the floor in front of its table.
 *   the running track (dive 1): two lanes of red track on the floor with white lane lines, wooden posts beside them, each with a
 *     lamp cup at its top, numbered on the stone wall behind; two runners (a gold ball for a proof of R, a blue one for a proof of ¬R).
 *   the lantern (dive 2): a lamp (props.lantern: brass foot, oil font, burner, glass chimney) on a stone pedestal, its flame
 *     as fire grains; a brass sensor box wired to it; a stone wall with three doors.
 * Words stand beside the things on kerbs, plaques, the wall, the slate or the print, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, lamps, GOLD_LAMP, DIM_LAMP } from './gf19-kit.js';
import { balance, lantern, board as easelBoard } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, lamps, GOLD_LAMP, DIM_LAMP };

const PI = Math.PI;
export const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
export const PAPER = '#3b3631'; export const RUST = '#b8402a'; export const BLUE = '#3f5a8a'; export const SAFE = '#c0392b';

// ---- the darkroom ---------------------------------------------------------------------------------------------------------------
export const ROOM = Object.freeze({ x: -2.0, w: 7.4, h: 3.3, z: -1.35, d: 0.2 });
/** The back wall of a room (dark stone) and, in the darkroom, the red safelight on its bracket. */
export function backWall(id, o = {}) {
  const s = sh(o); const R = { ...ROOM, ...(o.room ?? {}) }; const face = R.z + R.d / 2 + 0.05;
  return [
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: o.tint ?? '#2b2725', pos: [R.x, GROUND + R.h / 2, R.z], size: [R.w, R.h, R.d], g: 160, k: 0.4, ...s },
    ...(o.safelight ? [
      { id: `${id}-lightarm`, kind: 'bar', material: 'brass', channel: 1, a: [R.x + R.w / 2 - 0.9, GROUND + 2.95, face], b: [R.x + R.w / 2 - 0.9, GROUND + 2.95, face + 0.18], thick: 0.025, g: 8, ...s },
      { id: `${id}-lightglass`, kind: 'lens', material: 'glass', channel: 1, tint: SAFE, pos: [R.x + R.w / 2 - 0.9, GROUND + 2.95, face + 0.2], rot: [0, 0, 0], radius: 0.16, thick: 0.05, g: 30, float: 'the safelight held on its bracket', ...s },
    ] : []),
  ];
}

// ---- the view camera ----------------------------------------------------------------------------------------------------------------
export const CAM = Object.freeze({ x: -4.15, rear: -4.75, front: -3.62, axis: GROUND + 1.68, z: 0.0, head: GROUND + 1.24 });
export const LENS_TIP = [CAM.front + 0.24, CAM.axis, CAM.z];
/** The camera on its stand, facing +x. */
export function camera(id, o = {}) {
  const s = sh(o); const { x, rear, front, axis, z, head } = CAM; const railTop = head + 0.04 + 0.06; const half = 0.31;
  const bel = [0.56, 0.5, 0.44]; const seg = (front - rear - 0.08) / 3;
  return [
    ...[[x - 0.5, 0.35], [x + 0.5, 0.35], [x, -0.55]].map(([fx, fz], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x, head, z], b: [fx, GROUND, fz], thick: 0.04, g: 18, ...s })),
    { id: `${id}-head`, kind: 'slab', material: 'brass', channel: 1, pos: [x, head + 0.02, z], size: [0.28, 0.04, 0.28], g: 14, ...s },
    { id: `${id}-rail`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, head + 0.04 + 0.03, z], size: [1.36, 0.06, 0.16], g: 30, ...s },
    { id: `${id}-rear`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [rear, railTop + half, z], size: [0.08, 2 * half, 0.66], g: 40, ...s },
    { id: `${id}-holder`, kind: 'slab', material: 'iron', channel: 1, tint: '#2a2a2c', pos: [rear - 0.07, railTop + half, z], size: [0.05, 0.52, 0.54], g: 24, float: 'the film holder slid into the camera\'s back', ...s },
    ...bel.map((b, k) => ({ id: `${id}-bellows${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#1f1c1a', pos: [rear + 0.04 + seg * (k + 0.5), axis, z], size: [seg, b, b], g: 50, float: 'the bellows hung between the two standards', ...s })),
    { id: `${id}-front`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [front, axis, z], size: [0.08, 0.5, 0.5], g: 30, float: 'the front standard carried on its foot', ...s },
    { id: `${id}-foot`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [front, (railTop + axis - 0.25) / 2, z], size: [0.1, axis - 0.25 - railTop, 0.22], g: 12, ...s },
    { id: `${id}-lens`, kind: 'lathe', material: 'brass', channel: 1, pos: [front + 0.04, axis, z], rot: [0, 0, -PI / 2], profile: [[0, 0], [0.13, 0], [0.13, 0.05], [0.1, 0.07], [0.1, 0.2], [0.08, 0.2], [0, 0.2]], g: 40, ...s },
  ];
}
/** Light from the lens to a point on the slate: a cone of light grains (no body). */
export const beam = (id, to, o = {}) => ({ id, kind: 'cloud', material: 'light', body: false, g: o.g ?? 240, ...sh(o), points: (j, n) => {
  const u = (j + 0.5) / n; const t = (u * 7.31) % 1; const a = u * 61.7; const r = 0.05 + 0.5 * t;
  return [LENS_TIP[0] + (to[0] - LENS_TIP[0]) * t, LENS_TIP[1] + (to[1] - LENS_TIP[1]) * t + r * Math.sin(a) * 0.6, LENS_TIP[2] + (to[2] - LENS_TIP[2]) * t + r * Math.cos(a) * 0.6];
} });

// ---- the slate with its slot, and the print -------------------------------------------------------------------------------------
export const FB = Object.freeze({ x: -1.25, y: GROUND + 1.5, z: -0.45, w: 3.9, h: 1.5, slot: Object.freeze({ x: -0.55, y: GROUND + 1.42, w: 1.5, h: 0.62 }) });
export const FACE = FB.z + 0.02 + 0.05;
const TZ = FB.z + 0.19;
/** The slate on its easel, the slot outlined in brass, the words left and right of the slot (left aligned to end at it). */
export function slotBoard(id, left, right, o = {}) {
  const s = sh(o); const h = o.h ?? 0.22; const S = { ...FB.slot, ...(o.slot ?? {}) }; const b = easelBoard(`${id}`, { pos: [FB.x, FB.y, FB.z], size: [FB.w, FB.h], floorY: GROUND, ...s });
  const x0 = S.x - S.w / 2; const x1 = S.x + S.w / 2; const y0 = S.y - S.h / 2; const y1 = S.y + S.h / 2; const zz = FACE + 0.012;
  return [
    ...b.pieces,
    { id: `${id}-slot`, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: [[[x0, y0, zz], [x1, y0, zz], [x1, y1, zz], [x0, y1, zz], [x0, y0, zz]]], thick: 0.018, g: 60, float: 'the slot drawn on the slate', ...s },
    ...(left ? [txt(`${id}-left`, left, [x0 - 0.08 - textWidth(left, h) / 2, S.y - h / 2, TZ], { h, ink: o.ink ?? 'chalk', ...s })] : []),
    ...(right ? [txt(`${id}-right`, right, [x1 + 0.08 + textWidth(right, h) / 2, S.y - h / 2, TZ], { h, ink: o.ink ?? 'chalk', ...s })] : []),
    ...(o.top ? [txt(`${id}-top`, o.top, [FB.x, FB.y + FB.h / 2 - 0.3, TZ], { h: o.topH ?? 0.15, ink: o.topInk ?? 'gold', ...s })] : []),
  ];
}
/**
 * The print: a dark sheet (gold figures read on it). u = 0 at the camera's back (turned edge-on), u = 1 in the slot; lines are written on it once it is in.
 */
export function print(id, u, lines, o = {}) {
  const s = sh(o); const S = { ...FB.slot, ...(o.slot ?? {}) }; const e = ease(clamp01(u)); const h = o.h ?? 0.2;
  const from = [CAM.rear - 0.12, CAM.axis + 0.42, CAM.z]; const to = [S.x, S.y, FACE + 0.02];
  const arc = 0.9 * Math.sin(PI * e);
  const pos = [lerp(from[0], to[0], e), lerp(from[1], to[1], e) + arc, lerp(from[2], to[2], e)];
  const inSlot = e > 0.98; const k = 0.4 + 0.6 * e;
  if (u <= 0) return [];
  return [
    { id: `${id}-sheet`, kind: 'slab', material: 'wax', channel: 2, tint: PAPER, pos, size: [(S.w - 0.1) * k, (S.h - 0.1) * k, 0.02], rot: [0, (PI / 2) * (1 - e), 0], g: 60, float: inSlot ? 'the print held in the slot' : 'the print carried from the camera to the slot', ...s },
    ...(inSlot ? lines.map((t, i) => txt(`${id}-l${i}`, t, [S.x, S.y - h / 2 + ((lines.length - 1) / 2 - i) * h * 1.45, FACE + 0.02 + 0.01 + 0.05 + 0.02], { h, ink: o.inks?.[i] ?? 'gold', ...s })) : []),
  ];
}

// ---- the weighing room -------------------------------------------------------------------------------------------------------------
export const BAL = Object.freeze({ pivot: [-2.75, GROUND + 2.05, 0], arm: 1.4, tilt: 0.16, plinth: [-0.35, GROUND + 0.62, 0.0] });
/** A brass weight standing at foot (its base), or rust-red for the second weight. */
export const weight = (id, foot, o = {}) => ({ id: `${id}-weight`, kind: 'lathe', material: 'brass', channel: 2, tint: o.tint, pos: foot, profile: [[0, 0], [0.15, 0], [0.15, 0.2], [0.11, 0.24], [0.05, 0.26], [0.05, 0.32], [0.08, 0.35], [0.05, 0.39], [0, 0.39]], g: 50, ...(o.floatWhy ? { float: o.floatWhy } : {}), ...sh(o) });
/** The balance, tipped by `tilt`; returns { pieces, at } (at.left, at.right are the floors of the pans). */
export function scales(id, tilt, o = {}) {
  const b = balance(id, { pivot: BAL.pivot, arm: BAL.arm, tilt, floorY: GROUND, ...sh(o) });
  return { at: b.at, pieces: b.pieces.map((p) => ({ ...p, ...sh(o) })) };
}
export const plinth = (id, o = {}) => ({ id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#57524b', pos: [BAL.plinth[0], (GROUND + BAL.plinth[1]) / 2, BAL.plinth[2]], size: [0.7, BAL.plinth[1] - GROUND, 0.7], g: 50, ...sh(o) });
/** Where the weight stands while it moves from a to b over u (an arc), and why it is in the air. */
export const carry = (a, b, u) => { const e = ease(clamp01(u)); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e) + 0.7 * Math.sin(PI * e), lerp(a[2], b[2], e) + 0.75 * Math.sin(PI * e)]; };
/** The foot of a weight resting in a pan: a little above the pan's floor point. */
export const inPan = (p) => [p[0], p[1] + 0.03, p[2]];

// ---- the ladder ---------------------------------------------------------------------------------------------------------------------
export const LAD = Object.freeze({ x: -3.0, half: 0.32, foot: 0.45, top: -0.62, H: 3.25, wall: Object.freeze({ x: -2.2, w: 4.6, h: 3.4, z: -0.9, d: 0.3 }) });
export const WALL_FACE = LAD.wall.z + LAD.wall.d / 2 + 0.05;
/** A point on the ladder at fraction f of its length, on side k (-1 left, 1 right). */
export const ladderAt = (f, k = 0) => [LAD.x + k * LAD.half, GROUND + f * LAD.H, lerp(LAD.foot, LAD.top, f)];
export const RUNG_F = Object.freeze(range(12).map((i) => 0.08 + i * 0.083));
/** The wall and the ladder with `rungs` rungs (the first `base` of them the base theory's, the rest added axioms in gold). */
export function ladder(id, rungs, base, o = {}) {
  const s = sh(o); const W = LAD.wall;
  return [
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [W.x, GROUND + W.h / 2, W.z], size: [W.w, W.h, W.d], g: 160, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-stile${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#7a5634', a: ladderAt(0, k), b: ladderAt(1, k), thick: 0.045, g: 40, ...s })),
    ...range(rungs).map((i) => ({ id: `${id}-rung${i}`, kind: 'bar', material: 'wood', channel: 1, tint: i < base ? '#8a6a44' : '#c89a40', a: ladderAt(RUNG_F[i], -1), b: ladderAt(RUNG_F[i], 1), thick: 0.03, g: 16, float: 'a rung set between the stiles', ...s })),
  ];
}
/** The gap above the top rung: shadow grains where the next rung would be (the sentence the system cannot reach). */
export const gap = (id, i, o = {}) => ({ id: `${id}-gap`, kind: 'cloud', material: 'shadow', body: false, g: 160, ...sh(o), points: (j, n) => {
  const a = ladderAt(RUNG_F[Math.min(i, RUNG_F.length - 1)], -1); const b = ladderAt(RUNG_F[Math.min(i, RUNG_F.length - 1)], 1); const u = (j + 0.5) / n;
  return [lerp(a[0], b[0], u), a[1] + 0.05 * Math.sin(u * 97), a[2] + 0.05 * Math.cos(u * 61)];
} });
/** The missing rung at place i: a dashed brass outline between the stiles (no wood), so the gap is seen. */
export const gapRung = (id, i, o = {}) => { const a = ladderAt(RUNG_F[i], -1); const b = ladderAt(RUNG_F[i], 1); const n = 7;
  return { id: `${id}-gaprung`, kind: 'tubes', material: 'brass', channel: 2, tint: '#f0c860', straight: true, thick: 0.014, g: 60, float: 'the outline of a rung that is not there',
    paths: range(n).map((k) => [lerp(a[0], b[0], (k + 0.15) / n), lerp(a[0], b[0], (k + 0.65) / n)].map((x) => [x, a[1], a[2] + 0.04])), ...sh(o) }; };
/** Words on the wall beside the ladder's right stile at the height of rung i (left aligned). */
export const wallWord = (id, i, t, o = {}) => { const p = ladderAt(RUNG_F[i], 1); return txt(id, t, [p[0] + 0.42 + textWidth(t, o.h ?? 0.17) / 2, p[1] - 0.06, WALL_FACE + 0.02], { h: o.h ?? 0.17, ink: o.ink ?? 'chalk', ...sh(o) }); };

// ---- the tables -----------------------------------------------------------------------------------------------------------------------
export const TAB = Object.freeze({ xs: Object.freeze([-4.55, -3.25, -1.95, -0.65]), top: GROUND + 0.95, w: 1.12, d: 0.7, z: -0.25 });
const LEGS = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
/** Table i; whole: all four legs, else its front-right leg lies on the floor in front of it. */
export function table(id, i, whole, o = {}) {
  const s = sh(o); const x = TAB.xs[i]; const { top, w, d, z } = TAB; const lx = w / 2 - 0.07; const lz = d / 2 - 0.07;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, top, z], size: [w, 0.06, d], g: 40, ...s },
    ...LEGS.filter((_, k) => whole || k !== 1).map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + a * lx, GROUND, z + b * lz], b: [x + a * lx, top - 0.03, z + b * lz], thick: 0.045, g: 14, ...s })),
    ...(whole ? [] : [{ id: `${id}-loose`, kind: 'bar', material: 'wood', channel: 1, tint: '#a07a4a', a: [x - 0.42, GROUND + 0.045, z + d / 2 + 0.55], b: [x + 0.48, GROUND + 0.045, z + d / 2 + 0.3], thick: 0.045, g: 18, ...s }]),
  ];
}

// ---- the running track (dive 1) --------------------------------------------------------------------------------------------------------
export const TRACK = Object.freeze({ x0: -5.2, x1: 0.3, lanes: Object.freeze([-0.15, 0.45]), lw: 0.56, post: -0.75, n: 6, px0: -4.6, dx: 0.86 });
export const postX = (k) => TRACK.px0 + k * TRACK.dx;
/** The lanes and lines on the floor, the posts with their lamps (lit(k): gold), the numbers on a kerb in front. */
export function track(id, lit = () => false, o = {}) {
  const s = sh(o); const { x0, x1, lanes, lw, post, n } = TRACK; const cx = (x0 + x1) / 2; const L = x1 - x0;
  return [
    ...lanes.map((z, k) => ({ id: `${id}-lane${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a3b2a', pos: [cx, GROUND + 0.01, z], size: [L, 0.02, lw], g: 80, ...s })),
    { id: `${id}-lines`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [-0.43, 0.15, 0.75].map((z) => [[x0, GROUND + 0.075, z], [x1, GROUND + 0.075, z]]), thick: 0.015, g: 60, float: 'lines painted on the track', ...s },
    ...range(n).map((k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [postX(k), GROUND, post], b: [postX(k), GROUND + 1.15, post], thick: 0.045, g: 16, ...s })),
    ...range(n).map((k) => ({ id: `${id}-cup${k}`, kind: 'lathe', material: 'brass', channel: 1, pos: [postX(k), GROUND + 1.15, post], profile: [[0, 0], [0.09, 0.02], [0.12, 0.1], [0.11, 0.11], [0.08, 0.03], [0, 0.03]], g: 14, ...s })),
    ...range(n).map((k) => ({ id: `${id}-lamp${k}`, kind: 'spheres', material: lit(k) ? 'gold' : 'stone', channel: 2, tint: lit(k) ? GOLD_LAMP : DIM_LAMP, points: [[postX(k), GROUND + 1.15 + 0.1, post]], radius: 0.075, g: 24, float: 'a lamp sitting in its cup', ...s })),
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [cx, GROUND + 1.1, -1.3], size: [L, 2.2, 0.2], g: 120, ...s },
    ...(o.numbers === false ? [] : range(n)).map((k) => txt(`${id}-n${k}`, `post ${k}`, [postX(k), GROUND + 1.72, -1.3 + 0.1 + 0.05 + 0.02], { h: 0.18, ...s })),
  ];
}
/** A runner: a ball on its lane at post position u (fractional), gold for a proof of R, blue for a proof of ¬R. */
export const runner = (id, u, lane, gold, o = {}) => ({ id: `${id}-ball`, kind: 'spheres', material: gold ? 'gold' : 'ice', channel: 2, tint: gold ? GOLD_LAMP : '#5c7fc0', points: [[postX(u), GROUND + 0.18, TRACK.lanes[lane]]], radius: 0.16, g: 70, ...sh(o) });

// ---- the lantern (dive 2) ---------------------------------------------------------------------------------------------------------
export const LAN = Object.freeze({ x: -2.7, z: 0.0, ped: GROUND + 0.85, h: 1.35 });
/** The pedestal and the lamp on it; `lit` 0..1 is the flame's strength. */
export function lamp(id, lit, l, o = {}) {
  const s = sh(o); const L = lantern(id, { foot: [LAN.x, LAN.ped + 0.05, LAN.z], height: LAN.h, ...s });
  const f = L.at.flame; const flick = 0.75 + 0.25 * Math.sin(l * 9.1) * Math.sin(l * 5.3);
  return { at: L.at, pieces: [
    { id: `${id}-pedestal`, kind: 'slab', material: 'stone', channel: 1, tint: '#57524b', pos: [LAN.x, (GROUND + LAN.ped) / 2, LAN.z], size: [0.8, LAN.ped - GROUND, 0.8], g: 50, ...s },
    ...L.pieces.map((p) => ({ ...p, ...s })),
    ...(lit > 0.01 ? [{ id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: 220, ...s, ...(o.alpha !== undefined ? {} : {}), points: (j, n) => { const u = (j + 0.5) / n; const r = 0.07 * (1 - u) * lit; return [f[0] + r * Math.sin(u * 77), f[1] - 0.04 + u * 0.3 * lit * flick, f[2] + r * Math.cos(u * 53)]; } }] : []),
  ] };
}
/** The sensor: a brass box on a wooden stool, a cord running to the lamp's burner. */
export function sensor(id, at, o = {}) {
  const s = sh(o); const x = LAN.x + 1.15; const top = GROUND + 0.9;
  return [
    { id: `${id}-stool`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, (GROUND + top) / 2, LAN.z], size: [0.3, top - GROUND, 0.3], g: 20, ...s },
    { id: `${id}-box`, kind: 'slab', material: 'brass', channel: 1, pos: [x, top + 0.05 + 0.14, LAN.z], size: [0.36, 0.28, 0.3], g: 30, ...s },
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 1, tint: '#2a2622', paths: [range(9).map((j) => { const u = j / 8; return [lerp(x - 0.18, at[0] + 0.25, u), lerp(top + 0.2, at[1], u) - 0.25 * Math.sin(Math.PI * u), LAN.z + 0.08 * Math.sin(Math.PI * u)]; })], thick: 0.015, g: 30, float: 'the cord from the sensor to the burner', ...s },
  ];
}
export const DOORS = Object.freeze({ xs: Object.freeze([-4.1, -2.6, -1.1]), w: 0.8, h: 1.7, z: -0.6 });
/** A stone wall with three wooden doors, one of them ajar by `open` (index, 0..1). */
export function doors(id, open = [0, 0, 0], o = {}) {
  const s = sh(o); const { xs, w, h, z } = DOORS; const face = z + 0.08 + 0.05;
  return [
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-2.6, GROUND + 1.2, z], size: [5.2, 2.4, 0.16], g: 140, ...s },
    ...xs.flatMap((x, k) => {
      const a = 1.1 * clamp01(open[k] ?? 0); const xl = x - w / 2;
      return [
        ...(a > 0.02 ? [{ id: `${id}${k}-dark`, kind: 'slab', material: 'stone', channel: 1, tint: '#141210', pos: [x, GROUND + h / 2, face + 0.006], size: [w, h, 0.01], g: 16, ...s }] : []),
        { id: `${id}${k}-door`, kind: 'slab', material: 'wood', channel: 1, tint: k % 2 ? '#7a5634' : '#6b4a2c', pos: [xl + (w / 2) * Math.cos(a), GROUND + h / 2, face + 0.03 + (w / 2) * Math.sin(a)], size: [w, h, 0.05], rot: [0, -a, 0], g: 40, float: 'a door hung on its hinges in the wall', ...s },
      ];
    }),
  ];
}
