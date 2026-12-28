/** Film w05 (book gw): the scale and its jars, the one window, the hold and the coda. */
import { meanCurve } from '../../../../core/gw/averages.js';
import { balance, jar, lantern } from '../../../../core/cinema/props.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { set, ease, lerp, floor, txt, range, TOP, slab, field, ticks, crowd, placeOf, pane, meanPrints, slopeSoFar, walker, track, printsOf, TINTS, xOf } from './w05-kit.js';
import { T4, T5, T6, VIEW } from './w05-play.js';
import { pose } from './w01-play.js';
import { knows, trials } from './w05-sets.js';
import * as V from './w05-values.js';

const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 1, pos, profile, g: 60, ...o });

// ================================================ scale and jars =========================================================================
const PIVOT = Object.freeze([0, TOP + 1.42, 0]); const POT = Object.freeze({ r: 0.145, h: 0.56 });
/** Where jar k of four stands in the left pan; the taught one is the last, on the right. */
export const jarAt = (floorOf, k) => [floorOf[0] + (k - 1.5) * 0.33, floorOf[1] + 0.02, floorOf[2] + 0.06];
/** The beam swings a little when a new answer is put on it, and comes to rest level: the two pans weigh the same every time. */
export const swing = (l, at) => at.reduce((s, a) => s + (l > a && l < a + 1.6 ? 0.05 * Math.sin((l - a) * 7) * (1 - (l - a) / 1.6) ** 2 : 0), 0);
const WEIGHT = [[0, 0], [0.2, 0], [0.2, 0.3], [0.12, 0.35], [0.05, 0.37], [0.05, 0.42], [0.09, 0.45], [0.09, 0.5], [0, 0.52]];
const scales = (id, l, at) => { const b = balance(`${id}-bal`, { pivot: PIVOT, arm: 1.5, tilt: swing(l, at), floorY: TOP, drop: 0.72, pan: 0.72 }); return { b, pieces: [floor(`${id}-floor`), ...b.pieces, lathe(`${id}-weight`, [b.at.right[0], b.at.right[1] + 0.02, b.at.right[2]], WEIGHT, 'iron', { tint: '#5a626c' })] }; };
const pot = (id, foot) => [lathe(`${id}-pot`, foot, [[0, 0], [POT.r * 0.75, 0], [POT.r, 0.16], [POT.r, 0.34], [POT.r * 0.7, 0.44], [POT.r * 0.8, 0.47], [0, 0.47]], 'earth', { tint: '#a8623c', channel: 2 }),
  lathe(`${id}-lid`, [foot[0], foot[1] + 0.47, foot[2]], [[0, 0], [POT.r * 0.9, 0], [POT.r * 0.86, 0.03], [0.03, 0.05], [0.04, 0.09], [0, 0.1]], 'wood', { tint: '#7a5530', g: 20 })];
const two = (id, a, b, o) => [txt(`${id}-a`, a, [0, 0.27, 0], { h: 0.22, ...o }), txt(`${id}-b`, b, [0, -0.03, 0], { h: 0.26, ink: 'gold', ...o })];
const lessons = (N) => (N === 1 ? 'after 1 lesson' : `after ${N} lessons`);
/** Which run is on the scale at local time l: 1 lesson, then 3 in the third caption and 30 in its second half. */
export const runAt = (l) => (l < T5[2] ? 0 : l < T5[2] + 1.6 ? 1 : 2);
const PUT = Object.freeze([T5[1], T5[2], T5[2] + 1.6]);
const scaleSet = set('sc', (l) => {
  const { b, pieces } = scales('sc', l, PUT); const r = V.RUNS[runAt(l)];
  return [...pieces, ...range(4).flatMap((k) => pot(`sc${k}`, jarAt(b.at.left, k))), ...two('sc', lessons(r.N), `mean ${r.text}`, { from: 1 })];
});
/** The four levels at local time l; they add up to one jarful at every moment. */
export function levelsAt(l) {
  const i = runAt(l); const u = i ? ease((l - PUT[i]) / 0.7) : 1; const from = V.RUNS[Math.max(0, i - 1)].parts; return V.RUNS[i].parts.map((p, k) => lerp(from[k], p, u));
}
/** The water in a jar, drawn dense so that its level can be read through the glass; under a hundredth of a jar there is none to draw. */
const water = (id, foot, level, taught) => (level < 0.01 ? [] : [lathe(`${id}-water`, [foot[0], foot[1] + 0.03, foot[2]], [[0, 0], [POT.r * 0.86, 0], [POT.r * 0.86, 0.44 * level], [0, 0.44 * level]], 'wax', { tint: taught ? '#ffb83c' : '#3f97e8', channel: 3 })]);
const jarsSet = set('ja', (l) => {
  const { b, pieces } = scales('ja', l, []); const r = V.RUNS[runAt(l)]; const lv = levelsAt(l);
  return [...pieces, ...range(4).flatMap((k) => jar(`ja${k}`, { foot: jarAt(b.at.left, k), height: POT.h, radius: POT.r, level: 0 }).pieces.concat(water(`ja${k}`, jarAt(b.at.left, k), lv[3 - k], k === 3))),
    ...two('ja', lessons(r.N), `right jar ${fmt(lv[0], 2)}`, { from: 1 })];
});

// ================================================ window: one lamp of a row ==============================================================
const LAMP = Object.freeze({ gap: 1.2, post: 0.45, h: 0.95 }); export const lampX = (i) => (i - 2) * LAMP.gap;
/** The row's own time and its law at local time l. */
export function rowAt(l) {
  if (l < T6[1]) return { row: V.FAST, t: -1 }; if (l < T6[2]) return { row: V.FAST, t: 2.2 + (l - T6[1]) };
  if (l < T6[3]) return { row: V.FAST, t: (l - T6[2] - 0.5) * 1.1 }; if (l < T6[4]) return { row: V.FAST, t: (l - T6[3]) * 1.7 };
  return { row: V.SLOW, t: (l - T6[4]) * 1.7 };
}
/** The snowballs in the air: each leaves its lamp as that lamp flares and needs T a step to reach the last one. */
export const balls = (row, t) => Object.keys(row.reach).map(Number).map((k) => ({ k, u: (t - (row.last - k) * row.w - row.len / 2) / (k * row.T) })).filter(({ u }) => u > 0 && u < 1)
  .map(({ k, u }) => ({ k, pos: [lerp(lampX(row.last - k), lampX(row.last), u), TOP + LAMP.post + LAMP.h * 0.75 + (0.3 + 0.16 * k) * 4 * u * (1 - u), 0] }));
const windowSet = set('wi', (l) => {
  const { row, t } = rowAt(l); const y0 = TOP + LAMP.post; const wood = { tint: '#6d4a2c', to: 2 };
  const board = (n, x0, x1, a, b) => slab(`wi-board${n}`, 'wood', [(x0 + x1) / 2, (a + b) / 2, 0.6], [x1 - x0 - 0.05, b - a - 0.05, 0.02], wood);
  return [
    floor('wi-floor'), { id: 'wi-loose', kind: 'cloud', material: 'snow', body: false, g: 500, k: 0.6, points: (j) => [Math.sin(j * 12.9) * 3.2, TOP + 0.02, Math.sin(j * 78.2) * 1.2] },
    ...range(5).flatMap((i) => { const x = lampX(i); const lit = V.lightOf(row, i, t); return [
      lathe(`wi-post${i}`, [x, TOP, 0], [[0, 0], [0.16, 0], [0.16, 0.05], [0.07, 0.1], [0.07, LAMP.post - 0.06], [0.24, LAMP.post - 0.04], [0.24, LAMP.post], [0, LAMP.post]], 'wood', { tint: '#7a5530' }),
      ...lantern(`wi-lamp${i}`, { foot: [x, y0, 0], height: LAMP.h, level: 0.6 }).pieces.filter((p) => !p.id.endsWith('-glass')),
      lathe(`wi-flame${i}`, [x, y0 + LAMP.h * 0.54, 0], [[0, 0], [0.06, 0.02], [0.105, 0.07], [0.12, 0.13], [0.105, 0.21], [0.07, 0.3], [0.03, 0.39], [0, 0.46]].map(([r, y]) => [r * (0.35 + 0.95 * lit), y * (0.15 + 1.05 * lit)]), 'gold', { tint: '#ffb838', channel: 3, g: 30, float: 'a flame on its wick' }),
    ]; }),
    board(0, -3.1, 1.86, TOP, 0.0), board(1, 1.86, 2.94, TOP, -1.38), board(2, 1.86, 2.94, -0.14, 0.0), board(3, 2.94, 3.1, TOP, 0.0),
    ...(l >= T6[3] ? balls(row, t).map(({ k, pos }) => ({ id: `wi-ball${k}`, kind: 'spheres', material: 'ice', channel: 2, tint: '#eef4fa', points: [pos], radius: 0.1, g: 60, grains: false, float: 'a snowball in flight' })) : []),
    ...(l >= T6[3] ? [txt('wi-wave', l < T6[4] ? 'a quick wave' : 'a slower wave', [0, 0.62, 0], { h: 0.24, ink: 'gold', from: 3 })] : []),
  ];
});

// ================================================ choose: the hold =======================================================================
export const START = Object.freeze(Object.fromEntries(V.NAMES.map((n, i) => [n, V.JUMPS[i]])));
export const jumpsOf = (s) => V.NAMES.map((n) => s[n]);
const pointsOf = (curve) => V.READS.map((t, k) => [xOf(t), curve[k]]);
/** The hold's field: tracks and mean of a state; in a move the walkers go to their new places and the prints of the mean with them. */
export function holdLayout(state, prev = state, mix = 1) {
  const a = jumpsOf(prev ?? state); const b = jumpsOf(state); const u = ease(mix); const ma = meanCurve(a); const mb = meanCurve(b);
  return [
    ...field('ch'), ...ticks('ch'), trials('ch'), knows('ch'), ...pane('ch'), ...meanPrints('ch', pointsOf(mb.map((m, k) => lerp(ma[k], m, u)))),
    ...b.flatMap((j, i) => { const p = placeOf(i, a[i], 1); const q = placeOf(i, j, 1); const same = a[i] === j; return [
      ...track(`ch-w${i}-prints`, i, printsOf(i, u < 0.5 ? a[i] : j, 10)), walker(`ch-w${i}-body`, [lerp(p[0], q[0], u), p[1] + (same ? 0 : 1.2 * u * (1 - u)), p[2]], TINTS[i])]; }),
  ];
}
export function judge(state) {
  const j = jumpsOf(state); const kept = V.slopeKept(j); const stay = j.filter((v, i) => v === V.JUMPS[i]).length;
  if (kept && !stay) return { won: true, say: `The same slope, and not one walker as before. There are ${V.WINS} such classes.` };
  if (kept) return { won: false, say: stay === 5 ? 'This is the first class. Give every walker another trial.' : `The slope is kept, but ${stay} of the five still jump${stay === 1 ? 's' : ''} as before.` };
  return { won: false, say: 'The slope is bent: some trial has two jumps and some trial none.' };
}
export const readout = (state) => `mean after 2, 4, 6, 8, 10: ${meanCurve(jumpsOf(state)).slice(1).join('  ')}`;
const chooseSet = set('cs', (l) => holdLayout(Object.fromEntries(V.NAMES.map((n, i) => [n, (l < T4[3] ? V.JUMPS : V.CROWDS[2])[i]]))));
export const HOLD = Object.freeze({
  id: 'choose', start: START, grains: true, layout: holdLayout, camera: { ...pose(VIEW.field.sLook, VIEW.field.sw, VIEW.field.elev), phone: VIEW.field.sFr },
  title: 'Same slope, other walkers', goal: 'Keep the mean a straight slope, and let every walker jump at another trial than before.',
  dials: V.NAMES.map((n) => ({ id: n, label: `${n} jumps at trial`, min: 2, max: 10, step: 2 })), judge, readout,
});

// ================================================ coda ===================================================================================
const codaSet = set('co', () => [...field('co'), ...ticks('co'), trials('co'), knows('co'), ...pane('co'), ...meanPrints('co', slopeSoFar(10)), ...crowd('co', V.JUMPS, 10, { landed: true })]);

export const SETS2 = Object.freeze({ scale: scaleSet, jars: jarsSet, window: windowSet, choose: chooseSet, coda: codaSet });
