// Navigation evidence in a PDF: the bookmark outline resolved to blocks, and a printed contents page.
import { foldKey, wordCount } from '../util/text.js';

const CONTENTS_ROW = /^(.*\p{L}.*?)(?:\s*(?:[.·…]\s?){3,}|\t)\s*(\d{1,4})$/u;
const CONTENTS_WORD = /^(?:table of contents|contents|содержание|оглавление)$/iu;
const BASELINE = 2;               // points: lines this close in height are one printed row
const MAX_OUTLINE = 5000;
const PARTIAL_TITLE = 0.6;        // share of a bookmark title that a shorter printed heading must cover

function flattenOutline(items, level, out) {
  for (const item of items ?? []) {
    if (out.length >= MAX_OUTLINE) return out;
    out.push({ title: String(item.title ?? '').replace(/\s+/g, ' ').trim(), level, dest: item.dest });
    flattenOutline(item.items, level + 1, out);
  }
  return out;
}

async function destination(pdf, dest, pages) {
  const explicit = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
  if (!Array.isArray(explicit) || explicit.length === 0) return null;
  const target = explicit[0];
  const index = Number.isInteger(target) ? target : await pdf.getPageIndex(target);
  const page = pages[index];
  if (!page) return null;
  const mode = explicit[1]?.name;
  const raw = mode === 'XYZ' ? explicit[3] : mode === 'FitH' || mode === 'FitBH' ? explicit[2] : null;
  return { page: page.n, y: typeof raw === 'number' ? (page.h - raw) / page.h : 0 };
}

/**
 * The block a bookmark names, on its destination page or the next. The best match wins: the same
 * text; the title with numbering in front or words after it; lastly a block that is most of the
 * title (a bookmark may be longer than the printed heading). A table cell that reads "Model" is
 * not the heading "Model Variations".
 */
function matchTitle(blocks, title, pageNo) {
  const key = foldKey(title);
  if (key.length < 2) return -1;
  let best = -1, bestScore = 0;
  for (const b of blocks) {
    if (b.loc < pageNo) continue;
    if (b.loc > pageNo + 1) break;
    const text = foldKey(b.text);
    if (text.length < 2 || wordCount(b.text) > 20) continue;
    const headed = b.kind === 'heading' || b.kind === 'title' ? 2 : 0; // a heading that carries the title beats a line of text that equals it
    const score = text === key ? 4 : text.endsWith(key) || text.startsWith(key) ? 3 : key.startsWith(text) && text.length >= PARTIAL_TITLE * key.length ? 1 : 0;
    const here = b.loc === pageNo ? 1.5 : 0; // the page the bookmark points at, before the one after it
    if (score && score + headed + here > bestScore) { best = b.i; bestScore = score + headed + here; }
  }
  return best;
}

/**
 * Read the bookmark outline and resolve every entry to a block: a block on the destination page
 * (or the next) whose text matches the title, else the first block at or below the destination.
 * @param {object} pdf pdf.js document proxy
 * @param {Array<{ n: number, h: number }>} pages
 * @param {Array<{ i: number, loc: number, y: number, text: string }>} blocks numbered blocks
 * @returns {Promise<{ outline: Array<{ title: string, level: number, block: number, exact: boolean }>, warnings: string[] }>}
 */
export async function resolveOutline(pdf, pages, blocks) {
  let tree;
  try {
    tree = await pdf.getOutline();
  } catch (err) {
    return { outline: [], warnings: [`outline-unreadable:${err?.name ?? 'error'}`] };
  }
  const outline = [];
  let lost = 0;
  for (const entry of flattenOutline(tree, 1, [])) {
    let dest = null;
    try { dest = entry.dest ? await destination(pdf, entry.dest, pages) : null; } catch { dest = null; }
    if (!dest || !entry.title) { lost++; continue; }
    const exact = matchTitle(blocks, entry.title, dest.page);
    const below = blocks.find((b) => (b.loc === dest.page && b.y >= dest.y - 0.02) || b.loc > dest.page);
    const block = exact >= 0 ? exact : below ? below.i : -1;
    if (block < 0) { lost++; continue; }
    outline.push({ title: entry.title, level: entry.level, block, exact: exact >= 0 });
  }
  return { outline, warnings: lost ? [`outline-unresolved:${lost}`] : [] };
}

/** Printed rows of a page: lines on one baseline joined, a wide gap written as a tab. */
function rows(page) {
  const sorted = [...page.lines].sort((a, b) => a.y - b.y || a.x0 - b.x0);
  const out = [];
  for (const l of sorted) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.y - l.y) <= BASELINE) last.text += '\t' + l.text;
    else out.push({ y: l.y, x0: l.x0, text: l.text });
  }
  return out;
}

function parseContentsPage(page) {
  const all = rows(page);
  const entries = [];
  for (const r of all) {
    const m = CONTENTS_ROW.exec(r.text);
    if (m) entries.push({ title: m[1].replace(/[\s.·…]+$/u, '').replace(/\t/g, ' ').trim(), label: Number(m[2]), x0: r.x0 });
  }
  const titled = all.some((r) => CONTENTS_WORD.test(r.text.trim()));
  const ordered = entries.every((e, k) => k === 0 || e.label >= entries[k - 1].label);
  const enough = entries.length >= 3 && entries.length >= (all.length - (titled ? 1 : 0)) * 0.5;
  return enough && ordered ? entries : null;
}

function entryLevel(entry, indents) {
  const numbering = /^(\d+(?:\.\d+){0,3})[.)]?\s/.exec(entry.title);
  if (numbering) return numbering[1].split('.').length;
  return indents.findIndex((x) => Math.abs(x - entry.x0) < 3) + 1 || 1;
}

/**
 * Find printed contents pages near the front (first tenth) and the back (last twentieth) of the
 * document and locate their entries in the text. A page only counts as contents when at least half
 * of its entries are found as line openings on the pages they name, under one page-number offset
 * (or the PDF's own page labels): a table of figures ending in numbers does not pass.
 * @param {Array<{ n: number, lines: import('./pdf-lines.js').PdfLine[] }>} pages
 * @param {string[]|null} labels page labels from the PDF, if any
 * @returns {{ pages: Set<number>, entries: Array<{ title: string, level: number, page: number }> }} page numbers are 1-based
 */
export function findContents(pages, labels) {
  const none = { pages: new Set(), entries: [] };
  const n = pages.length;
  if (n < 4) return none;
  const front = Math.max(3, Math.ceil(n * 0.1)), back = n >= 20 ? Math.max(2, Math.ceil(n * 0.05)) : 0;
  const found = [];
  for (const p of pages) {
    if (p.n > front && p.n <= n - back) continue;
    const entries = parseContentsPage(p);
    if (entries) found.push({ page: p.n, entries });
  }
  if (!found.length) return none;
  const contentsPages = new Set(found.map((f) => f.page));
  const entries = found.flatMap((f) => f.entries);
  const openings = [];
  for (const p of pages) {
    if (contentsPages.has(p.n)) continue;
    for (const l of p.lines) if (wordCount(l.text) <= 20) openings.push({ page: p.n, key: foldKey(l.text) });
  }
  const labelIndex = new Map((labels ?? []).map((label, k) => [String(label), k + 1]));
  const votes = new Map();
  const seen = entries.map((e) => {
    const key = foldKey(e.title);
    const at = openings.filter((o) => o.key === key || (key.length >= 4 && o.key.startsWith(key))).map((o) => o.page);
    for (const page of new Set(at)) votes.set(page - e.label, (votes.get(page - e.label) ?? 0) + 1);
    return at;
  });
  let offset = 0, best = 0;
  for (const [o, count] of votes) if (count > best || (count === best && Math.abs(o) < Math.abs(offset))) { offset = o; best = count; }
  const located = [];
  const indents = [...new Set(entries.map((e) => Math.round(e.x0)))].sort((a, b) => a - b);
  entries.forEach((e, k) => {
    const byLabel = labelIndex.get(String(e.label));
    const page = byLabel && seen[k].includes(byLabel) ? byLabel : seen[k].includes(e.label + offset) ? e.label + offset : 0;
    if (page) located.push({ title: e.title, level: entryLevel(e, indents), page });
  });
  if (located.length < entries.length * 0.5) return none;
  return { pages: contentsPages, entries: located };
}

/**
 * Attach located contents entries to blocks.
 * @param {Array<{ title: string, level: number, page: number }>} entries
 * @param {Array<{ i: number, loc: number, text: string }>} blocks
 * @returns {Array<{ title: string, level: number, block: number }>}
 */
export function contentsToBlocks(entries, blocks) {
  const out = [];
  for (const e of entries) {
    const key = foldKey(e.title);
    const hit = blocks.find((b) => b.loc === e.page && foldKey(b.text).startsWith(key));
    if (hit) out.push({ title: e.title, level: e.level, block: hit.i });
  }
  return out;
}
