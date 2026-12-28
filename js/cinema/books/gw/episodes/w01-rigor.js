/**
 * Film w01 (book gw): the proofs its cast rests on. Every case could fail, and each check takes the premise whose removal breaks
 * it, so tests/cinema-w01.test.mjs can remove it and watch the proof fail. No law is compared with itself: the floors drawn are
 * counted from the pieces against the laws' own integration, and the laws are compared in two separately written forms.
 */
import * as L from '../../../../core/gw/laws.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { bridge, cordsFor, frameOf, pails, BR } from './w01-kit.js';
import { CORDS, FOUR, keptBy, keptIn } from './w01-values.js';
import { gateAt, openFor, doneAt } from './w01-sets2.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Twenty states of a link, spread over the open square (a fixed low-discrepancy walk). */
const STATES = range(24).map((i) => [((i + 1) * 0.61803399) % 1, ((i + 1) * 0.75487767) % 1]);

/** The cords lying on a drawn bridge, a stump counted by its length. */
export function cordsDrawn(pieces, id) {
  const whole = pieces.find((p) => p.id === `${id}-cords`)?.paths.length ?? 0; const s = pieces.find((p) => p.id === `${id}-stump`);
  const wide = 2 * BR.z * 0.86; return whole + (s ? (s.b[2] - s.a[2]) / wide : 0);
}
/** Twenty-four floors: a trace fades freely for t units by Heun's method; the cords drawn are its share, to a sixteenth of a cord. */
export const bridgeCheck = (cords = CORDS) => run(range(24).map((i) => {
  const t = 2.3 * i; const kept = keptIn('68plain', 0, 0, t); const n = cordsDrawn(bridge('q', { kept }), 'q');
  return [Math.abs(n - cords * Math.exp(-0.05 * t)) <= 1 / 16 + 1e-6, `${t} units: ${n} cords drawn, ${cords * Math.exp(-0.05 * t)} due`];
}));

/** The four moments add up to one, and the loss of (1,1,1) is all but the moment that writes. */
export const momentsCheck = (drop = null) => run(STATES.map(([s, x]) => {
  const m = L.moments(s, x); const sum = Object.entries(m).filter(([k]) => k !== drop).reduce((q, [, v]) => q + v, 0);
  return [Math.abs(sum - 1) < 1e-12 && Math.abs(L.fadeOf([1, 1, 1], s, x) - (1 - s * x)) < 1e-12, `s ${s}, x ${x}: the moments add to ${sum}`];
}));

/**
 * The family at equal rates against the later laws written out by themselves: free fading v s x − u z and gated fading
 * s (v x − u z), on 24 states each; and each pail hangs open exactly where its weight is not nought (three pails, four laws).
 */
export const familyCheck = (u = 0.5, v = 0.5) => run([
  ...STATES.flatMap(([s, x], i) => { const z = ((i + 1) * 0.569840291) % 1; const o = { u, v };
    return [[Math.abs(L.family([1, 1, 1])(z, s, x, o) - (v * s * x - u * z)) < 1e-12, `free fading differs at s ${s}, x ${x}, z ${z}`],
      [Math.abs(L.family([0, 1, 0])(z, s, x, o) - s * (v * x - u * z)) < 1e-12, `gated fading differs at s ${s}, x ${x}, z ${z}`]]; }),
  ...FOUR.flatMap((f) => { const p = pails('q', f.weights, { tall: true }); return [1, 0, 2].map((k, i) => [(p.find((q) => q.id === `q-pail${i}`).material === 'brass') === (f.weights[k] > 0), `${f.id}: pail ${i}`]); }),
]);

/** The gated clock moves only while its gate is open, the other always: 40 steps of half a second. */
export const clocksCheck = (gated = true) => run(range(40).map((i) => {
  const a = i * 0.5; const b = a + 0.5; const [f0, g0] = doneAt(a); const [f1, g1] = doneAt(b); const open = openFor(b) - openFor(a);
  const should = gated ? 0.042 * open : 0.042 * 0.5; void gateAt;
  return [f1 > f0 && Math.abs(g1 - g0 - should) < 1e-9, `${a} s: free ${f1 - f0}, gated ${g1 - g0}, due ${should}`];
}));

/** Silence wears every link of one sender by one factor, so their share stays: 24 pairs under the four weights. */
export const shareCheck = (uneven = 0) => run(STATES.map(([p, q], i) => {
  const w = FOUR[i % 4].weights; const a = keptBy(w, 0, 0, 7 + i); const b = keptBy(w, 0, 0, 7 + i + uneven * (i + 1) * (w[2] ? 1 : 0));
  return [Math.abs(L.share([p * a, q * b]) - L.share([p, q])) < 1e-12, `pair ${p}, ${q}: the share moved`];
}));

export const PROOFS = Object.freeze({
  'w01.bridge': Pr('The cords drawn on the floor are the share of the trace that free fading leaves, for 24 lengths of silence, to a sixteenth of a cord.', () => bridgeCheck()),
  'w01.moments': Pr('For 24 states of a link the four moments add up to one, and three open pails lose in all but the moment that writes.', () => momentsCheck()),
  'w01.pails': Pr('At equal rates the 1964 loss with weights (1,1,1) is free fading and with (0,1,0) gated fading, on 24 states each; a pail hangs open exactly where its weight is not nought.', () => familyCheck()),
  'w01.clocks': Pr('In 40 half-seconds the free clock always moves and the gated one moves only by the time its gate stood open.', () => clocksCheck()),
  'w01.share': Pr('Forty units or fewer of silence leave the share of two links as it was, for 24 pairs under the four laws.', () => shareCheck()),
});
void cordsFor; void frameOf;
