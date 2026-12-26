/**
 * Station c01 (book cmrb), the overture "Why a mind is hard to see": every number its main film and hold show, computed once
 * from js/core/cmrb (shunting, dipole, learn, art, c08-matching, boundary, motor, c01-overture) and shown half up through
 * round.js fmt. Only inputs are typed here, each marked as the chapter's worked values or ours.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { steady as dipoleSteady } from '../../../../core/cmrb/dipole.js';
import { gsd } from '../../../../core/cmrb/learn.js';
import { matchCases, art1 } from '../../../../core/cmrb/art.js';
import { P0, row, bestShift, ROW } from '../../../../core/cmrb/c08-matching.js';
import { difference } from '../../../../core/cmrb/motor.js';
import { switches, lightRead, beadThread, edgeReadings, clayRun, LETTER_INPUTS } from '../../../../core/cmrb/c01-overture.js';

const dash = (s) => s.replace('-', '−');
export const f1 = (x) => dash(fmt(x, 1));
export const f2 = (x) => dash(fmt(x, 2));
export const f3 = (x) => dash(fmt(x, 3));

// ---- gap: one equation read in two inks (ch00.A); our reflectances and lights, A = B = 1 ------------------------------
export const SH = Object.freeze({ A: 1, B: 1 });
export const REFL = Object.freeze([0.2, 0.4, 0.8]);
export const LIGHTS = Object.freeze([1, 100]);
export const READS = Object.freeze(LIGHTS.map((L) => lightRead(REFL, L, SH)));
export const THETA = 0.5;
export const SWITCH = Object.freeze(LIGHTS.map((L) => switches(REFL.map((r) => r * L), THETA)));

// ---- illusion: the offset grating's line ends (ch01.A.2); each bipole flank reaches one row [ours] -------------------------------
export const ENDS = Object.freeze([1, 1, 1, 1, 1, 1, 1, 0]);
export const THREAD = beadThread(ENDS, 1);

// ---- clay: ART 1 on our letters, vigilance 0.8, three epochs (ch01.C) -------------------------------------------------
export const RHO = 0.8;
export const CLAY_MATCH = clayRun('ABCDEFGH', RHO, 'match');
export const CLAY_REPLACE = clayRun('ABCDEFGH', RHO, 'replace');

// ---- lanterns: the counting rule with the chapter's values A = 0.5, B = C = 1 (ch01.T.1) -----------------------------
export { P0, ROW };
export const CASES = matchCases(P0);
export const BEST = bestShift();
export const ROWS = Object.freeze({ input: row({ expect: false, input: true }), prime: row({ expect: true, input: false, shift: BEST.shift }), both: row({ expect: true, input: true, shift: BEST.shift }) });

// ---- surveyors: an edge of contrast 0.6 and its reverse, threshold 0.1 [ours] ------------------------------------------
export const GAMMA = 0.1;
export const EDGE = Object.freeze([edgeReadings(0.6, GAMMA), edgeReadings(-0.6, GAMMA)]);

// ---- bells: excitatory against inhibitory matching at a perfect match ---------------------------------------------------
export const VAM_MATCH = difference([0.4, 0.7], [0.4, 0.7]);
export const ART_MATCH = CASES.match.x;

// ---- laws: STM, MTM, LTM previews (ch00.B.2) ---------------------------------------------------------------------------
export const STM = equilibrium([2, 4, 8], SH);
export const STM10 = equilibrium([20, 40, 80], SH);
/** ch01.M worked case: I = 0.5, J = 1, A = B = 1, linear signal. */
export const DIP = dipoleSteady({ I: 0.5, J: 1, A: 1, B: 1 });
/** A trace learning toward 1 at rate 1 for 2 time units, gate open (resonance) or shut [ours]. */
export const LTM_OPEN = gsd(0, 1, 1, 1, 2);
export const LTM_SHUT = gsd(0, 1, 1, 0, 2);

// ---- clay tablets: the prototypes themselves (art.art1, the same run as CLAY_MATCH) ------------------------------------
const EPOCH = 'ABCDEFGH'.split('').map((id) => LETTER_INPUTS.find((x) => x.id === id));
export const TABLETS = Object.freeze(art1([...EPOCH, ...EPOCH, ...EPOCH], { rho: RHO, rule: 'match' }).categories.map((c) => Object.freeze({ w: c.w, members: c.members })));
/** Under replace, the one tablet after each pressing (the input itself). */
export const REPLACED = Object.freeze(art1([...EPOCH, ...EPOCH, ...EPOCH], { rho: RHO, rule: 'replace' }).trace.map((s) => s.w));
