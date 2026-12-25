/**
 * The diagram of a part as a purposeful schematic (the older clean look, docs/rebuild/look/probe-2d/glyphs.js): each
 * complex has its own silhouette, drawn from what its structure shows (glyph-photosystems.js, glyph-b6f.js,
 * glyph-atp.js). Every size and place is measured from the part's own coordinates, so the diagram stands where the
 * real shape stands (the slider's blend registers); sites are the sheet's own coordinates. The shapes simplify, they do
 * not resize. A part without a glyph returns null and keeps the block schematic.
 *
 *   glyphOf(id, groups, sites, half) -> { units: Unit[], ringCount?: number } | null
 *   Unit: { id, part, role, tone, outline, at: [x, y, z], depth, yaw, spin, mark }
 *   `outline` is a closed polygon in the unit's own frame (x, y); `at` is its middle in the part's frame; `mark` is
 *   null, or 'centre' | 'oec' | 'flow' for a drawn site.
 */
import { atpSynthaseGlyph } from './glyph-atp.js';
import { cytochromeB6f } from './glyph-b6f.js';
import { psiiGlyph, psiGlyph } from './glyph-photosystems.js';

export const GLYPH_PARTS = Object.freeze(['psii', 'psi', 'cytb6f', 'atp-synthase']);

export function glyphOf(id, groups, sites, half) {
  if (!GLYPH_PARTS.includes(id) || !groups.length) return null;
  switch (id) {
    case 'psii': return psiiGlyph(groups, sites, half);
    case 'psi': return psiGlyph(groups, sites, half);
    case 'cytb6f': return cytochromeB6f(groups, sites, half);
    default: return atpSynthaseGlyph(groups, sites, half);
  }
}
