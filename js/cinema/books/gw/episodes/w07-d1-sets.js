/**
 * Dive w07d1: a wall fountain. An open channel on brackets, three sets of three spouts, three long troughs in steps, one below the other. Walls can part the
 * troughs; a glass jar with a bent pipe can stand before each set; each row can have a channel of its own. Last, two standing pipes with cups on both sides.
 * All water follows the closed forms of js/core/gw/plumbing.js; each set's water has its own dye, so that a viewer can follow it.
 */
import { set, note, slab, bar, lathe, rails, bent, text, clamp01, range, TOP, T4, T5, PALE } from './w03-dkit.js';
import { bare, plate, fall, pool, soft, go, DYE, PLAIN, DARKWOOD } from './w07-dives-kit.js';
import * as V from './w07-dives-values.js';

const { max, min, sqrt } = Math; const WALLS = { wall: '#77736a', joint: '#55524b', bed: '#34383a' }; const STONE = '#a8a294'; const GLASS = '#d5e4ea'; const BRASS = '#caa74e';
export const X = Object.freeze([-1.72, 0.08, 1.88]); const SPAN = Object.freeze([-2.62, 2.78]); const MID = (SPAN[0] + SPAN[1]) / 2; const WIDE = SPAN[1] - SPAN[0]; const GATE = X[0] - V.DUE * 1.8;
export const TIER = Object.freeze([{ y: 1.72, z: -0.42 }, { y: 0.96, z: 0.0 }, { y: 0.2, z: 0.42 }]); const DEEP = 0.34; const HIGH = 0.5; export const SCALE = 1.62; const OFF = [-0.42, 0, 0.42]; const CELL = WIDE / 3;
export const colOf = (k) => SPAN[0] + CELL * (k + 0.5);
/** The steps of masonry and the three troughs on them; walls 0..1: how far the partitions have come down. */
function troughs(q, walls) {
  return TIER.flatMap(({ y, z }, i) => [slab(`${q}-fount-step${i}`, 'stone', '#8b867a', [MID, TOP + y / 2 - 0.03, z], [WIDE + 0.06, y - 0.06, DEEP + 0.06], { g: 60 }), slab(`${q}-fount-bed${i}`, 'stone', STONE, [MID, TOP + y + 0.0, z], [WIDE, 0.05, DEEP], { g: 30 }), slab(`${q}-fount-back${i}`, 'stone', '#5d5a52', [MID, TOP + y + HIGH / 2, z - DEEP / 2 - 0.02], [WIDE, HIGH, 0.03], { g: 40 }),
    ...[0, 1].map((s) => slab(`${q}-fount-end${i}${s}`, 'stone', STONE, [SPAN[s], TOP + y + HIGH / 2, z], [0.06, HIGH, DEEP], { g: 12 })), slab(`${q}-fount-pane${i}`, 'glass', GLASS, [MID, TOP + y + HIGH / 2, z + DEEP / 2 + 0.05], [WIDE, HIGH - 0.06, 0.01], { g: 16, alpha: 0.22 }), rails(`${q}-fount-rim${i}`, [[[SPAN[0], TOP + y + HIGH, z + DEEP / 2 + 0.05], [SPAN[1], TOP + y + HIGH, z + DEEP / 2 + 0.05]]], 0.018, 'brass', BRASS),
    ...(walls > 0 ? [1, 2].map((s) => slab(`${q}-fount-wall${i}${s}`, 'stone', '#efe9d8', [SPAN[0] + CELL * s, TOP + y + HIGH / 2 + 0.03 + (1 - walls) * 0.28, z + 0.05], [0.07, HIGH + 0.04, DEEP], { g: 14, alpha: clamp01(walls * 3), float: 'a wall being let down' })) : [])]);
}
/** The water of all sets in the troughs: in layers, one dye for each set; behind walls each set has its own column. */
export const LEVELS = (pours, t) => V.parts(pours, V.STILLS, t);
function water(q, levels, apart) {
  return TIER.flatMap(({ y, z }, i) => { let up = 0; return levels[i].flatMap((v, k) => { const h = v * SCALE; const out = apart ? pool(`${q}-fount-water${i}${k}`, colOf(k), TOP + y + 0.06, z + 0.02, CELL - 0.18, h, DEEP - 0.06, DYE[k]) : pool(`${q}-fount-water${i}${k}`, MID, TOP + y + 0.06 + up, z + 0.02, WIDE - 0.16, h, DEEP - 0.06, DYE[k]); if (!apart) up += h; return out; }); });
}
const bore = (y) => 0.012 + 0.05 * y; const BOX = 2.56;
/** A box with three spouts, each as wide as its part and long enough for its trough. */
function rose(q, k, on, tops, l) {
  return [slab(`${q}-fount-box${k}`, 'wood', DARKWOOD, [X[k], TOP + BOX, -0.5], [1.12, 0.22, 0.3], { g: 24 }), text(`${q}-fount-num${k}`, String(k + 1), [X[k] - 0.2, TOP + BOX, -0.25], 0.23, DYE[k]),
    ...OFF.flatMap((dx, i) => { const x = X[k] + dx; const z = TIER[i].z; const y = TOP + BOX - 0.17; return [rails(`${q}-fount-spout${k}${i}`, [[[x, TOP + BOX - 0.1, -0.4], [x, y, z + 0.02], [x, y - 0.06, z + 0.02]]], bore(V.STILLS[k][i]) + 0.018, 'brass', BRASS), ...(on > 0 ? fall(`${q}-fount-fall${k}${i}`, [x, y - 0.13, z + 0.02], [x, tops[i][k], z + 0.02], bore(V.STILLS[k][i]), DYE[k], l) : [])]; })];
}
const topsOf = (levels, apart) => TIER.map(({ y }, i) => range(3).map((k) => TOP + y + 0.07 + SCALE * (apart ? levels[i][k] : levels[i].reduce((a, b) => a + b, 0))));
/** An open channel with its slugs of water. gates: moments a gate opened; long: how long it stayed open; t: now. */
function channel(q, id, y, z, gates, long, t, { low = 0.2, o = 1 } = {}) {
  const base = TOP + y; const slugs = gates.flatMap((g, n) => { const head = min(SPAN[1] - 0.06, GATE + (t - g) * 1.8); const tail = max(GATE, GATE + (t - g - long) * 1.8); if (!(t > g) || head - tail < 0.05) return []; const c = min(0.16, (head - tail) / 2); return [{ id: `${q}-${id}-slug${n}`, kind: 'extrude', material: 'wax', channel: 3, tint: PLAIN, pos: [0, base + 0.03, z], outline: [[tail, 0], [head, 0], [head - c * 0.3, low * 0.75], [head - c, low], [tail + c, low], [tail, low * 0.4]], depth: 0.14, bevel: 0, g: 24, float: 'water running in the channel' }]; });
  const open = gates.some((g) => t > g - 0.05 && t < g + long);
  return [slab(`${q}-${id}-floor`, 'wood', '#8a6238', [MID, base, z], [WIDE + 0.2, 0.03, 0.24], { g: 30 }), slab(`${q}-${id}-lip`, 'wood', '#a87a48', [MID, base + 0.04, z + 0.12], [WIDE + 0.2, 0.06, 0.02], { g: 24 }), ...slugs,
    slab(`${q}-${id}-gate`, 'iron', '#e9edf0', [GATE, base + 0.16 + (open ? 0.16 : 0), z + 0.05], [0.04, 0.2, 0.2], { g: 10, alpha: o, float: 'a gate held in its slot' })];
}
const bracket = (q, id, y, z) => rails(`${q}-${id}-arms`, [SPAN[0] + 0.3, MID + 0.9, SPAN[1] - 0.2].map((x) => [[x, TOP + y - 0.03, -0.74], [x, TOP + y - 0.03, z + 0.08]]), 0.022, 'iron', '#30343a');
const CH = 3.2; const CZ = -0.5;
const feed = (q, k, on, l) => [bar(`${q}-fount-feed${k}`, [X[k], TOP + CH - 0.02, CZ], [X[k], TOP + BOX + 0.14, CZ], 0.05, 'brass', BRASS), ...(on ? [bar(`${q}-fount-feedwater${k}`, [X[k], TOP + CH - 0.05, CZ + 0.045], [X[k], TOP + BOX + 0.17, CZ + 0.045], 0.036, 'wax', PLAIN, { channel: 3, float: 'water in the feed pipe' })] : [])];
const pouring = (pours, k, t) => (pours.some((p) => p.k === k && t > p.at && t < p.at + p.len) ? 1 : 0);
/** Plans A and B. */
function plain(q, l, t, gates, walls, name) {
  const pours = V.direct(gates); const levels = LEVELS(pours, t); const apart = walls > 0.5; const tops = topsOf(levels, apart);
  return [...bare(q, WALLS), ...troughs(q, walls), ...water(q, levels, apart), bracket(q, 'run', CH, CZ), ...channel(q, 'run', CH, CZ, gates, V.LAW.len, t), ...range(3).flatMap((k) => { const on = pouring(pours, k, t); return [...feed(q, k, on, l), ...rose(q, k, on, tops, l)]; }), ...plate(`${q}-sign`, name, [MID, TOP + 3.7, -0.6], 3.7)];
}
export const ONE = Object.freeze([[0.7, -0.3], [1.0, 0], [3.7, 3.3], [4.0, 4], [7.1, 7.4], [7.3, 8], [10.4, 11.3], [10.7, 12], [12.2, 14.62], [14.8, 14.95]]); export const ONEGATES = Object.freeze([0, 4, 8, 12, 13]);
const oneSet = set('po', (l) => plain('po', l, V.clock(l, ONE), ONEGATES, 0, 'A: one set of troughs'), (l) => [note(l < T4[1] ? 'a likeness of ours: the gate is the first cell, the channel its axon' : l < T4[2] ? 'the widths stand for what the links have learned; we do not show the lessons' : l < T4[3] ? 'the paper compares it with single nerve cells that release whole acts in insects' : 'in all six plans nothing down the line can hold the signal back', l)]);
export const WALLT = Object.freeze([[0.7, -0.3], [1.0, 0], [3.6, 2.94], [7.0, 2.96], [7.8, 8], [10.0, 10.9], [14.8, 11.0]]); export const WALLGATES = Object.freeze([0, 8]); export const wallsAt = (l) => soft(l, 7.1, 7.8);
export const OLD = () => { const L = LEVELS(V.direct(WALLGATES), 2.95); return { old: V.old(L, 2), off: V.gap(V.blend(L), V.STILLS[2]) }; };
const wallSet = set('pw', (l) => plain('pw', l, V.clock(l, WALLT), WALLGATES, wallsAt(l), l < 7.2 ? 'A: one set of troughs' : 'B: a set for each picture'), (l) => [note(l < T4[1] ? 'each set of spouts has its own dye; real dyes would mix' : l < T4[2] ? 'our run; the troughs leak, so old water fades but is not gone at once' : 'the copies are joined again behind a small threshold: their sum is the output', l)]);

/** Plans C and D: a glass jar with a bent pipe before each set. */
const JY = 2.76; const JH = 0.36; const BEND = 0.27;
function jars(q, k, t, gates, l) {
  let full = 0; let pour = 0; for (const g of gates) { const s = t - g - V.DUE - k; if (s <= 0) continue; const J = V.JAR; if (s < J.at) full = max(full, s / J.at); else if (s < J.at + J.len) { full = max(full, 1 - (s - J.at) / J.len); pour = 1; } } const drip = gates.some((g) => t > g + V.DUE + k && t < g + V.DUE + k + V.LONG); const h = 0.02 + BEND * full; const x = X[k]; const b = TOP + JY;
  return [lathe(`${q}-fount-jar${k}`, [x, b, CZ + 0.02], [[0, 0], [0.24, 0], [0.24, JH], [0.225, JH], [0.225, 0.02], [0, 0.02]], 'glass', GLASS, { alpha: 0.32, g: 20 }), lathe(`${q}-fount-jarwater${k}`, [x, b + 0.02, CZ + 0.02], [[0, 0], [0.205, 0], [0.205, h], [0, h]], 'glass', '#4aa3e0', { channel: 3, g: 16 }),
    bent(`${q}-fount-bend${k}`, [range(13).map((i) => { const u = i / 12; const a = Math.PI * u; return i === 0 ? [x - 0.09, b + 0.05, CZ + 0.27] : i === 12 ? [x + 0.09, b - 0.12, CZ + 0.27] : [x - 0.09 * Math.cos(a), b + BEND - 0.07 + 0.09 * Math.sin(a), CZ + 0.27]; })], 0.022, 'brass', '#f0c65a', 'a pipe bent over', { g: 14 }),
    ...(drip ? [bar(`${q}-fount-drip${k}`, [x - 0.02, TOP + CH - 0.02, CZ + 0.02], [x - 0.02, b + 0.03 + h, CZ + 0.02], 0.014, 'wax', PLAIN, { channel: 3, float: 'a thin trickle from the channel' })] : []), ...(pour ? [bar(`${q}-fount-rush${k}`, [x + 0.09, b + BEND - 0.05, CZ + 0.3], [x + 0.09, b - 0.1, CZ + 0.3], 0.03, 'wax', PLAIN, { channel: 3, float: 'water rushing down the bent pipe' })] : [])];
}
export const JART = Object.freeze([[0.6, -0.3], [0.9, 0], [3.5, 1.6], [4.1, 1.72], [7.0, 2.0], [10.3, 4.15], [11.0, 8], [12.6, 9.7], [14.8, 11.3]]); export const JARGATES = Object.freeze([0, 8]); export const jarWalls = (l) => soft(l, 10.6, 11.2);
const jarSet = set('pj', (l) => { const q = 'pj'; const t = V.clock(l, JART); const pours = V.relayed(JARGATES); const levels = LEVELS(pours, t); const w = jarWalls(l); const apart = w > 0.5; const tops = topsOf(levels, apart);
  return [...bare(q, WALLS), ...troughs(q, w), ...water(q, levels, apart), bracket(q, 'run', CH, CZ), ...channel(q, 'run', CH, CZ, JARGATES, V.LONG, t, { low: 0.1 }), ...range(3).flatMap((k) => [...rose(q, k, pouring(pours, k, t), tops, l), ...jars(q, k, t, JARGATES, l)]), ...plate(`${q}-sign`, l < 10.6 ? 'C: one set, with a jar' : 'D: many sets, with jars', [MID, TOP + 3.7, -0.6], 3.7)]; },
(l) => [note(l < T4[1] ? 'the jar stands for one more cell at each step, with a threshold of its own' : l < T4[2] ? 'real tanks that flush by themselves work so: a trickle in, a surge out' : l < T4[3] ? `our jar: ${V.r2(V.LONG)} steps of trickle become ${V.r2(V.JAR.len)} of a step of pouring` : 'the way to the grid is longer by one more delay in plans C and D', l)]);

/** Plan E: three channels, one for each row. */
const LANE = Object.freeze([{ y: 3.26, z: -0.55 }, { y: 2.94, z: -0.12 }, { y: 2.62, z: 0.3 }]); const LATE = 0.8;
export const ROWT = Object.freeze([[0.7, -0.3], [1.0, 0], [3.6, 3.3], [3.9, 8], [5.0, 9.95], [7.0, 10.0], [7.3, 16], [9.4, 18.9], [10.4, 19.0], [10.7, 24], [11.7, 25.95], [13.8, 26.05], [14.1, 34], [15.4, 36.9], [17.6, 37.0]]);
export const ROWRUNS = Object.freeze([[0, 0, 0], [8, null, null], [16, 16, 16], [24, 24, 24 + LATE], [34, 34, 34]]);
export const rowLevels = (t) => range(3).map((i) => range(3).map((k) => ROWRUNS.reduce((s, r) => s + (r[i] === null ? 0 : V.STILLS[k][i] * V.rows([[1]], [0], 0, t - r[i] - V.DUE - k)[0]), 0)));
const tied = (l) => (l < T5[1] ? [0, 1, 2] : l < T5[2] ? [] : l < T5[3] ? [0, 1, 2] : l < T5[4] ? [0, 1] : [0, 1, 2]);
const rowSet = set('pr', (l) => { const q = 'pr'; const t = V.clock(l, ROWT); const levels = rowLevels(t); const run = [...ROWRUNS].reverse().find((r) => t >= r[0] - 0.05) ?? ROWRUNS[0]; const ties = tied(l);
  return [...bare(q, WALLS), ...troughs(q, 1), ...water(q, levels, true), ...LANE.flatMap(({ y, z }, i) => { const gates = ROWRUNS.map((r) => r[i]).filter((g) => g !== null); return [bracket(q, `lane${i}`, y, z), ...channel(q, `lane${i}`, y, z, gates, V.LAW.len, t, { low: 0.17 }), text(`${q}-lane${i}-num`, String(i + 1), [SPAN[1] - 0.12, TOP + y + 0.18, z + 0.16], 0.22, PALE),
    ...range(3).flatMap((k) => { const x = X[k] + OFF[i]; const s = V.STILLS[k][i]; const zz = max(z, TIER[i].z + 0.02); const on = gates.some((g) => t > g + V.DUE + k && t < g + V.DUE + k + V.LAW.len); const top = TOP + y - 0.05; return [rails(`${q}-lane${i}-spout${k}`, [[[x, top + 0.03, z], [x, top - 0.03, zz], [x, top - 0.08, zz]]], bore(s) + 0.018, 'brass', BRASS), ...(on ? fall(`${q}-lane${i}-fall${k}`, [x, top - 0.15, zz], [x, TOP + TIER[i].y + 0.07 + SCALE * levels[i][k], zz], bore(s), DYE[k], l) : [])]; })]; }),
    ...(ties.length ? [rails(`${q}-tie-rod`, [ties.map((i) => [GATE - 0.1, TOP + LANE[i].y + 0.3 + (t > run[i] - 0.05 && t < run[i] + V.LAW.len ? 0.16 : 0), LANE[i].z + 0.16])], 0.03, 'brass', '#ffd24a', { float: 'the rod that lifts the gates together' })] : []), ...plate(`${q}-sign`, 'E: a channel for each row', [MID, TOP + 3.72, -0.6], 3.6)]; },
(l) => [note(l < T5[1] ? 'the paper draws many axons side by side, and likens them to the cerebellum' : l < T5[2] ? 'a single link has no share: it learns only its own size' : l < T5[3] ? 'our run with walls between the steps, as in plan B' : l < T5[4] ? `our run: gate three opens ${V.r2(LATE)} of a step late` : 'proved for rows that share every source, and for bands of such rows', l)]);

/** Plan F: two standing pipes and three columns of cups. */
export const PIPEX = Object.freeze([-1.0, 1.16]); export const CUPX = Object.freeze([-2.08, 0.08, 2.24]); export const DEPTH = Object.freeze([2.36, 1.4, 0.44]); const CUPH = 0.46; const CUPK = 0.4; const SLOW = Object.freeze({ a: 0.16, len: 0.55, step: 1 }); const PIPETOP = 3.3; const FALLS = 0.96;
export const UPT = Object.freeze([[1.3, -0.45], [3.7, 0.0], [4.2, 0.9], [5.3, 2.75], [7.1, 3.0], [7.4, 9.6], [10.1, 13.3], [14.8, 13.8]]); export const UPRUNS = Object.freeze([[0, null], [10, 10.7]]);
export const cupLevels = (t) => range(3).map((r) => range(3).map((c) => range(2).map((m) => UPRUNS.reduce((s, run) => s + (run[m] === null ? 0 : V.upright(run, r, t, SLOW)[c][m]), 0))));
const cup = (q, r, c, lv) => { const x = CUPX[c]; const y = TOP + DEPTH[r]; const k = CUPK; const h = lv.map((v) => v * k); return [slab(`${q}-rack${r}${c}-shelf`, 'wood', '#6b4a2e', [x, y - 0.05, -0.36], [0.72, 0.06, 0.52], { g: 14 }), lathe(`${q}-rack${r}${c}-glass`, [x, y, -0.25], [[0, 0], [0.24, 0], [0.24, CUPH], [0.225, CUPH], [0.225, 0.02], [0, 0.02]], 'glass', GLASS, { alpha: 0.32, g: 16 }), ...h.flatMap((v, m) => (v > 0.006 ? [lathe(`${q}-rack${r}${c}-water${m}`, [x, y + 0.025 + (m ? h[0] : 0), -0.25], [[0, 0], [0.205, 0], [0.205, v], [0, v]], 'wax', DYE[m], { channel: 3, g: 12 })] : []))]; };
const upSet = set('pu', (l) => { const q = 'pu'; const t = V.clock(l, UPT); const L = cupLevels(t);
  const pipes = PIPEX.flatMap((x, m) => { const runs = UPRUNS.map((r) => r[m]).filter((v) => v !== null); const yAt = (r) => TOP + DEPTH[r] + 0.72; const plug = runs.flatMap((g, n) => { const u = t - g + 0.23; const head = max(TOP + 0.1, TOP + PIPETOP - FALLS * u); const tail = min(TOP + PIPETOP, TOP + PIPETOP - FALLS * (u - 0.55)); return u > 0 && tail - head > 0.04 ? [bar(`${q}-pipe${m}-plug${n}`, [x, head, -0.4], [x, tail, -0.4], 0.075, 'wax', DYE[m], { channel: 3, g: 12, float: 'water falling in the glass pipe' })] : []; }); const call = runs.some((g) => t > g - 0.85 && t < g);
    return [lathe(`${q}-pipe${m}-glass`, [x, TOP, -0.4], [[0, 0], [0.105, 0], [0.105, PIPETOP], [0.09, PIPETOP], [0.09, 0.02], [0, 0.02]], 'glass', GLASS, { alpha: 0.3, g: 40 }), lathe(`${q}-pipe${m}-funnel`, [x, TOP + PIPETOP, -0.4], [[0.1, 0], [0.26, 0.17], [0.245, 0.17], [0.09, 0.01]], 'brass', BRASS, { g: 16 }), rails(`${q}-pipe${m}-clamps`, [0, 1, 2].map((r) => [[x, yAt(r), -0.74], [x, yAt(r), -0.48]]), 0.03, 'iron', '#30343a'), ...plug,
      ...(call ? fall(`${q}-pipe${m}-call`, [x, TOP + 3.86, -0.4], [x, TOP + PIPETOP + 0.05, -0.4], 0.045, DYE[m], l) : []), text(`${q}-pipe${m}-num`, String(m + 1), [x + 0.4, TOP + PIPETOP + 0.1, -0.35], 0.24, DYE[m]),
      ...range(3).flatMap((r) => [-1, 1].flatMap((s) => { const tip = [x + s * 0.92, yAt(r) - 0.2, -0.25]; const on = runs.some((g) => t > g + r && t < g + r + 0.55); return [rails(`${q}-pipe${m}-arm${r}${s + 1}`, [[[x + s * 0.05, yAt(r), -0.42], tip]], 0.035, 'brass', BRASS), ...(on ? fall(`${q}-pipe${m}-fall${r}${s + 1}`, [tip[0], tip[1] - 0.06, tip[2]], [tip[0], TOP + DEPTH[r] + 0.04 + CUPK * L[r][m + (s > 0 ? 1 : 0)].reduce((a, b) => a + b, 0), tip[2]], 0.032, DYE[m], l) : [])]; }))]; });
  return [...bare(q, WALLS), ...pipes, ...range(3).flatMap((r) => range(3).flatMap((c) => cup(q, r, c, L[r][c]))), ...plate(`${q}-sign`, 'F: upright', [0.08, TOP + 3.72, -0.6], 1.6)]; },
(l) => [note(l < T4[1] ? 'the paper likens these pipes to the pyramidal cells of a cortical column' : l < T4[2] ? 'what is to be learned would enter at the cups, lower down' : l < T4[3] ? 'our drawing: pipe two is called 0.7 of a step after pipe one' : 'we ran only this water, not the learning of plan F', l)]);

export const SETS = Object.freeze({ one: oneSet, walls: wallSet, jar: jarSet, rows: rowSet, upright: upSet });
