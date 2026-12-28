/**
 * Film gf12's interactive hold, "Build the divider" (plan section 4, gf12 "Hold"): five stops on a board, the arrows for the
 * bit 0 fixed at r -> 2r mod 5 (chalk), the arrows for the bit 1 set by five dials (gold). The machine is run on every numeral
 * 0..255 by automata.dfaAgrees through gf12-cinema.holdVerdict; the film resumes when it agrees with "divisible by 5" on all
 * 256, and a wrong arrow names the first numeral it gets wrong. Pure: pieces are functions of (state, prev, mix).
 */
import { holdVerdict, HOLD_M, HOLD_N } from '../../../../core/gebf/gf12-cinema.js';
import { floor, txt, boardFrame, board, path, GROUND, lerp, ease, headBead } from './gf12-kit.js';
import { HOLD_START, onesOf, HOLD_WINNERS } from './gf12-values.js';

export const START = HOLD_START;
export const DIALS = Object.freeze([0, 1, 2, 3, 4].map((r) => Object.freeze({ id: `s${r}`, label: `the gold arrow from stop ${r} goes to stop`, min: 0, max: 4, step: 1 })));
export const HB = boardFrame([-2.4, -0.05, -0.6], 4.6, 2.6);
const C0 = [-1.2, -0.05]; const RAD = 0.82;
export const stopAt = (r) => { const a = Math.PI / 2 - (2 * Math.PI * r) / HOLD_M; return [C0[0] + RAD * Math.cos(a), C0[1] + RAD * Math.sin(a)]; };
const zeroArrow = (r) => (2 * r) % HOLD_M;
const bin = (n) => n.toString(2);

/** An arrow from stop a to stop b on the board: a gentle bow to one side (so a to b and b to a stay apart), or a loop. */
export function arrowPath(a, b, bow = 0.16) {
  const p = stopAt(a); const q = stopAt(b);
  if (a === b) { const out = [p[0] - C0[0], p[1] - C0[1]]; const m = Math.hypot(...out); const c = [p[0] + (out[0] / m) * 0.3, p[1] + (out[1] / m) * 0.3]; return { loop: c }; }
  const d = [q[0] - p[0], q[1] - p[1]]; const m = Math.hypot(...d); const u = [d[0] / m, d[1] / m]; const nrm = [-u[1], u[0]];
  const s = [p[0] + u[0] * 0.17, p[1] + u[1] * 0.17]; const e = [q[0] - u[0] * 0.19, q[1] - u[1] * 0.19];
  const mid = [(s[0] + e[0]) / 2 + nrm[0] * bow, (s[1] + e[1]) / 2 + nrm[1] * bow];
  // a smooth bow of nine points (a curve, not a corner)
  const pts = Array.from({ length: 9 }, (_, j) => { const t = j / 8; const a = (1 - t) * (1 - t); const b = 2 * t * (1 - t); const c = t * t; return [a * s[0] + b * mid[0] + c * e[0], a * s[1] + b * mid[1] + c * e[1]]; });
  return { pts, head: e };
}
function arrowPieces(id, a, b, material, bow) {
  const A = arrowPath(a, b, bow);
  if (A.loop) return [{ id: `${id}-loop`, kind: 'ring', material: material === 'chalk' ? 'thread' : material, ...(material === 'chalk' ? { tint: '#e8e2d0' } : {}), channel: 2, pos: HB.at(A.loop[0], A.loop[1], 0), radius: 0.13, thick: 0.016, g: 40, float: 'a loop drawn on the board' }];
  return [path(`${id}-line`, HB, A.pts, { material, thick: 0.018 }), { id: `${id}-head`, kind: 'spheres', ...headBead(material), channel: 2, points: [HB.at(A.head[0], A.head[1], 0)], radius: 0.045, g: 12, float: 'an arrow\'s head drawn on the board' }];
}

export function judge(state) {
  const v = holdVerdict(onesOf(state));
  if (v.won) return { won: true, say: `All ${v.total} numerals agree. ${HOLD_WINNERS.length} settings win: gold arrows r → (2r + c) mod 5 for c = 1 to 4, since every numeral starts with 1; the stops then keep c·n mod 5.` };
  return { won: false, say: `${v.agree} of ${v.total} agree. First wrong: ${v.firstFail} = ${bin(v.firstFail)}; the machine says ${v.said ? 'divisible' : 'not divisible'}, but ${v.firstFail} mod 5 = ${v.firstFail % 5}.` };
}
export const readout = (state) => { const v = holdVerdict(onesOf(state)); return `gold arrows ${onesOf(state).join(' ')} · ${v.agree} of ${v.total} agree${v.won ? '' : ` · first wrong ${v.firstFail}`}`; };

export function layout(state, prev = state, mix = 1) {
  const ones = onesOf(state); const v = holdVerdict(ones); const was = onesOf(prev); const u = ease(mix);
  const lines = [`${v.agree} of ${HOLD_N} agree`, v.won ? 'every numeral right' : `first wrong: ${v.firstFail} = ${bin(v.firstFail)}`, v.won ? '' : `machine: ${v.said ? 'yes' : 'no'}; ${v.firstFail} mod 5 = ${v.firstFail % 5}`, 'chalk: reading 0', 'gold: reading 1'].filter(Boolean);
  return [
    floor('ho-floor'),
    ...board('hob', HB),
    ...[0, 1, 2, 3, 4].map((r) => { const p = stopAt(r); return { id: `hos${r}-disc`, kind: 'disc', material: r === 0 ? 'gold' : 'stone', channel: 2, ...(r === 0 ? {} : { tint: '#d8d0c2' }), pos: HB.at(p[0], p[1], 0.07), radius: 0.12, thick: 0.06, g: 30, float: 'a stop set in the board' }; }),
    ...[0, 1, 2, 3, 4].map((r) => { const p = stopAt(r); const o = [p[0] - C0[0], p[1] - C0[1]]; const m = Math.hypot(...o); const k = r === 0 ? 0 : 1; return txt(`hos${r}-n`, String(r), [HB.x + p[0] + (o[0] / m) * 0.27 * k - (r === 0 ? 0.3 : 0), HB.y + p[1] + (o[1] / m) * 0.27 * k - 0.07, HB.z + 0.12], { h: 0.16, ink: r === 0 ? 'gold' : 'chalk' }); }),
    ...[0, 1, 2, 3, 4].flatMap((r) => arrowPieces(`ho0${r}`, r, zeroArrow(r), 'chalk', -0.16)),
    ...[0, 1, 2, 3, 4].flatMap((r) => arrowPieces(`ho1${r}`, r, ones[r], 'brass', 0.16).map((p) => ({ ...p, alpha: was[r] === ones[r] ? 1 : u }))),
    ...lines.map((t, i) => txt(`ho-l${i}`, t, [HB.x + 0.05, HB.y + 0.75 - i * 0.3, HB.z + 0.12], { h: 0.14, align: 'left', ink: i === 0 ? (v.won ? 'gold' : 'chalk') : i < 3 && !v.won ? 'rust' : i === lines.length - 1 ? 'gold' : 'chalk' })),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'divider', start: START, dials: DIALS, layout, judge, readout, title: 'Build the divider',
  goal: 'Set the gold arrows (reading 1) so that the machine accepts exactly the numerals divisible by 5, checked on 0 to 255.',
  camera: Object.freeze({ pos: [-1.6, 0.6, 9.6], look: [-1.6, -0.3, 0], span: 9.6, phone: Object.freeze({ look: [-2.4, -0.1, 0], span: 4.8 }) }),
});
export { GROUND, lerp };
