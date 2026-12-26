/**
 * Film c08 (book cmrb): the station's hold, in the balances scene (plan section 4, c08 "Hold"). The learner slides a top-down
 * prototype over bottom-up features and switches the expectation and the input on and off. Every balance is redrawn from
 * js/core/cmrb/c08-matching.js row (the counting rule x = (B E − C N)/(A + E + N), A = 0.5, B = C = 1): matched features
 * weigh two against one and rise, input the prototype lacks is held level, empty cells are pressed down, and the prototype
 * alone tips nothing past the mark.
 */
import { row, bestShift } from '../../../../core/cmrb/c08-matching.js';
import { balanceRow, lab } from './c08-kit.js';
import { BAL_SLATE } from './c08-sets.js';
import { f3, ROW } from './c08-values.js';

const FY = -1.5;
const on = (v) => v >= 0.5;
/** The row for a dial state { expect, input, shift } (dials are numbers: 0 off, 1 on). */
export const holdRow = (s) => row({ expect: on(s.expect), input: on(s.input), shift: Math.round(s.shift) });
const BEST = bestShift();

export const BALANCE_HOLD = Object.freeze({
  id: 'prototype',
  title: 'Your turn: slide the prototype',
  goal: `Slide the prototype until ${BEST.overlap} features resonate; then switch the input off and watch the lamps.`,
  start: Object.freeze({ expect: 1, input: 1, shift: 0 }),
  camera: Object.freeze({ pos: [1.9, 1.0, 10.4], look: [1.9, 0.0, 0] }),
  dials: Object.freeze([
    Object.freeze({ id: 'shift', label: 'slide the prototype', min: 0, max: ROW.I.length - ROW.V.length, step: 1 }),
    Object.freeze({ id: 'expect', label: 'top-down expectation (0 off, 1 on)', min: 0, max: 1, step: 1 }),
    Object.freeze({ id: 'input', label: 'bottom-up input (0 off, 1 on)', min: 0, max: 1, step: 1 }),
  ]),
  judge: (s) => {
    const r = holdRow(s); const lit = r.attended.reduce((a, b) => a + b, 0);
    if (!on(s.expect)) return { won: false, say: `No expectation: ${lit} lamps lit by input alone. Switch the expectation on.` };
    if (!on(s.input)) return { won: false, say: `The prototype alone: every cell at or below ${f3(Math.max(...r.cells.map((c) => c.x)))}, no lamp lit. Switch the input on.` };
    if (r.overlap < BEST.overlap) return { won: false, say: `${r.overlap} features match. Slide on: the best place matches ${BEST.overlap}.` };
    return { won: true, say: `${r.overlap} features resonate at ${f3(r.cells.find((c) => c.kind === 'match').x)}; ${r.suppressed} unexpected one held at 0: X* = I ∧ V.` };
  },
  readout: (s) => {
    const r = holdRow(s);
    return `matched ${r.overlap} · primed ${r.primed} · suppressed ${r.suppressed} · lamps lit ${r.attended.reduce((a, b) => a + b, 0)}`;
  },
  layout: (s, prev, mix) => {
    const a = holdRow(s); const b = holdRow(prev);
    const xs = a.cells.map((c, i) => b.cells[i].x + (c.x - b.cells[i].x) * mix);
    return [
      { id: 'bl-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2b2724', pos: [0, FY - 0.08, 0], size: [8.6, 0.06, 1.8] },
      ...balanceRow(a.cells, { xs }),
      ...BAL_SLATE(),
    ];
  },
  labels: (s) => {
    const r = holdRow(s); const k = Math.round(s.shift);
    return [
      lab('hp', `prototype over cells ${k + 1} to ${k + ROW.V.length}`, [-3.5 + k + (ROW.V.length - 1) / 2, 1.35, 0], { tone: 'light', size: 'xs', alpha: on(s.expect) ? 1 : 0 }),
      lab('hx', `X*: ${r.attended.join(' ')}`, [0, -2.05, 0.4], { tone: 'gold', size: 'sm' }),
    ];
  },
});
