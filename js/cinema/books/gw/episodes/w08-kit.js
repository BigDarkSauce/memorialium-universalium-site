/**
 * Film w08 (book gw): the things it draws, on w01's kit (read only). Built as the real things are (sources in the film's credit):
 * - an aqueduct channel: a U-shaped trough of stone on a wall pierced by arches, one arch for every unit of length, so that lengths can be counted;
 * - a gate house: a masonry tank, two timber posts, a gate of boards laid lengthwise and strapped with iron that slides up between them, two chains
 *   to a windlass under the head beam;
 * - a basin on a stem, turned in stone; a splash of drops thrown up in arcs when the water comes;
 * - broad and narrow flumes on a stone wall, each closed by an iron plate that a screw lifts: water let through = width x opening;
 * - glass jars with a brass ring at the level that is wanted;
 * - a warp: threads of ten lengths between a wooden beam and brass pins; a wire across it.
 * Where the water stands in a channel comes from the speed the film gives it, not from its slope; the film says so.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof } from './w01-kit.js';
import { chain } from '../../../../core/cinema/props.js';
import * as V from './w08-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof };
const { PI, sin, cos, atan, hypot } = Math;
export const TINT = Object.freeze({ stone: '#a0978a', pale: '#b9b0a2', dark: '#6b645b', water: '#2f9fe8', foam: '#e8f6ff', wood: '#8a6239', iron: '#5b626b', lit: '#f0b03c' });
const snap = (v, s = 0.01) => Math.round(v / s) * s;
const ex = (id, material, tint, pos, outline, depth, o = {}) => ({ id, kind: 'extrude', material, channel: 1, tint, pos, outline, depth, bevel: 0.006, g: 60, ...o });
const box = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
const water = (id, pos, outline, depth, o = {}) => ({ id, kind: 'extrude', material: 'wax', channel: 2, tint: TINT.water, pos, outline, depth, bevel: 0, g: 40, ...o });

// ---- the race: five channels from one gate ---------------------------------------------------------------------------------------------
export const RC = Object.freeze({ unit: 0.52, z0: -2.1, gap: 0.9, head: 1.82, slope: 0.04, w: 0.3, wall: 0.045, deep: 0.13, r: 0.36, bowl: 0.3 });
export const laneX = (i, n = 5) => (i - (n - 1) / 2) * RC.gap;
/** The slope of a channel: one and the same (tilt 0), or in proportion to its length (tilt 1). */
export const slopeOf = (len, tilt) => RC.slope * lerp(1, len, snap(tilt, 0.05));
/** Where a channel of length `len` ends: z and the height of its bed, and its length along the slope. */
export function laneEnd(len, tilt) { const run = len * RC.unit; const s = slopeOf(len, tilt); return { z: RC.z0 + run, y: TOP + RC.head - s * run, long: run * hypot(1, s), a: atan(s) }; }
export const rimOf = (len, tilt) => laneEnd(len, tilt).y - 0.1;

const ARCH = Object.freeze({ half: 0.18, under: 0.16 });
/** The wall under a channel: seen from its side, its top follows the slope and one arch stands under each unit of length. */
function arcade(id, x, len, tilt) {
  const run = len * RC.unit; const s = slopeOf(len, tilt); const top = (u) => RC.head - s * u - 0.012; const path = [[0, top(0)], [0, 0]];
  for (let k = 0; k < len; k += 1) {
    const c = (k + 0.5) * RC.unit; const crown = top(c + ARCH.half) - ARCH.under; const spring = crown - ARCH.half; if (spring < 0.12) continue;
    path.push([c - ARCH.half, 0], [c - ARCH.half, spring]); for (let j = 1; j < 8; j += 1) { const a = PI - (PI * j) / 8; path.push([c + ARCH.half * cos(a), spring + ARCH.half * sin(a)]); } path.push([c + ARCH.half, spring], [c + ARCH.half, 0]);
  }
  path.push([run, 0], [run, top(run)]);
  return ex(`${id}-wall`, 'stone', TINT.dark, [x, TOP, RC.z0], path, 0.2, { rot: [0, -PI / 2, 0], g: 60 + 14 * len });
}
const trough = (w, h, t) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [w / 2 - t, h], [w / 2 - t, 0.03], [-w / 2 + t, 0.03], [-w / 2 + t, h], [-w / 2, h]];
/** A channel with its wall; `front` (0 to 1) of it is wet. */
export function lane(id, x, len, { tilt = 0, front = 0, flow = 0, t = 0, w = RC.w } = {}) {
  const e = laneEnd(len, tilt); const dir = [0, -sin(e.a), cos(e.a)]; const at = (u, up = 0) => [x, TOP + RC.head + dir[1] * u + up, RC.z0 + dir[2] * u]; const wet = snap(front * e.long, 0.01);
  const foam = wet > 0.12 ? range(Math.floor(wet / 0.24)).map((j) => at(((j * 0.24 + flow) % wet + wet) % wet, 0.115)).map((p, j) => [p[0] + (hash(j, 5) - 0.5) * (w - 0.17), p[1], p[2]]) : [];
  return [arcade(id, x, len, tilt),
    ex(`${id}-bed`, 'stone', TINT.pale, at(e.long / 2), trough(w, RC.deep, RC.wall), e.long, { rot: [e.a, 0, 0], g: 40 + 10 * len }),
    ...(wet > 0.04 ? [water(`${id}-run`, at(wet / 2), [[-w / 2 + RC.wall, 0.028], [w / 2 - RC.wall, 0.028], [w / 2 - RC.wall, 0.1], [-w / 2 + RC.wall, 0.1]], wet, { rot: [e.a, 0, 0] })] : []),
    ...(foam.length ? [{ id: `${id}-foam`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.foam, points: foam, radius: 0.017, g: 16, float: 'foam carried on the running water' }] : []),
    ...(wet > 0.06 && front < 1 ? [{ id: `${id}-tip`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.foam, points: range(7).map((j) => { const p = at(wet - 0.02 - 0.05 * hash(j, 2), 0.1 + 0.04 * Math.abs(sin(9 * t + j))); return [x + ((j - 3) / 3) * (w / 2 - RC.wall - 0.03), p[1], p[2]]; }), radius: 0.032, g: 24, float: 'the foaming front of the water' }] : [])];
}
/** A stone basin on its stem. */
export function basin(id, x, len, { tilt = 0, level = 0, r = RC.r } = {}) {
  const e = laneEnd(len, tilt); const z = e.z + r + 0.03; const rim = snap(rimOf(len, tilt) - TOP); const b = rim - RC.bowl; const D = RC.bowl;
  const stem = b < 0.08 ? [[0, 0], [r * 0.7, 0]] : [[0, 0], [r * 0.75, 0], [r * 0.75, 0.05], [r * 0.42, 0.1], [r * 0.38, b * 0.55], [r * 0.5, b]];
  const low = Math.max(b, 0); const h = (u) => low + (rim - low) * u; const y = snap(0.35 + 0.5 * clamp01(level), 0.02);
  return [{ id: `${id}-basin`, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.pale, pos: [x, TOP, z], g: 70, profile: [...stem, [r * 0.86, h(0.3)], [r, h(0.75)], [r * 1.05, h(0.9)], [r * 1.05, rim], [r * 0.92, rim], [r * 0.88, h(0.75)], [r * 0.7, h(0.35)], [0, h(0.24)]] },
    ...(level > 0.02 ? [{ id: `${id}-pool`, kind: 'lathe', material: 'wax', channel: 2, tint: TINT.water, pos: [x, TOP, z], g: 40, profile: [[r * 0.6, h(y) - 0.02], [r * (0.62 + 0.3 * y), h(y)], [0, h(y)]] },
      { id: `${id}-top`, kind: 'water', material: 'water', channel: 2, tint: '#7ccaff', pos: [x, TOP + h(y) + 0.012, z], radius: r * (0.6 + 0.3 * y), g: 30 }] : [])];
}
/** The splash `age` seconds after the water came: one tall burst, then a low spring for as long as the water runs. */
export function splash(id, x, len, age, { tilt = 0, r = RC.r } = {}) {
  if (!(age > 0)) return []; const e = laneEnd(len, tilt); const z = e.z + r + 0.03; const y0 = rimOf(len, tilt) - 0.08; const G = 5.2;
  const burst = (n, up, out, u, seed) => range(n).map((j) => { const a = 2 * PI * (j / n) + seed; const v = up * (0.72 + 0.28 * hash(j, seed + 3)); const q = out * (0.6 + 0.4 * hash(j, seed + 7)); return [x + cos(a) * q * u, y0 + v * u - 0.5 * G * u * u, z + sin(a) * q * u]; }).filter((p) => p[1] > y0 - 0.05);
  const pts = [...(age < 1.2 ? [...burst(22, 3.2, 0.5, age, 1), ...burst(12, 2.5, 0.24, age, 2)] : []), ...range(4).flatMap((k) => { const u = (age + k * 0.22) % 0.88; return age > 0.5 ? burst(9, 2.25, 0.4, u, 4 + k) : []; })];
  if (!pts.length) return [];
  return [{ id: `${id}-splash`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.foam, points: pts, radius: 0.03, g: 60, float: 'drops thrown up by the water' }];
}
/** The gate house over the heads of n channels: `up` 0 shut, 1 lifted. */
export function gateHouse(id, up, { n = 5 } = {}) {
  const w = n * RC.gap + 0.1; const H = TOP + RC.head; const zg = RC.z0 - 0.09; const zb = RC.z0 - 0.62; const lift = snap(0.4 * up); const beam = H + 1.16; const px = w / 2 + 0.09;
  const plank = (k) => ex(`${id}-board${k}`, 'wood', k === 1 ? '#9a7044' : TINT.wood, [0, H + 0.02 + lift + k * 0.165, zg], box(w, 0.155), 0.07, { g: 60, bevel: 0.012 });
  const wallTop = 0.52; const side = (s) => ex(`${id}-side${s}`, 'stone', TINT.dark, [s * (w / 2 + 0.09), H - 0.02, zb], box(0.18, wallTop), 0.9, { g: 40 });
  return [
    ex(`${id}-base`, 'stone', TINT.dark, [0, TOP, zb], [[-w / 2 - 0.26, 0], [w / 2 + 0.26, 0], [w / 2 + 0.26, 0.12], [w / 2 + 0.18, 0.16], [w / 2 + 0.18, RC.head], [-w / 2 - 0.18, RC.head], [-w / 2 - 0.18, 0.16], [-w / 2 - 0.26, 0.12]], 0.96, { g: 200, bevel: 0.015 }),
    side(-1), side(1), ex(`${id}-back`, 'stone', TINT.dark, [0, H - 0.02, zb - 0.42], box(w + 0.02, wallTop), 0.12, { g: 60 }),
    water(`${id}-pool`, [0, H, zb + 0.02], box(w - 0.02, 0.4), 0.72, { g: 120 }),
    ...[-1, 1].map((s) => ex(`${id}-post${s}`, 'wood', TINT.wood, [s * px, H + 0.48, zg], box(0.16, 0.62), 0.16, { g: 30 })),
    ex(`${id}-beam`, 'wood', TINT.wood, [0, beam - 0.08, zg], box(w + 0.5, 0.14), 0.2, { g: 60, bevel: 0.012 }),
    ...range(3).map(plank), ...[-0.36, 0, 0.36].map((u, k) => ex(`${id}-strap${k}`, 'iron', TINT.iron, [u * w, H + 0.03 + lift, zg + 0.046], box(0.07, 0.47), 0.022, { g: 14 })),
    ...[-0.36, 0.36].map((u, k) => chain(`${id}-chain${k}`, [u * w, H + 0.49 + lift, zg], [u * w, beam - 0.06, zg], { link: 0.07, thick: 0.012, material: 'iron', channel: 1 })),
  ];
}
/** The whole race at the model's time `s` (units), under a rule of speed; now = seconds of film since the gate rose, k = seconds a unit. */
export function race(id, { arrive, tilt = 0, since = -1, k = 1.6, t = 0, labels = true, inks = null } = {}) {
  const up = ease(clamp01(since / 0.5)); const s = Math.max(0, since) / k;
  return [...gateHouse(`${id}g`, up), ...V.L.flatMap((len, i) => {
    const x = laneX(i); const age = since - arrive[i] * k; const front = since > 0 ? clamp01(s / arrive[i]) : 0; const speed = (len * RC.unit) / (arrive[i] * k);
    return [...lane(`${id}l${i}`, x, len, { tilt, front, flow: since > 0 ? since * speed : 0, t }), ...basin(`${id}l${i}`, x, len, { tilt, level: clamp01(age / 1.6) }), ...splash(`${id}l${i}`, x, len, age, { tilt }),
      ...(labels && age > 0.35 ? [txt(`${id}-t${i}`, V.said(arrive[i]), [x, rimOf(len, tilt) - 0.17, laneEnd(len, tilt).z + 2 * RC.r + 0.13], { h: 0.27, ink: inks ? inks[i] : 'gold' })] : [])];
  })];
}

// ---- broad and narrow flumes with iron gates ---------------------------------------------------------------------------------------------
export const FL = Object.freeze({ unit: 0.27, open: 0.52, bed: 1.86, high: 0.62, z0: -1.7, z1: -0.28, jarZ: 0.36, jarR: 0.47, jarH: 1.42, full: 1.6 });
/** The height of a level in a jar for a share of the whole. */
export const levelOf = (s) => 0.06 + FL.jarH * 0.86 * clamp01(s * FL.full * 0.72);
/**
 * One flume at x of width p, its iron gate open by z, its jar at `share` with a brass ring at `want`. Water let through: p x z.
 */
export function flume(id, x, { p, z, share, want, tint = TINT.water, run = 1, name }) {
  const w = p * FL.unit; const y = TOP + FL.bed; const zm = (FL.z0 + FL.z1) / 2; const len = FL.z1 - FL.z0; const o = Math.max(0, snap(FL.open * z, 0.002)); const lv = snap(levelOf(share), 0.004); const r = FL.jarR; const face = FL.z1 + 0.06;
  const low = TOP + lv; const fall = y + 0.02 - low;
  return [
    ex(`${id}-flume`, 'wood', TINT.wood, [x, y, zm], [[-w / 2 - 0.06, -0.05], [w / 2 + 0.06, -0.05], [w / 2 + 0.06, FL.high], [w / 2, FL.high], [w / 2, 0], [-w / 2, 0], [-w / 2, FL.high], [-w / 2 - 0.06, FL.high]], len, { g: 90, bevel: 0.008 }),
    water(`${id}-in`, [x, y, zm - 0.02], box(w - 0.01, FL.high - 0.12), len - 0.05, { g: 50, tint }),
    ex(`${id}-plate`, 'iron', TINT.iron, [x, y + o, face - 0.03], box(w + 0.02, FL.high - 0.02), 0.035, { g: 60 }),
    ...[-1, 1].map((s) => ex(`${id}-post${s}`, 'wood', '#6d4a2a', [x + s * (w / 2 + 0.035), y - 0.05, face - 0.03], box(0.07, FL.high + 0.62), 0.09, { g: 24 })),
    ex(`${id}-head`, 'wood', '#6d4a2a', [x, y + FL.high + 0.5, face - 0.03], box(w + 0.2, 0.09), 0.12, { g: 24 }),
    bar(`${id}-screw`, [x, y + o + FL.high - 0.04, face - 0.03], [x, y + FL.high + 0.78, face - 0.03], 'brass', 0.022, { g: 12 }),
    { id: `${id}-wheel`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y + FL.high + 0.7, face - 0.03], rot: [PI / 2, 0, 0], radius: 0.1, thick: 0.017, g: 14, float: 'the hand wheel turns on the screw by two thin spokes' },
    ...(o > 0.004 && run > 0 ? [water(`${id}-mouth`, [x, y + 0.004, face - 0.035], box(w - 0.02, o), 0.06, { g: 20, tint }),
      water(`${id}-fall`, [x, low - 0.01, FL.jarZ - 0.12], box(w - 0.03, fall + Math.min(o, 0.06)), 0.028 + 0.05 * o, { g: 60, tint: '#63bdf5', float: 'a sheet of water falling from the gate' }),
      water(`${id}-lip`, [x, y, (face + FL.jarZ - 0.12) / 2], box(w - 0.03, Math.min(o, 0.05)), FL.jarZ - 0.12 - face + 0.05, { g: 10, tint: '#63bdf5', float: 'water shooting out under the gate' })] : []),
    { id: `${id}-jar`, kind: 'lathe', material: 'glass', channel: 2, tint: '#7d95a0', pos: [x, TOP, FL.jarZ], g: 80, profile: [[0, 0], [r, 0], [r, FL.jarH], [r * 1.04, FL.jarH + 0.02], [r * 0.96, FL.jarH + 0.03], [r * 0.95, 0.04], [0, 0.04]] },
    { id: `${id}-fill`, kind: 'lathe', material: 'wax', channel: 2, tint, pos: [x, TOP + 0.045, FL.jarZ], g: 90, profile: [[0, 0], [r * 0.92, 0], [r * 0.92, lv - 0.045], [0, lv - 0.045]] },
    ...(want === undefined ? [] : [{ id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + levelOf(want), FL.jarZ], rot: [PI / 2, 0, 0], radius: r * 1.035, thick: 0.02, g: 40 }]),
    ...(name ? [txt(`${id}-name`, name, [x, y + 0.36 + o * 0.5, face + 0.13], { h: 0.2, ink: 'chalk' })] : []),
  ];
}
/** The wall that carries n flumes, with a round arch behind each jar. */
export const pier = (id, w) => ex(`${id}-pier`, 'stone', TINT.dark, [0, TOP, (FL.z0 + FL.z1) / 2 - 0.12], box(w, FL.bed - 0.055), FL.z1 - FL.z0 - 0.24, { g: 220, bevel: 0.015 });

// ---- the warp: threads of many lengths ---------------------------------------------------------------------------------------------------
export const WP = Object.freeze({ unit: 0.46, gap: 0.42, z0: -2.35, y: TOP + 0.42, board: 0.16, hue: '#d9c08a' });
export const warpX = (i, n = 10) => (i - (n - 1) / 2) * WP.gap;
/** Ten threads of length 1 to 10 between a beam and brass pins; beads run at speed theta L; a wire lies across at distance d. */
export function warp(id, { s = -1, wire = 0, beads = true, lit = null } = {}) {
  const n = V.MANY.M; const zw = WP.z0 + V.MANY.d * WP.unit; const span = n * WP.gap + 0.3; const long = n * WP.unit + 0.7; const top = TOP + WP.board;
  const run = (L) => clamp01(s * V.MANY.theta) * L; // in units of length: every bead reaches its own end at 1 / theta
  return [
    ex(`${id}-board`, 'wood', '#4a3323', [0, TOP + 0.02, WP.z0 + long / 2 - 0.3], box(span, WP.board - 0.03), long, { g: 200, bevel: 0.012 }),
    ex(`${id}-beam`, 'wood', TINT.wood, [0, top - 0.02, WP.z0], box(span, WP.y - top + 0.09), 0.14, { g: 60, bevel: 0.02 }),
    { id: `${id}-pins`, kind: 'tubes', material: 'brass', channel: 1, straight: true, thick: 0.028, g: 60, paths: range(n).map((i) => { const z = WP.z0 + (i + 1) * WP.unit; return [[warpX(i), top - 0.03, z], [warpX(i), WP.y + 0.05, z]]; }) },
    { id: `${id}-threads`, kind: 'tubes', material: 'thread', channel: 1, tint: WP.hue, straight: true, thick: 0.02, g: 260, paths: range(n).map((i) => [[warpX(i), WP.y, WP.z0], [warpX(i), WP.y, WP.z0 + (i + 1) * WP.unit]]) },
    ...(beads ? [{ id: `${id}-beads`, kind: 'spheres', material: 'gold', channel: 3, points: range(n).map((i) => [warpX(i), WP.y + 0.02, WP.z0 + 0.1 + run(i + 1) * WP.unit * 0.98]), radius: 0.085, g: 90, float: 'beads strung on the threads' }] : []),
    ...(wire > 0 ? [bar(`${id}-wire`, [-span / 2 + 0.02, WP.y + 0.16, zw], [span / 2 - 0.02, WP.y + 0.16, zw], 'iron', 0.022, { tint: '#d8dee6', g: 60, alpha: wire }), ...[-1, 1].map((e) => bar(`${id}-stand${e}`, [e * (span / 2 - 0.05), top - 0.03, zw], [e * (span / 2 - 0.05), WP.y + 0.135, zw], 'iron', 0.03, { tint: '#d8dee6', g: 12, alpha: wire }))] : []),
    ...(lit?.length ? [{ id: `${id}-marks`, kind: 'spheres', material: 'gold', channel: 3, points: lit.map((i) => [warpX(i), WP.y + 0.27, zw]), radius: 0.06, g: 40, float: 'a mark left on the wire by each bead' }] : []),
  ];
}

// ---- two sheets across each other ---------------------------------------------------------------------------------------------------------
export const SH = Object.freeze({ half: 1.95, gap: 0.78, low: TOP + 0.5, up: TOP + 0.98 });
export const rowZ = (i) => (i - 2) * SH.gap; export const colX = (i) => (i - 2) * SH.gap;
/** Five strips of three threads running left to right; `second` (0..1) lays five more across; u: how far the bead of a row has run. */
export function sheets(id, { second = 0, row = null, col = null, u = 0, cross = false } = {}) {
  const H = SH.half + 0.1; const strip = (f) => range(5).flatMap((i) => [-0.09, 0, 0.09].map((d) => f(i, d)));
  const rail = (k, a, b) => bar(`${id}-rail${k}`, a, b, 'wood', 0.05, { tint: TINT.wood, g: 40 });
  return [
    ...[[-H, -H], [H, -H], [-H, H], [H, H]].map(([x, z], k) => ({ id: `${id}-leg${k}`, kind: 'lathe', material: 'wood', channel: 1, tint: '#6d4a2a', pos: [x, TOP, z], g: 40, profile: [[0, 0], [0.1, 0], [0.1, 0.05], [0.06, 0.12], [0.075, 0.3], [0.055, 0.5], [0.075, 0.8], [0.06, 1.0], [0.09, 1.06], [0.05, 1.14], [0, 1.16]] })),
    rail('a', [-H, SH.low, -H], [-H, SH.low, H]), rail('b', [H, SH.low, -H], [H, SH.low, H]), rail('c', [-H, SH.up, -H], [H, SH.up, -H]), rail('d', [-H, SH.up, H], [H, SH.up, H]),
    { id: `${id}-rows`, kind: 'tubes', material: 'thread', channel: 1, tint: '#e0a94a', straight: true, thick: 0.02, g: 220, paths: strip((i, d) => [[-H, SH.low, rowZ(i) + d], [H, SH.low, rowZ(i) + d]]) },
    ...(second > 0.02 ? [{ id: `${id}-cols`, kind: 'tubes', material: 'thread', channel: 2, tint: '#58c3c9', straight: true, thick: 0.02, g: 220, paths: strip((i, d) => [[colX(i) + d, SH.up, -H], [colX(i) + d, SH.up, -H + 2 * H * snap(second, 0.02)]]) }] : []),
    ...(row === null ? [] : [{ id: `${id}-news`, kind: 'spheres', material: 'gold', channel: 3, points: [-0.09, 0, 0.09].map((d) => [lerp(-H, H, u), SH.low + 0.02, rowZ(row) + d]), radius: 0.07, g: 30, float: 'beads strung on the threads' }]),
    ...(col === null ? [] : [{ id: `${id}-awake`, kind: 'tubes', material: 'brass', channel: 3, tint: '#9ff4f2', straight: true, thick: 0.034, g: 60, paths: [-0.09, 0, 0.09].map((d) => [[colX(col) + d, SH.up, -H], [colX(col) + d, SH.up, H]]) }]),
    ...(cross ? [bar(`${id}-knot`, [colX(col), SH.low, rowZ(row)], [colX(col), SH.up, rowZ(row)], 'gold', 0.06, { g: 30, channel: 3 }), { id: `${id}-cell`, kind: 'lathe', material: 'gold', channel: 3, pos: [colX(col), SH.up, rowZ(row)], g: 40, profile: [[0, 0], [0.13, 0.05], [0.17, 0.16], [0.12, 0.28], [0, 0.33]] }] : []),
  ];
}

// ---- two nerve paths of a rat, to scale --------------------------------------------------------------------------------------------------
export const RT = Object.freeze({ mm: 0.235, x0: -1.98, y: Object.freeze([TOP + 2.0, TOP + 0.85]), hang: 0.3 });
/** Two threads of 8.3 and 15.8 mm from one post to a bell each; ms: how long the beads have run; times: when they arrive. */
export function paths(id, { ms, times }) {
  return V.RAT.flatMap((r, i) => { const x1 = RT.x0 + r.mm * RT.mm; const y = RT.y[i]; const u = clamp01(ms / times[i]); const rung = ms >= times[i]; const z = 0.45 * i; const post = (n, x) => ({ id: `${id}-peg${i}${n}`, kind: 'lathe', material: 'wood', channel: 1, tint: '#6d4a2a', pos: [x, TOP, z], g: 40, profile: [[0, 0], [0.13, 0], [0.13, 0.05], [0.05, 0.1], [0.045, y - TOP - 0.05], [0.07, y - TOP], [0.06, y - TOP + 0.08], [0, y - TOP + 0.09]] });
    return [post('s', RT.x0), post('e', x1), { id: `${id}-path${i}`, kind: 'tubes', material: 'thread', channel: 1, tint: '#e0a94a', straight: true, thick: 0.018 + 0.014 * i, g: 90, paths: [[[RT.x0, y, z], [x1, y, z]]] },
      { id: `${id}-bead${i}`, kind: 'spheres', material: 'gold', channel: 3, points: [[lerp(RT.x0, x1, u), y, z]], radius: 0.1, g: 30, float: 'a bead strung on the thread' },
      { id: `${id}-bell${i}`, kind: 'lathe', material: 'brass', channel: 2, tint: rung ? '#ffd873' : '#8f7434', pos: [x1, y + 0.08, z], g: 40, profile: [[0.17, 0], [0.18, 0.02], [0.13, 0.11], [0.1, 0.22], [0.05, 0.28], [0, 0.29]] }]; });
}
