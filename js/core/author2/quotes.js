// Word-for-word quote verification. A model's quote counts only when it occurs in the unit's own
// blocks after a normalisation that changes typography, never words: spacing, curly quotes, dashes,
// soft hyphens, ligatures and a hyphen broken across a line end.

export const QUOTE_MIN = 12;
export const QUOTE_MAX = 300;

const TYPO = [
  [/[‘’‚′]/g, "'"],
  [/[“”„″]/g, '"'],
  [/[‐‑‒–—−]/g, '-'],
  [/­/g, ''],
  [/ /g, ' '],
];

/**
 * @param {string} text
 * @returns {string} typography unified, a hyphen at a line end joined, spaces collapsed
 */
export function normalise(text) {
  let s = String(text ?? '').normalize('NFKC');
  for (const [re, to] of TYPO) s = s.replace(re, to);
  s = s.replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2');
  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Find a quote in blocks [from, to) of a document.
 * @param {{ i: number, text: string }[]} blocks
 * @param {string} quote
 * @param {{ from: number, to: number }} range
 * @returns {{ ok: boolean, block?: number, reason?: 'too-short'|'too-long'|'not-found' }}
 */
export function verifyQuote(blocks, quote, range) {
  const q = normalise(quote);
  if (q.length < QUOTE_MIN) return { ok: false, reason: 'too-short' };
  if (q.length > QUOTE_MAX) return { ok: false, reason: 'too-long' };
  const inRange = blocks.filter((b) => b.i >= range.from && b.i < range.to);
  for (const b of inRange) if (normalise(b.text).includes(q)) return { ok: true, block: b.i };
  // A quote may run across two neighbouring blocks (a paragraph broken by a page or column).
  for (let k = 0; k + 1 < inRange.length; k += 1) {
    if (normalise(`${inRange[k].text} ${inRange[k + 1].text}`).includes(q)) return { ok: true, block: inRange[k].i };
  }
  return { ok: false, reason: 'not-found' };
}

/** The text of blocks [from, to), one block per line, for a prompt. */
export function unitText(blocks, range) {
  return blocks.filter((b) => b.i >= range.from && b.i < range.to && !b.hidden).map((b) => normalise(b.text)).filter(Boolean).join('\n');
}
