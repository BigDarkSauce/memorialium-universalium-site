/**
 * Station c10 (book cmrb), "Conscious seeing and invariant recognition": every number its film and dives show, computed once
 * from js/core/cmrb (attention, art, c10-seeing). Only inputs are typed here, each one ours (phase3/ch06.md marks them [inf]),
 * as each comment says. Shared by the screenplays, the sets, the hold and the rigor file.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { and, size, matchCases, art1, grid as bitsOf, LETTERS } from '../../../../core/cmrb/art.js';
import {
  shroud, SHROUD_SIGNALS, extinction, changeBlindness, focusAdvantage, magnification, criticalSpacing, criticalSpacingLogPolar,
  corticalPosition, contourSalience, saccadeSequence, remap, gainField, artscan, resetGate, volition, headCentred,
} from '../../../../core/cmrb/attention.js';
import { synchrony, surfaceContour, stereogram, fuseShare, positions, differenceVector, recalibrate, resonances, occlusion, splitBrain } from '../../../../core/cmrb/c10-seeing.js';

const minus = (s) => s.replace('-', '−');
export const f3 = (x) => minus(fmt(x, 3));
export const f2 = (x) => minus(fmt(x, 2));
export const f1 = (x) => minus(fmt(x, 1));
export const f0 = (x) => minus(fmt(x, 0));
/** A signed angle in degrees: +5.0, −3.0. */
export const deg = (x) => `${x > 0 ? '+' : ''}${f1(x)}°`;

// ---- seal and map (ch06.A.1): one shape of ours at five places; our tally of glimpses ---------------------------------------
export const SHAPE = Object.freeze([1, 1, 0, 1]);
export const POS = positions(SHAPE, 5);
export const TALLY = Object.freeze({ objects: 10, views: 8, places: 25, sizes: 4 });
export const SPECIFIC = TALLY.objects * TALLY.views * TALLY.places * TALLY.sizes;

// ---- the stencil (ch06.B.1): prototype attention passes I ∧ V on our eight features -----------------------------------------
export const STENCIL = Object.freeze({ I: Object.freeze([1, 1, 0, 1, 1, 0, 1, 1]), V: Object.freeze([1, 0, 1, 1, 1, 0, 0, 1]) });
export const PASSED = and(STENCIL.I, STENCIL.V);
export const PASSED_N = size(PASSED);
export const INPUT_N = size(STENCIL.I);

// ---- the shroud (ch06.C.1): A = B = 1, inputs 1.0 and 0.9, 20 units on, 40 off, RK4 step 0.01 -------------------------------
export const DT = 0.01;
export const SQ = shroud({ f: SHROUD_SIGNALS.square, dt: DT });
export const SIG = shroud({ f: SHROUD_SIGNALS.sigmoid, dt: DT });
export const LIN = shroud({ f: SHROUD_SIGNALS.linear, dt: DT });

// ---- binding views (ch06.E.1): bird, cloud and face, two glimpses each ------------------------------------------------------
const OBJ = ['bird', 'cloud', 'face'];
export const SCAN = Object.freeze(OBJ.flatMap((o, k) => [1, 2].map((v) => Object.freeze({ look: k, view: `${o} ${v}` }))));
export const WITH_SHROUD = artscan(SCAN);
export const NO_SHROUD = artscan(SCAN.map((e) => ({ ...e, look: 0 })));
/** One object scanned four times with the shroud lesioned: every view founds a category. */
export const FOUR = Object.freeze(['a1', 'a2', 'a3', 'a4'].map((view) => Object.freeze({ look: 0, view })));
export const LESIONED = artscan(FOUR, { lesion: true });
export const INTACT = artscan(FOUR);

// ---- the reset gate (ch06.L.1): two inhibitions in series --------------------------------------------------------------------
export const GATE = Object.freeze({
  heldView: resetGate({ shroud: true, viewChanged: true }),
  heldSteady: resetGate({ shroud: true }),
  collapse: resetGate({ shroud: false, collapsed: true }),
});

// ---- predictive remapping (ch06.N.1): retinal +8, eye −3, saccade +6, one dimension ------------------------------------------
export const REMAP = remap({ retinal: 8, eye: -3, saccade: 6, predictive: true });
export const REMAP_LATE = remap({ retinal: 8, eye: -3, saccade: 6, predictive: false });
export const GAIN_BEFORE = gainField(8, -3);
export const GAIN_AFTER = gainField(2, 3);

// ---- two towers (ch06.G.1): our bells, detuned by 4, coupled 3 (lock) or 1.5 (slip) ------------------------------------------
export const SYNC = synchrony({ dw: 4, K: 3 });
export const SLIP = synchrony({ dw: 4, K: 1.5 });
export const RES = Object.freeze({ whole: resonances({}), agnosia: resonances({ it: false }), neglect: resonances({ ppc: false }) });

// ---- the hold: the glowing cloth over object A (head-centred +5°), the eye on its corners ------------------------------------
export const OBJ_HEAD = 5;
/** Eye positions (deg) when foveating the four corners of object A, and object B's eye position. */
export const CORNER_EYE = Object.freeze([2, 8, 8, 2]);
export const B_EYE = -9;
/** The scan the hold's dials describe: `views` glimpses of A, a saccade between each, then (attend = 1) a look at B. */
export function holdEvents({ views, attend }) {
  const ev = [];
  for (let k = 0; k < views; k += 1) { if (k) ev.push({ saccade: true }); ev.push({ look: 0, view: `a${k + 1}` }); }
  if (attend >= 0.5) { ev.push({ saccade: true }); ev.push({ look: 1, view: 'b1' }); }
  return ev;
}
export function holdState(s) {
  const views = Math.max(1, Math.min(4, Math.round(s.views))); const attend = s.attend >= 0.5 ? 1 : 0; const intact = s.shroud >= 0.5;
  const run = artscan(holdEvents({ views, attend }), { lesion: !intact });
  const eye = attend ? B_EYE : CORNER_EYE[views - 1];
  const target = attend ? -12 : OBJ_HEAD;
  const retinal = target - eye; const g = gainField(retinal, eye);
  return { views, attend, intact, run, eye, retinal, head: g.head, target };
}

// ---- dive 1: neglect, imagery ------------------------------------------------------------------------------------------------
export const EXT = extinction({ lesion: 0.5 });
export const NEG_ALONE = shroud({ f: SHROUD_SIGNALS.square, inputs: [0.5], dt: DT });
export const NEG_RIVAL = shroud({ f: SHROUD_SIGNALS.square, inputs: [0.5, 1], dt: DT });
export const THETA = 0.2;
export const IMAGERY = volition({ E: 1, inh: 1, scale: 0.5, theta: THETA });
export const PRIME = volition({ E: 1, inh: 1, scale: 1, theta: THETA });
/** The window: a landscape point at head-centred +4 seen at retinal head − eye for three fixations. */
export const QUALIA = Object.freeze([-6, 0, 6].map((eye) => Object.freeze({ eye, retinal: 4 - eye, head: headCentred(4 - eye, eye) })));

// ---- dive 2: magnification, crowding, change blindness -----------------------------------------------------------------------
export const ECC = Object.freeze([1, 5, 10, 20]);
export const MAG = ECC.map((E) => magnification(E));
export const SC_LIN = ECC.map((E) => criticalSpacing(E));
export const SC_EXACT = ECC.map((E) => criticalSpacingLogPolar(E));
export const BOUMA_LIN = 0.5;
export const BOUMA_EXACT = Math.exp(0.5) - 1;
export const U = ECC.map((E) => corticalPosition(E));
export const FLICKER = [1, 2, 4, 10].map((n) => ({ n, ...changeBlindness(n) }));
export const FOCUS = focusAdvantage({ boost: 3, others: 9 });

// ---- dive 3: surface contours, saccades, remapping, integrators --------------------------------------------------------------
export const CLOSED = surfaceContour({ closed: true });
export const OPEN = surfaceContour({ closed: false });
/** Our quadrilateral (its corners turn by different angles). */
export const QUAD = Object.freeze([[0, 0], [4, 0], [3.2, 2.4], [0.6, 2]]);
export const SALIENCE = contourSalience(QUAD);
export const VISITS = saccadeSequence(SALIENCE);
/** The rectangle of phase3 M.1: corners 1.0, 0.9, 0.8, 0.7 and edge midpoints 0.4 (in outline order). */
export const RECT_SAL = Object.freeze([1.0, 0.4, 0.9, 0.4, 0.8, 0.4, 0.7, 0.4]);
export const RECT_VISITS = saccadeSequence(RECT_SAL);
/** pARTSCAN's object P: foveated (V), another object (X), P again in the periphery (V1), a saccade, P foveated (V). */
export const P_EVENTS = Object.freeze([{ look: 0, view: 'V' }, { look: 1, view: 'X' }, { look: 0, view: 'V1' }, { saccade: true }, { look: 0, view: 'V' }]);
export const P_PLAIN = artscan(P_EVENTS);
export const P_INTEG = artscan(P_EVENTS, { integrators: true });

// ---- dive 4: swapping, the stereogram, Waldo ---------------------------------------------------------------------------------
export const SWAP = artscan([{ look: 0, view: 'p' }, { saccade: true }, { swap: 1, view: 'q' }]);
export const SWAP_LATE = artscan([{ look: 0, view: 'p' }, { look: 1, view: 'q' }]);
export const RDS = stereogram();
const IN = { xs: [5, 6, 7, 8, 9, 10], ys: [3, 4, 5, 6, 7, 8] };
export const RDS_IN_D = fuseShare(RDS, RDS.d, IN);
export const RDS_IN_0 = fuseShare(RDS, 0, IN);
export const RDS_OUT_0 = fuseShare(RDS, 0, { xs: [0, 1, 2, 13, 14, 15], ys: [...Array(12).keys()] });
/** Waldo: four objects each give bottom-up 0.5; the bell's prime adds 0.3 where Waldo's learned view is (ours). */
export const WALDO_INPUT = Object.freeze([0.5, 0.8, 0.5, 0.5]);
export const WALDO = shroud({ f: SHROUD_SIGNALS.square, inputs: [...WALDO_INPUT], dt: DT });
export const NO_BELL = shroud({ f: SHROUD_SIGNALS.square, inputs: [0.5, 0.5, 0.5, 0.5], dt: DT });

// ---- dive 5: What and Where learning -----------------------------------------------------------------------------------------
export const REACH = Object.freeze([[0, 0], [1.5, 2], [3, 4]].map((P) => differenceVector([3, 4], P)));
export const ARM = Object.freeze([1, 1.4, 1.8, 2.2]);
export const CALIB = recalibrate({ lengths: [...ARM], r: 0.5, trials: 6 });
/** The adult gain applied to the infant arm, and the infant gain to the adult arm: what keeping the old map would cost. */
export const STALE = Object.freeze({ adultOnInfant: CALIB.w[3] - ARM[0], infantOnAdult: ARM[3] - CALIB.w[0] });

// ---- dive 1: the stage (ch06.D.1): a bar on 10 places behind an occluder over places 3 to 5 -----------------------------------
export const OCC = occlusion({ n: 10, occluder: [3, 6], bar: [1, 9] });
// ---- dive 5: the split brain (ch01.P.3) ----------------------------------------------------------------------------------------
export const SPLIT = Object.freeze({ cutLeft: splitBrain({ field: 'left', callosum: false }), cutRight: splitBrain({ field: 'right', callosum: false }), whole: splitBrain({ field: 'left', callosum: true }) });
// ---- dive 4: priming obeys the matching rule (A = 0.5, B = C = 1, the chapter 5 values) ----------------------------------------
export const MATCH = matchCases({ A: 0.5, B: 1, C: 1 });
// ---- dive 5: the library (ART 1, our letters A-D shown three times, then H once, vigilance 0.9) ---------------------------------
const LIB_SEQ = []; for (let r = 0; r < 3; r += 1) for (const k of 'ABCD') LIB_SEQ.push({ id: `${k}${r}`, v: bitsOf(LETTERS[k]) });
const LIB_A = art1(LIB_SEQ, { rho: 0.9 }); const LIB_B = art1([...LIB_SEQ, { id: 'H', v: bitsOf(LETTERS.H) }], { rho: 0.9 });
export const LIB = Object.freeze({ before: LIB_A.categories.length, after: LIB_B.categories.length, kept: LIB_A.categories.every((c, j) => JSON.stringify(c.w) === JSON.stringify(LIB_B.categories[j].w)) });
