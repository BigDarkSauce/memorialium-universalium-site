/**
 * Station gf05 (book gebf): the pieces its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Pure: every piece is a body spec plus the kit's fields (from, to, alpha, g, k). From gf01 it takes the slate and the
 * text body, from gf02 the stone floor and the strike bar, from gf04 the glass jar, the switchboard and the door. New
 * here: stone pebbles with chalk letters, a wooden rack, glass funnels with glass chutes, gold cups, glass beads, the gold
 * signet ring and its wax print, brass pegs and threads, a knot, the brass dial with its stops and the stone tile.
 */
import { textWidth } from '../../../dive-kit.js';
import { txt, slate, frame, clamp01, ease, win, lab, set } from './gf01-kit.js';
import { floor, strike, FLOOR_Y } from './gf02-kit.js';
import { jar, board, door, words, afloat, legs, post, shelf, plinth, WORDS, GREEN, RED, DARK } from './gf04-kit.js';
import { funnel as funnelProp } from '../../../../core/cinema/props.js';

export { txt, slate, frame, clamp01, ease, win, lab, set, floor, strike, FLOOR_Y, textWidth, jar, board, door, words, afloat, legs, post, shelf, plinth, WORDS, GREEN, RED, DARK };

export const GOLD = '#ffd36b'; export const AMBER = '#e0a040'; export const DULL = '#6d6145';
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const tag = (pieces, id) => pieces.map((p, k) => ({ ...p, id: `${id}${k}` }));
export const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);
export const lerp = (a, b, u) => a + (b - a) * u;

/** A stone pebble with its letter in chalk standing in front of it. */
export const pebble = (id, pos, letter, o = {}) => tag([
  { kind: 'spheres', material: 'stone', channel: 2, points: [pos], radius: o.r ?? 0.2, g: 60, tint: o.tint ?? '#d8d2c6', ...sh(o) },
  ...(letter ? [txt(letter, [pos[0], pos[1], pos[2] + (o.r ?? 0.2) + 0.14], { h: o.h ?? 0.2, ink: o.ink ?? 'iron', ...sh(o) })] : []),
], id);

/** A wooden rack: a shelf (slab) on two posts, its top at y. */
export const rack = (id, x, y, w, o = {}) => tag([
  { kind: 'slab', material: 'wood', channel: 1, pos: [x, y - 0.06, o.z ?? -0.2], size: [w, 0.12, 0.7], g: 120, k: 0.45, ...sh(o) },
  { kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2 + 0.1, FLOOR_Y, (o.z ?? -0.2) - 0.25], b: [x - w / 2 + 0.1, y - 0.1, (o.z ?? -0.2) - 0.25], thick: 0.06, g: 30, ...sh(o) },
  { kind: 'bar', material: 'wood', channel: 1, a: [x + w / 2 - 0.1, FLOOR_Y, (o.z ?? -0.2) - 0.25], b: [x + w / 2 - 0.1, y - 0.1, (o.z ?? -0.2) - 0.25], thick: 0.06, g: 30, ...sh(o) },
], id);

/** A small glass jar (gf04's) holding stone pebbles: `held` letters, their spheres inside, its label in chalk below. */
export function smallJar(id, pos, held, o = {}) {
  const r = o.r ?? 0.24; const H = o.H ?? 0.55; const [x, y, z] = pos;
  const pts = [...held].map((_, i, xs) => [x + (xs.length > 1 ? (i - (xs.length - 1) / 2) * 0.14 : 0), y + 0.13 + (i % 2) * 0.09, z]);
  return [
    ...jar(`${id}j`, pos, r, H, o),
    ...(pts.length ? [{ id: `${id}p`, kind: 'spheres', material: 'stone', channel: 2, points: pts, radius: 0.07, g: 10 * pts.length, tint: o.tint ?? '#d8d2c6', ...sh(o) }] : []),
    ...(o.label !== undefined ? [{ ...txt(o.label, [x + (o.lx ?? 0), y + (o.ly ?? -0.24), z + r + 0.16], { h: o.lh ?? 0.15, ink: o.ink ?? 'chalk', ...sh(o) }), id: `${id}l` }] : []),
  ];
}

/** A small glass funnel (js/core/cinema/props.js funnel): mouth radius r at pos, the foot of its spout `depth` below; with o.stand, three iron legs to the floor. */
export function funnel(id, pos, r, o = {}) {
  const [x, y, z] = pos; const depth = o.depth ?? 0.6; const sp = Math.max(0.03, r * 0.2); const s = depth * 0.3; const foot = [x, y - depth, z];
  const out = [...funnelProp('f', { foot, height: depth, radius: r, spout: sp, spoutH: s, wall: 0.018, g: 40, ...sh(o) }).pieces];
  if (o.stand) {
    const rc = sp + (r - sp) * 0.5;
    [Math.PI * 0.5 + 0.35, Math.PI * 1.17, Math.PI * 1.83].forEach((a) => out.push({ kind: 'bar', material: 'iron', channel: 1, a: [x + r * 1.4 * Math.cos(a), FLOOR_Y, z - r * 1.4 * Math.sin(a)], b: [x + rc * Math.cos(a), foot[1] + s + (depth - s) * 0.5, z - rc * Math.sin(a)], thick: 0.02, g: 20, ...sh(o) }));
  }
  return tag(out, id);
}

/** A glass chute from a funnel's neck to a cup's mouth. */
export const chute = (id, a, b, o = {}) => ({ id, kind: 'bar', material: 'glass', channel: 2, a, b, thick: o.thick ?? 0.035, g: 24, ...sh(o) });

/** A gold cup, turned on a short foot, its rim at pos; the glass lamp on the table in front of it shows its count: green one, rust two or more, dark empty. */
export function cup(id, pos, count, o = {}) {
  const [x, y, z] = pos; const tint = count === 1 ? GREEN : count > 1 ? RED : DARK; const r = o.r ?? 0.24; const H = r * 0.85;
  const prof = [[0, 0], [0.55, 0], [0.55, 0.06], [0.2, 0.16], [0.2, 0.3], [0.62, 0.42], [1, 1], [0.92, 1], [0.56, 0.5], [0, 0.5]].map(([a, b]) => [a * r, b * H]);
  return tag([
    { kind: 'lathe', material: 'gold', channel: 1, pos: [x, y - H, z], profile: prof, g: 50, ...sh(o) },
    ...(o.lamp === false ? [] : [{ kind: 'spheres', material: 'glass', channel: 2, points: [[x, y - H + 0.06, z + r * 0.55 + 0.065]], radius: 0.06, g: 8, tint, ...sh(o) }]),
  ], id);
}

/** Glass beads (one body), tinted. */
export const beads = (id, points, o = {}) => ({ id, kind: 'spheres', material: 'glass', channel: 2, points, radius: o.r ?? 0.1, g: Math.max(10, points.length * 8), tint: o.tint ?? '#9fd8ff', ...sh(o) });

/** Where a bead is on its way: resting above its funnel at u = 0, in the cup at u = 1 (falls, then slides down the chute). */
export function beadAt(top, neck, mouth, u) {
  const v = clamp01(u); if (v < 0.4) { const w = ease(v / 0.4); return [top[0], lerp(top[1], neck[1], w), top[2]]; }
  const w = ease((v - 0.4) / 0.6); return [lerp(neck[0], mouth[0], w), lerp(neck[1], mouth[1] + 0.08, w), lerp(neck[2], mouth[2], w)];
}

/** The gold signet ring standing upright, its bezel (a gold disc) down at `pos`; the band rises above it. */
export function ring(id, pos, o = {}) {
  const [x, y, z] = pos; const r = o.r ?? 0.32;
  return tag([
    { kind: 'band', material: 'gold', channel: 1, path: Array.from({ length: 25 }, (_, k) => [x + r * Math.sin((k / 24) * 2 * Math.PI), y + r + 0.08 - r * Math.cos((k / 24) * 2 * Math.PI), z]), width: 0.09, closed: true, g: 60, ...sh(o) },
    { kind: 'disc', material: 'gold', channel: 1, pos: [x, y, z], radius: r * 0.55, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 40, ...sh(o) },
  ], id);
}

/** A round wax seal facing the viewer with its print in gold letters on its face. */
export const seal = (id, pos, print, o = {}) => tag([
  { kind: 'disc', material: 'wax', channel: 1, pos, radius: o.r ?? 0.7, thick: 0.12, g: 120, k: 0.4, tint: o.tint ?? '#7a2a22', ...sh(o) },
  ...(print ? [txt(print, [pos[0], pos[1], pos[2] + 0.2], { h: o.h ?? 0.2, ink: o.ink ?? 'gold', ...sh(o), ...(o.printAlpha !== undefined ? { alpha: o.printAlpha } : {}) })] : []),
], id);

/** A brass peg standing out of the board toward the viewer, its letter in chalk beside it. */
export const peg = (id, pos, letter, o = {}) => tag([
  { kind: 'bar', material: 'brass', channel: 1, a: [pos[0], pos[1], pos[2]], b: [pos[0], pos[1], pos[2] + 0.28], thick: 0.06, g: 20, ...sh(o) },
  ...(letter ? [txt(letter, [pos[0] + (o.dx ?? -0.3), pos[1] + (o.dy ?? 0), pos[2] + 0.2], { h: o.h ?? 0.2, ink: 'chalk', ...sh(o) })] : []),
], id);

/** A curved thread from a to b, bowed by `bow` (sideways, in the board's plane). A loop (a === b) circles the peg. */
export function threadPath(a, b, bow = 0.25, k = 14) {
  if (a[0] === b[0] && a[1] === b[1]) return Array.from({ length: k + 1 }, (_, i) => { const t = (i / k) * 2 * Math.PI; return [a[0] + 0.16 * Math.sin(t), a[1] + 0.16 - 0.16 * Math.cos(t) + 0.02, a[2] + 0.2]; });
  const dx = b[0] - a[0]; const dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; const n = [-dy / L, dx / L];
  return Array.from({ length: k + 1 }, (_, i) => { const t = i / k; const s = 4 * t * (1 - t) * bow; return [a[0] + dx * t + n[0] * s, a[1] + dy * t + n[1] * s, a[2] + 0.2]; });
}
export const threads = (id, paths, o = {}) => (paths.length ? { id, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, paths, thick: o.thick ?? 0.022, g: Math.max(40, paths.length * 24), tint: o.tint, ...sh(o) } : null);

/** A knot: a loop of thread drawn round a bundle of points (a band closed round their hull). */
export function knot(id, pts, o = {}) {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length; const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; const z = o.z ?? pts[0][2] + 0.25;
  const rx = Math.max(0.3, ...pts.map((p) => Math.abs(p[0] - cx) + 0.3)); const ry = Math.max(0.3, ...pts.map((p) => Math.abs(p[1] - cy) + 0.3));
  return { id, kind: 'band', material: 'thread', channel: o.channel ?? 2, path: Array.from({ length: 29 }, (_, k) => [cx + rx * Math.cos((k / 28) * 2 * Math.PI), cy + ry * Math.sin((k / 28) * 2 * Math.PI), z]), width: 0.05, closed: true, g: 60, tint: o.tint ?? '#e8d9b0', ...sh(o) };
}

/** The brass dial: a disc facing the viewer with four stops 0..3 in chalk and an iron pointer at `angle` (radians, 0 up, clockwise). */
export function dial(id, pos, angle, o = {}) {
  const [x, y, z] = pos; const r = o.r ?? 0.8; const stops = o.stops ?? ['0', '1', '2', '3'];
  return tag([
    { kind: 'disc', material: 'brass', channel: 1, pos, radius: r, thick: 0.12, g: 120, ...sh(o) },
    ...stops.map((s, k) => { const a = (k / stops.length) * 2 * Math.PI; return txt(s, [x + (r + 0.22) * Math.sin(a), y + (r + 0.22) * Math.cos(a), z + 0.2], { h: 0.2, ink: 'chalk', ...sh(o) }); }),
    { kind: 'bar', material: 'iron', channel: 1, a: [x, y, z + 0.14], b: [x + r * 0.5 * Math.sin(angle), y + r * 0.5 * Math.cos(angle), z + 0.14], thick: 0.05, g: 20, ...sh(o) },
  ], id);
}

/** The stone tile: a square slab turned by `angle` (clockwise, radians) with a gold mark in one corner. */
export function tile(id, pos, angle, o = {}) {
  const [x, y, z] = pos; const s = o.s ?? 1.2; const c = [-s * 0.32, s * 0.32];
  const mark = [x + c[0] * Math.cos(angle) + c[1] * Math.sin(angle), y - c[0] * Math.sin(angle) + c[1] * Math.cos(angle), z + 0.12];
  return tag([
    { kind: 'slab', material: 'stone', channel: 1, pos, size: [s, s, 0.14], rot: [0, 0, -angle], g: 120, k: 0.45, tint: '#77706a', ...sh(o) },
    { kind: 'spheres', material: 'gold', channel: 2, points: [mark], radius: 0.09, g: 10, ...sh(o) },
  ], id);
}

/** An overhead iron rail from x0 to x1 at height y on two wooden posts: what a hanging stamp rides on. */
export const rail = (id, x0, x1, y, o = {}) => { const z = o.z ?? 0; return [
  { id: `${id}r`, kind: 'bar', material: 'iron', channel: 1, a: [x0 - 0.1, y, z], b: [x1 + 0.1, y, z], thick: 0.05, g: 40, ...sh(o) },
  ...[x0, x1].map((x, i) => ({ id: `${id}p${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y, z], b: [x, y + 0.04, z], thick: 0.07, g: 30, ...sh(o) })),
]; };
/** The iron rod a ring hangs by, from the top of its band (ring(..., { r }) at pos) up to the rail at y. */
export const rod = (id, pos, r, y, o = {}) => ({ id, kind: 'bar', material: 'iron', channel: 1, a: [pos[0], pos[1] + 2 * r + 0.06, pos[2]], b: [pos[0], y, pos[2]], thick: 0.025, g: 16, ...sh(o) });

