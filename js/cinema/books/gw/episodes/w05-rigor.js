/**
 * Film w05 (book gw): the proofs its cast rests on. Every case could fail, and each check takes the premise whose removal breaks
 * it, so tests/cinema-w05.test.mjs can remove it and watch the proof fail. What is drawn (prints on the glass, places on the
 * field, levels in the jars, snowballs in the air) is read back from the pieces and set against the pure module.
 */
import * as A from '../../../../core/gw/averages.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { FIELD, PANE, printsOf, meanPlace, walkerAt, xOf } from './w05-kit.js';
import { holdLayout, levelsAt, balls, lampX } from './w05-sets2.js';
import * as V from './w05-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
/** Thirty classes, spread over the 3,125 by a fixed walk. */
const CLASSES = range(30).map((c) => range(5).map((i) => A.JUMPS[(c * 7 + i * i * 3 + c * i) % 5]));

/** The height of each print on the glass is the count of tracks that have reached the far bank by that trial: 30 classes, 6 readings. */
export const paneCheck = (of = 5) => run(CLASSES.flatMap((jumps) => {
  const drawn = holdLayout(Object.fromEntries(V.NAMES.map((n, i) => [n, jumps[i]]))).filter((p) => p.id.startsWith('ch-mean'));
  return A.READS.map((t, k) => { const over = jumps.filter((j, i) => printsOf(i, j, t).at(-1)[2] < 0).length; const m = (drawn[k].pos[1] - PANE.y0) / PANE.h; return [near(m, over / of), `${jumps} at ${t}: ${m} drawn, ${over} of ${of} across`]; });
}));

/** No print of any walker lies over the ditch, and the mean of the five places does, at trials 2 to 8: 55 prints and 4 means. */
export const trackCheck = (jumps = A.JUMPS) => run([
  ...jumps.flatMap((j, i) => printsOf(i, j, 10).map((p) => [Math.abs(p[2]) > FIELD.ditch && near(p[1], FIELD.top), `walker ${i}: a print at ${p}`])),
  ...[2, 4, 6, 8].map((t) => { const p = meanPlace(jumps.map((j, i) => walkerAt(i, j, t))); return [Math.abs(p[2]) < FIELD.ditch && near(p[0], xOf(t)) && near(p[2], FIELD.leap * (0.5 - t / 10)), `trial ${t}: the mean stands at ${p}`]; }),
]);

/** Two classes draw one slope exactly when they have the same jumps in another order: 30 classes; and the counts by product equal the counts by trying. */
export const crowdsCheck = (trials = A.JUMPS) => run([
  ...CLASSES.map((j) => [A.sameMean(j, A.JUMPS) === ([...j].sort((a, b) => a - b).join() === A.JUMPS.join()), `${j}`]),
  ...range(10).map((k) => { const target = A.meanCurve(CLASSES[k]); return [A.countCrowds({ trials, target }) === A.tryCrowds({ trials: A.JUMPS, target }), `class ${CLASSES[k]}: the two counts differ`]; }),
]);

/** After 0 to 23 lessons the mean answer is one and the same and the share of the taught receiver has grown each time; the jars always hold one jarful. */
export const scaleCheck = (divide) => {
  const runs = range(24).map((N) => A.afterLessons(N, { listen: 3, ...(divide ? { divide } : {}) }).peak);
  return run([...runs.map((p, N) => [near(p.mean, runs[0].mean, 1e-12) && (!N || p.share > runs[N - 1].share), `${N} lessons: mean ${p.mean}, share ${p.share}`]),
    ...range(24).map((i) => { const s = levelsAt(i * 0.7).reduce((a, b) => a + b, 0); return [near(s, 1), `${i * 0.7} s: the jars hold ${s}`]; })]);
};

/** What strikes the last lamp is what its own light would do at other times, for 6 speeds at 40 moments; each snowball lands when its blow is dealt. */
export const windowCheck = (lag = 0) => run([0.4, 0.5, 0.6, 0.7, 0.9, 1.1].flatMap((w) => {
  const row = { ...A.ROW, w };
  return [...range(40).map((k) => [near(A.blows(row, k * 0.2), A.asIfOwn({ ...row, T: row.T + lag }, k * 0.2)), `w ${w}, t ${k * 0.2}`]),
    ...Object.keys(row.reach).map(Number).map((k) => { const land = row.last * w + row.len / 2 + A.delays(row)[k - 2] + lag; const b = balls(row, land - 1e-6).find((q) => q.k === k); return [Boolean(b) && near(b.pos[0], lampX(row.last), 1e-4) && !balls(row, land + 1e-6).some((q) => q.k === k), `w ${w}: ball ${k}`]; })];
}));

export const PROOFS = Object.freeze({
  'w05.pane': Pr('For 30 classes of five and six readings, each print on the glass stands at the number of tracks across the ditch, divided by five.', () => paneCheck()),
  'w05.track': Pr('None of the 55 prints of the five walkers lies over the ditch; the mean of their places lies over it at trials 2, 4, 6 and 8.', () => trackCheck()),
  'w05.crowds': Pr('For 30 classes, the slope is the same exactly when the jumps are the same in another order; for ten slopes the product of choices equals the count by trying all 3,125.', () => crowdsCheck()),
  'w05.scale': Pr('After 0 to 23 lessons the mean answer of the four receivers does not differ by 1e-12, while the taught share grows with each; the drawn levels add to one jar at 24 moments.', () => scaleCheck()),
  'w05.window': Pr('For six speeds of the wave and 40 moments, blows from the row equal the last lamp\'s own light at other times; every snowball drawn lands at that delay.', () => windowCheck()),
});
