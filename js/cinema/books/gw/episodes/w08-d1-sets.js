/**
 * Dive w08d1: trees trained flat on frames, one behind another, as Purkinje cells stand in a leaf of the cerebellum. Thin pipes (parallel fibres) rise from
 * pebbles (granule cells) in a T and run at a right angle through every tree; a hose (mossy fibre) feeds the pebbles; a vine (climbing fibre) winds up trunk and
 * branches. Six pipes in three layers. Local places: u along the pipes, y up, v across them in the plane of a tree; the whole is turned so that a viewer sees both.
 */
import { set, note, slab, bar, lathe, rails, bent, slate, clamp01, range, TOP, T5, T6, room, from, say } from './w03-dkit.js';
import { plate, soft, go } from './w07-dives-kit.js';
import * as V from './w08-dives-values.js';

const { sin, cos, PI, max, min, hypot } = Math; const TURN = (32 * PI) / 180; const GARDEN = { wall: '#7a7468', joint: '#59544a', bed: '#3a3a2c' };
export const TINT = Object.freeze({ tree: '#8a5a33', body: '#c08a50', vine: '#5fae4e', pipe: '#8fc7ee', drop: '#e8f7ff', hose: '#b99be0', pebble: '#c9d2da', bloom: '#ff7fa6', shut: '#7a3b4d', sap: '#ffd24a', brake: '#e2574c' });
export const UK = Object.freeze([-1.05, 0, 1.05]); export const PIPES = Object.freeze([[0.98, -0.24], [0.98, 0.2], [1.38, -0.5], [1.38, 0.38], [1.75, -0.2], [1.75, 0.57]].map(Object.freeze));
/** The turned frame of a scene: (u, y, v) to the world. */
export const frame = (cx = 0, cz = 0.52) => (u, y, v = 0) => [cx + u * cos(TURN) + v * sin(TURN), TOP + y, cz - u * sin(TURN) + v * cos(TURN)];
export const LIMBS = [[[0.05, 0], [0.3, 0.02], [0.62, 0], [0.8, 0]], [[0.8, 0], [0.98, -0.24], [1.38, -0.5], [1.9, -0.64]], [[0.8, 0], [0.98, 0.2], [1.38, 0.38], [1.75, 0.57], [1.95, 0.64]], [[0.8, 0], [1.2, 0], [1.55, 0.1], [1.96, 0.18]], [[0.98, -0.24], [1.4, -0.22], [1.75, -0.2], [1.98, -0.24]]];
const FLAT = 'a branch bent and tied to its frame';
/** One tree: root and body, four limbs, a stake with three cross rails to which it is tied. lit 0..1: how strongly it answers. */
function tree(q, W, k, { lit = 0, dull = false } = {}) {
  const u = UK[k]; const P = (path) => path.map(([y, v]) => W(u, y, v)); const wood = dull ? '#5c5650' : TINT.tree;
  return [bent(`${q}-tree${k}-trunk`, [P(LIMBS[0])], 0.062, 'root', wood, FLAT, { g: 18 }), bent(`${q}-tree${k}-limbs`, LIMBS.slice(1).map(P), 0.034, 'root', wood, FLAT, { g: 40 }),
    lathe(`${q}-tree${k}-body`, W(u, 0.5, 0), [[0, 0], [0.09, 0.03], [0.125, 0.11], [0.1, 0.2], [0.04, 0.26], [0, 0.27]], 'wood', lit > 0.4 ? TINT.sap : dull ? '#6b6560' : TINT.body, { g: 20 }),
    rails(`${q}-tree${k}-frame`, [[W(u + 0.1, 0.01, 0), W(u + 0.1, 2.05, 0)], ...[[1.2, 0.5], [1.62, 0.68], [2.0, 0.74]].map(([y, r]) => [W(u + 0.1, y, -r), W(u + 0.1, y, r)])], 0.02, 'wood', '#7d6a4c', { g: 24 })];
}
/** Points on a line that winds round a limb. */
export const wound = (path, up) => { const L = path.slice(1).map((p, i) => hypot(p[0] - path[i][0], p[1] - path[i][1])); const all = L.reduce((a, b) => a + b, 0); const n = Math.ceil(all / 0.022); return range(n + 1).filter((j) => (j / n) * all <= up).map((j) => { let s = (j / n) * all; let i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i += 1; } const w = s / L[i]; const a = ((j / n) * all * 2 * PI) / 0.17; const [y, v] = [0, 1].map((d) => path[i][d] + (path[i + 1][d] - path[i][d]) * w); const [ty, tv] = [0, 1].map((d) => (path[i + 1][d] - path[i][d]) / L[i]); return [0.056 * sin(a), y - 0.056 * cos(a) * tv, v + 0.056 * cos(a) * ty]; }); };
const HEIGHT = 2.2;
/** The vine of tree k, grown to `grown` (0..1); run: phase of the sap in it, or null when it is still. */
function vine(q, W, k, grown = 1, run = null) {
  const u = UK[k]; const up = grown * HEIGHT; if (up < 0.08) return []; const paths = LIMBS.map((p, i) => wound(p, i ? up - 0.8 : up)).filter((p) => p.length > 3).map((p) => p.map(([du, y, v]) => W(u + du, y, v)));
  const sap = run === null ? [] : LIMBS.slice(0, 4).flatMap((p, i) => { const line = wound(p, 9); return range(i ? 4 : 3).map((j) => { const [du, y, v] = line[Math.floor((((j / (i ? 4 : 3) + run) % 1) + 1) % 1 * (line.length - 1))]; return W(u + du * 1.3, y, v); }); });
  return [bent(`${q}-tree${k}-vine`, paths, 0.017, 'leaf', TINT.vine, 'a vine winds round what holds it', { g: 60 }), ...(sap.length ? [{ id: `${q}-tree${k}-sap`, kind: 'spheres', material: 'gold', channel: 3, tint: TINT.sap, points: sap, radius: 0.034, g: 12, float: 'sap running in the vine' }] : [])];
}
/** Buds where the pipes meet the tree: open[i] from 0 (shut) to 1. */
const buds = (q, W, k, open) => PIPES.map(([y, v], i) => { const o = clamp01(open[i] ?? 0); const r = 0.034 + 0.082 * o; return lathe(`${q}-tree${k}-bud${i}`, W(UK[k], y + 0.012, v), o > 0.08 ? [[0, 0], [r * 0.5, r * 0.2], [r, r * 0.85], [r * 0.82, r * 0.95], [0, r * 0.35]] : [[0, 0], [r, r * 0.8], [r * 0.6, r * 2], [0, r * 2.5]], 'wax', o > 0.08 ? TINT.bloom : TINT.shut, { channel: 3, g: 10 }); });
/** The pipes with their pebbles. pipes: { i, at: where the riser stands, back, ahead: arms }; run: how far the drops have run (null: dry). */
function pipe(q, W, { i, at, back, ahead }, run, tint = TINT.pipe) {
  const [y, v] = PIPES[i]; const id = `${q}-pipe${i}`; const arms = [back, ahead]; const gap = 0.32;
  const drops = run === null ? [] : [...range(Math.ceil(y / gap)).map((j) => 0.12 + ((j * gap + run) % (y - 0.12))).map((h) => W(at, h, v + 0.035)), ...arms.flatMap((L, s) => range(Math.floor(L / gap)).map((j) => (j * gap + run) % L).map((d) => W(at + (s ? d : -d), y + 0.012, v + 0.035)))];
  return [rails(`${id}-line`, [[W(at, 0.1, v), W(at, y, v)], [W(at - back, y, v), W(at + ahead, y, v)]], 0.02, 'brass', tint, { g: 30 }), { id: `${id}-pebble`, kind: 'spheres', material: 'stone', channel: 1, tint: TINT.pebble, points: [W(at, 0.075, v)], radius: 0.082, g: 10 },
    ...(drops.length ? [{ id: `${id}-drops`, kind: 'spheres', material: 'ice', channel: 3, tint: TINT.drop, points: drops, radius: 0.032, g: 20, float: 'drops running along the pipe' }] : [])];
}
const SIX = PIPES.map((_, i) => { const at = i % 2 ? 0.65 : -0.65; return { i, at, back: 1.42 + at, ahead: 1.42 - at }; });
/** The hose along the ground with a branch to every pebble. */
const hose = (q, W, ats, run) => [rails(`${q}-hose-line`, [[W(-1.35, 0.03, -0.72), W(max(...ats), 0.03, -0.72)], ...ats.map((u) => [W(u, 0.03, -0.72), W(u, 0.03, 0.57)])], 0.026, 'brass', TINT.hose, { g: 30 }), ...(run === null ? [] : [{ id: `${q}-hose-drops`, kind: 'spheres', material: 'ice', channel: 3, tint: TINT.drop, points: range(6).map((j) => W(-1.35 + ((j * 0.33 + run) % (max(...ats) + 1.35)), 0.062, -0.72)), radius: 0.032, g: 8 }])];

/* 1. The real cells, drawn simply. */
const KEY = [['tree', 'Purkinje cell', 'output cell', '#e0a468'], ['pebble', 'granule cell', 'source cell', '#dfe6ec'], ['pipe', 'parallel fibre', 'two-way axon', '#a9d8ff'], ['hose', 'mossy fibre', 'first input', '#cdb4f0'], ['vine', 'climbing fibre', 'second input', '#92dc80']];
const KEYAT = [T5[0], T5[1], T5[2], T5[1], T5[3]]; const COL = [-2.78, -1.45, 0.95];
const TW = frame(0.02);
const treeSet = set('tc', (l) => { const q = 'tc'; const run = l > T5[1] + 1.2 ? (l - T5[1] - 1.2) * 0.5 : null; return [...room(q, GARDEN), ...range(3).flatMap((k) => [...tree(q, TW, k), ...vine(q, TW, k, Math.round(soft(l, T5[3] + 0.2, T5[3] + 1.0) * 14) / 14, l > T5[3] + 1.1 ? l * 0.35 : null)]), ...SIX.flatMap((p) => pipe(q, TW, p, run)), ...hose(q, TW, [-0.65, 0.65], run),
  ...KEY.flatMap(([a, b, c, ink], i) => [from(l, KEYAT[i] + 0.2, [say(`${q}-w-a${i}`, a, i, { ink }), say(`${q}-w-b${i}`, b, i, { x: COL[1], ink })]), from(l, T5[4] + 0.2, say(`${q}-w-c${i}`, c, i, { x: COL[2] }))].flat())]; },
(l) => [note(l < T5[1] ? 'the garden is ours; which fibre runs where is anatomy' : l < T5[2] ? 'in life a fibre touches one in every three to five cells it passes' : l < T5[3] ? 'we draw three cells and six fibres; a cell has up to 200,000' : l < T5[4] ? 'one vine to a tree is true of grown animals; he allows it a few' : 'he knew the anatomy as he drew: likeness, but no blind test', l)]);

/* 2. Two inputs, one contact. */
export const openAt = (l) => { const z = V.LESSON.both(); return z[Math.round(10 * go(l, T6[3] + 0.3, T6[3] + 2.0))] / z[10]; };
export const inputs = (l) => (l < T6[1] ? { water: l % 1.7 < 0.8, vine: l % 1.7 >= 0.85 } : l < T6[2] ? { water: true, vine: false } : l < T6[3] ? { water: false, vine: true } : { water: true, vine: true });
const BW = frame(0.02);
const budSet = set('bv', (l) => { const q = 'bv'; const on = inputs(l); const o = openAt(l); return [...room(q, GARDEN), ...range(3).flatMap((k) => [...tree(q, BW, k), ...vine(q, BW, k, 1, k === 1 && on.vine ? l * 0.4 : null), ...buds(q, BW, k, PIPES.map(() => (k === 1 ? o : 0)))]), ...SIX.flatMap((p) => pipe(q, BW, p, on.water ? l * 0.6 : null)), ...hose(q, BW, [-0.65, 0.65], on.water ? l * 0.6 : null),
  ...slate(q, l, [['strength of a contact, ten lessons', T6[0], 'grey'], [`water alone        ${V.r2(V.LESSON.water()[10])}`, T6[1] + 0.4, 'ice'], [`vine alone         ${V.r2(V.LESSON.vine()[10])}`, T6[2] + 0.4, 'gold'], [`both together      ${V.r2(V.LESSON.both()[10])}`, T6[3] + 2.0, 'rose']])]; },
(l) => [note(l < T6[1] ? 'supposed by him, not seen in a recording: this is the law of his net' : l < T6[3] ? 'our run of his law; the strengths and the ten lessons are ours' : l < T6[4] ? 'only the middle vine is running: its neighbours hear the water alone' : l < T6[5] ? 'water: the mossy input, to a whole row; vine: the climbing one' : 'he argues for the right angle, he does not derive it', l)]);

/* 3. Layers. */
const AT = 0.12; const HIS = [1.32, 0.88, 0.44]; const TRUE = [0, 1, 2].map((i) => (1.32 * (V.RAT.low + ((V.RAT.top - V.RAT.low) * i) / 2)) / V.RAT.top);
export const armsAt = (l) => { const s = Math.round(soft(l, T5[4] + 0.3, T5[4] + 1.0) * 14) / 14; return HIS.map((v, i) => v + (TRUE[i] - v) * s); };
const LW = frame(0.0);
const layerSet = set('lx', (l) => { const q = 'lx'; const arm = armsAt(l); const late = l > T5[4]; const low = l > T5[1] && l < T5[2]; const shown = l > T5[3] + 0.2 ? soft(l, T5[3] + 0.2, T5[3] + 1.0) : 0;
  return [...room(q, GARDEN), ...range(3).flatMap((k) => [...tree(q, LW, k, { lit: low && k === 1 && l % 1 > 0.35 ? 1 : 0 }), ...buds(q, LW, k, PIPES.map(([, ], i) => (Math.abs(UK[k] - AT) <= arm[i >> 1] + 1e-9 ? 0.9 * shown : 0)))]), ...PIPES.flatMap((_, i) => pipe(q, LW, { i, at: AT, back: arm[i >> 1], ahead: arm[i >> 1] }, !low || i < 2 ? l * 0.6 : null, ['#5fa8ff', '#8fd0c0', '#e6d9a0'][i >> 1])), ...hose(q, LW, [AT], l * 0.6),
    ...(late ? slate(q, l, [['rat, 1994: mean length', T5[4] + 0.2, 'grey'], [`highest third      ${V.RAT.top} mm`, T5[4] + 0.6, '#e6d9a0'], [`lowest third       ${V.RAT.low} mm`, T5[4] + 0.6, '#8ec1ff']]) : slate(q, l, [['his order of 1969', T5[0], 'grey'], ['high     short arms, slow', T5[0], '#e6d9a0'], ['middle   between', T5[0], '#8fd0c0'], ['low      long arms, fast', T5[0], '#8ec1ff']]))]; },
(l) => [note(l < T5[1] ? 'his reason: pipes treated alike must be fed and heard alike' : l < T5[2] ? 'what counts most stands lowest; the high ones only make a tree ready' : l < T5[3] ? 'he lists it as anatomy to be matched, and cites no page here' : l < T5[4] ? 'buds: the spines on the branches; there, he proposes, learning sits' : 'later work, one region of the rat; the middle layer is our guess', l)]);

/* 4. The race of page 127. Trees 1 and 2 stand at u = 0 and WAY; every source stands so far off that its signal needs the lag. */
const MW = frame(-0.28, 0.52); const D = V.WAY; const SRC = Object.freeze({ long: { i: 1, at: -D, ahead: V.LONG }, one: { i: 4, at: -D / 2, ahead: V.SHORT }, two: { i: 5, at: D / 2, ahead: V.SHORT } });
export const RACEKEYS = Object.freeze([[0, 0], [T6[1] + 0.5, 0], [T6[2] - 0.5, 0.3], [T6[3] + 0.2, 0.3], [T6[3] + 1.4, 0.6], [T6[3] + 2.0, 0.75], [T6[4] + 0.1, 0.75], [T6[4] + 0.15, 0.27], [T6[5] - 0.6, 0.75], [T6[5] + 0.1, 0.75], [T6[5] + 0.15, 0], [20.4, 0.75]]);
/** Where the drops are at the moment t of the race: way run from each source, or null before the start. */
export const racers = (t) => { const start = V.LAG + V.CELL; return { long: (t / V.LAG) * D, one: min(V.SHORT, (t / V.LAG) * (D / 2)), two: t < start ? null : ((t - start) / V.LAG) * (D / 2) }; };
const hot = (id, W, i, u) => ({ id, kind: 'spheres', material: 'ice', channel: 3, tint: '#ffffff', points: [W(u, PIPES[i][0] + 0.02, PIPES[i][1] + 0.03)], radius: 0.075, g: 8, float: 'the drop that races' });
const maskSet = set('mk', (l) => { const q = 'mk'; const t = V.clock(l, RACEKEYS); const r = racers(t); const e = 1e-6; const trees = [0, 1].map((k) => { const y = tree(q, (u, h, v) => MW(u - UK[k] + (k ? D : 0), h, v), k, { lit: k === 0 && t >= V.LAG - e && t < V.LAG + V.CELL ? 1 : 0 }); return y; });
  const bud = (k, i, o) => buds(q, (u, h, v) => MW(u - UK[k] + (k ? D : 0), h, v), k, range(6).map((j) => (j === i ? o : 0)))[i]; const hit = (at) => (t >= at - e ? 1 : 0); const seen = (at) => RACEKEYS.length && l >= at;
  const line = (s, tint) => { const p = SRC[s]; return pipe(q, MW, { ...p, back: 0.01 }, null, tint); };
  return [...room(q, GARDEN), ...trees.flat(), bud(0, 1, hit(0.3)), bud(1, 1, hit(0.6)), bud(0, 4, hit(0.3)), bud(1, 5, hit(0.75)), ...line('long', '#5fa8ff'), ...line('one', '#e6d9a0'), ...line('two', '#e6d9a0'), hot(`${q}-long-drop`, MW, 1, -D + min(V.LONG, r.long)), hot(`${q}-one-drop`, MW, 4, -D / 2 + r.one), ...(r.two === null ? [] : [hot(`${q}-two-drop`, MW, 5, D / 2 + min(V.SHORT, r.two))]),
    ...[0, 1].flatMap((k) => plate(`${q}-sign${k}`, String(k + 1), MW(k ? D : 0, 0.17, 0.28), 0.34, 0.32)),
    ...slate(q, l, [[`time  ${V.r2(t)}        tree 1   tree 2`, 0, 'grey'], [`long pipe          ${seen(T6[2] - 0.5) ? V.r2(V.RACE.long[0]) : '    '}     ${seen(T6[3] + 1.4) ? V.r2(V.RACE.long[1]) : ''}`, 0, '#8ec1ff'], [`short pipes        ${seen(T6[2] - 0.5) ? V.r2(V.RACE.links[0]) : '    '}     ${seen(T6[3] + 2.0) ? V.r2(V.RACE.links[1]) : ''}`, 0, '#e6d9a0']])]; },
(l) => [note(l < T6[1] ? 'one arm of each pipe is drawn; a longer pipe is a faster one' : l < T6[2] ? 'by his own rule a pipe learns only if its drop comes at the right time' : l < T6[3] ? 'the gap in the argument is ours to report; he computes nothing here' : l < T6[5] ? 'our race: lag 0.30, a tree answers in 0.15' : 'it may be enough by itself; nobody has computed it here', l)]);

/* 5. What is missing. */
const XW = frame(0.1); const CLASP = 'thin arms that clasp the trunk';
/** A basket cell beside the middle tree, its arms round the body. */
const basket = (q, on) => { const ring = (y, r) => range(17).map((j) => { const a = (j / 16) * 2 * PI; return XW(r * cos(a), y, r * sin(a)); }); return [{ id: `${q}-basket-cell`, kind: 'spheres', material: 'stone', channel: 2, tint: on ? TINT.brake : '#8d6d6a', points: [XW(0.02, 0.78, 0.52)], radius: 0.085, g: 10, float: 'a cell between the pipes' }, bent(`${q}-basket-arms`, [[XW(0.02, 0.78, 0.5), XW(0.02, 0.74, 0.3), XW(0, 0.7, 0.16)], ring(0.56, 0.15), ring(0.64, 0.155), ring(0.72, 0.12), ...range(5).map((j) => { const a = (j / 5) * 2 * PI + 0.3; return [0.5, 0.6, 0.74].map((y, i) => XW([0.12, 0.158, 0.11][i] * cos(a), y, [0.12, 0.158, 0.11][i] * sin(a))); })], 0.014, 'thread', on ? TINT.brake : '#8d6d6a', CLASP, { g: 30 })]; };
/** A Golgi cell over the pebbles, an arm to each. */
const golgi = (q, on) => [{ id: `${q}-golgi-cell`, kind: 'spheres', material: 'stone', channel: 2, tint: on ? '#ff8a5c' : '#8d7a6a', points: [XW(-0.3, 0.42, 0.68)], radius: 0.09, g: 10, float: 'a cell between the pebbles' }, bent(`${q}-golgi-arms`, SIX.map((p) => [XW(-0.3, 0.42, 0.72), XW((p.at - 0.3) / 2, 0.36, (PIPES[p.i][1] + 0.72) / 2), XW(p.at, 0.17, PIPES[p.i][1])]), 0.014, 'thread', on ? '#ff8a5c' : '#8d7a6a', 'thin arms to every pebble', { g: 30 })];
/** The next cell, a lamp in front of the middle tree, joined by the tree's own root. light 0..1 */
const lamp = (q, light) => { const p = XW(0, 0, 0.72); return [bent(`${q}-lamp-root`, [[XW(0, 0.05, 0.02), XW(0, 0.03, 0.4), XW(0, 0.03, 0.6)]], 0.026, 'root', TINT.tree, 'a root along the ground', { g: 14 }), lathe(`${q}-lamp-foot`, p, [[0, 0], [0.15, 0], [0.15, 0.05], [0.05, 0.07], [0, 0.07]], 'iron', '#3b3f45'), lathe(`${q}-lamp-globe`, [p[0], p[1] + 0.06, p[2]], [[0, 0], [0.09, 0.02], [0.15, 0.14], [0.11, 0.27], [0, 0.31]], 'wax', light > 0.75 ? '#fff0b0' : light > 0.3 ? '#c78f3a' : '#33291c', { channel: 3 })]; };
/** The second region: a box of earth with threads in all directions; hushed: the part of it that is quiet. */
const second = (q, l, hushed, o) => { const B = [-1.93, 1.24]; const W2 = 1.1; const H = 0.56; const spots = range(12).map((j) => [B[0] - 0.42 + (j % 4) * 0.28, TOP + 0.27, B[1] - 0.18 + Math.floor(j / 4) * 0.18]); const lit = spots.filter((_, j) => (hushed ? j === 5 : ((j * 7 + Math.floor(l * 5)) % 3) !== 0)); const dark = spots.filter((p) => !lit.includes(p));
  return [slab(`${q}-region-box`, 'wood', '#5b4028', [B[0], TOP + 0.1, B[1]], [W2, 0.2, H], { g: 30, alpha: o }), rails(`${q}-region-threads`, [...spots.flatMap((p, j) => [[p, spots[(j + 5) % 12]], [p, spots[(j + 3) % 12]]])], 0.008, 'thread', '#bda9d6', { g: 30, alpha: o }), ...[[lit, 'lit', TINT.sap], [dark, 'dark', '#4a4038']].flatMap(([pts, n, tint]) => (pts.length ? [{ id: `${q}-region-${n}`, kind: 'spheres', material: 'gold', channel: 3, tint, points: pts, radius: 0.05, g: 10, alpha: o }] : [])),
    bent(`${q}-region-root`, [[XW(-1.05, 0.05, 0), XW(-1.15, 0.04, 0.35), [B[0] + 0.25, TOP + 0.05, B[1] - H / 2 - 0.02]]], 0.024, 'root', hushed ? TINT.brake : TINT.tree, 'a root along the ground', { g: 14, alpha: o })]; };
export const lampAt = (l) => (l < T6[2] + 0.5 ? 0.5 : l < T6[2] + 1.6 ? 1 : l < T6[3] ? 0 : 0.5);
export const clampAt = (l) => l > 1.6 && l < T6[1]; export const stopAt = (l) => l > T6[1] + 0.9 && l < T6[2];
export const usedAt = (l) => (l < T6[3] ? 0.35 : l < T6[3] + 1.5 ? 0.35 + 0.65 * soft(l, T6[3] + 0.2, T6[3] + 0.8) : 1 - 0.9 * soft(l, T6[3] + 1.5, T6[3] + 2.0));
const missSet = set('ms', (l) => { const q = 'ms'; const held = clampAt(l); const stop = stopAt(l); const slant = l > T6[4]; const step = slant ? Math.min(3, Math.floor((l - T6[4] - 0.3) / 0.5) + 1) : 0; const used = Math.round(usedAt(l) * 20) / 20; const both = l > T6[3] && l < T6[4]; const wet = stop ? null : l * 0.6;
  const open = (k) => PIPES.map((_, i) => (slant ? (i >> 1 === k && i % 2 === 1 && k < step ? 1 : 0) : k === 1 ? used : 0)); const cross = range(3).map((k) => XW(UK[k], PIPES[2 * k + 1][0] + 0.07, PIPES[2 * k + 1][1] + 0.13)); const run = l > T6[2] && l < T6[3];
  return [...room(q, GARDEN), ...range(3).flatMap((k) => [...tree(q, XW, k, { dull: held && k === 1, lit: k === 1 && !held && !stop && l < T6[4] ? 1 : 0 }), ...vine(q, XW, k, 1, k === 1 && !held && !stop && (l < T6[1] || both || run) ? l * 0.4 : null), ...buds(q, XW, k, open(k))]), ...SIX.flatMap((p) => pipe(q, XW, p, wet)), ...hose(q, XW, [-0.65, 0.65], l * 0.6), ...basket(q, held), ...golgi(q, stop), ...lamp(q, lampAt(l)),
    ...(step === 3 ? [bar(`${q}-slant-line`, cross[0], cross[2], 0.018, 'wax', TINT.brake, { channel: 3, float: 'our line through the three meetings' })] : []), ...(l > T6[5] ? second(q, l, l > T6[5] + 1.5, soft(l, T6[5], T6[5] + 0.5)) : []),
    ...slate(q, l, [['            his net     in life', T6[0], 'grey'], ['brakes      later       basket, Golgi', T6[0], 'rose'], ['output      excites     inhibits', T6[2] + 0.4, 'gold'], ['used bud    stronger    weaker (1982)', T6[3] + 0.4, 'chalk'], ['learning    first here, then elsewhere', T6[5] + 0.3, 'ice']])]; },
(l) => [note(l < T6[1] ? 'the cells were known; he left them to a paper on inhibition' : l < T6[2] ? 'their arms end on the lumps where the hose meets the pebbles' : l < T6[3] ? 'the lamp stands for the next cell; anatomy of his time says: inhibits' : l < T6[4] ? 'Ito and Kano 1982: a depression of at least an hour; still debated' : l < T6[5] ? 'pipes stand for fingers, trees for keys; three notes of a scale' : 'announced for a second part, not worked out in this paper', l)]);
export const SETS = Object.freeze({ tree: treeSet, buds: budSet, layers: layerSet, mask: maskSet, missing: missSet });
