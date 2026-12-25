// L2, the document's own figure (plan 3.2 fallback ladder, S6 wave 3). The authoring tool crops each
// picture of the document with the caption printed beside it (tools/compile-figures.py); a figure joins a
// unit only when it stands on one of the unit's pages or slides and its caption is a word-for-word quote of
// the unit, so a reading can show the figure and say what the document says it is. Pure.
import { verifyQuote } from './quotes.js';

/** A figure file is a plain name the tool wrote: page or slide, index, png. Never a path or a link. */
export const FIGURE_FILE = /^[ps]\d{1,4}-\d{1,3}\.png$/;
const CAPTION_MAX = 200;

/** The caption cut to a quotable length at a word boundary. */
function quotable(caption) {
  const c = String(caption ?? '').replace(/\s+/g, ' ').trim();
  if (c.length <= CAPTION_MAX) return c;
  const cut = c.slice(0, CAPTION_MAX);
  return cut.slice(0, cut.lastIndexOf(' ')).trim();
}

/**
 * @param {{ file: string, loc: number, caption: string, w?: number, h?: number }[]} figures from the tool
 * @param {{ i: number, loc?: number, text: string }[]} blocks the source's blocks
 * @param {{ from: number, to: number }} range the unit's blocks
 * @returns {{ file: string, loc: number, caption: string, w?: number, h?: number } | null} the first figure that belongs to the unit
 */
export function figureFor(figures, blocks, range) {
  const locs = new Set(blocks.filter((b) => b.i >= range.from && b.i < range.to).map((b) => b.loc));
  for (const f of Array.isArray(figures) ? figures : []) {
    if (!f || !FIGURE_FILE.test(String(f.file)) || !locs.has(f.loc)) continue;
    const caption = quotable(f.caption);
    if (caption && verifyQuote(blocks, caption, range).ok) return { ...f, caption };
  }
  return null;
}
