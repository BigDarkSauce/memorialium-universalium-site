/**
 * Station rf26 (book cmrbf): the things its two dives draw, on top of ./rf26-kit.js. New here, each built as the real thing is
 * (sources in the dives' credits):
 * - the cerebellar circuit as a wiring diagram on posts: plates for the pons, the inferior olive and the deep nucleus, brass
 *   beads for granule cells, threads for mossy and parallel fibres, a Purkinje cell's flat dendritic tree of root standing across
 *   the parallel fibres, a climbing fibre of gold thread wound up its trunk, pulses of light running along the fibres;
 * - a row of hourglasses (two glass bulbs on a turned base and cap with three posts) over wax tablets that take a mark;
 * - heaps of sand along a wooden time rule, shaped by a learned response, with brass brackets across their half height;
 * - an arena: a stone floor in low stone walls, a brass ball walking a closed path, firing marks left where a cell fires.
 */
import { txt, TOP, range, clamp01, slab, bar, say, hourglass, hash } from './rf26-kit.js';
import { dune } from './rf01-kit.js';

export { dune };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ================================================ the cerebellar circuit ===================================================================
export const CB = Object.freeze({ pons: [-4.0, TOP + 0.55], olive: [0.55, TOP + 0.5], nucleus: [-1.35, TOP + 0.3], gr: [-3.45, -2.35], grY: TOP + 1.15, pfY: [1.5, 1.62, 1.74, 1.86, 1.98, 2.1].map((d) => TOP + d), pfX1: 0.35, soma: [-1.35, TOP + 1.0], z: 0 });
export const GRX = range(6).map((i) => CB.gr[0] + ((CB.gr[1] - CB.gr[0]) * i) / 5);
/** The Purkinje cell's dendritic tree: a trunk from the soma and branches fanning flat across the parallel fibres (z = -0.08). */
export function purkinjeTree() {
  const [sx, sy] = CB.soma; const z = CB.z - 0.08; const top = CB.pfY.at(-1) + 0.05;
  const trunk = [[sx, sy + 0.1, z], [sx, CB.pfY[0] - 0.15, z]];
  const fan = [-0.6, -0.35, -0.12, 0.12, 0.35, 0.6].map((dx) => [[sx, CB.pfY[0] - 0.15, z], [sx + dx * 0.5, CB.pfY[2], z], [sx + dx, top, z]]);
  return [trunk, ...fan];
}
/** Where each parallel fibre crosses the tree's trunk region: the synapses that learn. */
export const SYN = CB.pfY.map((y) => [CB.soma[0], y, CB.z + 0.02]);
export function circuit(id, o = {}) {
  const m = sh(o); const z = CB.z;
  return [
    { id: `${id}-mossy`, kind: 'tubes', material: 'thread', channel: 2, tint: '#cdb48a', paths: GRX.map((x) => [[CB.pons[0] + 0.3, CB.pons[1] + 0.1, z], [CB.pons[0] + 0.55, CB.grY - 0.35, z], [x, CB.grY, z]]), thick: 0.012, g: 120, smooth: 'a fibre bends in a smooth curve', float: 'fibres drawn in the air between posts', ...m },
    { id: `${id}-gran`, kind: 'spheres', material: 'brass', channel: 1, points: GRX.map((x) => [x, CB.grY, z]), radius: 0.07, g: 60, float: 'granule cells drawn as beads on the wires', ...m },
    { id: `${id}-pf`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e8dcc0', straight: true, paths: GRX.map((x, i) => [[x, CB.grY, z], [x, CB.pfY[i], z], [CB.pfX1, CB.pfY[i], z]]), thick: 0.011, g: 160, float: 'parallel fibres drawn as threads in the air', ...m },
    { id: `${id}-soma`, kind: 'spheres', material: 'stone', channel: 1, points: [[CB.soma[0], CB.soma[1], z - 0.08]], radius: 0.14, g: 40, float: 'the Purkinje cell body, drawn in the air', ...m },
    { id: `${id}-tree`, kind: 'tubes', material: 'root', channel: 1, tint: '#8a5a3a', paths: purkinjeTree(), thick: 0.03, g: 160, smooth: 'a dendrite branches in smooth curves', float: 'the dendritic tree, drawn in the air', ...m },
    { id: `${id}-cf`, kind: 'tubes', material: 'thread', channel: 3, tint: '#e8b84a', paths: [[[CB.olive[0] - 0.3, CB.olive[1], z], [CB.soma[0] + 0.6, CB.soma[1] - 0.1, z + 0.05], ...range(9).map((k) => { const y = CB.soma[1] + 0.05 + 0.12 * k; const a = k * 1.9; return [CB.soma[0] + 0.07 * Math.cos(a), y, CB.z - 0.08 + 0.07 * Math.sin(a)]; })]], thick: 0.016, g: 90, smooth: 'a climbing fibre winds round the trunk', float: 'the climbing fibre wound on the tree', ...m },
    { id: `${id}-axon`, kind: 'tubes', material: 'thread', channel: 2, tint: '#cdb48a', straight: true, paths: [[[CB.soma[0], CB.soma[1] - 0.12, z - 0.08], [CB.nucleus[0], CB.nucleus[1] + 0.2, z]]], thick: 0.014, g: 30, float: 'the Purkinje axon down to the nucleus', ...m },
  ];
}
/** Pulses of light along fibres: the tone along mossy and parallel fibres from t0, the puff up the climbing fibre from t1. */
export function pulses(id, l, t0, t1, o = {}) {
  const pts = [];
  const u0 = (l - t0) / 1.2; if (u0 > 0 && u0 < 1) GRX.forEach((x, i) => { const y = CB.pfY[i]; pts.push(u0 < 0.4 ? [CB.pons[0] + 0.3 + (x - CB.pons[0] - 0.3) * (u0 / 0.4), CB.pons[1] + (CB.grY - CB.pons[1]) * (u0 / 0.4), CB.z + 0.03] : [x + (CB.pfX1 - x) * ((u0 - 0.4) / 0.6), y, CB.z + 0.03]); });
  const u1 = (l - t1) / 0.9; if (u1 > 0 && u1 < 1) pts.push([CB.olive[0] - 0.3 + (CB.soma[0] - CB.olive[0] + 0.3) * u1, CB.olive[1] + (CB.soma[1] + 0.5 - CB.olive[1]) * u1, CB.z + 0.06]);
  return pts.length ? [{ id, kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.05, g: 14 * pts.length, float: 'pulses running along the fibres', ...sh(o) }] : [];
}

// ================================================ hourglasses over wax ======================================================================
export const HG = Object.freeze({ x0: -4.2, dx: 0.66, n: 8 });
export const glassX = (i) => HG.x0 + HG.dx * i;
/** Glass i of height h, `done` of its sand run, over a wax tablet whose mark grows to `mark` (0..1). */
export function glassOnWax(id, i, h, done, mark, o = {}) {
  const m = sh(o); const x = glassX(i); const z = 0;
  return [
    slab(`${id}-wax`, 'wax', [x, TOP + 0.03, z + 0.05], [0.5, 0.06, 0.5], { tint: '#d8b860', g: 30, ...m }),
    ...hourglass(`${id}-hg`, { foot: [x, TOP + 0.06 + 0.05, z], height: h, done, ...m }).pieces,
    ...(mark > 0.02 ? [{ id: `${id}-mk`, kind: 'disc', material: 'wax', channel: 1, tint: '#7a4a1a', pos: [x, TOP + 0.06 + 0.05 + 0.006, z + 0.36], rot: [-Math.PI / 2, 0, 0], radius: 0.04 + 0.12 * Math.sqrt(clamp01(mark)), thick: 0.012, g: 20, float: 'a mark pressed into the wax tablet', ...m }] : []),
  ];
}

// ================================================ sand along a time rule ====================================================================
export const RL = Object.freeze({ x0: -4.0, k: 1.15, y: TOP + 0.04, hmax: 0.9 });
export const tX = (t) => RL.x0 + RL.k * t;
/** A wooden time rule from 0 to 4 s with ticks every second and their numbers (z: its row). */
export function timeRule(id, z, o = {}) {
  const m = sh(o); const x1 = tX(4);
  return [
    slab(`${id}-rule`, 'wood', [(RL.x0 + x1) / 2, TOP + 0.02, z + 0.38], [x1 - RL.x0 + 0.1, 0.04, 0.12], { tint: '#8a6238', g: 40, ...m }),
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(5).map((s) => [[tX(s), TOP + 0.045, z + 0.33], [tX(s), TOP + 0.045, z + 0.44]]), thick: 0.012, g: 20, ...m },
    ...(o.numbers === false ? [] : range(5).map((s) => txt(`${id}-n${s}`, `${s} s`, [tX(s), o.back ? TOP + 1.2 : TOP + 0.14, o.back ? z - 0.3 : z + 0.52], { h: 0.2, ink: 'chalk', ...m }))),
  ];
}
/** A heap of sand along the rule shaped by curve (values at 0.05 s steps, peak 1), on row z. */
export function sandCurve(id, curve, z, o = {}) {
  const prof = (x) => { const t = (x - RL.x0) / RL.k; const k = Math.max(0, Math.min(curve.length - 1, t / 0.05)); const a = Math.floor(k); const b = Math.min(curve.length - 1, a + 1); return RL.hmax * (curve[a] + (curve[b] - curve[a]) * (k - a)); };
  return dune(id, prof, RL.x0, tX(4), RL.y, { z, d: 0.3, g: o.g ?? 2200, ...sh(o) });
}
/** A brass bracket across a heap at half its height, from t = a to t = b (the full width at half maximum). */
export const halfBracket = (id, a, b, z, o = {}) => ({ id, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[tX(a), RL.y + RL.hmax / 2 - 0.06, z + 0.24], [tX(a), RL.y + RL.hmax / 2, z + 0.24], [tX(b), RL.y + RL.hmax / 2, z + 0.24], [tX(b), RL.y + RL.hmax / 2 - 0.06, z + 0.24]]], thick: 0.018, g: 30, float: 'a brass bracket held across the heap', ...sh(o) });

// ================================================ the arena ================================================================================
export const AR = Object.freeze({ c: [-1.6, 0.05], R: 1.05 });
export function arena(id, o = {}) {
  const m = sh(o); const [cx, cz] = AR.c; const R = AR.R;
  return [
    slab(`${id}-floor`, 'stone', [cx, TOP + 0.02, cz], [2 * R, 0.03, 2 * R], { tint: '#57524a', g: 80, ...m }),
    ...[[0, -1], [0, 1], [-1, 0], [1, 0]].map(([dx, dz], k) => slab(`${id}-wall${k}`, 'stone', [cx + dx * (R + 0.03), TOP + 0.08, cz + dz * (R + 0.03)], dx ? [0.06, 0.16, 2 * R + 0.12] : [2 * R + 0.12, 0.16, 0.06], { tint: '#7d7468', g: 30, ...m })),
  ];
}
/** The walker's closed path (a Lissajous loop over the arena) at path time u (one loop every 40 units of u). */
export const walk = (u) => { const a = (2 * Math.PI * u) / 40; return [AR.c[0] + 0.9 * AR.R * Math.sin(3 * a + 0.4), AR.c[1] + 0.9 * AR.R * Math.sin(4 * a)]; };
/** Firing marks left along the walk up to path time u where fires(x, z) says the cell fires (sampled every 0.05). */
export function marks(id, u, fires, o = {}) {
  const pts = []; for (let s = 0; s <= u; s += 0.05) { const [x, z] = walk(s); if (fires(x, z)) pts.push([x, TOP + 0.11, z]); }
  return pts.length ? [{ id, kind: 'spheres', material: o.material ?? 'gold', channel: 3, points: pts, radius: o.r ?? 0.03, g: Math.min(600, 6 * pts.length + 20), float: 'firing marks chalked on the arena floor', ...sh(o) }] : [];
}
export const walker = (id, u, o = {}) => { const [x, z] = walk(u); return { id, kind: 'spheres', material: 'brass', channel: 1, points: [[x, TOP + 0.17, z]], radius: 0.09, g: 20, ...sh(o) }; };
void bar; void say; void hash;
