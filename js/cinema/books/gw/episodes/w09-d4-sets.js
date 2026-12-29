/**
 * Dive w09d4: two rubber balloons under one plank, each fed by its own pump and leaking, each pressing the other through the plank; one balloon that opens its own
 * valve; six poles joined by slack cords, with a rail that leans them all. Laws: js/core/gw/opposites.js. How much air a balloon holds is the activity of a cell.
 */
import { B, set, room, note, say, from, field, axes, curve, slab, bar, lathe, ring, rails, bent, text, range, at, TOP, WALL, BRASS, IRON, HOT, clamp01 } from './w09-dives2-kit.js';
import * as V from './w09-dives2-values.js';

const { max, min, PI, sin, cos, asin, cbrt, sqrt } = Math; const RIGHT = '#e4574b'; const LEFT = '#3d8fe0'; const OAK = '#a9743f';
const TABLE = 0.12; const GAP = 0.95; const X = 1.1; export const tiltOf = (x, y) => 0.4 * (x - y); const across = (v) => 0.92 * cbrt(max(v, 0) / 0.44);
/** Height and width of a balloon that holds v under a gap: it keeps its air, so what it loses in height it gains in width. */
export function shape(v, gap) { const d = across(v); if (d < 0.2) return { h: 0.07, w: 0.34 }; const h = min(gap, 1.17 * d); return { h, w: sqrt((d * d * d) / h) }; }
const egg = (h, w) => range(17).map((i) => { const a = (PI * i) / 16; return [(w / 2) * sin(a), (h / 2) * (1 - cos(a))]; });
export const gapOf = (e, x, y) => GAP + X * sin(e * tiltOf(x, y));
function balloon(id, e, v, gap, tint, l, loss) {
  const { h, w } = shape(v, gap); const n = -e; return [lathe(`${id}-balloon`, at(e * X, TABLE, 0), egg(h, w), 'wax', tint, { channel: 3, g: 60 }), rails(`${id}-nozzle`, [[at(e * X, TABLE + 0.03, 0.1), at(e * (X - 0.62), TABLE + 0.03, 0.34)]], 0.028, 'brass', BRASS, { g: 6 }),
    ...(loss > 0.02 ? [{ id: `${id}-leak`, kind: 'spheres', material: 'ice', channel: 3, tint: '#ffffff', points: range(4).map((i) => { const u = (i / 4 + l * 0.8) % 1; return at(e * (X - 0.62) + n * 0.26 * u, TABLE + 0.04 + 0.08 * u, 0.36); }), radius: 0.014 + 0.05 * loss, g: 6, float: 'air that leaks from the nozzle' }] : [])];
}
/** A hand pump: its plunger beats as fast as the pump is strong; a held pump stands. */
function pump(id, e, beat, tint) {
  const x = e * 2.45; const y = 0.2 + 0.26 * (0.5 - 0.5 * cos(beat * 2 * PI)); return [lathe(`${id}-pump`, at(x, 0, 0), [[0, 0], [0.24, 0], [0.24, 0.05], [0.13, 0.06], [0.13, 0.86], [0, 0.86]], 'iron', tint, { g: 20 }), bar(`${id}-plunger`, at(x, 0.8, 0), at(x, 0.96 + y, 0), 0.028, 'iron', '#dfe6ea', { g: 6 }), bar(`${id}-grip`, at(x - 0.19, 0.96 + y, 0), at(x + 0.19, 0.96 + y, 0), 0.045, 'wood', '#3a2a1a', { g: 6 }), rails(`${id}-hose`, [[at(x - e * 0.1, 0.16, 0.1), at(e * (X + 0.13), 0.16, 0.06)]], 0.035, 'iron', '#20242a', { g: 8 })];
}
function plank(id, a) { const y = TABLE + GAP + 0.05; const end = (u) => at(u * cos(a), y - u * sin(a), 0); return [rails(`${id}-pivot`, [[at(0, 0, -0.16), at(0, y - 0.03, -0.16)], [at(0, 0, 0.16), at(0, y - 0.03, 0.16)], [at(0, y - 0.03, -0.2), at(0, y - 0.03, 0.2)]], 0.045, 'iron', IRON), { ...slab(`${id}-plank`, 'wood', OAK, at(0, y, 0), [3.5, 0.05, 0.62], { g: 60 }), rot: [0, 0, -a] }, ...[-1, 1].map((e) => slab(`${id}-table${e}`, 'wood', '#5b3f25', at(e * X, 0.06, 0.02), [1.25, 0.05, 1.05], { g: 18 }))].map((p) => p); }
const rig = (q, l, x, y, beats, loss = [0.8 * x, 0.8 * y]) => [...room(q, WALL), ...plank(`${q}-rig`, tiltOf(x, y)), ...balloon(`${q}-left`, -1, x, gapOf(1, x, y), LEFT, l, loss[0]), ...balloon(`${q}-right`, 1, y, gapOf(-1, x, y), RIGHT, l, loss[1]), ...pump(`${q}-left`, -1, beats[0], LEFT), ...pump(`${q}-right`, 1, beats[1], RIGHT)];
/** An iron hoop as large as the balloon was at rest. It stands before the balloon, so that it shows when the balloon outgrows it, and is a little smaller for being nearer. */
export const NEAR = 0.95;
const hoop = (id, v, gap) => { const { h, w } = shape(v, gap); const r = [(w / 2 + 0.02) * NEAR, (h / 2 + 0.02) * NEAR]; return bent(id, [range(33).map((i) => at(-X + r[0] * cos((i * PI) / 16), TABLE + h / 2 + r[1] * sin((i * PI) / 16), 0.42))], 0.026, 'iron', '#ffffff', 'a hoop bent round the resting balloon', { channel: 3, g: 24 }); };

// ---- the pair --------------------------------------------------------------------------------------------------------------------------------------------
export function pairAt(l) {
  const k = l < B[1] ? 0 : l < B[2] ? 1 : l < B[3] ? 2 : 3; if (k === 3) { const u = l - B[3]; const lead = V.rest(V.TIGHT, 1, 0); const first = V.pumped(V.TIGHT, 1, 0); const q = V.pumped(V.TIGHT, ...V.STUCK, lead); const t = u * 5; const early = u < 1.1; return { k, x: early ? V.at(first.X, t, first.h) : V.at(q.X, (u - 1.1) * 5, q.h), y: early ? 0 : V.at(q.Y, (u - 1.1) * 5, q.h), I: early ? [1, 0] : V.STUCK, beats: [l * 1, 0] }; }
  const I = k === 2 ? V.EQUAL : V.NEEDS; const r = V.pumped(V.PAIR, ...I, k === 2 ? V.rest(V.PAIR, ...V.NEEDS) : [0, 0]); const t = k === 2 ? (l - B[2] - 0.2) * 3 : max(0, l - 0.9) * (k ? 1.4 : 0.8); return { k, x: V.at(r.X, t, r.h), y: V.at(r.Y, t, r.h), I, beats: [l * I[0], l * I[1]] };
}
const pairSet = set('oa', (l) => { const q = 'oa'; const s = pairAt(l); const net = V.r2(Math.abs(Number(V.r2(s.x)) - Number(V.r2(s.y)))); const settled = l > B[s.k] + (s.k ? 2 : 3);
  return [...rig(q, l, s.x, s.y, s.beats), ...from(l, s.k ? B[s.k] : 3.4, [say(`${q}-w-0`, 'pump strength', 0), say(`${q}-w-1`, V.r1(s.I[0]), 0, { x: 0.55, ink: 'ice', align: 'center' }), say(`${q}-w-2`, V.r1(s.I[1]), 0, { x: 2, ink: 'rose', align: 'center' }), say(`${q}-w-3`, 'air held', 1.4), say(`${q}-w-4`, V.r2(s.x), 1.4, { x: 0.55, ink: 'ice', align: 'center' }), say(`${q}-w-5`, V.r2(s.y), 1.4, { x: 2, ink: 'rose', align: 'center' })]), ...(settled && s.k ? from(l, B[s.k] + 0.6, [say(`${q}-w-6`, 'difference', 2.8), say(`${q}-w-7`, net, 2.8, { x: 1.28, align: 'center', ink: 'gold' })]) : [])]; },
(l) => [note(l < B[3] ? 'left: a lack; right: plenty. Our balloons, his two cells' : 'another form of the law, tested by us', l)]);

// ---- relief ----------------------------------------------------------------------------------------------------------------------------------------------
const FIRST = Object.freeze([[B[1] + 0.2, 0], [B[1] + 2, V.ON - 0.02], [B[2], V.ON], [B[2] + 1.9, 7], [B[4], 13]]); const LAST = Object.freeze([[B[4] + 0.1, 0], [B[4] + 0.9, V.ON], [B[4] + 2.0, 8.5], [B[4] + 4.4, 13]]);
export function reliefAt(l) {
  const over = l >= B[4]; const r = V.course(over ? V.IDLE : 0, 0); const t = max(0, V.clock(l, over ? LAST : FIRST)); const pain = l > (over ? B[4] : B[1]) && t < V.ON; const start = l < B[1] ? V.pumped(V.PAIR, V.TONIC, 0) : null; const x = start ? V.at(start.X, max(0, l - 0.7) * 2.2, start.h) : V.at(r.X, t, r.h);
  return { over, t, pain, x, y: start ? 0 : V.at(r.Y, t, r.h), rest: V.rest(V.PAIR, V.TONIC, over ? V.IDLE : 0), hoop: l > 2.2 };
}
const reliefSet = set('ob', (l) => { const q = 'ob'; const s = reliefAt(l); const f = field(1); const T = 13; const r = V.course(s.over ? V.IDLE : 0, 0); const u = l < B[1] ? 0 : clamp01(s.t / T); const [rx, ry] = s.rest; const k = 0.9; const beat = l * V.TONIC;
  return [...rig(q, l, s.x, s.y, [beat, s.pain ? l * 3 : 0]), ...(s.hoop ? [hoop(`${q}-left-hoop`, rx, gapOf(1, rx, ry))] : []),
    ...from(l, 3.4, [say(`${q}-w-0`, l < B[3] ? 'air in the left balloon' : s.over ? 'over its rest: 80 of 80' : 'back: 80 of 80   over: 0 of 80', 0, { ink: l < B[3] ? 'ice' : 'gold' }), axes(`${q}-w-axes`, f), { id: `${q}-w-rest`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#f4f1e8', thick: 0.01, g: 12, paths: [[f.p(0, rx / k), f.p(1, rx / k)]] }, ...(u > 0 ? [{ id: `${q}-w-pain`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#ff9d8a', thick: 0.028, g: 10, paths: [[f.p(0, 0.03), f.p(max(0.01, min(u, V.ON / T)), 0.03)]] }] : []), ...curve(`${q}-w-x`, f, (v) => V.at(r.X, v * T, r.h) / k, u, { ink: 'ice' })])]; },
(l) => [note(l < B[2] ? 'white line and hoop: rest; red: the pain lasts' : l < B[4] ? 'our runs of his circuit; he claims no rise over rest' : 'a rise over rest needs more than two cells that inhibit', l)]);

// ---- the need that opens its valve -----------------------------------------------------------------------------------------------------------------------
const NEED = Object.freeze([[0.9, 0], [B[1], 3.4], [B[1] + 1.4, 8], [B[3], V.ACTS], [B[3] + 0.3, V.ACTS], [B[3] + 2.0, V.ACTS + 34], [B[3] + 4.4, V.ACTS + 45]]);
export function needAt(l) { const t = max(0, V.clock(l, NEED)); const s = V.need(t); const { h } = shape(s.n * 0.714, 9); return { t, ...s, h, a: asin((h - GAP) / X), valve: l < B[3] }; }
const SPAN = V.ACTS + 45; /** The act starts when the model's need has come to 0.275; there the plank meets the plunger. */
const TRIP = asin((shape(0.275 * 0.714, 9).h - GAP) / X);
const loopSet = set('oc', (l) => { const q = 'oc'; const s = needAt(l); const f = field(1); const u = clamp01(s.t / SPAN); const px = 1.45; const top = TABLE + GAP + 0.02 - px * sin(max(s.a, TRIP)); const open = s.f > 0.02; const puff = [at(px, 0.35, 0.16), at(px + 0.6, 0.5, 0.2)];
  return [...room(q, WALL), ...plank(`${q}-rig`, s.a), ...balloon(`${q}-left`, -1, s.n * 0.714, 9, LEFT, l, 0), ...pump(`${q}-left`, -1, l * 0.5, LEFT), rails(`${q}-duct`, [[at(-X, 0.14, 0.3), at(-0.3, 0.14, 0.42), at(px, 0.14, 0.42), at(px, 0.3, 0.1)]], 0.03, 'iron', '#20242a', { g: 14 }),
    ...(s.valve ? [lathe(`${q}-valve`, at(px, 0.09, 0), [[0, 0], [0.17, 0], [0.17, 0.5], [0.08, 0.58], [0, 0.58]], 'brass', BRASS, { g: 14 }), bar(`${q}-plunger`, at(px, 0.6, 0), at(px, top, 0), 0.035, 'iron', open ? '#35c46a' : HOT, { g: 8 })] : []),
    ...(s.valve && open ? [{ id: `${q}-act`, kind: 'spheres', material: 'ice', channel: 3, tint: '#ffffff', points: range(6).map((i) => { const w = (i / 6 + l * 0.9) % 1; return puff[0].map((v, d) => v + (puff[1][d] - v) * w); }), radius: 0.05, g: 8, float: 'air that the valve lets out' }] : []),
    ...from(l, 3.4, [say(`${q}-w-0`, 'need', 0, { ink: 'ice' }), ...(l > B[2] ? [say(`${q}-w-1`, `with the act ${V.r2(0.326)}`, 0, { x: -1.9, ink: 'gold' })] : []), ...(l > B[3] + 2 ? [say(`${q}-w-2`, `without ${V.r2(V.need(SPAN).n)}`, 0, { x: 0.95, ink: 'rose' })] : []), axes(`${q}-w-axes`, f), ...curve(`${q}-w-n`, f, (v) => V.need(v * SPAN).n, u, { ink: 'ice', n: 140 })])]; },
(l) => [note(l < B[2] ? 'our small model of his loop; the act: roam, find, eat' : 'one full balloon would be 1', l)]);

// ---- six relays ------------------------------------------------------------------------------------------------------------------------------------------
const HIGH = 1.45; const STEP = 0.74; const X0 = -1.95; const LEAN = 0.8; export const PEG = 0.62;
/** Strength at each pole: the pull runs along, a share u of the way; the rail leans them all by its own strength. */
export function polesAt(l) {
  const g = (a, b) => clamp01((l - a) / (b - a)); const rail = l < B[2] ? 0 : g(B[2] + 0.2, B[2] + 1.2); const [front, on] = l < B[2] ? [max(0, (l - 1.2) * 1.35), 1 - g(B[2] - 0.35, B[2])] : l < B[4] ? [0, 0] : [max(0, (l - B[4] - 0.1) * 3.6), 1]; const base = V.pulls(0, V.RAIL); const run = V.pulls(1, l < B[2] ? 0 : V.RAIL);
  return { rail, pulled: on > 0 && front > 0, s: run.map((v, i) => { const b = i ? base[i] * rail : 0; return b + (v - b) * clamp01(front - i) * on; }) };
}
const poleSet = set('od', (l) => { const q = 'od'; const s = polesAt(l); const foot = (i) => X0 + i * STEP; const tip = (i, y = HIGH) => at(foot(i) - y * sin(s.s[i] * LEAN), 0.12 + y * cos(s.s[i] * LEAN), 0); const shift = s.rail * PEG * sin(V.pulls(0, V.RAIL)[1] * LEAN); const off = (1 - s.rail) * 0.0;
  const cords = range(6).map((i) => { const [a, b] = [tip(i), tip(i + 1, HIGH * 0.9)]; const sag = max(0, V.SLACK - s.s[i]) * 1.25; return range(9).map((k) => { const u = k / 8; return a.map((v, d) => v + (b[d] - v) * u - (d === 1 ? sag * 4 * u * (1 - u) : 0)); }); });
  return [...room(q, WALL), slab(`${q}-beam`, 'wood', '#5b3f25', at(0.25, 0.05, 0), [5.4, 0.06, 0.4], { g: 30 }), ...range(7).map((i) => bar(`${q}-pole${i}`, at(foot(i), 0.1, 0), tip(i), 0.045, 'wood', i === 0 ? '#e8b04a' : i === 6 ? '#e4574b' : '#c99a62', { channel: 3, g: 14 })), bent(`${q}-cords`, cords, 0.014, 'thread', '#fff7df', 'slack cords hang in a curve', { g: 30 }),
    rails(`${q}-pull`, [[tip(0), at(-2.85, 0.12 + HIGH * 0.9, 0)]], s.pulled ? 0.026 : 0.012, 'thread', HOT, { g: 8 }), ...(s.pulled ? [{ id: `${q}-weight`, kind: 'spheres', material: 'stone', channel: 3, tint: HOT, points: [at(-2.85, 0.12 + HIGH * 0.9, 0)], radius: 0.1, g: 6, float: 'the hand that pulls the cord' }] : []),
    rails(`${q}-rail`, [[at(-2.75 - shift, 0.12 + PEG, 0.22), at(2.85 - shift, 0.12 + PEG, 0.22)], ...range(6).map((j) => [at(foot(j + 1) + 0.05 + off - shift, 0.12 + PEG, 0.22), at(foot(j + 1) + 0.05 + off - shift, 0.12 + PEG, -0.05)])], 0.026, 'iron', s.rail > 0 ? '#5fc7f2' : '#7b8790', { g: 24 }), rails(`${q}-guides`, [-2.45, 2.75].map((x) => [at(x, 0.1, 0.22), at(x, 0.12 + PEG, 0.22)]), 0.03, 'iron', IRON, { g: 8 }),
    ...from(l, B[1], [say(`${q}-w-0`, 'lean of the poles; slack takes 0.15', 0), ...s.s.slice(1).map((v, i) => say(`${q}-w-s${i}`, V.r2(v), 1.6, { x: -2.35 + i * 0.94, align: 'center', ink: v > V.SLACK ? 'gold' : v > 0.005 ? 'ice' : 'grey' })), ...(l > B[4] + 1.6 ? [say(`${q}-w-9`, 'helped, rail alone silent: 60 of 60', 3, { ink: 'gold' })] : l > B[1] && l < B[2] ? [say(`${q}-w-9`, 'without the rail', 3, { ink: 'grey' })] : [say(`${q}-w-9`, l < B[4] ? 'the rail alone' : 'rail and pull', 3, { ink: 'ice' })])])]; },
(l) => [note(l < B[2] ? 'poles for relays, slack for a threshold; our numbers' : 'his: a nucleus that wakes the whole field; ours: the rail', l)]);

export const SETS = Object.freeze({ pair: pairSet, relief: reliefSet, loop: loopSet, poles: poleSet });
