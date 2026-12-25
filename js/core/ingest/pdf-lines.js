// pdf.js text items -> compact lines in reading order. Items are dropped as soon as a page is done.
// Coordinates are converted to points from the top-left corner of the page.

/**
 * @typedef {object} PdfLine
 * @property {number} x0 left edge
 * @property {number} x1 right edge
 * @property {number} y baseline, from the top of the page
 * @property {number} size font size carrying most characters
 * @property {string} font pdf.js font id carrying most characters
 * @property {string} text
 * @property {number} col 0 = single column or spanning line, 1.. = column number
 * @property {number} [bad] glyphs without a Unicode value; in `text` each is U+FFFD, except the pieces of tall brackets
 */
import { UNMAPPED } from '../util/text.js';

const ROTATION_LIMIT = 0.2;      // radians; rotated text (watermarks, margin notes) is ignored
const NEW_LINE_DY = 0.5;         // baseline change, in font sizes, that starts a new line
const SPACE_GAP = 0.15;          // horizontal gap, in font sizes, that implies a space
const SPLIT_GAP = 2.5;           // horizontal gap, in font sizes, that separates two cells or columns
const GUTTER_BIN = 4;            // points
const GUTTER_ZONE = [0.15, 0.85]; // share of the page width in which a gutter may lie
const GUTTER_CROSSING = 0.15;    // most lines (share of the full lines) that may cross a gutter
const SUBSTANTIAL = 12;          // characters that make a line count: the pieces of an equation do not
const MIN_COLUMN_SHARE = 0.15;   // least share of the full lines in every column
const MIN_COLUMN_LINES = 4;
const MAX_COLUMNS = 4;
// The pieces from which a tall bracket is built (Adobe's corporate-use codes): drawing, not a sign.
const BRACKET_PIECES = /[-]/gu;
const ONLY_UNMAPPED = /^[�\s]*$/u;
// Unmapped glyphs: C0 controls (symbol fonts without a Unicode map), the replacement character, private use.
const MEANINGLESS = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F�-]/gu;
const HYPHENS = /[­‐‑]/g;

function dominant(parts, key) {
  const tally = new Map();
  for (const p of parts) tally.set(p[key], (tally.get(p[key]) ?? 0) + p.chars);
  let best = parts[0][key], bestChars = -1;
  for (const [value, chars] of tally) if (chars > bestChars) { best = value; bestChars = chars; }
  return best;
}

function finish(draft) {
  // Subset fonts often map the hyphen glyph to U+00AD or U+2010; all of them are a hyphen here.
  // NFKC also unfolds ligatures (U+FB01 "fi") and full-width forms.
  const raw = draft.text.normalize('NFKC');
  const bad = (raw.match(MEANINGLESS) ?? []).length;
  // A glyph that cannot be read may be an operator (TeX's minus sign has no Unicode value in old
  // files). Dropping it would turn "H = -sum p log p" into a different formula that still passes
  // for the document's words, so its place is kept as U+FFFD. A line with nothing else has no text.
  const marked = raw.replace(BRACKET_PIECES, ' ').replace(MEANINGLESS, UNMAPPED).replace(HYPHENS, '-').replace(/\s+/g, ' ').trim();
  const text = ONLY_UNMAPPED.test(marked) ? '' : marked;
  if (!text && !bad) return null;
  return { x0: draft.x0, x1: draft.x1, y: draft.y, size: dominant(draft.parts, 'size'), font: dominant(draft.parts, 'font'), text, col: 0, bad };
}

/**
 * Group the text items of one page into lines, keeping content-stream order (never a global y sort:
 * that would interleave columns). A wide horizontal gap splits a line, so that two columns printed
 * row by row do not fuse. Only geometry decides: pdf.js sets `hasEOL` at every raised or lowered
 * glyph (a superscript, a fraction), so that flag would shred a line of mathematics.
 * @param {Array<{ str?: string, transform?: number[], width?: number, height?: number, fontName?: string }>} items
 * @param {number[]} view page.view: [x0, y0, x1, y1]
 * @returns {PdfLine[]} lines whose text is empty carry only a count of unmapped glyphs in `bad`
 */
export function itemsToLines(items, view) {
  const pageH = view[3] - view[1];
  const lines = [];
  let cur = null;
  const close = () => { const line = cur && finish(cur); if (line) lines.push(line); cur = null; };
  for (const item of items) {
    if (typeof item.str !== 'string' || !item.transform) continue;
    const t = item.transform;
    if (Math.abs(Math.atan2(t[1], t[0])) > ROTATION_LIMIT) continue;
    const size = item.height || Math.hypot(t[2], t[3]) || 1;
    const x = t[4] - view[0];
    const y = pageH - (t[5] - view[1]);
    if (item.str.trim() === '') {
      if (cur && item.str) cur.text += ' ';
      continue;
    }
    const ref = cur ? Math.max(size, cur.lastSize) : size;
    if (cur && (Math.abs(y - cur.y) > NEW_LINE_DY * ref || x < cur.x1 - 2 * ref || x - cur.x1 > SPLIT_GAP * ref)) close();
    if (!cur) cur = { x0: x, x1: x, y, text: '', parts: [], lastSize: size };
    else if (x - cur.x1 > SPACE_GAP * ref && !/\s$/.test(cur.text) && !/^\s/.test(item.str)) cur.text += ' ';
    cur.text += item.str;
    cur.x1 = Math.max(cur.x1, x + (item.width || 0));
    cur.lastSize = size;
    cur.parts.push({ size: Math.round(size * 2) / 2, font: item.fontName ?? '', chars: item.str.length });
  }
  close();
  return lines;
}

/**
 * Find the gutters of a page set in columns: vertical strips in the middle of the page that at most
 * few lines cross, with a real share of the lines in the column on either side. Only full lines
 * are counted, so the fragments of a displayed equation do not pass for columns.
 * @param {PdfLine[]} lines
 * @param {number} pageW
 * @returns {number[]} x of every gutter centre, ascending; empty for a single column
 */
export function findGutters(lines, pageW) {
  if (lines.length < 2 * MIN_COLUMN_LINES || !(pageW > 0)) return [];
  const bins = Math.ceil(pageW / GUTTER_BIN);
  const cover = new Float64Array(bins);
  let total = 0;
  for (const l of lines) {
    const chars = l.text.length >= SUBSTANTIAL ? 1 : 0;
    total += chars;
    const a = Math.max(0, Math.floor(l.x0 / GUTTER_BIN)), b = Math.min(bins - 1, Math.floor(l.x1 / GUTTER_BIN));
    for (let i = a; i <= b; i++) cover[i] += chars;
  }
  const limit = total * GUTTER_CROSSING;
  const candidates = [];
  for (let i = Math.floor(bins * GUTTER_ZONE[0]); i <= Math.ceil(bins * GUTTER_ZONE[1]); i++) {
    if (cover[i] > limit) continue;
    let j = i, low = i;
    while (j + 1 < bins && cover[j + 1] <= limit) { j++; if (cover[j] < cover[low]) low = j; }
    let lo = low, hi = low;
    while (lo > i && cover[lo - 1] === cover[low]) lo--;
    while (hi < j && cover[hi + 1] === cover[low]) hi++;
    candidates.push({ x: ((lo + hi + 1) / 2) * GUTTER_BIN, cover: cover[low] });
    i = j;
  }
  // Keep the emptiest strips first, and only those that leave a real column on both sides.
  const chosen = [];
  const columnsOk = (splits) => {
    const edges = [-Infinity, ...splits, Infinity];
    for (let c = 0; c + 1 < edges.length; c++) {
      let chars = 0, count = 0;
      for (const l of lines) if (l.text.length >= SUBSTANTIAL && l.x0 >= edges[c] && l.x1 <= edges[c + 1]) { chars += 1; count++; }
      if (count < MIN_COLUMN_LINES || chars < total * MIN_COLUMN_SHARE) return false;
    }
    return true;
  };
  for (const cand of [...candidates].sort((a, b) => a.cover - b.cover || a.x - b.x)) {
    if (chosen.length >= MAX_COLUMNS - 1) break;
    const next = [...chosen, cand.x].sort((a, b) => a - b);
    if (columnsOk(next)) chosen.splice(0, chosen.length, ...next);
  }
  return chosen;
}

/**
 * The gutter of a two-column page.
 * @param {PdfLine[]} lines
 * @param {number} pageW
 * @returns {number|null} x of the gutter centre, or null when the page is not set in two columns
 */
export function findGutter(lines, pageW) {
  const all = findGutters(lines, pageW);
  return all.length === 1 ? all[0] : null;
}

/**
 * Put the lines of a page in reading order. A single-column page keeps its stream order. On a page
 * set in columns, lines that span a gutter cut the page into bands; inside a band the columns are
 * read left to right, each from top to bottom.
 * @param {PdfLine[]} lines
 * @param {number} pageW
 * @returns {PdfLine[]} new array of new line objects with `col` set
 */
export function orderColumns(lines, pageW) {
  const splits = findGutters(lines, pageW);
  if (!splits.length) return lines.map((l) => ({ ...l, col: 0 }));
  const edges = [-Infinity, ...splits, Infinity];
  const columnOf = (l) => {
    for (let c = 0; c + 1 < edges.length; c++) if (l.x0 >= edges[c] && l.x1 <= edges[c + 1]) return c + 1;
    return 0;
  };
  const tagged = lines.map((l, k) => ({ ...l, col: columnOf(l), k }));
  const byY = [...tagged].sort((a, b) => a.y - b.y || a.x0 - b.x0 || a.k - b.k);
  const out = [];
  let band = [];
  const flush = () => {
    for (let col = 1; col < edges.length; col++) for (const l of band) if (l.col === col) out.push(l);
    band = [];
  };
  for (const l of byY) {
    if (l.col === 0) { flush(); out.push(l); } else band.push(l);
  }
  flush();
  return out.map(({ k, ...l }) => l);
}

/**
 * Number of non-space characters in a set of lines.
 * @param {PdfLine[]} lines
 * @returns {number}
 */
export function countChars(lines) {
  let n = 0;
  for (const l of lines) n += l.text.replace(/\s/g, '').length;
  return n;
}
