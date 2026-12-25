/**
 * Pattern A1, file 3 of 8: LAYOUT. The one arrangement: the barrier runs left to right, the seated bodies
 * stand on it in role order, the crowded side is above. Both poses look at the same strip. Pure.
 * Lengths are in the parts' unit (nm).
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */

// FILL: how wide a slot each part needs along the barrier (its footprint plus a margin of membrane).
const SLOT_WIDTH = Object.freeze({ psii: 19, cytb6f: 17, psi: 23, 'atp-synthase': 19, outline: 12 });
const DEFAULT_WIDTH = 16;
const END_MARGIN = 5;
// FILL: the strip's depth and the key views of the two poses.
const DEPTH = Object.freeze({ z0: -3.6, z1: 0.4 });
const VIEW = Object.freeze({
  diagramDir: [0, 0, 1], diagramUp: [0, 1, 0], objectDir: [0.36, 0.3, 0.88], objectUp: [0, 1, 0], ground: false,
});
const SECTION_TRAVEL = 16;

// FILL: how deep the two bands beside the barrier are drawn (nm). The roomier side gets the deep band and
// the other one is that depth divided by the volume ratio, so a crowd looks as dense as the model says.
const DEEP_BAND = 14;
const THIN_BAND_MIN = 1.2;

/**
 * Depths of the crowded side's band and the roomier side's band for a volume ratio (roomier / crowded).
 * @param {number|undefined} ratio how many times larger the roomier side is; undefined or 1 gives equal bands
 * @returns {{ high: number, low: number, exact: boolean }|null} null when no ratio is declared;
 *   `exact` is false when the thin band had to be thickened to stay visible (the picture then understates the crowding)
 */
export function bandDepths(ratio) {
  if (ratio === undefined) return null;
  if (!(Number.isFinite(ratio) && ratio >= 1)) throw new RangeError('layout: the volume ratio is a number from 1 up');
  const high = Math.max(THIN_BAND_MIN, DEEP_BAND / ratio);
  return { high, low: DEEP_BAND, exact: DEEP_BAND / ratio >= THIN_BAND_MIN };
}

/** Tokens per nm of band depth: what the eye reads as crowding. */
export const drawnDensity = (count, depth) => count / depth;

const widthOf = (part) => (Object.hasOwn(SLOT_WIDTH, part) ? SLOT_WIDTH[part] : DEFAULT_WIDTH);

/**
 * @param {{ id: string, part: string }[]} seated in role order
 * @param {{ high: string, low: string }} sides compartment ids of the crowded and the emptier side
 * @returns {{ params: object, view: object }} the membrane part's params (slots by body id) and the stage view
 */
export function layoutOf(seated, sides, opts = {}) {
  const bands = bandDepths(opts.volumeRatio);
  const total = seated.reduce((sum, s) => sum + widthOf(s.part), 0);
  let x = -total / 2;
  const slots = {};
  for (const s of seated) {
    const w = widthOf(s.part);
    slots[s.id] = [Math.round((x + w / 2) * 100) / 100, 0];
    x += w;
  }
  const half = total / 2 + END_MARGIN;
  return {
    params: { x0: -half, x1: half, ...DEPTH, slots, sides: { above: sides.high, below: sides.low }, ...(bands ? { spaceDepth: { above: bands.high, below: bands.low } } : {}) },
    bands,
    view: { ...VIEW, section: { normal: [0, 0, -1], at: [0, 0, 0], size: Math.ceil(half * 2.5), travel: SECTION_TRAVEL } },
  };
}

/** What an outline (an entity named and not drawn) needs to stand in its slot. */
export const outlineParams = (part) => ({ width: widthOf(part) * 0.6 });
