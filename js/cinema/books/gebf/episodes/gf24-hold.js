/**
 * Station gf24 (book gebf): the hold "The garden" (the generic dial panel, wrapped to remember the learner's tries). Five dials each
 * put a sprout on one square of the five-by-five patch (0 at its top left, 24 at its bottom right, row by row). The bed runs the
 * sown pattern by B3/S23, generation after generation, as the learner watches. The film goes on when the pattern returns to its
 * own shape moved within 8 generations (life.isSpaceship). After a try that stays put or dies, the glider is given as the hint.
 */
import { floor, GROUND, lab, BED, squareAt, bed, sprouts, ropeBox } from './gf24-kit.js';
import { PATCH } from './gf24-sets.js';
import { view } from './gf23-play.js';
import { BEDDIR } from './gf24-play.js';
import * as V from './gf24-values.js';
import { createDialHold } from '../../../dial-hold.js';

export const START = Object.freeze({ s0: 10, s1: 11, s2: 12, s3: 13, s4: 14 });
export const DIALS = Object.freeze([0, 1, 2, 3, 4].map((i) => Object.freeze({ id: `s${i}`, label: `sprout ${i + 1}: square 0 to 24 (row by row)`, min: 0, max: 24, step: 1 })));
const sq = (v) => Math.max(0, Math.min(24, Math.round(v ?? 0)));
/** The sown cells (in patch coordinates, distinct, sorted) for dial state s. */
export const cellsOf = (s) => V.L.sorted([...new Set([0, 1, 2, 3, 4].map((i) => sq(s[`s${i}`])))].map((q) => [q % 5, Math.floor(q / 5)]));
/** The glider's squares on the patch: the hint. */
export const HINT = Object.freeze(V.L.GLIDER.map(([x, y]) => y * 5 + x).sort((a, b) => a - b));
/** What the pattern does, computed. */
export function holdOf(s) {
  const cells = cellsOf(s); const ship = cells.length === 5 ? V.L.isSpaceship(cells, 8) : null;
  const still = cells.length ? V.L.isOscillator(cells, 8) : null; const run = V.C.lifeRun(cells, 8); const dies = run.findIndex((g, i) => i > 0 && !g.length);
  return { cells, n: cells.length, ship, still, dies: dies < 0 ? null : dies };
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** A memory of tries: every sown shape the learner has judged since the panel opened. Pure: returns a new memory. */
export const remember = (memo, s) => { const c = cellsOf(s); const tries = memo?.tries ?? []; return { tries: tries.some((t) => same(t, c)) ? tries : [...tries, c] }; };
/** The judge, pure in the state and the memory: won when the pattern is a spaceship; the hint after a failed try that is not the start. */
export function judge(s, memo = remember(null, s)) {
  const h = holdOf(s); const failed = memo.tries.filter((c) => !same(c, cellsOf(START)) && !(c.length === 5 && V.L.isSpaceship(c, 8)));
  if (h.ship) return { won: true, say: `It walks: back to its shape after ${h.ship.period} generations, moved (${h.ship.dx}, ${h.ship.dy}).` };
  const what = h.n < 5 ? 'Two sprouts share a square: sow five different squares.' : h.dies ? `It dies out at generation ${h.dies}.` : h.still ? `It stays in place (period ${h.still}).` : 'It does not come back moved within 8 generations.';
  return { won: false, say: failed.length ? `${what} Hint: try squares ${HINT.join(', ')}.` : what };
}
export const genOf = (time) => Math.floor(Math.max(0, time) / 0.9) % 9;
export const readout = (s) => { const h = holdOf(s); return `squares ${cellsOf(s).map(([x, y]) => y * 5 + x).join(', ')}: ${h.ship ? `a spaceship, period ${h.ship.period}` : h.dies ? `dies at generation ${h.dies}` : h.still ? `stays, period ${h.still}` : 'not a spaceship within 8'}`; };
export function layout(s, prev, mix = 1, time = 0) {
  const h = holdOf(s); const g = genOf(time); const run = V.C.lifeRun(h.cells, 8);
  return [floor('ho-floor'), ...bed('hob'), ropeBox('hop', PATCH.x, PATCH.y, PATCH.x + 4, PATCH.y + 4), ...sprouts('hos', run[g], PATCH.x, PATCH.y)];
}
export const labels = (s, prev, mix, time = 0) => { const h = holdOf(s); const g = genOf(time); return [
  lab('hg', `generation ${g}: ${V.C.lifeRun(h.cells, 8)[g].length} sprouts`, squareAt(PATCH.x + 2, PATCH.y - 1.3, 0.1), { tone: 'gold', size: 'xs' }),
  lab('h0', 'square 0', squareAt(PATCH.x, PATCH.y - 0.6, 0.1), { tone: 'light', size: 'xs' }),
]; };
/** The dial panel, remembering this learner's tries since it opened. */
export function createHold(host, opts) {
  let memo = null;
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { memo = remember(memo, s); return judge(s, memo); } } });
  const open = panel.open; return { ...panel, open() { memo = null; open(); } };
}
export const HOLD = Object.freeze({
  id: 'garden', start: START, dials: DIALS, layout, labels, judge, readout, createHold, title: 'The garden',
  goal: 'Sow five sprouts on the patch so that the shape walks: back to itself, moved, within 8 generations.',
  camera: Object.freeze({ ...view([-0.8, -2.0, -0.3], 10.4, BEDDIR), phone: Object.freeze({ look: [-2.4, -1.5, -0.2], span: 5.0 }) }),
});
export { GROUND, BED };
