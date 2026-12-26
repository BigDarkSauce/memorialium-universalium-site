/**
 * Station c11 (book cmrb), "Seeing a changing world": every number its film, dive and captions show, computed once from
 * js/core/cmrb (persistence, dipole, c11-reset). Two named parameter sets of persistence.js are used and each scene says
 * which on screen: COVERAGE (A = B = 1, I = J = 1, time in gate units: the plan's worked rebounds) and STUDY (A = B = 1,
 * I = 0.5, gate rate 0.01 per ms: every millisecond shown, which is our model's, not the book's).
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as dipole from '../../../../core/cmrb/dipole.js';
import { COVERAGE, STUDY, reboundCurve, luminanceCurve, reboundFromGates, ablation, resetTime, eightProperties, illusoryCurve, flankCurve, adaptation, inwardErosion, resetSites, persistence } from '../../../../core/cmrb/persistence.js';
import { contour, passiveDecay, peakIllusory, ILLUSORY } from '../../../../core/cmrb/c11-reset.js';

export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');
export const f0 = (x) => fmt(x, 0);

export { COVERAGE, STUDY };
export const SET_COVERAGE = 'parameter set COVERAGE: A = B = 1, I = J = 1, time in gate units (our toy)';
export const SET_STUDY = 'parameter set STUDY: A = B = 1, I = 0.5, gate rate 0.01/ms; the ms are our model\'s';

// ---- the crosswise millraces (COVERAGE) ---------------------------------------------------------------------------------
const CG = { A: COVERAGE.A, B: COVERAGE.B };
export const COV = Object.freeze(dipole.steady({ I: COVERAGE.I, J: COVERAGE.J, ...CG }));
export const COV_J = Object.freeze([1, 2, 4].map((J) => Object.freeze({ J, ...dipole.steady({ I: COVERAGE.I, J, ...CG }) })));
/** The millrace run: tonic I always, J on from t = 2 to t = 8 (gate units). */
export const COV_RUN = dipole.simulate({ I: [[0, COVERAGE.I]], J: [[0, 0], [2, COVERAGE.J], [8, 0]] }, { ...CG, dt: 0.02, T: 16 });
/** Rebound on durations 0.25 .. 4 (gate units): COVERAGE. */
export const COV_DUR = Object.freeze(reboundCurve([0.25, 0.5, 1, 2, 4], COVERAGE));
/** Pre-adaptation in the plan's illustration: z_ON = 1/3 at offset, z_OFF 0.5 (unadapted), 0.45, 0.40 (perpendicular). */
export const PRE_ZON = COV.y1;
export const PRE = Object.freeze([COV.y2, 0.45, 0.4].map((zOff) => Object.freeze({ zOff, rebound: reboundFromGates({ fI: COVERAGE.I, zOn: PRE_ZON, zOff }) })));
export const ABL = Object.freeze(ablation({ ...COVERAGE, duration: 4 }));
/** Without rectification the OFF (vertical) channel's signed output during the ON drive. */
export const UNRECT = -COV.on;

// ---- persistence in our model (STUDY, ms) -------------------------------------------------------------------------------
export const REAL50 = contour({ duration: 50, J: 1 });
export const HYST = resetTime(0, { strength: 1 });
export const EIGHT = Object.freeze(eightProperties());
export const DURS = Object.freeze([10, 25, 50, 100, 200]);
export const REAL_DUR = Object.freeze(DURS.map((D) => persistence({ duration: D, J: 1 })));
export const LUMS = Object.freeze([0.5, 1, 2, 4]);
export const REAL_LUM = Object.freeze(LUMS.map((J) => persistence({ duration: 50, J })));
export const DECAY_DUR = Object.freeze(DURS.map((D) => passiveDecay({ duration: D, J: 1 })));
export const DECAY_LUM = Object.freeze(LUMS.map((J) => passiveDecay({ duration: 50, J })));
export const STUDY_DUR = Object.freeze(reboundCurve(DURS, STUDY));
export const STUDY_LUM = Object.freeze(luminanceCurve(LUMS, { ...STUDY, duration: 50 }));
const ad = (relation) => adaptation({ ...STUDY, adapt: 500, blank: 30, test: 50, relation });
export const ADAPT = Object.freeze({ none: ad('none'), same: ad('same'), perpendicular: ad('perpendicular') });
export const ADAPT_T = Object.freeze({ none: REAL50.T, same: contour({ duration: 50, J: 1, adapter: 'same' }).T, perpendicular: contour({ duration: 50, J: 1, adapter: 'perpendicular' }).T });
export const ILL_DURS = Object.freeze([10, 20, 50, 100, 200]);
export const ILL = Object.freeze(illusoryCurve(ILL_DURS));
export const GRID = Object.freeze(Array.from({ length: 39 }, (_, i) => 10 + 5 * i));
export const PEAK = Object.freeze(peakIllusory(1, GRID));
export const FORM = Object.freeze([10, 20, 50].map((D) => 1 - Math.exp(-D / ILLUSORY.formation)));
export const SITES = Object.freeze(resetSites(20, { inducerSites: 2 }));
export const EROSION = inwardErosion(9);
export const FLANK_D = Object.freeze([0.5, 1, 2, 3]);
export const FLANK = Object.freeze(flankCurve(FLANK_D).map((r) => r.persistence));
export const FLANK_OFF = Object.freeze(flankCurve(FLANK_D, { competition: 0 }).map((r) => r.persistence));

/** The eight hourglasses: what each manipulation does, its direction and the computed values (first and last). */
export const HOURGLASSES = Object.freeze([
  { name: 'longer flash', dir: 'shorter', a: EIGHT[0].values[0], b: EIGHT[0].values.at(-1), from: '10 ms', to: '200 ms' },
  { name: 'brighter flash', dir: 'shorter', a: EIGHT[1].values[0], b: EIGHT[1].values.at(-1), from: 'J 0.5', to: 'J 4' },
  { name: 'same adapter', dir: 'shorter', a: EIGHT[2].values[0], b: EIGHT[2].values[1], from: 'none', to: 'same' },
  { name: 'perpendicular adapter', dir: 'longer', a: EIGHT[3].values[0], b: EIGHT[3].values[1], from: 'none', to: 'perp.' },
  { name: 'farther mask', dir: 'longer', a: EIGHT[4].values[0], b: EIGHT[4].values.at(-1), from: '0.5', to: '3' },
  { name: 'later mask', dir: 'longer', a: EIGHT[5].values[0], b: EIGHT[5].values.at(-1), from: '0 ms', to: '200 ms' },
  { name: 'illusory, not real', dir: 'longer', a: EIGHT[6].values[2], b: EIGHT[6].values[3], from: 'real', to: 'illusory' },
  { name: 'longer inducers', dir: 'up, then down', a: EIGHT[7].values[0], b: Math.max(...EIGHT[7].values), c: EIGHT[7].values.at(-1), from: '10 ms', to: '200 ms' },
].map(Object.freeze));
