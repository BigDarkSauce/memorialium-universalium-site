// Rows -> paragraph drafts. A draft is one block of the page as a reader sees it: a paragraph with
// the equations it introduces, a heading, a table, a footnote, the lettering of a figure.
import { tokenize, wordCount, endsSentence, startsLower } from '../util/text.js';
import { buildRows } from './pdf-rows.js';
import { isEquation, isFragment } from './pdf-shape.js';

export const HEADING_MAX_WORDS = 15;
const PARA_GAP = 1.3;             // vertical gap, in normal line pitches, that ends a paragraph
const STACK_CLEARANCE = 0.8;      // blank space, in line pitches, that ends a paragraph next to tall mathematics
const SHORT_LINE = 0.6;           // a last line is "short" below this share of the column width
const HEAD_LINE = 0.75;           // a one-line block this short, followed by another font, is a heading
const FIGURE_SIZE = 0.8;          // text this much smaller than body, in a few words, is figure lettering
const FIGURE_WORDS = 8;
const NOTE_SIZE = 0.96;           // footnotes are set smaller than body
const NOTE_ZONE = 0.45;           // and live in the lower part of the page
const EDGE_BIN = 4;               // points: right edges this close are one edge
const SCRIPT_REACH = 0.3;        // the same for a small piece (a limit under a sum sign): it must touch
const ABSORB_GAP = 3;            // blank space, in line pitches, across which an equation still belongs to its paragraph
export const BULLET = /^[•◦▪■‣●○∙·]\s*/u;
export const LIST_NUMBER = /^\(?\d{1,2}[.)]\s+\p{L}/u;
const NOTE_MARK = /^(?:\d{1,3}|[*†‡§¶∗])\s?[\p{Lu}“"'(]/u;
const IDEOGRAPH_EDGE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}。，、；：！？）」』]$/u;
const IDEOGRAPH_START = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}（「『]/u;

/**
 * Join two lines of a paragraph. A trailing hyphen is normally a line-break hyphen and is removed
 * ("infor-" + "mative"). It is kept when the document shows that it belongs to a compound: the
 * hyphenated form occurs elsewhere, or the first half is a word of this document and the joined
 * form is not ("sequence-" + "aligned"). Text written without spaces is joined without one.
 */
function joinText(a, b, vocab) {
  if (IDEOGRAPH_EDGE.test(a) && IDEOGRAPH_START.test(b)) return a + b;
  const tail = /(\p{L}+)-$/u.exec(a);
  if (!tail || !startsLower(b)) return a + ' ' + b;
  const left = tail[1].toLowerCase(), right = (/^\p{L}+/u.exec(b)?.[0] ?? '').toLowerCase();
  if (vocab.has(`${left}-${right}`)) return a + b;
  if (vocab.has(left + right)) return a.slice(0, -1) + b;
  const compound = vocab.has(left) && left.length >= 4 && (vocab.has(right) || right.length >= 5);
  return compound ? a + b : a.slice(0, -1) + b;
}

function vocabulary(pages) {
  const vocab = new Set();
  for (const page of pages) {
    page.lines.forEach((l, k) => {
      // Fragments on either side of a line-break hyphen are not evidence of words.
      const tokens = tokenize(l.text);
      const from = k > 0 && /\p{L}-$/u.test(page.lines[k - 1].text) ? 1 : 0;
      const to = /\p{L}-$/u.test(l.text) ? tokens.length - 1 : tokens.length;
      for (const t of tokens.slice(from, to)) { vocab.add(t); if (t.includes('-')) for (const part of t.split('-')) vocab.add(part); }
    });
  }
  return vocab;
}

/** Rows that belong to a table: several cells, next to another such row (or three cells alone). */
function tabular(rows) {
  const multi = rows.map((r) => r.cells.length >= 2);
  return rows.map((r, k) => r.cells.length >= 3 || (multi[k] && ((multi[k - 1] && rows[k - 1].col === r.col) || (multi[k + 1] && rows[k + 1].col === r.col))));
}

function newDraft(page, row, isTable, colRight) {
  return {
    page: page.n, pageH: page.h, col: row.col, x0: row.x0, left: row.x0, right: row.x1, top: row.top, firstY: row.y, bottom: row.bottom,
    size: row.size, font: row.font, text: row.text, lines: 1, gap: 0, jump: true, last: row, table: isTable, colRight,
    rows: isTable ? [row.cells.join(' | ')] : null, stacked: row.stacked, chars: new Map([[`${row.font}|${row.size}`, row.text.length]]),
  };
}

const mathRow = (row, facts) => !!facts[row.font]?.math || isEquation(row.text);

function breaksParagraph(draft, row, isTable, ctx) {
  const prev = draft.last;
  const pitch = ctx.body.pitch * (prev.size / ctx.body.size);
  const dy = row.y - prev.y;
  if (draft.table || isTable) {
    if (draft.table !== isTable && !(draft.table && row.x1 - row.x0 < SHORT_LINE * (ctx.colRight - draft.left))) return true;
    return dy > 2 * PARA_GAP * pitch;
  }
  if (BULLET.test(row.text) || LIST_NUMBER.test(row.text)) return true;
  if (Math.abs(row.size - prev.size) > 0.5) return true;
  if (prev.stacked || row.stacked ? row.top - prev.bottom > STACK_CLEARANCE * pitch : dy > PARA_GAP * pitch) return true;
  // A displayed equation is a block of its own (it is folded back into its paragraph afterwards).
  const displaced = Math.abs(row.x0 - prev.x0) > 1.5 * row.size || dy > 1.15 * pitch;
  if (displaced && mathRow(prev, ctx.facts) !== mathRow(row, ctx.facts)) return true;
  const sentenceEnd = endsSentence(prev.text) || !/[\p{L}\p{N},;\-]$/u.test(prev.text);
  const colWidth = ctx.colRight - draft.left;
  const symbols = ctx.facts[row.font]?.math || ctx.facts[prev.font]?.math;
  if (row.font !== prev.font && !symbols && (sentenceEnd || (draft.lines === 1 && prev.x1 - draft.left < HEAD_LINE * colWidth))) return true;
  if (draft.lines >= 2 && row.x0 - prev.x0 > 0.8 * row.size && Math.abs(prev.x0 - draft.left) < 0.5 * row.size) return true;
  // A line that stops well short of the column and ends a sentence closes its paragraph (no gap, no indent).
  return endsSentence(prev.text) && prev.x1 - draft.left < SHORT_LINE * colWidth;
}

function append(draft, row, vocab) {
  const key = `${row.font}|${row.size}`;
  const chars = new Map(draft.chars).set(key, (draft.chars.get(key) ?? 0) + row.text.length);
  let best = key, bestChars = -1;
  for (const [k, n] of chars) if (n > bestChars) { best = k; bestChars = n; }
  const cut = best.lastIndexOf('|');
  return {
    ...draft, text: draft.table ? `${draft.text} ${row.text}` : joinText(draft.text, row.text, vocab), lines: draft.lines + 1,
    left: Math.min(draft.left, row.x0), right: Math.max(draft.right, row.x1), bottom: Math.max(draft.bottom, row.bottom), last: row,
    rows: draft.table ? [...draft.rows, row.cells.join(' | ')] : null, stacked: draft.stacked || row.stacked, chars,
    font: best.slice(0, cut), size: Number(best.slice(cut + 1)),
  };
}

/**
 * The right edge of every column: where most of its text ends, not its widest row (a caption
 * beside the text, or a wide table, would make every full line look short).
 */
function columnEdges(rows) {
  const tally = new Map();
  for (const r of rows) {
    if (!tally.has(r.col)) tally.set(r.col, new Map());
    const bin = Math.round(r.x1 / EDGE_BIN);
    tally.get(r.col).set(bin, (tally.get(r.col).get(bin) ?? 0) + r.text.length);
  }
  const right = new Map();
  for (const [col, bins] of tally) {
    let best = 0, bestChars = -1;
    for (const [bin, chars] of bins) if (chars > bestChars) { best = bin; bestChars = chars; }
    right.set(col, best * EDGE_BIN);
  }
  return right;
}

function pageDrafts(page, ctx) {
  const rows = buildRows(page.lines, ctx.body);
  const isTable = tabular(rows);
  const right = columnEdges(rows);
  const drafts = [];
  let cur = null, prev = null;
  rows.forEach((row, k) => {
    const jump = !prev || row.col !== prev.col || row.y < prev.y - prev.size;
    if (!cur || jump || breaksParagraph(cur, row, isTable[k], { ...ctx, colRight: right.get(row.col) })) {
      if (cur) drafts.push(cur);
      cur = newDraft(page, row, isTable[k], right.get(row.col));
    } else {
      cur = append(cur, row, ctx.vocab);
    }
    prev = row;
  });
  if (cur) drafts.push(cur);
  return drafts;
}

/**
 * Put the drafts of a page in reading order where the content stream is not: a draft that lies
 * above an earlier draft of the same column strip is read before it (Chromium prints the headings
 * of a page after its paragraphs). Drafts side by side are left as they are.
 */
function repairOrder(drafts) {
  const out = [];
  for (const d of drafts) {
    const tol = 0.3 * d.size;
    const at = out.findIndex((e) => e.col === d.col && d.bottom < e.firstY - e.size + tol && Math.min(d.right, e.right) - Math.max(d.left, e.left) > 0.5 * Math.min(d.right - d.left, e.right - e.left));
    if (at < 0) out.push(d); else out.splice(at, 0, d);
  }
  return out;
}

/** Blank space above every draft, in body line pitches, and whether the flow jumps to reach it. */
function withGaps(drafts, body) {
  return drafts.map((d, k) => {
    const prev = drafts[k - 1];
    const jump = !prev || prev.page !== d.page || prev.col !== d.col || d.firstY < prev.firstY;
    const gap = jump ? 0 : Math.max(0, (d.firstY - prev.bottom) / body.pitch - 1);
    return { ...d, jump, gap: Math.round(gap * 100) / 100 };
  });
}

/** First reading of every draft: "table", "figure", "note", "math", or "" for running text. */
function tagDrafts(drafts, body, facts) {
  let notePage = -1;
  return drafts.map((d) => {
    const small = d.size <= body.size * NOTE_SIZE;
    let tag = '';
    if (d.table && (d.lines >= 2 || d.rows[0].split(' | ').length >= 3)) tag = 'table';
    else if (small && d.top / d.pageH > NOTE_ZONE && (NOTE_MARK.test(d.text) || notePage === d.page)) tag = 'note';
    else if ((isEquation(d.text) || facts[d.font]?.math) && wordCount(d.text) <= 4 * HEADING_MAX_WORDS) tag = 'math';
    else if (d.size <= body.size * FIGURE_SIZE && wordCount(d.text) <= FIGURE_WORDS && !endsSentence(d.text)) tag = 'figure';
    if (tag === 'note') notePage = d.page;
    return { ...d, tag };
  });
}

/** Where the last piece of a draft lies: a draft that has absorbed text from the next page ends there. */
const tailOf = (d) => d.tail ?? { page: d.page, col: d.col, top: d.firstY - d.size, bottom: d.bottom };

function mergeInto(host, d, text) {
  const tail = tailOf(host);
  const here = tail.page === d.page && tail.col === d.col;
  return {
    ...host, text, lines: host.lines + d.lines, last: d.last, right: Math.max(host.right, d.right),
    bottom: host.page === d.page && host.col === d.col ? Math.max(host.bottom, d.bottom) : host.bottom,
    tail: here ? { ...tail, bottom: Math.max(tail.bottom, d.bottom) } : { page: d.page, col: d.col, top: d.firstY - d.size, bottom: d.bottom },
  };
}

/** Does draft d sit right under (or inside) the last piece of the host, within `reach` blank line pitches? */
function under(host, d, pitch, reach) {
  const tail = tailOf(host);
  return tail.page === d.page && tail.col === d.col && d.firstY >= tail.top - pitch && d.firstY - tail.bottom <= (reach + 1) * pitch;
}

/**
 * Re-join what the layout tore apart: a paragraph that runs across a column or a page (past the
 * footnotes and figures in between), a displayed equation and the paragraph that introduces it,
 * and the rest of the sentence after the equation.
 */
function mergeFlow(drafts, body, vocab) {
  const isBody = (d) => d.font === body.font && Math.abs(d.size - body.size) <= 0.5;
  const out = [];
  let hostAt = -1;                // index in `out` of the last draft of running text
  for (const d of drafts) {
    const host = hostAt >= 0 ? out[hostAt] : null;
    const floatsOnly = host && out.slice(hostAt + 1).every((e) => e.tag === 'note' || e.tag === 'figure' || e.tag === 'table');
    const adjacent = host && hostAt === out.length - 1;
    const prose = host && isBody(host) && wordCount(host.text) > HEADING_MAX_WORDS;
    const elsewhere = host && floatsOnly && d.jump && (tailOf(host).page !== d.page || tailOf(host).col !== d.col);
    if (d.tag === 'math') {
      // The lettering of a figure is small and far from the text; the limits of a sum are small and touch it.
      const reach = d.size <= body.size * FIGURE_SIZE ? SCRIPT_REACH : ABSORB_GAP;
      const near = adjacent && under(host, d, body.pitch, reach);
      const carried = elsewhere && !endsSentence(host.text) && d.size <= host.size * 1.1;
      // Even a short lead-in ("We then have") owns the equation under it.
      const leadIn = host && isBody(host) && wordCount(host.text) >= 3;
      if (leadIn && (near || carried)) { out[hostAt] = { ...mergeInto(host, d, `${host.text} ${d.text}`), mathTail: true }; continue; }
      out.push({ ...d, tag: isFragment(d.text) || d.size <= body.size * FIGURE_SIZE ? 'figure' : '' });
      continue;
    }
    if (d.tag) { out.push(d); continue; }
    const open = host && !endsSentence(host.text) && /[\p{L}\p{N},;\-–]$/u.test(host.text);
    const acrossBreak = prose && elsewhere && isBody(d) && open && !BULLET.test(d.text) && !host.mathTail;
    const afterMath = host && host.mathTail && isBody(d) && startsLower(d.text) && !BULLET.test(d.text)
      && ((adjacent && under(host, d, body.pitch, ABSORB_GAP)) || elsewhere);
    if (acrossBreak || afterMath) { out[hostAt] = { ...mergeInto(host, d, joinText(host.text, d.text, vocab)), mathTail: false }; continue; }
    out.push(d);
    hostAt = out.length - 1;
  }
  return out;
}

/**
 * Group the lines of every page into paragraph drafts, in reading order. Each draft carries a
 * first reading in `tag`: "table", "figure" (lettering of a figure), "note" (footnote) or "".
 * @param {Array<{ n: number, h: number, lines: import('./pdf-lines.js').PdfLine[] }>} pages lines in reading order
 * @param {{ font: string, size: number, pitch: number }} body
 * @param {Record<string, import('./pdf-fonts.js').FontFact>} [facts] font facts by font key
 * @returns {object[]} paragraph drafts
 */
export function buildParagraphs(pages, body, facts = {}) {
  const vocab = vocabulary(pages);
  const ctx = { body, facts, vocab };
  const drafts = [];
  for (const page of pages) drafts.push(...repairOrder(pageDrafts(page, ctx)));
  return mergeFlow(tagDrafts(withGaps(drafts, body), body, facts), body, vocab);
}
