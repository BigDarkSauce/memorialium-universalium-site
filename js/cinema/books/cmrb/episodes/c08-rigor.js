/**
 * Station c08 (book cmrb): the proofs of its cast, for the film and its three dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the same js/core/cmrb functions the films draw with (art, learn, laminar, attention,
 * c08-matching) over twenty or more cases, or over a whole stated domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { art1, and, size, matchCases, resonanceShare } from '../../../../core/cmrb/art.js';
import { gsd, outstar } from '../../../../core/cmrb/learn.js';
import { gainToy } from '../../../../core/cmrb/laminar.js';
import { volition } from '../../../../core/cmrb/attention.js';
import { P0, cell, fullCell, fullRate, row, placed, ROW, drift, LETTER, ehrenstein, EHR } from '../../../../core/cmrb/c08-matching.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const KS = Object.keys(LETTER);
const SETS4 = []; for (let a = 0; a < 8; a += 1) for (let b = a + 1; b < 8; b += 1) for (let c = b + 1; c < 8; c += 1) for (let d = c + 1; d < 8; d += 1) SETS4.push([KS[a], KS[b], KS[c], KS[d]]);
const thrice = (S) => { const seq = []; for (let r = 0; r < 3; r += 1) for (const k of S) seq.push({ id: `${k}${r}`, v: LETTER[k] }); return seq; };
const matchOf = (I, w) => size(and(I, w)) / size(I);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const bits = (n, k) => Array.from({ length: k }, (_, i) => (n >> i) & 1);

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c08 -------------------------------------------------
  'c08.drifts': P('The stone answers only what it learned: after any four of our letters are learned (three passes, vigilance 0.9), a learned letter is met by direct access (no reset, no new category, its prototype unchanged), and an unlearned one gets a new category exactly when no prototype matches it at vigilance.',
    () => every(SETS4.flatMap((S) => KS.map((p) => [S, p])), ([S, p]) => {
      const seq = thrice(S); const before = art1(seq, { rho: 0.9 }).categories.map((c) => c.w);
      const t = art1([...seq, { id: 'p', v: LETTER[p] }], { rho: 0.9 }).trace.at(-1);
      if (S.includes(p)) return !t.isNew && !t.changed && t.resets.length === 0 ? true : `learned ${p} not met directly`;
      const mm = Math.max(...before.map((w) => matchOf(LETTER[p], w)));
      return t.isNew === (mm < 0.9) ? true : `unlearned ${p}: new ${t.isNew}, best match ${mm}`;
    })),
  'c08.rare-events': P('A rare letter shown once, after any four letters were learned: with the matching rule (vigilance 0.9) it is learned in that one trial, and when it matches no prototype at vigilance every older prototype is unchanged; with the winner replaced by the input (no top-down matching), whenever the rare letter wins an old category, that category\'s prototype is overwritten by it.',
    () => every(SETS4.flatMap((S) => KS.filter((k) => !S.includes(k)).map((p) => [S, p])), ([S, p]) => {
      const seq = thrice(S); const b = art1(seq, { rho: 0.9 }).categories.map((c) => c.w);
      const run = art1([...seq, { id: 'p', v: LETTER[p] }], { rho: 0.9 }); const t = run.trace.at(-1); const a = run.categories.map((c) => c.w);
      if (!same(t.w, and(LETTER[p], t.w)) || !t.changed) return 'not learned in one trial';
      if (t.isNew && !b.every((w, j) => same(w, a[j]))) return 'an old prototype changed';
      const rb = art1(seq, { rho: 0.9, rule: 'replace' }).categories.map((c) => c.w); const rr = art1([...seq, { id: 'p', v: LETTER[p] }], { rho: 0.9, rule: 'replace' });
      const j = rr.trace.at(-1).chosen; const ra = rr.categories.map((c) => c.w);
      if (j < rb.length && !same(ra[j], LETTER[p])) return 'replace did not rewrite';
      return ra.every((w, k) => k === j || k >= rb.length || same(w, rb[k])) ? true : 'replace touched another category';
    })),
  'c08.tuned-strings': P('Learning moves a trace 1 − e^(−t/τ) of the way while the gate is open (learn.gsd from 0 to 1): a flicker of a tenth of τ or less moves it under 0.1, a resonance of 2τ or more moves it over 0.86, and longer resonance always moves it further.',
    () => every(grid([0.25, 0.5, 1, 2, 4], [0.01, 0.1, 2, 3, 5]), ([tau, k]) => {
      const t = k * tau; const s = resonanceShare(tau, t);
      if (!near(s, gsd(0, 1, 1 / tau, 1, t), 1e-12)) return 'not the gated trace';
      if (k <= 0.1 && !(s < 0.1)) return `flicker ${s}`;
      if (k >= 2 && !(s > 0.86)) return `resonance ${s}`;
      return resonanceShare(tau, t * 1.5) > s ? true : 'not monotone';
    })),
  'c08.balances': P('On every setting of the row (expectation on or off, input on or off, the prototype at each of its four places) and for A = 0.25, 0.5 and 1 with B = C = 1: input alone and matches fire, primes and mismatches rest at exactly 0, empty cells under an expectation sink below rest, and the lamps lit are exactly I ∧ V when both are on and none when the prototype is alone.',
    () => every(grid([0, 1], [0, 1], [0, 1, 2, 3], [0.25, 0.5, 1]), ([e, i, s, A]) => {
      const r = row({ expect: !!e, input: !!i, shift: s }, { A, B: 1, C: 1 });
      for (const c of r.cells) {
        if ((c.kind === 'match' || c.kind === 'bottom-up') && !(c.x > 0)) return `${c.kind} does not fire`;
        if ((c.kind === 'prime' || c.kind === 'mismatch' || c.kind === 'rest') && !near(c.x, 0, 1e-12)) return `${c.kind} not at rest`;
        if (c.kind === 'pressed' && !(c.x < 0)) return 'pressed not below rest';
      }
      if (e && i && !same(r.attended, and(ROW.I, placed(ROW.V, s, ROW.I.length)))) return 'lit is not I ∧ V';
      if (e && !i && r.attended.some(Boolean)) return 'the prototype alone lit a lamp';
      return true;
    }), { cases: 48, domain: 'expectation × input × the four places × A ∈ {0.25, 0.5, 1}, B = C = 1' }),
  'c08.organ-stop': P('The stop decides: with B = C = 1 a prime alone fires exactly when volition scales the on-centre\'s inhibition below 1 (unit count 1 − s), stays silent at balance or above, and a match still fires at every setting.',
    () => every(grid([0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], [0.25, 0.5, 1]), ([s, A]) => {
      const p = { A, B: 1, C: 1 }; const x = cell(1, 1, s, p); const n = volition({ E: 1, inh: 1, scale: s, theta: 0 });
      if ((x > 1e-12) !== (s < 1)) return `prime at s = ${s}: ${x}`;
      if (!near(n.net, 1 - s, 1e-12) || n.fires !== (s < 1)) return 'count';
      return cell(2, 1, s, p) > 0 ? true : 'match silent';
    })),
  'c08.echo': P('In our drift toy the same input arrives each trial with one unexpected feature: matching by I ∧ w keeps the prototype exactly as it was (the unexpected weight stays 0), while explaining away learns the residual and every weight, the unexpected one included, converges to one half; attention as gain lifts a weak input more than a strong one.',
    () => every(grid([0.1, 0.2, 0.3, 0.45], [0, 1, 2, 3, 4]), ([r, noise]) => {
      const I = [1, 1, 1, 1, 1]; const w0 = I.map((_, i) => (i === noise ? 0 : 1));
      const a = drift({ rule: 'art', I, w0, r, trials: 60 }).at(-1).w; const s = drift({ rule: 'suppress', I, w0, r, trials: 60 }).at(-1).w;
      if (!same(a, w0)) return 'ART moved the prototype';
      if (s.some((v) => !near(v, 0.5, 1e-3))) return `explaining away: ${s}`;
      const weak = gainToy(0.1 + r, { A: 1, B: 1, gT: 1 }); const strong = gainToy(4 + 10 * r, { A: 1, B: 1, gT: 1 });
      return weak.change > strong.change ? true : 'gain';
    })),
  // ------------------------------------------------------------- dive c08d1 ------------------------------------------------
  'c08d1.many-to-one': P('Many shapes, one funnel: after a letter is learned, every variant of it with one cell missing resonates with the same category (no new category), whatever the vigilance, because its match with the prototype is complete.',
    () => every(KS.flatMap((k) => LETTER[k].map((v, i) => (v ? [k, i] : null)).filter(Boolean).slice(0, 4)).flatMap(([k, i]) => [0.5, 0.9].map((rho) => [k, i, rho])), ([k, i, rho]) => {
      const v = LETTER[k].map((x, j) => (j === i ? 0 : x));
      const t = art1([{ id: k, v: LETTER[k] }, { id: 'v', v }], { rho }).trace.at(-1);
      return t.chosen === 0 && !t.isNew && near(t.match, 1) ? true : `${k} minus cell ${i}`;
    })),
  'c08d1.thread': P('A thread pulled to the bell: an outstar\'s weights from each funnel move toward the bell\'s pattern as |z − h| = |z0 − h|·e^(−M f t) (learn.outstar), so both funnels end up predicting one name.',
    () => every(grid([[0, 0, 0], [0.5, 0.2, 0.9]], [[1, 0, 0], [0, 1, 0.5]], [0.5, 1, 2], [1, 3]), ([z0, h, M, t]) => {
      const z = outstar(z0, h, 1, M, t);
      return z.every((zi, i) => near(Math.abs(zi - h[i]), Math.abs(z0[i] - h[i]) * Math.exp(-M * t), 1e-12)) ? true : 'outstar';
    })),
  'c08d1.one-to-many': P('A second prediction about one object: for every ordered pair of our letters, with the winner replaced by the input the first is erased whenever the second wins its category, while with the matching rule (vigilance 0.9) the first keeps its prototype unless the second matches it at vigilance, when it is refined to their overlap.',
    () => every(KS.flatMap((x) => KS.filter((y) => y !== x).map((y) => [x, y])), ([x, y]) => {
      const seq = [{ id: x, v: LETTER[x] }, { id: y, v: LETTER[y] }];
      const rep = art1(seq, { rho: 0.9, rule: 'replace' });
      if (rep.trace[1].chosen === 0 && (rep.categories.length !== 1 || !same(rep.categories[0].w, LETTER[y]))) return 'replace kept the first';
      const m = art1(seq, { rho: 0.9 }); const w = m.categories[0].w;
      const fits = matchOf(LETTER[y], LETTER[x]) >= 0.9;
      return same(w, fits ? and(LETTER[x], LETTER[y]) : LETTER[x]) ? true : `${x} then ${y}`;
    })),
  'c08d1.amnesia': P('With the orienting system gone, vigilance is zero: over any four of our letters shown three times, no presentation is ever reset, and the run never forms more categories than at vigilance 0.9.',
    () => every(SETS4, (S) => {
      const z = art1(thrice(S), { rho: 0 }); const h = art1(thrice(S), { rho: 0.9 });
      if (z.trace.some((s) => s.resets.length)) return 'a reset at vigilance 0';
      return z.categories.length <= h.categories.length ? true : 'more categories at 0';
    })),
  // ------------------------------------------------------------- dive c08d2 ------------------------------------------------
  'c08d2.on-off': P('Unoriented cells around a dark line (our balanced centre-surround cells): for centre widths 0.4 and 0.5, surround widths 1.3 to 2 and gaps 0.75 to 1.5, an ON cell beside the flank responds more than one beyond the end, and an OFF cell inside the line near its end more than one at its middle.',
    () => every(grid([0.4, 0.5], [1.3, 1.5, 2.0], [0.75, 1.0, 1.25, 1.5]), ([sc, ss, gap]) => {
      const e = ehrenstein({ ...EHR, sc, ss, gap, dx: 0.1 });
      if (!(e.flank > e.end)) return `ON flank ${e.flank} end ${e.end}`;
      return e.offEnd > e.offMid ? true : `OFF end ${e.offEnd} mid ${e.offMid}`;
    })),
  'c08d2.feedback': P('Matched feedback reverses the prediction: without it the end of a line is dimmer than its flank; with an on-centre gain of 1 or more at the ends and an off-surround of 0.3 or more at the flanks the end is brighter, and on dry paper (no retinal input) the gain gives exactly nothing.',
    () => every(grid([1, 1.5, 2, 3], [0.3, 0.5, 0.7, 0.9, 1.0]), ([gain, side]) => {
      const e = ehrenstein({ ...EHR, gain, side });
      if (!(e.before.end < e.before.flank)) return 'no dark prediction';
      if (!(e.after.end > e.after.flank)) return `gain ${gain}, side ${side}`;
      return e.dry === 0 ? true : 'lit dry paper';
    })),
  'c08d2.signature': P('The steady-state signature the experiments test: for every A and B = C tried, a prime rests at 0, a mismatch rests at 0, a match fires, and in one step a match stays below input alone (its amplification needs the loop).',
    () => every(grid([0.1, 0.25, 0.5, 1, 2, 4, 8], [0.5, 1, 3]), ([A, B]) => {
      const c = matchCases({ A, B, C: B });
      if (!near(c.prime.x, 0, 1e-12) || !near(c.mismatch.x, 0, 1e-12)) return 'prime or mismatch moved';
      return c.match.x > 0 && c.match.x < c.bottomUp.x ? true : 'match';
    })),
  'c08d2.attended': P('For every one of the 256 inputs on eight features and every place of the prototype, the cells left firing are exactly I ∧ V.',
    () => every(grid(Array.from({ length: 256 }, (_, n) => n), [0, 1, 2, 3]), ([n, s]) => {
      const I = bits(n, 8); const r = row({ I, shift: s });
      return same(r.attended, and(I, placed(ROW.V, s, 8))) ? true : `input ${n} place ${s}`;
    }), { cases: 1024, domain: 'all 256 inputs on eight features × the four places of the prototype' }),
  // ------------------------------------------------------------- dive c08d3 ------------------------------------------------
  'c08d3.derive': P('Setting the rate to zero is right: for every case tried, x = [B(I + T) − C(αT + U)]/[A + I + T + αT + U] makes the rate exactly zero, and integrating dx/dt from rest lands on it.',
    () => every(grid([0.5, 1], [[1, 1], [1, 2]], [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [2, 1, 0.5]], [0.5, 1]), ([A, [B, C], [I, T, U], alpha]) => {
      const q = { A, B, C, I, T, alpha, U }; const x = fullCell(q);
      if (!near(fullRate(x, q), 0, 1e-12)) return 'rate not zero';
      let y = 0; const dt = 0.002; for (let k = 0; k < 6000; k += 1) y += dt * fullRate(y, q);
      return near(y, x, 1e-6) ? true : `integrated ${y} against ${x}`;
    })),
  'c08d3.art-matching': P('The four cases of the counting rule for every A and B = C tried: input alone fires, a prime is silent at 0, a match fires, a mismatch is suppressed to 0; at A = 0.5, B = C = 1 they are 0.667, 0, 0.286 and 0.',
    () => {
      const r = every(grid([0.1, 0.25, 0.5, 1, 2, 4, 8], [0.5, 1, 3]), ([A, B]) => {
        const c = matchCases({ A, B, C: B });
        return c.bottomUp.fires && !c.prime.fires && c.match.fires && !c.mismatch.fires ? true : `A ${A} B ${B}`;
      });
      if (!r.ok) return r;
      const c = matchCases(P0); const got = [c.bottomUp.x, c.prime.x, c.match.x, c.mismatch.x].map((v) => Math.round(v * 1000) / 1000).join();
      return got === '0.667,0,0.286,0' ? r : { ok: false, cases: r.cases, fault: got };
    }),
  'c08d3.balance': P('A lens that only primes: an expectation alone (T > 0, no input) stays at or below rest exactly when its off-surround gain onto its own on-centre is at least B/C.',
    () => every(grid([0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3], [[1, 1], [1, 2], [2, 1]], [1, 2]), ([alpha, [B, C], T]) => {
      const x = fullCell({ A: 0.5, B, C, I: 0, T, alpha, U: 0 });
      return (x <= 1e-12) === (alpha >= B / C - 1e-12) ? true : `α ${alpha}, B ${B}, C ${C}: ${x}`;
    })),
  'c08d3.restoration': P('Phonemic restoration: any noise that contains the expected sounds fires exactly the expected sounds (two against one) wherever the prototype stands, while silence fires nothing (one against one).',
    () => every(grid([0, 1, 2, 3], Array.from({ length: 8 }, (_, n) => n)), ([s, n]) => {
      const V = placed(ROW.V, s, 8); const extra = bits(n, 3); let k = 0;
      const I = V.map((v) => (v ? 1 : extra[(k++) % 3]));
      const r = row({ I, shift: s });
      if (!same(r.attended, V)) return `noise ${n} at ${s}`;
      return row({ I, shift: s, input: false }).attended.some(Boolean) ? 'silence fired' : true;
    })),
});
