// How wide a text body is: one rule shared by its layout, its grains, the phone check and its drawing. Mono text is set in
// cells: every character takes CELL.mono of the height, whichever font supplies it (symbols such as ↦ or ℕ come from a
// fallback font that differs from computer to computer, so the renderer fits each into its cell). Serif is an estimate.
export const CELL = Object.freeze({ mono: 0.6, serif: 0.5 });
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
/** The characters as a reader counts them: an accent stays with its letter (x̄ is one), and 𝒫 is one, not two. */
// Called for every grain of every letter: the segmenter is much slower, so it runs only where marks can join characters.
const JOINS = /[\p{M}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d]/u;
export const cells = (text) => (JOINS.test(text ?? '') ? [...seg.segment(text)].map((s) => s.segment) : [...(text ?? '')]);
export const cellWidth = (font) => (font === 'serif' ? CELL.serif : CELL.mono);
export const textWidth = (text, height, font = 'mono') => cells(text).length * height * cellWidth(font);
/** Where a mono line's characters go, in ems from its left edge: { ch, x (cell centre), squeeze (horizontal scale, 1 or less) }. */
export const setInCells = (text, measure) => cells(text).map((ch, i) => ({ ch, x: (i + 0.5) * CELL.mono, squeeze: Math.min(1, CELL.mono / Math.max(1e-6, measure(ch))) }));
