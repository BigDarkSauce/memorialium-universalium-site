/** Film w16 (book gw): its scenes as pure functions of time, on ./w16-kit.js. Every area, strip, column and place is read from a run of the law. */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, TINT, TALL, SHEET, mat, marks, number, meeting, rock, ground, chip, tile } from './w16-kit.js';
import { pose, VIEW, PH, T4, T5, T6 } from './w16-play.js';
import * as V from './w16-values.js';

/** A slab is drawn EDGE larger on every side than its size says; where a length counts, the size is made that much smaller. */
export const EDGE = 0.05;
const slab = (id, pos, size, { material = 'stone', channel = 1, ...o } = {}) => ({ id, kind: 'slab', material, channel, pos, size, g: 40, ...o });
const ramp = (l, a, b) => clamp01((l - a) / (b - a));
const note = (text, l, pos = [0, TOP, 1.75], from = 0.5) => lab('brk', text, pos, { tone: 'note', size: 'xs', alpha: win(l, from, from + 0.5, 40, 41), keep: true, end: 'foot' });
const clock = (l, from, rate, most = Infinity) => Math.min(most, Math.max(0, (l - from) * rate));
const slate = (id, w, h, y, z = 0, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: TINT.slate, pos: [0, y, z], size: [w, h, 0.12], g: 130, ...o });

// ---- the stone ---------------------------------------------------------------------------------------------------------------------------
/** When a scene's run begins, how fast it goes, and where it stops. */
export const START = Object.freeze({ pairs0: T5[1] + 0.2, pairs1: T5[2] - 0.2, pairs2: T5[2] + 0.3, stone: T5[1] + 0.9, edge: T4[1] + 0.4, coda: 0.8 });
export const RATE = Object.freeze({ pairs: 4, stone: 2, edge: 0.95, coda: 1.1 });
export const STOP = Object.freeze({ stone: 21.9, edge: 11.5, coda: 18 });
export const stateAt = (id, l) => { const run = id === 'stone' ? V.MAIN : V.EDGE; const t = clock(l, START[id], RATE[id], STOP[id]); return { run, t, x: run.at(t), meet: meeting(run, t) }; };
const RAIL = 0.46; // the tablets stand on a plank wall behind the stone
const sizes = (q, x, z = -2.3) => [slab(`${q}-rail`, [0, TOP + RAIL / 2, z - 0.05], [4.3, RAIL, 0.3], { material: 'wood', tint: '#5a432b', g: 40 }), ...[0, 1, 2].flatMap((i) => chip(`${q}-size${i + 1}`, i, `${i + 1}  ${V.size(x[i])}`, [(i - 1) * 1.36, z], { w: 1.24, h: 0.29, foot: TOP + RAIL + 0.04 }))];
const onStone = (q, l) => { const { x, meet } = stateAt(q === 'st' ? 'stone' : q === 'ed' ? 'edge' : 'coda', l); return [...ground(q, 6), ...rock(q), ...mat(`${q}-mat`, x, meet), ...marks(`${q}-mat`, x, meet), ...sizes(q, x)]; };
const stoneSet = set('st', (l) => onStone('st', l), (l) => [note(l < T5[3] ? 'the area of a crust stands for its activity' : 'the law has three numbers and no places', l, [0, TOP, 2.0])]);
const edgeSet = set('ed', (l) => onStone('ed', l), (l) => [note('on a real stone a crust must first touch its rival', l, [0, TOP, 2.0])]);
const codaSet = set('co', (l) => onStone('co', l));

/** The duels: three small stones. */
export const DUEL = Object.freeze({ size: 0.53, xs: Object.freeze([-2.78, 0, 2.78]) });
export function duelAt(i, l) { const d = V.DUELS[i]; const t = clock(l, START[`pairs${i}`], RATE.pairs, 40); const [w, s] = d.run.at(t); const x = [0, 0, 0]; x[d.winner] = w; x[d.loser] = s; return { x, meet: { old: d.loser, next: d.winner, third: 3 - d.winner - d.loser, k: 0 } }; }
const pairsSet = set('pa', (l) => [...ground('pa', 5), ...range(3).flatMap((i) => {
  const { x, meet } = duelAt(i, l); const k = DUEL.size; const cx = DUEL.xs[i]; const o = { pos: [cx, TOP + TALL * k, 0], size: k, turn: 0.5 }; const d = V.DUELS[i];
  return [...rock(`pa-s${i}`, { at: [cx, 0], size: k, s: i + 1 }), ...mat(`pa-s${i}`, x, meet, o), ...marks(`pa-s${i}`, x, meet, { ...o, least: 0.045 }), ...chip(`pa-n${i}`, d.winner, `${d.winner + 1} covers ${d.loser + 1}`, [cx, 1.5], { w: 1.72, h: 0.23 })];
})], (l) => [note(l < T5[3] ? 'the area of a crust stands for its activity' : 'the law has three numbers and no places', l, [0, TOP, 1.8])]);

// ---- the rates ---------------------------------------------------------------------------------------------------------------------------
/** One unit of room is `u` long; the two rows stand on shelves. */
export const ROOM = Object.freeze({ x: -1.95, u: 1.9, y3: -0.42, y2: -1.4 });
const rateRow = (q, i, y, press, l, at) => {
  const { x, u } = ROOM; const p = press * ease(ramp(l, at, at + 1.1)); const left = 1 - press; const show = ease(ramp(l, at + (left > 0 ? 3.4 : 3.4), at + 4.4));
  const block = (id, from, len, o) => slab(`ra-${q}-${id}`, [x + (from + len / 2) * u, y + o.up, o.z ?? 0], [Math.max(0.02, len * u - 2 * EDGE), o.h, 0.34], { tint: o.tint, material: o.material ?? 'stone', g: 40, channel: 2 });
  return [slab(`ra-${q}-shelf`, [0, y - 0.07, 0], [4.7, 0.08, 0.62], { tint: '#6b5135', material: 'wood', g: 40 }), slab(`ra-${q}-hook`, [0, y - 0.07, -0.33], [4.7, 0.2, 0.08], { tint: '#5a432b', material: 'wood', g: 20 }),
    block('room', 0, 1, { up: 0.11, h: 0.18, tint: '#cfc7b6' }), ...(p > 0.02 ? [block('press', 0, p, { up: 0.37, h: 0.24, tint: TINT.crust[0], material: 'wax' })] : []),
    ...(show > 0.02 ? [block('rate', left > 0 ? press : 1, Math.abs(left) * show, { up: left > 0 ? 0.37 : 0.11, h: left > 0 ? 0.24 : 0.18, tint: left > 0 ? '#79c26a' : TINT.red })] : []),
    ...tile(`ra-${q}`, i, [x - 0.36, y - 0.03, 0], 0.2), txt(`ra-${q}-who`, String(i + 1), [x - 0.36, y + 0.3, 0.08], { h: 0.34, ink: 'gold' })];
};
const ratesSet = set('ra', (l) => [...ground('ra', 3.6), slab('ra-back', [0, -0.92, -0.45], [5, 1.96, 0.1], { tint: '#33363a', material: 'stone', g: 120 }),
  ...rateRow('three', 2, ROOM.y3, V.AL, l, T6[1] + 0.2), ...rateRow('two', 1, ROOM.y2, V.BE, l, T6[3] + 0.2),
  txt('ra-room', 'room 1', [ROOM.x + ROOM.u / 2, ROOM.y3 + 0.11, 0.3], { h: 0.17, ink: 'gold' }),
  ...(l > T6[1] + 1.4 ? [txt('ra-a', 'alpha .5', [ROOM.x + ROOM.u * 0.25, ROOM.y3 + 0.64, 0.24], { h: 0.18 })] : []), ...(l > T6[2] + 0.6 ? [txt('ra-g', 'left .5', [ROOM.x + ROOM.u * 0.77, ROOM.y3 + 0.64, 0.24], { h: 0.18 })] : []),
  ...(l > T6[3] + 1.4 ? [txt('ra-b', 'beta 2', [ROOM.x + ROOM.u, ROOM.y2 + 0.64, 0.24], { h: 0.18 })] : []), ...(l > T6[4] + 0.6 ? [txt('ra-d', 'over by 1', [ROOM.x + ROOM.u * 1.5, ROOM.y2 + 0.11, 0.3], { h: 0.17 })] : []),
], (l) => [note(l < T6[2] ? 'a speck is too small to press on anyone' : 'rate: growth per unit of the crust itself', l, [0, TOP + 0.12, 0.5])]);

// ---- the ring ----------------------------------------------------------------------------------------------------------------------------
export const RING = Object.freeze({ at: Object.freeze([[-1.75, 1.1], [1.75, 1.1], [0, -1.35]]), r: 0.62, high: 0.3 });
export const LEADS = Object.freeze([[T5[2] + 0.2, 2], [T5[3] + 0.2, 1], [T5[4] + 0.2, 0]]);
/** Where the lead's ball lies: on the stone of the leader, or rolling along the ground to the next one. */
export function ballAt(l) { let who = 0; let p = RING.at[0]; for (const [t, to] of LEADS) { if (l < t) break; const u = ease(ramp(l, t, t + 1.5)); p = [0, 1].map((d) => lerp(RING.at[who][d], RING.at[to][d], u)); who = to; } return p; }
const orderSet = set('or', (l) => {
  const y = TOP + RING.high; const [bx, bz] = ballAt(l); const out = [...ground('or', 5.6)];
  RING.at.forEach(([x, z], i) => { const o = range(30).map((j) => { const a = (j / 30) * Math.PI * 2; const w = 1 + 0.05 * Math.sin(3 * a + i) + 0.03 * Math.sin(7 * a + 2 * i); return [RING.r * w * Math.cos(a), RING.r * w * Math.sin(a)]; }); const grow = (f, d) => o.map(([u, v]) => [u * f, v * f * d]);
    out.push({ id: `or-s${i}-stone`, kind: 'extrude', material: 'stone', channel: 1, tint: TINT.rock, pos: [x, TOP + RING.high / 2, z], rot: [-Math.PI / 2, 0, 0], outline: grow(1.18, 1), depth: RING.high, bevel: 0.07, g: 60 }, { id: `or-s${i}-crust`, kind: 'extrude', material: ['wax', 'chalk', 'leaf'][i], channel: 2, tint: TINT.crust[i], pos: [x, y + SHEET / 2, z], rot: [-Math.PI / 2, 0, 0], outline: o, depth: SHEET, bevel: 0.012, g: 60 },
      { id: `or-s${i}-rim`, kind: 'tubes', smooth: 'a living rim grows in curves', material: 'chalk', channel: 3, tint: TINT.rim[i], paths: [[...o, o[0]].map(([u, v]) => [x + u, y + SHEET + 0.02, z - v])], thick: 0.034, g: 40 }, number(`or-s${i}-num`, i, [x - 0.24, y + 0.27, z + 0.02], 0.46)); });
  RING.at.forEach((a, i) => { const b = RING.at[(i + 1) % 3]; const d = [b[0] - a[0], b[1] - a[1]]; const len = Math.hypot(...d); const u = d.map((v) => v / len); const side = [-u[1], u[0]]; const out2 = i === 2 || i === 0 ? -0.34 : -0.34;
    const s = [a[0] + u[0] * 0.95 + side[0] * out2, a[1] + u[1] * 0.95 + side[1] * out2]; const n = len - 1.9; const h = 0.055; const poly = [[0, -h], [n - 0.26, -h], [n - 0.26, -0.15], [n, 0], [n - 0.26, 0.15], [n - 0.26, h], [0, h]].map(([p, q]) => [p * u[0] + q * u[1], -(p * u[1]) + q * u[0]]);
    out.push({ id: `or-a${i}-arrow`, kind: 'extrude', material: 'iron', channel: 2, tint: '#a9b4c0', pos: [s[0], TOP + 0.03, s[1]], rot: [-Math.PI / 2, 0, 0], outline: poly, depth: 0.05, bevel: 0.01, g: 40 }); });
  const near = Math.min(...RING.at.map(([x, z]) => Math.hypot(bx - x, bz - z))); const lift = near < RING.r * 1.2 ? RING.high + SHEET : (RING.high + SHEET) * clamp01(1 - (near - RING.r * 1.2) / 0.3); // up on a stone, down on the ground between
  out.push({ id: 'or-lead-marble', kind: 'spheres', material: 'brass', channel: 3, points: [[bx + 0.22, TOP + 0.17 + lift, bz + 0.12]], radius: 0.17, g: 40 });
  return out;
}, (l) => [note('brass marble: the lead · iron arrows: who covers whom', l, [0, TOP, 1.75])]);

// ---- the printed line --------------------------------------------------------------------------------------------------------------------
export const TURN = Object.freeze([T6[3] + 0.1, T6[3] + 1.4]);
const board = (q, h = 2.35) => [...ground(q, 3), slate(`${q}-slate`, 5, h, TOP + h / 2, -0.1), slab(`${q}-ledge`, [0, TOP + 0.05, 0.06], [5.1, 0.1, 0.3], { tint: '#6b5135', material: 'wood', g: 40 })];
const printedSet = set('pr', (l) => {
  const a = Math.PI * ease(ramp(l, ...TURN)); const y = -0.86; const r = 0.92; const right = a > Math.PI / 2; const at = (s) => [s * r * Math.cos(a), y + s * r * Math.sin(a) * 0.42]; const out = board('pr');
  out.push(txt('pr-as', 'printed', [-1.55, 0.05, 0.12], { h: 0.2 }), txt('pr-old', '1  2  3  1', [0.65, 0.05, 0.12], { h: 0.34 }));
  if (l > T6[3] + 1.5) out.push({ id: 'pr-strike', float: 'nailed on the slate', covers: 'the printed order is struck out', kind: 'bar', material: 'iron', channel: 2, tint: TINT.red, a: [-0.42, 0.02, 0.17], b: [lerp(-0.42, 1.72, ease(ramp(l, T6[3] + 1.5, T6[3] + 2.1))), 0.08, 0.17], thick: 0.03, g: 20 });
  if (l > T6[1] - 0.1) {
    for (const [id, s, tint] of [['alpha', -1, '#4c7f86'], ['beta', 1, '#8a6a2c']]) { const [x, yy] = at(s); out.push(slab(`pr-${id}-plate`, [x, yy, 0.07], [0.95, 0.42, 0.14], { tint, material: 'stone', g: 30, channel: 2 }), txt(`pr-${id}-t`, id === 'alpha' ? 'alpha' : 'beta', [x, yy, 0.27], { h: 0.24, ink: 'chalk' })); }
    out.push(txt('pr-minus', '-', [0, y, 0.14], { h: 0.36 }));
    if (l < TURN[0]) { if (l > T6[2] + 0.5) out.push(txt('pr-sign', `${V.num(V.AL, 1)} - ${V.BE}: below 0`, [0, y - 0.5, 0.12], { h: 0.22 })); } else if (right) out.push(txt('pr-sign', `${V.BE} - ${V.num(V.AL, 1)}: above 0`, [0, y - 0.5, 0.12], { h: 0.22, ink: 'gold' }));
  }
  if (l > T6[4]) out.push(txt('pr-ok', 'computed', [-1.55, -0.38, 0.12], { h: 0.2, ink: 'gold' }), txt('pr-new', '1  3  2  1', [0.65, -0.38, 0.12], { h: 0.34, ink: 'gold' }));
  return out;
}, (l) => [note(l < T6[4] ? 'a tie of growth between 3 and 1; 2 is the third' : 'the same paper has the line right on a later page', l, [0, TOP + 0.12, 0.5])]);

// ---- the strips --------------------------------------------------------------------------------------------------------------------------
export const STRIP = Object.freeze({ x: -2.0, unit: 0.0268, evenUnit: 0.4, gap: 0.37, z: -1.15 });
export const LAID = Object.freeze([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [T5[1] + 0.1 + 0.35 * i, T5[1] + 0.45 + 0.35 * i, T5[1] + 0.8 + 0.35 * i, T5[2], T5[2] + 0.4, T5[2] + 0.8, T5[3], T5[3] + 0.5][i]));
const strip = (q, i, who, len, unit, u, text) => { const z = STRIP.z + STRIP.gap * i; const w = Math.max(2 * EDGE + 0.02, len * unit * u); return [...tile(`${q}-r${i}`, who, [STRIP.x - 0.3, TOP, z], 0.15), txt(`${q}-r${i}-who`, String(who + 1), [STRIP.x - 0.62, TOP + 0.14, z], { h: 0.24 }),
  ...(u > 0 ? [slab(`${q}-r${i}-sand`, [STRIP.x + w / 2, TOP + 0.05, z], [w - 2 * EDGE, 0.1, 0.16], { tint: TINT.sand, material: 'earth', g: 60, channel: 2 })] : []), ...(u >= 1 ? [txt(`${q}-r${i}-len`, text, [STRIP.x + w + 0.1, TOP + 0.15, z], { h: 0.24, ink: 'gold', align: 'left' })] : [])]; };
const reignsSet = set('re', (l) => [...ground('re', 5), ...V.REIGNS.flatMap((v, i) => strip('re', i, V.RULERS[i], v, STRIP.unit, ease(ramp(l, LAID[i], LAID[i] + (i < 6 ? 0.9 : 1.6))), V.len(v)))],
  (l) => [note('units of the law\'s own time', l, [0, TOP, 1.72])]);
const EVENS = V.EVEN.reigns.slice(0, 8); const EVEN_WHO = V.EVEN.leaders.slice(1, 9);
const evenSet = set('ev', (l) => [...ground('ev', 5), ...EVENS.flatMap((v, i) => strip('ev', i, EVEN_WHO[i], v, STRIP.evenUnit, ease(ramp(l, T5[2] - 1.6 + 0.2 * i, T5[2] - 0.7 + 0.2 * i)), V.len(v)))],
  (l) => [note(l < T5[3] ? 'from the first turn on, as before' : 'the going round itself does not stop here either', l, [0, TOP, 1.72])]);

// ---- the shaft ---------------------------------------------------------------------------------------------------------------------------
export const SHAFT = Object.freeze({ x: -2.05, w: 4.1, top: 0.62, rung: 0.44, from: V.TRIP.down, to: V.TRIP.back });
export const shaftX = (t) => SHAFT.x + ((t - SHAFT.from) / (SHAFT.to - SHAFT.from)) * SHAFT.w;
export const shaftY = (log) => SHAFT.top + (log / Math.LN10 / 3) * SHAFT.rung;
export const shaftTime = (l) => (l < T6[3] ? lerp(V.TRIP.down, V.TRIP.turn, ramp(l, T6[1] + 0.2, T6[2] + 1.0)) : lerp(V.TRIP.turn, V.TRIP.back, ramp(l, T6[3] + 0.2, T6[4] + 1.4)));
const shaftSet = set('sh', (l) => {
  const t = shaftTime(l); const h = 3.1; const out = [...ground('sh', 3), slate('sh-slate', 4.95, h, TOP + h / 2, -0.1)];
  for (let i = 0; i <= 5; i += 1) out.push({ id: `sh-rung${i}-bar`, kind: 'bar', material: 'iron', channel: 1, tint: '#75808b', a: [SHAFT.x - 0.1, shaftY(-3 * i * Math.LN10), 0], b: [SHAFT.x + SHAFT.w + 0.1, shaftY(-3 * i * Math.LN10), 0], thick: 0.012, g: 30 });
  const mid = shaftX(V.TRIP.turn); const y = 0.93; const reign = (id, a, b, who) => [slab(`sh-${id}-bar`, [(a + b) / 2, y, 0.02], [b - a - 0.08, 0.26, 0.12], { tint: ['#a34a12', '#8c2b4c', '#5f6b87'][who], material: 'stone', g: 90, channel: 2 }), txt(`sh-${id}-t`, `${who + 1} rules`, [(a + b) / 2, y, 0.2], { h: 0.2 })];
  out.push(...reign('one', SHAFT.x, mid, 0)); if (l > T6[3] - 0.1) out.push(...reign('three', mid, SHAFT.x + SHAFT.w, 2));
  const n = Math.max(2, Math.ceil(((t - SHAFT.from) / (SHAFT.to - SHAFT.from)) * 60)); const line = range(n + 1).map((i) => { const s = lerp(SHAFT.from, t, i / n); return [Math.round(shaftX(s) * 1000) / 1000, Math.round(shaftY(V.MAIN.logAt(s)[1]) * 1000) / 1000, 0.05]; });
  if (t > SHAFT.from + 0.5) out.push({ id: 'sh-line-thread', kind: 'tubes', smooth: 'the size bends at the turn', material: 'thread', channel: 3, tint: TINT.rim[1], paths: [line], thick: 0.03, g: 120, float: 'a thread pinned on the slate' });
  const end = line.at(-1); out.push({ id: 'sh-bead-ball', kind: 'spheres', material: 'stone', channel: 3, tint: TINT.crust[1], points: [[end[0], end[1], 0.1]], radius: 0.1, g: 30, float: 'pinned on the slate' });
  if (l > T6[1] + 1.6) out.push(txt('sh-down', 'rate 1', [shaftX(V.TRIP.turn) - 1.0, shaftY(-10.4 * Math.LN10), 0.1], { h: 0.21 })); if (l > T6[3] + 2.2) out.push(txt('sh-up', 'rate .5', [mid + 1.75, shaftY(-10.4 * Math.LN10), 0.1], { h: 0.21 }));
  return out;
}, (l) => [note(l < T6[4] ? 'crust 2 on a scale of tens; the top rung is size 1' : 'a real crust cannot sink below one animal', l, [0, TOP + 0.3, 0.2])]);

// ---- the factor --------------------------------------------------------------------------------------------------------------------------
export const COLS = Object.freeze({ n: 11, x: -2.0, gap: 0.4, unit: 0.95 });
export const ratiosDrawn = () => V.farRatios().slice(0, COLS.n);
const factorSet = set('fa', (l) => {
  const y2 = TOP + V.FACTOR * COLS.unit; const out = [...ground('fa', 3)];
  ratiosDrawn().forEach((v, i) => { const at = i < 4 ? T5[1] + 0.1 + 0.45 * i : T5[1] + 1.7 + 0.18 * i; const u = i === 0 ? 1 : ease(ramp(l, at, at + 0.7)); if (u <= 0.02) return; const h = v * COLS.unit * u; const x = COLS.x + i * COLS.gap; out.push(slab(`fa-c${i}-col`, [x, TOP + (h - EDGE) / 2, 0], [0.24, h - EDGE, 0.26], { tint: TINT.sand, material: 'earth', g: i ? 40 : 100, channel: 2 })); if (u >= 1 && (i < 4 || i === COLS.n - 1)) out.push({ ...txt(`fa-c${i}-t`, i < 4 ? V.num(v) : V.num(v, 3), [x, TOP + 0.55 + (i % 2) * 0.3, 0.3], { h: 0.19 }), g: 80 }); });
  if (l > T5[2]) { const u = ease(ramp(l, T5[2], T5[2] + 1)); for (const s of [-1, 1]) out.push({ id: `fa-frame-post${s + 1}`, kind: 'bar', material: 'wood', channel: 1, a: [s * 2.35, TOP, 0.28], b: [s * 2.35, y2 + 0.1, 0.28], thick: 0.045, g: 20 }); out.push({ id: 'fa-frame-rod', kind: 'bar', material: 'brass', channel: 3, a: [-2.4, y2, 0.28], b: [lerp(-2.3, 2.4, u), y2, 0.28], thick: 0.03, g: 40 }); }
  if (l > T5[3] + 0.3) out.push(txt('fa-eq', '(2 - 1) / (1 - .5) = 2', [0, y2 + 0.32, 0.28], { h: 0.26, ink: 'gold' }));
  return out;
}, (l) => [note('sinking 1 for a time T is climbed at .5 in 2 T', l, [0, TOP + 0.12, 0.5], T5[2] + 0.5)]);

// ---- the hold ----------------------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ screw: 1, turns: 0, guess: 2 });
export const DIALS = Object.freeze([{ id: 'screw', label: 'Screw on crust 1', min: 0.4, max: 2.8, step: 0.3 }, { id: 'turns', label: 'Turns gone by', min: 0, max: 4, step: 1 }, { id: 'guess', label: 'Who leads next? (0: nobody)', min: 0, max: 3, step: 1 }].map(Object.freeze));
export const readout = (st) => { const v = V.holdView(st); return `turns gone by: ${v.past} · leader now: ${v.leader + 1}`; };
export const right = (st) => V.holdView(st).next + 1 === Math.round(st.guess);
export function judge(st) {
  const v = V.holdView(st); const g = Math.round(st.guess); const ok = right(st); const lead = v.leader + 1; const short = v.past < v.asked ? `At this setting only ${v.past === 1 ? '1 turn happens' : `${v.past} turns happen`}. ` : '';
  if (!ok && g === 0) return { won: false, say: `${short}You say nobody. But one crust still grows at the edge of ${lead}.` };
  if (!ok && g === lead) return { won: false, say: `${short}${lead} leads already. Who comes after it?` };
  if (!ok) return { won: false, say: `${short}You say ${g}. Not yet: at the edge of ${lead} another one takes over, or none.` };
  if (g === 0) return { won: true, say: `${short}Right: no crust grows at the edge of ${lead}. It stays.` };
  return { won: v.past >= 1, say: `${short}Right: ${g} covers ${lead}, and grows at its edge.${v.past >= 1 ? '' : ' Now let a turn go by, and name the next.'}` };
}
/** The stretch of the run that a state plays: up to just before the asked turn, or through it if the guess is right. */
export function holdTime(st, time) {
  const { run, past } = V.holdView(st); const ts = [0, ...run.turns.map((t) => t.t)]; const from = ts[past]; const to = ts[past + 1] ?? from + 40; const wait = lerp(from, to, past ? 0.45 : 0.1); if (!right(st) || time === undefined) return wait;
  const after = ts[past + 2] ?? to + 40; const end = to + 0.45 * (after - to); const u = clamp01((time % 9 - 1) / 5); return u < 0.75 ? lerp(wait, to, u / 0.75) : lerp(to, Math.max(end, to), (u - 0.75) / 0.25);
}
export function holdLayout(st, time) {
  const { run } = V.holdView(st); const t = holdTime(st, time); const x = run.at(t); const meet = meeting(run, t); const q = 'ch'; const g = Math.round(st.guess); const turn = Math.PI * 1.2 * (st.screw - 1); const sx = 2.45; const y = TOP + 0.62 - 0.12 * (st.screw - 1);
  return [...ground(q, 6), ...rock(q), ...mat(`${q}-mat`, x, meet), ...marks(`${q}-mat`, x, meet), ...sizes(q, x),
    { id: `${q}-screw-nut`, kind: 'slab', material: 'iron', channel: 1, pos: [sx, TOP + 0.17, 1.75], size: [0.42, 0.34, 0.42], g: 30 }, { id: `${q}-screw-stem`, kind: 'bar', material: 'brass', channel: 3, a: [sx, TOP + 0.3, 1.75], b: [sx, y, 1.75], thick: 0.07, g: 20 }, { id: `${q}-screw-wing`, kind: 'bar', material: 'brass', channel: 3, a: [sx - 0.26 * Math.cos(turn), y, 1.75 - 0.26 * Math.sin(turn)], b: [sx + 0.26 * Math.cos(turn), y, 1.75 + 0.26 * Math.sin(turn)], thick: 0.055, g: 20 },
    ...chip(`${q}-ask`, g ? g - 1 : null, g ? `next: ${g}` : 'nobody', [-2.15, 2.25], { w: 1.12, h: 0.24 })];
}
const chooseSet = set('ch', (l) => holdLayout(l < T4[1] ? HOLD_START : l < T4[2] ? { ...HOLD_START, guess: 2 } : { ...HOLD_START, guess: 3 }, l < T4[2] ? undefined : l - T4[2] + 0.2), (l) => [note('areas: parts of what each fills alone', l, [0.3, TOP + 0.5, 1.8])]);
export const HOLD = Object.freeze({
  id: 'choose', grains: true, start: HOLD_START, dials: DIALS, title: 'Who follows?', goal: 'Let one turn or more go by, then name the next leader. Then move the screw, and try to stop the ring.',
  judge, readout, layout: (state, prev, mixed, time) => holdLayout(state, time), labels: () => [],
  camera: { ...pose(VIEW.choose), phone: { look: PH.choose.look, span: PH.choose.span } },
});

// ---- what each word rests on ---------------------------------------------------------------------------------------------------------------
export const LINES = Object.freeze([['proved', 'the lead goes on changing', 'alpha < 1 < beta, sum 2 or more'], ['run', 'lengths, two sums', 'a run tests, it does not prove'], ['picture', 'crusts and places', 'the law has three numbers']]);
const testedSet = set('te', (l) => {
  const out = board('te', 2.45); LINES.forEach(([k, a, b], i) => { if (l < T5[i + 1] - 0.1) return; const y = 0.22 - i * 0.7; out.push(slab(`te-${k}-tag`, [-1.75, y, 0.02], [1.2, 0.36, 0.12], { tint: ['#8a6a2c', '#4c7f86', '#7a4a3a'][i], material: 'stone', g: 90, channel: 2 }), txt(`te-${k}-t`, k, [-1.75, y, 0.21], { h: 0.21 }), txt(`te-${k}-a`, a, [-1.0, y + 0.1, 0.1], { h: 0.2, align: 'left', ink: 'gold' }), txt(`te-${k}-b`, b, [-1.0, y - 0.19, 0.1], { h: 0.155, align: 'left' })); }); return out;
}, (l) => [note(l < T5[3] ? 'exactly equal sizes stay equal: the one exception' : 'a real crust cannot sink below one animal', l, [0, TOP + 0.12, 0.5])]);

export const SETS = Object.freeze({ pairs: pairsSet, stone: stoneSet, edge: edgeSet, rates: ratesSet, order: orderSet, printed: printedSet, reigns: reignsSet, shaft: shaftSet, factor: factorSet, even: evenSet, choose: chooseSet, tested: testedSet, coda: codaSet });
