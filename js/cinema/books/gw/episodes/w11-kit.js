/**
 * Film w11 (book gw): two bubbles on one pipe, and what stands beside them.
 * Built as the real thing is (sources in the film's credit): C. V. Boys joined two upright pipes by a third with a tap in it. Here the pipe is brass
 * tube on two turned feet, its ends bent up to flared rims; the tap is a barrel with a lever, across the pipe when shut and along it when open.
 *
 * A BUBBLE is a cap of a sphere that meets the rim: from its volume come its height and its curvature (js/core/gw/bubbles.js), so widths go by the
 * cube root of what is counted. Its film is clear glass with level bands of colour: water drains down, so the film is thinnest and darkest at the
 * top, and each band's colour is worked out from its thickness. A bright window lies on the upper left, its small upside-down twin at the lower right.
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, bar } from './w01-kit.js';
import { U, RIM } from './w11-values.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash, bar };
export const EDGE = 0.05; // a slab is drawn this much larger on every side than its size says
export const TINT = Object.freeze({ one: '#f0b03c', two: '#4fc0b0', slate: '#34373b', wood: '#6b5135', dark: '#5a432b', bed: '#3d3a34', loss: '#c8553d', rubber: '#c23b34', level: '#8f7be0' });
const { PI, cos, sin, asin, atan2 } = Math;
const r3 = (v) => Math.round(v * 1000) / 1000;
const some = (o) => (o.alpha === undefined ? {} : { alpha: o.alpha });

export const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 1, pos, profile, g: 40, ...o });
export const slab = (id, pos, size, { material = 'stone', channel = 1, ...o } = {}) => ({ id, kind: 'slab', material, channel, pos, size, g: 40, ...o });
export const ground = (p, d = 4) => [slab(`${p}-bed-floor`, [0, TOP - 0.03, 0], [13, 0.06, d], { tint: TINT.bed, g: 150, k: 0.3 })];

/** The shape of a bubble of volume V on a rim of radius a: { h, R, mid } (mid: the sphere's middle over the rim). */
export const shape = (V, a = RIM) => { const h = U.capHeight(V, a); const R = h > 0 ? U.capRadius(h, a) : Infinity; return { h, R, mid: h - R }; };
const BANDS = 14; const THIN = 30; const THICK = 480; // the film's thickness, nm: the top and the foot
/** A bubble standing on the rim at pos. skin: rising (soap), level (a made-up skin), falling (rubber). */
export function bubble(id, pos, V, { a = RIM, skin = 'rising', ...o } = {}) {
  if (!(V > 1e-4)) return []; const m = some(o); const { h, R, mid } = shape(V, a); const lowest = asin(Math.max(-1, Math.min(1, -mid / R)));
  const arc = (f0, f1, n, k = 1) => range(n + 1).map((i) => { const f = lerp(f0, f1, i / n); return [r3(R * k * cos(f)), r3(mid + R * k * sin(f))]; });
  const whole = arc(lowest, PI / 2, 26); whole[whole.length - 1][0] = 0;
  const out = [];
  if (skin === 'falling') out.push(lathe(`${id}-rubber`, pos, whole, 'wax', { channel: 1, tint: TINT.rubber, g: 40, ...m }));
  else out.push(lathe(`${id}-film`, pos, whole, 'glass', { channel: 1, tint: skin === 'level' ? TINT.level : '#e4f2f6', g: 26, alpha: (o.alpha ?? 1) * (skin === 'level' ? 0.6 : 0.4) }));
  if (skin === 'rising' && h > 0.12) range(BANDS).forEach((i) => out.push(lathe(`${id}-colour${i}`, pos, arc(lerp(lowest, PI / 2, i / BANDS), lerp(lowest, PI / 2, (i + 1) / BANDS), 3, 1.004), 'glass', { channel: 1, tint: U.filmColour(lerp(THICK, THIN, (i + 0.5) / BANDS), 0.08), grains: false, float: 'a band of colour in the film', covers: 'a band of colour lies in the clear film', alpha: (o.alpha ?? 1) * 0.24 })));
  // Where the film meets the rim it holds a thick bead of soap water.
  if (skin !== 'falling') out.push(lathe(`${id}-bead`, pos, [[a - 0.012, 0.002], [a + 0.012, 0], [a + 0.02, 0.012], [a + 0.012, 0.026], [a - 0.008, 0.028], [a - 0.012, 0.002]], 'glass', { channel: 1, tint: '#e4f2f6', g: 24, float: 'a bead of soap water on the rim', ...m }));
  if (h > 0.16) {
    const glint = (q, dir, s, alpha) => {
      const L = Math.hypot(...dir); const u = dir.map((v) => v / L); const w = r3(s * R); const c = [r3(w * 0.5), r3(w * 0.72)];
      const outline = [[-1, -0.8], [-0.8, -1], [0.75, -0.9], [0.95, -0.7], [0.8, 0.8], [0.6, 0.95], [-0.85, 1], [-1, 0.85]].map(([x, y]) => [r3(x * c[0]), r3(y * c[1])]);
      return { id: `${id}-glint${q}`, kind: 'extrude', material: 'chalk', channel: 1, tint: '#ffffff', pos: u.map((v, d) => pos[d] + v * R * 1.006 + (d === 1 ? mid : 0)), rot: [-atan2(u[1], u[2]), asin(u[0]), 0.12], outline, depth: 0.004, bevel: 0.001, grains: false, float: 'light on the film', covers: 'light on the film', alpha: (o.alpha ?? 1) * alpha };
    };
    out.push(glint(1, [-0.5, 0.6, 0.66], 0.18, 0.6)); if (skin !== 'falling') out.push(glint(2, [0.5, -0.42, 0.72], 0.08, 0.35));
  }
  return out;
}
/** A flared brass rim, its mouth at the height y. */
const flare = (id, [x, y, z], a, m) => lathe(id, [x, y - 0.2, z], [[0.075, 0], [0.09, 0.05], [a * 0.72, 0.12], [a, 0.185], [a + 0.025, 0.2], [a, 0.2], [a * 0.68, 0.14], [0.05, 0.06]], 'brass', { g: 30, ...m });

export const RIMS = -0.98;
/** How far the lever is turned: a quarter turn across the pipe when shut, along it when open. */
export const lever = (open) => (PI / 2) * (1 - open);
/** The pipe. xs: its two rims; y: their height; open: 0 shut, 1 open. */
export function pipe(id, { xs = [-1.25, 1.25], y = RIMS, z = 0, a = RIM, open = 0, tap = true, ...o } = {}) {
  const m = some(o); const low = y - 0.42; const [l, r] = xs; const mid = (l + r) / 2; const c = 0.14; const foot = low - TOP - 0.1; const turn = lever(open); const arm = 0.3;
  return [
    slab(`${id}-board`, [mid, TOP + 0.05, z], [r - l + 0.3, 0.02, 0.5], { material: 'wood', tint: TINT.dark, g: 50, ...m }),
    ...[l + 0.45, r - 0.45].map((x, i) => lathe(`${id}-foot${i}`, [x, TOP + 0.1, z], [[0, 0], [0.13, 0], [0.13, 0.03], [0.05, 0.08], [0.04, foot * 0.6], [0.075, foot * 0.86], [0.075, foot], [0, foot]], 'brass', { g: 14, ...m })),
    { id: `${id}-tube`, kind: 'tubes', material: 'brass', channel: 1, smooth: 'a pipe bent up at its ends', thick: 0.075, g: 90, paths: [[[l, y - 0.16, z], [l, low + c, z], [l + c * 0.3, low + c * 0.3, z], [l + c, low, z], ...range(5).map((i) => [lerp(l + 0.3, r - 0.3, i / 4), low, z]), [r - c, low, z], [r - c * 0.3, low + c * 0.3, z], [r, low + c, z], [r, y - 0.16, z]]], ...m },
    ...xs.map((x, i) => flare(`${id}-rim${i}`, [x, y, z], a, m)),
    ...(tap ? [
      { id: `${id}-barrel`, kind: 'disc', material: 'brass', channel: 1, pos: [mid, low, z], radius: 0.16, thick: 0.34, g: 30, float: 'the tap sits in the pipe', ...m },
      { id: `${id}-lever`, kind: 'bar', material: 'iron', channel: 1, tint: '#d9dde2', a: [mid - arm * cos(turn), low - arm * sin(turn), z + 0.24], b: [mid + arm * cos(turn), low + arm * sin(turn), z + 0.24], thick: 0.045, g: 20, float: 'the lever on the tap\'s own barrel', ...m },
    ] : []),
  ];
}
/** A stand for a cell alone: a turned brass foot and a flared rim. */
export const stand = (id, x, { y = RIMS, z = 0, a = RIM, ...o } = {}) => { const m = some(o); const H = y - 0.2 - TOP; return [lathe(`${id}-stem`, [x, TOP, z], [[0, 0], [0.3, 0], [0.3, 0.04], [0.12, 0.1], [0.06, 0.18], [0.075, H * 0.6], [0.06, H * 0.8], [0.09, H], [0, H]], 'brass', { g: 30, ...m }), flare(`${id}-rim`, [x, y, z], a, m)]; };

const LEAN = 0.5;
/** A small tablet standing on the floor, leaning back, with words on it. */
export function chip(id, words, [x, z], { h = 0.24, w = 1, tall = 0.42, tint = TINT.slate, ink = 'chalk', foot = TOP } = {}) {
  const y = foot + 0.02 + (tall / 2 + EDGE) * cos(LEAN);
  return [slab(`${id}-plate`, [x, y, z], [w, tall, 0.06], { rot: [-LEAN, 0, 0], tint, g: 24 }), { ...txt(`${id}-t`, words, [x, y + 0.12 * sin(LEAN), z + 0.12 * cos(LEAN)], { h, ink }), rot: [-LEAN, 0, 0] }];
}
/** A sign on a thin post, standing behind: its middle at the height y. */
export const sign = (id, words, [x, y, z], { w = 1.2, h = 0.26, ink = 'gold' } = {}) => [{ id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#6d747c', a: [x, TOP, z], b: [x, y - 0.2, z], thick: 0.02, g: 10 }, slab(`${id}-plate`, [x, y, z], [w, 0.3, 0.05], { tint: TINT.slate, g: 24 }), txt(`${id}-t`, words, [x, y, z + 0.1], { h, ink })];
/** An upright slate on a wooden ledge. */
export const board = (id, [x, w, h], { z = -0.12, foot = 0.12 } = {}) => [slab(`${id}-slate`, [x, TOP + foot + h / 2, z], [w, h, 0.1], { tint: TINT.slate, g: 150 }), slab(`${id}-ledge`, [x, TOP + 0.05, z + 0.17], [w + 0.1, 0.02, 0.5], { material: 'wood', tint: TINT.wood, g: 40 })];
export const LEDGE = TOP + 0.11;
/** A column whose drawn height over the ledge is exactly h. */
export const column = (id, x, h, tint, { w = 0.42, z = 0.12, material = 'stone', foot = LEDGE, ...o } = {}) => slab(`${id}-column`, [x, foot + h / 2, z], [w, Math.max(0.01, h - 2 * EDGE), 0.14], { tint, material, channel: 2, g: 60, ...o });
export const drawnHeight = (p) => p.size[1] + 2 * EDGE;
export const line = (id, paths, tint, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: 2, tint, paths, thick: 0.022, g: 90, smooth: 'a curve drawn in thread', float: 'pinned on the slate', ...o });
export const straight = (id, a, b, tint, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: 1, tint, straight: true, paths: [[a, b]], thick: 0.014, g: 30, float: 'pinned on the slate', ...o });
