/**
 * Dive w01d2: a bakery. Ten small domed clay ovens on two brick steps, each with an arched mouth and fire inside (small movable clay ovens were made
 * and sold as wares, as in Devon and Cornwall); a wooden rack of four boards for twenty round loaves, cut on top; a peel leaning at the wall; a basket
 * on the floor for what is sold.
 *
 * THE LAW'S QUANTITIES: the trace z is the ovens, ten for z = 1, a part of an oven by the height of what still stands of it. The store S is the
 * loaves on the rack, twenty for S = 1, always within one loaf of the law. A loaf that leaves flies to the basket, a baked one comes from an oven.
 */
import { set, room, say, field, axes, curve, from, note, clamp01, range, TOP, lerp, T5 } from './w01-dkit.js';
import * as V from './w01-d2-values.js';

const { sin, cos, PI } = Math; const { N } = V;
export const G = Object.freeze({ x0: -2.62, step: 0.62, r: 0.255, low: 0.26, high: 0.9, zLow: 0.42, zHigh: -0.3, rack: [0.78, 2.72], boards: [0.34, 0.76, 1.18, 1.6], loaf: 0.145, basket: [0.5, 0, 0.42], hop: 0.36 });
const CLAY = '#b06a45'; const BRICK = '#7d4a38';
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 2, pos, profile, g: 40, ...o });
export const ovenAt = (i) => { const up = i >= 5; return [G.x0 + (i % 5) * G.step, TOP + (up ? G.high : G.low), up ? G.zHigh : G.zLow]; };
export const loafAt = (i) => { const b = Math.floor(i / 5); return [lerp(G.rack[0] + 0.2, G.rack[1] - 0.2, (i % 5) / 4), TOP + G.boards[b] + 0.022, 0]; };
const DOME_H = 0.37; const HEARTH = 0.06; const WALL = 0.05;
/** The dome's outline up to height h: whole, or cut off level and hollow, as an oven of clay is broken down from the crown. */
const dome = (h) => { const top = h > 0.99 * DOME_H; const rise = (v) => Math.asin(Math.min(1, v / DOME_H)); const arcTo = (n) => range(n).map((i) => { const a = (i / (n - 1)) * (top ? PI / 2 : rise(h)); return [G.r * cos(a), DOME_H * sin(a)]; }); return top ? arcTo(9) : [...arcTo(7), [Math.max(0.02, G.r * cos(rise(h)) - WALL), h], [Math.max(0.02, G.r - WALL), 0]]; };
/** The arch of the mouth, cut at height top. */
const arch = (w, h, top = 9) => [[-w, 0], [w, 0], ...range(9).map((i) => { const a = (i / 8) * PI; return [w * cos(a), Math.min(top, h - w + w * sin(a))]; })];
/** One oven, `part` of it still standing: the height of the wall. Its pale hearth stays when it is gone; a whole one burns. */
function oven(q, i, part) {
  const p = ovenAt(i); const y = p[1] + HEARTH; const id = `${q}-oven${i + 1}`; const base = lathe(`${id}-base`, p, [[0, 0], [G.r + 0.025, 0], [G.r + 0.025, HEARTH], [0, HEARTH]], 'chalk', { tint: '#b5a898', g: 14 }); if (part < 0.02) return [base];
  const h = DOME_H * part; const cutAt = Math.max(0.02, h - 0.004);
  const mouth = [{ id: `${id}-mouth`, kind: 'extrude', material: 'stone', channel: 2, tint: '#4a2a1d', pos: [p[0], y, p[2] + G.r - 0.02], outline: arch(0.13, 0.235, cutAt), depth: 0.07, bevel: 0, g: 12 }, ...(part > 0.72 ? [{ id: `${id}-fire`, kind: 'extrude', material: 'gold', channel: 2, tint: '#ff9a3c', pos: [p[0], y + 0.005, p[2] + G.r + 0.022], outline: arch(0.1, 0.19), depth: 0.02, bevel: 0, g: 14 }] : [])];
  return [base, lathe(`${id}-dome`, [p[0], y, p[2]], dome(h), 'earth', { tint: CLAY, g: 40 }), ...mouth];
}
export const ovens = (q, z) => range(V.OVENS).flatMap((i) => oven(q, i, clamp01(V.OVENS * z - i)));
const loaf = (id, pos, o = {}) => lathe(id, pos, [[0, 0], [0.09, 0], [G.loaf, 0.035], [G.loaf * 0.96, 0.075], [0.09, 0.125], [0, 0.14]], 'wax', { tint: '#d29a4e', channel: 3, g: 12, ...o });
const cut = (id, [x, y, z]) => ({ id, kind: 'bar', material: 'wax', channel: 3, tint: '#f3dcae', a: [x - 0.06, y + 0.125, z + 0.045], b: [x + 0.06, y + 0.125, z + 0.045], thick: 0.013, g: 4 });

function bakery(q) {
  const slab = (id, pos, size, material, tint, g = 60) => ({ id: `${q}-${id}`, kind: 'slab', material, channel: 1, tint, pos, size, g }); const [a, b] = G.rack; const w = 5 * G.step; const cx = G.x0 + 2 * G.step; const y = (h) => TOP + h; const tip = [0.47, y(1.72), -0.6];
  return [...room(q, { wall: '#7b6a5a', joint: '#54483d', bed: '#3a332c', course: 0.25 }),
    slab('step-front', [cx, y(G.low / 2), G.zLow], [w, G.low - 0.01, 0.66], 'stone', BRICK, 120), slab('step-back', [cx, y(G.high / 2), G.zHigh], [w, G.high - 0.01, 0.64], 'stone', BRICK, 160),
    ...[a, b].map((x, i) => slab(`rack-side${i}`, [x, y(0.96), 0], [0.05, 1.92, 0.36], 'wood', '#6e4a2b')), ...G.boards.map((h, i) => slab(`rack-board${i}`, [(a + b) / 2, y(h), 0], [b - a, 0.035, 0.36], 'wood', '#8a6238')),
    { id: `${q}-peel-handle`, kind: 'bar', material: 'wood', channel: 1, tint: '#c39a63', a: [0.47, y(0), -0.25], b: tip, thick: 0.02, g: 14 }, { id: `${q}-peel-blade`, kind: 'extrude', material: 'wood', channel: 1, tint: '#c39a63', pos: [0.47, y(1.8), -0.62], outline: [[-0.09, -0.16], [0.09, -0.16], [0.09, 0.1], [0, 0.17], [-0.09, 0.1]], depth: 0.02, bevel: 0, g: 16 },
    lathe(`${q}-basket-wall`, [G.basket[0], TOP, G.basket[2]], [[0, 0], [0.2, 0], [0.26, 0.24], [0.28, 0.25], [0.27, 0.27], [0.24, 0.25], [0.18, 0.03], [0, 0.03]], 'wood', { tint: '#b98d4f', channel: 1, g: 50 }),
  ];
}
/** From a place on the rack to the free space before it (0.42 to 1.22 forward, by lane), then to `far` in an arc; u from 0 at the rack to 1. */
const way = (p, far, u, lane, up) => { const out = [p[0], p[1] + 0.03, p[2] + 0.42 + 0.16 * lane]; if (u < 0.25) return p.map((v, d) => lerp(v, out[d], u / 0.25)); const w = (u - 0.25) / 0.75; return out.map((v, d) => lerp(v, far[d], w) + (d === 1 ? up * 4 * w * (1 - w) : 0)); };
const HAND = 'a loaf passed from hand to hand';
/** The rack at time t of a trade; rate: units of time a second of film. */
function shelf(q, tr, t, rate) {
  const long = G.hop * rate; const down = [G.basket[0], TOP + 0.06, G.basket[2]];
  return tr.loaves.flatMap((v, k) => {
    const id = `${q}-loaf${k + 1}`; const p = loafAt(v.place); if (t < v.from - long || t > v.to + long) return [];
    if (t < v.from) { const o = ovenAt((k * 3) % V.OVENS); return [loaf(`${id}-round`, way(p, [o[0], o[1] + 0.1, o[2] + G.r + 0.2], (v.from - t) / long, 3 + (k % 3), 0.55), { float: HAND })]; }
    if (t > v.to) return [loaf(`${id}-round`, way(p, down, (t - v.to) / long, k % 3, 0.22), { float: HAND })];
    return [loaf(`${id}-round`, p), cut(`${id}-cut`, p)];
  });
}
/** Film time to trade time: `pace` lists [film second, trade time] pairs, linear between them. */
export function clock(pace, l) { if (l <= pace[0][0]) return { t: pace[0][1], rate: 1 }; for (let i = 1; i < pace.length; i += 1) if (l <= pace[i][0]) { const [a, b] = [pace[i - 1], pace[i]]; const rate = (b[1] - a[1]) / (b[0] - a[0]); return { t: a[1] + rate * (l - a[0]), rate: rate || 1 }; } return { t: pace.at(-1)[1], rate: 1 }; }
const memo = (f) => { let v; return () => (v ??= f()); };
export const TRADE = { ask: memo(() => V.trade([{ long: 30, F: 0.15 }], V.steady(1, 0.15))), shelf: memo(() => V.trade([{ long: V.RUSH, F: 1 }, { long: V.REST, F: 0 }])), burst: memo(() => V.trade([{ long: V.RUSH, F: 1 }])), hard: memo(() => V.trade([{ long: V.RUSH, F: 2 }])), whose: memo(() => V.trade([{ long: V.RUSH, F: 1 }, { long: 12, F: 1 }], 1)) };
export const PACE = Object.freeze({
  ask: [[T5[2] + 0.1, 0], [17.6, 8]], oven: [[T5[1] + 0.2, 0], [T5[2] + 0.8, V.RUSH], [T5[3] - 0.4, V.RUSH], [T5[3] + 0.8, V.RUSH + V.REST]], shelf: [[T5[1] + 0.2, 0], [T5[2] + 0.8, V.RUSH], [T5[2] + 1.6, V.RUSH], [T5[3] + 0.8, V.RUSH + V.REST]],
  burst: [[0.6, 0], [T5[0] + 0.6, 0], [T5[2] - 0.4, V.RUSH]], hard: [[T5[3] - 1.2, 0], [T5[3] + 0.9, V.RUSH]], whose: [[0, 9], [17.6, 21]],
});
const shop = (q, name, l) => { const c = clock(PACE[name], l); const tr = TRADE[name](); return { c, tr, pieces: [...bakery(q), ...ovens(q, 1), ...shelf(q, tr, c.t, c.rate)] }; };

const askSet = set('as', (l) => { const q = 'as'; return [...shop(q, 'ask', l).pieces, ...from(l, 0, say(`${q}-w-1`, 'ovens: the trace z       10', 0)), ...from(l, T5[1], say(`${q}-w-2`, 'loaves: the store S      20', 1)), ...from(l, T5[2], say(`${q}-w-3`, 'orders: the signal F', 2, { ink: 'ice' })), ...from(l, T5[4], say(`${q}-w-4`, 'who pays?', 4, { ink: 'gold' }))]; },
  (l) => [note(l < T5[2] ? 'our picture: z = 1 is ten ovens, a store of 1 is twenty loaves' : 'to speak, a contact gives off transmitter: an order is one part of it', l)]);

const TAU = V.RUSH + V.REST;
const ovenSet = set('ov', (l) => { const q = 'ov'; const c = clock(PACE.oven, l); const z = (t) => V.fromTrace(1, 1, Math.min(t, V.RUSH)); const f = field(3); return [...bakery(q), ...ovens(q, z(c.t)), ...shelf(q, V.trade([{ long: 1, F: 0 }]), 0, 1), ...from(l, T5[1], [say(`${q}-w-1`, 'dz/dt = -k F z', 0), say(`${q}-w-2`, 'z = z0 e^(-k F t)', 1, { ink: 'gold' }), axes(`${q}-w-axes`, f), ...curve(`${q}-w-z`, f, (u) => z(u * TAU) * 0.95, c.t / TAU, { ink: 'rose' })]), ...from(l, T5[2], say(`${q}-w-3`, `after the rush: ${N.ovens} of 10 ovens`, 2, { ink: 'rose' }))]; },
  (l) => [note(l < T5[4] ? `our run: k = ${V.RATES.k}, F = 1 for ten units, no threshold, nobody answers` : 'its reason, p. 351: use would undo what had been learned', l)]);

const shelfSet = set('sh', (l) => { const q = 'sh'; const { c, tr, pieces } = shop(q, 'shelf', l); const f = field(3); const fixed = l >= T5[4]; return [...pieces, ...from(l, T5[1], [say(`${q}-w-1`, 'dS/dt = m (z - S) - k F S', 0), axes(`${q}-w-axes`, f), ...curve(`${q}-w-z`, f, () => 0.95, c.t / TAU, { ink: 'gold' }), ...curve(`${q}-w-s`, f, (u) => tr.at(u * TAU).S * 0.95, c.t / TAU, { ink: 'ice' })]), ...from(l, T5[2], say(`${q}-w-3`, 'ovens', 2, { ink: 'gold' })), ...from(l, T5[2], say(`${q}-w-4`, 'loaves', 2, { x: -1.7, ink: 'ice' })), ...(fixed ? from(l, T5[4], say(`${q}-w-2`, 'S -> m z/(m + k F)', 1, { ink: 'ice' })) : [])]; },
  (l) => [note(l < T5[4] ? `our run: the same k and F; the ovens refill at m = ${V.RATES.m}` : 'm z drives it up; the full shelf and the orders bring it down', l)]);

const TOPW = 16; const wide = field(2);
const burstSet = set('bu', (l) => { const q = 'bu'; const hard = l >= PACE.hard[0][0]; const { c, tr, pieces } = shop(q, hard ? 'hard' : 'burst', l); const W = (t, r, F) => (V.LOAVES * V.sent(r.at(t).S, F)) / TOPW; const one = hard ? 1 : c.t / V.RUSH;
  return [...pieces, ...from(l, 0, [axes(`${q}-w-axes`, wide), say(`${q}-w-1`, 'loaves sent a unit', 0), ...curve(`${q}-w-one`, wide, (u) => W(u * V.RUSH, TRADE.burst(), 1), one, { ink: 'ice' }), ...(hard ? curve(`${q}-w-two`, wide, (u) => W(u * V.RUSH, tr, 2), c.t / V.RUSH, { ink: 'rose' }) : [])]), ...from(l, T5[2], say(`${q}-w-2`, 'first/last = (m + k F)/m', 1, { ink: 'gold' })), ...from(l, T5[4], curve(`${q}-w-top`, wide, () => (V.LOAVES * V.RATES.m) / TOPW, 1, { ink: 'gold', thick: 0.01 }))]; },
  (l) => [note(l < T5[3] ? 'blue: our run at F = 1, from a full shelf' : l < T5[4] ? 'red: twice the signal, again from a full shelf' : 'gold line: m z, all that ten ovens can bake', l)]);

const ROWS = [['1964 p.124: supposed, from the trace', 'rose'], ['1964 p.293: stated, from a store', 'ice'], ['1969 p.351: stated, from the store', 'ice'], ['1969, elsewhere: offered, fades by use', 'grey']];
const whoseSet = set('wh', (l) => { const q = 'wh'; return [...shop(q, 'whose', l).pieces, ...ROWS.flatMap(([s, ink], i) => from(l, i ? T5[i] : 0, say(`${q}-w-${i}`, s, i, { ink })))]; },
  (l) => [note(l < T5[2] ? 'the other reading there: the trace makes the stuff, and use spares it' : l < T5[3] ? 'there a rush may also add ovens: when the receiver answers' : l < T5[4] ? 'there it is forgetting, not stuff taken; neither paper names the other' : 'other causes are known too: closed calcium channels, tired receptors', l)]);

export const SETS = Object.freeze({ ask: askSet, oven: ovenSet, shelf: shelfSet, burst: burstSet, whose: whoseSet });
