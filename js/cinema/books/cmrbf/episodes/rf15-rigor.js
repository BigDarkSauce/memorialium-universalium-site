/**
 * Station rf15 (book cmrbf): the proofs its film and dives rest on. Every case could fail: posteriors computed by the rule are
 * set against seeded populations counted person by person; recovered (d, c) against the model that made the rates and
 * against seeded trials; the ROC area by trapezoids against Φ(d/√2) and against seeded races; the optimal criterion against
 * 200 rival walls; the forced-choice score against seeded pairs; d′ under a gain against seeded trials. One file for the
 * station, so the film and its dives carry every proof.
 */
import * as D from '../../../../core/cmrbf/detection.js';
import { rocArea, cdfNormal } from '../../../../core/cmrbf/prob.js';
import { race, gainD } from '../../../../core/cmrbf/rf15-film.js';
import { rng, normal } from '../../../../core/cmrbf/rf14-film.js';
import { P, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const within = (p, f, N) => Math.abs(p - f) <= 4.5 * Math.sqrt(Math.max(p * (1 - p), 1e-6) / N) + 1e-9;
/** Seeded yes/no trials: hit and false-alarm rates of the wall c for signal N(mu, sS²) and noise N(0, sN²). */
export function trials(N, seed, { mu = 1, sS = 1, sN = 1, c = 0.5 }) {
  const r = rng(seed); let h = 0; let fa = 0;
  for (let i = 0; i < N; i += 1) { if (mu + sS * normal(r) > c) h += 1; if (sN * normal(r) > c) fa += 1; }
  return { H: h / N, F: fa / N };
}

export const PROOFS = Object.freeze({
  'rf15.sieve': P('Bayes against counted people (seed 1501): for 5 prevalences (0.01 … 0.3) × 5 sensitivities (0.6 … 0.99), with false positives 0.05, a seeded population of 200000 people, each ill with the prevalence and positive with the sensitivity or the false-positive rate, has an ill share among its positives within 4.5 standard errors of posterior(); and in our burglar-and-quake model 400000 seeded worlds give P(burglar | bell) and P(burglar | bell, quake) within 4.5 standard errors of explainAway() (27 cases)', () => {
    const cases = []; const N = 200000; let seed = 1501;
    for (const prev of [0.01, 0.05, 0.1, 0.2, 0.3]) for (const sens of [0.6, 0.75, 0.85, 0.9, 0.99]) {
      const r = rng(seed += 1); let pos = 0; let ill = 0;
      for (let i = 0; i < N; i += 1) { const sick = r() < prev; const p = r() < (sick ? sens : 0.05); if (p) { pos += 1; if (sick) ill += 1; } }
      const want = D.posterior(prev, sens, 0.05); cases.push([within(want, ill / pos, pos), `prev ${prev}, sens ${sens}: rule ${want.toFixed(4)}, counted ${(ill / pos).toFixed(4)} of ${pos}`]);
    }
    const ea = D.explainAway(); const r = rng(1599); let ring = 0; let rb = 0; let rq = 0; let rqb = 0;
    for (let i = 0; i < 400000; i += 1) { const b = r() < 0.01; const q = r() < 0.02; const on = r() < D.noisyOr(D.ALARM, [b, q]); if (on) { ring += 1; if (b) rb += 1; if (q) { rq += 1; if (b) rqb += 1; } } }
    cases.push([within(ea.first, rb / ring, ring), `P(burglar | bell): model ${ea.first.toFixed(4)}, worlds ${(rb / ring).toFixed(4)}`]);
    cases.push([within(ea.firstGivenSecond, rqb / rq, rq), `P(burglar | bell, quake): model ${ea.firstGivenSecond.toFixed(4)}, worlds ${(rqb / rq).toFixed(4)}`]);
    return run(cases);
  }),
  'rf15.heaps': P('the model read back (seed 1502): for 5 sensitivities d (0.25 … 3) × 5 walls c (−0.5 … 2), recover(sdt(d, c)) returns d and c to 1e−9 and the bias c − d/2; and 20000 seeded trials of each pair give hit and false-alarm rates within 4.5 standard errors of sdt (25 cases)', () => {
    const cases = []; let seed = 1502;
    for (const d of [0.25, 0.75, 1.5, 2.2, 3]) for (const c of [-0.5, 0, 0.5, 1.2, 2]) {
      const p = D.sdt(d, c); const back = D.recover(p.H, p.F); const t = trials(20000, seed += 1, { mu: d, c });
      cases.push([Math.abs(back.d - d) < 1e-9 && Math.abs(back.c - c) < 1e-9 && Math.abs(back.bias - (c - d / 2)) < 1e-9 && within(p.H, t.H, 20000) && within(p.F, t.F, 20000),
        `d ${d}, c ${c}: back (${back.d}, ${back.c}); seeded (${t.H.toFixed(4)}, ${t.F.toFixed(4)}) vs (${p.H.toFixed(4)}, ${p.F.toFixed(4)})`]);
    }
    return run(cases);
  }),
  'rf15.thread': P('the area under the thread: for 21 values of d′ from 0 to 4, trapezoids under 4000 traced walls give Φ(d′/√2) within 1e−5; for 6 of them a seeded race of 20000 pairs (seed 1503 on) gives a share within 4.5 standard errors of it; and for the wide signal N(0.6, 2²) the trapezoid area equals Φ(0.6/√5) within 1e−5 (28 cases)', () => {
    const cases = [];
    for (let i = 0; i <= 20; i += 1) { const d = i / 5; const a = D.trapezoidArea(D.rocCurve(d, 4000)); cases.push([Math.abs(a - rocArea(d)) < 1e-5, `d ${d}: trapezoids ${a}, Φ(d/√2) ${rocArea(d)}`]); }
    for (const [k, d] of [0, 0.5, 1, 1.5, 2, 3].entries()) { const s = race(d, 20000, 1503 + k); cases.push([within(rocArea(d), s, 20000), `race at d ${d}: ${s} vs ${rocArea(d)}`]); }
    const aw = D.trapezoidArea(D.rocCurve(0.6, 4000, 2)); cases.push([Math.abs(aw - rocArea(0.6, 2)) < 1e-5 && Math.abs(rocArea(0.6, 2) - cdfNormal(0.6 / Math.sqrt(5))) < 1e-12, `wide: ${aw} vs ${rocArea(0.6, 2)}`]);
    return run(cases);
  }),
  'rf15d1.balance': P('the ideal wall: for 20 (prior, cost) pairs (prior 0.05 … 0.5, a miss costing 1 to 10 false alarms; d = 1), optimalCriterion has an expected cost no greater than that of any of 200 rival walls from −3 to 3 (and, at equal costs, an accuracy no smaller); and seeded forced-choice pairs (20000, seed 1504 on) for d′ = 0.5, 1, 2 score within 4.5 standard errors of Φ(d′/√2) (23 cases)', () => {
    const cases = []; const walls = Array.from({ length: 200 }, (_, i) => -3 + (6 * i) / 199);
    for (let k = 0; k < 20; k += 1) {
      const prior = 0.05 + (0.45 * ((k * 7) % 20)) / 19; const cost = 1 + (k % 10); const c = D.optimalCriterion(1, prior, cost); const best = D.expectedCost(c, prior, 1, cost);
      const beaten = walls.find((w) => D.expectedCost(w, prior, 1, cost) < best - 1e-12); const accOk = cost !== 1 || walls.every((w) => D.accuracy(w, prior, 1) <= D.accuracy(c, prior, 1) + 1e-12);
      cases.push([beaten === undefined && accOk, `prior ${prior.toFixed(3)}, cost ${cost}: c* ${c.toFixed(4)} cost ${best.toFixed(5)}${beaten === undefined ? '' : `, beaten by ${beaten}`}`]);
    }
    for (const [k, d] of [0.5, 1, 2].entries()) { const s = race(d, 20000, 1504 + 10 * k); cases.push([within(D.twoAfc(d), s, 20000), `forced choice at d ${d}: ${s} vs ${D.twoAfc(d)}`]); }
    return run(cases);
  }),
  'rf15d2.lens': P('a gain on the signal, on everything, and a moved wall (seed 1505): for 10 gains (1.1 … 3), d′ recovered from 40000 seeded trials with the gain on the signal step only is within 0.06 of gainD(g, 1, 1), while with the gain on signal and noise alike it is within 0.06 of 1; and for 5 walls (−0.5 … 1.5) the recovered d′ stays within 0.06 of 1 while H and F both fall (25 cases)', () => {
    const cases = []; let seed = 1505; const N = 40000;
    for (let k = 0; k < 10; k += 1) {
      const g = 1.1 + (1.9 * k) / 9; const a = trials(N, seed += 1, { mu: g, c: g / 2 }); const b = trials(N, seed += 1, { mu: g, sS: g, sN: g, c: g / 2 });
      const da = D.recover(a.H, a.F).d; const db = D.recover(b.H, b.F).d;
      cases.push([Math.abs(da - gainD(g, 1, 1)) < 0.06, `gain ${g.toFixed(2)} on the signal: d′ ${da.toFixed(4)} vs ${gainD(g, 1, 1)}`]);
      cases.push([Math.abs(db - gainD(g, 1, 1, true)) < 0.06, `gain ${g.toFixed(2)} on everything: d′ ${db.toFixed(4)} vs 1`]);
    }
    let prev = null;
    for (const c of [-0.5, 0, 0.5, 1, 1.5]) {
      const t = trials(N, seed += 1, { mu: 1, c }); const d = D.recover(t.H, t.F).d;
      cases.push([Math.abs(d - 1) < 0.06 && (!prev || (t.H < prev.H && t.F < prev.F)), `wall ${c}: d′ ${d.toFixed(4)}, (${t.H.toFixed(4)}, ${t.F.toFixed(4)})`]); prev = t;
    }
    return run(cases);
  }),
});
