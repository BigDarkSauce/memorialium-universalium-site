/**
 * Film gf17's interactive hold, "Set the press" (plan section 4, gf17 "Hold"): three dials move the gap in the template (one of
 * five places), choose whether the quotation fills the first gap or every gap, and whether it is quoted. The setting board shows
 * the template, the sheet the program the press assembles, the first letter where it differs from the one program that prints
 * itself in rust; released when what the program prints equals its source letter for letter (kleene.quineCheck, computed,
 * never assumed). Pure: pieces are functions of the state.
 */
import { quineCheck } from '../../../../core/gebf/kleene.js';
import { gapAt, GAPS, sameLetters } from '../../../../core/gebf/gf17-cinema.js';
import { floor, kerb, press } from './gf17-kit.js';
import { setting, sheet } from './gf17-sets.js';
import { QUINE } from './gf17-values.js';
import { close } from './gf17-play.js';

export const START = Object.freeze({ gap: 0, every: 1, quote: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'gap', label: `place of the gap (0 to ${GAPS.length - 1})`, min: 0, max: GAPS.length - 1, step: 1 }),
  Object.freeze({ id: 'every', label: 'fill: 0 the first gap, 1 every gap', min: 0, max: 1, step: 1 }),
  Object.freeze({ id: 'quote', label: 'quotation: 0 bare, 1 quoted', min: 0, max: 1, step: 1 }),
]);
const pick = (s, k, n) => Math.max(0, Math.min(n, Math.round(s[k] ?? 0)));
/** The template and the press's settings the dials give. */
export const settingOf = (s) => ({ template: gapAt(GAPS[pick(s, 'gap', GAPS.length - 1)]), replace: pick(s, 'every', 1) ? 'all' : 'first', quote: pick(s, 'quote', 1) === 1 });
/** The assembled program, whether it runs, what it prints, and the first letter where it differs from the quine. */
export function pressOf(s) {
  const st = settingOf(s); const r = quineCheck(st.template, { replace: st.replace, quote: st.quote });
  let diff = -1; if (r.source !== QUINE.source) { diff = 0; while (diff < r.source.length && r.source[diff] === QUINE.source[diff]) diff += 1; }
  return { ...st, ...r, diff, same: sameLetters(r.source, r.output ?? '') };
}
export const won = (s) => pressOf(s).equal;

export function judge(state) {
  const p = pressOf(state);
  if (p.equal) return { won: true, say: `It prints itself: output and source agree in all ${p.length} letters.` };
  return { won: false, say: p.runs ? `It runs but prints another text: the first difference is letter ${p.firstDiff + 1}.` : `This is not a program that runs (${p.length} letters). The first letter unlike the quine is letter ${p.diff + 1}, in rust.` };
}
export const readout = (state) => { const p = pressOf(state); return `${p.length} letters · runs: ${p.runs ? 'yes' : 'no'} · ${p.equal ? `equal ${p.length} of ${p.length}` : `first difference: letter ${p.diff + 1}`}`; };

export function layout(state) {
  const p = pressOf(state);
  return [
    floor('ho-floor'),
    ...press('hop', 0),
    ...setting('hos', p.template),
    ...sheet('hoq', p.source, p.diff >= 0 ? [[p.diff, p.diff + 1, 'rust']] : [[0, p.source.length, 'gold']], { rows: 5 }),
    ...kerb('hok', -4.9, 0.9, 1.0, [[-2.5, `${p.length} letters`], [-0.85, p.equal ? `prints itself: ${p.length} of ${p.length}` : `runs: ${p.runs ? 'yes' : 'no'}`, p.equal ? 'gold' : 'rust']], { h: 0.15 }),
  ];
}

/** The hold the dive kit plays (js/cinema/dive-kit.js `hold`), with the generic dial panel. */
export const HOLD = Object.freeze({
  id: 'press', start: START, dials: DIALS, layout, judge, readout, title: 'Set the press', grains: true,
  goal: 'Set the gap, the fill and the quoting so that what the program prints equals its source, letter for letter.',
  camera: Object.freeze({ ...close([-1.4, -0.95, 0], 8.6), phone: Object.freeze({ look: [-1.35, -0.3, 0], span: 4.0 }) }),
});
