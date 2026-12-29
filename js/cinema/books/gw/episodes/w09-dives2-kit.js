/**
 * What the dives w09d3 and w09d4 build with, on the wall and slate of ./w01-dkit.js: a calmer caption grid (4.2 s a caption, so that a change can finish and
 * then be looked at), vessels with a thermometer, flames and steam, balloons under a plank, leaning poles with slack cords.
 */
import { slab, bar, lathe, ring, rails, bent, text, range, TOP } from './w03-dkit.js';
import { PH, SLATE, INK, lineY } from './w01-dkit.js';
import { pose } from './w12-play.js';

const STEP = 4.2; const { PI, sin, cos, sqrt, max, min } = Math;
export const B = Object.freeze(range(6).map((i) => Math.round((0.4 + STEP * i) * 10) / 10)); export const lasts = (n) => B[n - 1] + 4.4;
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const next = { dur: 1.0, stagger: 0.2 };
export function scene(o) {
  const n = o.beats.length; const dur = lasts(n); const beats = o.beats.map((b, i) => ({ ...(typeof b === 'string' ? { say: b } : b), at: B[i] }));
  const p = pose({ look: [0, TOP + 1.36, -0.3], width: 10.4, elev: 7 }); const slide = (s) => [p.pos[0] + s * 0.14, p.pos[1], p.pos[2]];
  const camera = range(n).flatMap((i) => [{ at: i === 0 ? 0 : B[i] + 1.2, ...p, pos: slide(-1), phone: PH }, { at: i === n - 1 ? dur - 0.7 : B[i + 1] + 0.3, ...p, pos: slide(1), phone: PH }]);
  return { ...o, look: PH, beats, dur, shots: beats.map((b, i) => ({ ...(i ? { at: b.at, ...next } : { at: 0, ...first }), key: `${o.id}#${i}` })), camera };
}
export const COPPER = '#c2723f'; export const STEEL = '#8d9aa5'; export const BRASS = '#caa74e'; export const IRON = '#30343a'; export const CREAM = '#efe6d0'; export const HOT = '#d3202a'; export const INKY = '#1b1611'; export const COLD = '#3f9be0'; export const WALL = Object.freeze({ wall: '#66727a', joint: '#475058', bed: '#33363a' });
const at = (x, y, z) => [x, TOP + y, z];
/** The point a part u of the way along a path of straight pieces, and the path up to there. */
export function upto(path, u) {
  const len = path.slice(1).map((p, i) => Math.hypot(...p.map((v, d) => v - path[i][d]))); let left = max(0, min(1, u)) * len.reduce((a, b) => a + b, 0); const out = [path[0]];
  for (let i = 0; i < len.length; i += 1) { if (left >= len[i] - 1e-9) { out.push(path[i + 1]); left -= len[i]; } else { if (left > 1e-4) out.push(path[i].map((v, d) => v + ((path[i + 1][d] - v) * left) / len[i])); break; } }
  return out;
}
/** A thermometer on its board: `k` units of height for one of warmth, from y0 up; `lines` are the marks painted across the board. */
export const HEAT = Object.freeze({ y: 0.72, k: 0.42 });
export function thermometer(id, x, z, level, lines, side, vesselX) {
  const y = HEAT.y; const h = HEAT.k * max(0.03, level);
  return [slab(`${id}-board`, 'wood', CREAM, at(x, 1.35, z), [0.3, 1.5, 0.03], { g: 20 }), rails(`${id}-post`, [[at(x, 0.02, z), at(x, 0.56, z)]], 0.035, 'wood', '#6b4a2e', { g: 8 }), lathe(`${id}-bulb`, at(x, y - 0.1, z + 0.1), [[0, 0], [0.05, 0.02], [0.066, 0.06], [0.05, 0.1], [0, 0.12]], 'wax', HOT, { g: 8, float: 'the bulb on its board' }),
    bar(`${id}-glass`, at(x, y, z + 0.1), at(x, y + 1.32, z + 0.1), 0.05, 'glass', '#ffffff', { alpha: 0.22, g: 8, float: 'the tube on its board' }), bar(`${id}-column`, at(x, y, z + 0.1), at(x, y + h, z + 0.1), 0.036, 'wax', HOT, { channel: 3, g: 14, float: 'the column in its tube' }),
    ...lines.map(([v, tint], i) => bar(`${id}-line${i}`, at(x - 0.17, y + HEAT.k * v, z + 0.13), at(x + 0.17, y + HEAT.k * v, z + 0.13), 0.014, 'wood', tint, { g: 6, float: 'a line painted on the board' })),
    rails(`${id}-feeler`, [[at(x + side * 0.12, y + 0.24, z - 0.04), at(vesselX - side * 0.3, y + 0.24, z - 0.12)]], 0.014, 'brass', BRASS, { g: 6 })];
}
/** A round pot on three legs. */
export const pot = (id, x, tint) => [lathe(`${id}-pot`, at(x, 0.8, 0), [[0, 0], [0.3, 0], [0.38, 0.06], [0.4, 0.2], [0.34, 0.32], [0.12, 0.38], [0.06, 0.4], [0, 0.4]], 'brass', tint, { g: 40 }), ring(`${id}-trivet`, at(x, 0.77, 0), 0.32, 0.022, 'iron', IRON), rails(`${id}-legs`, [[-0.31, 0.12], [0.31, 0.12], [0, -0.3]].map(([a, z]) => [at(x + a, 0, z), at(x + a, 0.78, z)]), 0.022, 'iron', IRON)];
/** A pot with a spout on side e and a hoop to carry it by: a kettle. */
export const kettle = (id, x, tint, e = 1) => [...pot(id, x, tint), rails(`${id}-spout`, [[at(x + e * 0.34, 0.95, 0), at(x + e * 0.5, 1.06, 0), at(x + e * 0.56, 1.2, 0)]], 0.045, 'brass', tint, { g: 10 }), bent(`${id}-grip`, [range(13).map((i) => at(x + 0.27 * cos((i * PI) / 12), 1.07 + 0.32 * sin((i * PI) / 12), -0.1))], 0.022, 'iron', IRON, 'a round handle', { g: 10 })];
/** A spirit lamp whose flame is as tall as it is strong. */
export function lamp(id, x, strength, l, y = 0.005) {
  const h = 0.1 + 0.09 * strength; const r = 0.05 + 0.02 * strength; const s = 1 + 0.04 * sin(l * 9 + x); const leaf = (k, w) => [[0, 0], [w * r, 0.12 * k * h * s], [w * r * 0.92, 0.35 * k * h * s], [w * r * 0.45, 0.72 * k * h * s], [0, k * h * s]];
  return [lathe(`${id}-lamp`, at(x, y, 0.02), [[0, 0], [0.17, 0], [0.17, 0.1], [0.06, 0.17], [0.04, 0.22], [0, 0.22]], 'brass', '#9a8348', { g: 14 }), ...(strength > 0.02 ? [lathe(`${id}-flame`, at(x, y + 0.2, 0.02), leaf(1, 1), 'wax', '#ff8a1e', { channel: 3, g: 14 }), lathe(`${id}-heart`, at(x, y + 0.21, 0.02 + r * 0.8), leaf(0.55, 0.5), 'wax', '#ffe48a', { channel: 3, g: 6, float: 'the bright heart of the flame' })] : [])];
}
/** A glass pipe; steam in it from its start to the part u, as thick as it is much, with puffs that run along. */
export function steam(id, path, u, flow, l) {
  const pipe = rails(`${id}-pipe`, [path], 0.05, 'brass', '#dfe9ee', { alpha: 0.28, g: 30 }); if (!(u > 0.01 && flow > 0.01)) return [pipe]; const way = upto(path, u); const w = 0.012 + 0.022 * sqrt(min(3, flow)); if (way.length < 2) return [pipe];
  return [pipe, rails(`${id}-steam`, [way], w, 'chalk', '#ffffff', { channel: 3, g: 24, float: 'steam in the pipe' }), { id: `${id}-puffs`, kind: 'spheres', material: 'ice', channel: 3, tint: '#ffffff', points: range(7).map((i) => upto(way, (i / 7 + l * 0.22) % 1).at(-1)), radius: w * 1.5, g: 8, float: 'puffs in the pipe' }];
}
/** A ball valve in a level pipe: the handle lies along the pipe when it is open. */
export const valve = (id, x, y, open) => { const a = (1 - open) * (PI / 2); return [lathe(`${id}-valve`, at(x, y - 0.085, 0), [[0, 0], [0.06, 0.02], [0.085, 0.085], [0.06, 0.15], [0, 0.17]], 'brass', BRASS, { g: 8, float: 'a valve in its pipe' }), bar(`${id}-handle`, at(x, y, 0.1), [x + 0.34 * cos(a), TOP + y - 0.34 * sin(a), 0.1], 0.026, 'iron', HOT, { g: 8, float: 'the handle on its valve' })]; };
/** A chalk bar in row n of the slate, from x on, w long. */
export const strip = (id, x, w, n, ink) => (w > 0.012 ? [{ id, kind: 'slab', material: 'chalk', channel: 3, tint: INK[ink] ?? ink, pos: [x + w / 2, TOP + SLATE.y + lineY(n), SLATE.z + 0.075], size: [w, 0.13, 0.012], g: 14, k: 0.6, float: 'a bar drawn on the slate' }] : []);
/** A flag on a pole: down or up. */
export const flag = (id, x, up, z = 0) => [rails(`${id}-pole`, [[at(x, 0, z), at(x, 1.95, z)]], 0.018, 'iron', IRON, { g: 8 }), slab(`${id}-flag`, 'wax', '#2f9e57', at(x, 0.3 + 1.45 * up, z + 0.04), [0.26, 0.2, 0.02], { channel: 3, g: 10 })];
export { plate, fall, pool } from './w07-dives-kit.js';
export { room, note, slate, say, from, field, axes, curve, mark, across, set, badge, clamp01, ease } from './w03-dkit.js';
export { slab, bar, lathe, ring, rails, bent, text, range, TOP, at };
