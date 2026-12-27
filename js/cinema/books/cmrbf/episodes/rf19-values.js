/**
 * Station rf19 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/spike.js (the Hodgkin-Huxley
 * model, squid rates and constants external), the station's own rf19-film.js, and the slow values of rf19-table.js (which a
 * test recomputes from rf19-recipe.js), rounded half up for the screen with true minus signs. Each value comes from the same
 * pulse, current or row of patches its scene draws. Nothing is typed by hand but the stimuli (ours, labelled on screen).
 */
import * as S from '../../../../core/cmrbf/spike.js';
import * as R from '../../../../core/cmrbf/rf19-film.js';
import { TABLE } from '../../../../core/cmrbf/rf19-table.js';
import { SD_DURS, REF_DELAYS, RATE_CURRENTS, AXON, SWING_CURRENTS, BISTABLE_I } from '../../../../core/cmrbf/rf19-recipe.js';
import { fmt } from './rf07-values.js';

export { S, R, TABLE, fmt, SD_DURS, REF_DELAYS, RATE_CURRENTS, AXON, SWING_CURRENTS, BISTABLE_I };
const f1 = (x) => fmt(x, 1); const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);
const sgn = (x, d) => (x > 0 ? `+${fmt(x, d)}` : fmt(x, d));

// ---- turnstiles and powers: the gates at fixed voltages -------------------------------------------------------------------
const G65 = S.gates(-65); const G0 = S.gates(0);
export const GATES = Object.freeze({
  g65: G65, g0: G0,
  m65: f4(G65.m), h65: f4(G65.h), n65: f4(G65.n), tm65: f3(G65.tm), th65: f3(G65.th), tn65: f3(G65.tn),
  m0: f4(G0.m), h0: f4(G0.h), n0: f4(G0.n), tm0: f3(G0.tm), th0: f3(G0.th), tn0: f3(G0.tn),
  fastest: fmt(Math.min(G65.th, G65.tn) / G65.tm, 0), // how many times faster m is than the faster of h and n, at rest
  half3: f3(0.5 ** 3), half4: f4(0.5 ** 4),
  amLimit: fmt(S.rates(-40).am, 6), amLeft: fmt(S.rates(-40 - 1e-6).am, 6), amRight: fmt(S.rates(-40 + 1e-6).am, 6),
}); // 0.0529 0.5961 0.3177 | 0.237 8.516 5.459 | 0.9742 0.0028 0.9087 | 0.239 1.027 1.645 | 23 | 0.125 0.0625 | 1.000000
export const STEP_TS = Object.freeze([0.1, 0.24, 0.5, 1]);
const FR = R.stepFractions([...STEP_TS]);
export const STEPS = Object.freeze({ raw: FR, m: FR.map((x) => f3(x.m)), m3: FR.map((x) => f3(x.m3)) }); // 0.342 0.634 0.876 0.985 | 0.054 0.279 0.689 0.957

// ---- sluice and spike: rest, one spike from a 1 ms pulse of 20 ---------------------------------------------------------------
const RS = S.rest();
export const REST = Object.freeze({ V: RS.v, v: f2(RS.v), m: f4(RS.m), h: f4(RS.h), n: f4(RS.n), h3: f3(RS.h), n3: f3(RS.n) }); // −65.00 0.0530 0.5960 0.3177
export const PULSE = Object.freeze({ at: 0, dur: 1, amp: 20 });
export const TRACE = S.simulate({ pulses: [PULSE] }, { dt: 0.01, T: 20 });
const SH = S.spikeShape(TRACE, { onset: 0 });
const at = (t) => { const k = Math.round(t / TRACE.dt); return { v: TRACE.v[k], m: TRACE.m[k], h: TRACE.h[k], n: TRACE.n[k] }; };
// the currents and charges from a run at 0.001 ms, so the peak is read at the voltage maximum (1.533 ms), where dV/dt = 0 and
// sodium's inflow equals potassium's and the leak's outflow
export const FINE = S.simulate({ pulses: [PULSE] }, { dt: 0.001, T: 20 });
const BU = R.spikeBudget(FINE, { rest: RS.v });
export const SPIKE = Object.freeze({
  peakV: SH.peak, peak: f1(SH.peak), tPeak: f2(SH.peakTime), width: f2(SH.width), troughV: SH.trough, trough: f1(SH.trough),
  h1: f3(at(1).h), h3: f3(at(3).h), n1: f3(at(1).n), n3: f3(at(3).n), h5: f3(at(5).h), n5: f3(at(5).n), at,
  INa: f1(-BU.INaPeak), IK: f1(BU.IKPeak), IL: f1(BU.ILPeak), tMax: f3(BU.tPeak), qNa: fmt(BU.qNa, 0), qK: fmt(BU.qK, 0), least: fmt(BU.least, 0), ratio: f1(BU.ratio), budget: BU,
  gNa: f1(BU.gNaMax), tNa: f2(BU.tNaMax), gK: f1(BU.gKMax), tK: f2(BU.tKMax),
}); // 40.5 1.53 1.18 −76.2 | h 0.539 0.089, n 0.350 0.770 | 294.5 264.4 | 1418 105 13.4 | 33.5 at 1.64, 12.7 at 3.13

// ---- traps, duration, refractory -------------------------------------------------------------------------------------------
const TH = TABLE.threshold;
const peakOf = (k) => { const tr = S.simulate({ pulses: [{ at: 5, dur: 1, amp: k * TH }] }, { dt: 0.01, T: 30 }); let p = -Infinity; for (const v of tr.v) p = Math.max(p, v); return p; };
export const TRAPS = Object.freeze({ thrV: TH, thr: f2(TH), within: f2(1.05 * TH), ks: [0.9, 1.1, 3], peaksV: [0.9, 1.1, 3].map(peakOf),
  peaks: [fmt(peakOf(0.9), 2), f1(peakOf(1.1)), f1(peakOf(3))] }); // 6.92 | −59.65 37.3 40.6
export const SD = Object.freeze({ durs: SD_DURS, ampV: TABLE.sd, amp: TABLE.sd.map(f2), charge: TABLE.sd.map((a, i) => f2(a * SD_DURS[i])) }); // 13.28? see test
export const REFR = Object.freeze({ delays: REF_DELAYS, thrV: TABLE.refractory,
  // the 5 ms value depends on the step (273.7 at 0.01 ms, about 272 at 0.001): said as an estimate
  five: fmt(Math.round(TABLE.refractory[3] / 10) * 10, 0),
  six: f1(TABLE.refractory[4]), eight: f1(TABLE.refractory[5]), ten: f1(TABLE.refractory[6]), fifteen: f1(TABLE.refractory[7]) }); // 270 107.0 43.6 23.5 7.8

// ---- wave: the row of patches -------------------------------------------------------------------------------------------------
const AX = TABLE.axon; const SHOWN = 10; // the first ten patches; the sealed far end lifts the last two
export const WAVE = Object.freeze({ shown: SHOWN, peaks: AX.peak, cross: AX.cross, passive: TABLE.axonPassive,
  lo: f1(Math.min(...AX.peak.slice(0, SHOWN))), hi: f1(Math.max(...AX.peak.slice(0, SHOWN))),
  gap: f2((AX.cross[SHOWN - 1] - AX.cross[0]) / (SHOWN - 1)), p2: f1(TABLE.axonPassive[1]), p6: f1(TABLE.axonPassive[5]) }); // 37.0 37.4 | 0.34 | −57.3 −64.6

// ---- bucket, lif, rates ----------------------------------------------------------------------------------------------------------
const rateAt = (I) => TABLE.rates[RATE_CURRENTS.indexOf(I)];
export const RATES = Object.freeze({ I: RATE_CURRENTS, hzV: TABLE.rates, hz: TABLE.rates.map(f1), at: (I) => f1(rateAt(I)), rheo: f2(TABLE.rheobase), rheoV: TABLE.rheobase,
  few6: fmt(S.spikes(S.simulate(6, { dt: 0.01, T: 300 })).length, 0),
  // rest stays stable up to this current (the largest real part of the Jacobian's eigenvalues crosses 0 there): a Hopf point
  hopf: f2(TABLE.restUnstable), hopfV: TABLE.restUnstable,
  // at 8, from rest at 0 it fires; started 0.5 mV off its own steady state it rests (the last 200 ms of 1 s)
  bi: { I: BISTABLE_I, hz: f1(TABLE.bistable.rate), steady: f1(TABLE.bistable.steady), still: fmt(TABLE.bistable.nearSteady[1] - TABLE.bistable.nearSteady[0], 3) },
  // the late swing at strong currents: [lowest, highest] V over the last 200 ms of 1 s; it never crosses 0 mV from 70 up
  swing: Object.fromEntries(SWING_CURRENTS.map((I, i) => [I, { lo: f1(TABLE.swings[i][0]), hi: f1(TABLE.swings[i][1]), hlo: f3(TABLE.swings[i][2]), hhi: f3(TABLE.swings[i][3]), x: TABLE.swings[i][4] }])),
}); // 55.1 58.3 68.3 78.6 86.5 108.6 0.0 | 6.25
export const LIF = Object.freeze({ tau: 10, theta: 15, dead: 2, RI: [10, 15, 16, 20, 30, 60, 150],
  hzV: [10, 15, 16, 20, 30, 60, 150].map((r) => S.lifRate(r)), hz: [10, 15, 16, 20, 30, 60, 150].map((r) => f1(S.lifRate(r))),
  sim20: f1(S.lifSimulate(20).rate), ceiling: fmt(1000 / 2, 0), interval20: f2(2 + 10 * Math.log(4)) }); // 0.0 0.0 33.6 63.0 112.0 205.1 327.5 | 63.0 | 500 | 15.86
export const POP_RI = Object.freeze([10, 12, 14, 15, 16, 18, 20, 25]);
export const POP = Object.freeze({ hzV: POP_RI.map((r) => R.lifPopulation(r)), hz: POP_RI.map((r) => f1(R.lifPopulation(r))), one: POP_RI.map((r) => f1(S.lifRate(r))) }); // 0.0 7.2 18.4 24.9 31.9 47.4 64.3 92.3

// ---- the hold: find the threshold --------------------------------------------------------------------------------------------
export const HOLDV = Object.freeze({ thr: f2(TH), top: f2(1.05 * TH), delay: 10, late: 4 });
void sgn;
