/**
 * Dive w02d2. Three dug wells cut open: shafts lined with stone in courses, a kerb above the ground, a windlass over each (two posts, a barrel with a
 * crank, rope and bucket). A well is the place where one of the sender's links ends; its water, counted in courses, is the strength kept there. The
 * measure beside it (a water column in a glass frame, before a board with ten marks) is what that place gives, full at 1. Between the wells is solid ground: no channel, no pipe, no road.
 * Then the heads of two wells seen near: a notch in the wall is the sill (5 courses). What runs over it falls into the cell's trough; from the trough a
 * wooden channel leads to the rival's float box; the float lifts a plate in front of the rival's notch. Both wells are built alike and the channels cross.
 * Levels in the troughs, streams, floats and gates are read from the run of the law. The outlet of a trough lies at the height of the cell's threshold.
 */
import { set, room, say, from, note, clamp01, range, TOP, lerp, ease, T4, T5, T6 } from './w01-dkit.js';
import * as V from './w02-d2-values.js';

const { max, min, PI } = Math; const pos = (v) => max(0, v);
export const G = Object.freeze({ sites: [-2.28, -0.28, 1.72], jar: 0.72, r: 0.3, course: 0.1, base: 0.08, ground: 0.98, rim: 1.36, barrel: 1.98, jarH: 0.52, jarR: 0.2 });
const WATER = '#4aa3e0'; const STONE = '#b3aca0'; const OAK = '#8a6238'; const DARK = '#1b1611'; const EARTH = '#7a5a3c';
const slab = (id, material, tint, p, size, g = 24, channel = 1, o = {}) => ({ id, kind: 'slab', material, channel, tint, pos: p, size, g, ...o }); const bar = (id, a, b, thick, material, tint, channel = 1) => ({ id, kind: 'bar', material, channel, tint, a, b, thick, g: 10 });
const lathe = (id, p, profile, material, tint, channel = 2) => ({ id, kind: 'lathe', material, channel, tint, pos: p, profile, g: 40 }); const text = (id, t, p, height = 0.23, tint = DARK) => ({ id, kind: 'text', material: 'chalk', channel: 3, tint, text: t, pos: p, height, font: 'mono', align: 'center', g: 16 });
const lines = (id, paths, tint, thick = 0.007, material = 'iron') => ({ id, kind: 'tubes', straight: true, material, channel: 1, tint, thick, g: 20, paths });
const depth = (z) => G.base + G.course * z;

/** The ground, cut open in front of the shafts. */
function ground(q) {
  const edge = [-2.98, ...G.sites.flatMap((x) => [x - G.r - 0.1, x + G.r + 0.1]), 2.98]; const block = (a, b, i) => [slab(`${q}-soil-block${i}`, 'earth', EARTH, [(a + b) / 2, TOP + (G.ground - 0.05) / 2, -0.1], [b - a - 0.05, G.ground - 0.05, 0.9], 90), slab(`${q}-soil-grass${i}`, 'earth', '#5f7d3c', [(a + b) / 2, TOP + G.ground - 0.02, -0.1], [b - a - 0.05, 0.04, 0.92], 30)];
  return range(4).flatMap((i) => block(edge[2 * i], edge[2 * i + 1], i));
}
/** One well: water z in courses; dip 0..1..0: how far the bucket is down. */
function well(q, i, z, dip) {
  const x = G.sites[i]; const id = `${q}-well${i + 1}`; const y = TOP + depth(z); const w = G.r; const rise = lerp(TOP + 1.52, y - 0.02, dip); const joints = range(13).map((k) => TOP + depth(k)); const post = (s) => bar(`${id}-post${s > 0 ? 'R' : 'L'}`, [x + s * 0.44, TOP + G.ground, -0.05], [x + s * 0.44, TOP + 2.08, -0.05], 0.035, 'wood', OAK);
  return [
    slab(`${id}-back`, 'stone', '#6d675f', [x, TOP + (0.03 + G.rim) / 2, -0.38], [2 * w + 0.1, G.rim - 0.03, 0.05], 60), lines(`${id}-joints`, joints.map((h) => [[x - w - 0.02, h, -0.322], [x + w + 0.02, h, -0.322]]), '#dcd5c8', 0.008),
    ...[-1, 1].map((s) => slab(`${id}-lining${s > 0 ? 'R' : 'L'}`, 'stone', STONE, [x + s * (w + 0.045), TOP + (0.03 + G.rim) / 2, -0.13], [0.05, G.rim - 0.03, 0.5], 60)), lines(`${id}-courses`, [-1, 1].flatMap((s) => joints.map((h) => [[x + s * (w + 0.015), h, 0.153], [x + s * (w + 0.075), h, 0.153]])), '#4c4842', 0.008), slab(`${id}-floor`, 'stone', STONE, [x, TOP + 0.045, -0.13], [2 * w, 0.03, 0.5], 14),
    slab(`${id}-water`, 'glass', WATER, [x, TOP + (G.base + depth(z)) / 2, -0.15], [2 * w - 0.06, max(0.01, G.course * z - 0.05), 0.32], 60, 2), slab(`${id}-top`, 'ice', '#c9ecff', [x, y, -0.15], [2 * w - 0.06, 0.008, 0.32], 20, 2),
    post(-1), post(1), bar(`${id}-barrel`, [x - 0.47, TOP + G.barrel, -0.05], [x + 0.47, TOP + G.barrel, -0.05], 0.065, 'wood', '#a87a48'), { id: `${id}-crank`, kind: 'tubes', straight: true, material: 'iron', channel: 1, tint: '#30343a', thick: 0.016, g: 8, paths: [[[x + 0.47, TOP + G.barrel, -0.05], [x + 0.55, TOP + G.barrel, -0.05], [x + 0.55, TOP + G.barrel - 0.17 * Math.cos(14 * dip), -0.05 + 0.17 * Math.sin(14 * dip)], [x + 0.62, TOP + G.barrel - 0.17 * Math.cos(14 * dip), -0.05 + 0.17 * Math.sin(14 * dip)]]] },
    { id: `${id}-rope`, kind: 'tubes', straight: true, material: 'thread', channel: 2, tint: '#e9dcb8', thick: 0.013, g: 10, paths: [[[x, TOP + G.barrel - 0.04, 0.0], [x, rise + 0.3, 0.0]]] }, { id: `${id}-bail`, kind: 'tubes', smooth: 'a bucket\'s bent handle', material: 'iron', channel: 2, tint: '#30343a', thick: 0.009, g: 6, paths: [[[x - 0.12, rise + 0.18, 0], [x - 0.08, rise + 0.28, 0], [x, rise + 0.31, 0], [x + 0.08, rise + 0.28, 0], [x + 0.12, rise + 0.18, 0]]] }, lathe(`${id}-bucket`, [x, rise, 0], [[0, 0], [0.1, 0], [0.125, 0.19], [0.11, 0.19], [0.09, 0.02], [0, 0.02]], 'wood', '#b98a54'),
  ];
}
/** A glass measure with ten marks; v: what the place gives, full at 1, above 1 it runs over. */
function jar(q, i, v) {
  const x = G.sites[i] + G.jar; const id = `${q}-jar${i + 1}`; const y = TOP + G.ground + 0.03; const h = G.jarH; const r = G.jarR; const fill = min(1, v) * h; const over = clamp01((v - 1) / 0.2);
  return [slab(`${id}-scale`, 'wood', '#d8c49a', [x, y + h / 2 + 0.02, 0.1 - r - 0.03], [0.5, h + 0.02, 0.02], 24), lines(`${id}-marks`, range(11).map((k) => { const e = k % 5 ? 0.2 : 0.14; return [-1, 1].map((s) => [[x + s * e, y + 0.02 + (k / 10) * h, 0.1 - r + 0.012], [x + s * 0.26, y + 0.02 + (k / 10) * h, 0.1 - r + 0.012]]); }).flat(), '#1b1611', 0.016),
    lathe(`${id}-foot`, [x, y - 0.02, 0.1], [[0, 0], [r, 0], [r, 0.03], [0, 0.03]], 'brass', '#c79a4a', 1), { id: `${id}-rim`, kind: 'ring', material: 'glass', channel: 1, tint: '#e8f6ff', pos: [x, y + h + 0.02, 0.1], rot: [PI / 2, 0, 0], radius: r - 0.02, thick: 0.014, g: 14 }, ...[-1, 1].map((s) => bar(`${id}-stay${s > 0 ? 'R' : 'L'}`, [x + s * (r - 0.02), y, 0.1], [x + s * (r - 0.02), y + h + 0.02, 0.1], 0.011, 'glass', '#e8f6ff')),
    ...(fill > 0.004 ? [lathe(`${id}-water`, [x, y + 0.02, 0.1], [[0, 0], [r - 0.045, 0], [r - 0.045, fill], [0, fill]], 'ice', '#2f86d6')] : []),
    ...(over > 0 ? [{ id: `${id}-spill`, kind: 'tubes', smooth: 'water runs down the glass', material: 'leaf', channel: 2, tint: '#8fd0ff', thick: 0.03, g: 20, paths: [-0.9, -0.35, 0.3, 0.85].map((a) => [[x + r * Math.sin(a), y + h + 0.03, 0.1 + r * Math.cos(a)], [x + (r + 0.04) * Math.sin(a), y + lerp(h, h * 0.5, over), 0.1 + (r + 0.04) * Math.cos(a)], [x + (r + 0.05) * Math.sin(a), y + lerp(h * 0.9, 0.02, over), 0.1 + (r + 0.05) * Math.cos(a)]]) }, lathe(`${id}-puddle`, [x, y - 0.03, 0.1], [[0, 0], [r + 0.16 * over, 0], [r + 0.14 * over, 0.02], [0, 0.02]], 'ice', '#8fd0ff')] : [])];
}
const yard = (q) => room(q, { wall: '#7a6a5c', joint: '#544a40', bed: '#3a3128' });
/** A bucket's trip between t0 and t0 + 1.7 s. */
const trip = (l, t0) => { const u = clamp01((l - t0) / 1.7); return Math.sin(PI * ease(u)) ** 1; };
const threes = (q, z, v, dips) => [...yard(q), ...ground(q), ...G.sites.flatMap((_, i) => [...well(q, i, z[i], dips?.[i] ?? 0), ...jar(q, i, v[i])])];
const over = (q, id, l, t, list, n, ink) => from(l, t, list.map((s, i) => say(`${q}-w-${id}${i}`, s, n, { x: [-1.3, 0.55, 2.4][i], align: 'center', ink })));

// ---- three wells -------------------------------------------------------------------------------------------------------------------------------------
const FILL = (l, t0) => ease(clamp01((l - t0 - 0.35) / 0.7));
const wellsSet = set('we', (l) => { const q = 'we'; const z = V.FIRST.map((v) => v * ease(clamp01((l - 0.6) / 2.2))); const f = FILL(l, T5[2] - 0.15); const v = V.share(V.FIRST).map((s) => s * f); const dip = trip(l, T5[2] - 0.15);
  return [...threes(q, z, v, [dip, dip, dip]), ...from(l, T5[1], say(`${q}-w-a`, 'water', 0, { ink: 'ice' })), ...over(q, 'z', l, T5[1], V.FIRST.map(String), 0, 'ice'), ...from(l, T5[2], say(`${q}-w-b`, 'given', 1, { ink: 'gold' })), ...over(q, 'y', l, T5[2] + 0.4, V.share(V.FIRST).map(V.two), 1, 'gold'), ...from(l, T5[2] + 0.4, say(`${q}-w-c`, 'given = own water / all the water', 2)), ...from(l, T5[4], say(`${q}-w-d`, 'the three together: 1, always', 3))]; },
  (l) => [note(l < T5[2] ? 'ours: a well stands for the end of a link; one course of stone, one step of strength' : l < T5[4] ? 'the measure is full at 1; giving does not use the water up in this law' : 'and in a tune, or after a long rest, equal fading leaves the shares alone', l)]);

// ---- no road -----------------------------------------------------------------------------------------------------------------------------------------
export const RISE = Object.freeze([0.8, 2.8]);
const roadSet = set('wr', (l) => { const q = 'wr'; const u = ease(clamp01((l - RISE[0]) / (RISE[1] - RISE[0]))); const z = [5, 3, lerp(2, 12, u)]; const v = V.share(z);
  return [...threes(q, z, v), ...from(l, 0, [say(`${q}-w-a`, 'water', 0, { ink: 'ice' }), say(`${q}-w-b`, 'given', 1, { ink: 'gold' })]), ...over(q, 'z', l, 0, V.DEEP.map(String), 0, 'ice'), ...over(q, 'y', l, 0, V.share(V.DEEP).map(V.two), 1, 'gold'), ...from(l, T5[1], say(`${q}-w-c`, `first place: ${V.two(V.share(V.FIRST)[0])} before, ${V.two(V.share(V.DEEP)[0])} now`, 2, { ink: 'rose' })), ...from(l, T5[3], say(`${q}-w-d`, '5 / (5 + 3 + 12): two numbers from afar', 3))]; },
  (l) => [note(l < T5[2] ? 'the first well has kept its five courses; only the third was filled' : l < T5[4] ? 'the law has paths from cell to cell, none from link\'s end to link\'s end' : 'the notes of 1968 and 1969; as a sum of what comes about, the ratio stays useful', l)]);

// ---- just drop the sum? ------------------------------------------------------------------------------------------------------------------------------
const dropSet = set('wp', (l) => { const q = 'wp'; const up = ease(clamp01((l - T4[1] + 0.15) / 0.9)); const grow = clamp01((l - T4[2] + 0.15) / 1); const z = [5, V.fed(V.FED.units * grow), lerp(2, 12, up)]; const v = V.free(z).map((s, i) => s * (l < 3 ? ease(clamp01((l - 0.6) / 1.6)) : 1)); const now = l < T4[1] ? V.FIRST : l < T4[2] ? V.DEEP : [5, Number(V.GROWN), 12];
  return [...threes(q, z, v), ...from(l, 0, [say(`${q}-w-a`, 'water', 0, { ink: 'ice' }), say(`${q}-w-b`, 'given', 1, { ink: 'gold' })]), ...over(q, 'z', l, 0, now.map((n) => (Number.isInteger(n) ? String(n) : V.one(n))), 0, 'ice'), ...over(q, 'y', l, 0, V.free(now).map(V.two), 1, 'gold'), ...from(l, 0, say(`${q}-w-c`, `given = signal x own water;  signal ${V.one(V.WHISPER)}`, 2)), ...from(l, T4[2], say(`${q}-w-d`, `no loss, ${V.FED.units} units: 3 courses become ${V.GROWN}`, 3, { ink: 'rose' }))]; },
  (l) => [note(l < T4[1] ? 'the first law, before the ratio: each place minds its own water only' : l < T4[2] ? 'our run: a signal of a tenth, an answer of 1.2, twelve times the signal' : l < T4[3] ? 'our run; with a loss, a weak signal\'s leak dies out and a strong one\'s still grows' : 'the paper of 1969: the ratio is perhaps the simplest cure, not the only one', l)]);

// ---- a sill and a channel ----------------------------------------------------------------------------------------------------------------------------
export const N = Object.freeze({ x: 2.38, r: 0.38, course: 0.2, base: 0.1, rim: 2.06, trough: 1.24, half: 0.32, low: 0.52, top: 1.0, scale: 0.3, box: 1.8, float: 0.24, gate: 0.42, lane: 0.42 });
const flow = (id, path, thick) => (thick > 0.004 ? [{ id, kind: 'tubes', smooth: 'falling and running water', material: 'leaf', channel: 2, tint: '#8fd0ff', thick, g: 24, paths: [path] }] : []);
/** One side (s -1: A, 1: B): level z; x the trough's level; inn what runs in; shut 0..1 the gate; y the stream it sends. */
function head(q, s, { z, x, inn, shut, speaks }) {
  const n = s < 0 ? 'A' : 'B'; const id = `${q}-head${n}`; const cx = s * N.x; const c = N.course; const sill = TOP + N.base + V.SILL * c; const inner = cx - s * N.r; const xt = s * N.trough; const level = min(N.top - 0.03, N.low + 0.03 + N.scale * pos(x)); const joints = range(10).map((k) => TOP + N.base + k * c); const wall = (part, x0, y0, y1) => slab(`${id}-${part}`, 'stone', STONE, [x0, TOP + (y0 + y1) / 2, 0], [0.06, y1 - y0 - 0.05, 0.6], 40); const xb = s * N.box; const lift = N.float * shut;
  return [
    slab(`${id}-back`, 'stone', '#6d675f', [cx, TOP + N.rim / 2, -0.33], [2 * N.r, N.rim - 0.05, 0.05], 60), lines(`${id}-joints`, joints.map((h) => [[cx - N.r, h, -0.275], [cx + N.r, h, -0.275]]), '#dcd5c8', 0.009), wall('outer', cx + s * N.r, 0.02, N.rim), wall('inner', inner, 0.02, V.SILL * c + N.base), slab(`${id}-water`, 'glass', WATER, [cx, TOP + N.base + (c * z) / 2, -0.02], [2 * N.r - 0.14, max(0.01, c * z - 0.05), 0.46], 60, 2), slab(`${id}-top`, 'ice', '#c9ecff', [cx, TOP + N.base + c * z, -0.02], [2 * N.r - 0.14, 0.008, 0.46], 16, 2),
    text(`${id}-name`, n, [cx, TOP + 0.33, 0.36], 0.3, '#ffffff'), slab(`${id}-lip`, 'wood', OAK, [inner - s * 0.24, sill - 0.04, 0], [0.42, 0.02, 0.34], 14),
    // the trough on its stone foot, with the outlet at the height of the threshold
    slab(`${id}-foot`, 'stone', '#8f887c', [xt, TOP + N.low / 2 - 0.05, 0], [0.4, N.low - 0.15, 0.34], 30), slab(`${id}-bed`, 'wood', OAK, [xt, TOP + N.low, 0], [2 * N.half, 0.03, 0.44], 24), slab(`${id}-behind`, 'wood', '#6d4c2b', [xt, TOP + (N.low + N.top) / 2, -0.24], [2 * N.half, N.top - N.low, 0.03], 24), ...[-1, 1].map((k) => slab(`${id}-end${k > 0 ? 'R' : 'L'}`, 'wood', OAK, [xt + k * N.half, TOP + (N.low + N.top) / 2, 0], [0.03, N.top - N.low, 0.44], 16)),
    ...(x > 0.02 ? [slab(`${id}-pool`, 'ice', WATER, [xt, TOP + (N.low + 0.03 + level) / 2, 0], [2 * N.half - 0.12, max(0.01, level - N.low - 0.05), 0.36], 40, 2)] : []), bar(`${id}-pipe`, [xt - s * (N.half - 0.02), TOP + N.low + 0.03 + N.scale * V.MARK_AT, 0.05], [xt - s * (N.half + 0.16), TOP + N.low + N.scale * V.MARK_AT, 0.05], 0.04, 'brass', '#e0563a', 1), lines(`${id}-mark`, [[[xt - N.half, TOP + N.low + 0.03 + N.scale * V.MARK_AT, 0.24], [xt + N.half, TOP + N.low + 0.03 + N.scale * V.MARK_AT, 0.24]]], '#ff6a50', 0.014, 'brass'),
    ...flow(`${id}-answer`, [[xt - s * (N.half + 0.16), TOP + N.low + N.scale * V.MARK_AT, 0.05], [xt - s * (N.half + 0.24), TOP + 0.5, 0.06], [xt - s * (N.half + 0.26), TOP + 0.05, 0.06]], speaks ? 0.045 : 0),
    // the stream over the sill, as wide as what still gets past the gate
    ...flow(`${id}-stream`, [[inner + s * 0.1, sill + 0.02, 0], [inner - s * 0.3, sill + 0.02, 0], [xt + s * 0.13, sill - 0.12, 0], [xt + s * 0.08, TOP + level, 0]], 0.05 * min(1.4, pos(inn)) ** 0.5),
    // the float box, its float, the rod and the plate that rises before the notch
    slab(`${id}-boxbed`, 'wood', OAK, [xb, TOP + 0.06, 0], [0.26, 0.03, 1.02], 14), ...[-1, 1].map((k) => slab(`${id}-boxend${k > 0 ? 'F' : 'B'}`, 'wood', OAK, [xb, TOP + 0.17, k * 0.52], [0.26, 0.2, 0.03], 10)), ...(shut > 0.01 ? [slab(`${id}-boxwater`, 'ice', WATER, [xb, TOP + 0.09 + lift / 2, 0], [0.2, max(0.01, lift - 0.03), 0.94], 20, 2)] : []), { id: `${id}-float`, kind: 'spheres', material: 'brass', channel: 2, tint: '#ff9d3a', points: [[xb, TOP + 0.17 + lift, 0.2]], radius: 0.085, g: 14 }, bar(`${id}-rod`, [xb, TOP + 0.24 + lift, 0.2], [xb, sill - 0.24 + lift, 0.2], 0.014, 'iron', '#30343a', 2), slab(`${id}-plate`, 'iron', '#30343a', [xb, sill - 0.16 + lift, 0], [0.025, 0.2, 0.44], 16, 2),
  ];
}
/** The channel from the trough on side s to the rival's box, and the water in it. */
function channel(q, s, y) {
  const n = s < 0 ? 'A' : 'B'; const z = -s * N.lane; const a = [s * (N.trough - 0.2), TOP + 0.5, z]; const b = [-s * (N.box - 0.06), TOP + 0.36, z]; const id = `${q}-channel${n}`; const w = min(1, pos(y)); const on = (u, dy) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + dy, z];
  return [{ id: `${id}-bed`, kind: 'band', flat: true, material: 'wood', channel: 1, tint: '#a87a48', path: [on(0, 0), on(0.5, 0), on(1, 0)], width: 0.16, g: 40, float: 'a wooden channel carried by the trough and the rival\'s box' }, ...[-1, 1].map((k) => ({ ...bar(`${id}-side${k > 0 ? 'F' : 'B'}`, on(0, 0.03), on(1, 0.03), 0.018, 'wood', OAK), a: [a[0], a[1] + 0.03, z + k * 0.08], b: [b[0], b[1] + 0.03, z + k * 0.08], float: 'the side board of the channel' })), ...flow(`${id}-water`, [on(0, 0.03), on(0.5, 0.03), on(1, 0.03), [b[0] - s * 0.03, TOP + 0.36, z]], 0.055 * w ** 0.5).map((p) => ({ ...p, float: 'water in the channel' }))];
}
function pair(q, z, st, inn) {
  const shut = [0, 1].map((i) => (inn[i] > 0 ? clamp01(st.on[i] / inn[i]) : clamp01(st.on[i])));
  return [...yard(q), ...[-1, 1].flatMap((s, i) => [...head(q, s, { z: z[i], x: st.x[i], inn: inn[i] * (1 - shut[i]), shut: shut[i], speaks: st.x[i] > V.MARK_AT }), ...channel(q, s, st.y[i])])];
}
const REST = { x: [0, 0], y: [0, 0], on: [0, 0] };
export const SILLS = Object.freeze({ up: T6[1] - 0.15, go: T6[1] + 0.45, rate: 0.46, same: T6[4] + 0.35, sameRate: 0.75, loud: T6[5] + 0.3, loudRate: 0.45 });
/** What the picture shows at l: levels, the state of the run, what runs over the sills. */
export function sillAt(l) {
  const c = SILLS; if (l < c.go) { const low = [1.5, 1].map((v, i) => lerp(v, V.LEVEL.lone[i] === 9 ? 4 : 2, ease(clamp01((l - 0.8) / 1.8)))); const k = ease(clamp01((l - c.up) / 0.6)); return { z: [lerp(low[0], 9, k), lerp(low[1], 4, k)], st: REST, inn: [0, 0] }; }
  if (l < c.same - 0.5) { const t = (l - c.go) * c.rate; const k = ease(clamp01((t - V.B_FROM + 0.2) / 0.2)); return { z: [9, lerp(4, 7, k)], st: V.RUN.lone().at(t), inn: [V.spill([9])[0], t < V.B_FROM ? 0 : V.spill([7])[0]] }; }
  if (l < c.same) return { z: [9, lerp(7, 9, ease(clamp01((l - c.same + 0.5) / 0.5)))], st: REST, inn: [0, 0] };
  if (l < c.loud - 0.4) return { z: [9, 9], st: V.RUN.same().at((l - c.same) * c.sameRate), inn: V.spill([9, 9]) };
  if (l < c.loud) return { z: [9, 9], st: REST, inn: [0, 0] };
  return { z: [9, 9], st: V.RUN.loud().at(min(V.PEAK(), (l - c.loud) * c.loudRate)), inn: V.spill([9, 9], V.S * V.LOUD) };
}
const sillSet = set('ws', (l) => { const q = 'ws'; const m = sillAt(l);
  return [...pair(q, m.z, m.st, m.inn), ...from(l, 0, say(`${q}-w-1`, 'over the sill = signal x (water - 5)', 0, { ink: 'ice' })), ...from(l, T6[2], say(`${q}-w-2`, 'a channel is a signal: it needs time', 1)), ...from(l, T6[3], say(`${q}-w-3`, 'one alone:   the other is held shut', 2, { ink: 'gold' })), ...from(l, T6[4], say(`${q}-w-4`, 'both alike:  nobody answers', 3, { ink: 'gold' })), ...from(l, T6[5], say(`${q}-w-5`, `signal x ${V.LOUD}:  both have answered`, 4, { ink: 'rose' }))]; },
  (l) => [note(l < T6[1] ? 'the heads of two wells seen near; the notch in the wall lies at five courses' : l < T6[2] ? 'the paper of 1969 has this circuit: a sender, two rivals, two cells between them' : l < T6[4] ? 'in the law the stream subtracts from the rival; here it shuts a gate' : l < T6[5] ? 'our run; in time is not enough: too weak a stream leaves the gate open' : 'proved: for every such circuit there is a signal too large to be held', l)]);

// ---- the price ---------------------------------------------------------------------------------------------------------------------------------------
const FAINT = Object.freeze([4, 2]);
const priceSet = set('wc', (l) => { const q = 'wc'; const c = T5[2]; const k = ease(clamp01((l - c + 0.15) / 0.8)); const z = [lerp(9, FAINT[0], k), lerp(7, FAINT[1], k)]; const t = 0.3 + l * 0.42; const calm = l > c; const early = l < T5[1] - 0.1 || calm; const st = calm ? REST : early ? V.RUN.lone().at(t) : { ...REST, x: [0.5, 0.25] }; const inn = calm ? [0, 0] : early ? [2, t < V.B_FROM ? 0 : 1] : V.spill([9, 7]);
  return [...pair(q, l < T5[1] - 0.1 && t < V.B_FROM ? [9, 4 + 3 * ease(clamp01((t - V.B_FROM + 0.2) / 0.2))] : z, st, inn), ...from(l, 0, say(`${q}-w-1`, 'gained:  every number is at hand', 0, { ink: 'gold' })), ...from(l, T5[1], say(`${q}-w-2`, `lost:    a sum of one (${V.one(V.spill([9])[0])} + ${V.one(V.spill([7])[0])} = ${V.SUM})`, 1, { ink: 'rose' })), ...from(l, T5[2], say(`${q}-w-3`, `lost:    the faint (${FAINT[0]} and ${FAINT[1]} say nothing)`, 2, { ink: 'rose' })), ...from(l, T5[3], say(`${q}-w-4`, 'lost:    the theorem of the shares', 3, { ink: 'rose' }))]; },
  (l) => [note(l < T5[1] ? 'an activity may now lie below its rest: some cells no longer show themselves' : l < T5[2] ? 'what runs over at the two sills, before any braking' : l < T5[3] ? `the ratio would still have told them apart: ${V.two(V.share(FAINT)[0])} and ${V.two(V.share(FAINT)[1])}` : 'PNAS 60 (1968): the same behaviour is claimed, no theorem is given', l)]);

export const SETS = Object.freeze({ wells: wellsSet, road: roadSet, drop: dropSet, sill: sillSet, price: priceSet });
