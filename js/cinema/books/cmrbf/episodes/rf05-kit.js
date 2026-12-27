/**
 * Station rf05 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf04's kits (read only:
 * floor, slates, graphs, drops, text, the open water column `cup`, the wooden figure). New here, each built as the real thing
 * is (sources in the films' credits):
 * - a sand slope whose crest is the true solution, the crest drawn in chalk along its front edge; stepping stones laid on
 *   wooden posts in front of it, each stone at the height a method computed, a thread from stone to stone (the stride), and
 *   a brass compass standing on a stone (a ring facing the viewer and an iron needle along the slope it reads);
 * - ghost stones: a dotted ring of small stone beads at a provisional point where the walker never stands, the compass read
 *   there on an iron post;
 * - a measuring chain hanging from the chalk crest to the last stone (the error at the end of the walk);
 * - checked cisterns: open water columns on stone feet with a brass ring at the mark, the level held between checks and
 *   moved at each check by the computed step, water slopping over the rim when a step throws it past;
 * - a lock basin beside a river trough: stone walls, a giant iron paddle raised by a rack and pinion with a windlass on a
 *   wooden frame (as canal-lock paddle gear is worked), and a small brass tap;
 * - a surveyor's table with a plumb bob on a thread from a wooden arm, an iron spirit level with its glass vial and bubble,
 *   and a brass measuring chain laid along it.
 * Every height and position is a computed value from ./rf05-values.js.
 */
import { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, drops, cup, figure } from './rf04-kit.js';
import { dune } from './rf01-kit.js';
import { rope } from './rf02-kit.js';
import { hourglass, lantern, chain, column } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, drops, cup, figure, hourglass, lantern };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const WATER = '#4aa3e0';

// ---- the sand slope, the stones, the compasses ----------------------------------------------------------------------------
/**
 * A map from (t, x) to the stage: t over [t0, t1] onto X over [X0, X1]; x onto Y = TOP + base + (x − x0) sy.
 * The slope's sand stands behind (z ≈ 0), the chalk crest along its front edge at ZC, the stones on posts at ZS.
 */
export function slopeMap({ t0 = 0, t1 = 1, X0 = -5.3, X1 = -1.2, x0 = 0, sy = 1.8, base = 0.12 }) {
  const sx = (X1 - X0) / (t1 - t0);
  return { t0, t1, X0, X1, x0, sx, sy, base, X: (t) => X0 + (t - t0) * sx, Y: (x) => TOP + base + (x - x0) * sy, t: (X) => t0 + (X - X0) / sx, ZC: 0.36, ZS: 0.58 };
}
/** The visual angle of a slope q (dx/dt) on the map. */
export const angleOf = (m, q) => Math.atan((q * m.sy) / m.sx);
/** The sand slope of the true solution f(t) with its crest drawn in chalk along the front edge. */
export function slope(id, f, m, o = {}) {
  const crest = range(61).map((k) => { const t = m.t0 + ((m.t1 - m.t0) * k) / 60; return [m.X(t), m.Y(f(t)), m.ZC]; });
  return [
    dune(`${id}-sand`, (X) => Math.max(0.02, m.base + (f(m.t(Math.min(m.X1, Math.max(m.X0, X)))) - m.x0) * m.sy), m.X0 - 0.05, m.X1 + 0.05, TOP, { g: o.g ?? 2600, d: 0.7, ...sh(o) }),
    { id: `${id}-crest`, kind: 'tubes', material: 'chalk', channel: 1, paths: [crest], thick: 0.016, g: 90, float: 'chalk drawn along the crest of the sand', ...sh(o) },
  ];
}
/** A stepping stone on a wooden post: the stone's top at Y(x). */
export function stoneAt(id, X, Y, z, o = {}) {
  const s = o.s ?? 0.32; const h = 0.07 * (s / 0.32);
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [X, TOP, z], b: [X, Y - h, z], thick: 0.022 * (s / 0.32) + 0.008, g: 14, ...sh(o) },
    { id: `${id}-stone`, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#a59c8e', pos: [X, Y - h, z], profile: [[0, 0], [0.3 * s, 0], [0.33 * s, h * 0.3], [0.3 * s, h * 0.8], [0.22 * s, h], [0, h]], g: 30, ...sh(o) },
  ];
}
/**
 * A row of stones for the samples [{ t, x }] on map m (at depth z), the threads between them up to `upto` stones laid, the
 * last laid stone carrying a brass compass whose needle reads the slope `slopeAt(t, x)`.
 */
export function stoneRow(id, samples, m, upto, slopeAt, o = {}) {
  const z = o.z ?? m.ZS; const n = Math.min(samples.length, Math.max(1, Math.floor(upto))); const out = [];
  for (let k = 0; k < n; k += 1) {
    const p = samples[k]; out.push(...stoneAt(`${id}-${k}`, m.X(p.t), m.Y(p.x), z, { ...o, s: o.s }));
    if (k > 0) { const q = samples[k - 1]; out.push(rope(`${id}-r${k}`, [m.X(q.t), m.Y(q.x) + 0.035, z], [m.X(p.t), m.Y(p.x) + 0.035, z], { thick: 0.008, inset: 0.12, ...sh(o) })); }
  }
  if (o.compass !== false && slopeAt) { const p = samples[n - 1]; out.push(...compass(`${id}-cp`, [m.X(p.t), m.Y(p.x), z], angleOf(m, slopeAt(p.t, p.x)), o)); }
  return out;
}
/** A brass compass standing on a point: a ring facing the viewer, an iron needle through its centre at angle a. */
export function compass(id, base, a, o = {}) {
  const r = o.r ?? 0.12; const c = [base[0], base[1] + r + 0.01, base[2] + 0.02]; const L = r * 1.6;
  return [
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: c, radius: r, thick: 0.014, g: 24, ...sh(o) },
    { id: `${id}-foot`, kind: 'bar', material: 'brass', channel: 1, a: [base[0], base[1], c[2]], b: [base[0], base[1] + 0.012, c[2]], thick: 0.03, g: 4, ...sh(o) },
    { id: `${id}-needle`, kind: 'bar', material: 'iron', channel: 1, a: [c[0] - L * 0.5 * Math.cos(a), c[1] - L * 0.5 * Math.sin(a), c[2] + 0.02], b: [c[0] + L * Math.cos(a), c[1] + L * Math.sin(a), c[2] + 0.02], thick: 0.016, g: 14, ...sh(o) },
  ];
}
/** A compass read at a provisional point: an iron post from the floor, the compass on it, a dotted ring of stone beads (the ghost stone). */
export function ghost(id, X, Y, z, a, o = {}) {
  const r = 0.11; const beads = range(12).map((k) => { const u = (k / 12) * 2 * Math.PI; return [X + r * Math.cos(u), Y - 0.05 + r * 0.5 * Math.sin(u), z + 0.02]; });
  return [
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [X, TOP, z - 0.12], b: [X, Y, z - 0.12], thick: 0.02, g: 12, ...sh(o) },
    ...compass(`${id}-cp`, [X, Y, z - 0.12], a, o),
    { id: `${id}-dots`, kind: 'spheres', material: 'stone', channel: 1, tint: '#cfc6b6', points: beads, radius: 0.018, g: 36, float: 'a ghost stone, dotted: the walker never stands here', ...sh(o) },
  ];
}
/** A measuring chain hanging from the crest at t down to the stone at x (the error at t, made visible). */
export const errorChain = (id, m, t, top, low, o = {}) => chain(`${id}-chain`, [m.X(t) + 0.03, m.Y(top), m.ZS], [m.X(t) + 0.03, m.Y(low) + 0.02, m.ZS], { link: 0.05, thick: 0.008, material: 'brass', channel: 1, float: 'a measuring chain hung from the chalk crest to the stone', ...sh(o) });

// ---- checked cisterns -------------------------------------------------------------------------------------------------------
export const CK = Object.freeze({ XS: [-4.85, -3.65, -2.45], Z: 0.15, R: 0.36, H: 1.55, MARK: 0.78, SY: 0.42 });
/**
 * A checked cistern at x: the water stands MARK + SY·g high, where g is the gap from the mark the method computed; a gap
 * past the rim spills over it (drops), a gap below empty leaves it dry. A brass ring marks the level the worker aims at.
 */
export function checked(id, x, g, t, o = {}) {
  const want = CK.MARK + CK.SY * g; const lev = Math.min(CK.H - 0.08, Math.max(0, want)); const over = want > CK.H - 0.08;
  return [
    ...cup(id, x, CK.Z, CK.R, CK.H, lev, { ...sh(o), g: 50 }),
    { id: `${id}-mark`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + 0.05 + CK.MARK, CK.Z], rot: [Math.PI / 2, 0, 0], radius: CK.R + 0.025, thick: 0.014, g: 12, float: 'a brass ring round the column at the mark', ...sh(o) },
    ...(over ? [drops(`${id}-spill`, [[x + CK.R * 0.7, TOP + CK.H, CK.Z + CK.R * 0.7], [x + CK.R + 0.2, TOP + CK.H * 0.5, CK.Z + CK.R + 0.2], [x + CK.R + 0.3, TOP + 0.03, CK.Z + CK.R + 0.3]], t, { n: 6, speed: 1.1, r: 0.03, float: 'water slopping over the rim', ...sh(o) })] : []),
  ];
}

// ---- the lock basin and its river ------------------------------------------------------------------------------------------
export const LK = Object.freeze({ W: 0.9, D: 0.7, H: 1.2, SY: 0.9, Z: 0.1, RW: 0.65 });
/**
 * A lock basin centred at cx holding water y (0..1 of SY, clamped at the walls), joined on its right through a giant iron
 * paddle (raised `lift` 0..1 by a rack on a wooden frame, a windlass on the pinion) to a river trough holding x; a slow
 * brass tap over the left wall. Returns pieces; a level that would leave the walls shows as an empty basin or spill drops.
 */
export function lockBasin(id, cx, y, x, lift, t, o = {}) {
  const { W, D, H, SY, Z, RW } = LK; const wall = 0.08; const L = cx - W / 2; const R = cx + W / 2; const rx = R + wall + RW / 2;
  const stone = (n, p, s, tint = '#8f877b') => ({ id: `${id}-${n}`, kind: 'slab', material: 'stone', channel: 1, tint, pos: p, size: s, g: 50, ...sh(o) });
  const want = 0.05 + y * SY; const lev = Math.min(H - 0.06, Math.max(0, want)); const rl = Math.min(H - 0.06, Math.max(0.02, 0.05 + x * SY));
  const pY = TOP + 0.3 + lift * 0.5; const fx = R + wall / 2;
  return [
    stone('floorB', [cx + 0.35, TOP + 0.03, Z], [W + RW + 3 * wall, 0.06, D + 2 * wall], '#7d766c'),
    stone('back', [cx + 0.35, TOP + H / 2, Z - D / 2 - wall / 2], [W + RW + 3 * wall, H, wall]),
    stone('wallL', [L - wall / 2, TOP + H / 2, Z], [wall, H, D]),
    stone('wallM', [fx, TOP + H / 2 + 0.3, Z], [wall, H - 0.6, D]),
    stone('wallR', [rx + RW / 2 + wall / 2, TOP + H / 2, Z], [wall, H, D]),
    stone('front', [cx + 0.35, TOP + 0.12, Z + D / 2 + wall / 2], [W + RW + 3 * wall, 0.24, wall], '#857d71'),
    ...(lev > 0.01 ? [{ id: `${id}-water`, kind: 'slab', material: 'glass', channel: 2, tint: WATER, pos: [cx, TOP + 0.06 + lev / 2, Z], size: [W - 0.02, lev, D - 0.04], g: 80, ...sh(o) }] : []),
    { id: `${id}-river`, kind: 'slab', material: 'glass', channel: 2, tint: '#3d8fc8', pos: [rx, TOP + 0.06 + rl / 2, Z], size: [RW - 0.02, rl, D - 0.04], g: 60, ...sh(o) },
    { id: `${id}-paddle`, kind: 'slab', material: 'iron', channel: 1, pos: [fx, pY - 0.22, Z], size: [wall * 0.6, 0.56, D * 0.7], g: 40, float: 'the paddle sliding in its frame', ...sh(o) },
    { id: `${id}-rack`, kind: 'bar', material: 'iron', channel: 1, a: [fx, pY + 0.06, Z], b: [fx, pY + 0.06 + 0.7, Z], thick: 0.03, g: 16, float: 'the rack rising with the paddle', ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-fr${k < 0 ? 'B' : 'F'}`, kind: 'bar', material: 'wood', channel: 1, a: [fx, TOP + H, Z + k * 0.2], b: [fx, TOP + H + 0.75, Z + k * 0.2], thick: 0.04, g: 12, ...sh(o) })),
    { id: `${id}-frT`, kind: 'bar', material: 'wood', channel: 1, a: [fx, TOP + H + 0.75, Z - 0.22], b: [fx, TOP + H + 0.75, Z + 0.22], thick: 0.04, g: 10, ...sh(o) },
    { id: `${id}-pinion`, kind: 'bar', material: 'iron', channel: 1, a: [fx, TOP + H + 0.5, Z - 0.2], b: [fx, TOP + H + 0.5, Z + 0.32], thick: 0.035, g: 10, ...sh(o) },
    { id: `${id}-crank`, kind: 'bar', material: 'iron', channel: 1, a: [fx, TOP + H + 0.5, Z + 0.32], b: [fx + 0.18 * Math.cos(lift * 9), TOP + H + 0.5 + 0.18 * Math.sin(lift * 9), Z + 0.32], thick: 0.025, g: 8, ...sh(o) },
    { id: `${id}-tapP`, kind: 'bar', material: 'brass', channel: 1, a: [L - 0.35, TOP + H + 0.12, Z - 0.2], b: [L + 0.12, TOP + H + 0.12, Z - 0.2], thick: 0.03, g: 12, ...sh(o) },
    { id: `${id}-tapS`, kind: 'bar', material: 'brass', channel: 1, a: [L + 0.12, TOP + H + 0.12, Z - 0.2], b: [L + 0.12, TOP + H - 0.02, Z - 0.2], thick: 0.03, g: 6, ...sh(o) },
    { id: `${id}-tapPost`, kind: 'bar', material: 'wood', channel: 1, a: [L - 0.35, TOP, Z - 0.2], b: [L - 0.35, TOP + H + 0.12, Z - 0.2], thick: 0.035, g: 12, ...sh(o) },
    ...(want > H - 0.06 ? [drops(`${id}-spill`, [[cx, TOP + H, Z + D / 2], [cx + 0.1, TOP + H * 0.5, Z + D / 2 + 0.25], [cx + 0.15, TOP + 0.03, Z + D / 2 + 0.35]], t, { n: 6, speed: 1.2, r: 0.03, float: 'water thrown over the wall', ...sh(o) })] : []),
  ];
}

// ---- the surveyor's table ---------------------------------------------------------------------------------------------------
export const TB = Object.freeze({ X: -3.6, Z: 0.2, W: 2.4, D: 0.8, H: 0.75 });
/**
 * A stone table on two stone columns; on it an iron spirit level (its glass vial, the bubble at `bubble` −1..1 from the
 * centre), a brass measuring chain laid at `chainLen` (0..1 of the table), and a plumb bob on a thread from a wooden arm.
 * lit: [plumb, level, chain] solidity multipliers, so the film can point at one instrument at a time.
 */
export function table(id, bubble, chainLen, lit = [1, 1, 1], o = {}) {
  const { X, Z, W, D, H } = TB; const top = TOP + H; const a = (k) => ({ ...sh(o), alpha: (o.alpha ?? 1) * lit[k] });
  const legs = [-1, 1].flatMap((k) => column(`${id}-c${k < 0 ? 'L' : 'R'}`, { foot: [X + k * W * 0.35, TOP, Z], height: H - 0.06, radius: 0.12, ...sh(o) }).pieces);
  const lx = X - 0.2; const vx = lx + bubble * 0.16;
  const px = X + W / 2 - 0.5; const armY = top + 1.15;
  return [
    ...legs,
    { id: `${id}-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#9a9184', pos: [X, top - 0.03, Z], size: [W, 0.06, D], g: 80, ...sh(o) },
    { id: `${id}-level`, kind: 'slab', material: 'iron', channel: 1, pos: [lx, top + 0.035, Z + 0.2], size: [0.7, 0.07, 0.09], g: 40, ...a(1) },
    { id: `${id}-vial`, kind: 'lathe', material: 'glass', channel: 2, tint: '#d8f0c0', pos: [lx - 0.2, top + 0.09, Z + 0.2], rot: [0, 0, -Math.PI / 2], profile: [[0, 0], [0.03, 0], [0.03, 0.4], [0, 0.4]], g: 30, ...a(1) },
    { id: `${id}-bubble`, kind: 'spheres', material: 'glass', channel: 2, tint: '#ffffff', points: [[vx, top + 0.09, Z + 0.2]], radius: 0.022, g: 10, float: 'the bubble in the vial', ...a(1) },
    { ...chain(`${id}-chain`,[X - W / 2 + 0.15, top + 0.012, Z - 0.22], [X - W / 2 + 0.15 + (W - 0.3) * clamp01(chainLen), top + 0.012, Z - 0.22], { link: 0.07, thick: 0.01, material: 'brass', channel: 1 }), ...a(2) },
    { id: `${id}-armPost`, kind: 'bar', material: 'wood', channel: 1, a: [px + 0.3, top, Z - 0.25], b: [px + 0.3, armY, Z - 0.25], thick: 0.035, g: 14, ...a(0) },
    { id: `${id}-arm`, kind: 'bar', material: 'wood', channel: 1, a: [px + 0.3, armY, Z - 0.25], b: [px, armY, Z - 0.25], thick: 0.03, g: 10, ...a(0) },
    { id: `${id}-thread`, kind: 'tubes', material: 'thread', channel: 2, straight: true, paths: [[[px, armY, Z - 0.25], [px, top + 0.32, Z - 0.25]]], thick: 0.006, g: 12, ...a(0) },
    { id: `${id}-bob`, kind: 'lathe', material: 'brass', channel: 1, pos: [px, top + 0.12, Z - 0.25], profile: [[0, 0], [0.04, 0.05], [0.07, 0.14], [0.05, 0.19], [0.015, 0.2], [0, 0.2]], g: 20, float: 'the bob hanging on its thread', ...a(0) },
  ];
}

export { column };
