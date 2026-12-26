/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c06 "Brightness and filling-in": the few computations its film needs
 * that js/core/cmrb/filling.js and shunting.js do not already make. Chapter 4, sections A (Yarbus's stabilized display), C and
 * E (a lantern over sand trays read by balances across and within borders), F (a disk and annulus run through the four-stage
 * mill under two lights, the station's planned hold). Equations follow docs/rebuild/cmrb-study/phase3/ch04.md.
 *
 * [ours] everything here is our own toy: the 96-cell Yarbus line and its luminances, the rule that a feature contour survives
 * only within `reach` cells of a living boundary (the generator role, ch04.A.2), the lantern's inverse-square light and the
 * trays' reflectances, the disk-annulus line. The topology of a 2D display is kept on the line by averaging each region as one
 * compartment (the background around both rectangles is one region in the picture, though the line cuts it in three).
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { featureContours, compartmentMean, borderRatio, mill } from './filling.js';

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

// --- Yarbus (ch04.A) ---------------------------------------------------------------------------------------------------

/** The 96-cell line through Yarbus's display [ours]: background, black rectangle with its disk, background, white rectangle with its disk, background. */
export const YARBUS_N = 96;
const REGION = (i) => (i >= 20 && i < 28 ? 'diskBlack' : i >= 68 && i < 76 ? 'diskWhite' : i >= 12 && i < 36 ? 'rectBlack' : i >= 60 && i < 84 ? 'rectWhite' : 'bg');
/** The links (i joins i, i+1) that stay boundaries after stabilization: the disks' round edges. */
export const YARBUS_DISK_EDGES = Object.freeze([19, 27, 67, 75]);

/**
 * Yarbus's display on a line, before and after the rectangles' edges are stabilized (ch04.A.1-2):
 *   before: every region (background, each rectangle around its disk, each disk) fills to its own mean ΣX/(D N);
 *   after:  the rectangle boundaries are gone, so the rectangles join the background, and a feature contour survives only
 *           within `reach` cells of a boundary that still lives (a boundary generates the filling-in it supports); the disks keep
 *           their own walls and their own contours, so their levels do not change at all.
 * @param {{ red?: number, black?: number, white?: number, D?: number, reach?: number }} [o] luminances [ours]
 * @returns {{ lum: number[], region: string[], feature: number[],
 *   before: { bg: number, rectBlack: number, diskBlack: number, rectWhite: number, diskWhite: number },
 *   after: { bg: number, diskBlack: number, diskWhite: number }, profileBefore: number[], profileAfter: number[] }}
 */
export function yarbus({ red = 0.5, black = 0.1, white = 0.9, D = 0.01, reach = 4 } = {}) {
  const L = { bg: red, diskBlack: red, diskWhite: red, rectBlack: black, rectWhite: white };
  const region = Array.from({ length: YARBUS_N }, (_, i) => REGION(i));
  const lum = region.map((r) => L[r]);
  const feature = featureContours(lum);
  const meanOf = (pred, X) => compartmentMean(X.filter((_, i) => pred(region[i])), D);
  const before = Object.fromEntries(['bg', 'rectBlack', 'diskBlack', 'rectWhite', 'diskWhite'].map((r) => [r, meanOf((q) => q === r, feature)]));
  const alive = (i) => YARBUS_DISK_EDGES.some((w) => i > w - reach && i <= w + reach);
  const kept = feature.map((v, i) => (alive(i) ? v : 0));
  const outside = (q) => q === 'bg' || q === 'rectBlack' || q === 'rectWhite';
  const after = { bg: meanOf(outside, kept), diskBlack: meanOf((q) => q === 'diskBlack', kept), diskWhite: meanOf((q) => q === 'diskWhite', kept) };
  const profileBefore = region.map((r) => before[r]);
  const profileAfter = region.map((r) => (outside(r) ? after.bg : after[r]));
  return { lum, region, feature, before, after, profileBefore, profileAfter };
}

// --- A lantern over sand trays (ch04.C, ch04.E) -------------------------------------------------------------------------

/** Illumination on the floor at x from a lantern at height h above xl [ours]: inverse square, I = P/(h² + (x − xl)²). */
export const lanternLight = (x, xl, { h, P }) => P / (h * h + (x - xl) * (x - xl));

/**
 * What a balance reads when it compares the light reflected from two floor points x1 < x2 (reflectances R1, R2) under the
 * lantern: the difference over the sum of the two reflected amounts (filling.borderRatio with I the mean light and eps half the
 * difference). Across a border it is close to (R1 − R2)/(R1 + R2) wherever the lantern hangs; within one tray (R1 = R2) it is
 * eps/I, the light's own slope, which swings with the lantern.
 * @param {{ x1: number, x2: number, R1: number, R2: number, xl: number, h: number, P: number }} p
 * @returns {{ reading: number, limit: number, I: number, eps: number }}
 */
export function balanceReading({ x1, x2, R1, R2, xl, h, P }) {
  const a = lanternLight(x1, xl, { h, P }); const b = lanternLight(x2, xl, { h, P });
  const I = (a + b) / 2; const eps = (a - b) / 2;
  const r = borderRatio({ A: R1, B: R2, I, eps });
  return { reading: r.exact, limit: r.limit, I, eps };
}

// --- The disk and annulus through the mill (ch04.C.3, ch04.F; the station's hold) ----------------------------------------

/**
 * A disk (cells 50-69) inside an annulus (30-49 and 70-89) on a dark surround, 120 cells [ours]: reflectances 0.6, 0.3 and 0.1,
 * the whole display lit by `whole` and the disk by `disk` more on top. Run through the four-stage mill, the disk's filled-in
 * level reads its brightness: raising `whole` leaves it nearly unchanged (constancy), raising `disk` alone lifts it (contrast).
 * @param {{ whole: number, disk?: number, delta?: number }} p delta: filling-in permeability (the mean levels do not depend on it)
 * @returns {{ stimulus: number[], level: number, ring: number, run: ReturnType<typeof mill> }}
 */
export function diskAnnulus({ whole, disk = 0, delta = 1 }) {
  const stimulus = Array.from({ length: 120 }, (_, i) => {
    if (i >= 50 && i < 70) return 0.6 * (whole + disk);
    if (i >= 30 && i < 90) return 0.3 * whole;
    return 0.1 * whole;
  });
  const run = mill(stimulus, { delta });
  const at = (i) => run.compartments.find((c) => c.from <= i && i <= c.to).mean;
  return { stimulus, level: at(60), ring: at(40), run };
}

/** Total of an array (exported for the film's arithmetic captions). */
export const total = sum;
