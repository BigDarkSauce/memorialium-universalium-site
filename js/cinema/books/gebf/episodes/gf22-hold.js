/**
 * Station gf22 (book gebf): the hold "The socket" (generic dial panel). The learner picks two moves a and b of the square; the left
 * socket shows the tile after a∘b (b first), the right one after b∘a (a first); the kerb in front writes row a of the Cayley table.
 * The film goes on once the two sockets differ: a pair that does not commute (judged by groups.compose). Every name is computed.
 */
import { floor, GROUND, kerb, lab } from './gf22-kit.js';
import { socket, tile, poseNum, moving } from './gf22-kit.js';
import { XL, XR } from './gf22-sets.js';
import { close } from './gf22-play.js';
import * as V from './gf22-values.js';

export const NAMES = Object.freeze(V.C.NAMES.map((n) => n.name));
const pick = (v) => Math.max(1, Math.min(8, Math.round(v ?? 1))) - 1;
export const START = Object.freeze({ a: 2, b: 3 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'a', label: `move a: 1-8 (${NAMES.join(' ')})`, min: 1, max: 8, step: 1 }),
  Object.freeze({ id: 'b', label: `move b: 1-8 (${NAMES.join(' ')})`, min: 1, max: 8, step: 1 }),
]);
/** The two composites and row a, computed. */
export function holdOf(s) {
  const a = V.MOVES[pick(s.a)]; const b = V.MOVES[pick(s.b)];
  const ab = V.G.compose(a, b); const ba = V.G.compose(b, a);
  return { a: V.name(a), b: V.name(b), ab: V.name(ab), ba: V.name(ba), abPerm: ab, baPerm: ba, differ: V.name(ab) !== V.name(ba), row: V.MOVES.map((x) => V.name(V.G.compose(a, x))) };
}
export function judge(s) {
  const h = holdOf(s);
  if (h.differ) return { won: true, say: `${h.a}∘${h.b} = ${h.ab} but ${h.b}∘${h.a} = ${h.ba}: order matters.` };
  return { won: false, say: `${h.a}∘${h.b} = ${h.b}∘${h.a} = ${h.ab}: these two commute. Try another pair.` };
}
export const readout = (s) => { const h = holdOf(s); return `a = ${h.a}, b = ${h.b} · a∘b = ${h.ab}, b∘a = ${h.ba} · row a: ${h.row.join(' ')}`; };
export const ROW_Z = 0.3;
export function layout(s, prev, mix = 1) {
  const h = holdOf(s); const p = prev ? holdOf(prev) : h;
  const L = moving(poseNum(p.abPerm), poseNum(h.abPerm), mix); const R = moving(poseNum(p.baPerm), poseNum(h.baPerm), mix);
  return [
    floor('ho-floor'), ...socket('hol', { x: XL }), ...socket('hor', { x: XR }),
    ...tile('holt', L.pose, L.lift, { x: XL }), ...tile('hort', R.pose, R.lift, { x: XR }),
    ...kerb('hok', XL - 1.1, XR + 1.0, ROW_Z, h.row.map((nm, i) => [XL - 0.85 + i * ((XR - XL + 1.75) / 7), nm, nm === h.ab ? 'gold' : 'chalk']), { h: 0.15, H: 0.34 }),
  ];
}
export const labels = (s) => { const h = holdOf(s); return [
  lab('hl', `a∘b = ${h.ab}`, [XL, GROUND + 2.55, 0.2], { tone: h.differ ? 'gold' : 'light', size: 'xs' }),
  lab('hr', `b∘a = ${h.ba}`, [XR, GROUND + 2.55, 0.2], { tone: h.differ ? 'gold' : 'light', size: 'xs' }),
  lab('hk', `row a = ${h.a}`, [XL, GROUND + 0.47, ROW_Z + 0.15], { tone: 'light', size: 'xs' }),
]; };
export const HOLD = Object.freeze({
  id: 'socket', start: START, dials: DIALS, layout, labels, judge, readout, title: 'The socket', grains: true,
  goal: 'Pick moves a and b until a∘b and b∘a leave the tile in different places.',
  camera: Object.freeze({ ...close([-1.45, -0.9, 0], 7.6), phone: Object.freeze({ look: [-2.65, -0.45, 0], span: 4.8 }) }),
});
