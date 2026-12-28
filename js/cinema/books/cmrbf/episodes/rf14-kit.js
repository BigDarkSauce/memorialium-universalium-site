/**
 * Station rf14 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf13's kits (read only:
 * floor, slates, text, the upright board and its plots, rf12's pegboard with its salt and heaps, rf04's wooden figures, rf01's
 * stone plates, props.lantern and props.column). New here, each built as the real thing is (sources in the films' credits):
 * - a shallow stone tray of 36 compartments holding every ordered pair of two dice, each die a stone cube with gold pips laid
 *   out as real dice are (opposite faces summing to seven; only the top face shows), the first die red-brown, the second slate;
 * - a wax fence: a strip of wax standing on the tray's floor round the pairs of an event (a closed band);
 * - a beam balance for a distribution: a stone foot, a brass post with an iron knife edge, a brass beam with iron ticks at the
 *   values, and stone weights hung on brass wires at each tick, each weight as tall as its probability; the beam rests on
 *   the knife at the fulcrum and tilts by the computed torque about it;
 * - a ring of wooden figures with a thread for every pair of them;
 * - stone arches standing as yes/no doors in a branching corridor, stone plates naming the rooms behind them, chalk lines on
 *   the floor for the corridor, and a lamp carried through;
 * - a low stone wall with lamps on it, fog (smoke grains) in front of a stone column, and a viewing pane with a smear.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash,
  pegboard, salt, heaps, marked, QB, qAt } from './rf12-kit.js';
import { figure } from './rf04-kit.js';
import { plate } from './rf01-kit.js';
import { lantern, column } from '../../../../core/cinema/props.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CHALK = 'a chalk line drawn freehand curves';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash,
  pegboard, salt, heaps, marked, QB, qAt, figure, plate, lantern, column };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- the dice tray ---------------------------------------------------------------------------------------------------------------
export const DT = Object.freeze({ cx: -3.6, cz: 0.35, P: 0.42, die: 0.1, base: 0.05, rim: 0.1 });
export const cellX = (a) => DT.cx + (a - 3.5) * DT.P;
export const cellZ = (b) => DT.cz + (b - 3.5) * DT.P;
const FLOOR_T = () => TOP + DT.base; // the tray floor's top
/** Pip offsets on a face of side 1 (centre 0), for 1 to 6, as real dice are laid out. */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** The stone tray: its floor and four rims. */
export function trayStone(id, o = {}) {
  const W = 6 * DT.P + 0.16; const y = TOP + DT.base / 2; const { cx, cz } = DT; const ry = TOP + DT.base + DT.rim / 2;
  return [
    { id: `${id}-floor`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [cx, y, cz], size: [W, DT.base, W], g: 120, ...sh(o) },
    { id: `${id}-rimB`, kind: 'slab', material: 'stone', channel: 1, tint: '#57514a', pos: [cx, ry, cz - W / 2 + 0.04], size: [W, DT.rim, 0.08], g: 30, ...sh(o) },
    { id: `${id}-rimF`, kind: 'slab', material: 'stone', channel: 1, tint: '#57514a', pos: [cx, ry, cz + W / 2 - 0.04], size: [W, DT.rim, 0.08], g: 30, ...sh(o) },
    { id: `${id}-rimL`, kind: 'slab', material: 'stone', channel: 1, tint: '#57514a', pos: [cx - W / 2 + 0.04, ry, cz], size: [0.08, DT.rim, W - 0.16], g: 30, ...sh(o) },
    { id: `${id}-rimR`, kind: 'slab', material: 'stone', channel: 1, tint: '#57514a', pos: [cx + W / 2 - 0.04, ry, cz], size: [0.08, DT.rim, W - 0.16], g: 30, ...sh(o) },
  ];
}
/**
 * The dice: pairs [{ a, b, x?, z?, lift?, alpha? }] (first die a, second b) as two stone cubes side by side with gold pips on
 * their top faces; x, z default to the pair's own compartment. A lifted pair rises (it is being taken off the tray).
 */
export function dice(id, pairs, o = {}) {
  const s = DT.die; const y0 = FLOOR_T(); const pieces = []; const pips = [];
  pairs.forEach((q, k) => {
    const x = q.x ?? cellX(q.a); const z = q.z ?? cellZ(q.b); const y = y0 + (q.lift ?? 0); const al = (o.alpha ?? 1) * (q.alpha ?? 1);
    if (al < 0.02) return;
    const faces = q.b === undefined ? [[q.a, 0]] : [[q.a, -0.056], [q.b, 0.056]];
    faces.forEach(([v, dx], i) => {
      pieces.push({ id: `${id}-p${k}-d${i}`, kind: 'slab', material: 'stone', channel: 2, tint: i ? '#a9bccb' : (o.load ? '#c8502a' : '#d2ab7e'), pos: [x + dx, y + s / 2, z], size: [s, s, s], g: Math.max(10, Math.ceil(90 / pairs.length)), ...sh(o), alpha: al });
      if (al > 0.5) for (const [u, w] of PIPS[v]) pips.push([x + dx + u * 0.026, y + s + 0.003, z + w * 0.026]);
    });
  });
  if (pips.length) pieces.push({ id: `${id}-pips`, float: 'dark pips set into the dice\'s top faces', kind: 'spheres', material: 'stone', tint: '#1c1816', channel: 3, points: pips, radius: 0.0105, g: Math.min(400, 2 * pips.length), ...sh(o) });
  return pieces;
}
/** All 36 pairs, each in its compartment. */
export const ALL = Object.freeze(range(36).map((i) => Object.freeze({ a: 1 + Math.floor(i / 6), b: 1 + (i % 6) })));
/** The tray's numerals: the first die's faces along the back rim, the second die's down the left. */
export function trayNumerals(id, o = {}) {
  const h = 0.13; const y = TOP + 0.24;
  return [
    txt(`${id}-first`, '1   2   3   4   5   6', [DT.cx, y, cellZ(1) - 0.5], { h: (DT.P / 4) / 0.6, ink: 'chalk', ...sh(o) }),
    ...range(6).map((j) => txt(`${id}-row${j}`, String(j + 1), [cellX(1) - 0.42, TOP + 0.1, cellZ(j + 1)], { h, ink: 'chalk', ...sh(o) })),
  ];
}
/** A closed loop through polygon vertices given in cell units (u along the first die, v along the second), corners chamfered. */
export function cellLoop(verts, c = 0.18) {
  const pts = []; const n = verts.length;
  verts.forEach((p, i) => {
    const a = verts[(i + n - 1) % n]; const b = verts[(i + 1) % n];
    const toA = [a[0] - p[0], a[1] - p[1]]; const la = Math.hypot(...toA); const toB = [b[0] - p[0], b[1] - p[1]]; const lb = Math.hypot(...toB);
    pts.push([p[0] + (toA[0] / la) * c, p[1] + (toA[1] / la) * c], [p[0] + (toB[0] / lb) * c, p[1] + (toB[1] / lb) * c]);
  });
  return pts;
}
/** A capsule loop round the cells from (u0, v0) to (u1, v1), radius r cells. */
export function capsule(u0, v0, u1, v1, r = 0.62) {
  const L = Math.hypot(u1 - u0, v1 - v0); const t = [(u1 - u0) / L, (v1 - v0) / L];
  const rot = (th) => [t[0] * Math.cos(th) - t[1] * Math.sin(th), t[0] * Math.sin(th) + t[1] * Math.cos(th)];
  const pts = [];
  for (let k = 0; k <= 8; k += 1) { const d = rot(Math.PI / 2 + (k / 8) * Math.PI); pts.push([u0 + r * d[0], v0 + r * d[1]]); }
  for (let k = 0; k <= 8; k += 1) { const d = rot(-Math.PI / 2 + (k / 8) * Math.PI); pts.push([u1 + r * d[0], v1 + r * d[1]]); }
  return pts;
}
/** A wax fence standing on the tray's floor along a closed loop in cell units. */
export function fence(id, loop, o = {}) {
  const y = FLOOR_T() + 0.045;
  return { id, float: 'a wax strip standing on the tray\'s floor', kind: 'band', material: 'wax', channel: 2, tint: o.tint ?? '#f0deb5', path: loop.map(([u, v]) => [cellX(u), y, cellZ(v)]), width: 0.09, closed: true, g: 120, ...sh(o) };
}
export const FENCES = Object.freeze({
  seven: capsule(1, 6, 6, 1, 0.355),
  firstSix: cellLoop([[5.62, 0.58], [6.4, 0.58], [6.4, 6.42], [5.62, 6.42]], 0.12),
  tenUp: cellLoop([[3.14, 6.36], [6.36, 6.36], [6.36, 3.14]], 0.2),
  elevenUp: cellLoop([[4.08, 6.36], [6.36, 6.36], [6.36, 4.08]], 0.2),
});

// ---- the beam balance for a distribution -----------------------------------------------------------------------------------------
export const BM = Object.freeze({ x: -3.6, y: TOP + 1.6, z: 0.25, drop: 0.32 });
/**
 * A beam carrying stone weights p at values v (scale s world units a unit), resting on the knife at value f. The tilt is the
 * computed torque Σ p (v − f), clamped; o.tie = [i, j] ties two weights with a red thread.
 */
export function beamBalance(id, values, ps, f, s, o = {}) {
  const { x, y, z, drop } = BM; const torque = values.reduce((a, v, i) => a + ps[i] * (v - f), 0);
  const tilt = o.tilt ?? -Math.max(-0.22, Math.min(0.22, 0.35 * torque)); const c = Math.cos(tilt); const sn = Math.sin(tilt);
  const on = (u, w = 0) => [x + u * c - w * sn, y + u * sn + w * c, z];
  const lo = (Math.min(...values) - f) * s - 0.16; const hi = (Math.max(...values) - f) * s + 0.16; const m = { ...sh(o) };
  const wts = values.map((v, i) => { const top = on((v - f) * s); const hw = Math.min(0.9, 0.06 + 1.1 * ps[i]); return { top, hw, bot: [top[0], top[1] - drop - hw, z] }; });
  return {
    tilt, torque,
    pieces: [
      { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#5a544c', pos: [x, TOP, z], profile: [[0, 0], [0.32, 0], [0.32, 0.06], [0.22, 0.1], [0.07, 0.14], [0, 0.14]], g: 40, ...m },
      { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.13, z], b: [x, y - 0.06, z], thick: 0.035, g: 24, ...m },
      { id: `${id}-knife`, kind: 'extrude', material: 'iron', channel: 1, pos: [x, y - 0.075, z], outline: [[-0.05, 0], [0.05, 0], [0, 0.075]], depth: 0.12, bevel: 0.002, g: 10, ...m },
      { id: `${id}-beam`, kind: 'extrude', material: 'brass', channel: 1, pos: [x, y, z], rot: [0, 0, tilt], outline: [[lo, 0], [hi, 0], [hi, 0.07], [lo, 0.07]], depth: 0.05, bevel: 0.008, g: 70, ...m },
      { id: `${id}-ticks`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: values.map((v) => { const u = (v - f) * s; return [on(u, 0.0).map((q, d) => (d === 2 ? q + 0.032 : q)), on(u, 0.07).map((q, d) => (d === 2 ? q + 0.032 : q))]; }), thick: 0.006, g: 30, float: 'iron ticks on the beam\'s face', ...m },
      ...wts.flatMap((w, i) => ps[i] < 1e-4 ? [] : [
        { id: `${id}-wire${i}`, kind: 'bar', material: 'brass', channel: 1, a: w.top, b: [w.top[0], w.top[1] - drop, z], thick: 0.008, g: 6, ...m },
        { id: `${id}-wt${i}`, kind: 'lathe', material: 'stone', channel: 2, tint: '#8a8276', pos: w.bot, profile: [[0, 0], [0.06, 0], [0.065, 0.01], [0.065, w.hw - 0.012], [0.05, w.hw], [0.012, w.hw], [0.012, w.hw + 0.004], [0, w.hw + 0.004]], g: 24, ...m },
      ]),
      ...(o.tie ? [{ id: `${id}-tie`, float: 'a thread tying two weights', kind: 'tubes', material: 'thread', channel: 3, tint: '#c8423a', paths: [[wts[o.tie[0]].bot.map((q, d) => (d === 1 ? q + wts[o.tie[0]].hw / 2 : d === 2 ? q + 0.07 : q)), wts[o.tie[1]].bot.map((q, d) => (d === 1 ? q + wts[o.tie[1]].hw / 2 : d === 2 ? q + 0.07 : q))]], thick: 0.01, g: 30, ...m }] : []),
    ],
    at: { value: (v) => on((v - f) * s), fulcrum: [x, y, z] },
  };
}

// ---- a ring of figures and the threads of their pairs ------------------------------------------------------------------------
export const RG = Object.freeze({ cx: -3.6, cz: 0.3, r: 1.3 });
export const ringAt = (i, n) => { const a = (2 * Math.PI * i) / n - Math.PI / 2; return [RG.cx + RG.r * Math.cos(a), TOP, RG.cz + 0.75 * RG.r * Math.sin(a)]; };
/** n figures in a ring and the first `pairs` threads (pair order: by the second person, then the first). */
export function ring(id, n, pairs, o = {}) {
  const head = (i) => { const p = ringAt(i, n); return [p[0], TOP + 0.27, p[2]]; }; const paths = [];
  for (let j = 1; j < n && paths.length < pairs; j += 1) for (let i = 0; i < j && paths.length < pairs; i += 1) paths.push([head(i), head(j)]);
  return [
    ...range(n).map((i) => figure(`${id}-f${i}`, ringAt(i, n), sh(o))),
    ...(paths.length ? [{ id: `${id}-threads`, float: 'threads strung between the figures\' heads', kind: 'tubes', material: 'thread', channel: 3, tint: o.tint ?? '#d8c08a', straight: true, paths, thick: 0.0028, g: Math.min(500, 2 * paths.length + 20), ...sh(o) }] : []),
    ...(o.gold ? [{ id: `${id}-pair`, float: 'one thread drawn in gold', kind: 'tubes', material: 'thread', channel: 3, tint: '#f0c050', straight: true, paths: [[head(o.gold[0]), head(o.gold[1])]], thick: 0.01, g: 30, ...sh(o) }] : []),
  ];
}

// ---- doors, rooms and the lamp carried through ----------------------------------------------------------------------------------------
/**
 * A stone arch standing at (x, z), built as a mason builds one: two jambs up to the springing, a ring of seven wedge stones
 * (voussoirs) round the opening, the middle one the keystone, standing a little proud. Stones touch; their bevels show the joints.
 * The opening is the same as before: half width 0.14, springing at 0.42.
 */
export function arch(id, x, z, o = {}) {
  const a = 0.14; const R = 0.25; const hd = 0.42; const N = 7; const KEY = 3; const pos = [x, TOP, z];
  const stone = (sid, outline, g, tint) => ({ id: sid, kind: 'extrude', material: 'stone', channel: 1, tint: tint ?? o.tint ?? '#a0978a', pos, outline, depth: 0.1, bevel: 0.007, g, ...sh(o) });
  const jamb = (sid, x0, x1) => stone(sid, [[x0, 0], [x1, 0], [x1, hd], [x0, hd]], 14);
  const wedge = (k) => {
    const t0 = Math.PI * (1 - k / N); const t1 = Math.PI * (1 - (k + 1) / N); const ro = k === KEY ? R + 0.035 : R;
    const at = (r, t) => [r * Math.cos(t), hd + r * Math.sin(t)];
    return stone(k === KEY ? `${id}-key` : `${id}-v${k}`, [at(a, t0), at(ro, t0), at(ro, (t0 + t1) / 2), at(ro, t1), at(a, t1), at(a, (t0 + t1) / 2)], 9, k === KEY ? (o.keyTint ?? '#b0a696') : undefined);
  };
  return [jamb(`${id}-jl`, -R, -a), jamb(`${id}-jr`, a, R), ...range(N).map(wedge)];
}
/** A chalk line on the floor along points [x, z]. */
export const floorLine = (id, pts, o = {}) => ({ id, float: 'chalk drawn on the floor', kind: 'tubes', smooth: SMOOTH_CHALK, material: 'chalk', channel: 1, tint: o.tint, paths: [pts.map(([x, z]) => [x, TOP + 0.006, z])], thick: o.thick ?? 0.008, g: 60, ...sh(o) });
/** A small lamp (props.lantern) carried along: standing at (x, z). */
export const walker = (id, x, z, o = {}) => lantern(id, { foot: [x, TOP, z], height: 0.32, ...sh(o) }).pieces;

// ---- the lantern wall, the fog and the shape behind it ---------------------------------------------------------------------------
export const LW = Object.freeze({ x0: -5.35, x1: -1.85, z: 0.75, h: 0.42, d: 0.22, colZ: -0.75 });
/** The low stone wall. */
export const wall = (id, o = {}) => [{ id: `${id}-stones`, kind: 'slab', material: 'stone', channel: 1, tint: '#4c4740', pos: [(LW.x0 + LW.x1) / 2, TOP + LW.h / 2, LW.z], size: [LW.x1 - LW.x0, LW.h, LW.d], g: 120, ...sh(o) }];
/** The x of lamp i of n spread along the wall. */
export const lampX = (i, n) => LW.x0 + 0.2 + ((LW.x1 - LW.x0 - 0.4) * (i + 0.5)) / n;
/** n lamps on the wall; each flame flickers by flick(i) (0..1); dim (0..1) lowers every flame together (the gust). */
export function lamps(id, n, flick, dim = 0, o = {}) {
  const hh = n > 8 ? 0.26 : 0.32; const out = []; const flames = [];
  for (let i = 0; i < n; i += 1) { const L = lantern(`${id}-l${i}`, { foot: [lampX(i, n), TOP + LW.h, LW.z], height: hh, ...sh(o) }); out.push(...L.pieces); flames.push([L.at.flame, (0.03 + 0.05 * flick(i)) * (1 - 0.8 * dim)]); }
  out.push({ id: `${id}-flames`, kind: 'cloud', material: 'fire', body: false, g: 30 * n + 20, k: 1.4, points: (j) => { const [p, fh] = flames[j % n]; const u = hash(j, 81); return [p[0] + (hash(j, 83) - 0.5) * 0.025 * (1 - u), p[1] + u * fh, p[2] + (hash(j, 85) - 0.5) * 0.02]; }, ...sh(o) });
  return out;
}
/** Fog: smoke grains in a bank between the wall and the column. */
export const fog = (id, o = {}) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: o.g ?? 900, k: o.k ?? 0.7, points: (j) => [LW.x0 + (LW.x1 - LW.x0) * hash(j, 91), TOP + 0.1 + 1.7 * hash(j, 93) ** 1.3, -0.35 + 0.6 * hash(j, 95)], ...sh(o) });
/** The shape behind the fog: a stone column. */
export const shape = (id, o = {}) => column(id, { foot: [-3.6, TOP, LW.colZ], height: 1.7, radius: 0.2, ...sh(o) }).pieces;
/** A viewing pane on two wooden feet in front of the wall, with a smear painted on its glass (smear 0..1). */
export function pane(id, x, smear, o = {}) {
  const z = LW.z + 0.45; const w = 0.9; const h = 0.7; const y0 = TOP + 0.12;
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3828', pos: [x + k * (w / 2 - 0.04), TOP + 0.03, z], size: [0.1, 0.06, 0.3], g: 12, ...sh(o) })),
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x + k * (w / 2 - 0.04), TOP + 0.06, z], b: [x + k * (w / 2 - 0.04), y0 + h + 0.03, z], thick: 0.04, g: 12, ...sh(o) })),
    { id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 1, tint: '#d8eef6', pos: [x, y0 + h / 2, z], size: [w - 0.12, h, 0.02], g: 40, ...sh(o) },
    ...(smear > 0.02 ? [{ id: `${id}-smear`, kind: 'slab', material: 'wax', channel: 2, tint: '#8a3a2a', pos: [x - 0.1, y0 + h * 0.55, z + 0.016], size: [0.22 * smear, 0.12 * smear, 0.01], g: 20, float: 'paint smeared on the glass', ...sh(o) }] : []),
  ];
}
