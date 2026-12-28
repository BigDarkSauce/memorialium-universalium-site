/**
 * The small things that stand in the jars (pure): each is a model of its book's own palace shape
 * (docs/rebuild/cinema/05-PALACE-SHAPES.md), computed by the same rule and described as parts a renderer can build.
 *
 *   emblemParts(kind) -> [part]   in the emblem's own frame (y up, 0 at the middle of the jar)
 *     { material, tint?, shape: 'tube', points, r, closed? } · { shape: 'cone', a, b, r0, r1 } · { shape: 'ball', at, r }
 *     { shape: 'lathe', profile: [[r, y]...] } · { shape: 'skin', r, y, height(u, angle) } · { shape: 'box', at, size, yaw }
 *   EMBLEM_KINDS · emblemGrains(kind, n, rnd) -> [{ p, material }]   n points on those parts · bounds(kind) -> { r, low, high }
 */
import { besselJ, besselZero } from '../cinema/palaces/drum.js';
import { path } from '../cinema/palaces/flow.js';

const TAU = Math.PI * 2;
const FLOOR = -0.225;            // a hair above the plinth's top
export const EMBLEM_KINDS = Object.freeze(['drum', 'tree', 'flow', 'bridge']);

/** A drum with its skin at the top of one swing (Bessel's mode with one still ring), hoops and lacing. */
function drum() {
  const R = 0.105; const top = -0.02; const foot = FLOOR + 0.005; const H = top - foot; const z = besselZero(0, 2);
  const lace = 10; const zig = [];
  for (let i = 0; i <= lace * 2; i += 1) { const a = (i / (lace * 2)) * TAU; const r = R * 1.09; zig.push([r * Math.sin(a), i % 2 ? foot + 0.012 : top - 0.012, r * Math.cos(a)]); }
  const hoop = (y, r) => Array.from({ length: 40 }, (_, i) => [r * Math.sin((i / 40) * TAU), y, r * Math.cos((i / 40) * TAU)]);
  return [
    { material: 'wood', tint: '#8a4a2a', shape: 'lathe', profile: Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [R * (1 + 0.05 * Math.sin(Math.PI * u)), foot + H * u]; }) },
    { material: 'chalk', tint: '#f1dfbd', shape: 'skin', r: R * 1.02, y: top + 0.004, height: (u) => 0.044 * besselJ(0, z * u) },
    ...[foot + 0.006, top].map((y) => ({ material: 'brass', shape: 'tube', points: hoop(y, R * 1.08), r: 0.0075, closed: true })),
    ...zig.slice(1).map((p, i) => ({ material: 'thread', tint: '#efe2c4', shape: 'cone', a: zig[i], b: p, r0: 0.0024, r1: 0.0024 })),
  ];
}

/** A tree whose every branch forks in two, shorter by one share, in a plane turned a right angle. */
function tree() {
  const parts = []; const SHARE = 0.74; const OPEN = 0.5; const DEPTH = 5;
  const grow = (base, dir, len, turn, level) => {
    const tip = base.map((x, i) => x + dir[i] * len); const r = 0.0135 * 0.66 ** level;
    parts.push({ material: 'wood', tint: '#7a5638', shape: 'cone', a: base, b: tip, r0: r, r1: r * 0.68 });
    if (level === DEPTH) { parts.push({ material: 'gold', shape: 'ball', at: tip, r: 0.0085 }); return; }
    const side = [Math.sin(turn), 0, Math.cos(turn)];
    for (const s of [-1, 1]) {
      const d = dir.map((x, i) => x * Math.cos(OPEN) + s * side[i] * Math.sin(OPEN)); const L = Math.hypot(...d);
      grow(tip, d.map((x) => x / L), len * SHARE, turn + Math.PI / 2, level + 1);
    }
  };
  grow([0, FLOOR, 0], [0, 1, 0], 0.094, 0.5, 0);
  for (let i = 0; i < 5; i += 1) { const a = (i / 5) * TAU; parts.push({ material: 'wood', tint: '#7a5638', shape: 'cone', a: [0, FLOOR + 0.022, 0], b: [0.036 * Math.sin(a), FLOOR, 0.036 * Math.cos(a)], r0: 0.008, r1: 0.002 }); }
  return parts;
}

/** Paths of one equation, dx/dt = -x turned as it falls, on the bowl whose height is the distance from rest, squared. */
function flow() {
  const R = 0.128; const f = ([x, z]) => [-0.42 * x - 1.7 * z, 1.7 * x - 0.42 * z];
  const y = (x, z) => FLOOR + 0.02 + 0.23 * (x * x + z * z);
  const at = ([x, z]) => [R * x, y(x, z), R * z];
  const N = 9;
  const threads = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * TAU; const pts = path(f, [Math.sin(a), Math.cos(a)], { h: 0.05, steps: 110, reach: 1.02 }).filter((_, k) => k % 3 === 0).map(at);
    return { material: i % 3 === 0 ? 'gold' : 'water', tint: i % 3 === 0 ? undefined : '#6fc3e0', shape: 'tube', points: pts, r: i % 3 === 0 ? 0.0032 : 0.0044 };
  });
  const rim = Array.from({ length: 48 }, (_, i) => at([Math.sin((i / 48) * TAU), Math.cos((i / 48) * TAU)]));
  return [...threads, { material: 'brass', shape: 'tube', points: rim, r: 0.0035, closed: true }, { material: 'gold', shape: 'ball', at: [0, y(0, 0) + 0.008, 0], r: 0.014 }];
}

/** Two piers of stone and a deck that hangs between them as the parabola of a loaded cable, with two hand ropes. */
function bridge() {
  const X = 0.112; const W = 0.036; const deck = -0.07; const hand = 0.0; const PLANKS = 11;
  const hang = (high, sag) => (u) => [X * (2 * u - 1), high - 4 * sag * u * (1 - u)];
  const floor = hang(deck, 0.052); const rail = hang(hand, 0.062);
  const line = (h, z) => Array.from({ length: 15 }, (_, i) => { const [x, y] = h(i / 14); return [x, y, z]; });
  const parts = [];
  for (const s of [-1, 1]) {
    parts.push({ material: 'stone', tint: '#b9ad9a', shape: 'box', at: [s * (X + 0.012), (FLOOR + deck) / 2, 0], size: [0.036, deck - FLOOR, W * 2 + 0.024], yaw: 0 });
    for (const z of [-W, W]) {
      parts.push({ material: 'wood', tint: '#7a5638', shape: 'cone', a: [s * (X + 0.004), deck - 0.01, z], b: [s * (X + 0.004), hand + 0.016, z], r0: 0.0062, r1: 0.005 });
      parts.push({ material: 'gold', shape: 'ball', at: [s * (X + 0.004), hand + 0.02, z], r: 0.0075 });
    }
  }
  for (const z of [-W, W]) {
    parts.push({ material: 'thread', tint: '#e2c48e', shape: 'tube', points: line(rail, z), r: 0.0034 }, { material: 'thread', tint: '#e2c48e', shape: 'tube', points: line(floor, z), r: 0.003 });
    for (let i = 1; i < 8; i += 1) { const u = i / 8; const a = rail(u); const b = floor(u); parts.push({ material: 'thread', tint: '#e2c48e', shape: 'cone', a: [a[0], a[1], z], b: [b[0], b[1], z], r0: 0.0014, r1: 0.0014 }); }
  }
  for (let i = 0; i < PLANKS; i += 1) { const [x, y] = floor((i + 0.5) / PLANKS); parts.push({ material: 'wood', tint: '#a9794a', shape: 'box', at: [x, y + 0.004, 0], size: [0.0145, 0.005, W * 2 + 0.008], yaw: 0 }); }
  return parts;
}

const MAKE = { drum, tree, flow, bridge }; const made = new Map();
export function emblemParts(kind) {
  if (!MAKE[kind]) throw new RangeError(`no emblem "${kind}"`);
  if (!made.has(kind)) made.set(kind, Object.freeze(MAKE[kind]().map((p) => Object.freeze(p))));
  return made.get(kind);
}

const mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
/** A point on a part, from three numbers in 0..1. */
function pointOn(p, u, v, w) {
  if (p.shape === 'tube') { const k = u * (p.points.length - 1); const i = Math.min(p.points.length - 2, Math.floor(k)); return mix(p.points[i], p.points[i + 1], k - i); }
  if (p.shape === 'cone') return mix(p.a, p.b, u);
  if (p.shape === 'ball') { const a = v * TAU; const c = 2 * u - 1; const s = Math.sqrt(1 - c * c); return [p.at[0] + p.r * s * Math.sin(a), p.at[1] + p.r * c, p.at[2] + p.r * s * Math.cos(a)]; }
  if (p.shape === 'lathe') { const k = u * (p.profile.length - 1); const i = Math.min(p.profile.length - 2, Math.floor(k)); const [r, y] = mix(p.profile[i], p.profile[i + 1], k - i); return [r * Math.sin(v * TAU), y, r * Math.cos(v * TAU)]; }
  if (p.shape === 'skin') { const r = Math.sqrt(u); return [p.r * r * Math.sin(v * TAU), p.y + p.height(r, v * TAU), p.r * r * Math.cos(v * TAU)]; }
  return [p.at[0] + (u - 0.5) * p.size[0], p.at[1] + (v - 0.5) * p.size[1], p.at[2] + (w - 0.5) * p.size[2]];
}
const spread = (p) => {
  if (p.shape === 'tube') return p.points.slice(1).reduce((s, q, i) => s + Math.hypot(...q.map((x, k) => x - p.points[i][k])), 0);
  if (p.shape === 'cone') return Math.hypot(...p.b.map((x, i) => x - p.a[i]));
  return { ball: 0.02, lathe: 0.7, skin: 0.7, box: 0.07 }[p.shape];
};

export function emblemGrains(kind, n, rnd) {
  const parts = emblemParts(kind); const total = parts.reduce((s, p) => s + spread(p), 0);
  let k = 0; let edge = spread(parts[0]);
  return Array.from({ length: n }, (_, i) => {
    const want = ((i + 0.5) / n) * total;
    while (want > edge && k < parts.length - 1) { k += 1; edge += spread(parts[k]); }
    return { p: pointOn(parts[k], rnd(i, 1), rnd(i, 2), rnd(i, 3)), material: parts[k].material };
  });
}

/** How far the emblem reaches from the jar's axis, and between which heights. */
export function bounds(kind) {
  let r = 0; let low = Infinity; let high = -Infinity;
  const see = ([x, y, z], m = 0) => { r = Math.max(r, Math.hypot(x, z) + m); low = Math.min(low, y - m); high = Math.max(high, y + m); };
  for (const p of emblemParts(kind)) {
    if (p.shape === 'tube') p.points.forEach((q) => see(q, p.r));
    else if (p.shape === 'cone') { see(p.a, 0); see(p.b, 0); }
    else if (p.shape === 'ball') see(p.at, p.r);
    else if (p.shape === 'lathe') p.profile.forEach(([q, y]) => see([q, y, 0]));
    else if (p.shape === 'skin') for (let i = 0; i <= 40; i += 1) see([p.r * (i / 40), p.y + p.height(i / 40, 0), 0]);
    else for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) see([p.at[0] + a * p.size[0], p.at[1] + b * p.size[1], p.at[2] + c * p.size[2]]);
  }
  return { r, low, high };
}
