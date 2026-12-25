/**
 * How the derivation tree takes the stage. Pure.
 *
 *   treeFit(box, spread, column) -> { narrow, scale, height, scrolls }
 *   box: the stage's free box { w, h } in px; spread, column: the figure's size { w, h } drawn each way.
 *
 * The tree's smallest text is 12 units, so a scale under 1 would put it under 12 px: never. The spread tree
 * is shown whole, fitted to both sides (up to SCALE_MAX), when it fits at scale 1 or more; a stage too
 * narrow for it gets the column, fitted by width; a stage wide enough but too short keeps scale 1 and
 * scrolls rather than shrink the text.
 */
export const SCALE_MAX = 1.3;

export function treeFit(box, spread, column) {
  const byW = box.w / spread.w;
  if (byW < 1) {
    const scale = Math.min(SCALE_MAX, Math.max(1, box.w / column.w));
    const height = Math.ceil(column.h * scale);
    return { narrow: true, scale, height, scrolls: height > box.h };
  }
  const whole = Math.min(SCALE_MAX, byW, box.h / spread.h);
  const scale = Math.max(1, whole);
  const height = Math.ceil(spread.h * scale);
  return { narrow: false, scale, height, scrolls: height > box.h };
}
