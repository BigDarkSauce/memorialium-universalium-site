/**
 * Dive w06d2: glass jars on a table, filled with layers of coloured sand. One layer is what one wrong word took from a link; orange for the words after,
 * blue for the words before. The jars of one scene share one scale, so equal levels are equal rivals.
 */
import { set, room, note, bar, lathe, slate, across, range, from, axes, curve, TOP, T4 } from './w03-dkit.js';
import { field, clamp01 } from './w01-dkit.js';
import { go, table, edge, TABLE } from './w06-dives-kit.js';
import * as V from './w06-dives-values.js';

const ROOM = { wall: '#656a63', joint: '#454a43', bed: '#33362f' }; const { min, max } = Math;
export const TINT = Object.freeze({ first: Object.freeze(['#e8792b', '#f6c27a', '#b9521a', '#fbe3bd']), last: Object.freeze(['#2f74c4', '#9ccbf2', '#1d4f8f', '#d6ebfb']) });
/** A jar with its layers from the foot up; `full` 0..1 is how much of the sand has been poured. */
export function jar(id, x, layers, tints, { r = 0.5, H = 1.5, scale, full = 1, pouring = false }) {
  const y0 = TOP + TABLE; const all = layers.reduce((a, b) => a + b, 0); let left = all * full; let y = y0 + 0.035;
  const sand = layers.flatMap((v, i) => { const h = min(v, max(0, left)) * scale; left -= v; const at = y; y += h; return h > 0.004 ? [lathe(`${id}-layer${i}`, [x, at, 0], [[0, 0], [r - 0.05, 0], [r - 0.05, h], [0, h]], 'earth', tints[i], { g: 30 })] : []; });
  return [...sand, lathe(`${id}-foot`, [x, y0, 0], [[0, 0.004], [r - 0.015, 0.004], [r - 0.015, 0.032], [0, 0.032]], 'glass', '#a9c6cf', { g: 10 }), lathe(`${id}-glass`, [x, y0, 0], [[0, 0], [r, 0], [r, H - 0.08], [r * 0.92, H], [r * 0.86, H], [r * 0.92, H - 0.1], [r - 0.03, 0.03], [0, 0.03]], 'glass', '#dcebf0', { alpha: 0.26, g: 24 }),
    ...(pouring ? [bar(`${id}-stream`, [x, y0 + H + 0.2, 0], [x, y, 0], 0.035, 'earth', '#d9b47c', { channel: 3, float: 'sand falling into the jar' })] : [])];
}
const pour = (l, a, b) => ({ full: go(l, a, b), pouring: l > a && l < b });

const layerSet = set('sl', (l) => { const q = 'sl'; const s = V.STATIONS()[0]; const o = { r: 0.62, H: 1.6, scale: 5.7 }; const row = (a) => a.map((v) => V.r3(v).slice(1)).join(' ');
  return [...room(q, ROOM), ...table(q, 4.6, 1.2), ...jar(`${q}-first`, -1.15, s.first, TINT.first, { ...o, ...pour(l, 0.9, T4[1] + 0.8) }), ...jar(`${q}-last`, 1.15, s.last, TINT.last, { ...o, ...pour(l, T4[2] - 0.2, T4[2] + 1.0) }), edge(`${q}-first-name`, 'first link', -1.15, '#ffffff', 1.2), edge(`${q}-last-name`, 'last link', 1.15, '#ffffff', 1.2),
    ...slate(q, l, [['a layer = what one wrong word took', 0, 'chalk'], [`first   ${row(s.first)}  = ${V.r3(s.h).slice(1)}`, T4[1], 'rose'], [`last    ${row(s.last)}  = ${V.r3(s.g).slice(1)}`, T4[2], 'ice'], [`first link / last link = ${V.r3(s.ratio)}`, T4[3], 'gold']])]; },
  (l) => [note(l < T4[1] ? 'a likeness of ours; six words, the setting of 1971' : l < T4[3] ? `each blue layer is ${V.r3(V.STATIONS()[0].last[0] / V.STATIONS()[0].first[0])} times its orange partner` : 'proved for a long rest and slow learning', l)]);

export const AT = Object.freeze([-2.25, -0.75, 0.75, 2.25]); export const POUR = Object.freeze([[0.4, 1.6], [T4[1], T4[1] + 0.9], [T4[2], T4[2] + 0.8], [T4[3], T4[3] + 0.6]]);
const crossSet = set('sc', (l) => { const q = 'sc'; const S = V.STATIONS(); const col = (id, words, n, ink) => words.flatMap((t, i) => across(q, `${id}${i}-`, l, i ? T4[i] : 0, [t], [AT[i] + (i ? 0.12 : 0.25)], n, ink));
  return [...room(q, ROOM), ...table(q), ...S.flatMap((s, i) => ['first', 'last'].flatMap((k, j) => jar(`${q}-s${i}-${k}`, AT[i] + (j ? 0.33 : -0.33), s[k], TINT[k], { r: 0.3, H: 1.45, scale: 5.3, ...pour(l, ...POUR[i]) }))), ...S.map((s, i) => edge(`${q}-s${i}-name`, i ? V.r3(s.G) : '0', AT[i])),
    ...slate(q, l, [['orange: first link    blue: last link', 0, 'chalk']]), ...col('h', S.map((s) => V.r3(s.h)), 1, 'rose'), ...col('g', S.map((s) => V.r3(s.g)), 2, 'ice'), ...across(q, 'rn', l, T4[1], ['first link / last link'], [0], 3, 'grey'), ...col('r', S.map((s) => V.r3(s.ratio)), 4, 'gold')]; },
  (l) => [note(l < T4[1] ? 'on the edge: the threshold, beside a trace that peaks at 0.351' : l < T4[2] ? 'first: words far ahead drop out; last: every word before is cut a little' : l < T4[3] ? 'the largest of 119 thresholds tried; the paper drew ten words' : 'six words, our numbers; more words, a larger lead', l)]);

/** Scene 3: one threshold sweeps up; the jars follow and the curve is drawn. */
export const sweepAt = (l) => (l < T4[2] ? go(l, 0.6, T4[2] - 0.6) : 1 - (1 - V.BEST() / V.TOP_G) * go(l, T4[2] + 0.2, T4[2] + 2.0));
const openSet = set('so', (l) => { const q = 'so'; const u = sweepAt(l); const s = V.swept(u); const f = field(2, -2.45, 2.45); const v = (r) => (r - 0.94) / 0.1; const o = { r: 0.5, H: 1.5, scale: 5.7 }; const far = l < T4[2] ? u : 1; const at = f.p(u, clamp01(v(s.ratio)));
  return [...room(q, ROOM), ...table(q, 4.6, 1.2), ...jar(`${q}-first`, -1.15, s.first, TINT.first, o), ...jar(`${q}-last`, 1.15, s.last, TINT.last, o), edge(`${q}-first-name`, 'first', -1.15, '#ffffff', 1.2), edge(`${q}-last-name`, 'last', 1.15, '#ffffff', 1.2), edge(`${q}-now-name`, `at ${V.r3(s.G)}`, 0, '#ffd95e', 1.2),
    ...across(q, 'tt', l, 0, ['first / last, as the threshold rises'], [0], 0, 'grey'), ...from(l, 0, [axes(`${q}-w-axes`, f), { id: `${q}-w-even`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: '#aab4bc', thick: 0.007, g: 14, paths: range(12).map((i) => [f.p(i / 12, v(1)), f.p((i + 0.5) / 12, v(1))]) }]), ...from(l, 0, curve(`${q}-w-curve`, f, (x) => v(V.swept(x).ratio), far, { ink: 'gold' })),
    ...from(l, 0, [{ id: `${q}-w-dot`, kind: 'spheres', material: 'gold', channel: 3, tint: '#fff2a8', radius: 0.05, g: 8, points: [at] }])]; },
  (l) => [note(l < T4[1] ? 'dashed line: first and last link equal; six words' : l < T4[2] ? 'the printed proof lets it turn at most once; we found up to seven turns' : l < T4[3] ? '3 fadings, 4 lengths, 3 sizes of input; flat pulses' : '0.002 and 0.004 as printed, if the pulse has height 1', l)]);

export const SETS = Object.freeze({ layers: layerSet, cross: crossSet, open: openSet });
