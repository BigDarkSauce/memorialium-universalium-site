/**
 * Station rf11 (book cmrbf), dive rf11d2: every number it shows (locking, crowds, rivalry), computed from
 * js/core/cmrbf/rhythm.js and rf11-film.js and rounded half up; kept apart so the main film does not pay for these runs.
 */
import * as R from '../../../../core/cmrbf/rhythm.js';
import * as F from '../../../../core/cmrbf/rf11-film.js';
import { fmt } from './rf07-values.js';

export { fmt };

// ---- dive 2: locking, crowds, rivalry ---------------------------------------------------------------------------------------
const LOCK = F.phaseRun(1, 1, { phi0: 2.5, T: 30 });
export const LOCKV = Object.freeze({ deg: fmt((R.lockPhase(1, 1) * 180) / Math.PI, 1), rad: fmt(R.lockPhase(1, 1), 4), sim: fmt(LOCK.end, 4), drift: fmt(R.driftPeriod(3, 1), 3), slip: fmt(F.phaseRun(3, 1, { T: 6 }).slips[0], 3) }); // 30.0 0.5236 0.5236 2.810 2.810
export const PH_DT = 0.1;
export const LOCK_RAD = R.lockPhase(1, 1);
export const PH_LOCK = F.phaseRun(1, 1, { phi0: 2.5, T: 30, every: 100 }).samples;
export const PH_DRIFT = F.phaseRun(3, 1, { phi0: 0, T: 30, every: 100 }).samples;
export const DRIFT_SLIPS = F.phaseRun(3, 1, { phi0: 0, T: 30 }).slips;
export const ORDER = Object.freeze({ three: fmt(R.orderParameter([0, 0, Math.PI]), 3), four: fmt(R.orderParameter([0, Math.PI / 2, Math.PI, 1.5 * Math.PI]), 3), tight: fmt(R.orderParameter([0, 0.1, -0.1, 0.2]), 4) }); // 0.333 0.000 0.9938
const OM200 = F.lorentzQuantiles(200, 0.5); const TH200 = OM200.map((_, j) => (j * 2.399) % (2 * Math.PI));
const lateR = (K) => { const k = F.kuramoto(OM200, K, TH200, { T: 100 }); const late = k.rs.slice(-100); return late.reduce((a, s) => a + s.r, 0) / late.length; };
export const KS = Object.freeze([0.5, 1.5, 2, 3]);
export const CROWD = Object.freeze({ r: KS.map((K) => fmt(lateR(K), 3)), theory: KS.slice(1).map((K) => fmt(Math.sqrt(1 - 1 / K), 3)) }); // 0.035 0.580 0.701 0.815; 0.577 0.707 0.816
export const FLY_N = 30;
const OM30 = F.lorentzQuantiles(FLY_N, 0.25).map((w) => 2 + w); const TH30 = OM30.map((_, j) => (j * 2.399) % (2 * Math.PI));
export const FLY_DT = 0.1;
export const FLIES = F.kuramoto(OM30, 1.5, TH30, { dt: 0.02, T: 30, every: 5 });
export const FLIES_OFF = F.kuramoto(OM30, 0, TH30, { dt: 0.02, T: 30, every: 5 });
export const RIV_IS = Object.freeze([0.5, 0.7, 0.9]);
const RIVS = RIV_IS.map((I) => F.rivalry({ I }));
export const RIV = Object.freeze({ means: RIVS.map((r) => fmt(r.mean, 2)) }); // 8.68 9.19 10.30
export const RIV_RUN = RIVS[1].samples; export const RIV_DT = 0.1;
export const NO_ADAPT = F.rivalry({ I: 0.7, g: 0, T: 60 });
