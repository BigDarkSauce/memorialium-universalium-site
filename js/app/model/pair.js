/**
 * How two plates of a contrast share the stage. Pure: sizes in, a layout out.
 *
 * A plate is a fixed sheet (js/plate/plate.js SHEET, 1000 x 740) whose type is sized for a sheet
 * drawn about 800 px wide or more. Shrinking two whole sheets until both fit a stage of ordinary
 * size leaves type of 4 to 6 px, which nobody can read, so both are shown at once only when the
 * stage is large enough to keep them legible. Otherwise each plate is drawn as large as it would be
 * on its own and the two are stacked in a stage that scrolls from one to the other.
 */

/** Width over height of a plate's sheet. */
export const SHEET_RATIO = 1000 / 740;
/**
 * The narrowest a sheet may be drawn (px) for both plates to be shown at once without scrolling:
 * the width at which the plate's 12.5-unit type is 11 px on screen (1000 / 12.5 * 11).
 */
export const MIN_PAIR_WIDTH = 880;
/** Height of the label above each plate, and the gap between two plates (px). */
export const PAIR_LABEL = 24;
export const PAIR_GAP = 12;
/** In a scrolling stage a plate fills the width; it may be this much taller than the stage (the reader scrolls anyway), never more. */
export const PAIR_OVERFLOW = 1.15;

/**
 * @param {number} width inner width of the stage's plate area, px
 * @param {number} height inner height of it, px
 * @returns {{ flow: 'row'|'column'|'scroll', width: number }} how the two cells are placed, and the width of each
 */
export function pairLayout(width, height) {
  const w = Number.isFinite(width) && width > 0 ? width : 0;
  const hgt = Number.isFinite(height) && height > 0 ? height : 0;
  if (w === 0 || hgt === 0) return { flow: 'scroll', width: 0 };
  const fit = (cellW, cellH) => Math.max(0, Math.floor(Math.min(cellW, (cellH - PAIR_LABEL) * SHEET_RATIO)));
  const row = fit((w - PAIR_GAP) / 2, hgt);
  const column = fit(w, (hgt - PAIR_GAP) / 2);
  const both = Math.max(row, column);
  if (both >= MIN_PAIR_WIDTH) return { flow: row >= column ? 'row' : 'column', width: both };
  return { flow: 'scroll', width: fit(w, hgt * PAIR_OVERFLOW) };
}
