// The pixel budget of the stage, pure. DPR is capped at 1.5 and at about three megapixels of
// drawing buffer; while a scene animates, measured frame intervals step the DPR down, and a scene
// at rest is drawn once more at the cap (research note 09, C2).

/** Hard cap on the device pixel ratio the stage will render at. */
export const DPR_CAP = 1.5;
/** Hard cap on drawing-buffer pixels. */
export const PIXEL_CAP = 3_000_000;
/** The step-down looks at this many animated frames. */
export const WINDOW = 30;
const STEP = 0.25;

/**
 * The best DPR a canvas of this CSS size may use.
 * @param {number} cssW @param {number} cssH @param {number} deviceDpr
 * @returns {number} between 0.5 and DPR_CAP
 */
export function capDpr(cssW, cssH, deviceDpr) {
  const want = Math.min(DPR_CAP, deviceDpr > 0 ? deviceDpr : 1);
  const area = Math.max(1, cssW * cssH);
  const byPixels = Math.sqrt(PIXEL_CAP / area);
  return Math.max(0.5, Math.min(want, byPixels));
}

/**
 * One decision of the governor.
 * @param {{ dpr: number, cap: number, intervals: number[], period?: number }} m
 *   dpr: current ratio; cap: from capDpr; intervals: milliseconds between consecutive animated
 *   frames, newest last; period: the display's frame period (default: the shortest interval seen,
 *   at most 16.7 ms)
 * @returns {{ dpr: number, changed: boolean, mean: number, limit: number }}
 *   steps down by 0.25 (never below 1, or below the cap if the cap is under 1) when the mean of a
 *   full window shows frames being missed
 */
export function governDpr({ dpr, cap, intervals, period }) {
  const floor = Math.min(1, cap);
  if (!Array.isArray(intervals) || intervals.length < WINDOW) return { dpr: Math.min(dpr, cap), changed: dpr > cap, mean: 0, limit: 0 };
  const recent = intervals.slice(-WINDOW);
  const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
  const base = period ?? Math.min(16.7, Math.min(...recent));
  // a display cannot show a frame faster than its period; missing every other one is the signal
  const limit = Math.max(12, base * 1.45);
  if (mean > limit && dpr > floor) {
    const next = Math.max(floor, Math.round((dpr - STEP) * 100) / 100);
    return { dpr: next, changed: next !== dpr, mean, limit };
  }
  return { dpr: Math.min(dpr, cap), changed: dpr > cap, mean, limit };
}
