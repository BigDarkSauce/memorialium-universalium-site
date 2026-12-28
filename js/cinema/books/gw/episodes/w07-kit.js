/**
 * Film w07 (book gw): the things it draws, on w01's kit (read only). Built as the real thing is (sources in the film's credit):
 * - a jointed shadow puppet: torso with a flared skirt, head, two-piece arms and two-piece legs, each cut from one plate and turning at its joint;
 *   red is the dancer, black is what the machine gives back;
 * - a wheel of stills: a round board on a wooden cradle, pale plates fastened round it, a round screen in the middle, a brass rail along the edge;
 * - a runner on the rail: a small oil lamp with a brass foot and cap. It passes every plate at an equal step of time;
 * - a second key: a brass lever on a block, one for all plates.
 * A pose is a mix of four key poses; the four shares of the machine are the four parts, so every figure is drawn from shares and from nothing else.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar } from './w01-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar };
export const RED = '#c23a22'; export const BLACK = '#17110c'; const WOOD = '#4a3323';
export const W = Object.freeze({ cx: 0, cy: TOP + 3.17, board: 2.6, rail: 2.62, screen: 1.27, ring: 1.95, plate: 0.84, man: 1.8 });

// ---- the puppet ---------------------------------------------------------------------------------------------------------------------------
/** Angles in degrees from straight down, towards the right; lean is the trunk's from straight up. [lean, arm L, forearm L, arm R, forearm R, thigh L, shin L, thigh R, shin R] */
export const KEYS = Object.freeze([[-20, -96, -100, 158, 172, -8, -6, 72, 84], [-3, -58, -24, 58, 24, -46, 14, 46, -14], [3, -152, -172, 152, 172, -5, -2, 5, 2], [20, -158, -172, 96, 100, -72, -84, 8, 6]].map(Object.freeze));
export const poseOf = (Y) => KEYS[0].map((_, j) => Y.reduce((s, y, i) => s + y * KEYS[i][j], 0));
export const FALLEN = Object.freeze([-78, -100, -80, 120, 95, -70, -100, -112, -60]);
export const SIZE = Object.freeze({ thigh: 0.26, shin: 0.27, arm: 0.18, fore: 0.2, hip: 0.035, shoulder: 0.07, high: 0.28, head: 0.43 });
const RAD = Math.PI / 180; const down = (a, L) => [L * Math.sin(a * RAD), -L * Math.cos(a * RAD)]; const plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
/** Where the joints of a pose are, for a figure one unit tall whose lowest foot stands at height 0 and whose hips sway over x = 0. */
export function joints(a) {
  const lean = a[0] * RAD; const turn = ([x, y]) => [x * Math.cos(lean) + y * Math.sin(lean), -x * Math.sin(lean) + y * Math.cos(lean)];
  const hips = [-1, 1].map((s) => [s * SIZE.hip, 0]); const legs = hips.map((h, i) => { const knee = plus(h, down(a[5 + 2 * i], SIZE.thigh)); return [h, knee, plus(knee, down(a[6 + 2 * i], SIZE.shin))]; });
  const arms = [-1, 1].map((s, i) => { const sh = turn([s * SIZE.shoulder, SIZE.high]); const el = plus(sh, down(a[1 + 2 * i], SIZE.arm)); return [sh, el, plus(el, down(a[2 + 2 * i], SIZE.fore))]; });
  const low = Math.min(...legs.flat().map((p) => p[1]), -0.12); const move = (p) => [p[0] + 0.004 * a[0] * -1, p[1] - low];
  return { hip: move([0, 0]), head: move(turn([0, SIZE.head])), neck: move(turn([0, SIZE.high])), arms: arms.map((q) => q.map(move)), legs: legs.map((q) => q.map(move)) };
}
const arc = (y, r, from, to, n = 6) => range(n + 1).map((i) => { const u = from + ((to - from) * i) / n; return [r * Math.cos(u), y + r * Math.sin(u)]; });
/** A limb cut from plate: round at both joints, hanging down from the origin. */
const limb = (L, r0, r1) => [...arc(0, r0, 0, Math.PI), ...arc(-L, r1, Math.PI, 2 * Math.PI)];
const TORSO = [[-0.165, -0.13], [-0.09, 0.01], [-0.043, 0.11], [-0.09, 0.27], [-0.075, 0.31], [-0.025, 0.325], [-0.022, 0.39], [0.022, 0.39], [0.025, 0.325], [0.075, 0.31], [0.09, 0.27], [0.043, 0.11], [0.09, 0.01], [0.165, -0.13], [0.08, -0.155], [-0.08, -0.155]];
const HEAD = [...range(14).map((i) => { const u = -Math.PI / 2 + (i / 14) * 2 * Math.PI; return [0.056 * Math.cos(u), 0.07 * Math.sin(u) + 0.02]; })];
const scaled = (o, k) => o.map(([x, y]) => [x * k, y * k]);
const PARTS = Object.freeze({ thigh: limb(SIZE.thigh, 0.05, 0.036), shin: limb(SIZE.shin, 0.036, 0.018), arm: limb(SIZE.arm, 0.033, 0.026), fore: limb(SIZE.fore, 0.026, 0.017) });
const snap = (v, q = 0.25) => Math.round(v / q) * q;
/** A puppet from a pose (nine angles), its foot at p = [x, y, z], h tall. */
export function puppet(id, a, [x, y, z], h, tint, { alpha = 1, material = 'wax', g = 26, depth = 0.02, ...o } = {}) {
  if (!(alpha > 0.02)) return [];
  const J = joints(a); const put = (q, dz = 0) => [x + q[0] * h, y + q[1] * h, z + dz]; const m = { material, channel: 2, tint, alpha, g, bevel: 0.002, float: 'a flat shadow figure lying on its screen', ...o };
  const cut = (part, outline, q, rot, dz) => ({ id: `${id}-${part}`, kind: 'extrude', ...m, pos: put(q, dz), rot: [0, 0, rot * RAD], outline: scaled(outline, h), depth });
  return [cut('torso', TORSO, J.hip, -a[0], 0.004), cut('head', HEAD, J.head, -a[0], 0.004),
    ...[0, 1].flatMap((i) => [cut(`thigh${i}`, PARTS.thigh, J.legs[i][0], a[5 + 2 * i], 0), cut(`shin${i}`, PARTS.shin, J.legs[i][1], a[6 + 2 * i], 0.002), cut(`arm${i}`, PARTS.arm, J.arms[i][0], a[1 + 2 * i], 0.006), cut(`fore${i}`, PARTS.fore, J.arms[i][1], a[2 + 2 * i], 0.008)])];
}

// ---- the wheel ----------------------------------------------------------------------------------------------------------------------------
const TAU = 2 * Math.PI;
/** A place at a share u of the way round, clockwise from the top. */
export const round = (u, r) => [W.cx + r * Math.sin(u * TAU), W.cy + r * Math.cos(u * TAU)];
const spread = (K, radii, shift) => { const p = range(K).map((k) => round((k + shift) / K, radii[k % radii.length])); let s = Math.min(W.plate, (Math.min(...radii) - 1.31) * 1.74, (2.58 - Math.max(...radii)) * 1.6); p.forEach((a, i) => p.forEach((b, j) => { if (j > i) s = Math.min(s, Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) - 0.035); })); return { p, s }; };
const places = new Map();
/** Where the K plates hang and how large they are: in one ring, or in two when there are many, upright and clear of one another. shift: how far behind the runner's step a plate hangs. */
export function plates(K, shift = 0.3) { const key = `${K}|${shift}`; if (!places.has(key)) places.set(key, [[W.ring], [1.67, 2.21], [1.62, 2.25], [1.55, 1.95, 2.33]].map((r) => spread(K, r, shift)).reduce((a, b) => (b.s > a.s + 1e-9 ? b : a))); return places.get(key); }

const mixTint = (a, b, u) => { const c = [a, b].map((q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16))); const v = Math.round(clamp01(u) * 12) / 12; return `#${c[0].map((q, i) => Math.round(lerp(q, c[1][i], v)).toString(16).padStart(2, '0')).join('')}`; };
export const DIM = '#a3916c'; export const LIT = '#fff2cc'; export const OFF = '#51483a';
const Z = Object.freeze({ board: -0.1, face: 0, plate: 0.0, man: 0.075 });
const circle = (r, z) => range(41).map((i) => [...round(i / 40, r), z]);
/** The bare wheel: board, rail, cradle, and the screen at a light 0..1. */
export function stand(id, light = 1, o = {}) {
  return [
    { id: `${id}-wheel-cradle`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7a5530', pos: [W.cx, TOP, -0.21], depth: 0.36, bevel: 0.01, g: 90, outline: [[-1.5, 0], [1.5, 0], [1.42, 0.16], [1.0, 0.86], ...range(9).map((i) => [0.75 - (1.5 * i) / 8, 3.17 - Math.sqrt(W.board ** 2 - (0.75 - (1.5 * i) / 8) ** 2) + 0.015]), [-1.0, 0.86], [-1.42, 0.16]], ...o },
    { id: `${id}-wheel-board`, kind: 'disc', material: 'wood', channel: 1, tint: WOOD, pos: [W.cx, W.cy, Z.board], radius: W.board, thick: 0.1, g: 420, ...o },
    { id: `${id}-wheel-rail`, kind: 'tubes', material: 'brass', channel: 1, smooth: 'a brass rail bent round the board', paths: [circle(W.rail, -0.05)], thick: 0.032, g: 200, ...o },
    { id: `${id}-wheel-screen`, kind: 'disc', material: 'wax', channel: 1, tint: mixTint(OFF, '#f2e3bd', light), pos: [W.cx, W.cy, -0.01], radius: W.screen, thick: 0.09, g: 320, ...o },
    { id: `${id}-wheel-hoop`, kind: 'tubes', material: 'brass', channel: 1, smooth: 'a brass hoop bent round the screen', paths: [circle(W.screen + 0.02, 0.02)], thick: 0.024, g: 90, ...o },
  ];
}
/** One plate with its still. shown 0..1: how dark the figure on it is; lit 0..1: the lamp stands behind it. */
export function plate(id, k, [x, y], s, Y, { lit = 0, shown = 1, dim = DIM, whole = true, ...o } = {}) {
  const e = s / 2; const c = 0.12 * s; const h = 0.8 * s; const foot = [x, y - 0.42 * s, 0.062];
  const card = { id: `${id}-wheel-plate${k}`, kind: 'extrude', material: 'wax', channel: 1, tint: mixTint(dim, LIT, lit), pos: [x, y, Z.plate], depth: 0.08, bevel: 0.004, g: Math.max(8, Math.round(70 * s)), outline: [[-e + c, -e], [e - c, -e], [e, -e + c], [e, e - c], [e - c, e], [-e + c, e], [-e, e - c], [-e, -e + c]], ...o };
  if (!Y || !(shown > 0.02)) return [card];
  const q = Y.map((v) => snap(v, 0.02)); const a = poseOf(q); if (whole) return [card, ...puppet(`${id}-wheel-fig${k}`, a, foot, h, BLACK, { alpha: shown, g: 8, depth: 0.012, ...o })];
  return [card, ...small(`${id}-wheel-fig${k}`, [[a, foot, h]], { alpha: shown, ...o })];
}
/** Many small figures as three bodies: all limbs, all trunks, all heads. */
export function small(id, list, o = {}) {
  const at = ([x, y, z], h) => (q) => [x + q[0] * h, y + q[1] * h, z]; const J = list.map(([a, foot, h]) => ({ J: joints(a), p: at(foot, h) })); const h = list[0][2]; const m = { channel: 2, tint: BLACK, float: 'flat figures lying on their plates', ...o };
  return [{ id: `${id}-limbs`, kind: 'tubes', material: 'wood', straight: true, paths: J.flatMap((q) => [...q.J.arms, ...q.J.legs].map((l) => l.map(q.p))), thick: 0.032 * h, g: 12 * list.length, ...m },
    { id: `${id}-trunks`, kind: 'tubes', material: 'wood', straight: true, paths: J.map((q) => [q.J.neck, q.J.hip].map(q.p)), thick: 0.075 * h, g: 6 * list.length, ...m },
    { id: `${id}-heads`, kind: 'spheres', material: 'stone', points: J.map((q) => q.p(q.J.head)), radius: 0.07 * h, g: 4 * list.length, ...m }];
}
/** All plates of a wheel. o: { lit: [0..1], shown: 0..1 or [..], shift, only: a list of k }. */
export function ring(id, stills, { lit = [], shown = 1, shift = 0.3, only = null, dim, ...o } = {}) {
  const K = stills.length; const { p, s } = plates(K, shift); const show = (k) => (Array.isArray(shown) ? shown[k] : shown); const ks = only ?? range(K);
  if (K <= 8) return ks.flatMap((k) => plate(id, k, p[k], s, stills[k], { lit: lit[k] ?? 0, shown: show(k), dim, ...o }));
  const seen = ks.filter((k) => show(k) > 0.02);
  return [...ks.flatMap((k) => plate(id, k, p[k], s, null, { lit: lit[k] ?? 0, dim, ...o })), ...(seen.length ? small(`${id}-wheel-figs`, seen.map((k) => [poseOf(stills[k]), [p[k][0], p[k][1] - 0.42 * s, 0.06], 0.84 * s]), o) : [])];
}
/** The runner on the rail at a share u of the way round; glow 0..1. */
export function runner(id, u, glow = 1, o = {}) {
  const [x, y] = round(u, W.rail); const lathe = (part, material, tint, profile, dy) => ({ id: `${id}-wheel-run${part}`, kind: 'lathe', material, channel: 3, ...(tint ? { tint } : {}), pos: [x, y + dy, 0.1], profile, g: 20, float: 'the runner rides on the brass rail', ...o });
  return [lathe('foot', 'brass', null, [[0, 0], [0.11, 0], [0.12, 0.03], [0.06, 0.06], [0, 0.06]], -0.15), lathe('flame', 'wax', mixTint('#8a6a3a', '#ffd76a', glow), [[0, 0], [0.07, 0.01], [0.125, 0.09], [0.11, 0.16], [0.04, 0.22], [0, 0.22]], -0.09), lathe('cap', 'brass', null, [[0.05, 0], [0.09, 0.02], [0.03, 0.07], [0, 0.09]], 0.12)];
}
/** Light from a plate to the screen: a flat wedge, wide at the screen. */
export function ray(id, k, [x, y], s, light, o = {}) {
  const dx = W.cx - x; const dy = W.cy - y; const r = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); const from = s * 0.42; const to = r - W.screen * 0.9; if (!(light > 0.04) || to <= from) return [];
  return [{ id: `${id}-wheel-ray${k}`, kind: 'extrude', material: 'wax', channel: 3, tint: '#ffe9a6', pos: [x, y, 0.03], rot: [0, 0, a], outline: [[from, -0.09 * s], [to, -0.34 * s], [to, 0.34 * s], [from, 0.09 * s]], depth: 0.012, bevel: 0.002, g: 10, grains: false, float: 'light thrown from the plate to the screen', ...o, alpha: 0.85 * light * (o.alpha ?? 1) }];
}
/** The puppet on the big screen. */
export const onScreen = (id, Y, tint, o = {}) => (Y ? puppet(`${id}-wheel-${tint === RED ? 'red' : 'black'}${o.nth ?? ''}`, o.angles ?? poseOf(Y), [W.cx, W.cy - 0.92, tint === RED ? 0.055 : 0.085], W.man, tint, { alpha: o.alpha ?? 1, ...(o.from !== undefined ? { from: o.from } : {}) }) : []);
/** The second key: a lever on a block beside the cradle; on 0..1. */
export function key(id, on, o = {}) {
  const x = 2.12; const z = 0.5; const a = lerp(-0.75, 0.75, on); const y = TOP + 0.16; const tip = [x - 0.8 * Math.sin(-a), y + 0.8 * Math.cos(a), z + 0.2];
  return [{ id: `${id}-key-block`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7a5530', pos: [x, TOP, z], depth: 0.34, bevel: 0.008, outline: [[-0.42, 0], [0.42, 0], [0.34, 0.24], [0.14, 0.34], [-0.14, 0.34], [-0.34, 0.24]], g: 50, ...o },
    bar(`${id}-key-arm`, [x, y, z + 0.2], tip, 'brass', 0.05, { g: 24, ...o }), { id: `${id}-key-knob`, kind: 'spheres', material: 'gold', channel: 3, points: [tip], radius: 0.11, g: 20, ...o }];
}
