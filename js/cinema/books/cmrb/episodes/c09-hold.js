/**
 * Film c09 (book cmrb): the station's hold, in the vigilance scene (plan section 4, c09 "Hold"). The learner slides the
 * vigilance ρ and feeds our letters one by one. ART 1 with fast learning (js/core/cmrb/art.js art1) runs on the letters fed:
 * the row shows every category's prototype (pruned by I ∧ w), the lever weighs the last letter against the category it
 * resonated with, and the readout gives its resets and match ratios. Raising ρ splits categories: our eight letters give 3
 * at ρ = 0.5 and 5 at ρ = 0.8 (the book's twenty letters: 4 and 9). Every number is computed.
 */
import * as V from './c09-values.js';
import { lever, rowOf, LEVER } from './c09-sets2.js';
import { beads, board, bell } from './c09-kit.js';

const { f2, f3 } = V;
const BOOK = Object.freeze({ 0.5: 4, 0.8: 9 });

/** The run and the last letter's presentation for a state { rho, n }. */
export function holdRun(s) {
  const run = V.artRun(s.rho, s.n); const last = run.trace[run.trace.length - 1];
  const I = V.LETTERS[s.n - 1].v; const w = last.w; const nX = V.A.size(V.A.and(I, w));
  return { run, last, I, nI: V.A.size(I), nX };
}

export const ALARM_HOLD = Object.freeze({
  id: 'alarm-balance',
  title: 'Your turn: vigilance and our letters',
  goal: 'Feed all eight letters at a low ρ, then raise ρ to 0.8 or more and watch the categories split.',
  start: Object.freeze({ rho: 0.65, n: 8 }),
  camera: Object.freeze({ pos: [0.0, 1.0, 10.6], look: [0.0, 0.0, 0] }),
  dials: Object.freeze([
    Object.freeze({ id: 'rho', label: 'vigilance ρ', min: 0.3, max: 0.95, step: 0.05 }),
    Object.freeze({ id: 'n', label: 'letters fed (A to H)', min: 1, max: 8, step: 1 }),
  ]),
  judge: (s) => {
    const { run } = holdRun(s); const k = run.categories.length;
    if (s.n < 8) return { won: false, say: `${k} categor${k === 1 ? 'y' : 'ies'} after ${s.n} letters. Feed all eight.` };
    if (s.rho < 0.8 - 1e-9) return { won: false, say: `ρ ${f2(s.rho)}: ${k} categories. Now raise ρ to 0.8 or more.` };
    const book = BOOK[f2(s.rho) === '0.80' ? 0.8 : -1];
    return { won: true, say: `ρ ${f2(s.rho)}: ${k} categories from our 8 letters${book ? ` (the book's 20 letters: ${book})` : ''}.` };
  },
  readout: (s) => {
    const { run, last, nI, nX } = holdRun(s);
    const tried = last.resets.map((r) => f3(r.match)).join(', ');
    return `${run.categories.length} categories · ${V.LETTERS[s.n - 1].id}: ${last.resets.length} reset${last.resets.length === 1 ? '' : 's'}${tried ? ` (${tried})` : ''} → ${last.isNew ? 'new category' : `match ${f3(nX / nI)}`}`;
  },
  layout: (s, prev, mix) => {
    const rho = prev.rho + (s.rho - prev.rho) * mix;
    const { run, I, nI, nX } = holdRun(s);
    const net = V.A.vigilance(rho, nI, nX).net;
    return [
      ...lever('hd-lv', rho, nI, nX),
      bell('hd-gong', [LEVER.pivot[0], LEVER.pivot[1] + 1.5, -0.3], 0, { radius: 0.3, depth: 0.3 }),
      board('hd-Ib', [-2.9, 0.4, 0], { cell: 0.2 }),
      beads('hd-I', I, [-2.9, 0.4, 0.02], { cell: 0.2 }),
      ...rowOf('hd-row', run),
      ...(net > 1e-9 ? [{ id: 'hd-warn', kind: 'disc', material: 'rust', channel: 2, pos: [LEVER.pivot[0], LEVER.pivot[1] + 1.1, 0.1], radius: 0.08, thick: 0.03 }] : []),
    ];
  },
  labels: (s) => {
    const { run, last, nI, nX } = holdRun(s);
    return [
      { id: 'hl', text: `letter ${V.LETTERS[s.n - 1].id}: |I| = ${nI}, |I ∧ w| = ${nX}`, at: [-2.9, 1.2, 0.2], tone: 'light', size: 'sm' },
      { id: 'hr', text: `ρ = ${f2(s.rho)}: ${run.categories.length} categories · ${run.categories.map((c) => c.members.join('')).join(' | ')}`, at: [0, -1.85, 0.8], tone: 'gold', size: 'sm' },
      { id: 'hn', text: last.isNew ? 'it founded a new category' : `resonance at match ${f3(nX / nI)} ≥ ρ`, at: [LEVER.pivot[0], LEVER.pivot[1] + 2.15, 0.2], tone: 'gold', size: 'xs' },
    ];
  },
});
