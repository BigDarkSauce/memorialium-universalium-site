/**
 * Dive w06d1: a table. First two racks of matches, struck one after another. Then painted wooden blocks, as high as what two words have met: gold for the right
 * link, blue for the words before, orange for the words after. Blocks of one scene share one scale.
 */
import { set, room, note, slab, bar, lathe, slate, across, range, TOP, T4, T5 } from './w03-dkit.js';
import { go, table, edge, pile, block, TABLE, PAINT } from './w06-dives-kit.js';
import * as V from './w06-dives-values.js';

const ROOM = { wall: '#6a625c', joint: '#4a433e', bed: '#35302c' }; const { min, sin } = Math;

/** Scene 1: rack one holds eight matches, struck quickly; rack two holds four, struck slowly. */
export const RACK = Object.freeze({ quick: Object.freeze({ n: 8, from: 1.2, pace: V.PACE.quick, x: -2.55, step: 0.42 }), slow: Object.freeze({ n: 4, from: 7.4, pace: V.PACE.slow, x: 1.2, step: 0.45 }) });
export const lit = (l, k) => range(RACK[k].n).filter((i) => { const t = l - RACK[k].from - i * RACK[k].pace; return t >= 0 && t < V.SPAN; });
function match(id, x, t, l) {
  const foot = TOP + TABLE; const full = 1.15; const u = go(t, 0, V.SPAN); const y = foot + full - 0.72 * u; const on = t >= 0 && t < V.SPAN; const k = on ? min(1, t / 0.15, (V.SPAN - t) / 0.2) : 0; const f = 1 + 0.06 * sin(l * 17 + x * 9);
  return [bar(`${id}-stick`, [x, foot, 0], [x, y, 0], 0.036, 'wood', '#e3c48f', { g: 14 }), ...(u > 0.02 ? [bar(`${id}-char`, [x, y, 0], [x + 0.05 * u, y + 0.3 * u, 0], 0.022, 'wood', '#17120f', { g: 8 })] : [lathe(`${id}-head`, [x, foot + full - 0.03, 0], [[0, 0], [0.05, 0.02], [0.062, 0.08], [0.045, 0.14], [0, 0.16]], 'wax', '#c4302b', { g: 12 })]),
    ...(k > 0 ? [lathe(`${id}-flame`, [x, y - 0.06, 0.03], [[0, 0], [0.07, 0.05], [0.095, 0.14], [0.06, 0.27], [0.02, 0.39], [0, 0.44]].map(([r, h]) => [r * k, h * k * f]), 'wax', '#ff9a1f', { channel: 3, g: 26 }), lathe(`${id}-core`, [x, y - 0.03, 0.12], [[0, 0], [0.036, 0.04], [0.045, 0.1], [0.02, 0.2], [0, 0.24]].map(([r, h]) => [r * k, h * k * f]), 'wax', '#fff2a8', { channel: 3, g: 12, float: 'the bright heart of the flame' })] : [])];
}
const matchSet = set('sm', (l) => { const q = 'sm'; const w = l < T5[2] ? 'quick' : 'slow'; const n = lit(l, w).length;
  return [...room(q, ROOM), ...table(q), ...['quick', 'slow'].flatMap((k) => { const r = RACK[k]; return [...range(r.n).flatMap((i) => [...match(`${q}-${k}-match${i}`, r.x + i * r.step, l - r.from - i * r.pace, l), edge(`${q}-${k}-name${i}`, String(i + 1), r.x + i * r.step)])]; }),
    ...slate(q, l, [[w === 'quick' ? `struck quickly     burning now  ${n}` : `struck slowly      burning now  ${n}`, 0, 'ice'], ['burning time / pace', T5[1], 'chalk'], [`quick   ${V.r2(V.SPAN / V.PACE.quick)}     3 or 4 burn`, T5[1], 'gold'], [`slow    ${V.r2(V.SPAN / V.PACE.slow)}     1 or 2 burn`, T5[2], 'gold'], ['quick: many rivals    slow: no meeting', T5[4], 'rose']])]; },
  (l) => [note(l < T5[3] ? 'a likeness of ours: a match burns while its trace is above the threshold' : l < T5[4] ? 'before the first and after the last word the count is smaller' : 'the paper argues it; both extremes can teach badly', l)]);

/** Scene 2: word four and the seven others. */
export const MEET = Object.freeze({ scale: 21, w: 0.5, x: (word) => -2.45 + 0.7 * (word - 1) }); const setAt = (d) => (d < 0 ? 0.7 + 0.35 * (d + 3) : d === 1 ? 1.9 : 2.0 + 0.3 * d);
const meetSet = set('sf', (l) => { const q = 'sf'; const M = V.MEET(); const v = (word) => V.r4(M[word - 1].v); const kind = (b) => (b.d === 1 ? 'right' : b.d < 0 ? 'past' : 'future'); const pair = l > T5[3] && l < T5[4]; const y = TOP + TABLE + M[2].v * MEET.scale;
  return [...room(q, ROOM), ...table(q), ...M.flatMap((b, i) => (b ? [...block(`${q}-word${i + 1}-block`, MEET.x(i + 1), 0, b.v * MEET.scale, MEET.w, PAINT[kind(b)], l, setAt(b.d)), edge(`${q}-word${i + 1}-name`, String(i + 1), MEET.x(i + 1))] : [slab(`${q}-word4-plate`, 'stone', '#efe9da', [MEET.x(4), TOP + TABLE + 0.03, 0], [0.56, 0.06, 0.56]), edge(`${q}-word4-name`, '4', MEET.x(4), '#ffd95e')])),
    ...(pair ? [bar(`${q}-level-rod`, [MEET.x(3) - 0.2, y + 0.03, 0.27], [MEET.x(7) + 0.2, y + 0.03, 0.27], 0.018, 'brass', '#ffe9a0', { channel: 3, float: 'a level laid across two blocks and before the others' })] : []),
    ...slate(q, l, [['block = trace of 4 meets trace of k', 0, 'ice'], [`right link  4 to 5  ${v(5)}`, T5[1], 'gold'], [`after    6 ${v(6)}  7 ${v(7)}  8 ${v(8)}`, T5[2], 'rose'], [`before   3 ${v(3)}  2 ${v(2)}  1 ${v(1)}`, T5[3], 'ice'], ['y = (1/7 + gold) / (1 + all blocks)', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'our numbers: eight words, the setting of 1969, after a long rest' : l < T5[4] ? 'exact for these laws: slow learning, an even beat, no threshold' : 'y: the strength of link four to five, by the law of 1969', l)]);

/** Scenes 3 and 4: the rivals of the six links of a list of seven. */
export const PILE = Object.freeze({ scale: 14.5, w: 0.6, x: (i) => -2.35 + 0.94 * i });
const rampSet = set('sr', (l) => { const q = 'sr'; const y = V.STRENGTH(); const xs = range(6).map((i) => -1.0 + i * 0.68);
  return [...room(q, ROOM), ...table(q), ...V.PILES().flatMap((p, i) => [...pile(`${q}-link${i + 1}`, PILE.x(i), [...p.past.map((b, k) => ({ v: b.v, tint: k % 2 ? '#2f6cb4' : PAINT.past, at: 0.6 + 0.22 * i + 0.12 * k })), ...p.future.map((b, k) => ({ v: b.v, tint: k % 2 ? '#c4601c' : PAINT.future, at: T5[2] + 0.05 + 0.16 * i + 0.1 * k }))], PILE.scale, PILE.w, l), edge(`${q}-link${i + 1}-name`, String(i + 1), PILE.x(i))]),
    ...slate(q, l, [['blue     what the words before took', 0, 'ice'], ['orange   what the words after took', T5[2], 'rose'], ['a higher pile is a weaker link', T5[3], 'chalk']]), ...across(q, 'ln', l, T5[4], ['link'], [-2.3], 3, 'grey'), ...across(q, 'ls', l, T5[4], ['strength'], [-2.02], 4, 'grey'), ...across(q, 'lk', l, T5[4], range(6).map((i) => String(i + 1)), xs, 3, 'chalk'), ...across(q, 'lv', l, T5[4], y.map((v) => V.r3(v).slice(1)), xs, 4, 'gold')]; },
  (l) => [note(l < T5[2] ? 'numbers on the edge: the links; piles drawn at their final height' : l < T5[4] ? 'seven words, six links, one scale for every block' : 'our numbers; for a longer pause the paper gives the same order', l)]);
/** Pairs side by side: links 1 and 5, 2 and 4, then 3, then 6. */
export const PLACE = Object.freeze([[1, -2.5], [5, -1.84], [2, -0.86], [4, -0.2], [3, 0.98], [6, 2.2]]); const START = Object.freeze({ 1: 0.6, 5: 0.6, 2: T4[1] + 0.1, 4: T4[1] + 0.1, 3: 0.6, 6: 0.6 });
const mirrorSet = set('sb', (l) => { const q = 'sb'; const y = V.STRENGTH(); const s = (i) => V.r4(y[i - 1]);
  return [...room(q, ROOM), ...table(q), ...PLACE.flatMap(([i, x]) => [...pile(`${q}-link${i}`, x, V.sorted(i - 1).map((b, k) => ({ v: b.v, tint: b.past ? (k % 2 ? '#2f6cb4' : PAINT.past) : (k % 2 ? '#c4601c' : PAINT.future), at: START[i] + 0.2 * k })), PILE.scale, PILE.w, l), edge(`${q}-link${i}-name`, String(i), x)]),
    ...slate(q, l, [[`links 1 and 5     both ${s(1)}`, 0, 'gold'], [`links 2 and 4     both ${s(2)}`, T4[1], 'gold'], [`link 3   ${s(3)}     link 6   ${s(6)}`, T4[2], 'ice'], ['no threshold: the end is stronger', T4[3], 'rose']])]; },
  (l) => [note(l < T4[2] ? 'height counts, not colour: before or after makes no difference' : l < T4[3] ? 'without a threshold, all links but the last pair up like this' : 'recall curves show a strong beginning; this bare model needs a threshold', l)]);

/** Scene 5: the first link's rivals in a list of six, while it runs. m is the word just heard. */
export const heard = (l) => (l < T4[1] + 0.1 ? 2 : l < T4[2] ? 3 : l < T4[2] + 0.9 ? 4 : l < T4[3] ? 5 : 7); export const SLIPS = Object.freeze({ scale: 56, x: Object.freeze({ printed: -1.35, whole: 1.35 }) });
const slipSet = set('sx', (l) => { const q = 'sx'; const m = heard(l); const all = V.GIVES(m); const from = m === 3 ? T4[1] + 0.1 : m === 4 ? T4[2] : m === 5 ? T4[2] + 0.9 : T4[3]; const xs = [-0.55, 0.45, 1.45, 2.4]; const row = (k) => [3, 4, 5, 7].map((n) => V.r4(V.FIELD(n)[k]).slice(1)); const at = [T4[1], T4[2], T4[2] + 0.9, T4[3]];
  const stack = (id, x, list) => pile(id, x, list.map((b) => ({ v: b.v, tint: b.k === m ? PAINT.latest : b.k % 2 ? PAINT.future : '#c4601c', at: b.k === m ? from : null })), SLIPS.scale, 1.0, l);
  return [...room(q, ROOM), ...table(q), ...['printed', 'whole'].flatMap((k) => [slab(`${q}-${k}-tray`, 'stone', '#d8d2c2', [SLIPS.x[k], TOP + TABLE - 0.005 + 0.012, 0], [1.4, 0.024, 0.7]), ...stack(`${q}-${k}`, SLIPS.x[k], k === 'printed' ? all.filter((b) => b.k < m || m > 6) : all), edge(`${q}-${k}-name`, k === 'printed' ? 'as printed' : 'as it is', SLIPS.x[k])]),
    ...across(q, 'th', l, T4[1], ['after word'], [-1.98], 0, 'grey'), ...across(q, 'tp', l, T4[1], ['printed'], [-1.98], 1, 'rose'), ...across(q, 'tw', l, T4[1], ['whole'], [-1.98], 2, 'gold'), ...[['th', ['3', '4', '5', 'end'], 0, 'chalk'], ['tp', row('printed'), 1, 'rose'], ['tw', row('whole'), 2, 'gold']].flatMap(([id, words, n, ink]) => words.flatMap((t, i) => across(q, `${id}${i}-`, l, at[i], [t], [xs[i]], n, ink)))]; },
  (l) => [note(l < T4[1] ? 'the first link of a list of six; our setting, fading 1' : l < T4[3] ? 'red: the word just heard; each sum checked by integration' : 'its results use the times before word three or after the list', l)]);

export const SETS = Object.freeze({ matches: matchSet, meeting: meetSet, ramps: rampSet, mirror: mirrorSet, slip: slipSet });
