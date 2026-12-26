/**
 * Film c15 (book cmrb), "Seeing in depth": every number its captions, slates and hold show, computed once by js/core/cmrb
 * (stereo, gauss, gate, c15-depth) and printed half up by round.js fmt. Nothing here is typed by hand except the inputs the
 * plan names (I = 6.5 cm, Z = 1 m, dZ = 1 cm; D = 1.5 with sigma 1 and 0.5; epsilon 0.1, lambda 1) and our toy settings.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import {
  disparity, candidates, threeRectangles, filterNetwork, matchLattice, davinci, NAKAYAMA_SHIMOJO, sizeDisparity, fusionLimit,
  rivalryGate, rivalryRun, flickerSwap, obligate, minMatchable, venetianBlind, scaleDepthMap, ellipseDepth, voteDepth, depthThreshold,
} from '../../../../core/cmrb/stereo.js';
import { sumAt } from '../../../../core/cmrb/gauss.js';
import { angularDisparity, rectifiedDifference, gillam, rivalryTrace, lineImage, rds, stereoToy } from '../../../../core/cmrb/c15-depth.js';

export const f0 = (x) => fmt(x, 0); export const f1 = (x) => fmt(x, 1); export const f2 = (x) => fmt(x, 2); export const f3 = (x) => fmt(x, 3);
/** A shown minus sign is the typographic one. */
export const sgn = (s) => s.replace(/^-/, '−');

// ---- lanterns-threads -----------------------------------------------------------------------------------------------------
export const GEO = Object.freeze({ I: 0.065, Z: 1, dZ: 0.01 });
export const DISP1 = disparity(GEO);
export const DISP2 = disparity({ ...GEO, Z: 2 });
export const ANG = angularDisparity(GEO);
export const QUARTER = DISP1.exact / DISP2.exact;
export const C3 = candidates(3); export const C10 = candidates(10);
export const ETA1 = depthThreshold({ etaArcsec: 20, Z: 1, I: 0.065 }) * 1000; // mm
/** Exact and approximate rad in the forms printed: 6.436e-4 → "6.436e-4". */
export const e4 = (x) => `${f3(x * 1e4)}e-4`;

// ---- line-of-sight --------------------------------------------------------------------------------------------------------
export const TR = threeRectangles();
const EQUAL = filterNetwork(TR.matches, TR.matches.map(() => 0.3), { dt: 0.01, T: 60 });
export const TIE = EQUAL[0];
export const TR_TRUE = TR.activity[0]; export const TR_MID = TR.activity[4]; export const TR_ONE = TR.activity[1]; export const TR_TWO = TR.activity[2];

// ---- chalk-line -----------------------------------------------------------------------------------------------------------
export const NS = davinci(NAKAYAMA_SHIMOJO);
export const NS_REV = davinci({
  left: { ...NAKAYAMA_SHIMOJO.left, edges: NAKAYAMA_SHIMOJO.left.edges.map((e) => ({ ...e, pol: -e.pol })) },
  right: { ...NAKAYAMA_SHIMOJO.right, edges: NAKAYAMA_SHIMOJO.right.edges.map((e) => ({ ...e, pol: -e.pol })) },
});
export const PLANE_NAMES = Object.freeze({ '-2': 'very far', '-1': 'far', 0: 'fixation', 1: 'near', 2: 'very near' });

// ---- merge-or-not ---------------------------------------------------------------------------------------------------------
export const BIG = sizeDisparity({ D: 1.5, sigma: 1 });
export const SMALL = sizeDisparity({ D: 1.5, sigma: 0.5 });
export const LIMIT_BIG = fusionLimit(1); export const LIMIT_SMALL = fusionLimit(0.5);
export const profileAt = (D, sigma) => (x) => sumAt([{ mu: -D / 2, sigma }, { mu: D / 2, sigma }], x);

// ---- rivalry --------------------------------------------------------------------------------------------------------------
export const GATE1 = rivalryGate(1, { A: 0.1, lambda: 1 });
export const GATE2 = rivalryGate(2, { A: 0.1, lambda: 1 });
export const RIV = rivalryRun({});
export const RIV_NOBIAS = rivalryRun({ bias: 0 });
export const TRACE = () => rivalryTrace({});
export const TRACE_ONE = () => rivalryTrace({ lambda: 0 });

// ---- the hold (lanterns, beads, sand) ------------------------------------------------------------------------------------
export const HOLD_SIGMA = Object.freeze({ small: 0.5, large: 2 }); // arcmin, our two scales
export function holdState(s) {
  const dZ = s.dZ / 100; const d = disparity({ I: GEO.I, Z: GEO.Z, dZ });
  const D = d.exactArcmin; const sigma = s.scale ? HOLD_SIGMA.large : HOLD_SIGMA.small;
  const sm = sizeDisparity({ D: Math.max(D, 1e-6), sigma: HOLD_SIGMA.small }); const lg = sizeDisparity({ D: Math.max(D, 1e-6), sigma: HOLD_SIGMA.large });
  const n = s.n; const ms = matchLattice(Array.from({ length: n }, (_, i) => i), Array.from({ length: n }, (_, i) => i));
  return { dZ, d, D, sigma, sm, lg, shown: s.scale ? lg : sm, n, ms, cand: candidates(n) };
}

// ---- dives ----------------------------------------------------------------------------------------------------------------
export const OB11 = obligate(1, 1); export const OB108 = obligate(1, 0.8); export const OB102 = obligate(1, 0.2);
export const RD11 = rectifiedDifference(1, 1); export const RD102 = rectifiedDifference(1, 0.2);
export const RMIN = minMatchable(1);
export const GIL = gillam();
export const VB = venetianBlind();
export const SDM = scaleDepthMap(5);
export const ELLIPSE = [0, 0.2, 0.4, 0.6, 0.8, 1].map((r) => ({ r, depth: ellipseDepth(r) }));
export const VOTE_FINE = voteDepth([1, 0, 0, 0, 0]); export const VOTE_COARSE = voteDepth([0, 0, 0, 0, 1]);
export const FS = flickerSwap();
export const RIV_SWAP = rivalryRun({ swapMs: 333 });
export const RIV_SLOW = rivalryRun({ swapMs: 1000, contrast: 2 });
export const LOG60 = lineImage(Math.PI / 3);
export const RDS = rds({});
export const TOY = stereoToy({ seed: 1 });
export const TSUKUBA = Object.freeze({ acc: 96.2, miss: 100 - 96.2 }); // shown with f1: 3.8 of every 100 pixels
