/**
 * The proofs of the dive w05d1 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes the premise as an
 * argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { BASE, lesson, cue, needed, focus, correcting, pairsRun, listRun, direct } from '../../../../core/gw/answers.js';
import { random } from '../../../../core/gw/brake.js';
import { every } from './w01-dkit.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]);
/** Trial by trial the answer is a little more available, by no step over a third of the last value; so a mark between two trials is passed at one trial and kept. */
export const clackCheck = (learns = true) => every(grid([0.0001, 0.0002, 0.0004], [0.8, 1.2], [0.3, 0.6], [3, 5]), ([gp, w, r, rest]) => { const a = lesson(6, 6, w, rest, { ...BASE, gp: learns ? gp : 0 }).lines.map((c) => cue(c, 6, [{ t: 0, i: 1 }], { r, from: 0.6 })[2]); return a.every((v, i) => !i || (v > a[i - 1] + 1e-9 && v < a[i - 1] * 1.34)) || a.map((v) => v.toPrecision(3)).join(' '); });
/** One more rival, one more bit of strength needed; if only strength counted, the number of rivals would not matter. */
export const rivalCheck = (standing = true) => every(grid([0.01, 0.05, 0.1, 0.2], [0.1, 0.3, 0.6], [2, 5, 10, 20]), ([rival, mark, n]) => { const need = (k) => (standing ? needed(k, rival, mark) : Math.max(mark, rival)); return need(n + 1) > need(n) + 1e-9 || `${need(n)} for ${n}, ${need(n + 1)} for one more`; });
/** An error held back is overtaken; an error that is said stays ahead (24 settings each). */
export const errorCheck = (held = true) => every(grid([0.3, 0.5], [0.4 + 0.3, 1], [1.2, 2], [0.05, 0.2, 0.4]), ([v, h1, w, r]) => { const run = correcting({ v, h1, w, r, talk: !held, trials: 6 }); return run.at(-1).right > run.at(-1).wrong || `the wrong line keeps ${run.at(-1).wrong} against ${run.at(-1).right}`; });
/** Back over onward is larger in pairs than in lists. */
export const pairCheck = (paired = true) => every(grid([0.7, 1, 2], [0.3, 0.5], [1, 2, 3, 4]), ([w, v, seed]) => { const p = paired ? pairsRun({ w, v, seed }) : listRun({ w, v }); const s = listRun({ w, v }); return p.back / p.forward > s.back / s.forward + 1e-9 || `${p.back / p.forward} against ${s.back / s.forward}`; });
/** Direct line over product: under a chain rule it would be 1 at every rate; here it more than doubles among three rates, so no rule of that kind holds. */
export const chainCheck = (field = true) => every(grid([0.0005, 0.001], [0.3, 0.4, 0.5, 0.6], [0.04, 0.05, 0.06]), ([gp, v, r]) => { const over = (w) => { const d = direct(w, { ...BASE, gp, v, r }); return (field ? d.straight : d.product) / d.product; }; const all = [0.5, 1, 2].map(over); return Math.max(...all) > 2 * Math.min(...all) || all.join(', '); });
/** The measure of standing out lies between 0 and 1, is 1 for one alone and 0 for equals. */
export const focusCheck = () => { const r = random(44); return every(range(200).map(() => range(2 + Math.floor(9 * r())).map(() => 0.01 + r())), (s) => { const f = focus(s); return (f >= -1e-12 && f < 1 && Math.abs(focus(s.map(() => 0.4))) < 1e-9 && focus(s.map((v, i) => (i ? 0 : v))) === 1) || String(f); }); };
export const D1 = Object.freeze({
  'w05d1.clack': P('in 24 settings the answer grows at every trial and by no leap', () => clackCheck()),
  'w05d1.rivals': P('in 48 settings one rival more asks for more strength', () => rivalCheck()),
  'w05d1.error': P('in 24 settings a wrong line that is held back is overtaken within five trials', () => errorCheck()),
  'w05d1.pairs': P('in 24 settings the way back is stronger, beside the way onward, in pairs than in lists', () => pairCheck()),
  'w05d1.chain': P('in 24 settings the direct line over the product of the steps more than doubles among three rates of showing', () => chainCheck()),
  'w05d1.focus': P('for 200 random sets of strengths the measure stays between 0 and 1', () => focusCheck()),
});
