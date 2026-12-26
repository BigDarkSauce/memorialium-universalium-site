/**
 * Film c01 (book cmrb): the station's hold (plan section 4, c01 "Hold"): two flames. The learner slides a beam of expectation
 * (a lantern frame held from above) over a row of eight embers (bottom-up input), and may take either away. Where both are
 * present a lantern lights (match); expectation alone only warms the glass (prime, x = 0); input alone glows on the floor,
 * unconfirmed. Under each lantern the counting rule x = (B E − C N)/(A + E + N) is printed, computed by js/core/cmrb
 * (c08-matching row, art matchCell) with the chapter's values A = 0.5, B = C = 1. Won by a computed path: input and
 * expectation both present and the beam placed where it lights the most lanterns (bestShift's overlap).
 * Pure: every piece is a function of the state passed in.
 */
import { row, bestShift, ROW } from '../../../../core/cmrb/c08-matching.js';
import { board } from './c01-kit.js';
import { lanternRow } from './c01-sets.js';
import { f3 } from './c01-values.js';

const BEST = bestShift();
export const START = Object.freeze({ shift: 3, expect: 1, input: 1 });
const norm = (s) => ({ shift: Math.max(0, Math.min(ROW.I.length - ROW.V.length, Math.round(s.shift))), expect: s.expect >= 0.5, input: s.input >= 0.5 });
/** The row of feature cells for a state (c08-matching row). */
export const rowOf = (s) => { const n = norm(s); return row({ shift: n.shift, expect: n.expect, input: n.input }); };
const lit = (r) => r.cells.filter((c) => c.kind === 'match' && c.fires).length;

export function judge(s) {
  const n = norm(s); const r = rowOf(s); const k = lit(r);
  if (!n.input && !n.expect) return { won: false, say: 'Nothing below, nothing above: every lantern is dark and every cell rests.' };
  if (!n.input) return { won: false, say: `Expectation alone: ${r.primed} lanterns warm (x = ${f3(0)}), none lights. A prime cannot fire a cell.` };
  if (!n.expect) return { won: false, say: 'Input alone: the embers glow, but no expectation confirms them. Bring the beam back.' };
  if (k < BEST.overlap) return { won: false, say: `${k} lit, ${r.suppressed} suppressed. Slide the beam: somewhere it meets more embers.` };
  return { won: true, say: `${k} lanterns lit at x = ${f3(r.cells.find((c) => c.kind === 'match').x)} each; ${r.suppressed} unexpected ember suppressed. Flame met flame: resonance.` };
}
export const readout = (s) => { const r = rowOf(s); return `lit ${lit(r)} · warm ${r.primed} · suppressed ${r.suppressed}`; };

export function layout(s) {
  const n = norm(s); const r = rowOf(s);
  return [
    ...lanternRow('hd', r.cells, { shift: n.shift, expect: n.expect }),
    ...board('hd-bd', [0, 2.35, -0.6], ['x = (B·E − C·N) / (A + E + N)', readout(s)], { h: 0.15 }),
  ];
}

export const HOLD = Object.freeze({
  id: 'lanterns', start: START, title: 'Two flames',
  goal: 'Keep both flames and slide the beam of expectation until it lights the most lanterns it can.',
  dials: Object.freeze([
    Object.freeze({ id: 'shift', label: 'beam position', min: 0, max: ROW.I.length - ROW.V.length, step: 1 }),
    Object.freeze({ id: 'expect', label: 'expectation from above (0 off, 1 on)', min: 0, max: 1, step: 1 }),
    Object.freeze({ id: 'input', label: 'embers from below (0 off, 1 on)', min: 0, max: 1, step: 1 }),
  ]),
  judge, readout,
  layout: (s) => layout(s),
  labels: (s) => [{ id: 'hd-a', text: judge(s).say, at: [0, -1.3, 0.8], tone: judge(s).won ? 'gold' : 'light', size: 'xs' }],
  camera: Object.freeze({ pos: [1.7, 0.5, 10.4], look: [1.7, 0.0, 0], span: 11.5 }),
});
