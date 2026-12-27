/**
 * Station rf19 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with
 * itself (plan sections 7b and 7c; synthesis ch19 "Corrections"): a gate's steady state and time constant measured from RK4
 * clamp runs of its own rate law (swapping α and β fails); the spike's charge budget and its bounds measured on simulated runs;
 * all-or-none as crossings of 0 mV with a subthreshold control; the integrate-and-fire interval against an Euler simulation (the
 * formula without the dead time fails); the step limits of the spike against simulated blow-ups; FitzHugh-Nagumo stability by
 * perturbing each equilibrium and watching it grow or fade, not by the sign of the trace formula.
 * One file for the station, so the film and its dives carry every proof.
 */
import * as S from '../../../../core/cmrbf/spike.js';
import * as R from '../../../../core/cmrbf/rf19-film.js';
import { stepRK4 } from '../../../../core/cmrbf/ode.js';
import { TABLE } from '../../../../core/cmrbf/rf19-table.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const KEYS = { m: ['am', 'bm'], h: ['ah', 'bh'], n: ['an', 'bn'] };
/** RK4 clamp run of dx/dt = α(1 − x) − βx at fixed V from x0: the end value and the time it covers 1 − 1/e of its way. */
export function clampRun(gate, V, x0, { swap = false } = {}) {
  const r = S.rates(V); const [ka, kb] = KEYS[gate]; const a = swap ? r[kb] : r[ka]; const b = swap ? r[ka] : r[kb];
  const f = (t, x) => [a * (1 - x[0]) - b * x[0]]; const dt = 0.001; let x = [x0]; let t = 0; let cross = null; const goal = 1 - Math.exp(-1);
  const end0 = a / (a + b); // only to know which way is up; the test compares the run's end with gates(), not with this
  const T = 20 / (a + b);
  while (t < T) { const y = stepRK4(f, t, x, dt); const u0 = (x[0] - x0) / (end0 - x0); const u1 = (y[0] - x0) / (end0 - x0); if (cross === null && u0 < goal && u1 >= goal) cross = t + (dt * (goal - u0)) / (u1 - u0); x = y; t += dt; }
  return { end: x[0], cross };
}

export const PROOFS = Object.freeze({
  'rf19.turnstiles': Pr('a gate\'s steady state and time constant, measured: for m, h and n at 8 clamp voltages (−90 … +30 mV), an RK4 run of the gate\'s own law dx/dt = α(1 − x) − βx from 0 (from 1 for h) ends within 10⁻⁶ of the x∞ the film shows and covers 1 − 1/e of its way at the τ the film shows, within 0.5 percent (24 cases; with α and β swapped the runs end at 1 − x∞ and fail)', () => {
    const cases = [];
    for (const g of ['m', 'h', 'n']) for (const V of [-90, -70, -50, -40, -30, -10, 10, 30]) {
      const shown = S.gates(V); const want = shown[g]; const tau = shown[`t${g}`]; const x0 = Math.abs(want - (g === 'h' ? 1 : 0)) < 1e-3 ? 0.5 : (g === 'h' ? 1 : 0);
      const r = clampRun(g, V, x0);
      cases.push([Math.abs(r.end - want) < 1e-6 && r.cross !== null && Math.abs(r.cross - tau) / tau < 0.005, `${g} at ${V} mV: ends ${r.end.toFixed(7)} (x∞ ${want.toFixed(7)}), crosses at ${r.cross?.toFixed(4)} (τ ${tau.toFixed(4)})`]);
    }
    return run(cases);
  }),
  'rf19.sluice': Pr('the spike\'s budget, measured on 20 simulated runs (1 ms pulses of 1.5 to 20 times threshold): the peak stays below ENa = +50 and the trough above EK = −77; the sodium charge that enters exceeds the least charge C(peak − rest) by more than five times, because potassium leaves at the same time; and charge balances: C(V_end − V_start) equals the pulse\'s charge minus the ionic charge integrated by the trapezoid rule, within 0.5 nC/cm²', () => {
    const cases = []; const r0 = S.rest().v;
    for (let j = 0; j < 20; j += 1) {
      const amp = TABLE.threshold * (1.5 + (18.5 * j) / 19); const tr = S.simulate({ pulses: [{ at: 0, dur: 1, amp }] }, { dt: 0.01, T: 20 });
      const bu = R.spikeBudget(tr, { rest: r0 }); const c = R.currents(tr); let q = 0;
      for (let k = 1; k < tr.v.length; k += 1) q += ((c.INa[k] + c.IK[k] + c.IL[k] + c.INa[k - 1] + c.IK[k - 1] + c.IL[k - 1]) / 2) * tr.dt;
      const lhs = S.HH.C * (tr.v.at(-1) - tr.v[0]); const rhs = amp * 1 - q; let low = Infinity; for (let k = Math.round(2 / tr.dt); k < tr.v.length; k += 1) low = Math.min(low, tr.v[k]);
      cases.push([bu.peak < S.HH.ENa && low > S.HH.EK && bu.ratio > 5 && Math.abs(lhs - rhs) < 0.5, `pulse ${amp.toFixed(2)}: peak ${bu.peak.toFixed(2)}, trough ${low.toFixed(2)}, ratio ${bu.ratio.toFixed(2)}, balance ${lhs.toFixed(3)} against ${rhs.toFixed(3)}`]);
    }
    return run(cases);
  }),
  'rf19.traps': Pr('all-or-none: 20 pulse amplitudes from 1.1 to 5 times the threshold all cross 0 mV, with peaks between 37 and 42 mV, and 6 amplitudes from 0.5 to 0.95 times it all stay below 0 mV (26 simulated runs)', () => {
    const cases = []; const peak = (amp) => { const tr = S.simulate({ pulses: [{ at: 5, dur: 1, amp }] }, { dt: 0.01, T: 30 }); let p = -Infinity; for (const v of tr.v) p = Math.max(p, v); return p; };
    for (let j = 0; j < 20; j += 1) { const k = 1.1 + (3.9 * j) / 19; const p = peak(k * TABLE.threshold); cases.push([p > 37 && p < 42, `${k.toFixed(3)}× threshold: peak ${p.toFixed(3)}`]); }
    for (const k of [0.5, 0.6, 0.7, 0.8, 0.9, 0.95]) { const p = peak(k * TABLE.threshold); cases.push([p < 0, `${k}× threshold: peak ${p.toFixed(3)} stays below 0`]); }
    return run(cases);
  }),
  'rf19.bucket': Pr('the integrate-and-fire interval: at 20 drives RI = 16 … 149 mV (τ 10 ms, θ 15 mV, dead time 2 ms), the rate 1/(d + τ ln(RI/(RI − θ))) agrees with an Euler simulation of τ dV/dt = −V + RI with reset and dead time (step 0.0005 ms) within 0.2 Hz (leaving out the dead time fails every case)', () => {
    const cases = [];
    for (let j = 0; j < 20; j += 1) { const RI = 16 + 7 * j; const f = S.lifRate(RI); const sim = S.lifSimulate(RI, { dt: 0.0005, T: 500 }).rate; cases.push([Math.abs(f - sim) < 0.2, `RI ${RI}: formula ${f.toFixed(3)}, simulation ${sim.toFixed(3)} Hz`]); }
    return run(cases);
  }),
  'rf19d1.stride': Pr('the step a spike demands, against simulated blow-ups of the 10 μA/cm² train (100 ms): every Euler run with a step below the linear limit 2C/g (g the train\'s largest total conductance) survives, as does every RK4 run below 2.785 C/g; and every run with a step beyond 1.5 times its limit blows up (22 runs; the fastest gate\'s limit 2τm would wrongly let 0.1 ms through)', () => {
    const cases = []; const st = R.stiffest(S.simulate(10, { dt: 0.01, T: 100 }));
    for (const dt of [0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05, 0.052, 0.054]) { const tr = S.simulate(10, { dt, T: 100, method: 'euler' }); cases.push([dt < st.euler && tr.blowup === null, `Euler ${dt}: below ${st.euler.toFixed(4)}, blow-up ${tr.blowup}`]); }
    for (const dt of [0.05, 0.06, 0.07, 0.075]) { const tr = S.simulate(10, { dt, T: 100, method: 'rk4' }); cases.push([dt < st.rk4 && tr.blowup === null, `RK4 ${dt}: below ${st.rk4.toFixed(4)}, blow-up ${tr.blowup}`]); }
    for (const dt of [0.085, 0.09, 0.1, 0.11, 0.12]) { const tr = S.simulate(10, { dt, T: 100, method: 'euler' }); cases.push([dt > 1.5 * st.euler && tr.blowup !== null, `Euler ${dt}: beyond 1.5 × ${st.euler.toFixed(4)}, blow-up ${tr.blowup}`]); }
    for (const dt of [0.115, 0.12, 0.13, 0.14]) { const tr = S.simulate(10, { dt, T: 100, method: 'rk4' }); cases.push([dt > 1.5 * st.rk4 && tr.blowup !== null, `RK4 ${dt}: beyond 1.5 × ${st.rk4.toFixed(4)}, blow-up ${tr.blowup}`]); }
    return run(cases);
  }),
  'rf19d2.fold': Pr('FitzHugh-Nagumo, by simulation: at 20 currents I = 0.05 … 1.95 a 10⁻³ perturbation of the equilibrium grows exactly when I lies between the two Hopf currents the film shows (20 cases; the claim "unstable for every I above the first Hopf point" fails 6); and kicks of 0.1 … 0.5 from rest at I = 0 return without passing v = 0 while kicks of 0.6 … 1.0 pass it (10 cases)', () => {
    const cases = []; const hopf = S.fhnHopf().I;
    for (let j = 0; j < 20; j += 1) { const I = 0.05 + 0.1 * j; const grows = R.fhnGrows(I); const between = I > hopf[0] && I < hopf[1]; cases.push([grows === between, `I ${I.toFixed(2)}: grows ${grows}, between the Hopf currents ${between}`]); }
    for (const dv of [0.1, 0.2, 0.3, 0.4, 0.5]) { const mx = R.fhnKick(dv); cases.push([mx < 0, `kick ${dv}: largest v ${mx.toFixed(3)}`]); }
    for (const dv of [0.6, 0.7, 0.8, 0.9, 1.0]) { const mx = R.fhnKick(dv); cases.push([mx > 1, `kick ${dv}: largest v ${mx.toFixed(3)}`]); }
    return run(cases);
  }),
});
