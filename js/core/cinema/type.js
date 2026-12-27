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
// Raised and lowered characters come from whatever fallback font a computer has, often so small that a raised n reads as a
// quotation mark. They are drawn instead from the slate's own letters, smaller and moved up or down.
const RAISED = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴺᴿᵀ'; const RAISED_AS = '0123456789+−=()niabcdefghjklmoprstuvwxyzABDENRT';
const LOWERED = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼᵣᵤᵥ'; const LOWERED_AS = '0123456789+−=()aeoxhklmnpstijruv';
export const SCRIPT = Object.freeze({ size: 0.68, up: 0.24, down: -0.2, tuck: 0.05 });
const scripts = new Map([...[...RAISED].map((c, i) => [c, { draw: RAISED_AS[i], rise: SCRIPT.up }]), ...[...LOWERED].map((c, i) => [c, { draw: LOWERED_AS[i], rise: SCRIPT.down }])]);
/** Where a mono line's characters go, in ems from its left edge: { ch, x (centre), squeeze (horizontal scale, 1 or less),
 *  draw (the letter to draw), size (its scale), rise (up, in ems) }. A raised or lowered letter leans toward what it belongs to. */
export const setInCells = (text, measure) => cells(text).map((ch, i) => {
  const s = scripts.get(ch); const draw = s?.draw ?? ch; const size = s ? SCRIPT.size : 1;
  return { ch, draw, size, rise: s?.rise ?? 0, x: (i + 0.5) * CELL.mono - (s ? SCRIPT.tuck : 0), squeeze: Math.min(1, CELL.mono / Math.max(1e-6, measure(draw) * size)) };
});
