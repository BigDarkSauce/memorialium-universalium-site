/**
 * Film w19 (book gw): a rubber cord with brass rings, held in a frame. Built as the real things are (sources in the film's notes): a rubber cord hooked
 * to a post at one end; rings crimped on, so that none can slide; at the other end a clamp on a wooden block that runs on two rails and is moved by a
 * long screw with a crank; a spool of spare cord on the block, from which the cord for a newcomer is paid out.
 *
 * THE GAP BEFORE A RING IS THE STRENGTH OF ITS THING. One cord pulls equally hard everywhere, so when the block moves, every gap changes by one factor,
 * and the cord grows thinner everywhere alike (rubber keeps its volume).
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, board, ground, slate } from './w18-kit.js';

import { num } from './w19-values.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, board, ground, slate };
export const TINT = Object.freeze({ old: '#4fb3a5', fresh: '#ff9a3c', first: '#58b7e8', low: '#ff5a4a', done: '#7c8288', tag: '#fffaf0', bed: '#7a5a3a', block: '#8c6239', brass: '#e2b04f', stop: '#5c6670' });
const { cos, sin, PI } = Math;
export const RIG = Object.freeze({ z: 0.55, cord: TOP + 0.66, bed: TOP + 0.14, tag: 0.245, thick: 0.034, ruler: TOP + 0.22 });
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 1, pos, profile, g: 30, ...o });
const bar = (id, a, b, thick, material, o = {}) => ({ id, kind: 'bar', material, channel: 1, a, b, thick, g: 16, ...o });

/** The list when item m (from 1) is on its way: e 0..1 of its cord paid out. All old gaps by one factor, the new one up to its own size. */
export function during(run, m, e = 1) {
  if (m <= 1) return { gaps: run.steps[0], factor: 1 };
  const f = lerp(1, run.w[m - 1], e); return { gaps: [...run.steps[m - 2].map((v) => v * f), run.u[m - 1] * e], factor: f };
}
/** One stretch of cord with its rings: gaps[i] is the cord before ring i + 1. slack: how much the whole has been let go since the start (1: not at all). */
export function cord(q, { x0, k, gaps, y = RIG.cord, z = RIG.z, tints = [], tags = true, names = null, size = 1, pull = 1, drop = 0, done = [] }) {
  const thick = Math.min(0.055, Math.max(0.02, RIG.thick / Math.sqrt(pull))); let x = x0; const out = [];
  gaps.forEach((g, i) => {
    const a = x; x += k * g; const last = i === gaps.length - 1; const up = last ? drop : 0; const t = tints[i] ?? TINT.old;
    if (x - a > 0.004) out.push({ id: `${q}-cord${i + 1}`, kind: 'tubes', straight: true, material: 'thread', channel: 2, tint: t, paths: [[[a, y, z], [x, y, z]]], thick, g: 24 });
    out.push(lathe(`${q}-crimp${i + 1}`, [x - 0.03 * size, y + up, z], [[0, 0], [0.062 * size, 0], [0.07 * size, 0.012], [0.07 * size, 0.048 * size], [0.062 * size, 0.06 * size], [0, 0.06 * size]], 'brass', { rot: [0, 0, -PI / 2], channel: 2, tint: TINT.brass, g: 12, ...(up ? { float: 'a ring on its way to the cord' } : {}) }));
    if (!tags) return; const c = [x, y - RIG.tag * size + up, z]; const off = done.includes(i + 1);
    out.push({ id: `${q}-ring${i + 1}`, kind: 'ring', material: 'brass', channel: 2, tint: TINT.brass, pos: c, radius: 0.135 * size, thick: 0.026 * size, g: 14, float: 'it hangs from the ring crimped to the cord' },
      { id: `${q}-tag${i + 1}`, kind: 'disc', material: 'wax', channel: 2, tint: off ? '#4a4f54' : TINT.tag, pos: c, radius: 0.125 * size, thick: 0.03, g: 12, float: 'a name tag in its ring' },
      { ...txt(`${q}-name${i + 1}`, String(names ? names[i] : i + 1), [x, c[1], z + 0.035], { h: 0.18 * size, ink: 'chalk' }), tint: off ? '#aab0b5' : '#000000' });
  });
  return { pieces: out, end: x };
}
/** The frame: post, bed with two rails, screw and crank, and the block that holds the cord's end at x0 + k * total. reach: the length the rails allow. */
export function rig(q, { x0, k, gaps, reach, stop = null, turn = null, ...o }) {
  const c = cord(q, { x0, k, gaps, ...o }); const e = c.end; const { z, cord: y, bed } = RIG; const xr = x0 + k * reach + 0.58; const mid = (x0 - 0.25 + xr) / 2; const len = xr - x0 + 0.42;
  const a = -(turn ?? (e - x0) * 1.6) * 2 * PI; const s = TOP + 0.36; const ax = xr + 0.13;
  const out = [
    { id: `${q}-frame`, kind: 'slab', material: 'wood', channel: 1, tint: TINT.bed, pos: [mid, TOP + 0.07, z], size: [len, 0.04, 0.42], g: 60 },
    bar(`${q}-rail0`, [x0 - 0.08, bed + 0.02, z - 0.16], [xr, bed + 0.02, z - 0.16], 0.022, 'iron'), bar(`${q}-rail1`, [x0 - 0.08, bed + 0.02, z + 0.16], [xr, bed + 0.02, z + 0.16], 0.022, 'iron'),
    lathe(`${q}-post`, [x0 - 0.17, bed, z], [[0, 0], [0.13, 0], [0.13, 0.04], [0.07, 0.08], [0.055, 0.3], [0.07, 0.46], [0.06, 0.6], [0.085, 0.65], [0.05, 0.72], [0, 0.73]], 'iron', { tint: '#6f7a84', g: 40 }),
    { id: `${q}-hook`, kind: 'ring', material: 'iron', channel: 1, tint: '#aab4bc', pos: [x0 - 0.055, y, z], radius: 0.055, thick: 0.017, g: 10 },
    bar(`${q}-screw`, [x0 - 0.17, s, z - 0.14], [ax, s, z - 0.14], 0.03, 'iron', { tint: '#98a2aa', g: 30 }),
    { id: `${q}-bracket`, kind: 'slab', material: 'iron', channel: 1, tint: TINT.stop, pos: [xr, TOP + 0.31, z - 0.12], size: [0.02, 0.24, 0.1], g: 14 },
    bar(`${q}-crank`, [ax, s, z - 0.14], [ax, s + 0.2 * cos(a), z - 0.14 + 0.2 * sin(a)], 0.022, 'iron', { tint: '#98a2aa', g: 10 }), bar(`${q}-handle`, [ax - 0.01, s + 0.2 * cos(a), z - 0.14 + 0.2 * sin(a)], [ax + 0.17, s + 0.2 * cos(a), z - 0.14 + 0.2 * sin(a)], 0.034, 'wood', { tint: TINT.block, g: 10 }),
    { id: `${q}-block`, kind: 'slab', material: 'wood', channel: 1, tint: TINT.block, pos: [e + 0.37, TOP + 0.485, z], size: [0.14, 0.55, 0.26], g: 40 },
    lathe(`${q}-clamp`, [e + 0.02, y, z], [[0, 0], [0.05, 0], [0.085, 0.05], [0.085, 0.1], [0, 0.1]], 'brass', { rot: [0, 0, -PI / 2], g: 12 }),
    bar(`${q}-stem`, [e + 0.1, y, z], [e + 0.28, y, z], 0.028, 'iron', { tint: '#aab4bc', g: 8 }),
    lathe(`${q}-spool`, [e + 0.37, TOP + 0.93, z - 0.11], [[0, 0], [0.13, 0], [0.13, 0.03], [0.07, 0.035], [0.07, 0.185], [0.13, 0.19], [0.13, 0.22], [0, 0.22]], 'wood', { rot: [PI / 2, 0, 0], tint: '#a9794a', g: 20 }),
    { id: `${q}-spare`, kind: 'tubes', smooth: 'spare cord wound on a spool', material: 'thread', channel: 1, tint: TINT.old, paths: [range(33).map((i) => { const w = (i / 8) * 2 * PI + a / 4; return [e + 0.37 + 0.09 * cos(w), TOP + 0.93 + 0.09 * sin(w), z - 0.06 + 0.12 * (i / 32)]; })], thick: 0.018, g: 14 },
  ];
  if (stop !== null) out.push({ id: `${q}-stop`, kind: 'slab', material: 'brass', channel: 2, tint: TINT.brass, pos: [x0 + k * stop + 0.53, TOP + 0.3, z + 0.02], size: [0.02, 0.2, 0.3], g: 40 });
  return [...out, ...c.pieces];
}
/** Numbers over the gaps, each at the middle of its gap. */
export const gapText = (q, x0, k, gaps, say, { y = RIG.cord + 0.2, h = 0.19, ink = 'chalk', z = RIG.z, only } = {}) => { let x = x0; return gaps.flatMap((g, i) => { const m = x + (k * g) / 2; x += k * g; return only && !only.includes(i) ? [] : [txt(`${q}-gap${i + 1}`, say(g, i), [m, y, z], { h, ink })]; }); };
/** Pins on the front rail at the lengths S (cord lengths from the post). */
export const pins = (q, x0, k, S, tint = TINT.fresh) => ({ id: `${q}-pins`, kind: 'spheres', material: 'gold', channel: 2, tint, points: S.map((v) => [x0 + k * v, RIG.ruler, RIG.z + 0.16]), radius: 0.032, g: 30 });
/** The gaps stood upright on a slate: strip i as high as gap i, `up` of the slate for one unit. */
export function strips(q, xs, y0, values, up, { tints = [], thick = 0.075, z = 0.09, label = true, names = null, h = 0.17, d = 2, ink = [] } = {}) {
  return values.flatMap((v, i) => [bar(`${q}-strip${i + 1}`, [xs[i], y0, z], [xs[i], y0 + Math.max(0.004, up * v), z], thick, 'wax', { channel: 3, tint: tints[i] ?? TINT.old, g: 22 }),
    ...(label ? [txt(`${q}-val${i + 1}`, num(v, d), [xs[i], y0 + up * v + 0.14, z], { h, ink: ink[i] ?? 'chalk' })] : []), ...(names !== false ? [txt(`${q}-no${i + 1}`, String(names ? names[i] : i + 1), [xs[i], y0 - 0.13, z + thick], { h: h * 0.95, ink: 'brass' })] : [])]);
}
export const baseline = (q, x0, x1, y, id = 'base', tint = '#8a9198') => ({ id: `${q}-${id}`, kind: 'tubes', straight: true, material: 'chalk', channel: 1, tint, paths: [[[x0, y, 0.02], [x1, y, 0.02]]], thick: 0.01, g: 30, float: 'a line on the slate' });
/** A measure on the slate: a line with two end marks. */
export const measure = (q, id, x0, x1, y, z = 0.03, tint = '#dfe5e8') => ({ id: `${q}-${id}`, kind: 'tubes', straight: true, material: 'chalk', channel: 2, tint, paths: [[[x0, y, z], [x1, y, z]], [[x0, y - 0.07, z], [x0, y + 0.07, z]], [[x1, y - 0.07, z], [x1, y + 0.07, z]]], thick: 0.013, g: 30, float: 'a measure drawn in chalk' });
/** Brass callipers over a gap from a to b. */
export function callipers(q, a, b, y = RIG.cord) {
  const t = y + 0.52; const z = RIG.z; const f = 'callipers held from above'; return [bar(`${q}-cal-beam`, [a - 0.1, t, z], [b + 0.22, t, z], 0.028, 'brass', { channel: 3, float: f }), bar(`${q}-cal-jaw0`, [a + 0.045, t, z], [a + 0.045, y + 0.07, z], 0.02, 'brass', { channel: 3, float: f }), bar(`${q}-cal-jaw1`, [b - 0.05, t, z], [b - 0.05, y + 0.09, z], 0.02, 'brass', { channel: 3, float: f }), lathe(`${q}-cal-knob`, [b + 0.12, t + 0.02, z], [[0, 0], [0.03, 0], [0.03, 0.05], [0.05, 0.07], [0.05, 0.12], [0, 0.13]], 'brass', { channel: 3, float: f })];
}

