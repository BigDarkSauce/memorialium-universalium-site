/**
 * Dive w03d1: a sheepfold on a hillside before a stone wall. Two lines of hurdles cross at an oak post and divide the pasture into two pens (uphill and
 * downhill, light grass) and two open sides. A place in the pasture is a pair of numbers, to scale: uphill is 1/2 - y (to which of two bowls the third gives more), and the
 * distance to the right of the first line is 1/2 - X (which of the two holds more). Each half line has one gate, a sprung leaf that only swings into its pen.
 * Three sheep walk the computed paths. A sheep has a size, so at the post they queue up instead of standing in one point.
 * Then the same three sheep's lane on level ground: a staff of tenths, three pegs (what three links give bowl 1), one sheep (bowl 1's share), a cord between the outer pegs.
 */
import { set, room, note, slab, bar, lathe, rails, text, slate, clamp01, ease, range, TOP, lerp, T5, T6, PALE, OAK } from './w03-dkit.js';
import * as V from './w03-d1-values.js';

const { sin, cos, PI, hypot, sign } = Math;
export const G = Object.freeze({ across: 12, lean: 6, rise: 2.8, half: 0.95, top: 0.9, gate: [0.35, 0.6], tilt: -0.751, foot: 0.08, front: 0.6, body: 0.152 });
/** A place (u to the right, v uphill, h straight up) on the hillside, and the place of a pair of numbers. */
export const on = (u, v, h = 0) => [u, TOP + G.foot + (v + G.half) * cos(G.tilt) + h, G.front + (v + G.half) * sin(G.tilt)];
export const spot = ({ across, up }) => [G.across * across - G.lean * up, G.rise * up];
/** The four half lines: A first line (water level), B second line (link in step); s 1 uphill, -1 downhill. into: from the line into its pen. */
const WIDE = (G.lean * G.top) / G.rise;
export const LINES = Object.freeze([['A', 1], ['B', 1], ['A', -1], ['B', -1]].map(([n, s]) => { const end = [(n === 'A' ? -1 : 1) * s * WIDE, s * G.top]; const len = hypot(...end); const d = end.map((v) => v / len); const inn = [-d[1], d[0]]; const k = sign(inn[1] * s) || 1; return Object.freeze({ id: `${n}${s > 0 ? 'up' : 'down'}`, end, len, d, into: inn.map((v) => v * k) }); }));

function hill(q, pens) {
  const L = 2 * G.half; const c = on(0, 0); const flat = (id, tint, size, o = {}) => slab(`${q}-hill-${id}`, 'earth', tint, [c[0], c[1] - 0.03, c[2] - 0.03], size, { rot: [G.tilt, 0, 0], g: 200, ...o });
  const wedge = (s) => ({ id: `${q}-hill-pen${s > 0 ? 'up' : 'down'}`, kind: 'extrude', material: 'leaf', channel: 1, tint: '#d3dc7c', pos: on(0, 0, 0.075), rot: [G.tilt, 0, 0], outline: [[0, 0], [s * WIDE, s * G.top], [-s * WIDE, s * G.top]], depth: 0.014, bevel: 0.002, g: 60, alpha: pens });
  return [flat('turf', '#5f8445', [5.5, L, 0.05]), ...range(4).map((i) => { const y = 0.32 * (i + 1) - 0.1; return slab(`${q}-hill-soil${i}`, 'earth', '#6d5236', [0, TOP + 0.02 + (y - 0.12) / 2, 0.42 - 0.33 * i], [5.4, y - 0.12, 0.24], { g: 40 }); }), ...(pens > 0.02 ? [wedge(1), wedge(-1)] : [])];
}
/** One half line: two hurdles, posts, and the gate's leaf; open 0..1; seen 0..1 (carried in from above: it grows out of the turf). */
function fence(q, { id, len, d, into }, seen, open, glow) {
  if (seen < 0.02) return []; const at = (k, h, w = 0) => on(d[0] * len * k + into[0] * w, d[1] * len * k + into[1] * w, h * seen); const [a, b] = G.gate; const H = [0.08, 0.16, 0.24]; const name = `${q}-fold-${id}`;
  const hurdle = (k0, k1) => [...H.map((h) => [at(k0, h), at(k1, h)]), ...range(5).map((i) => { const k = lerp(k0, k1, i / 4); return [at(k, 0), at(k, 0.28)]; }), [at(k0, 0.03), at(k1, 0.24)]];
  const f = lerp(0.32, 1.2, open); const reach = (b - a) * len * 0.96; const tip = (w, h) => { const back = reach * w; return on(d[0] * (len * b - back * cos(f)) + into[0] * back * sin(f), d[1] * (len * b - back * cos(f)) + into[1] * back * sin(f), h * seen); };
  return [rails(`${name}-hurdles`, [...hurdle(0.07, a), ...hurdle(b, 0.99)], 0.013, 'wood', '#d9b985', { g: 60 }), rails(`${name}-posts`, [[at(a, 0), at(a, 0.34)], [at(b, 0), at(b, 0.34)]], 0.024, 'wood', '#5b3f25'),
    rails(`${name}-leaf`, [...[0.05, 0.12, 0.19, 0.26].map((h) => [tip(0, h), tip(1, h)]), [tip(1, 0.05), tip(1, 0.26)], [tip(0.5, 0.05), tip(0.5, 0.26)]], glow ? 0.02 : 0.015, 'brass', glow ? '#ffd23f' : '#d8a95c', { channel: 2 })];
}
const post = (q) => [bar(`${q}-fold-post`, on(0, 0), on(0, 0, 0.42), 0.045, 'wood', OAK), { id: `${q}-fold-knob`, kind: 'spheres', material: 'brass', channel: 2, tint: '#ffcf5a', points: [on(0, 0, 0.45)], radius: 0.05, g: 8 }];
/** A sheep at point p, facing dir; walk: how far it has come (it swings its legs by it). */
function sheep(id, p, name, dir = 1, walk = 0, moving = 0) {
  const k = G.body; const [x, y, z] = p; const wool = range(9).map((i) => { const u = i / 8; return [k * sin(PI * (0.04 + 0.92 * u)) ** 0.55, (u - 0.5) * 3.5 * k]; }); const m = y + 0.27; const leg = (a, b, ph) => bar(`${id}-leg${ph}`, [x + a, m - 0.1, z + b], [x + a + 0.05 * moving * sin(walk * 22 + ph * PI), y + 0.01, z + b], 0.017, 'wood', '#2c2420', { channel: 2, g: 6 });
  return [lathe(`${id}-wool`, [x, m, z], wool, 'wax', '#f5efe0', { rot: [0, 0, PI / 2], g: 70 }), leg(-0.17, 0.06, 0), leg(-0.15, -0.06, 1), leg(0.17, 0.06, 3), leg(0.15, -0.06, 2),
    lathe(`${id}-head`, [x + dir * 0.24, m + 0.09, z + 0.01], [[0, 0], [0.05, 0.01], [0.058, 0.06], [0.035, 0.13], [0, 0.145]], 'wax', '#3a302a', { rot: [0, 0, -dir * 1.9], g: 16 }), rails(`${id}-ears`, [[[x + dir * 0.27, m + 0.12, z - 0.07], [x + dir * 0.27, m + 0.12, z + 0.09]]], 0.018, 'wood', '#3a302a', { channel: 2, g: 6 }),
    { id: `${id}-cloth`, kind: 'extrude', material: 'wood', channel: 2, tint: '#22180f', pos: [x - dir * 0.03, m - 0.01, z + k], outline: [[-0.155, -0.095], [0.155, -0.095], [0.155, 0.095], [-0.155, 0.095]], depth: 0.03, bevel: 0.004, g: 12 }, text(`${id}-name`, name, [x - dir * 0.03, m - 0.01, z + k + 0.06], 0.215, PALE)];
}
const field = (q, { pens = 1, a = 1, b = 1, open = {}, glow = {} } = {}) => [...room(q, { wall: '#7d7568', joint: '#57503f', bed: '#4a4432' }), ...hill(q, pens), ...LINES.flatMap((L) => fence(q, L, L.id[0] === 'A' ? a : b, open[L.id] ?? 0, glow[L.id])), ...post(q)];
const SLOT = [[0.28, 0.42], [-0.32, 0.18], [-0.05, -0.3]];
/** Where sheep j stands at time t of the run: the true place, and near the post its place in the queue. */
export function standing(run, j, t, queue = true) { const p = spot(run.at[j](t)); const w = queue ? ease(clamp01((t - 0.9) / 1.7)) : 0; return [p[0] * (1 - 0.6 * w) + SLOT[j][0] * w, p[1] * (1 - 0.6 * w) + SLOT[j][1] * w]; }
function flock(q, run, t, queue, alpha = 1) {
  return range(3).flatMap((j) => { const p = standing(run, j, t, queue); const e = standing(run, j, t + 0.05, queue); const pace = hypot(e[0] - p[0], e[1] - p[1]); let way = 0; for (let i = 1; i <= 24; i += 1) { const [m, n] = [standing(run, j, (t * (i - 1)) / 24, queue), standing(run, j, (t * i) / 24, queue)]; way += hypot(n[0] - m[0], n[1] - m[1]); }
    return sheep(`${q}-sheep${j + 1}`, on(p[0], p[1]), V.NAMES[j], e[0] < p[0] - 1e-5 || (t < 0.01 && p[0] > 0) ? -1 : 1, way, clamp01(pace * 60)).map((b) => (alpha < 1 ? { ...b, alpha } : b)); });
}
const grow = (l, t, d = 0.9) => ease(clamp01((l - t) / d));

// ---- three sheep in a field ---------------------------------------------------------------------------------------------------------------------------
const fieldSet = set('fa', (l) => { const q = 'fa'; const run = V.RUN.on();
  return [...field(q, { pens: grow(l, T5[3] + 0.5), a: grow(l, T5[1] - 0.1), b: grow(l, T5[3] - 0.1) }), ...flock(q, run, 0, true).map((b) => b),
    ...slate(q, l, [['sheep 13: bowls 1 and 3, seen from 2', 0, 'gold'], ['1st line:  their water is level', T5[1], 'chalk'], ['uphill:    2 gives more to bowl 3', T5[2], 'chalk'], ['2nd line:  gift in step with the water', T5[3], 'chalk'], ['premise:   z13 = z31, and all pairs so', T5[4], 'rose']])]; },
  (l) => [note(l < T5[1] ? 'a likeness of ours: a place in the field is a pair of numbers, to scale' : l < T5[2] ? 'left of the first line the first of the two bowls holds more, right of it the second' : l < T5[4] ? 'a sheep\'s number names the two bowls it compares' : 'premises of the theorem announced in 1968 and proved in 1969; for three bowls only', l)]);

// ---- one-way gates ------------------------------------------------------------------------------------------------------------------------------------
const swing = (l, t) => { const u = clamp01((l - t) / 2.2); return u < 1 ? sin(PI * u) ** 0.8 : 0; };
const gatesSet = set('fg', (l) => { const q = 'fg'; const t = [T5[1], T5[2], T5[3], T5[3]]; const open = {}; const glow = {}; LINES.forEach((L, i) => { open[L.id] = l > T5[3] ? swing(l, T5[3]) : l > t[i] ? swing(l, t[i]) : 0; glow[L.id] = l > t[i] - 0.1; });
  return [...field(q, { open, glow }), ...flock(q, V.RUN.on(), 0, true),
    ...slate(q, l, [['X, Y: half minus share, half minus gift', 0, 'ice'], ['X = 0, Y > 0:   X\' = b Y > 0', T5[0] + 1, 'chalk'], ['Y = X > 0:      Y\' = 0  and  X\' < 0', T5[2], 'chalk'], ['below: the same with all signs turned', T5[3], 'chalk'], ['gates out of a pen: 0', T5[4], 'gold']])]; },
  (l) => [note(l < T5[1] ? 'b, c: numbers above nought; the paper calls them positive functions' : l < T5[3] ? 'sprung sheep gates are made to open one way only' : l < T5[4] ? 'the middle itself is never reached in finite time' : 'the lemma holds whatever sigma is; it only needs links equal both ways', l)]);

// ---- the walk -----------------------------------------------------------------------------------------------------------------------------------------
/** Film seconds to the time of the run; the second run starts at T6[5]. */
export function walkTime(l) { if (l >= T6[5] - 0.25) return { run: 'off', t: 7 * ease(clamp01((l - T6[5] - 0.1) / 1.0)) ** 1.6 }; const K = [[1.2, 0], [T6[1] - 0.2, 0.35], [T6[1] + 0.95, 1.25], [T6[2] + 1.2, 3], [T6[3] + 2, 5], [T6[4] + 0.7, 14], [T6[5], 30]]; const i = K.findIndex(([s]) => s > l); if (i === 0) return { run: 'on', t: 0 }; const [[a, u], [b, v]] = [K[i - 1], K[i]]; return { run: 'on', t: lerp(u, v, (l - a) / (b - a)) }; }
/** A gate stands open while a sheep is within half a length of it. */
export function openAt(run, t, queue) { const open = {}; for (const L of LINES) { const mid = [0.475 * L.len * L.d[0], 0.475 * L.len * L.d[1]]; open[L.id] = Math.max(...range(3).map((j) => { const p = standing(run, j, t, queue); return clamp01(1.5 - hypot(p[0] - mid[0], p[1] - mid[1]) / 0.32); })); } return open; }
const walkSet = set('fw', (l) => { const q = 'fw'; const { run: k, t } = walkTime(l); const run = V.RUN[k](); const queue = k === 'on';
  return [...field(q, { open: openAt(run, t, queue) }), ...flock(q, run, t, queue), ...slate(q, l, [['first run:  sigma = 1', 0, 'ice'], ['in the upper pen:  Y\' = G (X - Y) < 0', T6[2], 'chalk'], ['falling, never below 0: a limit exists', T6[3], 'chalk'], ['sigma above 0:  X = Y = 0, a third each', T6[4], 'gold'], ['sigma = -0.6:   Y stops on its way', T6[5], 'rose']])]; },
  (l) => [note(l < T6[1] ? 'our run of the law; a sheep stands where the two numbers are' : l < T6[3] ? 'below, all signs are turned: there the difference only rises' : l < T6[4] ? 'the paper proves that the shares of water settle too' : l < T6[5] ? 'a sheep has a size, so they queue; at sigma = 0 only a limit is sure' : 'with links unequal, some of our runs turned twice; the limits stayed', l)]);

// ---- pegs on a lane -----------------------------------------------------------------------------------------------------------------------------------
export const LN = Object.freeze({ half: 2.5, z: 0.1, pegs: [-0.52, -0.42, -0.32] }); export const place = (s) => lerp(-LN.half, LN.half, s); const PEG = ['#ffcf5a', '#ff9d8a', '#a9d8ff'];
function lane(q, { share, links }, { walk, moving, dir, taught = null, cord = 1 }) {
  const [lo, hi] = [Math.min(...links), Math.max(...links)]; const tops = [1.62, 1.28, 0.94];
  return [...room(q, { wall: '#7d7568', joint: '#57503f', bed: '#4a4432' }), slab(`${q}-lane-turf`, 'earth', '#6f9150', [0, TOP + 0.02, 0.05], [5.7, 0.04, 1.4], { g: 160 }), slab(`${q}-lane-path`, 'earth', '#8aa85a', [0, TOP + 0.13, LN.z], [5.5, 0.2, 0.3], { g: 80 }), slab(`${q}-lane-staff`, 'wood', '#3a2716', [0, TOP + 0.15, 0.62], [5.3, 0.24, 0.05], { g: 60 }), rails(`${q}-lane-tenths`, range(11).map((i) => [[place(i / 10), TOP + 0.04, 0.7], [place(i / 10), TOP + (i % 5 ? 0.13 : 0.26), 0.7]]), 0.012, 'chalk', PALE),
    ...['0', '1/2', '1'].map((t, i) => text(`${q}-lane-num${i}`, t, [place([0.035, 0.445, 0.965][i]), TOP + 0.15, 0.73], 0.215, PALE)),
    ...links.flatMap((v, j) => { const x = place(v); const z = LN.pegs[j]; return [bar(`${q}-peg${j + 1}-staff`, [x, TOP + 0.03, z], [x, TOP + tops[j], z], 0.026, 'wood', OAK), slab(`${q}-peg${j + 1}-board`, 'wood', '#22180f', [x, TOP + tops[j], z + 0.05], [0.3, 0.27, 0.04], { channel: 2 }), text(`${q}-peg${j + 1}-num`, String(j + 1), [x, TOP + tops[j], z + 0.14], 0.25, PEG[j])]; }),
    ...(cord > 0 && hi - lo > 0.004 ? [rails(`${q}-band-cord`, [[[place(lo), TOP + 0.36, -0.25], [place(hi), TOP + 0.36, -0.25]]], 0.035, 'thread', '#ffd23f', { channel: 3 })] : []),
    ...(taught === null ? [] : [slab(`${q}-goal-post`, 'wood', '#8f2f24', [place(taught), TOP + 1.0, -0.7], [0.1, 1.9, 0.05], { g: 40 }), slab(`${q}-goal-board`, 'wood', '#3a2413', [place(taught), TOP + 1.94, -0.64], [0.62, 0.27, 0.04]), text(`${q}-goal-num`, V.N.post, [place(taught), TOP + 1.94, -0.56], 0.23, PALE)]),
    ...sheep(`${q}-sheep`, [place(share), TOP + 0.24, LN.z], 'S', dir, walk, moving)];
}
export const ownTime = (l) => (l < T5[1] ? 0 : l < T5[2] ? 0.9 * clamp01((l - T5[1] - 0.2) / 2.6) : l < T5[3] - 0.2 ? lerp(0.9, 4, clamp01((l - T5[2] - 0.2) / 2.9)) : lerp(4, 24, clamp01((l - T5[3] + 0.2) / 1.1)));
export const lightTime = (l) => (l < T5[1] ? 0 : lerp(0, 24, clamp01((l - T5[1]) / 1.1) ** 1.6));
const moved = (at, t) => { const [a, b] = [at(t).share, at(t + 0.05).share]; return { walk: 5 * at(t).share, moving: clamp01(Math.abs(b - a) * 200), dir: b < a - 1e-6 ? -1 : 1 }; };
const ringSet = set('fr', (l) => { const q = 'fr'; const at = V.LANE.own(); const t = ownTime(l); const s = at(t);
  return [...lane(q, s, { ...moved(at, t), cord: l > T5[2] }), ...slate(q, l, [['pegs: what bowls 1, 2, 3 give to bowl 1', 0, 'ice'], ['S, bowl 1\'s share, goes to their average', T5[1], 'chalk'], ['once inside, never out: the cord shrinks', T5[2], 'chalk'], [`they meet at ${V.N.meet()}`, T5[3], 'gold'], ['any number of bowls, any one delay', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[1] ? 'one bowl shown of three; the pegs are carried by the law, not by a shepherd' : l < T5[3] ? 'our run, without a delay: leak 1, gain 1, fading 0.6' : l < T5[4] ? 'the average is weighted: a fuller bowl pulls more' : 'below nought the pegs may stop apart; with two bowls any end from 0 to 1 occurs', l)]);
const pictureSet = set('fp', (l) => { const q = 'fp'; const at = V.LANE.light(); const t = lightTime(l); const s = at(t);
  return [...lane(q, s, { ...moved(at, t), taught: V.TAUGHT, cord: l > T5[1] }), ...slate(q, l, [[`light on bowl 1: ${V.N.post} of the whole`, 0, 'gold'], ['share and gifts all go to the picture', T5[1], 'chalk'], ['leak > gain, and light that never thins', T5[2], 'chalk'], ['a share of 0 taught: one step fails', T5[3], 'rose'], ['our repair: x never sinks below c e^(-ut)', T5[4], 'ice']])]; },
  (l) => [note(l < T5[1] ? 'the same start as before, now with a teacher' : l < T5[3] ? 'proved in 1968: for every start, if this holds; our run has no delay' : l < T5[4] ? 'our count for one machine: the step fails from a delay of about 1.26 on' : 'the repair and its check are ours; five machines met the theorem', l)]);

export const SETS = Object.freeze({ field: fieldSet, gates: gatesSet, walk: walkSet, ring: ringSet, picture: pictureSet });
