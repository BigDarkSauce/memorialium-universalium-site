/**
 * Film gf03's interactive hold, "Light every lamp" (plan section 4, gf03 "Hold"): at the end of `limits` the learner builds
 * a formula F over p, q, r from a palette of moves (wrap it with NAND against itself or an atom, with ∧, ∨ or → against an
 * atom, negate it, or start again from an atom; js/core/gebf/gf03-cinema.js holdMoves). The wall of eight switchboards
 * (rows TTT .. FFF) lights each board whose row makes F true (holdTable). The film resumes once the path holds both
 * computed goals (holdGoals): a tautology written with NAND alone, and a formula true on exactly one row.
 * Pure: every piece is a function of (state, prev, mix).
 */
import { holdPanel } from '../../../episodes/ep06-hold.js';
import { floor, slate, miniBoard, boardLampAt, glow, ease } from './gf03-kit.js';
import { C, N, ROWS3, TF } from './gf03-values.js';

const X = (i) => -3.08 + i * 0.88; const Y = 0.4; const S = 0.8;
export const START = C.HOLD_START;
const describe = (f) => { const n = C.holdTable(f).filter(Boolean).length; return `${n} of 8 rows${n === 8 ? ': a tautology' : n === 0 ? ': a contradiction' : ''}${C.nandOnly(f) ? ' · NAND only' : ''}`; };

export function layout(state, prev, mix) {
  const now = C.holdTable(state); const was = C.holdTable(prev ?? state); const u = ease(mix);
  return [
    floor('hl-floor'),
    ...ROWS3.flatMap((e, i) => miniBoard(`hl-b${i}`, [X(i), Y, -0.2], [e.p, e.q, e.r], [(was[i] ? 1 : 0) + ((now[i] ? 1 : 0) - (was[i] ? 1 : 0)) * u], { s: S })),
    ...slate('hl-f', [0, 2.3, -0.4], [{ text: `F = ${N.show(state)}` }, { text: describe(state) }], { h: 0.22, lit: 0, ink: 'chalk' }),
  ];
}
export const labels = () => ROWS3.map((e, i) => ({ id: `hr${i}`, text: `${TF(e.p)}${TF(e.q)}${TF(e.r)}`, at: [X(i), Y - 0.95, 0.4], tone: 'dim', size: 'xs' }));
export const moves = (f) => C.holdMoves(f).map((m) => ({ rule: m.rule, label: N.show(m.to), to: Object.freeze(m.to), ok: m.ok, why: `F would grow past ${C.MAX_HOLD_SIZE} symbols; start again from an atom.` }));
export function status(f, path) {
  const g = C.holdGoals(path);
  if (g.done) return { text: 'Both lit: a NAND-only tautology, and a formula true on exactly one row.', done: true };
  return { text: `${g.nandTaut ? '✓' : '○'} light every lamp with NAND alone   ${g.oneRow ? '✓' : '○'} light exactly one lamp`, done: false };
}

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  return holdPanel(host, {
    hold, title: 'Light every lamp',
    goal: 'Build F with the moves. Light all eight boards using NAND alone, then light exactly one board.',
    moves, show: (f) => `F = ${N.show(f)}`, status, showTrail: false, onMove, onContinue,
  });
}

export const HOLD = Object.freeze({
  id: 'lamps', start: START, layout, labels, createHold, title: 'Light every lamp',
  camera: Object.freeze({ pos: [1.6, 1.1, 11.2], look: [1.6, 0.8, 0], span: 8.6 }),
});
export { glow, boardLampAt };
