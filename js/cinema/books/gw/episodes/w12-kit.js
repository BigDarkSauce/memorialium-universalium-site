/**
 * Film w12 (book gw): the things it draws, on w01's kit (read only). Built as the real things are (sources in the film's credit):
 * - a tree: a trunk that tapers from a flared foot, branches that leave it upward and bend out, and a crown of overlapping leafy masses, the lower
 *   and farther ones darker. A tall tree has a clear trunk and a domed crown; a sapling in shade spreads its few leaves in flat layers near the top;
 * - crowns that nearly touch and leave gaps, as neighbours in a closed canopy do;
 * - the sapling's own stake, with a red tip, so that it is known again in every wood;
 * - light as beads that fall from above, each tree catching its share of them; logs, planks, a slope of stone, sprouts in a bed.
 * The height of a tree is its cell's activity, exactly: `scale` units of the scene for one unit of activity.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, proof } from './w01-kit.js';
import * as V from './w12-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, proof };
const { PI, sin, cos, max, min, round } = Math;
export const TINT = Object.freeze({ soil: '#3b3a26', bark: '#6d5038', pale: '#a5835a', dry: '#8f6b3c', stake: '#c9a56a', red: '#d0432f', stone: '#8f867a', dark: '#5b554d', gold: '#f0b03c', light: '#ffdf8a', cord: '#e3c67e', wood: '#8a6239', live: '#7cc254' });
/** Leaves of three depths: shaded, middle, sunlit; the sapling's are a fresher green. */
const GREEN = Object.freeze({ tree: ['#2f6a3a', '#4f9648', '#86bf5e'], sapling: ['#66a542', '#98d158', '#c9ec7c'] });
const mix = (a, b, u) => `#${[1, 3, 5].map((i) => round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp01(u))).toString(16).padStart(2, '0')).join('')}`;
const step = (v, s) => round(v / s) * s;
const q3 = (v) => round(v * 1000) / 1000;

const OUT = new Map();
/** The outline of a leafy mass: leaf tips all round, each a little different. */
export function leafy(rx, ry, seed) {
  const key = `${q3(rx)}|${q3(ry)}|${seed}`; if (OUT.has(key)) return OUT.get(key);
  const n = 12; const out = range(n).flatMap((i) => {
    const a = (2 * PI * (i + 0.3 * hash(i, seed))) / n; const w = (2 * PI) / n; const r = 0.86 + 0.14 * hash(i, seed + 7);
    return [[a, 0.83 * r], [a + w * 0.34, 1.0 * r], [a + w * 0.6, 1.09 * r]].map(([b, s]) => [q3(cos(b) * s * rx), q3(sin(b) * s * ry)]);
  });
  OUT.set(key, out); return out;
}
/** Leafy masses of a crown, in units of its radius and height: [across, up, toward us, half width, half height, depth of green]. */
const DOME = Object.freeze([[-0.42, 0.42, -0.34, 0.56, 0.28, 0], [0.44, 0.48, -0.34, 0.54, 0.28, 0], [0, 0.68, -0.3, 0.62, 0.26, 0], [-0.62, 0.3, -0.02, 0.38, 0.19, 1], [0.64, 0.36, -0.04, 0.36, 0.18, 1], [0.04, 0.2, 0.1, 0.54, 0.17, 1], [-0.42, 0.64, 0.06, 0.42, 0.2, 1], [0.42, 0.7, 0.04, 0.4, 0.18, 1], [0, 0.86, 0.02, 0.46, 0.14, 2], [-0.32, 0.4, 0.3, 0.33, 0.13, 2], [0.36, 0.5, 0.28, 0.3, 0.12, 2], [0, 0.62, 0.34, 0.32, 0.12, 2]]);
const TIERS = Object.freeze([[-0.42, 0.12, -0.1, 0.56, 0.12, 0], [0.46, 0.2, 0.08, 0.52, 0.12, 0], [-0.4, 0.46, 0.14, 0.54, 0.12, 1], [0.4, 0.56, -0.08, 0.5, 0.12, 1], [0.04, 0.72, 0.18, 0.46, 0.11, 2], [0, 0.93, 0, 0.26, 0.1, 2]]);
const TUFT = Object.freeze([[-0.4, 0.3, 0, 0.5, 0.2, 0], [0.4, 0.5, 0.06, 0.5, 0.2, 1], [0, 0.85, 0.1, 0.4, 0.2, 2]]);

export const radiusOf = (H, wide = 0.3) => max(0.1, H * wide);
/**
 * A tree of activity v at [x, z] on ground y. o: { scale, form: 'tree' | 'sapling' | 'tuft', wide (crown radius over height), from0 (the activity it
 * began with: it dries as it falls under that) }. The top of its trunk stands exactly scale * v over the ground.
 */
export function tree(id, x, z, v, o = {}) {
  const { scale = 5.6, form = 'tree', y = TOP, from0 = v, seed = 1 } = o; const sap = form !== 'tree'; const wide = o.wide ?? (sap ? 0.42 : 0.37); const H = v * scale; const dry = clamp01(1.25 * (1 - v / max(1e-9, from0)));
  const bark = mix(sap ? TINT.pale : TINT.bark, TINT.dry, dry);
  if (H < 0.05) return [{ id: `${id}-trunk`, kind: 'lathe', material: 'wood', channel: 1, tint: TINT.dry, pos: [x, y, z], g: 20, profile: [[0, 0], [0.035, 0], [0.022, 0.03], [0, max(0.012, q3(H))]] },
    ...range(3).map((i) => ({ id: `${id}-fallen${i}`, kind: 'extrude', material: 'leaf', channel: 2, tint: ['#8a5f2c', '#a5742f', '#6f4c26'][i], pos: [x + 0.2 * (i - 1) + 0.05, y + 0.03, z + 0.1 * ((i * 2) % 3)], rot: [-PI / 2, 0, 1.3 * i], depth: 0.02, bevel: 0.003, g: 20, outline: BIGLEAF }))];
  const h = step(H, 0.012); const r = (sap ? 0.016 : 0.02) + H * (sap ? 0.022 : 0.034); const R = step(radiusOf(H, wide), 0.02); const base = H * (sap ? 0.34 : 0.4); const C = H - base; const table = form === 'tree' ? DOME : form === 'tuft' ? TUFT : TIERS; const greens = GREEN[o.green ?? (sap ? 'sapling' : 'tree')];
  const place = table.map(([a, b]) => [x + a * R * (1 - 0.25 * dry), y + base + C * b - dry * 0.16 * H * Math.abs(a), 0]);
  return [
    { id: `${id}-trunk`, kind: 'lathe', material: 'wood', channel: 1, tint: bark, pos: [x, y, z], g: 60, profile: [[0, 0], [q3(r * 1.9), 0], [q3(r * 1.25), q3(h * 0.045)], [q3(r), q3(h * 0.14)], [q3(r * 0.78), q3(h * 0.5)], [q3(r * 0.4), q3(h * 0.82)], [0.006, h], [0, h]] },
    { id: `${id}-limbs`, kind: 'tubes', material: 'root', channel: 1, tint: bark, thick: q3(max(0.007, r * 0.3)), g: 50, smooth: 'a branch leaves the trunk upward and bends out', paths: table.slice(0, form === 'tree' ? 8 : 5).map(([a, b, c], i) => { const low = base + C * max(0, b - 0.32); const [px, py] = place[i]; const pz = z + c * R * 0.8; return [[x, y + step(low, 0.02), z], [q3(lerp(x, px, 0.45)), q3(step(lerp(y + low, py, 0.6), 0.02)), q3(lerp(z, pz, 0.5))], [q3(step(px, 0.02)), q3(step(py, 0.02)), q3(pz)]]; }) },
    ...table.map(([a, , c, w, t, g], i) => ({ id: `${id}-leaf${i}`, kind: 'extrude', material: 'leaf', channel: 2, tint: mix(greens[g], ['#6b4a26', '#8f6630', '#b08440'][g], dry), pos: [place[i][0], place[i][1], z + c * R], rot: [-0.18 - 0.25 * hash(i, seed), 0.35 * (hash(i, seed + 2) - 0.5), -0.16 * a + dry * 0.5 * a], depth: q3(max(0.03, 0.16 * R)), bevel: q3(min(0.02, 0.04 * R)), g: 22, outline: leafy(q3(step(w * R, 0.01)), q3(step(max(t * min(C, 1.7 * R), 0.02), 0.01)), 1 + ((seed * 5 + i) % 9)) })),
  ];
}
const LEAF = Object.freeze([[-0.07, 0], [-0.03, 0.03], [0.02, 0.034], [0.075, 0], [0.02, -0.034], [-0.03, -0.03]]);

const BIGLEAF = Object.freeze(LEAF.map(([a, b]) => Object.freeze([a * 1.5, b * 1.6])));

/** The sapling's stake: driven in beside it, its tip painted red, a cord round the stem. */
export const stake = (id, x, z, y = TOP) => [
  { id: `${id}-stake`, kind: 'lathe', material: 'wood', channel: 3, tint: TINT.stake, pos: [x - 0.24, y, z + 0.1], g: 50, profile: [[0, 0], [0.022, 0], [0.022, 0.62], [0, 0.62]] },
  { id: `${id}-tip`, kind: 'lathe', material: 'wood', channel: 3, tint: TINT.red, pos: [x - 0.24, y + 0.62, z + 0.1], g: 20, profile: [[0, 0], [0.034, 0], [0.034, 0.15], [0.012, 0.18], [0, 0.18]] },
];
/** Forest ground with a few dead leaves on it. */
export const ground = (id, o = {}) => [floor(`${id}-floor`, { tint: TINT.soil, ...o }), ...range(8).map((i) => ({ id: `${id}-litter${i}`, kind: 'extrude', material: 'leaf', channel: 2, tint: ['#6b4d24', '#7d5a2a', '#574020'][i % 3], pos: [8 * (hash(i, 31) - 0.5), TOP + 0.022, 0.9 + 0.75 * hash(i, 33)], rot: [-PI / 2, 0, 6 * hash(i, 35)], depth: 0.012, bevel: 0.003, g: 10, outline: LEAF }))];

const BEADS = 36;
/** Light falling from above: 36 beads, each always bound for the tree whose stretch of the whole it lies in. trees: [{ x, z, v }]. */
export function light(id, trees, l, { scale = 5.6, sky = 1.95, alpha = 1, y = TOP } = {}) {
  const X = V.Q.shares(trees.map((t) => t.v)); const ends = X.map((_, i) => X.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const points = range(BEADS).map((j) => { const u = (((j * 7) % BEADS) + 0.5) / BEADS; const i = max(0, ends.findIndex((e) => u <= e)); const t = trees[i]; const H = t.v * scale; const R = radiusOf(H, t.wide ?? 0.3); const p = (l * 0.3 + hash(j, 3)) % 1; const foot = y + max(0.12, H * 0.86); return [t.x + (2 * hash(j, 5) - 1) * R * 0.72, lerp(sky, foot, p * p * 0.35 + p * 0.65), t.z + 0.36 * R + 0.1 * hash(j, 6)]; });
  return { id, kind: 'spheres', material: 'gold', channel: 3, tint: TINT.light, points, radius: 0.028, g: 3, float: 'light falling from above', alpha };
}
/** The number of a tree, on the ground before it. */
export const figure = (id, x, v, o = {}) => txt(id, V.num(v, o.d ?? 2), [x, (o.y ?? TOP) + 0.25, o.z ?? 1.05], { h: o.h ?? 0.27, ink: o.ink ?? 'chalk', ...(o.from !== undefined ? { from: o.from } : {}) });

/** A wood of three with the sapling in the middle: xs are the places of [sapling, second, third]. */
export const PLACE = Object.freeze([Object.freeze([0, -0.35]), Object.freeze([-1.24, -0.6]), Object.freeze([1.24, -0.6])]);
export function wood(id, x, run, o = {}) {
  const forms = o.forms ?? ['sapling', 'tree', 'tree']; const at = x.map((v, i) => ({ v, x: PLACE[i][0], z: PLACE[i][1], wide: forms[i] === 'tree' ? 0.37 : 0.42 }));
  return [...x.flatMap((v, i) => tree(`${id}-t${i}`, at[i].x, at[i].z, v, { form: forms[i], from0: i === 0 ? run.start[0] : v, seed: 1 + i * 3, green: i === 0 ? 'sapling' : 'tree' })), ...stake(`${id}`, PLACE[0][0], PLACE[0][1]), light(`${id}-light`, at, o.l ?? 0)];
}
/** A block of stone that carries the farther of two rows. */
export const SHELF = Object.freeze({ h: 1.5, z: -0.85, depth: 1.0 });
export const shelf = (id, w = 5.6, o = {}) => slab(`${id}-shelf`, 'stone', [o.x ?? 0, TOP + SHELF.h / 2, SHELF.z], [w, SHELF.h, SHELF.depth], { tint: TINT.dark, g: 160 });

/** The slope of what a tree earns for each unit of itself: rising to the bend, level after it. Heights are read off V.Q.perUnit. */
export const SL = Object.freeze({ x0: -2.5, k: 9.2, base: 0.3, rise: 1.15, far: 0.55, z: -0.1, depth: 1.1, pot: 0.13 });
export const slopeX = (v) => SL.x0 + SL.k * v;
export const slopeY = (g) => TOP + SL.base + SL.rise * g;
export const slope = (id) => ({ id: `${id}-slope`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.stone, pos: [0, TOP, SL.z], depth: SL.depth, bevel: 0.015, g: 260, outline: [[SL.x0 - 0.25, 0], [slopeX(V.Q.LAW.bend), 0], ...[V.Q.LAW.bend, 0].map((w) => [slopeX(w), slopeY(V.Q.perUnit(w)) - TOP]), [SL.x0 - 0.25, SL.base]] });
/** A dark track let into the rising part, where the pot stands. */
export const track = (id) => { const b = V.Q.LAW.bend; const run = slopeX(b) - slopeX(0); return slab(`${id}-track`, 'stone', [slopeX(b / 2), slopeY(0.5) - 0.015, SL.z], [Math.hypot(run, SL.rise) - 0.04, 0.05, 0.5], { tint: TINT.dark, rot: [0, 0, Math.atan2(SL.rise, run)], g: 60 }); };
/** The level part, from the bend on. */
export const level = (id) => { const a = slopeX(V.Q.LAW.bend); const b = slopeX(SL.far); const h = slopeY(1) - TOP; return slab(`${id}-level`, 'stone', [(a + b) / 2, TOP + h / 2, SL.z], [b - a, h, SL.depth], { tint: TINT.stone, g: 200 }); };
