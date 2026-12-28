/**
 * Film gf15's interactive hold, "Busy beaver, two states" (plan section 4, gf15 "Hold"): four dials fill the entries A0, A1, B0,
 * B1 of a two-state table (each one of twelve: write 0 or 1, move L or R, go to A, B or halt). The machine runs from a blank
 * tape (turing.run, cut off at 100 steps); the tape shows where it ended, the board the table, the kerb its steps and ones.
 * Released when it halts having written 4 ones, Σ(2) (turing.isBusyBeaver(table, 2)); the champion takes 6 steps, S(2).
 * Pure: pieces are functions of (state, prev, mix).
 */
import { run, isBusyBeaver, SIGMA, STEPS, BB_SEARCH } from '../../../../core/gebf/turing.js';
import { holdTable, choiceText, cells, ENTRIES } from '../../../../core/gebf/gf15-cinema.js';
import { floor, txt, boardFrame, board, kerb, GROUND, tape, head, gearTurn, range } from './gf15-kit.js';
import { HOLD_START, HOLD_LIMIT } from './gf15-values.js';

export const START = Object.freeze({ a0: HOLD_START[0], a1: HOLD_START[1], b0: HOLD_START[2], b1: HOLD_START[3] });
const KEYS = ['a0', 'a1', 'b0', 'b1'];
export const DIALS = Object.freeze(KEYS.map((id, i) => Object.freeze({ id, label: `entry ${ENTRIES[i].join('')}: write, move, next (0 to 11)`, min: 0, max: 11, step: 1 })));
const entries = (s) => KEYS.map((k) => Math.max(0, Math.min(11, Math.round(s[k]))));
export const tableOf = (s) => holdTable(entries(s));
export const result = (s) => run(tableOf(s), { limit: HOLD_LIMIT });
export const won = (s) => isBusyBeaver(tableOf(s), 2);

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export function judge(state) {
  const r = result(state);
  if (won(state)) return { won: true, say: `It halts after ${r.steps} steps with ${r.ones} ones: Σ(2) = ${SIGMA[2]}. Of ${BB_SEARCH[2].tables} tables, none halting does better; the most steps any takes is ${STEPS[2]}.` };
  if (!r.halted) return { won: false, say: `Still running after ${HOLD_LIMIT} steps: no halt yet, so no score. A table that halts must enter H.` };
  return { won: false, say: `It halts after ${plural(r.steps, 'step')} with ${plural(r.ones, 'one')}. Two states can leave ${SIGMA[2]}.` };
}
export const readout = (state) => { const r = result(state); return `${entries(state).map((k, i) => `${ENTRIES[i].join('')} ${choiceText(k)}`).join(' · ')} · ${r.halted ? `halted at ${r.steps}, ${r.ones} one${r.ones === 1 ? '' : 's'}` : `running at ${HOLD_LIMIT}`}`; };

export const HB = boardFrame([-2.37, GROUND + 2.72, -0.55], 2.0, 1.2);
const RIG = { x0: -2.37, lo: -5, hi: 5 };
export function layout(state) {
  const r = result(state); const e = entries(state); const c = { low: r.low, cells: r.cells, head: r.head };
  return [
    floor('ho-floor'),
    ...tape('hot', (i) => cells(c, i, 1, 0)[0], r.head, { rig: RIG }),
    ...head('hoh', Math.max(RIG.lo, Math.min(RIG.hi, r.head)), gearTurn(r.steps), { rig: RIG }),
    ...board('hob', HB),
    ...range(4).map((i) => txt(`hob-r${i}`, `${ENTRIES[i].join('')} → ${choiceText(e[i])}`, [HB.x - 0.7, HB.y + 0.38 - i * 0.24, HB.z + 0.12], { h: 0.16, align: 'left', ink: 'chalk' })),
    ...kerb('hok', -4.7, -0.1, 1.0, [[-3.5, r.halted ? `halted, step ${r.steps}` : `running at ${HOLD_LIMIT}`, r.halted ? 'gold' : 'chalk'], [-1.4, `${r.ones} one${r.ones === 1 ? '' : 's'}`, won(state) ? 'gold' : 'chalk']], { h: 0.15 }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'beaver2', start: START, dials: DIALS, layout, judge, readout, title: 'Busy beaver, two states', grains: true,
  goal: 'Fill the four entries so that the machine, started on a blank tape, halts leaving 4 ones.',
  camera: Object.freeze({ pos: [-0.3, 0.9, 8.7], look: [-0.3, -0.55, 0], span: 10.4, phone: Object.freeze({ look: [-2.3, 0.35, 0], span: 5.8 }) }),
});
