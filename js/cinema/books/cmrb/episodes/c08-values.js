/**
 * Station c08 (book cmrb), "Attention and the ART Matching Rule": every number its film and dives show, computed once from
 * js/core/cmrb (art, laminar, attention, c08-matching). Only inputs are typed here: the chapter's counting values (A = 0.5,
 * B = C = 1) or our own toys, as each comment says. Shared by the screenplays, the sets, the hold and the rigor file.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { matchCases, resonanceShare, size } from '../../../../core/cmrb/art.js';
import { gainToy } from '../../../../core/cmrb/laminar.js';
import { volition } from '../../../../core/cmrb/attention.js';
import { P0, cell, fullCell, row, bestShift, drift, DRIFT, rareEvents, ehrenstein, ROW } from '../../../../core/cmrb/c08-matching.js';

export const f4 = (x) => fmt(x, 4).replace('-', '−');
export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');

// ---- the counting rule (ch01.T.1, ch05.F.1): A = 0.5, B = C = 1 --------------------------------------------------------
export { P0, ROW };
export const CASES = matchCases(P0);
/** The fifth state: with an expectation active, a cell with neither input nor on-centre is pressed below rest. */
export const PRESSED = cell(0, 1);
/** ch01.T.1: an off-surround weaker than B/C (α = 0.5) lets a prime fire: the system would hallucinate. */
export const WEAK_ALPHA = fullCell({ ...P0, I: 0, T: 1, alpha: 0.5, U: 0 });

// ---- the balances (our row of eight features, a five-feature prototype) -----------------------------------------------
export const BEST = bestShift();
export const ROW_BU = row({ expect: false, input: true });
export const ROW_PRIME = row({ expect: true, input: false, shift: BEST.shift });
export const ROW_MATCH = row({ expect: true, input: true, shift: BEST.shift });
export const ATTENDED_SIZE = size(ROW_MATCH.attended);

// ---- resonance gates learning (ch05.E.1, ch05.O.2): a trace of time constant 1 [ours] ----------------------------------
export const TAU = 1;
export const BRIEF = Object.freeze({ t: 0.05, share: resonanceShare(TAU, 0.05) });
export const RESONANT = Object.freeze({ t: 2, share: resonanceShare(TAU, 2) });

// ---- rare events under fast learning (ART 1, our letters, vigilance 0.9) ----------------------------------------------
export const RARE = rareEvents('match');
export const RARE_REPLACE = rareEvents('replace');

// ---- excitatory against suppressive matching: our drift toy, r = 0.3, 12 trials -----------------------------------------
export const DRIFT_P = DRIFT;
export const DRIFT_ART = drift({ rule: 'art', ...DRIFT });
export const DRIFT_SUP = drift({ rule: 'suppress', ...DRIFT });

// ---- attention as gain (laminar.gainToy, gT = 1, A = B = 1: the labelled simplification) --------------------------------
export const GAIN_WEAK = gainToy(0.25, { A: 1, B: 1, gT: 1 });
export const GAIN_STRONG = gainToy(4, { A: 1, B: 1, gT: 1 });

// ---- volition (ch05.J.1): the on-centre's inhibition lightened from 1 to 0.4 --------------------------------------------
export const VOL_S = 0.4;
export const VOL_PRIME = cell(1, 1, VOL_S);
export const VOL_COUNT = volition({ E: 1, inh: 1, scale: VOL_S, theta: 0 });
export const VOL_MATCH = cell(2, 1, VOL_S);

// ---- the Ehrenstein toy (our DOG LGN cells and matched V1 feedback) -----------------------------------------------------
export const EHR = ehrenstein();
