/**
 * Station rf19 (book cmrbf): the recipe for the station's slow values, those that need hundreds of thousands of simulated
 * Hodgkin-Huxley steps (a threshold by bisection, refractory thresholds, firing rates, the rheobase, the FitzHugh-Nagumo period
 * and kick boundary). The films read them from ./rf19-table.js so that loading the book does not run a second of simulation;
 * tests/cinema-rf19.test.mjs runs this recipe and requires the table to equal it. Pure: no DOM, no random source, no clock.
 */
import { threshold, refractory, rate, rheobase, fhnPeriod } from './spike.js';
import { fhnKickBoundary, fhnFastShare, axon, lateSwing, steadyState, restLosesStability } from './rf19-film.js';

/** The row of patches the film draws: twelve, joined by 2 mS/cm², a 1 ms pulse of 40 μA/cm² on the first (our model). */
export const AXON = Object.freeze({ n: 12, ga: 2, amp: 40, dur: 1, T: 30 });

export const SD_DURS = Object.freeze([0.5, 1, 2, 5, 10]);
export const REF_DELAYS = Object.freeze([2, 3, 4, 5, 6, 8, 10, 15]);
export const RATE_CURRENTS = Object.freeze([2, 5, 6, 6.5, 7, 10, 15, 20, 40, 80]);
/** Strong currents whose late swing (the last 200 ms of a 1 s run from rest) the film shows: block comes as the swings die. */
export const SWING_CURRENTS = Object.freeze([60, 70, 80, 100, 140, 155, 160]);
/** The current at which one start fires and another rests (between the train's onset and the loss of stability). */
export const BISTABLE_I = 8;

/** Every slow value, computed from spike.js and rf19-film.js. */
export function recompute() {
  return {
    threshold: threshold(),
    sd: SD_DURS.map((d) => threshold({ duration: d })),
    refractory: refractory([...REF_DELAYS]).map((r) => r.threshold),
    rates: RATE_CURRENTS.map((I) => rate(I)),
    rheobase: rheobase(),
    fhnPeriod: fhnPeriod(0.5),
    fhnKick: fhnKickBoundary(),
    fhnFast: fhnFastShare(0.5),
    axon: axon(AXON.n, AXON),
    axonPassive: axon(AXON.n, { ...AXON, passive: true }).peak,
    restUnstable: restLosesStability(),
    swings: SWING_CURRENTS.map((I) => { const s = lateSwing(I); return [s.vlo, s.vhi, s.hlo, s.hhi, s.crossings]; }),
    bistable: (() => { const ss = steadyState(BISTABLE_I); const a = lateSwing(BISTABLE_I); const b = lateSwing(BISTABLE_I, { x0: [ss.v + 0.5, ss.m, ss.h, ss.n] }); return { fromRest: [a.vlo, a.vhi, a.crossings], nearSteady: [b.vlo, b.vhi, b.crossings], steady: ss.v, rate: rate(BISTABLE_I) }; })(),
  };
}
