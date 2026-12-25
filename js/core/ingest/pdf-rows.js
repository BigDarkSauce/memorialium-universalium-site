// Lines -> printed rows. A row is what a reader sees as one line of text: the pieces on a baseline
// (cells of a table row included), the raised and lowered glyphs of mathematics that belong to it
// (superscripts, limits, the two storeys of a fraction, tall brackets) and a drop capital.
// Merging is geometric and only looks at the row being built, so reading order is never disturbed.

/**
 * @typedef {object} PdfRow
 * @property {number} x0 left edge
 * @property {number} x1 right edge
 * @property {number} y main baseline, from the top of the page
 * @property {number} top top of the highest piece
 * @property {number} bottom baseline of the lowest piece
 * @property {number} size font size carrying most characters
 * @property {string} font font carrying most characters
 * @property {string} text
 * @property {number} col column number (0 = single column or spanning)
 * @property {string[]} cells text of the cells of the row (one cell unless wide gaps split it)
 * @property {boolean} stacked the row has pieces above or below its baseline (displayed mathematics)
 */

const SAME_BASELINE = 0.3;        // baseline difference, in font sizes, within which two pieces share a baseline
const TOUCH = 0.3;                // horizontal overlap, in font sizes, still read as "to the right of"
const CELL_GAP = 2.5;             // horizontal gap, in font sizes, that separates two cells
const SCRIPT_SIZE = 0.85;         // a piece this much smaller than its row is a superscript or subscript
const SCRIPT_DY = 0.6;            // how far, in row font sizes, a script may sit from the baseline
const LIMIT_DY = 1.4;             // the same for the limits of a sum or an integral
const LIMIT_CHARS = 6;
const SCRIPT_CHARS = 24;          // a superscript or subscript is short; a smaller line beside a title is not one
const SUBSTANTIAL = 12;           // characters that make a piece running text: nothing is stacked over or under that
const STOREY_SIZE = 0.7;         // least size, relative to its neighbour, of a piece on another storey
const STOREY_DY = 0.75;           // how far, in line pitches, the storeys of a fraction sit from the baseline
const STOREY_REACH = 3;           // widest horizontal gap, in font sizes, to a piece on another storey

function dominantStyle(parts) {
  const tally = new Map();
  for (const p of parts) {
    const key = `${p.size}|${p.font}`;
    tally.set(key, (tally.get(key) ?? 0) + p.chars);
  }
  let best = '', bestChars = -1;
  for (const [key, chars] of tally) if (chars > bestChars) { best = key; bestChars = chars; }
  const cut = best.indexOf('|');
  return { size: Number(best.slice(0, cut)), font: best.slice(cut + 1) };
}

function startRow(line) {
  const part = { x0: line.x0, x1: line.x1, y: line.y, size: line.size, font: line.font, chars: line.text.length };
  return { x0: line.x0, x1: line.x1, y: line.y, top: line.y - line.size, bottom: line.y, size: line.size, font: line.font, text: line.text, col: line.col, cells: [line.text], stacked: false, parts: [part] };
}

/** How a line joins the row being built: "cell", "inline", "stack", or "" when it starts a new row. */
function relation(row, line, pitch) {
  if (line.col !== row.col) return '';
  const s = Math.max(row.size, line.size);
  const dy = Math.abs(line.y - row.y);
  const gap = line.x0 - row.x1;
  const right = gap >= -TOUCH * s;
  if (dy <= SAME_BASELINE * s && right) return gap > CELL_GAP * s ? 'cell' : 'inline';
  if (line.size <= SCRIPT_SIZE * row.size && line.x0 >= row.x0 - row.size && gap <= 1.5 * row.size) {
    if (dy <= SCRIPT_DY * row.size && line.text.length <= SCRIPT_CHARS) return 'inline';
    if (dy <= LIMIT_DY * row.size && line.text.length <= LIMIT_CHARS) return 'stack';
  }
  // Storeys of one formula are set in one size; a title and the text beside it are not (a drop
  // capital, a lone large letter, is the exception).
  const alike = Math.min(row.size, line.size) >= STOREY_SIZE * s || /^\p{Lu}$/u.test(row.text);
  const rowPitch = pitch * (s / (row.size || s));
  if (!alike || dy > STOREY_DY * Math.max(rowPitch, s)) return '';
  // A piece on another storey sits beside the row or over a piece of it (a denominator under its
  // numerator), but never across a piece of its own storey: that would be the next line of text.
  const reach = STOREY_REACH * s;
  const beside = line.x0 <= row.x1 + reach && line.x1 >= row.x0 - reach;
  const clear = row.parts.every((p) => Math.abs(p.y - line.y) > SAME_BASELINE * s || line.x0 >= p.x1 - TOUCH * s || line.x1 <= p.x0 + TOUCH * s);
  const overMain = row.parts.some((p) => Math.abs(p.y - row.y) <= SAME_BASELINE * s && p.chars >= SUBSTANTIAL && line.x0 < p.x1 - TOUCH * s && line.x1 > p.x0 + TOUCH * s);
  return beside && clear && !overMain ? 'stack' : '';
}

function extend(row, line, how) {
  // A drop capital and the word it begins: "T" + "HE recent development" is "THE recent development".
  const dropCap = /^\p{Lu}$/u.test(row.text) && row.size >= 1.4 * line.size && /^\p{Lu}/u.test(line.text);
  const sep = dropCap ? '' : ' ';
  const parts = [...row.parts, { x0: line.x0, x1: line.x1, y: line.y, size: line.size, font: line.font, chars: line.text.length }];
  const style = dominantStyle(parts);
  let main = parts[0];
  for (const p of parts) if (p.size === style.size && (main.size !== style.size || p.chars > main.chars)) main = p;
  const cells = how === 'cell' ? [...row.cells, line.text] : [...row.cells.slice(0, -1), row.cells[row.cells.length - 1] + sep + line.text];
  return {
    ...row, x0: Math.min(row.x0, line.x0), x1: Math.max(row.x1, line.x1), y: main.y,
    top: Math.min(row.top, line.y - line.size), bottom: Math.max(row.bottom, line.y),
    size: style.size, font: style.font, text: row.text + sep + line.text, cells, parts,
    stacked: row.stacked || how === 'stack',
  };
}

/**
 * Merge the lines of one page into printed rows.
 * @param {import('./pdf-lines.js').PdfLine[]} lines in reading order, with `col` set
 * @param {{ size: number, pitch: number }} body the body style of the document
 * @returns {PdfRow[]}
 */
export function buildRows(lines, body) {
  const rows = [];
  let cur = null;
  const pitchPerSize = body.pitch / (body.size || 1);
  for (const line of lines) {
    if (!line.text) continue;
    const how = cur ? relation(cur, line, pitchPerSize * cur.size) : '';
    if (how) { cur = extend(cur, line, how); continue; }
    if (cur) rows.push(cur);
    cur = startRow(line);
  }
  if (cur) rows.push(cur);
  return rows.map(({ parts: _parts, ...row }) => row);
}
