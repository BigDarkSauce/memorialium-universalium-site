/**
 * Station rf02 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's kit (read only: floor,
 * slates, plates, dunes, graphs, water columns, the jar shelf). New here, each built as the real thing is: a surveyor's
 * stake (a wooden post driven into the sand, an iron cap), a rope between two stakes (thread), a brass protractor clipped to
 * a stake (a half ring and a needle along the rope), a brass straight-edge laid along a tangent, a train of brass gears on
 * brass axles standing out of an oak board on feet, a sand bed in a wooden frame whose two sides slide out, and a glass
 * marble. Sand stays grains; a stake driven into a dune says so (`float`), since the sand that holds it is grains.
 * Every point on a dune is a value of the computed function: flank(f, ...) maps x to the floor and f(x) to height.
 */
import { set, lab, win, ease, clamp01, floor, txt, proof, inksFor, plate, dune, graph, jarRow, jarShelf, basin, litAt, range, TOP, lerp } from './rf01-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, proof, inksFor, plate, dune, graph, jarRow, jarShelf, basin, litAt, range, TOP, lerp };

export const SLATE = [3.5, -0.35, -0.2];
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const DRIVEN = 'driven into the sand of the dune';

/** A map from the function's plane to the stage: X(x), Y(y) on the floor, z = 0. */
export function flank({ x0, x1, X0 = -5.4, X1 = -0.6, sy, base = 0 }) {
  const sx = (X1 - X0) / (x1 - x0);
  return { sx, sy, X: (x) => X0 + (x - x0) * sx, Y: (y) => TOP + base + y * sy, x: (X) => x0 + (X - X0) / sx, x0, x1, X0, X1, base };
}
/** The dune of f over [x0, x1] on the map m (grains only: sand). */
export const duneOf = (id, f, m, o = {}) => dune(id, (X) => m.base + Math.max(0, f(m.x(X)) * m.sy), m.X0, m.X1, TOP, { g: o.g ?? 2400, d: o.d ?? 0.8, ...sh(o) });

/** A surveyor's stake at (X, Y) on the surface: a wooden post standing `up` above the sand, an iron cap; returns pieces and its top. */
export function stake(id, X, Y, o = {}) {
  const up = o.up ?? 0.4; const z = o.z ?? 0.12;
  return {
    top: [X, Y + up, z],
    pieces: [
      { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [X, Y - 0.12, z], b: [X, Y + up, z], thick: 0.035, g: 30, float: DRIVEN, ...sh(o) },
      { id: `${id}-cap`, kind: 'ring', material: 'iron', channel: 1, pos: [X, Y + up - 0.03, z], rot: [Math.PI / 2, 0, 0], radius: 0.03, thick: 0.012, g: 8, float: DRIVEN, ...sh(o) },
    ],
  };
}
/** A rope pulled taut from a to b (thread). */
export const rope = (id, a, b, o = {}) => {
  // tied just beside each stake's head, so the thread never runs into the wood
  const d = b.map((x, i) => x - a[i]); const L = Math.hypot(...d) || 1; const s = Math.min(0.45, (o.inset ?? 0.05) / L);
  const p = a.map((x, i) => x + d[i] * s); const q = b.map((x, i) => x - d[i] * s);
  return { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: 2, straight: true, paths: [[p, q]], thick: o.thick ?? 0.02, g: 60, float: 'a rope pulled taut between two stakes', ...sh(o) };
};
/**
 * A brass protractor clipped to a stake top at p: a half ring facing the viewer and a needle at angle a (radians, from the
 * horizontal), with the reading written beside it in chalk.
 */
export function protractor(id, p, a, reading, o = {}) {
  const r = o.r ?? 0.28; const side = o.side ?? 1;
  const arc = range(13).map((k) => { const u = Math.PI * (k / 12 - 0.5); return [p[0] + side * r * Math.cos(u), p[1] + r * Math.sin(u), p[2] + 0.05]; });
  const why = 'a protractor clipped to the stake';
  return [
    { id: `${id}-arc`, kind: 'tubes', material: 'brass', channel: 1, paths: [arc], thick: 0.012, g: 30, float: why, ...sh(o) },
    { id: `${id}-needle`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1], p[2] + 0.06], b: [p[0] + r * 1.05 * Math.cos(a), p[1] + r * 1.05 * Math.sin(a), p[2] + 0.06], thick: 0.014, g: 14, float: why, ...sh(o) },
    ...(reading ? [txt(`${id}-read`, reading, [p[0] + (o.dx ?? 0.36), p[1] + (o.dy ?? -0.3), p[2] + 0.1], { h: o.h ?? 0.2, ink: 'gold', align: o.align ?? 'left', ...sh(o) })] : []),
  ];
}
/** A brass straight-edge laid along the line through (X, Y) of visual slope k, half-length L. */
export const straightEdge = (id, X, Y, k, L, o = {}) => {
  const c = 1 / Math.hypot(1, k); const dx = L * c; const dy = L * k * c; const z = o.z ?? 0.3;
  return { id: `${id}-edge`, kind: 'bar', material: 'brass', channel: 1, a: [X - dx, Y - dy, z], b: [X + dx, Y + dy, z], thick: o.thick ?? 0.03, g: 40, float: o.why ?? 'a straight-edge held against the sand', ...sh(o) };
};
/** A glass marble of radius r resting at (X, Y) on the surface. */
export const marble = (id, X, Y, o = {}) => ({ id: `${id}-marble`, kind: 'spheres', material: 'glass', channel: 2, tint: o.tint ?? '#bfe8ff', points: [[X, Y + (o.r ?? 0.13), o.z ?? 0.1]], radius: o.r ?? 0.13, g: 60, float: 'resting on the sand', ...sh(o) });

/**
 * A gear train standing out of an oak board: gears [{ r, teeth }] in a row at height y, meshed (centres r_i + r_{i+1}
 * apart), each on a brass axle from the board; turning by `turn` radians of the first (each next turns by the ratio, the
 * other way). Returns pieces and the gear centres.
 */
export function gearTrain(id, x0, y, gears, turn, o = {}) {
  const z = o.z ?? 0; const xs = [x0]; for (let i = 1; i < gears.length; i += 1) xs.push(xs[i - 1] + gears[i - 1].r + gears[i].r + 0.02);
  const left = x0 - gears[0].r - 0.25; const right = xs.at(-1) + gears.at(-1).r + 0.25; const top = y + gears[0].r + 0.25;
  const angle = (i) => { let a = turn; for (let k = 1; k <= i; k += 1) a *= -gears[k - 1].r / gears[k].r; return a + (i % 2 ? Math.PI / gears[i].teeth : 0); };
  return {
    xs,
    pieces: [
      { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, pos: [(left + right) / 2, (TOP + 0.08 + top) / 2, z - 0.2], size: [right - left, top - TOP - 0.08, 0.08], g: 120, ...sh(o) },
      ...[left + 0.2, right - 0.2].map((x, k) => ({ id: `${id}-foot${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TOP + 0.04, z - 0.2], size: [0.16, 0.08, 0.5], g: 20, ...sh(o) })),
      ...gears.flatMap((gr, i) => [
        { id: `${id}-axle${i}`, kind: 'bar', material: 'brass', channel: 1, a: [xs[i], y, z - 0.16], b: [xs[i], y, z + 0.06], thick: 0.03, g: 12, ...sh(o) },
        { id: `${id}-gear${i}`, kind: 'gear', material: 'brass', channel: 2, pos: [xs[i], y, z], radius: gr.r, teeth: gr.teeth, angle: angle(i), thick: 0.08, g: 140, ...sh(o) },
      ]),
    ],
  };
}

/**
 * A sand bed in a wooden frame on the floor: the old bed W × D of sand, then two strips that the sides slid out by hw and hd
 * (salt, so they read apart from the sand) and the corner hw × hd (ash). Frame rails follow the slid sides.
 */
export function bed(id, x0, z0, W, D, hw, hd, o = {}) {
  const y = TOP + 0.02; const n = (a) => Math.max(40, Math.round(a * 1400));
  const fill = (key, mat, xa, xb, za, zb) => ((xb - xa) * (zb - za) > 1e-5 ? [{ id: `${id}-${key}`, kind: 'cloud', material: mat, body: false, g: n((xb - xa) * (zb - za)), points: (j) => { const u = ((j * 0.6180339) % 1); const v = ((j * 0.7548777) % 1); return [xa + (xb - xa) * u, y + 0.03 * ((j * 0.5698) % 1), za + (zb - za) * v]; }, ...sh(o) }] : []);
  const X1 = x0 + W + hw; const Z1 = z0 + D + hd; const t = 0.06; const hgt = 0.09;
  const rail = (k, a, b, size) => ({ id: `${id}-rail${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [(a[0] + b[0]) / 2, TOP + hgt / 2, (a[1] + b[1]) / 2], size, g: 40, ...sh(o) });
  return [
    ...fill('sand', 'sand', x0, x0 + W, z0, z0 + D),
    ...fill('stripW', 'salt', x0 + W, X1, z0, z0 + D),
    ...fill('stripD', 'salt', x0, x0 + W, z0 + D, Z1),
    ...fill('corner', 'ash', x0 + W, X1, z0 + D, Z1),
    rail(0, [x0 - t / 2, z0], [x0 - t / 2, Z1], [t, hgt, Z1 - z0 + t]),
    rail(1, [x0, z0 - t / 2], [X1, z0 - t / 2], [X1 - x0 + t, hgt, t]),
    rail(2, [X1 + t / 2, z0], [X1 + t / 2, Z1], [t, hgt, Z1 - z0 + t]),
    rail(3, [x0, Z1 + t / 2], [X1, Z1 + t / 2], [X1 - x0 + 2 * t, hgt, t]),
  ];
}

/** A struck mark in rust over something refused (two crossed bars) at p, size s. */
export const struck = (id, p, s, o = {}) => [[-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-x${k}`, kind: 'bar', material: 'rust', channel: 3, a: [p[0] - s * a, p[1] - s, p[2]], b: [p[0] + s * a, p[1] + s * b, p[2]], thick: 0.03, g: 24, float: 'a struck mark over what is refused', ...sh(o) }));
