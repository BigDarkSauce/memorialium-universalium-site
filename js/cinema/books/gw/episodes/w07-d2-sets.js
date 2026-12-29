/**
 * Dive w07d2: racks of sliding slats, as in a joiner's profile gauge, that take on the picture pressed against them; a small stage whose wooden dancers stand on
 * lifts; a ball that rolls past the racks; an endless chain of flags over two wheels. Every height is a computed share, every flag a computed moment.
 */
import { set, room, note, slab, bar, lathe, rails, bent, text, slate, clamp01, range, lerp, TOP, T4, T5, PALE } from './w03-dkit.js';
import { go, soft, DARKWOOD } from './w07-dives-kit.js';
import * as V from './w07-dives-values.js';

const { floor, min, max, PI, sin, cos } = Math; const HALL = { wall: '#6f6470', joint: '#4f4650', bed: '#37302f' }; export const RED = '#d9483b'; export const BLUE = '#3f86d6'; const OAK = '#c9975a'; const IRONC = '#c3ccd4'; const GOLD = '#ffc93c';
const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
/** A rack: n slats standing in a slotted rail, each as high as its share. */
export function rack(id, x, y, Y, { w = 1.9, h = 0.92, tint = OAK, material = 'wood', d = 0.22, z = 0 } = {}) {
  const n = Y.length; const s = w / n; return [slab(`${id}-foot`, 'wood', '#5a3d26', [x, y + 0.03, z], [w + 0.04, 0.06, d + 0.12], { g: 12 }), ...Y.map((v, i) => { const t = max(0.03, v * h); return slab(`${id}-slat${i}`, material, tint, [x - w / 2 + s * (i + 0.5), y + 0.07 + t / 2, z], [max(0.04, s - 0.1), t, d], { g: 8 }); }), slab(`${id}-rail`, material === 'iron' ? 'iron' : 'wood', material === 'iron' ? '#59626a' : '#7a5636', [x, y + 0.1, z + d / 2 + 0.05], [w + 0.02, 0.06, 0.03], { g: 10 }),
    ...(material === 'iron' ? [{ id: `${id}-bolts`, kind: 'spheres', material: 'brass', channel: 2, points: range(n).map((i) => [x - w / 2 + s * (i + 0.5), y + 0.1, z + d / 2 + 0.13]), radius: 0.028, g: 6 }] : [])];
}
const DOLL = [[0, 0], [0.13, 0], [0.145, 0.03], [0.075, 0.17], [0.05, 0.2], [0.07, 0.27], [0.03, 0.305], [0.055, 0.335], [0.06, 0.375], [0.035, 0.415], [0, 0.425]];
/** A stage on two legs with dancers on lifts; Y: how high each stands. */
export function stage(id, x, y, w, Y, { lift = 0.72, tint = '#f0e2c4', tints = null, k = 1, z = 0, foot = 0.04 } = {}) {
  const s = w / Y.length; return [slab(`${id}-deck`, 'wood', '#8d3f34', [x, y - 0.03, z], [w + 0.1, 0.05, 0.46], { g: 20 }), rails(`${id}-legs`, [-1, 1].map((q) => [[x + q * (w / 2 + 0.02), y - 0.03, z - 0.18], [x + q * (w / 2 + 0.02), TOP + foot, z - 0.18]]), 0.035, 'wood', '#5a3d26'),
    ...Y.flatMap((v, i) => { const px = x - w / 2 + s * (i + 0.5); const up = max(0.03, v * lift); return [bar(`${id}-lift${i}`, [px, y, z], [px, y + up, z], 0.045, 'brass', '#caa74e', { g: 8 }), lathe(`${id}-doll${i}`, [px, y + up, z], DOLL.map(([a, b]) => [a * k, b * k]), 'wood', tints?.[i] ?? tint, { g: 20 })]; })];
}
const plate = (id, t, x, y, w, z = 0.3) => [slab(`${id}-plate`, 'wood', DARKWOOD, [x, y, z], [w, 0.27, 0.1], { g: 10 }), text(`${id}-name`, t, [x, y, z + 0.13], 0.23, PALE)];
const EVEN = [0.25, 0.25, 0.25, 0.25];

/* Starts that scatter: left the dance begins on time, right up to three steps late. */
export const dayAt = (l) => (l < 1.6 ? 0 : l < T5[1] ? go(l, 1.6, 2.2) * 0.999 : l < T5[1] + 0.2 ? 1 : 1 + 11 * go(l, T5[1] + 0.2, T5[3] - 0.5));
const NEXT = 0.45; const stageDay = (l, spread) => { const d = min(11.999, dayAt(l)); const n = floor(d); const u = soft(d - n, 0, NEXT); return mix(n ? V.today(n - 1, spread) : EVEN, V.today(n, spread), dayAt(l) >= 12 ? 1 : u); };
const rackDay = (l, run) => { const d = dayAt(l); const n = min(11, floor(d)); return mix(run.days[n][V.STILL], run.days[n + 1][V.STILL], d >= 12 ? 1 : soft(d - n, 0.3, 1)); };
const scatterSet = set('tc', (l) => { const q = 'tc'; const K = V.KEYS(); const d = min(12, floor(dayAt(l)) + (dayAt(l) >= 12 ? 0 : 1));
  return [...room(q, HALL), ...[false, true].flatMap((spread, i) => { const x = i ? 1.42 : -1.42; const s = i ? 'late' : 'time'; return [slab(`${q}-${s}-block`, 'wood', '#4a3423', [x, TOP + 0.15, 0], [2.3, 0.3, 0.5], { g: 20 }), ...rack(`${q}-${s}-rack`, x, TOP + 0.33, l < 1.6 ? EVEN : rackDay(l, spread ? V.RUN.spread() : V.RUN.same()), { w: 1.9, h: 0.78, tint: i ? '#e08a3c' : '#5fae6a' }), text(`${q}-${s}-name`, i ? 'starts late' : 'starts on time', [x, TOP + 0.15, 0.36], 0.23, PALE), ...stage(`${q}-${s}-stage`, x, TOP + 1.18, 2.1, stageDay(l, spread), { lift: 0.68, foot: 0.36 })]; }),
    ...slate(q, l, l < T5[3] ? [[`day ${d} of ${V.LESSONS}`, 0, 'gold'], ['below: what the rack has kept', 0, 'chalk']] : l < T5[4] ? [['whole dance: mean largest error', T5[3], 'ice'], [`on time ${V.r2(V.ERR('same'))}   late ${V.r2(V.ERR('spread'))}`, T5[3], 'gold'], [`nothing learned ${V.r2(V.GREY)}`, T5[3], 'chalk']] : [[`cue alone    ${K.cue === null ? 'no start' : 'starts'}`, T5[4], 'rose'], [`stir alone   ${K.arousal === null ? 'no start' : 'starts'}`, T5[4], 'rose'], [`both: ${V.r2(-K.both[0])} before the dance`, T5[4], 'gold']])]; },
(l) => [note(l < T5[1] ? 'a likeness of ours: four dancers are four points, a rack is one still' : l < T5[2] ? `the slats of the ${V.STILL + 1}th still of eight` : l < T5[3] ? `starts drawn at random, up to ${V.SPREAD} steps late` : l < T5[4] ? 'one series of our starts; other series give other numbers' : 'our strengths; or the stir may lift a brake, the paper adds', l)]);

/* A second ball three racks behind. */
const RX = (k) => -2.42 + 0.69 * k; const RAIL = 1.16; export const AGAIN = Object.freeze({ one: [1.0, 3.5], two: [4.2, 7.0], shut: [11.0, 13.2] }); const TRIP = 11;
export const ballsAt = (l) => { const at = (a, b, lag, hold = 7.6) => { const t = (go(l, a, b) * TRIP) - 0.6 - lag; return clamp01((t + 0.6) / 0.6) ? min(hold, t) : -0.6; }; if (l < T4[1]) return [at(...AGAIN.one, 0)]; if (l < T4[2]) return [at(...AGAIN.two, 0), at(...AGAIN.two, V.LAG)]; if (l < T4[3]) return [7.6, 7.6]; return [at(...AGAIN.shut, 0), l < 13.35 ? -0.6 : lerp(-0.6, 2.6, go(l, 13.35, 14.6))]; };
const took = (t, k) => soft(t, k, k + 0.55);
export function againRacks(l) {
  const S = V.RUN.same(); const W = V.RUN.twice(); const b = ballsAt(l); const Z = (m, k) => m.days[V.LESSONS][k];
  return range(8).map((k) => { if (l < T4[1]) return mix(EVEN, Z(S, k), took(b[0], k)); const level = l < T4[1] + 0.35 ? mix(Z(S, k), EVEN, go(l, T4[1], T4[1] + 0.35)) : null; if (level) return level; if (l < T4[2]) return mix(mix(EVEN, Z(S, k), took(b[0], k)), Z(W, k), took(b[1], k)); if (l < T4[3]) return Z(W, k); if (l < T4[3] + 0.35) return mix(Z(W, k), EVEN, go(l, T4[3], T4[3] + 0.35)); return mix(EVEN, Z(S, k), took(b[0], k)); });
}
export const twoPeaks = (Y) => Y.filter((v, i) => v > 0.2 && (i === 0 || v > Y[i - 1] + 0.05) && (i === Y.length - 1 || v > Y[i + 1] + 0.05)).length > 1;
const againSet = set('ta', (l) => { const q = 'ta'; const b = ballsAt(l); const racks = againRacks(l); const pos = (t) => RX(0) + 0.69 * t; const now = V.stageAt(max(0, min(8, b[0]))); const shut = l >= T4[3]; const open = !shut || l < AGAIN.shut[0] + 0.45 || l > 13.3;
  return [...room(q, HALL), slab(`${q}-row-bench`, 'wood', '#4a3423', [0, TOP + 0.04, 0], [5.7, 0.08, 0.5], { g: 40 }), ...racks.flatMap((Y, k) => rack(`${q}-row${k}`, RX(k), TOP + 0.12, Y, { w: 0.62, h: 1.0, tint: l > T4[2] && l < T4[3] && twoPeaks(Y) ? GOLD : '#8a5f3c' })),
    rails(`${q}-track-rods`, [-0.05, 0.05].map((z) => [[-2.96, TOP + RAIL, 0.24 + z], [2.96, TOP + RAIL, 0.24 + z]]), 0.016, 'brass', '#caa74e'), rails(`${q}-track-posts`, [-2.86, 2.86].map((x) => [[x, TOP, 0.24], [x, TOP + RAIL, 0.24]]), 0.035, 'wood', '#5a3d26'),
    ...b.map((t, i) => ({ id: `${q}-track-ball${i}`, kind: 'spheres', material: 'gold', channel: 3, tint: i ? '#ff5a4a' : '#ffd24a', points: [[l >= T4[2] && l < T4[3] ? 2.76 - 0.17 * i : pos(t) + (i && t <= -0.55 && b[0] < 0 ? -0.0 : 0), TOP + RAIL + 0.088, 0.24]], radius: 0.085, g: 14, ...(i && t <= -0.55 && l < AGAIN.shut[0] + 0.3 ? { alpha: 0 } : {}) })).filter((p) => p.alpha !== 0),
    ...(shut ? [slab(`${q}-track-gate`, 'iron', '#f4f7fa', [pos(-0.6) + 0.14, TOP + RAIL + (open ? 0.42 : 0.14), 0.24], [0.05, 0.26, 0.24], { g: 12, float: 'the start gate in its slot' })] : []),
    ...stage(`${q}-stage`, 0, TOP + 1.42, 1.9, now, { lift: 0.42, k: 0.72, z: -0.3 }),
    ...slate(q, l, [['one ball', 0, 'chalk'], [`error of the dance  ${V.r2(V.ERR('same'))}`, 2.0, 'ice'], ['a second ball, three racks behind', T4[1], 'rose'], [`error of the dance  ${V.r2(V.ERR('twice'))}`, T4[2], 'gold']])]; },
(l) => [note(l < T4[1] ? 'one pass is drawn for twelve lessons; eight stills, as in the film' : l < T4[2] ? 'our run: the dance goes on, so the second ball meets other poses' : l < T4[3] ? `for comparison: a rack that learned nothing scores ${V.r2(V.GREY)}` : 'argued in the paper: cells along the line hold the start down', l)]);

/* Two troupes on one stage. */
export const SHOWS = Object.freeze({ turns: [4.0, 6.7], once: [7.4, 8.0], more: [10.8, 13.0] });
export function duetAt(l) {
  const apart = V.DUET(false); const both = V.DUET(true); const at = (D, n) => { const i = min(9, floor(n)); return mix(D[i], D[i + 1], min(1, n - i)); };
  if (l < T5[1]) { const r = l > 1.0 && l < 2.2; const b = l > 2.35 && l < 3.6; return { racks: apart[0], red: r, blue: b, shows: 0 }; }
  if (l < T5[2]) { const n = 10 * go(l, ...SHOWS.turns); const f = n % 1; const on = n > 0 && n < 10; return { racks: at(apart, n), red: on && f < 0.5, blue: on && f >= 0.5, shows: floor(n) }; }
  if (l < T5[3]) return { racks: at(both, go(l, ...SHOWS.once)), red: l > SHOWS.once[0], blue: l > SHOWS.once[0], shows: l > SHOWS.once[1] ? 1 : 0 };
  if (l < T5[4]) { const n = 1 + 9 * go(l, ...SHOWS.more); return { racks: at(both, n), red: true, blue: true, shows: floor(n) }; }
  return { racks: mix(both[10], both[0], soft(l, T5[4], T5[4] + 0.6)), red: l > 15.0, blue: false, shows: null };
}
export const lifts = (w) => { const a = [w.racks[0], 1 - w.racks[0]]; const b = [w.racks[1], 1 - w.racks[1]]; if (!w.red && !w.blue) return [0, 0]; return [0, 1].map((i) => ((w.red ? a[i] : 0) + (w.blue ? b[i] : 0)) / (w.red && w.blue ? 2 : 1)); };
const smooth = (l) => { const n = 5; const all = range(n).map((i) => lifts(duetAt(max(0, l - 0.035 * i)))); return [0, 1].map((i) => all.reduce((s, v) => s + v[i], 0) / n); };
const twoSet = set('tt', (l) => { const q = 'tt'; const w = duetAt(l); const last = l >= T5[4]; const bolt = last ? soft(l, 14.35, 14.9) : 0.5;
  const side = (s, name, tint, share, on) => { const x = s * 2.05; return [slab(`${q}-${name}-block`, 'wood', '#4a3423', [x, TOP + 0.19, 0], [1.42, 0.38, 0.5], { g: 20 }), ...rack(`${q}-${name}-rack`, x, TOP + 0.41, [share, 1 - share], { w: 1.24, h: 1.5, tint }), ...[share, 1 - share].map((v, i) => text(`${q}-${name}-num${i}`, V.r2(v), [x - 0.31 + 0.62 * i, TOP + 0.19, 0.36], 0.22, PALE)), rails(`${q}-${name}-cord`, [[[x - s * 0.66, TOP + 0.62, 0.1], [s * 1.05, TOP + 0.62, 0.1]]], on ? 0.045 : 0.02, 'wood', on ? tint : '#5a4a44')]; };
  return [...room(q, HALL), ...side(-1, 'red', RED, w.racks[0], w.red), ...side(1, 'blue', BLUE, w.racks[1], w.blue), ...stage(`${q}-stage`, 0, TOP + 0.78, 2.0, smooth(l), { lift: 0.92, tints: ['#f3d9b0', '#f3d9b0'] }),
    slab(`${q}-stage-front`, 'wood', '#6a2f28', [0, TOP + 0.36, 0.16], [2.0, 0.72, 0.06], { g: 30 }), ...(last ? [slab(`${q}-stage-door0`, 'wood', RED, [-0.7, TOP + 0.36 + (l > 15 ? 0.12 : 0), 0.26], [0.4, 0.4, 0.04], { g: 8 }), slab(`${q}-stage-door1`, 'wood', BLUE, [0.7, TOP + 0.36, 0.26], [0.4, 0.4, 0.04], { g: 8 }), bar(`${q}-stage-bolt`, [-0.42 + (bolt - 0.5) * 0.84, TOP + 0.3, 0.36], [0.42 + (bolt - 0.5) * 0.84, TOP + 0.3, 0.36], 0.05, 'iron', '#f4f7fa', { g: 10 })] : [slab(`${q}-stage-board`, 'wood', DARKWOOD, [0, TOP + 0.36, 0.24], [1.8, 0.27, 0.05], { g: 10 }), text(`${q}-stage-word`, w.red && w.blue ? 'both at once' : w.red ? 'red plays' : w.blue ? 'blue plays' : 'nobody plays', [0, TOP + 0.36, 0.34], 0.23, w.red && !w.blue ? '#ff9d8a' : w.blue && !w.red ? '#a9d8ff' : PALE)]),
    ...slate(q, l, [['left dancer\'s part: in red, in blue', 0, 'chalk'], [`by turns, ten shows   ${V.r2(V.DUET(false)[10][0])}  ${V.r2(V.DUET(false)[10][1])}`, SHOWS.turns[1], 'ice'], [`at once, one show     ${V.r2(V.DUET(true)[1][0])}  ${V.r2(V.DUET(true)[1][1])}`, SHOWS.once[1], 'rose'], [`at once, ten shows    ${V.r2(V.DUET(true)[10][0])}  ${V.r2(V.DUET(true)[10][1])}`, SHOWS.more[1], 'gold'], ['a fresh pair, one bolt for two doors', T5[4], 'chalk']])]; },
(l) => [note(l < T5[1] ? 'a likeness of ours: two sources, two places, opposite pictures' : l < T5[2] ? 'the paper: runs asked for at widely spaced times leave each other alone' : l < T5[4] ? 'our run; on two different grids they would not disturb each other' : 'the paper\'s name for who shuts out whom more strongly: hierarchy', l)]);

/* Four pictures built in, and four that can be changed. */
const GX = (side, k) => (side ? 0.5 : -2.38) + 0.63 * k; export const CALLS = Object.freeze([[3.9, 5.6], [11.0, 12.6]]);
export const calledAt = (l) => { const c = CALLS.find(([a, b]) => l >= a && l <= b); return c ? min(3.999, 4 * go(l, ...c)) : null; }; export const lessonAt = (l) => 12 * go(l, 7.5, 9.2);
const run12 = (m, k, n) => { const i = min(11, floor(n)); return mix(m.days[i][k], m.days[i + 1][k], min(1, n - i)); };
const reflexSet = set('tr', (l) => { const q = 'tr'; const c = calledAt(l); const n = lessonAt(l); const F = V.IRON(); const W = V.WOOD(); const learning = n > 0 && n < 12; const phase = learning ? (n * 4) % 4 : null; const who = c !== null ? run12(F, floor(c), 0) : learning ? V.OTHER(2 * phase) : l < 7.4 && l > CALLS[0][1] ? V.BUILT[3] : l > CALLS[1][1] ? V.BUILT[3] : l > 9.2 && l < 11 ? V.OTHER(7) : [0, 0, 0, 0];
  return [...room(q, HALL), ...[0, 1].flatMap((s) => [slab(`${q}-${s ? 'wood' : 'iron'}-block`, 'wood', '#4a3423', [s ? 1.445 : -1.435, TOP + 0.15, 0], [2.62, 0.3, 0.5], { g: 24 }), text(`${q}-${s ? 'wood' : 'iron'}-name`, s ? 'wood: can learn' : 'iron: built in', [s ? 1.445 : -1.435, TOP + 0.15, 0.36], 0.23, PALE), ...range(4).flatMap((k) => rack(`${q}-${s ? 'wood' : 'iron'}${k}`, GX(s, k), TOP + 0.33, run12(s ? W : F, k, n), s ? { w: 0.56, h: 0.8, tint: OAK } : { w: 0.56, h: 0.8, tint: c !== null && floor(c) === k ? '#fff0c0' : IRONC, material: 'iron' }))]),
    ...(c === null ? [] : [{ id: `${q}-call-ball`, kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd24a', points: [[GX(0, 0) - 0.3 + 0.63 * c, TOP + 1.18, 0.24]], radius: 0.085, g: 14 }]), rails(`${q}-call-rods`, [-0.05, 0.05].map((z) => [[-2.76, TOP + 1.08, 0.24 + z], [-0.12, TOP + 1.08, 0.24 + z]]), 0.016, 'brass', '#caa74e'), rails(`${q}-call-posts`, [-2.76, -0.12].map((x) => [[x, TOP, 0.32], [x, TOP + 1.08, 0.24]]), 0.03, 'wood', '#5a3d26'),
    ...stage(`${q}-stage`, 0, TOP + 1.34, 1.9, who, { lift: 0.5, k: 0.72, z: -0.3 }),
    ...slate(q, l, [['growth 0, decay 0: the slats stay', 0, 'ice'], ['call them: 1, 2, 3, 4', T4[1], 'chalk'], [`another dance, lesson ${min(12, floor(n))} of 12`, T4[2], 'gold']])]; },
(l) => [note(l < T4[1] ? 'the same machine with two of its numbers set to nought' : l < T4[2] ? 'the paper recalls insects, where single nerve cells release whole acts' : l < T4[3] ? 'our run: the other dance shows the four poses in reverse' : 'a reflex here is one special case of the same net', l)]);

/* An endless chain of 24 flags: the end of the line calls the start. */
export const OVAL = Object.freeze({ x: 2.2, r: 0.62, y: 1.1 }); const LONG = 4 * OVAL.x; const TURN = 2 * PI * OVAL.r; const ROUND = LONG + TURN;
/** A place on the chain, s in 0..1 from the left end of the upper run, clockwise: [x, y, outward angle]. */
export function onChain(s, out = 0) { let d = (((s % 1) + 1) % 1) * ROUND; const { x, r, y } = OVAL; const R = r + out; if (d < 2 * x) return [-x + d, TOP + y + R, 0]; d -= 2 * x; if (d < TURN / 2) { const a = d / r; return [x + R * sin(a), TOP + y + R * cos(a), -a]; } d -= TURN / 2; if (d < 2 * x) return [x - d, TOP + y - R, PI]; d -= 2 * x; const a = PI + d / r; return [-x + R * sin(a), TOP + y + R * cos(a), -a]; }
export const TURNS = Object.freeze([['weak', [[1.0, 0], [3.5, 1.4], [3.8, 1.5], [5.2, 4], [7.2, 4.6]]], ['strong', [[7.3, 0], [10.4, 5.6], [10.7, 5.8], [11.6, 8], [14.0, 8.9]]], ['cut', [[14.1, 0], [16.2, 5], [17.6, 6.2]]]]);
export const turnAt = (l) => { const [k, keys] = l < T5[2] + 0.1 ? TURNS[0] : l < T5[4] ? TURNS[1] : TURNS[2]; return { k, u: V.clock(l, keys) }; };
export const upAt = (l) => { const { k, u } = turnAt(l); const L = V.LOOP(k); return range(V.SLOTS).map((i) => { const v = u - (i + 0.5) / V.SLOTS; return v < 0 ? false : L[min(L.length - 1, floor(v))].slots[i]; }); };
const loopSet = set('tl', (l) => { const q = 'tl'; const { k, u } = turnAt(l); const up = upAt(l); const { x, r, y } = OVAL; const n = V.flags(k); const done = floor(u + 1e-6); const words = (m) => n.slice(0, m).join(' ');
  const flag = (i) => { const s = u - (i + 0.5) / V.SLOTS; const o = up[i] ? 0.15 : 0.035; const [px, py, a] = onChain(s, o); return { id: `${q}-chain-flag${i}`, kind: 'slab', material: 'wood', channel: 2, tint: up[i] ? '#ff4b3a' : '#8c8f96', pos: [px, py, 0.05], rot: [0, 0, a], size: up[i] ? [0.24, 0.24, 0.05] : [0.24, 0.03, 0.05], g: 6, float: 'a flag riding on the chain' }; };
  const line = l < T5[1] ? [] : k === 'weak' ? [`weak call: ${words(min(4, max(1, done)))}`, 'rose'] : k === 'strong' ? [`strong call: ${words(min(8, max(1, done)))}`, 'gold'] : [`cut short: ${words(min(5, max(1, done)))}`, 'ice'];
  return [...room(q, HALL), ...[-1, 1].flatMap((s) => [{ id: `${q}-chain-wheel${s + 1}`, kind: 'gear', material: 'brass', channel: 1, pos: [s * x, TOP + y, 0], radius: r - 0.05, teeth: 14, angle: (-u * ROUND) / r, g: 40 }, rails(`${q}-chain-stand${s + 1}`, [[[s * x - 0.35, TOP + 0.05, -0.2], [s * x, TOP + y, -0.2], [s * x + 0.35, TOP + 0.05, -0.2]], [[s * x, TOP + y, -0.2], [s * x, TOP + y, 0.1]]], 0.05, 'wood', '#5a3d26')]),
    bent(`${q}-chain-belt`, [range(97).map((i) => { const [a, b] = onChain(i / 96); return [a, b, 0.05]; })], 0.022, 'iron', '#d5dade', 'a chain laid round two wheels'), ...range(V.SLOTS).map(flag), bar(`${q}-caller-post`, [-x, TOP + y + r + 0.36, -0.1], [-x, TOP + y, -0.24], 0.04, 'wood', '#5a3d26'), slab(`${q}-caller-head`, 'brass', '#ffd24a', [-x, TOP + y + r + 0.38, -0.02], [0.3, 0.1, 0.2], { g: 10 }),
    ...slate(q, l, [['flags up in each round, of 24', 0, 'chalk'], line.length ? [line[0], 0, line[1]] : ['', 0]])]; },
(l) => [note(l < T5[1] ? 'one round of the chain is one step; flags up: the calling cell is active' : l < T5[2] ? 'the paper says so: if the loop is too weak, it needs help' : l < T5[4] ? 'our setting; with others a pause lasted 40 rounds in 47 of 92 loops' : 'our brake; in the paper a second signal stops the walk', l)]);

export const SETS = Object.freeze({ scatter: scatterSet, again: againSet, two: twoSet, reflex: reflexSet, loop: loopSet });
