/**
 * Station rf20 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself
 * (plan sections 7b and 7c; synthesis ch20 "Corrections"): release distributions counted by convolution against the binomial's
 * moments; the gate's exact solution against RK4 runs of its law; the dipole's ratio and decay read from RK4 runs of both gates
 * through onset and offset (with nearly non-depleting gates the ratio claim fails); the novelty rebound's sign and the Inverted U's
 * peak found by simulation and scan; habituation's transient ratio, runaway facilitation and the modulator's state dependence measured.
 * One file for the station, so the film and its dives carry every proof.
 */
import * as F from '../../../../core/cmrbf/rf20-film.js';
import * as Sy from '../../../../core/cmrbf/synapse.js';
import * as Gt from '../../../../core/cmrb/gate.js';
import * as D from '../../../../core/cmrb/dipole.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

/** The rebound-to-ON ratio read from an RK4 run of both gates (A, B as given, f(w) = w). */
export function simRatio(I, J, { A = 1, B = 1, dt = 0.002 } = {}) {
  const r = F.simulatedRebound({ I, J, A, B, dt, off: 13 }); return { ratio: r.rebound / r.on, decay: r.decay, r };
}

export const PROOFS = Object.freeze({
  'rf20.pods': Pr('release counted by convolution: for 20 pairs of n = 2 … 40 sites and p = 0.05 … 0.9 the count distribution of n equal sites sums to 1 and its mean and variance, summed from the shares, equal np and np(1 − p) within 10⁻¹⁰ and its shares equal the binomial of prob.js; and 10 uneven sets with mean probability 0.3 all keep the mean 3.0 and have a variance strictly below 2.10 (30 cases)', () => {
    const cases = [];
    for (let j = 0; j < 20; j += 1) {
      const n = 2 + 2 * j; const p = 0.05 + (0.85 * ((j * 7) % 20)) / 19; const r = F.releaseSites(Array(n).fill(p)); const b = F.binomialShares(n, p);
      const sum = r.shares.reduce((a, c) => a + c, 0); const same = r.shares.every((s, k) => near(s, b[k], 1e-12));
      cases.push([near(sum, 1, 1e-10) && near(r.mean, n * p, 1e-10) && near(r.variance, n * p * (1 - p), 1e-10) && same, `n ${n}, p ${p.toFixed(3)}: mean ${r.mean}, variance ${r.variance}`]);
    }
    for (let j = 1; j <= 10; j += 1) {
      const d = 0.025 * j; const ps = [...Array(5).fill(0.3 - d), ...Array(5).fill(0.3 + d)]; const r = F.releaseSites(ps);
      cases.push([near(r.mean, 3, 1e-10) && r.variance < 2.1 - 1e-6, `spread ±${d}: mean ${r.mean}, variance ${r.variance}`]);
    }
    return run(cases);
  }),
  'rf20.wheel': Pr('the gate\'s exact solution against RK4: for S in {0.5, 1, 3, 9} and t in {0.1, 0.3, 0.5, 1, 2, 4}, an RK4 run of dy/dt = A(B − y) − Sy (A = B = 1, step 0.001, from y = 1) matches y* + (1 − y*) e^(−(A + S)t) within 10⁻⁸ (24 cases; with the rate A in place of A + S every case fails)', () => {
    const cases = []; const p = { A: 1, B: 1 };
    for (const S of [0.5, 1, 3, 9]) {
      const tr = Gt.trajectory([[0, S]], { A: 1, B: 1, dt: 0.001, T: 4, y0: 1 });
      for (const t of [0.1, 0.3, 0.5, 1, 2, 4]) { const sim = tr.y[Math.round(t / 0.001)]; const ex = Gt.yAt(t, S, 1, p); cases.push([near(sim, ex, 1e-8), `S ${S}, t ${t}: RK4 ${sim}, exact ${ex}`]); }
    }
    return run(cases);
  }),
  'rf20.twins': Pr('the dipole\'s rebound, read from RK4 runs of both gates through onset and offset (step 0.002, f(w) = w, A = B = 1): for I in {0.25, 0.5, 1, 2, 3} and J in {0.5, 1, 2, 3, 5} the rebound just after offset over the ON plateau just before it equals f(I)/A within 0.2 percent and the measured decay rate equals A + f(I) within 0.5 percent (25 runs; read with A = 20 the ratio is 0.05, not the f(I) = 1 the claim with A = 1 would give)', () => {
    const cases = [];
    for (const I of [0.25, 0.5, 1, 2, 3]) for (const J of [0.5, 1, 2, 3, 5]) {
      const { ratio, decay } = simRatio(I, J); cases.push([Math.abs(ratio / I - 1) < 2e-3 && Math.abs(decay / (1 + I) - 1) < 5e-3, `I ${I}, J ${J}: ratio ${ratio.toFixed(5)}, decay ${decay.toFixed(4)}`]);
    }
    return run(cases);
  }),
  'rf20.flood': Pr('the novelty rebound and the Inverted U, measured: for 24 settings (A in {0.5, 1, 2}, I in {0.5, 2}, J in {1, 3}, ΔI = A/2 and 2A) the net output just after the arousal step in an RK4 run is negative (OFF wins) exactly when CΔI > A (C = 1); and for Γ in {0.5, 1, 1.5, 2} and J in {0.5, 1, 2} a scan of the steady ON response over I finds its peak at I = Γ within 10⁻³ (12 cases)', () => {
    const cases = [];
    for (const A of [0.5, 1, 2]) for (const I of [0.5, 2]) for (const J of [1, 3]) for (const dI of [A / 2, 2 * A]) {
      const net = F.simulatedJump({ I, J, dI, A, B: 1, dt: 0.002 }); cases.push([(net < -1e-9) === (dI > A), `A ${A}, I ${I}, J ${J}, ΔI ${dI}: net ${net.toFixed(6)}`]);
    }
    for (const G of [0.5, 1, 1.5, 2]) for (const J of [0.5, 1, 2]) { const pk = Sy.invertedUPeak({ J, G, A: 1, B: 1 }); cases.push([near(pk.I, G, 1e-3), `Γ ${G}, J ${J}: peak at ${pk.I.toFixed(5)}`]); }
    return run(cases);
  }),
  'rf20d1.bursts': Pr('habituation measured: for 20 steps from S to a new S′ (A in {0.5, 1, 2}) an RK4 run gives a jump over its steady change equal to (A + S′)/A within 10⁻⁴; a facilitating gate dy/dt = A(B − y) + kSy more than doubles between 10 and 20 time units exactly when kS > A (10 cases; below, it settles at AB/(A − kS)); and on the slow ramp S = 2 − 0.1t the output rises for the first half unit while S falls (1 case)', () => {
    const cases = [];
    for (let j = 0; j < 20; j += 1) {
      const A = [0.5, 1, 2][j % 3]; const S0 = 0.5 + 0.25 * (j % 4); const S1 = S0 + 0.5 + 0.5 * Math.floor(j / 4); const p = { A, B: 1 };
      const tr = Gt.trajectory([[0, S0], [1, S1]], { A, B: 1, dt: 0.001, T: 1 + 40 / (A + S1) });
      const before = tr.T[Math.round(0.999 / 0.001)]; const jump = tr.T[Math.round(1 / 0.001)] - before; const settled = tr.T.at(-1) - before;
      cases.push([near(jump / settled, (A + S1) / A, 1e-4) && near(before, Gt.steady(S0, p).T, 1e-6), `A ${A}, ${S0} → ${S1}: ratio ${(jump / settled).toFixed(6)} against ${((A + S1) / A).toFixed(6)}`]);
    }
    for (const [k, S] of [[0.5, 1], [0.5, 1.5], [0.25, 2], [0.4, 2], [0.2, 4], [0.5, 2.5], [0.5, 3], [1, 1.5], [0.25, 6], [0.4, 4]]) {
      const y10 = F.facilitating({ k, S, T: 10, dt: 0.002 }); const y20 = F.facilitating({ k, S, T: 20, dt: 0.002 });
      cases.push([(y20 > 2 * y10) === (k * S > 1), `k ${k}, S ${S}: y(10) ${y10.toFixed(3)}, y(20) ${y20.toFixed(3)}`]);
    }
    const rp = F.gatedRun((t) => 2 - 0.1 * t, { y0: 0.25, T: 0.5, dt: 0.001 }); cases.push([rp.out.at(-1) > rp.out[0] + 0.05, `ramp: output ${rp.out[0]} → ${rp.out.at(-1)}`]);
    return run(cases);
  }),
  'rf20d2.modulators': Pr('a modulator\'s effect depends on the state: for 20 arousals I = 0.1 … 3.9 away from Γ = 1 (J = 1, A = B = 1) a small rise of I raises the steady ON response exactly when I < Γ (finite differences of the dipole\'s steady state); and for 10 refill rates A = 0.5 … 5 the rebound-to-ON ratio read from RK4 runs at I = 1, J = 2 falls as A rises and equals 1/A within 0.3 percent (30 cases)', () => {
    const cases = []; const p = { J: 1, G: 1, A: 1, B: 1 };
    for (let j = 0; j < 20; j += 1) { const I = 0.1 + 0.2 * j; if (near(I, 1, 0.05)) continue; const h = 1e-4; const d = D.invertedU(p, I + h) - D.invertedU(p, I - h); cases.push([(d > 0) === (I < 1), `I ${I.toFixed(2)}: ON change ${d.toExponential(3)}`]); }
    let last = Infinity;
    for (let j = 0; j < 10; j += 1) { const A = 0.5 + 0.5 * j; const { ratio } = simRatio(1, 2, { A }); cases.push([ratio < last && Math.abs(ratio * A - 1) < 3e-3, `A ${A}: ratio ${ratio.toFixed(5)}`]); last = ratio; }
    return run(cases);
  }),
});
