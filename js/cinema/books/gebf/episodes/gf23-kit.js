/**
 * Station gf23 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf22's kit (and through it the slate, plaques, kerbs, the floor
 * and the stone table), read-only.
 *   the sand floor: a bed of sand (an earth slab) laid on the stone floor; the plane of the isometries is its top. A footprint is a
 *     plaster cast (chalk) of a left foot lying on the sand, the way prints in sand are cast: its image under a move is another cast.
 *   a mirror: an upright pane of glass standing in a wooden sill on the sand, its line traced in chalk on the sand (a kaleidoscope's
 *     mirrors are panes set at an angle; here they stand apart on the floor). A peg is a turned brass peg pushed into the sand.
 *   the pin plates: an upright brass plate on a stone pedestal with pins on its face in a lattice (a geoboard's pegs in brass, in
 *     square or triangular order); in front, a glass disc that turns on the centre pin carries gold copies of the pins, and its brass
 *     index arm shows the angle; a copy that misses is red. The trace dial: a stone dial with a brass needle on a column.
 *   the cloth: a woven cloth (warp and weft threads) on the stone table, printed with gold thread marks; it folds over its hinge lines.
 *   the ledger: an upright wooden board on two legs; each row a signature, a brass rail two coins long (two coin rings mark the budget)
 *     and gold strips laid on the rail, one per feature, as long as its price; an overspend runs past the rail in rust-red iron.
 *   the walls of patterns: upright stone panels on a stone ledge (a chessboard, a honeycomb, running-bond brick), mirrors drawn as
 *     brass rods, rotation centres as gold studs (on mirrors) and red studs (off every mirror).
 * Words stand beside the things on kerbs, plaques, the ledger's margin or the slate, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, sh, table, TBL } from './gf22-kit.js';
import { column } from '../../../../core/cinema/props.js';
import { ccw } from '../../../../core/gebf/gf23-cinema.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, sh, table, TBL, column };
const PI = Math.PI;
export const RED = '#b8402a'; export const PLASTER = '#ece4d2'; export const MOVED = '#e2c46a'; export const GLASS = '#cfe6ee';

// ---- the sand floor and the casts -------------------------------------------------------------------------------------------------
export const SAND = Object.freeze({ x: -2.3, z: 0.0, w: 6.2, d: 3.4, top: GROUND + 0.1, ox: -1.2, oz: 0.2 });
/** A plane point (u, v) on the sand: v runs away from the viewer. */
export const onSand = ([u, v], h = 0) => [SAND.ox + u, SAND.top + h, SAND.oz - v];
export function sand(id, o = {}) {
  return { id: `${id}-sand`, kind: 'slab', material: 'earth', channel: 1, tint: '#c9b083', pos: [SAND.x, GROUND + 0.025, SAND.z], size: [SAND.w, 0.05, SAND.d], g: 200, k: 0.5, ...sh(o) };
}
/** A plaster cast of a footprint lying on the sand: pts are its outline in plane units (already moved). */
export function cast(id, pts, o = {}) {
  // o.pivot (a plane point) and o.turn (radians, anticlockwise in the plane): the cast drawn turned about the pivot by the body's own
  // rotation, so a turning cast keeps one outline (its geometry is built once, not every frame).
  const c = o.pivot ?? [0, 0]; const out = ccw(pts.map(([u, v]) => [u - c[0], v - c[1]]));
  return { id: `${id}-cast`, kind: 'extrude', material: o.material ?? 'chalk', channel: o.channel ?? 2, tint: o.tint ?? PLASTER, pos: [SAND.ox + c[0], SAND.top + (o.depth ?? 0.035) / 2 + 0.004, SAND.oz - c[1]], rot: [-PI / 2, 0, o.turn ?? 0], outline: out, depth: o.depth ?? 0.035, bevel: 0.008, g: 60, ...sh(o) };
}
/** A chalk line traced on the sand from a to b (plane points). */
export const chalkLine = (id, a, b, o = {}) => ({ id: `${id}-line`, kind: 'tubes', material: 'chalk', channel: 1, tint: o.tint ?? '#f2ece0', straight: true, paths: [[onSand(a, 0.012), onSand(b, 0.012)]], thick: 0.014, g: 30, float: 'a line traced on the sand', ...sh(o) });
/** An upright mirror on the line from a to b (plane points): a glass pane in a wooden sill, its line in chalk beneath. */
export function mirror(id, a, b, o = {}) {
  const A = onSand(a); const B = onSand(b); const L = Math.hypot(B[0] - A[0], B[2] - A[2]); const ry = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const c = [(A[0] + B[0]) / 2, 0, (A[2] + B[2]) / 2]; const H = o.H ?? 0.45; const s = sh(o);
  return [
    { id: `${id}-sill`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [c[0], SAND.top + 0.035, c[2]], size: [L + 0.08, 0.07, 0.12], rot: [0, ry, 0], g: 30, ...s },
    { id: `${id}-pane`, kind: 'slab', material: 'glass', channel: 2, tint: GLASS, pos: [c[0], SAND.top + 0.07 + H / 2, c[2]], size: [L, H, 0.03], rot: [0, ry, 0], g: 90, ...s },
  ];
}
/** A turned brass peg pushed into the sand at plane point p. */
export const peg = (id, p, o = {}) => { const [x, y, z] = onSand(p); return { id: `${id}-peg`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, y, z], profile: [[0, 0], [0.05, 0], [0.05, 0.18], [0.08, 0.2], [0.08, 0.25], [0, 0.26]], g: 30, ...sh(o) }; };
/** A brass rule lying on the sand from a to b with a tick at each unit. */
export function rule(id, a, b, o = {}) {
  const A = onSand(a, 0.02); const B = onSand(b, 0.02); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]));
  const ticks = range(n + 1).map((k) => { const u = n ? k / n : 0; const p = A.map((x, i) => x + (B[i] - x) * u); return [[p[0], p[1], p[2] - 0.07], [p[0], p[1], p[2] + 0.07]]; });
  return [
    { id: `${id}-rule`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[A, B]], thick: 0.03, g: 40, float: 'a brass rule lying on the sand', ...sh(o) },
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: ticks, thick: 0.018, g: 30, float: 'ticks cut on the rule', ...sh(o) },
  ];
}

// ---- the pin plates --------------------------------------------------------------------------------------------------------------
export const PL = Object.freeze({ y: GROUND + 1.55, z: -0.3, sc: 0.36, R: 2.1, W: 2.0, xs: Object.freeze([-4.0, -1.0]) });
const plateFace = PL.z + 0.04 + 0.05;
/** The pedestal and the plate (brass, upright), with its pins (the lattice points within the plate's square). */
export function plate(id, x, pins, o = {}) {
  const s = sh(o); const half = PL.W / 2; const ped = PL.y - half - 0.02;
  const pts = pins.filter(([u, v]) => Math.abs(u * PL.sc) < half - 0.08 && Math.abs(v * PL.sc) < half - 0.08).map(([u, v]) => [x + u * PL.sc, PL.y + v * PL.sc, plateFace + 0.03]);
  return [
    { id: `${id}-ped`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (GROUND + ped) / 2, PL.z], size: [0.5, ped - GROUND, 0.4], g: 40, ...s },
    { id: `${id}-plate`, kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a2a', pos: [x, PL.y, PL.z], size: [PL.W, PL.W, 0.08], g: 120, ...s },
    { id: `${id}-pins`, kind: 'spheres', material: 'brass', channel: 1, tint: '#e0c070', points: pts, radius: 0.045, g: 6 * pts.length, float: 'pins set in the plate', ...s },
  ];
}
/** The glass disc turned by angle a, its gold copies of the pins (red where they miss once it rests), and its index arm. */
export function disc(id, x, pins, a, on, o = {}) {
  const s = sh(o); const r = PL.R * PL.sc + 0.1; const z = plateFace + 0.07; const C = Math.cos(a); const S = Math.sin(a);
  const at = ([u, v]) => [x + PL.sc * (C * u - S * v), PL.y + PL.sc * (S * u + C * v), z + 0.05];
  const hit = pins.filter((_, i) => !on || on[i]); const miss = on ? pins.filter((_, i) => !on[i]) : [];
  return [
    { id: `${id}-disc`, kind: 'extrude', material: 'glass', channel: 2, tint: GLASS, pos: [x, PL.y, z - 0.01], outline: range(32).map((k) => [r * Math.cos((2 * PI * k) / 32), r * Math.sin((2 * PI * k) / 32)]), depth: 0.02, bevel: 0.004, g: 60, float: 'the disc turns on the centre pin', ...s },
    ...(hit.length ? [{ id: `${id}-hit`, kind: 'spheres', material: 'gold', channel: 2, points: hit.map(at), radius: 0.05, g: 6 * hit.length, float: 'pins set in the turning disc', ...s }] : []),
    ...(miss.length ? [{ id: `${id}-miss`, kind: 'spheres', material: 'stone', channel: 2, tint: RED, points: miss.map(at), radius: 0.055, g: 6 * miss.length, float: 'pins set in the turning disc', ...s }] : []),
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, PL.y, z + 0.03], b: [x + (r + 0.12) * C, PL.y + (r + 0.12) * S, z + 0.03], thick: 0.03, g: 16, float: 'the index arm fixed to the disc', ...s },
  ];
}
/** The trace dial at x: a stone dial on a column, marks −2..2 along its upper half, the brass needle at the value. */
export const DIAL = Object.freeze({ y: GROUND + 1.0, z: 0.25, r: 0.42 });
export function dial(id, x, value, o = {}) {
  const s = sh(o); const ang = (v) => PI - (PI * (v + 2)) / 4; const face = DIAL.z + 0.04 + 0.03;
  const col = column(`${id}-col`, { foot: [x, GROUND, DIAL.z - 0.05], height: DIAL.y - DIAL.r - GROUND - 0.02, radius: 0.1, floorY: GROUND });
  const tip = [x + 0.34 * Math.cos(ang(value)), DIAL.y + 0.34 * Math.sin(ang(value)), face + 0.06];
  return [
    ...col.pieces.map((p) => ({ ...p, ...s })),
    { id: `${id}-face`, kind: 'disc', material: 'stone', channel: 1, tint: '#3d3934', pos: [x, DIAL.y, DIAL.z], radius: DIAL.r, thick: 0.08, g: 80, ...s },
    ...[-2, -1, 0, 1, 2].map((v) => txt(`${id}-m${v + 2}`, String(v), [x + 0.3 * Math.cos(ang(v)), DIAL.y + 0.3 * Math.sin(ang(v)) - 0.07, face + 0.12], { h: 0.15, ink: 'chalk', ...s })),
    { id: `${id}-needle`, kind: 'bar', material: 'brass', channel: 1, a: [x, DIAL.y, face + 0.06], b: tip, thick: 0.025, g: 16, float: 'the needle on its pin', ...s },
  ];
}

// ---- the cloth ------------------------------------------------------------------------------------------------------------------
export const CL = Object.freeze({ x: -2.7, z: 0.1, W: 2.4, D: 1.6, n: 37 });
/** Fold a point of the cloth (world): first the right half over the line x = CL.x by f1 (0..1), then the near half back over z = CL.z by f2. */
export function folded([x, y, z], f1, f2) {
  let p = [x, y, z];
  if (p[0] > CL.x) { const a = PI * f1; const d = p[0] - CL.x; p = [CL.x + d * Math.cos(a), p[1] + d * Math.sin(a) + 0.012 * Math.min(1, f1 * 4), p[2]]; }
  if (p[2] > CL.z) { const b = PI * f2; const d = p[2] - CL.z; p = [p[0], p[1] + d * Math.sin(b) + 0.024 * Math.min(1, f2 * 4), CL.z + d * Math.cos(b)]; }
  return p;
}
/** The woven cloth on a surface at height y0, folded by f1, f2; marks: [[u, v]...] outlines of the gold printed marks (cloth units). */
export function cloth(id, y0, f1, f2, marks, o = {}) {
  const s = sh(o); const { x, z, W, D, n } = CL; const fx = (u) => x - W / 2 + u * W; const fz = (v) => z - D / 2 + v * D;
  const line = (pts) => pts.map((p) => folded(p, f1, f2));
  const warp = range(n).map((i) => line(range(n).map((j) => [fx(i / (n - 1)), y0 + 0.01 + 0.004 * ((i + j) % 2), fz(j / (n - 1))])));
  const weft = range(n).map((j) => line(range(n).map((i) => [fx(i / (n - 1)), y0 + 0.01 + 0.004 * ((i + j + 1) % 2), fz(j / (n - 1))])));
  return [
    { id: `${id}-warp`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d8cfb8', paths: warp, thick: 0.012, g: 200, float: 'the cloth lying on the table', ...s },
    { id: `${id}-weft`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c4b89c', paths: weft, thick: 0.012, g: 200, float: 'the cloth lying on the table', ...s },
    { id: `${id}-marks`, kind: 'tubes', material: 'thread', channel: 2, tint: '#8a2a1e', straight: true, paths: marks.map((m) => line(m.map(([u, v]) => [x + u, y0 + 0.045, z - v]))), thick: 0.04, g: 30 * marks.length, float: 'marks printed on the cloth', ...s },
  ];
}

// ---- the ledger -----------------------------------------------------------------------------------------------------------------
export const LG = Object.freeze({ x: -2.3, y: GROUND + 1.6, z: -0.6, W: 4.6, rowH: 0.42, coin: 1.05, rail0: -1.35 });
/** The board for n rows, its legs on the floor. */
export function ledgerBoard(id, n, o = {}) {
  const s = sh(o); const H = n * LG.rowH + 0.3; const y = LG.y; const bot = y - H / 2;
  return [
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3220', pos: [LG.x, y, LG.z], size: [LG.W, H, 0.06], g: 120, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#3d2a1a', a: [LG.x + k * (LG.W / 2 - 0.2), GROUND, LG.z - 0.06], b: [LG.x + k * (LG.W / 2 - 0.2), bot + 0.02, LG.z - 0.06], thick: 0.06, g: 16, ...s })),
  ];
}
export const rowY = (i, n) => LG.y + ((n - 1) / 2 - i) * LG.rowH;
const LFACE = LG.z + 0.03 + 0.05;
/** Row i of n: the signature, the rail of two coins, the gold strips (fill 0..1 of the strips laid), and the total. */
export function ledgerRow(id, i, n, sig, parts, total, fill = 1, o = {}) {
  const s = sh(o); const y = rowY(i, n); const x0 = LG.x + LG.rail0; const U = LG.coin; const z = LFACE + 0.02;
  let x = x0; let sum = 0; const strips = [];
  parts.forEach((p, k) => {
    const shown = clamp01(fill * parts.length - k); if (shown <= 0) return;
    const w = p.c * U * shown; const over = Math.max(0, x + w - (x0 + 2 * U)); const inside = w - over;
    if (inside > 0.005) strips.push({ id: `${id}-s${k}`, kind: 'slab', material: 'gold', channel: 2, pos: [x + inside / 2, y, z + 0.03], size: [Math.max(0.01, inside - 0.03), 0.2, 0.04], g: 16, float: 'a strip laid on the rail', ...s });
    if (over > 0.005) strips.push({ id: `${id}-o${k}`, kind: 'slab', material: 'iron', channel: 2, tint: RED, pos: [x + inside + over / 2, y, z + 0.03], size: [Math.max(0.01, over - 0.03), 0.2, 0.04], g: 16, float: 'a strip laid past the rail', ...s });
    x += p.c * U; sum += p.c;
  });
  return [
    { ...txt(`${id}-sig`, sig, [LG.x - LG.W / 2 + 0.55, y - 0.07, LFACE + 0.07], { h: 0.17, ink: 'gold', ...s }), g: 90 },
    { id: `${id}-rail`, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: [[[x0, y - 0.13, z], [x0 + 2 * U, y - 0.13, z]], [[x0, y - 0.15, z], [x0, y + 0.15, z]], [[x0 + U, y - 0.15, z], [x0 + U, y + 0.15, z]], [[x0 + 2 * U, y - 0.15, z], [x0 + 2 * U, y + 0.15, z]]], thick: 0.02, g: 70, float: 'a brass rail fixed to the board', ...s },
    ...strips,
    ...(fill >= 1 ? [{ ...txt(`${id}-sum`, total, [LG.x + LG.W / 2 - 0.55, y - 0.07, LFACE + 0.07], { h: 0.15, ink: Math.abs(sum - 2) < 1e-9 ? 'gold' : 'rust', ...s }), g: 80 }] : []),
  ];
}

// ---- the walls of patterns --------------------------------------------------------------------------------------------------------
export const PW = Object.freeze({ y: GROUND + 1.4, z: -0.4, s: 1.7, xs: Object.freeze([-4.3, -2.4, -0.5]) });
const PFACE = PW.z + 0.03 + 0.05;
/** The stone ledge and one upright panel at x. */
export function panel(id, x, o = {}) {
  const s = sh(o); const bot = PW.y - PW.s / 2;
  return [
    { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#2f2c29', pos: [x, PW.y, PW.z], size: [PW.s + 0.12, PW.s + 0.12, 0.06], g: 60, ...s },
    { id: `${id}-foot`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (GROUND + bot - 0.06) / 2, PW.z], size: [0.6, bot - 0.06 - GROUND, 0.3], g: 30, ...s },
  ];
}
/** A pattern's tiles on the panel at x: rects [[u, v, w, h, tint]] in panel units (−1..1 across). */
export function tiles(id, x, rects, o = {}) {
  const k = PW.s / 2;
  return rects.map(([u, v, w, h, tint], i) => ({ id: `${id}-t${i}`, kind: 'slab', material: o.material ?? 'stone', channel: 2, tint, pos: [x + u * k, PW.y + v * k, PFACE + 0.02 + (o.dz ?? 0)], size: [w * k, h * k, 0.03], g: 10, ...sh(o) }));
}
/** Outlined cells (hexagons) on the panel: polys in panel units. */
export const outlines = (id, x, polys, o = {}) => ({ id: `${id}-cells`, kind: 'tubes', material: 'brass', channel: 2, tint: o.tint ?? '#c9a24a', straight: true, paths: polys.map((p) => [...p, p[0]].map(([u, v]) => [x + u * PW.s / 2, PW.y + v * PW.s / 2, PFACE + 0.02])), thick: 0.022, g: 20 * polys.length, float: 'cells set in the panel', ...sh(o) });
/** Mirror rods across the panel (segments in panel units) and centre studs (gold on mirrors, red off them). */
export function marks(id, x, rods, on, off, o = {}) {
  const P = ([u, v], dz) => [x + (u * PW.s) / 2, PW.y + (v * PW.s) / 2, PFACE + dz];
  return [
    ...(rods.length ? [{ id: `${id}-rods`, kind: 'tubes', material: 'brass', channel: 3, tint: '#f0d080', straight: true, paths: rods.map(([a, b]) => [P(a, 0.14), P(b, 0.14)]), thick: 0.018, g: 40 + 20 * rods.length, float: 'mirror rods laid on the panel', ...sh(o) }] : []),
    ...(on.length ? [{ id: `${id}-on`, kind: 'spheres', material: 'gold', channel: 3, points: on.map((p) => P(p, 0.17)), radius: 0.045, g: 6 * on.length, float: 'studs set on the mirrors', ...sh(o) }] : []),
    ...(off.length ? [{ id: `${id}-off`, kind: 'spheres', material: 'stone', channel: 3, tint: RED, points: off.map((p) => P(p, 0.17)), radius: 0.05, g: 6 * off.length, float: 'studs set off the mirrors', ...sh(o) }] : []),
  ];
}
