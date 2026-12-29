/**
 * Dive w04d1: straw skeps, bees, a thermometer and white clover on a terraced bed. Heads of clover are the trace, bees at the clover the activity, the
 * height of the glass above the mark of flight is the signal. A plant that is on its way up or down is a small one; whole plants are counted.
 */
import { set, room, note, slab, bar, lathe, rails, slate, clamp01, ease, range, TOP, lerp, T4, T5 } from './w03-dkit.js';
import * as V from './w04-d1-values.js';

const { sin, cos, PI, min, max, ceil, round } = Math; const MEADOW = { wall: '#64727a', joint: '#465158', bed: '#33402b' };
export const G = Object.freeze({ step: 0.27, rows: 3, depth: 0.42, front: 0.5, stem: 0.3, floret: 0.034, florets: 10 });
/** Whole plants for an amount v: plant j stands once v has passed j + 1/2. */
const grown = (v, j) => clamp01((v - (j + 0.5)) * 6 + 0.5);
export const whole = (v) => round(v);
/** Three earth steps between x0 and x1; seats(per row) are the places for plants. */
function bed(id, x0, x1) { const w = x1 - x0; return range(G.rows).map((r) => slab(`${id}-bed-step${r}`, 'earth', ['#5d4630', '#574029', '#503a25'][r], [(x0 + x1) / 2, TOP + 0.05 + (r * G.step) / 2, G.front - r * G.depth], [w, 0.1 + r * G.step, G.depth], { g: 60 })); }
export const seat = (x0, x1, per, j) => { const r = Math.floor(j / per); const k = j % per; const s = (k + 0.5 + (r % 2 ? 0.14 : -0.14)) / per; return [lerp(x0 + 0.08, x1 - 0.08, s), TOP + 0.1 + r * G.step, G.front - r * G.depth + 0.04]; };
const BALL = range(G.florets).map((i) => { const y = 1 - (2 * (i + 0.5)) / G.florets; const r = Math.sqrt(1 - y * y); const a = i * 2.39996; return [r * cos(a), y, r * sin(a)]; });
function clover(id, x0, x1, per, v) {
  const n = max(0, ceil(v + 1)); const list = range(n).map((j) => ({ g: grown(v, j), p: seat(x0, x1, per, j) })).filter((o) => o.g > 0.04); if (!list.length) return [];
  const top = ({ g, p }) => [p[0], p[1] + G.stem * (0.35 + 0.65 * g), p[2]];
  return [rails(`${id}-clover-stems`, list.map((o) => [o.p, top(o)]), 0.012, 'leaf', '#6fae4c', { g: 10 }),
    rails(`${id}-clover-leaves`, list.flatMap((o) => [-1, 0, 1].map((k) => { const y = o.p[1] + 0.1 * (0.4 + 0.6 * o.g); const a = [o.p[0] + k * 0.02, y, o.p[2] + 0.02]; return [a, [a[0] + k * 0.075, y + (k ? 0.012 : 0.06), a[2] + (k ? 0.02 : 0.045)]]; })), 0.027, 'leaf', '#4f9440', { g: 10 }),
    { id: `${id}-clover-heads`, kind: 'spheres', material: 'stone', channel: 2, tint: '#fff2f4', radius: G.floret, g: 20, points: list.flatMap((o) => { const t = top(o); return BALL.map((q) => [t[0] + q[0] * 0.055 * o.g, t[1] + 0.02 + q[1] * 0.055 * o.g, t[2] + q[2] * 0.055 * o.g]); }) }];
}
/** Bees at places [x, y, z] looking right (1) or left (-1); three bodies however many there are. */
function bees(id, list) {
  if (!list.length) return []; const why = 'bees in the air, or on a flower'; const at = (q, d, up = 0) => [q.p[0] + q.s * d, q.p[1] + up, q.p[2]];
  return [{ id: `${id}-bees-gold`, kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb52e', radius: 0.044, g: 14, float: why, points: list.flatMap((q) => [at(q, -0.052), at(q, 0.03)]) },
    { id: `${id}-bees-dark`, kind: 'spheres', material: 'stone', channel: 3, tint: '#1a130c', radius: 0.036, g: 10, float: why, points: list.flatMap((q) => [at(q, -0.011), at(q, 0.08)]) },
    rails(`${id}-bees-wings`, list.flatMap((q) => [[at(q, 0.015, 0.035), [q.p[0] - q.s * 0.05, q.p[1] + 0.105, q.p[2] + 0.05]], [at(q, 0.015, 0.035), [q.p[0] - q.s * 0.02, q.p[1] + 0.115, q.p[2] - 0.05]]]), 0.012, 'chalk', '#e8f3fb', { channel: 3, g: 10, float: why })];
}
/** Bees round a plot: bee i of an amount v; still = they sit on the ground and wait; door = where a bee comes from and goes to. */
function swarm(id, v, l, { x0, x1, door, still = 0, hang = 1 }) {
  return bees(id, range(ceil(v + 1)).map((i) => ({ i, g: grown(v, i) })).filter((o) => o.g > 0.04).map(({ i, g }) => {
    const n = 5; const cx = lerp(x0 + 0.2, x1 - 0.2, ((i * 0.382 + 0.2) % 1)); const a = l * (1.1 + 0.13 * (i % n)) + i * 2.1; const fly = [cx + 0.13 * sin(a), TOP + 0.62 * hang + 0.34 * ((i * 0.618) % 1) + 0.05 * sin(2.3 * a), 0.24 + 0.3 * cos(a) - 0.3 * ((i * 0.618) % 1)];
    const sit = [cx, TOP + 0.145, G.front + 0.1 + 0.1 * ((i * 0.618) % 1)]; const p = fly.map((w, d) => lerp(w, sit[d], still)); return { p: door ? p.map((w, d) => lerp(door[d], w, ease(g))) : p, s: still > 0.5 ? (i % 2 ? 1 : -1) : cos(a) >= 0 ? 1 : -1 }; }));
}
/** A skep: coils of straw with a door at its foot. */
function skep(id, x, y, z, k = 1, stand = 0) {
  const R = 0.36; const H = 0.62; const prof = [[0, 0], [R, 0]]; const n = 9; for (let i = 0; i < n; i += 1) { const u = (i + 0.5) / n; const r = R * Math.sqrt(max(0, 1 - u ** 2.6)); prof.push([r + 0.018, u * H], [max(0.02, r - 0.004), ((i + 1) / n) * H * 0.995]); } prof.push([0, H]);
  return [...(stand ? [slab(`${id}-stand-top`, 'wood', '#7a5836', [x, y - 0.04, z], [0.95 * k, 0.08, 0.6 * k], { g: 20 }), ...[-1, 1].map((s) => slab(`${id}-stand-leg${s + 1}`, 'wood', '#64472a', [x + s * 0.36 * k, TOP + (stand - 0.08) / 2, z], [0.08, stand - 0.08, 0.4 * k], { g: 12 }))] : []),
    lathe(`${id}-skep-straw`, [x, y, z], prof.map(([r, h]) => [r * k, h * k]), 'wood', '#d9ad5c', { g: 60 }), slab(`${id}-skep-door`, 'wood', '#1d140b', [x, y + 0.055 * k, z + R * k], [0.15 * k, 0.11 * k, 0.05 * k], { bevel: 0.008, g: 8 })];
}
/** A thermometer on a post. Its lowest brass line is the mark under which no bee flies; S is measured from there, `unit` high for S = 1. */
export const FLY = 0.42;
function glass(id, x, z, S, unit, marks, { tall = 1.6 } = {}) {
  const y0 = TOP + FLY; const face = z + 0.035; const level = max(TOP + 0.24, y0 + S * unit);
  return [slab(`${id}-glass-board`, 'wood', '#efe6d2', [x, TOP + 0.08 + tall / 2, z], [0.34, tall, 0.06], { g: 30 }), slab(`${id}-glass-foot`, 'wood', '#5b3f25', [x, TOP + 0.04, z], [0.5, 0.08, 0.3], { g: 12 }),
    bar(`${id}-glass-tube`, [x, TOP + 0.24, face + 0.05], [x, TOP + tall, face + 0.05], 0.03, 'glass', '#c9d6dc'), bar(`${id}-glass-red`, [x, TOP + 0.2, face + 0.07], [x, level, face + 0.07], 0.034, 'wax', '#d8261c', { channel: 3 }), { id: `${id}-glass-bulb`, kind: 'spheres', material: 'glass', channel: 3, tint: '#d8261c', radius: 0.065, points: [[x, TOP + 0.2, face + 0.07]], g: 8 },
    rails(`${id}-glass-marks`, [0, ...marks].map((s) => [[x - 0.15, y0 + s * unit, face + 0.055], [x + 0.15, y0 + s * unit, face + 0.055]]), 0.015, 'brass', '#6b3f00', { g: 10 })];
}
const go = (l, a, b) => clamp01((l - a) / (b - a));

/** One hive, one bed: warm, then cold. */
export const loopTime = (l) => (l < T4[2] ? V.WARM * ease(go(l, T4[1] - 0.5, T4[1] + 0.9)) : V.WARM + V.HALF * ease(go(l, T4[3] - 0.1, T4[3] + 0.8)));
export const loopHeat = (l) => lerp(V.HEAT, -0.12, ease(go(l, T4[2] - 0.1, T4[2] + 0.5)));
const loopSet = set('bl', (l) => { const q = 'bl'; const w = V.LOOP().at(loopTime(l)); const door = [-1.95, TOP + 0.62, 0.45];
  return [...room(q, MEADOW), ...skep(`${q}-hive`, -1.95, TOP + 0.55, 0, 1.15, 0.55), ...glass(q, -0.72, 0.1, loopHeat(l), 1, []), ...bed(q, -0.35, 2.7), ...clover(q, -0.35, 2.7, 5, w.z), ...swarm(q, w.x, l, { x0: -0.2, x1: 2.6, door, still: ease(go(l, T4[2] - 0.1, T4[2] + 0.6)) }),
    ...slate(q, l, [['bees at work  x     heads of clover  z', 0, 'ice'], ["x' = -a x + b S z    z' = -u z + v S x", T4[1], 'chalk'], ['S = 0 when it is too cold to fly', T4[2], 'rose'], ['then only  -a x  and  -u z  are left', T4[3], 'gold']])]; },
  (l) => [note(l < T4[1] ? 'a likeness of ours for a cell x and its trace z; the numbers are ours' : l < T4[2] ? 'our run of the free law, S = 0.7' : 'real clover does not depend on bees alone', l)]);

/** Two beds with a glass each: one step under the edge, one step over it. */
export const longTime = (l, side) => V.LONG * ease(side === 'under' ? go(l, T5[2] - 0.3, T5[2] + 0.9) : go(l, T5[3] - 0.3, T5[3] + 0.9));
const SIDE = Object.freeze({ under: [-2.72, -0.72], over: [0.72, 2.72] }); export const UNIT = 2;
const edgeSet = set('be', (l) => { const q = 'be';
  return [...room(q, MEADOW), ...Object.keys(SIDE).flatMap((k) => { const [x0, x1] = SIDE[k]; const w = V.PLOT[k]().at(longTime(l, k)); const id = `${q}-${k}`; return [...bed(id, x0, x1), ...clover(id, x0, x1, 6, w.z), ...swarm(id, w.x * V.BEE, l, { x0, x1, hang: 1.25, door: [k === 'under' ? -2.6 : 2.6, TOP + 1.3, -0.6] }), ...glass(id, k === 'under' ? -0.36 : 0.36, 0.1, k === 'under' ? V.UNDER : V.OVER, UNIT, [V.SAFE, V.EDGE], { tall: 1.7 })]; }),
    ...slate(q, l, [['gain (b+v) S x z   loss a xx + u zz', 0, 'ice'], [`gain < loss  if  S < ${V.N.safe}   (the author)`, T5[1], 'chalk'], [`left  S = ${V.N.under}   both die out`, T5[2], 'gold'], [`right S = ${V.N.over}   both grow`, T5[3], 'rose'], [`exact edge  S = ${V.N.edge}   (ours)`, T5[3] + 1, 'ice']])]; },
  (l) => [note(l < T5[2] ? 'brass lines: no flight, 0.4, 0.5; for a = 1, b = 2, u = 0.25, v = 0.5' : l < T5[4] ? 'our runs, a steady signal and no light; bees and heads each to a scale' : 'real bees stop in great heat, and a meadow fills up', l)]);

/** Three plots; the hives behind them are the pattern. */
const PLOTS = Object.freeze([[-2.72, -1.02], [-0.85, 0.85], [1.02, 2.72]]);
function bench(q, hives) { const y = TOP + 1.42; const k = 0.42; const z = -0.55; return PLOTS.flatMap(([x0, x1], i) => { const cx = (x0 + x1) / 2; const n = hives[i]; const gap = 0.31; return [slab(`${q}-bench${i}-plank`, 'wood', '#7a5836', [cx, y - 0.035, z], [1.68, 0.07, 0.26], { g: 24 }), ...[-1, 1].map((s) => slab(`${q}-bench${i}-leg${s + 1}`, 'wood', '#64472a', [cx + s * 0.8, TOP + (y - TOP - 0.07) / 2, -0.62], [0.07, y - TOP - 0.07, 0.08], { g: 14 })), ...range(n).flatMap((j) => skep(`${q}-plot${i}-hive${j}`, cx + (j - (n - 1) / 2) * (n > 5 ? 0.27 : gap), y, z, n > 5 ? 0.35 : k))]; }); }
const three = (q, l, { heads, crowd, hives, still }) => [...bench(q, hives), ...PLOTS.flatMap(([x0, x1], i) => { const id = `${q}-plot${i}`; return [...bed(id, x0, x1), ...clover(id, x0, x1, 4, heads[i]), ...swarm(id, crowd[i], l + i, { x0, x1, still, door: [(x0 + x1) / 2, TOP + 1.45, -0.3] })]; })];
export const partsTime = (l) => (l < T5[3] - 0.3 ? V.PRACTICE * ease(go(l, T5[2] - 0.3, T5[2] + 0.9)) : V.PRACTICE + V.COLD * ease(go(l, T5[3] - 0.1, T5[3] + 0.9)));
const partsSet = set('bp', (l) => { const q = 'bp'; const w = V.PARTS().at(partsTime(l)); const cold = ease(go(l, T5[3] - 0.5, T5[3])); const line = (a) => a.join(' : ');
  return [...room(q, MEADOW), ...three(q, l, { heads: w.z, crowd: V.HIVES, hives: V.HIVES, still: cold }),
    ...slate(q, l, [[`hives  ${line(V.HIVES)}`, 0, 'ice'], [`heads  ${line(V.FIRST)}`, T5[1], 'chalk'], ['warm:  10 : 6 : 4    cold:  5 : 3 : 2', T5[3], 'gold'], ["X' = A (y - X) + B (p - X)", T5[4], 'chalk'], ["y' = C (X - y)      no a, no u in it", T5[4] + 0.4, 'chalk']])]; },
  (l) => [note(l < T5[3] ? 'our run of the ratio law; the hives stand for the parts of a picture' : l < T5[4] ? 'each bee and head fades at one rate: that is supposed, not found' : 'proved in 1969: each part turns round at most once', l)]);

/** Clover that never dies, and one warm day. */
export const zeroTime = (l) => (l < T4[2] - 0.3 ? 1 * ease(go(l, T4[1] - 0.2, T4[1] + 0.9)) : lerp(1, V.DAYS, ease(go(l, T4[2] - 0.3, T4[2] + 0.8))));
export const zeroHeat = (l) => lerp(-0.12, 0.62, ease(go(l, T4[1] - 0.5, T4[1] - 0.1)) * (1 - ease(go(l, T4[2] - 0.6, T4[2] - 0.2))));
const zeroSet = set('bz', (l) => { const q = 'bz'; const w = V.ZERO().at(zeroTime(l)); const warm = clamp01((zeroHeat(l) + 0.12) / 0.74);
  return [...room(q, MEADOW), ...three(q, l, { heads: w.z, crowd: V.ZERO_HIVES, hives: V.ZERO_HIVES, still: 1 - warm }),
    ...slate(q, l, [['u = 0:  no head of clover ever dies', 0, 'ice'], [warm > 0.5 ? 'S = 1.5 for one day' : l < T4[1] ? null : 'S = 0 from now on', T4[1], warm > 0.5 ? 'gold' : 'rose'], [`parts stop at  ${V.N.stop().join('  ')}`, T4[2], 'chalk'], ['pattern        0.60  0.30  0.10', T4[2] + 0.3, 'chalk'], ['so the theorem needs  u > 0', T4[3], 'gold']])]; },
  (l) => [note(l < T4[2] ? 'our example, made to test a printed theorem of 1969' : l < T4[3] ? 'our run; a part is one plot\'s heads over all heads' : 'or a signal that never ends: then it learns, slowly (our run)', l)]);

/** A hive of twenty bees: those at home sit on the comb. */
export const roomTime = (l) => (l < T5[3] - 0.2 ? { run: 'hot', t: V.FULL * ease(go(l, T5[1] - 0.2, T5[2] + 0.9)) ** 3 } : { run: 'hotter', t: V.FULL * ease(go(l, T5[3] - 0.1, T5[3] + 0.9)) ** 2 });
const CELL = 0.125; const cellAt = (i) => { const r = Math.floor(i / 5); const c = i % 5; return [-1.92 + (c - 2 + (r % 2 ? 0.25 : -0.25)) * CELL * 2.05, TOP + 1.62 - r * CELL * 1.95]; };
function comb(q, home, l) {
  const z = -0.05; const hex = range(V.BEES).map((i) => { const [x, y] = cellAt(i); return range(7).map((k) => [x + CELL * cos(PI / 6 + (k * PI) / 3), y + CELL * sin(PI / 6 + (k * PI) / 3), z + 0.1]); }); const cy = TOP + 1.255;
  return [slab(`${q}-comb-wax`, 'wax', '#c98a2b', [-1.92, cy, z], [1.44, 1.06, 0.08], { g: 60 }), rails(`${q}-comb-cells`, hex, 0.012, 'chalk', '#f5d58a', { g: 60 }), slab(`${q}-comb-top`, 'wood', '#7a5836', [-1.92, cy + 0.57, z], [1.68, 0.08, 0.14], { g: 14 }), slab(`${q}-comb-foot`, 'wood', '#7a5836', [-1.92, cy - 0.57, z], [1.56, 0.08, 0.14], { g: 14 }), ...[-1, 1].map((s) => slab(`${q}-comb-side${s + 1}`, 'wood', '#64472a', [-1.92 + s * 0.76, TOP + 0.89, z], [0.08, 1.78, 0.14], { g: 14 })),
    ...bees(`${q}-home`, range(home).map((i) => { const [x, y] = cellAt(i); return { p: [x + 0.012 * sin(5 * l + i), y - 0.02, z + 0.16], s: i % 2 ? 1 : -1 }; }))];
}
export const outNow = (l) => { const { run, t } = roomTime(l); return V.ROOM[run]().at(t).x * V.BEES; }; export const cloverNow = (l) => { const { run, t } = roomTime(l); return V.ROOM[run]().at(t).z; };
const roomSet = set('br', (l) => { const q = 'br'; const out = round(outNow(l)); const S = lerp(V.HOT, V.HOTTER, ease(go(l, T5[3] - 0.4, T5[3])));
  return [...room(q, MEADOW), ...comb(q, V.BEES - out, l), ...glass(q, -0.75, 0.1, l < T5[1] - 0.2 ? -0.12 : S, 0.21, [V.EDGE], { tall: 1.62 }), ...bed(q, -0.42, 2.72), ...clover(q, -0.42, 2.72, 7, min(20, cloverNow(l) * (20 / V.ROOM.hotter().at(V.FULL).z))), ...swarm(q, out, l, { x0: -0.3, x1: 2.6, hang: 1.2 }),
    ...slate(q, l, [['20 bees:  out x,  at home 20 - x', 0, 'ice'], ["x' = -a x + (20 - x) (what calls them)", T5[1], 'chalk'], [`S = ${V.N.hot}    out ${V.OUT}   home ${V.BEES - V.OUT}`, T5[2], 'gold'], [`S = ${V.N.hotter}      out ${round(V.BEES * V.ROOM.hotter().at(V.FULL).x)}   home 0`, T5[3], 'gold'], ['z rests too:  z = v S x / u', T5[4], 'ice']])]; },
  (l) => [note(l < T5[2] ? 'a likeness of ours; the law with room for only so much is the author\'s' : l < T5[4] ? 'our run; at S = 5 the rest is 19.8 of 20, drawn as 20' : 'he states it for any input; we tried inputs up to 200', l)]);

export const SETS = Object.freeze({ loop: loopSet, edge: edgeSet, parts: partsSet, zero: zeroSet, room: roomSet });
