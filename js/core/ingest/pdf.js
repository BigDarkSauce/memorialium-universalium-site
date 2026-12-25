// PDF -> SourceDoc. Takes a pdf.js document proxy, so the app can pass the modern build and the
// tests the legacy build. Nothing here imports pdf.js.
import { makeSourceDoc, outlineIsPerPage, usableTitle } from './common.js';
import { countUnmapped } from '../util/text.js';
import { itemsToLines, orderColumns, countChars } from './pdf-lines.js';
import { bodyStyle, removeFurniture } from './pdf-furniture.js';
import { buildParagraphs } from './pdf-blocks.js';
import { classifyProse, classifySlides, looksLikeSlides } from './pdf-classify.js';
import { fontFacts, fontKeys } from './pdf-fonts.js';
import { resolveOutline, findContents, contentsToBlocks } from './pdf-nav.js';

const PROGRESS_EVERY = 10;        // pages between progress callbacks
const MIN_CHARS_PER_PAGE = 50;    // below this average the PDF has no usable text layer
const GARBLED_SHARE = 0.1;        // share of unmapped glyphs that means "unusable"

/**
 * Options to pass to pdf.js `getDocument` so that ingest can read font names (bold, italic,
 * monospaced, mathematical). Without them headings set in bold at body size are found by layout only.
 */
export const PDF_OPEN_OPTIONS = Object.freeze({ fontExtraProperties: true });

/**
 * @typedef {object} PdfIngestOptions
 * @property {string} [name] file name for the SourceDoc
 * @property {string} [hash] content hash; defaults to the PDF's own fingerprint
 * @property {(fraction: number) => void} [onProgress] called with 0..1 while pages are read
 * @property {AbortSignal} [signal] aborting rejects with the signal's reason
 * @property {boolean} [fontFacts] probe fonts for weight and kind (one operator list per probed page); default true
 */

async function readPages(pdf, { onProgress, signal }) {
  const total = pdf.numPages;
  const pages = [];
  for (let n = 1; n <= total; n++) {
    if (signal?.aborted) throw signal.reason ?? new Error('pdf: aborted');
    const page = await pdf.getPage(n);
    try {
      const view = page.view;
      // pdf.js normalisation deletes U+00AD, but a glyph drawn in mid-line is a visible hyphen that a
      // subset font merely maps to that code point; the line builder normalises instead.
      const content = await page.getTextContent({ disableNormalization: true });
      const generic = {};
      for (const [id, style] of Object.entries(content.styles ?? {})) if (style?.fontFamily) generic[id] = style.fontFamily;
      pages.push({ n, w: view[2] - view[0], h: view[3] - view[1], lines: itemsToLines(content.items, view), generic });
    } finally {
      page.cleanup();
    }
    if (onProgress && (n % PROGRESS_EVERY === 0 || n === total)) onProgress(n / total);
  }
  return pages;
}

function textState(pages) {
  let chars = 0, bad = 0;
  for (const p of pages) for (const l of p.lines) {
    chars += l.text.replace(/\s/g, '').length;
    bad += l.bad ?? 0;
  }
  if (chars < MIN_CHARS_PER_PAGE * pages.length) return ['no-text'];
  if (bad > (chars + bad) * GARBLED_SHARE) return ['no-text', 'garbled-text'];
  return [];
}

/** Font facts by typeface key, and the pages with every line's font id replaced by that key. */
async function typefaces(pdf, pages, wanted) {
  const byId = wanted ? await fontFacts(pdf, pages) : {};
  const keyOf = fontKeys(byId);
  const facts = {};
  for (const [id, fact] of Object.entries(byId)) facts[keyOf(id)] ??= fact;
  const renamed = pages.map(({ generic: _generic, ...p }) => ({ ...p, lines: p.lines.filter((l) => l.text).map((l) => ({ ...l, font: keyOf(l.font) })) }));
  return { facts, pages: renamed };
}


async function metaTitle(pdf) {
  try {
    const meta = await pdf.getMetadata();
    return String(meta?.info?.Title ?? '').trim();
  } catch {
    return '';
  }
}

async function pageLabels(pdf) {
  try {
    return await pdf.getPageLabels();
  } catch {
    return null;
  }
}

/**
 * Convert a PDF into a SourceDoc.
 * Text items become lines, lines become printed rows (mathematics is kept on its row), pages set
 * in columns are read column by column, running heads and page numbers are removed with their
 * changes recorded in `heads`, rows become paragraphs that are re-joined across columns, pages and
 * displayed equations, headings are ranked into tiers, tables, footnotes and figure lettering are
 * marked, and the bookmark outline and a printed contents page are resolved to blocks. A PDF with
 * no text layer yields zero blocks and `warnings: ["no-text"]`.
 * @param {object} pdf pdf.js PDFDocumentProxy (open it with PDF_OPEN_OPTIONS)
 * @param {PdfIngestOptions} [opts]
 * @returns {Promise<import('./common.js').SourceDoc>}
 */
export async function ingestPdf(pdf, opts = {}) {
  if (!pdf || typeof pdf.getPage !== 'function' || !Number.isInteger(pdf.numPages)) throw new TypeError('pdf: expected a pdf.js document proxy');
  const name = opts.name ?? 'document.pdf';
  const hash = opts.hash ?? pdf.fingerprints?.[0] ?? '';
  const raw = await readPages(pdf, opts);
  const title = await metaTitle(pdf);
  const base = { name, kind: 'pdf', hash, count: pdf.numPages };
  const textWarnings = textState(raw);
  if (textWarnings.length) return makeSourceDoc({ ...base, blocks: [], meta: { title }, warnings: textWarnings });

  const deck = looksLikeSlides(raw, bodyStyle(raw));
  const { facts, pages: named } = await typefaces(pdf, raw, opts.fontFacts !== false && !deck);
  const ordered = named.map((p) => ({ ...p, lines: orderColumns(p.lines, p.w) }));
  const body = bodyStyle(ordered);
  const { pages: clean, heads } = removeFurniture(ordered, body);
  const contents = findContents(clean, await pageLabels(pdf));
  const content = clean.map((p) => (contents.pages.has(p.n) ? { ...p, lines: [] } : p));
  const drafts = buildParagraphs(content, body, facts);
  const classified = deck ? classifySlides(drafts, body) : classifyProse(drafts, body, facts);
  const blocks = classified.blocks.map((b, i) => ({ i, ...b }));

  const nav = await resolveOutline(pdf, raw, blocks);
  const warnings = [...nav.warnings];
  if (outlineIsPerPage({ count: pdf.numPages, outline: nav.outline, blocks })) warnings.push('outline-per-page');
  if (contents.pages.size) warnings.push(`contents-page:${[...contents.pages].join('+')}`);
  const empty = raw.filter((p) => countChars(p.lines) < 20).length;
  if (empty) warnings.push(`pages-without-text:${empty}`);
  const unmapped = classified.blocks.reduce((n, b) => n + countUnmapped(b.text), 0);
  if (unmapped) warnings.push(`unmapped-glyphs:${unmapped}`);
  try { await pdf.cleanup?.(); } catch { /* cleanup is advisory */ }

  return makeSourceDoc({
    ...base,
    blocks: classified.blocks,
    outline: nav.outline,
    meta: deck ? { title: usableTitle(title) || classified.title, deck: true } : { title: classified.title || usableTitle(title) },
    warnings,
    extra: { heads, contents: contentsToBlocks(contents.entries, blocks) },
  });
}
