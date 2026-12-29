/**
 * Station gf22 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf21's kit (and through it the slate, plaques, kerbs, the floor
 * and the stone table), read-only.
 *   the socket: an upright stone panel with a square opening framed by four stone bars (an inlay's bed cut in the stone), a glass
 *     tile in it whose corners carry gold numbers 0-3; the panel's own places carry small iron numbers beside each corner, so
 *     "corner i lands at place p(i)" can be read off. A move lifts the tile out, turns it (quarter turns in the plane, a flip
 *     about the vertical line) and sets it back.
 *   the triangle socket: the same panel with a triangle drawn in iron and a glass triangle laid on it, corners 0-2.
 *   the last: a wooden shoemaker's last (a foot cut from plate) on a turned wooden stand; the sock is a sleeve of thread rings
 *     round it; the shoe a wooden clog cut from plate a little larger than the foot.
 *   the trays: brass trays (a floor and four low walls) on the stone table, each holding glass tiles standing upright with the
 *     move's name in gold on the face.
 *   the clock: a stone dial on a stone column, the hours 0-11 in chalk round it, a glass bead at each hour (gold when reached),
 *     a brass hand.
 *   the die and the cup: a stone die with gold pips (opposite faces sum to seven) standing on a brass cup's rim on the table.
 *   the turntable (dive 1): a brass tray on a turned swivel foot on a stone plinth; four glass beads on a thread ring on it; a
 *     wooden pegboard on two legs with the sixteen necklaces hung on pegs, one column per orbit.
 *   the music box (dive 2): a hand-crank box (brass case, iron comb of tuned teeth, a crank) on the table and its punched paper
 *     strip held upright in a brass frame: a hole's place along the strip is its time, its height its pitch; brass rules mark the
 *     mirror lines (the middle of time for R, pitch 60 for I).
 * Words stand beside the things on kerbs, plaques, the frame or the slate, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, sh, PAPER, RUST, table, TBL } from './gf21-kit.js';
import { column } from '../../../../core/cinema/props.js';
import { poseOf, PLACE_XY } from '../../../../core/gebf/gf22-cinema.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, sh, PAPER, RUST, table, TBL };
const PI = Math.PI;
export const GLASS = '#cfe6ee'; export const BLUE = '#3f6aa8'; export const PANEL = '#4d4842'; export const WOOD = '#7a5634';

/** Euler XYZ as three.js applies it (v' = Rx Ry Rz v). */
export function rot3(v, r) {
  let [x, y, z] = v; const [a, b, c] = r;
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  return [x, y, z];
}

// ---- the socket ------------------------------------------------------------------------------------------------------------
export const SK = Object.freeze({ x: -2.7, y: GROUND + 1.3, z: -0.25, S: 1.1, gap: 0.12, W: 2.1, H: 2.3, D: 0.2 });
/**
 * The upright socket panel at x (its opening a square S, or w by h): a stone back, four bars round the opening, and the places'
 * numbers in iron beside the corners (o.places false leaves them out).
 */
export function socket(id, o = {}) {
  const s = sh(o); const x = o.x ?? SK.x; const cy = o.y ?? SK.y; const z = o.z ?? SK.z; const w = (o.w ?? SK.S) + SK.gap * 2; const h = (o.h ?? SK.S) + SK.gap * 2;
  const W = o.W ?? SK.W; const top = GROUND + (o.H ?? SK.H); const D = SK.D; const side = (W - w) / 2; const tint = o.tint ?? PANEL;
  const bar = (k, pos, size) => ({ id: `${id}-${k}`, kind: 'slab', material: 'stone', channel: 1, tint, pos, size, g: 40, ...s });
  return [
    { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [x, cy, z - D / 2 - 0.06], size: [w + 0.1, h + 0.1, 0.08], g: 40, ...s },
    bar('barL', [x - w / 2 - side / 2, (GROUND + top) / 2, z], [side, top - GROUND, D]),
    bar('barR', [x + w / 2 + side / 2, (GROUND + top) / 2, z], [side, top - GROUND, D]),
    bar('barT', [x, (cy + h / 2 + top) / 2, z], [w, top - cy - h / 2, D]),
    bar('barB', [x, (GROUND + cy - h / 2) / 2, z], [w, cy - h / 2 - GROUND, D]),
    ...(o.places === false ? [] : PLACE_XY.map(([u, v], i) => txt(`${id}-place${i}`, String(i), [x + u * (w / 2 + 0.17), cy + v * (h / 2 + 0.13) - 0.07, z + D / 2 + 0.05 + 0.012], { h: 0.14, ink: 'iron', ...s }))),
  ];
}
/** The tile's pose for a move p, as numbers that can be blended: quarter turns and the flip (0 or 1). */
export const poseNum = (p) => { const q = poseOf(p); return { turns: q.turns, flip: q.flip ? 1 : 0 }; };
/**
 * The glass tile in pose { turns, flip } (fractions while it moves), lifted out by lift (0 in the socket, 1 clear of it). Its
 * corner numbers stand in front of it wherever its corners are.
 */
export function tile(id, pose, lift = 0, o = {}) {
  const s = sh(o); const x = o.x ?? SK.x; const y = o.y ?? SK.y; const S = o.S ?? SK.S; const w = o.w ?? S; const h = o.h ?? S;
  const z = (o.z ?? SK.z) + 0.85 * clamp01(lift); const r = [0, PI * pose.flip, (PI / 2) * pose.turns];
  const ink = o.ink ?? 'gold';
  return [
    { id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 2, tint: GLASS, pos: [x, y, z], size: [w, h, 0.06], rot: r, g: 120, float: lift > 0.01 ? 'the tile lifted out and turned' : 'the tile set in its socket', ...s },
    ...PLACE_XY.map(([u, v], i) => { const p = rot3([u * (w / 2 - 0.2), v * (h / 2 - 0.2), 0], r); return txt(`${id}-n${i}`, String(i), [x + p[0], y + p[1] - 0.1, z + (Math.max(w, h) / 2) * Math.abs(Math.sin(PI * pose.flip)) + 0.16], { h: o.digit ?? 0.2, ink, ...s }); }),
  ];
}
/** A move from pose a to pose b over u: lift out, turn, set back. */
export function moving(a, b, u) {
  const e = clamp01(u); const lift = clamp01(Math.min(e / 0.22, (1 - e) / 0.22)); const t = ease(clamp01((e - 0.2) / 0.6));
  let dt = b.turns - a.turns; if (dt > 2) dt -= 4; if (dt < -2) dt += 4;
  return { pose: { turns: a.turns + dt * t, flip: lerp(a.flip, b.flip, t) }, lift };
}

// ---- the triangle socket -----------------------------------------------------------------------------------------------------
export const TRI_R = 0.58;
const TRI = [[-0.866, -0.5], [0.866, -0.5], [0, 1]];
/** A glass triangle with corners numbered by p (corner i at place p[i]), lying on a stone panel with the triangle cut in iron. */
export function triangle(id, x, p, o = {}) {
  const s = sh(o); const y = o.y ?? GROUND + 1.0; const z = SK.z; const R = TRI_R; const face = z + SK.D / 2 + 0.05;
  const pts = TRI.map(([u, v]) => [x + u * R, y + v * R]);
  return [
    { id: `${id}-panel`, kind: 'slab', material: 'stone', channel: 1, tint: PANEL, pos: [x, GROUND + 0.85, z], size: [1.7, 1.7, SK.D], g: 50, ...s },
    { id: `${id}-cut`, kind: 'tubes', material: 'iron', channel: 1, tint: '#2a2a2c', straight: true, paths: [[...pts, pts[0]].map(([a, b]) => [a, b, face + 0.01])], thick: 0.025, g: 40, float: 'the outline cut in the panel', ...s },
    { id: `${id}-glass`, kind: 'extrude', material: 'glass', channel: 2, tint: GLASS, pos: [x, y, face + 0.01], outline: TRI.map(([u, v]) => [u * (R - 0.05), v * (R - 0.05)]), depth: 0.05, bevel: 0.01, g: 90, float: 'the triangle laid in its outline', ...s },
    ...TRI.map((_, i) => { const [u, v] = TRI[p[i]]; return txt(`${id}-n${i}`, String(i), [x + u * (R - 0.24), y + v * (R - 0.24) - 0.08, face + 0.16], { h: 0.17, ink: o.ink ?? 'gold', ...s }); }),
  ];
}

// ---- the last, the sock and the shoe ---------------------------------------------------------------------------------------------
export const LAST = Object.freeze({ x: -3.3, y: GROUND + 1.25, z: 0.0, L: 1.5 });
/** A foot seen from the side, toe to the right, sole at 0: [[x, y]], 1.5 long. */
const FOOT = [[-0.7, 0], [0.62, 0], [0.75, 0.06], [0.78, 0.14], [0.66, 0.22], [0.3, 0.3], [-0.1, 0.46], [-0.35, 0.62], [-0.65, 0.62], [-0.78, 0.4], [-0.78, 0.14]];
const CLOG = [[-0.82, -0.08], [0.72, -0.08], [0.88, 0.02], [0.9, 0.16], [0.76, 0.28], [0.36, 0.36], [0.0, 0.34], [-0.4, 0.3], [-0.84, 0.3], [-0.86, 0.05]];
/** The last on its stand: a turned wooden post on a foot, the last cut from a plank on top. */
export function last(id, o = {}) {
  const s = sh(o); const { x, y, z } = LAST;
  return [
    { id: `${id}-stand`, kind: 'lathe', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x - 0.25, GROUND, z], profile: [[0, 0], [0.32, 0], [0.32, 0.06], [0.12, 0.12], [0.07, 0.2], [0.07, y - GROUND - 0.02], [0, y - GROUND - 0.02]], g: 60, ...s },
    { id: `${id}-foot`, kind: 'extrude', material: 'wood', channel: 1, tint: '#a07a4c', pos: [x, y, z - 0.2], outline: FOOT, depth: 0.4, bevel: 0.04, g: 90, ...s },
  ];
}
/** The sock: thread rings round the foot from the toe back to u (0 none, 1 on to the ankle). */
export function sock(id, u, o = {}) {
  const s = sh(o); const { x, y, z } = LAST; const n = 9; const k = Math.round(clamp01(u) * n); if (!k) return [];
  const xs = range(k).map((i) => lerp(0.62, -0.6, i / (n - 1)));
  const top = (fx) => { for (let i = 1; i < FOOT.length; i += 1) { const [a, b] = FOOT[i - 1]; const [c, d] = FOOT[i]; if ((a - fx) * (c - fx) <= 0 && a !== c) return lerp(b, d, (fx - a) / (c - a)); } return 0.5; };
  return [{ id: `${id}-sock`, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#c8d8e8', paths: xs.map((fx) => { const hgt = Math.max(0.12, top(fx)); return range(13).map((j) => { const a = (2 * PI * j) / 12; return [x + fx, y + hgt / 2 + (hgt / 2 + 0.03) * Math.cos(a), z + 0.24 * Math.sin(a)]; }); }), thick: 0.028, g: 40 * k, float: 'the sock pulled on the last', ...s }];
}
/** The clog, slid on from the toe: u 0 off (in front of the toe), 1 on. */
export function shoe(id, u, o = {}) {
  const s = sh(o); const { x, y, z } = LAST; const off = (1 - ease(clamp01(u))) * 1.6;
  if (u <= 0) return [];
  return [{ id: `${id}-shoe`, kind: 'extrude', material: 'wood', channel: 1, tint: '#4a2f1c', pos: [x + off, y, z - 0.28], outline: CLOG, depth: 0.56, bevel: 0.03, g: 80, float: 'the clog held on the last', ...s }];
}

// ---- the trays -------------------------------------------------------------------------------------------------------------------
export const TRAY = Object.freeze({ t: 0.48, gap: 0.08, h: 0.1, d: 0.34 });
export const trayW = (n) => n * TRAY.t + (n - 1) * TRAY.gap + 0.16;
/** A brass tray at x on the table top, holding upright glass tiles named by `names`; o.spill names a tile that fell out. */
export function tray(id, x, names, o = {}) {
  const s = sh(o); const n = names.length; const w = trayW(n); const y0 = (o.on ?? TBL.top) + 0.05; const z = o.z ?? TBL.z; const { t, d, h } = TRAY;
  const wall = 0.025;
  return [
    { id: `${id}-floor`, kind: 'slab', material: 'brass', channel: 1, tint: o.tint, pos: [x, y0 + 0.015, z], size: [w, 0.03, d], g: 40, ...s },
    { id: `${id}-front`, kind: 'slab', material: 'brass', channel: 1, tint: o.tint, pos: [x, y0 + h / 2, z + d / 2], size: [w, h, wall], g: 20, ...s },
    { id: `${id}-back`, kind: 'slab', material: 'brass', channel: 1, tint: o.tint, pos: [x, y0 + h / 2, z - d / 2], size: [w, h, wall], g: 20, ...s },
    ...names.flatMap((nm, i) => { const tx = x - w / 2 + 0.08 + t / 2 + i * (t + TRAY.gap); const ty = y0 + 0.08 + t / 2;
      return [
        { id: `${id}-tile${i}`, kind: 'slab', material: 'glass', channel: 2, tint: GLASS, pos: [tx, ty, z], size: [t, t, 0.05], g: 40, ...s },
        txt(`${id}-name${i}`, nm, [tx, ty - 0.07, z + 0.025 + 0.05 + 0.08], { h: 0.16, ink: o.inks?.[i] ?? 'gold', ...s }),
      ]; }),
  ];
}

// ---- the clock -----------------------------------------------------------------------------------------------------------------
export const CLK = Object.freeze({ x: -2.7, y: GROUND + 1.55, z: -0.2, r: 1.0 });
export const hourAt = (h, r = CLK.r * 0.8) => [CLK.x + r * Math.sin((2 * PI * h) / 12), CLK.y + r * Math.cos((2 * PI * h) / 12), CLK.z];
/** The dial on its column; lit(h) beads gold; the hand points at hour `hand` (a fraction while it moves). */
export function clock(id, lit, hand, o = {}) {
  const s = sh(o); const face = CLK.z + 0.06 + 0.02; const c = column(`${id}-col`, { foot: [CLK.x, GROUND, CLK.z - 0.1], height: CLK.y - CLK.r - GROUND - 0.03, radius: 0.16, floorY: GROUND });
  const on = range(12).filter((h) => lit(h)); const off = range(12).filter((h) => !lit(h));
  const tip = hourAt(hand, CLK.r * 0.58);
  return [
    ...c.pieces.map((p) => ({ ...p, ...s })),
    { id: `${id}-dial`, kind: 'disc', material: 'stone', channel: 1, tint: '#3d3934', pos: [CLK.x, CLK.y, CLK.z], radius: CLK.r, thick: 0.12, g: 160, ...s },
    ...range(12).map((h) => { const p = hourAt(h); return txt(`${id}-h${h}`, String(h), [p[0], p[1] - 0.08, face + 0.1], { h: 0.17, ink: lit(h) ? 'gold' : 'chalk', ...s }); }),
    ...(on.length ? [{ id: `${id}-on`, kind: 'spheres', material: 'gold', channel: 2, points: on.map((h) => { const p = hourAt(h, CLK.r * 0.6); return [p[0], p[1], face + 0.04]; }), radius: 0.06, g: 20 * on.length, float: 'beads set in the dial', ...s }] : []),
    ...(off.length ? [{ id: `${id}-off`, kind: 'spheres', material: 'glass', channel: 2, tint: '#6d7c84', points: off.map((h) => { const p = hourAt(h, CLK.r * 0.6); return [p[0], p[1], face + 0.04]; }), radius: 0.05, g: 14 * off.length, float: 'beads set in the dial', ...s }] : []),
    { id: `${id}-hand`, kind: 'bar', material: 'brass', channel: 1, a: [CLK.x, CLK.y, face + 0.09], b: [tip[0], tip[1], face + 0.09], thick: 0.035, g: 30, float: 'the hand on its pin', ...s },
  ];
}

// ---- the die and the cup ---------------------------------------------------------------------------------------------------------
export const DIE = Object.freeze({ x: -3.4, z: 0.0, a: 0.62 });
/** The cup: a brass beaker turned with a wall (up the outside, down the inside) on the table. */
export function cup(id, o = {}) {
  const s = sh(o); const r = 0.36; const H = 0.5;
  return { id: `${id}-cup`, kind: 'lathe', material: 'brass', channel: 1, pos: [DIE.x, TBL.top + 0.05, DIE.z], profile: [[0, 0], [r - 0.04, 0], [r, 0.04], [r + 0.03, H], [r - 0.02, H], [r - 0.05, 0.06], [0, 0.06]], g: 80, ...s };
}
/** Where the die's centre sits: on the cup's rim. */
export const DIE_C = Object.freeze([DIE.x, TBL.top + 0.05 + 0.5 + DIE.a / 2 + 0.05, DIE.z]);
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// face normals: up 1, front 2, right 3 (opposites 6, 5, 4: each pair sums to seven)
const FACES = [[[0, 1, 0], 1], [[0, 0, 1], 2], [[1, 0, 0], 3], [[-1, 0, 0], 4], [[0, 0, -1], 5], [[0, -1, 0], 6]];
/** The die turned by `spin` about the vertical axis (the stabiliser of its top face). */
export function die(id, spin = 0, o = {}) {
  const s = sh(o); const a = DIE.a; const half = a / 2 + 0.05; const q = a * 0.27; const r = [0, spin, 0];
  const pts = FACES.flatMap(([nrm, k]) => PIPS[k].map(([u, v]) => {
    const local = nrm[1] ? [u * q, 0, v * q] : nrm[2] ? [u * q, v * q, 0] : [0, v * q, u * q];
    return rot3(local.map((c, d) => c + nrm[d] * (half + 0.005)), r).map((c, d) => c + DIE_C[d]);
  }));
  return [
    { id: `${id}-die`, kind: 'slab', material: 'stone', channel: 1, tint: '#d8d2c4', pos: [...DIE_C], size: [a, a, a], rot: r, g: 120, ...s },
    { id: `${id}-pips`, kind: 'spheres', material: 'gold', channel: 2, tint: '#7a1f12', points: pts, radius: 0.045, g: 6 * pts.length, float: 'pips set in the die', ...s },
  ];
}

// ---- the turntable (dive 1) --------------------------------------------------------------------------------------------------------
export const TT = Object.freeze({ x: -0.9, z: 0.35, plinth: GROUND + 0.75, r: 0.85, ring: 0.5, bead: 0.11 });
export const TT_TOP = TT.plinth + 0.05 + 0.2;
/** The plinth, the swivel foot and the brass tray of the turntable. */
export function turntable(id, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [TT.x, (GROUND + TT.plinth) / 2, TT.z], size: [1.2, TT.plinth - GROUND, 1.2], g: 80, ...s },
    { id: `${id}-tray`, kind: 'lathe', material: 'brass', channel: 1, pos: [TT.x, TT.plinth + 0.05, TT.z], profile: [[0, 0], [0.22, 0], [0.18, 0.1], [0.18, 0.14], [TT.r, 0.15], [TT.r + 0.02, 0.22], [TT.r - 0.03, 0.22], [TT.r - 0.04, 0.19], [0, 0.19]], g: 140, ...s },
  ];
}
/** Bead i of a necklace of four at angle a (a = turn of the table): its centre. */
export const beadAt = (i, a, c = [TT.x, TT_TOP - 0.01 + TT.bead, TT.z], R = TT.ring) => [c[0] + R * Math.cos(a + (PI / 2) * i - PI / 2), c[1], c[2] + R * Math.sin(a + (PI / 2) * i - PI / 2) * 0.999];
/** Four glass beads on a thread ring lying on the table, turned by a; colours b[i] (0 clear, 1 blue). */
export function necklace(id, b, a, o = {}) {
  const s = sh(o); const c = o.c ?? [TT.x, TT_TOP - 0.01 + TT.bead, TT.z]; const R = o.R ?? TT.ring; const rad = o.bead ?? TT.bead;
  const at = (i) => beadAt(i, a, c, R); const W = [0, 1, 2, 3].filter((i) => !b[i]); const Bl = [0, 1, 2, 3].filter((i) => b[i]);
  return [
    { id: `${id}-cord`, kind: 'ring', material: 'thread', channel: 2, tint: '#c8a464', pos: [c[0], c[1] - rad * 0.6, c[2]], rot: [PI / 2, 0, 0], radius: R, thick: 0.014, g: 30, float: 'the cord of the necklace', ...s },
    ...(W.length ? [{ id: `${id}-clear`, kind: 'spheres', material: 'glass', channel: 2, tint: '#eef6f8', points: W.map(at), radius: rad, g: 14 * W.length, float: 'beads threaded on the cord', ...s }] : []),
    ...(Bl.length ? [{ id: `${id}-blue`, kind: 'spheres', material: 'glass', channel: 2, tint: BLUE, points: Bl.map(at), radius: rad, g: 14 * Bl.length, float: 'beads threaded on the cord', ...s }] : []),
  ];
}
/** The pegboard: a wooden board on two legs, a peg for each of the sixteen colourings, one column per orbit. */
export const PEG = Object.freeze({ x: -3.6, y: GROUND + 1.75, z: -0.4, w: 3.2, h: 2.2, dx: 0.52, dy: 0.5 });
export const pegAt = (col, row, cols = 6) => [PEG.x + (col - (cols - 1) / 2) * PEG.dx, PEG.y + 0.55 - row * PEG.dy, PEG.z + 0.05 + 0.03 + 0.06];
export function pegboard(id, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [PEG.x, PEG.y, PEG.z], size: [PEG.w, PEG.h, 0.06], g: 120, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3220', a: [PEG.x + k * (PEG.w / 2 - 0.15), GROUND, PEG.z - 0.08], b: [PEG.x + k * (PEG.w / 2 - 0.15), PEG.y - PEG.h / 2 + 0.02, PEG.z - 0.08], thick: 0.06, g: 16, ...s })),
  ];
}
/** A small necklace hung upright on its peg: four beads round a thread ring, colours b, its cord on the peg. */
export function hung(id, at, b, o = {}) {
  const s = sh(o); const R = 0.15; const rad = 0.055; const pts = (sel) => [0, 1, 2, 3].filter(sel).map((i) => { const a = (PI / 2) * i - PI / 2; return [at[0] + R * Math.cos(a), at[1] + R * Math.sin(a), at[2]]; });
  const W = pts((i) => !b[i]); const Bl = pts((i) => b[i]);
  return [
    { id: `${id}-cord`, kind: 'ring', material: 'thread', channel: 2, tint: o.lit ? '#ffd36b' : '#c8a464', pos: at, radius: R, thick: o.lit ? 0.02 : 0.012, g: 20, float: 'a necklace hung on its peg', ...s },
    ...(W.length ? [{ id: `${id}-clear`, kind: 'spheres', material: 'glass', channel: 2, tint: '#eef6f8', points: W, radius: rad, g: 6 * W.length, float: 'beads on a hung necklace', ...s }] : []),
    ...(Bl.length ? [{ id: `${id}-blue`, kind: 'spheres', material: 'glass', channel: 2, tint: BLUE, points: Bl, radius: rad, g: 6 * Bl.length, float: 'beads on a hung necklace', ...s }] : []),
  ];
}

// ---- the music box (dive 2) ---------------------------------------------------------------------------------------------------------
export const STRIP = Object.freeze({ x: -2.6, y: GROUND + 1.95, z: -1.05, w: 3.0, h: 0.9, dt: 0.5, dp: 0.06 });
/** Where a hole for note j of n at pitch p sits on strip number `row` (0 at the top) of `rows`. */
export function holeAt(j, n, p, row = 0, rows = 1, o = {}) {
  const h = o.h ?? STRIP.h; const dp = o.dp ?? STRIP.dp; const y = (o.y ?? STRIP.y) + ((rows - 1) / 2 - row) * (h + 0.12);
  return [STRIP.x + (j - (n - 1) / 2) * STRIP.dt, y + (p - 60) * dp, STRIP.z + 0.05 + 0.012];
}
/** The brass frame on two legs holding `rows` paper strips, each strip's holes from its pitches; brass rules for the mirrors. */
export function frame(id, rows, o = {}) {
  const s = sh(o); const n = rows.length; const h = o.h ?? STRIP.h; const H = n * (h + 0.12) + 0.14; const W = STRIP.w + 0.3; const zf = STRIP.z - 0.06;
  const cy = o.y ?? STRIP.y; const fy0 = cy - H / 2; const fy1 = cy + H / 2;
  const out = [
    { id: `${id}-frame`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[STRIP.x - W / 2, fy0, zf], [STRIP.x + W / 2, fy0, zf], [STRIP.x + W / 2, fy1, zf], [STRIP.x - W / 2, fy1, zf], [STRIP.x - W / 2, fy0, zf]]], thick: 0.04, g: 80, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', channel: 1, a: [STRIP.x + k * W / 2, GROUND, zf], b: [STRIP.x + k * W / 2, fy0, zf], thick: 0.04, g: 20, ...s })),
  ];
  rows.forEach((ps, r) => {
    const y = cy + ((n - 1) / 2 - r) * (h + 0.12);
    out.push({ id: `${id}-strip${r}`, kind: 'band', material: 'wax', channel: 1, tint: '#d8c9a4', path: [[STRIP.x - STRIP.w / 2, y, STRIP.z], [STRIP.x + STRIP.w / 2, y, STRIP.z]], width: h, g: 120, float: 'the strip held in its frame', ...s });
    if (ps.length) out.push({ id: `${id}-holes${r}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1c1a18', points: ps.map((p, j) => holeAt(j, ps.length, p, r, n, o)), radius: 0.055, g: 10 * ps.length, float: 'holes punched in the strip', ...s });
    if (o.axis) out.push({ id: `${id}-axis${r}`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[STRIP.x - STRIP.w / 2, y, STRIP.z + 0.07], [STRIP.x + STRIP.w / 2, y, STRIP.z + 0.07]]], thick: 0.012, g: 30, float: 'the rule for pitch 60 on the strip', ...s });
  });
  if (o.mid) out.push({ id: `${id}-mid`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[STRIP.x, fy0, STRIP.z + 0.07], [STRIP.x, fy1, STRIP.z + 0.07]]], thick: 0.014, g: 30, float: 'the rule at the middle of time', ...s });
  return out;
}
/** The hand-crank music box on the table at x: brass case, iron comb with tuned teeth, a crank. */
export const MB = Object.freeze({ x: -1.4, z: 0.1, w: 0.7, h: 0.32, d: 0.5 });
export function musicBox(id, crank = 0, o = {}) {
  const s = sh(o); const { x, z, w, h, d } = MB; const y0 = TBL.top + 0.05; const ax = [x + w / 2 + 0.05, y0 + h * 0.6, z];
  const end = [ax[0] + 0.06, ax[1] + 0.18 * Math.cos(crank), ax[2] + 0.18 * Math.sin(crank)];
  return [
    { id: `${id}-case`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y0 + h / 2, z], size: [w, h, d], g: 80, ...s },
    { id: `${id}-comb`, kind: 'extrude', material: 'iron', channel: 1, tint: '#9aa3ab', pos: [x - w / 2 + 0.05, y0 + h + 0.05, z + d / 2 - 0.02], rot: [-PI / 2, 0, 0], outline: [[0, 0], [w - 0.1, 0], [w - 0.1, 0.08], ...range(15).flatMap((k) => { const xx = w - 0.1 - (k + 0.5) * ((w - 0.1) / 15); const L = 0.08 + 0.18 * (k / 14); return [[xx + 0.012, 0.08], [xx + 0.012, L], [xx - 0.012, L], [xx - 0.012, 0.08]]; }), [0, 0.08]], depth: 0.02, bevel: 0.002, g: 60, ...s },
    { id: `${id}-axle`, kind: 'bar', material: 'brass', channel: 1, a: [x + w / 2 + 0.05, ax[1], z], b: ax.map((c, i) => (i === 0 ? c + 0.06 : c)), thick: 0.025, g: 8, ...s },
    { id: `${id}-crank`, kind: 'bar', material: 'brass', channel: 1, a: [ax[0] + 0.06, ax[1], ax[2]], b: end, thick: 0.025, g: 10, float: 'the crank on its axle', ...s },
  ];
}
