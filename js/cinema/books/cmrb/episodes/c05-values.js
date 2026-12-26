/**
 * Station c05 (book cmrb): every number its film and five dives show, computed once from js/core/cmrb (filling, boundary,
 * shunting, gate and this station's c05-surface). Only inputs are typed here: the synthesis's illustrative values
 * (phase3/ch03.md) or our own toy parameters, as each comment says; the screen labels ours "our model".
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { line20, anchor } from '../../../../core/cmrb/filling.js';
import { boundaryContrast, typeTwoGap, alignment, ccLoop } from '../../../../core/cmrb/boundary.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import * as C from '../../../../core/cmrb/c05-surface.js';

/** A number as the screen prints it: half up (round.js), with a true minus sign. */
export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');
export const f0 = (x) => fmt(x, 0).replace('-', '−');

// ---- ehrenstein: lines drawn one by one, the ring completing at the eighth (our grid toy) ---------------------------------
export const EHR = Object.freeze(Array.from({ length: 12 }, (_, i) => C.ehrenstein({ count: i + 1 })));
export const EHR_FIRST = EHR.findIndex((e) => e.complete) + 1;
export const EHR_FULL = EHR[11];
export const EHR_TILT = Object.freeze([0, 10, 20, 30, 40].map((tilt) => C.ehrenstein({ tilt })));

// ---- the offset grating: the luminance of the paper on both sides of the seam (one row of the drawing) --------------------
export const GRATING = (() => {
  const W = 24; const seam = 12; const rows = [0, 1]; const paper = 1; const chalk = 0;
  // bars in row 0 end at the seam from the left, bars in row 1 start at the seam: the cells beside the seam are paper.
  const lum = rows.map((r) => Array.from({ length: W }, (_, x) => ((r === 0 && x < seam - 1) || (r === 1 && x > seam) ? (x % 2 ? chalk : paper) : paper)));
  return Object.freeze({ left: lum[0][seam - 1], right: lum[1][seam], paper });
})();

// ---- invisible: the checkerboard disk, pooled versus single polarity -------------------------------------------------------
export const RIM = C.rimContrast({ arcs: 8, magnitude: 0.5, samples: 96 });
export const RIM_POOL = C.polarity(RIM);
export const RIM_RUNS = Object.freeze({
  plus: C.runsOnRing(RIM_POOL.plus.map((v) => v > 0)), minus: C.runsOnRing(RIM_POOL.minus.map((v) => v > 0)), pooled: C.runsOnRing(RIM_POOL.pooled.map((v) => v > 0)),
});

// ---- completion: the rope between two posts (bipole AND rule on polarity-blind, tuned poles; band 40 deg) -------------------
export const ROPES = Object.freeze({
  white: C.rope({ left: 1, right: 1 }), mixed: C.rope({ left: 1, right: -1 }), lone: C.rope({ left: 1, right: 0 }),
  tilted: C.rope({ left: 1, right: 1, tiltR: 30 }), skew: C.rope({ left: 1, right: 1, tiltL: 35, tiltR: 35 }),
});

// ---- filling-in: the 20-cell worked line (filling.js line20) and the Kanizsa squares on our grid -----------------------------
export const LINE = Object.freeze({ walled: line20('walled'), open: line20('open'), leaky: line20('leaky') });
export const KAN = Object.freeze({ plain: C.kanizsa({ variant: 'plain' }), reverse: C.kanizsa({ variant: 'reverse' }), lines: C.kanizsa({ variant: 'lines' }) });

// ---- neon: the end gap opens when J_black >= J_blue / k (boundary.typeTwoGap), then blue fills the circle -------------------
export const NEON = Object.freeze({ strong: C.neon({ black: 1 }), weak: C.neon({ black: 0.5 }) });
export const NEON_GAP = typeTwoGap({ Jred: 0.3, Jblack: 1, k: 0.5 });

// ---- depth-webs: multiple-scale webs over a shaded disk -------------------------------------------------------------------
export const WEBS = C.depthWebs();

// ---- dive 1: the retina, mended bowls, Kanizsa variants --------------------------------------------------------------------
export const EDGE = [-3.4, 3.4];
export const VEINS = Object.freeze([[-2.3, -2.0], [-0.4, 0.4], [1.5, 1.75], [2.6, 2.8]]); // [ours] the blind spot is the wide one
export const FRAGS = C.fragments(EDGE, VEINS);
export const FRAGS_MOVED = C.fragments(EDGE, VEINS.map(([a, b]) => [a + 0.7, b + 0.7]));
export const MEND = Object.freeze({ glaze: [0.9, 0.7, 0.6], gold: [0.6, 0.9, 0.7] }); // seam lengths of two bowls [ours]
export const mendTotal = (xs) => xs.reduce((a, b) => a + b, 0);

// ---- dive 2: groupings, fuzzy to sharp ---------------------------------------------------------------------------------------
export const ARRAYS = Object.freeze([
  { name: 'columns', pts: C.array3(1.6, 0.8) }, { name: 'square', pts: C.array3(1, 1) },
  { name: 'rows', pts: C.array3(0.8, 1.6) }, { name: 'staggered', pts: C.array3(1.2, 1.0, 0.6) },
].map((a) => Object.freeze({ ...a, g: C.groupings(a.pts) })));
export const ALIGN = Object.freeze({ fuzzy1: alignment({ jitter: 10, band: 5, inducers: 1 }), fuzzy2: alignment({ jitter: 10, band: 5, inducers: 2 }), sharp: alignment({ jitter: 10, band: 0, inducers: 2 }) });
export const CC = ccLoop([0.40, 0.35, 0.25], 3);

// ---- dive 3: radar, Matisse, watercolour ------------------------------------------------------------------------------------
export const SHUNT_A = equilibrium([1, 2, 1], { A: 1, B: 1 });
export const SHUNT_B = equilibrium([100, 200, 100], { A: 1, B: 1 });
/** Radar returns along one line [ours]: faint ground, posts, trees and one blinding corner reflector, spanning 10^5. */
export const RADAR = Object.freeze([1, 1, 3, 1, 1, 40, 1, 1, 2, 1, 600, 900, 600, 1, 1, 100000, 1, 1, 3, 1, 50, 1, 1, 2, 1, 1]);
export const RADAR_MAX = Math.max(...RADAR);
export const RADAR_NORM = C.localNormalize(RADAR, { A: 1, B: 1, r: 2 });
export const RADAR_SEEN = Object.freeze({ linear: RADAR.filter((v) => v / RADAR_MAX >= 0.01).length, normal: RADAR_NORM.filter((v) => v >= 0.15).length, total: RADAR.length });
export const ASSIM = C.assimilation({ N: 10, c: 1, d: 0.6, D: 0.01 });
export const WATER = boundaryContrast({ strong: 1, weak: 0.4, k: 0.5 });

// ---- dive 4: Monet, anchoring ----------------------------------------------------------------------------------------------
export const RED = [0.8, 0.1, 0.1]; export const GREEN = [0.2, 0.3, 0.1]; export const WHITE = [1, 1, 1];
export const LUM = Object.freeze({ red: C.relLum(RED), green: C.relLum(GREEN), rg: C.lumContrast(RED, GREEN), rw: C.lumContrast(WHITE, RED) });
/** The dimmer: green scaled by g; the luminance contrast against the red crosses zero at the balance. */
export const dimmer = (g) => C.lumContrast(RED, GREEN.map((v) => v * g));
export const BALANCE = LUM.red / LUM.green;
const patch = (w) => { const L = new Array(16).fill(1); for (let i = 6; i < 6 + w; i += 1) L[i] = 10; return L; };
export const ANCHOR = Object.freeze({ narrow: anchor(patch(1), { width: 4 }), wide: anchor(patch(4), { width: 4 }), lum: Object.freeze({ narrow: patch(1), wide: patch(4) }) });
export const GLARE = Object.freeze([0, 1, 2, 3].map((k) => Object.freeze({ steps: k, slope: k === 0 ? 0 : (1 - 0.15) / (4 - k) }))); // [ours] ramp slopes of the four tiles' surrounds

// ---- dive 5: stripes, T-junctions, shrouds ----------------------------------------------------------------------------------
/** Our two stripe studies [ours]: close luminances (weak boundaries) and isolated bright stripes. */
export const STRIPES = Object.freeze({
  close: [[0.55, 0.25, 0.2], [0.5, 0.3, 0.2], [0.2, 0.35, 0.3], [0.25, 0.32, 0.35], [0.45, 0.3, 0.25], [0.3, 0.3, 0.35]],
  isolated: [[0.15, 0.1, 0.12], [0.95, 0.75, 0.8], [0.12, 0.1, 0.15], [0.1, 0.12, 0.1], [0.9, 0.7, 0.75], [0.12, 0.1, 0.12]],
});
export const stripeContrasts = (s) => s.slice(1).map((c, i) => Math.abs(C.lumContrast(s[i], c)));
export const TJUNC = boundaryContrast({ strong: 1, weak: 0.4, k: 0.5 });
export const DWELL = Object.freeze([1.5, 2, 3].map((S) => Object.freeze({ S, ...C.shroudDwell({ S, theta: 1.2 }) })));

export { C };
