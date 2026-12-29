/**
 * Station gf23 (book gebf): the hold "The pin plates" (the generic dial panel, wrapped to remember what the learner has tried).
 * Dial n turns both glass discs by 360°/n; the gold copies of the pins land or miss (red) on the square and the hexagonal plate,
 * and the dial between them reads the trace 2cos(360°/n). Dial "lands?" is the learner's verdict for the n now set. The film goes on
 * once every n from 2 to 12 has been tried and the verdicts mark exactly the orders that keep one of the lattices
 * (wallpaper.preservesLattice on either basis): 2, 3, 4 and 6 (1, no turn at all, keeps every lattice). Every value is computed.
 */
import { floor, GROUND, lab, PL, DIAL } from './gf23-kit.js';
import { plates, BASES } from './gf23-sets.js';
import { view } from './gf23-play.js';
import * as V from './gf23-values.js';
import { createDialHold } from '../../../dial-hold.js';

export const NS = Object.freeze([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
export const START = Object.freeze({ n: 5, mark: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'n', label: 'order n of the turn (360°/n)', min: 2, max: 12, step: 1 }),
  Object.freeze({ id: 'mark', label: 'every pin lands? 0 no, 1 yes', min: 0, max: 1, step: 1 }),
]);
const nOf = (s) => Math.max(2, Math.min(12, Math.round(s.n ?? 5)));
/** The orders the learner should mark, computed: a turn of order n keeps the square or the hexagonal lattice. */
export const RIGHT = Object.freeze(NS.filter((n) => BASES.some((b) => V.W.preservesLattice(n, b))));
/** What the plates show for state s. */
export function holdOf(s) {
  const n = nOf(s); const land = BASES.map((b) => V.C.landing(n, b, PL.R));
  return { n, trace: V.W.traceOf(n), traceText: V.TRACE_TEXT[n - 1], square: land[0].all, hex: land[1].all, fits: land[0].all || land[1].all, mark: Math.round(s.mark ?? 0) === 1 };
}
/** A memory of verdicts: the learner's mark recorded for each n while it is set. Pure: returns a new memory. */
export const remember = (memo, s) => { const h = holdOf(s); return { tried: [...new Set([...(memo?.tried ?? []), h.n])].sort((a, b) => a - b), marks: { ...(memo?.marks ?? {}), [h.n]: h.mark } }; };
/** The judge, pure in the state and the memory. */
export function judge(s, memo = remember(null, s)) {
  const h = holdOf(s); const left = NS.filter((n) => !memo.tried.includes(n));
  const marked = NS.filter((n) => memo.marks[n]);
  const wrong = NS.filter((n) => memo.tried.includes(n) && Boolean(memo.marks[n]) !== RIGHT.includes(n));
  const now = `n = ${h.n}: ${h.fits ? `all pins land on the ${h.square ? 'square' : 'hexagonal'} plate` : 'pins miss on both plates'}.`;
  if (left.length) return { won: false, say: `${now} Still to try: ${left.join(', ')}.` };
  if (wrong.length) return { won: false, say: `${now} Your marks are wrong for n = ${wrong.join(', ')}.` };
  return { won: true, say: `${now} Marked ${marked.join(', ')} (and 1): the orders whose trace is whole.` };
}
export const readout = (s) => { const h = holdOf(s); return `n = ${h.n}: trace 2cos(360°/${h.n}) = ${h.traceText}; square plate ${h.square ? 'lands' : 'misses'}, hexagonal ${h.hex ? 'lands' : 'misses'}; your mark: ${h.mark ? 'lands' : 'misses'}`; };
export function layout(s, prev, mix = 1) {
  const h = holdOf(s); const p = prev ? holdOf(prev) : h;
  return [floor('ho-floor'), ...plates('hop', h.n, p.n === h.n ? 1 : mix)];
}
export const labels = (s) => { const h = holdOf(s); const xm = (PL.xs[0] + PL.xs[1]) / 2; return [
  lab('hs', `square: ${h.square ? 'lands' : 'misses'}`, [PL.xs[0], PL.y + PL.W / 2 + 0.2, PL.z], { tone: h.square ? 'gold' : 'light', size: 'xs' }),
  lab('hh', `hexagonal: ${h.hex ? 'lands' : 'misses'}`, [PL.xs[1], PL.y + PL.W / 2 + 0.2, PL.z], { tone: h.hex ? 'gold' : 'light', size: 'xs' }),
  lab('hn', `n = ${h.n}: trace ${h.traceText}`, [xm, DIAL.y + DIAL.r + 0.25, DIAL.z], { tone: 'gold', size: 'xs' }),
]; };
/** The dial panel, remembering what this learner has tried and marked since the panel opened. */
export function createHold(host, opts) {
  let memo = null;
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { memo = remember(memo, s); return judge(s, memo); } } });
  const open = panel.open; return { ...panel, open() { memo = null; open(); } };
}
export const HOLD = Object.freeze({
  id: 'plates', start: START, dials: DIALS, layout, labels, judge, readout, createHold, title: 'The pin plates',
  goal: 'Try every n from 2 to 12; for each, set "lands?" to 1 exactly when all pins land on a plate.',
  camera: Object.freeze({ ...view([-1.5, -0.65, 0], 7.8), phone: Object.freeze({ look: [-2.5, -0.5, 0], span: 6.2 }) }),
});
export { GROUND };
