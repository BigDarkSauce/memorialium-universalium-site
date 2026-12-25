/**
 * Realism: how much of a component is drawn as its real shape (computed from a fitted model) and how much
 * as the author's diagram. One number per component, 0 (diagram) to 1 (real). Pure: no DOM, no clock.
 *
 * The diagram layer has opacity 1 - r and the real layer r; stacked, they cover 1 - r(1 - r) of what is
 * behind, never under 0.75, so a half-way component is never a dissolving ghost (note 44, section 5.6).
 * Within SNAP of either end the value goes to the end, so the ends are exact.
 */
export const SNAP = 0.05;
export const MIN_COVER = 0.7;

export const clampRealism = (r) => (Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : 0);

export function snapRealism(r) {
  const v = clampRealism(r);
  if (v < SNAP - 1e-9) return 0;
  if (v > 1 - SNAP + 1e-9) return 1;
  return v;
}

export function layerAlphas(r) {
  const v = clampRealism(r);
  return { diagram: 1 - v, real: v };
}

/** The share of the background the two layers cover together (source-over of the two alphas). */
export function combinedAlpha(r) {
  const { diagram, real } = layerAlphas(r);
  return 1 - (1 - diagram) * (1 - real);
}

/** What the readout says: 'diagram' | 'blend' | 'real', and the percent of the real layer. */
export function stateOf(r) {
  const v = snapRealism(r);
  if (v === 0) return { kind: 'diagram', percent: 0 };
  if (v === 1) return { kind: 'real', percent: 100 };
  return { kind: 'blend', percent: Math.round(v * 100) };
}

/** True while any component still draws a diagram layer: then the picture is "Schematic: not to scale". */
export function markerNeeded(values) {
  return values.some((r) => snapRealism(r) < 1);
}

/** The words a real layer carries, from the part's sheet (never typed): null when there is no source. */
export function sourceLine(sheet, name) {
  if (!sheet || typeof sheet.source !== 'string' || !sheet.source) return null;
  return { name, source: sheet.source, licence: sheet.licence ?? '', state: sheet.state ?? '' };
}
