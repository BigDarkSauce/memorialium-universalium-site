/**
 * Film c02's interactive hold, the bell row (plan section 4, c02 "Hold"): at the end of the `bow` scene the learner sets the
 * gap between items w and the rest between passes W. Everything shown is computed live by js/core/cmrb/learn.js: the bowed
 * curve of errors per position (hovland, our eight-item toy), its peak, and the forward and backward traces z_BC and z_BA of
 * one pass of A, B, C at spacing w (serialList). The bells ring through the list at the chosen pace (one model second is
 * BEAT real seconds), each tinted by its own error count, so the middle of the row glows with its rivals.
 *
 * The goal is computed (judge): a bowed curve, its most errors past the middle (position 5 to 7 of 8) and fewer at the last.
 * Pure: every piece is a function of (state, prev, mix, time).
 */
import { hovland, serialList } from '../../../../core/cmrb/learn.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { slate, column, line } from './c02-kit.js';

const F = -1.9;
const N = 8;
const BX = (i) => -4.4 + i * 0.68; const BY = 1.9;
/** Real seconds per model second while the bells ring (the toy's 2 s gap rings every 0.7 s). */
export const BEAT = 0.35;
/** The board: positions 2..8 across x0..x1, errors from E0 up at S per error. */
const BOARD = { x0: -0.95, x1: 2.05, y0: -1.5, E0: 3, S: 0.26, cx: 0.6, cy: -0.45 };
const GZ = 14; // gauge height per unit of trace
const GX = [-4.15, -3.25];

export const START = Object.freeze({ w: 2, W: 6 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'w', label: 'gap between items w', min: 1, max: 4, step: 0.5, unit: 's' }),
  Object.freeze({ id: 'W', label: 'rest between passes W', min: 2, max: 30, step: 2, unit: 's' }),
]);

/** Everything the hold shows for one setting, computed by learn.js. */
export function bellRow({ w, W }) {
  const h = hovland({ w, W }); const s = serialList({ w });
  let peak = 0; h.errors.forEach((e, j) => { if (e > h.errors[peak]) peak = j; });
  return { errors: h.errors, total: h.total, peak, position: peak + 2, zBC: s.z[1][2], zBA: s.z[1][0] };
}

/** The judge: is the curve bowed with its peak past the middle of the list? */
export function judge(state) {
  const r = bellRow(state); const last = r.errors.at(-1); const top = r.errors[r.peak];
  if (r.position === N) return { won: false, say: `Errors climb to the last bell (${fmt(last, 1)}): with a rest this short the list barely ends, as if a mask followed it.` };
  if (r.position <= 4) return { won: false, say: `The most errors sit at position ${r.position}, not yet past the middle. Slow the items or lengthen the rest.` };
  if (top - last < 0.5) return { won: false, say: `The peak is past the middle, but the last bell is nearly as hard (${fmt(last, 1)} against ${fmt(top, 1)}).` };
  return { won: true, say: `Bowed: the most errors at position ${r.position} of 8, past the middle; ${fmt(r.errors[0], 1)} at the start and ${fmt(last, 1)} at the end.` };
}

export const readout = (state) => {
  const r = bellRow(state);
  return `errors ${fmt(r.total, 1)} · peak ${r.position} of 8 · B→C ${fmt(r.zBC, 3)} · B→A ${fmt(r.zBA, 3)}`;
};

const mixArr = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const hex2 = (v) => Math.round(v).toString(16).padStart(2, '0');
/** Brass for an easy bell, ember for a bell with many errors (relative to this row's range). */
function bellTint(e, lo, hi) {
  const u = hi > lo ? (e - lo) / (hi - lo) : 0;
  return `#${hex2(205 + 50 * u)}${hex2(160 - 60 * u)}${hex2(70 - 30 * u)}`;
}
/** The swing of bell i at real time `time` for a list rung at gap w, rest W (model seconds, scaled by BEAT). */
function swing(i, { w, W }, time) {
  const period = ((N - 1) * w + W) * BEAT; const ph = ((time % period) + period) % period;
  const u = ph - i * w * BEAT;
  return u > 0 ? 0.35 * Math.exp(-1.6 * u) * Math.sin(7 * u) : 0;
}
const px = (j) => BOARD.x0 + ((BOARD.x1 - BOARD.x0) * j) / (N - 2);
const py = (e) => BOARD.y0 + (e - BOARD.E0) * BOARD.S;

export function layout(state, prev, mix, time) {
  const a = bellRow(prev); const b = bellRow(state); const u = Math.min(1, Math.max(0, mix));
  const errors = mixArr(a.errors, b.errors, u); const zBC = a.zBC + (b.zBC - a.zBC) * u; const zBA = a.zBA + (b.zBA - a.zBA) * u;
  const lo = Math.min(...errors); const hi = Math.max(...errors);
  const out = [
    { id: 'bh-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [0, F - 0.02, 0], size: [12, 0.06, 4] },
    { id: 'bh-beam', kind: 'bar', material: 'iron', channel: 1, a: [BX(0) - 0.4, BY + 0.5, 0], b: [BX(7) + 0.4, BY + 0.5, 0], thick: 0.05 },
  ];
  for (let i = 0; i < N; i += 1) {
    const tint = i === 0 ? '#cda046' : bellTint(errors[i - 1], lo, hi);
    out.push({ id: `bh-bell${i}`, kind: 'bowl', material: 'brass', channel: 2, tint, pos: [BX(i), BY, 0], radius: 0.26, depth: 0.34, rot: [Math.PI, 0, swing(i, state, time)] });
  }
  // the board: the live curve of errors per position, the middle of the list, the peak
  out.push({ id: 'bh-board', kind: 'slab', material: 'stone', channel: 1, tint: '#2b2f36', pos: [BOARD.cx, BOARD.cy, -0.15], size: [3.5, 2.4, 0.1] });
  out.push({ ...line([[BOARD.x0, BOARD.y0 - 0.05, -0.05], [BOARD.x1 + 0.1, BOARD.y0 - 0.05, -0.05]], { mat: 'chalk', thick: 0.012 }), id: 'bh-axis' });
  out.push({ ...line([[px(2.5), BOARD.y0, -0.06], [px(2.5), 0.6, -0.06]], { mat: 'chalk', thick: 0.01, tint: '#6d675f' }), id: 'bh-mid' });
  out.push({ ...line(errors.map((e, j) => [px(j), py(e), -0.04]), { mat: 'chalk', tint: '#ffd36b', thick: 0.035 }), id: 'bh-curve' });
  out.push({ id: 'bh-peak', kind: 'spheres', material: 'brass', channel: 2, tint: '#ff7438', radius: 0.07, points: [[px(b.peak), py(errors[b.peak]), 0]] });
  // the gauges: forward and backward traces of one pass of A, B, C at this gap
  out.push({ id: 'bh-plinth', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [(GX[0] + GX[1]) / 2, F + 0.06, 0], size: [1.6, 0.12, 0.5] });
  out.push({ ...column(GX[0], F + 0.12, zBC * GZ, 0, { mat: 'brass', thick: 0.16 }), id: 'bh-zbc' });
  out.push({ ...column(GX[1], F + 0.12, zBA * GZ, 0, { mat: 'iron', thick: 0.16 }), id: 'bh-zba' });
  out.push(...slate([-2.8, 0.35, -0.2], [`w = ${fmt(state.w, 1)} s · W = ${fmt(state.W, 0)} s`, `errors ${fmt(b.total, 1)} · peak at ${b.position} of 8`, `B→C ${fmt(b.zBC, 3)}  B→A ${fmt(b.zBA, 3)}`], { h: 0.17, pad: 0.3 }).map((p, k) => ({ ...p, id: `bh-g${k}` })));
  return out;
}

export function labels(state) {
  const b = bellRow(state);
  return [
    { id: 'bh-lbc', text: 'B→C forward', at: [GX[0] - 0.1, F + 0.25 + b.zBC * GZ, 0.3], tone: 'gold', size: 'xs' },
    { id: 'bh-lba', text: 'B→A backward', at: [GX[1] + 0.25, F + 0.25 + b.zBA * GZ, 0.3], tone: 'light', size: 'xs' },
    { id: 'bh-lmid', text: 'middle', at: [px(2.5), 0.72, 0], tone: 'dim', size: 'xs' },
    { id: 'bh-lax', text: 'errors by position 2 to 8 (our toy)', at: [BOARD.cx, -1.82, 0.1], tone: 'dim', size: 'xs' },
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'bells', start: START, dials: DIALS, title: 'Ring the list',
  goal: 'Set the gap between items and the rest between passes. Find a bowed curve: the most errors past the middle, fewer at both ends.',
  judge, readout, layout, labels,
});
