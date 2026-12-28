/**
 * Station rf24 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf23's kits (read only:
 * floor, text, slates, the upright board and its plots, the props' lantern, jar and bell). New here, each built as the real
 * thing is (sources in the films' credits):
 * - a lighthouse: a tapering stone tower, a brass gallery ring, a glazed lantern room with its lamp, a brass dome (Wikipedia,
 *   Lighthouse: tower, gallery, lantern room, roof); its beam a straight run of light grains on a thin warm line;
 * - a buoy: an iron float with a mast and a lamp at the lighthouses' height, riding a sea laid on the floor;
 * - a garden: two short stone posts (the eyes), a circular stone path, oil lanterns standing on it with flames of fire grains;
 * - a wall with two lamps before it and a post between: the post's two shadows on the wall's face, grains of shadow;
 * - threads strung between two rows of lanterns (a candidate match each), a picket fence before a wall, dunes of sand.
 * Plan geometry: the eyes look along a floor direction; a point `lat` metres to the right and `depth` metres ahead stands at a
 * scaled place on the floor (map). Every position, angle, gap and level is computed from the scene's own geometry.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash, lantern } from './rf23-kit.js';
import { slab, bar } from './rf23-kit.js';
import { bell, jar } from '../../../../core/cinema/props.js';
import { dune } from './rf01-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, plotBoard, bars, curve, baseLine, PB, bP, hash, lantern, slab, bar, bell, jar, dune };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

/** The two eyes' colours (neither rf23's field gold nor its blue): coral for the left eye, teal for the right. */
export const EYE_TINT = Object.freeze({ left: '#d86a4a', right: '#4fb0a0' });
/** A warm beam of light. */
export const BEAM_TINT = '#f2d27a';

/**
 * A plan map: the eyes' midpoint at floor x `x0`, looking along +x (dir 1) or −x (dir −1), k floor units a metre. Facing +x the
 * right hand is +z; facing −x it is −z. Returns world [x, y, z] for a point (lat, depth) at height h above the floor's top.
 */
export const planMap = (x0, k, dir = 1) => Object.freeze({ x0, k, dir, at: (lat, depth, h = 0) => [x0 + dir * k * depth, TOP + h, dir * k * lat] });

/**
 * A plan map looking away from the camera (along −z): the eyes' midpoint at (x0, z0), k floor units a metre; the right hand is
 * +x. A wall at the far end then faces the camera.
 */
export const planMapZ = (x0, z0, k) => Object.freeze({ x0, z0, k, at: (lat, depth, h = 0) => [x0 + k * lat, TOP + h, z0 - k * depth] });
/** A wall standing on the floor, its face toward +z (the camera) at z = face, from x0 to x1, height H. */
export function wallZ(id, face, x0, x1, H = 1.0, o = {}) {
  const cz = face - WALL_T / 2 - 0.05;
  return slab(id, 'stone', [(x0 + x1) / 2, TOP + H / 2 + 0.05, cz], [x1 - x0, H, WALL_T], { tint: o.tint ?? '#d9d0bf', g: 120, ...o });
}
/** A shadow lying on a wall's face toward +z (z = face), centred at x, width w, from the floor to height h: grains of shadow. */
export function shadowOnZ(id, face, x, w, h, o = {}) {
  const n = o.n ?? 700;
  return [
    slab(`${id}-patch`, 'stone', [x, TOP + 0.03 + h / 2, face + 0.058], [w, h, 0.004], { tint: '#3b3430', g: 40, float: 'the shadow lying on the wall\'s face', ...o }),
    { id, kind: 'cloud', material: 'shadow', body: false, g: n, k: 0.8, points: (j) => [x + w * (hash(j, 22) - 0.5), TOP + 0.03 + h * hash(j, 21), face + 0.115], ...sh(o) },
  ];
}
/** A picket fence standing on the floor along x at z, pickets centred at xs, height h. */
export function fenceX(id, z, xs, h = 0.55, o = {}) {
  return [
    ...xs.map((x, k) => slab(`${id}-p${k}`, 'wood', [x, TOP + h / 2 + 0.05, z], [0.07, h, 0.04], { tint: '#d8cdb4', g: 24, ...o })),
    bar(`${id}-rail`, [xs[0] - 0.08, TOP + h * 0.7, z - 0.07], [xs.at(-1) + 0.08, TOP + h * 0.7, z - 0.07], 'wood', 0.025, { tint: '#8a6a44', float: 'a rail nailed behind the pickets', ...o }),
  ];
}

/** A straight beam from a to b: a thin warm line (a body) and light grains drifting along it. */
export function beam(id, a, b, t = 0, o = {}) {
  const n = o.n ?? 90; const tint = o.tint ?? BEAM_TINT;
  return [
    { id: `${id}-ray`, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, tint, straight: true, paths: [[a, b]], thick: o.thick ?? 0.012, g: 30, float: 'a beam of light in the air', ...sh(o) },
    { id: `${id}-glow`, kind: 'cloud', material: 'light', body: false, g: n, k: 0.9, points: (j) => { const u = (((j % n) + 0.5) / n + 0.25 * t) % 1; const r = (o.cone ?? 0.003) * (o.cone ? u : 1); return a.map((v, d) => v + (b[d] - v) * u + r * 2 * (hash(j, 3 + d) - 0.5)); }, ...sh(o) },
    ...(o.cone ? [{ id: `${id}-cross`, kind: 'cloud', material: 'light', body: false, g: 40, k: 1.8, points: (j) => b.map((v, d) => v + 0.09 * (hash(j, 31 + d) - 0.5) * (d === 1 ? 0.6 : 1)), ...sh(o) }] : []),
  ];
}

/** A lighthouse standing on the floor at (x, z), height h: tower, gallery, lantern room, lamp, dome. Its lamp is at .lamp. */
export function lighthouse(id, x, z, h = 0.62, o = {}) {
  const r = 0.075; const lr = 0.62 * h; const top = TOP + lr; const m = { ...sh(o) };
  return {
    lamp: [x, top + 0.07, z],
    pieces: [
      { id: `${id}-tower`, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#e8e1d2', pos: [x, TOP, z], profile: [[0, 0], [r * 1.25, 0], [r * 1.2, 0.04], [r * 0.82, lr], [0, lr]], g: 70, ...m },
      { id: `${id}-band`, kind: 'lathe', material: 'stone', channel: 1, tint: o.band ?? '#b8483a', pos: [x, TOP + lr * 0.45, z], profile: [[0, 0], [r * 1.04, 0], [r * 0.98, lr * 0.16], [0, lr * 0.16]], g: 30, ...m },
      { id: `${id}-gallery`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, top, z], profile: [[0, 0], [r * 1.25, 0], [r * 1.25, 0.018], [0, 0.018]], g: 24, ...m },
      { id: `${id}-room`, kind: 'lathe', material: 'glass', channel: 2, tint: '#f6efd8', pos: [x, top + 0.018, z], profile: [[r * 0.7, 0], [r * 0.7, 0.11], [r * 0.64, 0.11], [r * 0.64, 0]], g: 30, ...m },
      { id: `${id}-lamp`, kind: 'spheres', material: 'gold', channel: 3, points: [[x, top + 0.07, z]], radius: 0.034, g: 14, float: 'the lamp on its stand inside the lantern room', ...m },
      { id: `${id}-dome`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, top + 0.128, z], profile: [[0, 0], [r * 0.82, 0], [r * 0.5, 0.05], [r * 0.12, 0.075], [0, 0.08]], g: 24, ...m },
    ],
  };
}

/** An iron buoy floating at (x, z), its mast lamp at height y (world). */
export function buoy(id, x, z, y, o = {}) {
  const m = { ...sh(o) };
  return [
    { id: `${id}-float`, kind: 'lathe', material: 'iron', channel: 1, tint: '#b23a2e', pos: [x, TOP, z], profile: [[0, 0], [0.05, 0], [0.085, 0.05], [0.07, 0.1], [0, 0.1]], g: 40, ...m },
    { id: `${id}-mast`, kind: 'bar', material: 'iron', channel: 1, tint: '#3a3d42', a: [x, TOP + 0.09, z], b: [x, y - 0.02, z], thick: 0.018, g: 14, ...m },
    { id: `${id}-light`, kind: 'spheres', material: 'gold', channel: 3, points: [[x, y, z]], radius: 0.03, g: 12, float: 'a lamp on top of the mast', ...m },
  ];
}

/** The sea: a still sheet of water lying on the floor, centred at (x, z). */
/** The night sea: one still surface from the shore's edge at x0 out past the frame's right and far edges (the floor left of x0 is the shore). */
export const SEA_X0 = -4.75;
export const sea = (id, x, z, r, o = {}) => [
  slab(`${id}-bed`, 'stone', [(SEA_X0 + 9.5) / 2, TOP + 0.003, -3.0], [9.5 - SEA_X0, 0.01, 10.4], { tint: '#1f4d70', g: 90, float: 'the night sea\'s still surface laid on the floor and out past it', ...o }),
];

/** A brass arc on the floor (or at height y) between two directions from point p: a protractor reading the angle there. */
export function arcOn(id, p, a0, a1, r, o = {}) {
  const n = 16; const pts = range(n + 1).map((k) => { const a = a0 + ((a1 - a0) * k) / n; return [p[0] + r * Math.cos(a), p[1], p[2] + r * Math.sin(a)]; });
  return { id, kind: 'tubes', material: o.material ?? 'brass', channel: 1, tint: o.tint, paths: [pts], thick: o.thick ?? 0.012, g: 30, float: o.float ?? 'a protractor arc held at the crossing', ...sh(o) };
}

/** A short stone post standing on the floor (an eye in the garden). */
export const post = (id, x, z, h = 0.28, o = {}) => ({ id, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#bfb6a6', pos: [x, TOP, z], profile: [[0, 0], [0.06, 0], [0.055, 0.03], [0.045, h - 0.03], [0.055, h], [0, h]], g: 40, ...sh(o) });

/** A circular stone path lying on the floor: centre (x, z), radius r. */
export const ringPath = (id, x, z, r, o = {}) => ({ id, kind: 'ring', material: 'stone', channel: 1, tint: o.tint ?? '#cbbfa8', pos: [x, TOP + 0.02, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: o.thick ?? 0.045, g: 200, float: 'a stone path laid on the floor', ...sh(o) });

/** A small oil lantern standing on the floor at (x, z), its flame grains of fire. Returns pieces and the flame point. */
export function lamp(id, x, z, h = 0.34, o = {}) {
  const L = lantern(id, { foot: [x, TOP, z], height: h, level: 0.6, ...sh(o) });
  const f = L.at.flame; const n = o.n ?? 40;
  return {
    flame: f,
    pieces: [...L.pieces, { id: `${id}-fire`, kind: 'cloud', material: 'fire', body: false, g: n, k: 1.2, points: (j) => [f[0] + 0.018 * (hash(j, 11) - 0.5), f[1] + 0.05 * hash(j, 12), f[2] + 0.018 * (hash(j, 13) - 0.5)], ...sh(o) }],
  };
}

/** A wall standing on the floor: its face toward +x at x = face, from z0 to z1, height H. */
export const WALL_T = 0.08;
export function wall(id, face, z0, z1, H = 1.0, o = {}) {
  const cx = face - WALL_T / 2 - 0.05; // the slab is drawn 0.05 larger than its size
  return slab(id, 'stone', [cx, TOP + H / 2 + 0.05, (z0 + z1) / 2], [WALL_T, H, z1 - z0], { tint: o.tint ?? '#d9d0bf', g: 120, ...o });
}
/** A shadow lying on a wall's face (x = face), centred at z, width w, from the floor to height h: grains of shadow. */
export function shadowOn(id, face, z, w, h, o = {}) {
  const n = o.n ?? 220;
  return { id, kind: 'cloud', material: 'shadow', body: false, g: n, k: 1.0, points: (j) => [face + 0.008, TOP + 0.02 + h * hash(j, 21), z + w * (hash(j, 22) - 0.5)], ...sh(o) };
}

/** Threads: straight lines between pairs of points (one body), tinted. */
export const threads = (id, pairs, o = {}) => ({ id, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, tint: o.tint, straight: true, paths: pairs.map(([a, b]) => [a, b]), thick: o.thick ?? 0.01, g: o.g ?? 20 * pairs.length + 20, float: 'threads strung taut between lanterns', ...sh(o) });

/** A picket fence standing on the floor along z at x, pickets centred at zs, height h. */
export function fence(id, x, zs, h = 0.55, o = {}) {
  return [
    ...zs.map((z, k) => slab(`${id}-p${k}`, 'wood', [x, TOP + h / 2 + 0.05, z], [0.04, h, 0.07], { tint: '#d8cdb4', g: 24, ...o })),
    bar(`${id}-rail`, [x - 0.06, TOP + h * 0.7, zs[0] - 0.08], [x - 0.06, TOP + h * 0.7, zs.at(-1) + 0.08], 'wood', 0.025, { tint: '#8a6a44', float: 'a rail nailed behind the pickets', ...o }),
  ];
}
