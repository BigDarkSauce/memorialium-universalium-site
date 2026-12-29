/**
 * Dive w03d2: two glass tanks on oak stands before a stone wall. From each, water runs out at the foot: half falls into a drain, half goes through glass
 * runs on a rack and is pumped back over the rim. The glass runs are as long as the delay (six runs against one); brass joints and pump take no time. The
 * stream in a run is as thick as the flow that left the tank so long ago. Level, stream and column are to scale and computed.
 * Then nine jars (three senders, three receivers each) with a red ring where the straight-line system ends, and three tanks that feed only each other.
 */
import { set, room, note, slab, bar, lathe, ring, rails, text, slate, clamp01, ease, range, TOP, lerp, T5, T6, PALE, OAK } from './w03-dkit.js';
import * as V from './w03-d2-values.js';

const { max } = Math;
export const G = Object.freeze({ cx: { short: -1.42, long: 1.42 }, base: 0.52, r: 0.34, h: 1.0, run: 0.9, row: 0.2, step: 0.19, col: 1.1, jar: 2, tall: 1.6, big: 0.42 });
const WALL = { wall: '#6f7478', joint: '#4d5256', bed: '#3f4346' };
/** A glass vessel with water to a level (0..1 of its height), ten marks and a lit water top. */
export function vessel(id, [x, y, z], r, h, level, marks = 10) {
  const w = max(0.012, level * (h - 0.04)); const f = r + 0.012;
  return [lathe(`${id}-glass`, [x, y, z], [[0, 0], [r, 0], [r, h], [r - 0.025, h], [r - 0.025, 0.035], [0, 0.035]], 'glass', '#dfeef5', { g: 50 }), lathe(`${id}-water`, [x, y + 0.04, z], [[0, 0], [r - 0.05, 0], [r - 0.05, w], [0, w]], 'wax', '#2f86d6', { g: 80 }), lathe(`${id}-top`, [x, y + 0.04 + w, z], [[0, 0], [r - 0.05, 0], [r - 0.05, 0.012], [0, 0.012]], 'wax', '#8cc8ff', { g: 24 }),
    ...(marks ? [rails(`${id}-marks`, range(marks + 1).map((i) => { const u = y + 0.04 + (i / marks) * (h - 0.04); const w2 = i % 5 ? 0.05 : 0.1; return [[x - w2, u, z + f], [x + w2, u, z + f]]; }), 0.008, 'iron', '#20303a', { g: 14 })] : [])];
}
const stand = (id, x, z, w, h) => [slab(`${id}-stand`, 'wood', OAK, [x, TOP + h / 2, z], [w, h - 0.02, w], { g: 50 })];
const card = (id, t, [x, y, z], w = 0.62) => [slab(`${id}-card`, 'wood', '#22180f', [x, y, z], [w, 0.27, 0.03], { channel: 2, g: 14 }), text(`${id}-num`, t, [x, y, z + 0.09], 0.23, PALE)];
/** The level as a number, on a board on a post. */
const sign = (id, x, t) => [bar(`${id}-post`, [x, TOP, 0.06], [x, TOP + 0.95, 0.06], 0.03, 'wood', OAK), ...card(id, t, [x, TOP + 1.0, 0.1], 0.58)];
/** One tank with its drain, its rack of glass runs and its pump. flow(s): what left the tank s time units ago (0..1); level: now. */
function works(q, k, { level, flow, tint = null }) {
  const id = `${q}-${k}`; const cx = G.cx[k]; const tx = cx - 0.92; const z = -0.05; const lag = V.LAG[k]; const rows = Math.round(lag / V.LAG.short); const x0 = cx - 0.38; const x1 = x0 + G.run; const y = (i) => TOP + G.row + i * G.step; const side = (i) => (i % 2 ? [x1, x0] : [x0, x1]); const foot = TOP + 0.42; const rim = TOP + G.base + G.h; const S = 4; const BR = '#c79a4b';
  const last = side(rows - 1)[1]; const riser = rows % 2 ? x1 + 0.09 : x0 - 0.09; const over = rim + 0.2; const st = (p) => 0.008 + 0.04 * p;
  return [...stand(`${id}`, tx, z, 0.78, G.base), ...vessel(`${id}`, [tx, TOP + G.base, z], G.r, G.h, level),
    // the tap at the foot, the half that leaks away, the drain
    bar(`${id}-tap`, [tx, foot + 0.06, z + 0.3], [tx, foot + 0.06, z + 0.62], 0.045, 'brass', BR), rails(`${id}-leak`, [[[tx, foot + 0.05, z + 0.6], [tx, TOP + 0.05, z + 0.62]]], st(level) * 1.2, 'leaf', '#8fd0ff', { channel: 3 }), slab(`${id}-drain`, 'iron', '#2c3136', [tx, TOP + 0.03, z + 0.62], [0.4, 0.05, 0.22]), rails(`${id}-grate`, range(5).map((i) => [[tx - 0.14 + i * 0.07, TOP + 0.075, z + 0.53], [tx - 0.14 + i * 0.07, TOP + 0.075, z + 0.71]]), 0.012, 'iron', '#8d979f'),
    rails(`${id}-lead`, [[[tx + 0.03, foot + 0.06, z + 0.5], [x0 - 0.2, foot + 0.06, z + 0.5]], [[x0 - 0.2, foot + 0.06, z + 0.5], [x0 - 0.2, y(0), z + 0.5]], [[x0 - 0.2, y(0), z + 0.5], [x0, y(0), z + 0.3]]], 0.032, 'brass', BR),
    ...[x0 + 0.1, x1 - 0.1].map((x, i) => bar(`${id}-post${i}`, [x, TOP, z + 0.2], [x, TOP + 1.3, z + 0.2], 0.035, 'wood', '#6d4a2c')), slab(`${id}-sill`, 'wood', '#6d4a2c', [cx + 0.07, TOP + 0.03, z + 0.2], [1.05, 0.05, 0.24]),
    ...range(rows).map((i) => bar(`${id}-run${i}`, [x0, y(i), z + 0.3], [x1, y(i), z + 0.3], 0.066, 'glass', '#dfeef5', { g: 26 })),
    ...range(rows).flatMap((i) => range(S).map((j) => { const [a, b] = side(i); const s = ((i + (j + 0.5) / S) / rows) * lag; return rails(`${id}-in${i}x${j}`, [[[lerp(a, b, j / S), y(i), z + 0.3], [lerp(a, b, (j + 1) / S), y(i), z + 0.3]]], st(flow(s)), 'leaf', tint ?? '#2f86d6', { channel: 3, g: 8 }); })),
    ...(rows > 1 ? [rails(`${id}-bends`, range(rows - 1).map((i) => { const x = side(i)[1]; return [[x, y(i), z + 0.3], [x, y(i + 1), z + 0.3]]; }), 0.045, 'brass', BR)] : []),
    rails(`${id}-riser`, [[[last, y(rows - 1), z + 0.3], [riser, y(rows - 1), z + 0.3]], [[riser, y(rows - 1), z + 0.3], [riser, over, z + 0.3]], [[riser, over, z + 0.3], [tx + 0.12, over, z + 0.1]], [[tx + 0.12, over, z + 0.1], [tx + 0.12, rim + 0.02, z + 0.1]]], 0.034, 'brass', BR), lathe(`${id}-pump`, [riser, TOP + 1.34, z + 0.3], [[0, 0], [0.075, 0], [0.085, 0.03], [0.085, 0.13], [0.06, 0.17], [0, 0.17]], 'iron', '#59636b', { g: 20 })];
}
const flowOf = (r, t) => (s) => (t - s <= 0 ? 1 : r.at(t - s));
export const leakTime = (l) => V.STOP * clamp01((l - T5[1] - 0.5) / 4.0);
const leakSet = set('pl', (l) => { const q = 'pl'; const t = leakTime(l); const [a, b] = [V.TANK.short(), V.TANK.long()];
  return [...room(q, WALL), ...works(q, 'short', { level: a.at(t), flow: flowOf(a, t) }), ...works(q, 'long', { level: b.at(t), flow: flowOf(b, t) }), ...sign(`${q}-boardshort`, G.cx.short + 1.02, V.two(a.at(t))), ...sign(`${q}-boardlong`, G.cx.long + 1.02, V.two(b.at(t))),
    ...slate(q, l, [['out: 2x, half of it into the pipe', 0, 'ice'], ['delay 0.5 on the left, 3 on the right', T5[1], 'chalk'], [`after 4 units: ${V.N.short()} and ${V.N.long()}`, T5[2], 'gold'], ['a delay slows the dying down', T5[3], 'chalk'], ['x\'(t) = -2 x(t) + x(t - delay)', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[1] ? 'a likeness of ours, exact in its numbers: level = activity' : l < T5[3] ? 'only the glass runs take time; joints and pump take none' : 'before the start both were kept full, tank and pipe', l)]);

/** A link as a column: what was taught before (grey) over what was laid down since (blue). */
function column(id, x, part) { const y = TOP + 0.12; const h = G.col; const b = max(0.012, part * h);
  return [slab(`${id}-foot`, 'stone', '#4a4640', [x, TOP + 0.05, 0.1], [0.42, 0.08, 0.36]), slab(`${id}-new`, 'wax', '#2f86d6', [x, y + b / 2, 0.1], [0.26, b, 0.2], { channel: 2, bevel: 0.002, g: 40 }), ...(part < 0.995 ? [slab(`${id}-old`, 'stone', '#c9c4b8', [x, y + b + (h - b) / 2, 0.1], [0.26, h - b, 0.2], { channel: 2, bevel: 0.002, g: 40 })] : []), slab(`${id}-card`, 'wood', '#22180f', [x, y + h + 0.16, 0.1], [0.58, 0.27, 0.05], { channel: 2, g: 14 }), text(`${id}-num`, V.two(part), [x, y + h + 0.16, 0.2], 0.23, '#9fd2ff')]; }
export const linkTime = (l, k) => V.FAR * clamp01((l - T6[k === 'short' ? 2 : 3] + 0.1) / 1.0) ** 1.5;
const signSet = set('ps', (l) => { const q = 'ps';
  return [...room(q, WALL), ...['short', 'long'].flatMap((k) => { const t = linkTime(l, k); const r = V.LINK[k](); return [...works(q, k, { level: r.tank.at(t), flow: flowOf(r.tank, t) }), ...column(`${q}-link${k}`, G.cx[k] + 1.02, r.at(t))]; }),
    ...slate(q, l, [['sigma = u + 2S     here u = 1', 0, 'ice'], ['S: how fast activity dies, below 0', T6[1], 'chalk'], [`delay 0.5:  sigma = ${V.N.sShort}`, T6[2], 'rose'], [`delay 3:    sigma = ${V.N.sLong}`, T6[3], 'gold'], [`sigma = 0 at a delay of ${V.N.turn}`, T6[4], 'chalk']])]; },
  (l) => [note(l < T6[2] ? 'one link of an even group; the column is its whole strength, as shares' : l < T6[4] ? 'our run over 16 units of time: leak 2, gain 1, fading 1' : 'the sign says whether the old is lost, not how fast', l)]);

export function jarsAt(l) { const w = ease(clamp01((l - T5[1]) / 1.0)); return range(3).map((j) => range(3).map((k) => lerp(V.BEFORE[j][k], V.Q[k], w))); }
const straightSet = set('pj', (l) => { const q = 'pj'; const w = jarsAt(l); const drop = ease(clamp01((l - T5[2]) / 0.9)); const H = 1.5;
  return [...room(q, WALL), ...range(3).flatMap((j) => { const cx = (j - 1) * 1.87; const id = `${q}-crate${j + 1}`;
    return [slab(`${id}-board`, 'wood', '#7a5532', [cx, TOP + 0.17, 0], [1.72, 0.32, 0.56], { g: 60 }), text(`${id}-name`, `from ${j + 1}`, [cx, TOP + 0.17, 0.36], 0.23, PALE),
      ...range(3).flatMap((k) => { const x = cx + (k - 1) * 0.55; const base = TOP + 0.36; return [...vessel(`${id}-jar${k + 1}`, [x, base, 0], 0.235, H, (w[j][k] * G.jar) / (H - 0.04), 0), ...(l > T5[2] ? [ring(`${id}-ring${k + 1}`, [x, lerp(base + H - 0.06, base + 0.04 + V.RINGS[j][k] * G.jar, drop), 0], 0.25, 0.022, 'brass', '#e2402c')] : [])]; })]; }),
    ...slate(q, l, [['jars in each crate: to 1, to 2, to 3', 0, 'ice'], ['the law:  0.50  0.30  0.20', T5[1], 'chalk'], [`rings from 1:  ${V.RINGS[0].map(V.two).join('  ')}`, T5[2], 'rose'], [`rings from 3:  ${V.RINGS[2].map(V.two).join('  ')}`, T5[2] + 0.6, 'rose'], ['change of xy:  x dy + y dx', T5[3], 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'shares of what each bowl gives, itself included; heights to scale' : l < T5[4] ? 'the sender\'s own mark stays in its row; that is lost in the true law' : 'four statements printed beside it fail in our checks', l)]);

export const swingTime = (l) => (l < T5[2] - 0.15 ? { run: 'calm', t: 30 * clamp01((l - T5[1]) / 1.3) } : { run: 'wild', t: WILD * clamp01((l - T5[2]) / 5.2) }); export const WILD = 64;
const swingSet = set('pw', (l) => { const q = 'pw'; const { run, t } = swingTime(l); const X = V.SWING[run]().at(t); const xs = [-1.85, 0, 1.85]; const H = 1.35; const pipe = (i, a, b, y, z) => bar(`${q}-pipe-${i}`, [a, y, z], [b, y, z], 0.06, 'brass', '#c79a4b', { g: 40 });
  return [...room(q, WALL), ...xs.flatMap((x, i) => { const id = `${q}-tank${i + 1}`; const lvl = (X[i] * G.tall) / (H - 0.04); return [...stand(id, x, 0, 0.9, 0.56), ...vessel(id, [x, TOP + 0.56, 0], G.big, H, lvl, 0), ring(`${id}-third`, [x, TOP + 0.6 + G.tall / 3, 0], G.big + 0.015, 0.018, 'brass', '#ffcf5a'), text(`${id}-name`, String(i + 1), [x, TOP + 0.3, 0.52], 0.25, PALE)]; }),
    pipe('ab', xs[0] + 0.45, xs[1] - 0.45, TOP + 0.4, 0), pipe('bc', xs[1] + 0.45, xs[2] - 0.45, TOP + 0.4, 0), rails(`${q}-pipe-ac`, [[[xs[0], TOP + 0.16, -0.52], [xs[0], TOP + 0.16, -0.56]], [[xs[0], TOP + 0.16, -0.56], [xs[2], TOP + 0.16, -0.56]], [[xs[2], TOP + 0.16, -0.56], [xs[2], TOP + 0.16, -0.52]]], 0.05, 'brass', '#c79a4b'),
    ...slate(q, l, [['no pipe leads back to its own tank', 0, 'ice'], ['delay 3:  back to a third each', T5[1], 'chalk'], ['delay 6:  the swing grows', T5[2], 'rose'], ['leak 2, gain 1, fading 3', T5[3], 'chalk'], [`condition holds up to ${V.N.edge}`, T5[4], 'gold']])]; },
  (l) => [note(l < T5[2] ? 'levels are shares; the gold ring marks one third' : l < T5[4] ? 'our run of the full law; the three delays are equal' : 'a sufficient condition, proved for the straight-line system only', l)]);

export const SETS = Object.freeze({ leak: leakSet, sign: signSet, straight: straightSet, swing: swingSet });
