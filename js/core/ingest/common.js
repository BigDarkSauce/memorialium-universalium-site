// Shared by the PDF and PPTX adapters: the SourceDoc envelope, a content hash, file-type sniffing.
import { detectLang } from '../util/text.js';

export const SOURCE_FORMAT = 'mu-source/1';

/**
 * @typedef {object} SourceBlock
 * @property {number} i index in `blocks`
 * @property {number} loc 1-based page or slide number
 * @property {"heading"|"para"|"list"|"title"|"caption"|"note"|"table"} kind
 * @property {string} text
 * @property {number} size ratio to the body size of the document
 * @property {boolean} bold
 * @property {number} level heading tier (1 = largest) or bullet level; 0 when not applicable
 * @property {number} y top of the block, 0 (top) to 1 (bottom) of the page or slide
 * @property {boolean} hidden block of a hidden slide
 * @property {number} [gap] PDF only: blank space above the block, in body line pitches
 *
 * @typedef {object} SourceDoc
 * @property {"mu-source/1"} format
 * @property {string} name
 * @property {"pdf"|"pptx"} kind
 * @property {string} hash
 * @property {"en"|"ru"|"el"|"zh"|"ja"|"mixed"} lang by script (see detectLang); Latin-script text is "en"
 * @property {"page"|"slide"} unit
 * @property {number} count pages or slides
 * @property {SourceBlock[]} blocks
 * @property {Array<{ title: string, level: number, block: number, exact?: boolean }>} outline
 * @property {Array<{ title: string, fromLoc: number }>} sections
 * @property {{ title: string, deck?: boolean }} meta `deck` marks a PDF whose pages are slides
 * @property {string[]} warnings "no-text", "garbled-text", "outline-per-page", "hidden-slides:N", "contents-page:N",
 *   "unmapped-glyphs:N" (N glyphs had no Unicode value; each is U+FFFD in the block text, which is then not quotable as exact words)
 * @property {Array<{ loc: number, text: string }>} [heads] PDF: the removed running head, listed where its text changes
 * @property {Array<{ title: string, level: number, block: number }>} [contents] PDF: printed contents entries found in the text
 * @property {Array<{ loc: number, layout: string, hidden: boolean, titleFrom: "placeholder"|"inferred"|"none", pictures: number }>} [slides] PPTX: per-slide facts
 */

const FNV_PRIME = 0x01000193;

function fnv1a(bytes, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, FNV_PRIME) >>> 0;
  }
  return h;
}

/**
 * Content hash of a file: 16 hex characters (two FNV-1a passes plus the length). Not cryptographic;
 * it is a cache key.
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function hashBytes(bytes) {
  const a = fnv1a(bytes, 0x811c9dc5);
  const b = fnv1a(bytes, 0x9747b28c ^ bytes.length);
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0');
}

/**
 * File type from the first bytes.
 * @param {Uint8Array} bytes
 * @returns {"pdf"|"zip"|"ole"|"unknown"} "zip" covers pptx, "ole" is the legacy binary .ppt
 */
export function sniff(bytes) {
  const head = Array.from(bytes.subarray(0, 8));
  const starts = (...sig) => sig.every((v, i) => head[i] === v);
  if (starts(0x25, 0x50, 0x44, 0x46)) return 'pdf';
  if (starts(0x50, 0x4b, 0x03, 0x04) || starts(0x50, 0x4b, 0x05, 0x06)) return 'zip';
  if (starts(0xd0, 0xcf, 0x11, 0xe0)) return 'ole';
  return 'unknown';
}

/**
 * Assemble a SourceDoc: numbers the blocks, detects the language, fills the envelope.
 * @param {object} parts
 * @param {string} parts.name
 * @param {"pdf"|"pptx"} parts.kind
 * @param {string} parts.hash
 * @param {number} parts.count
 * @param {Array<Omit<SourceBlock,"i">>} parts.blocks
 * @param {SourceDoc["outline"]} [parts.outline]
 * @param {SourceDoc["sections"]} [parts.sections]
 * @param {SourceDoc["meta"]} [parts.meta]
 * @param {string[]} [parts.warnings]
 * @param {object} [parts.extra] adapter-specific optional fields (heads, contents, slides)
 * @returns {SourceDoc}
 */
export function makeSourceDoc({ name, kind, hash, count, blocks, outline = [], sections = [], meta = { title: '' }, warnings = [], extra = {} }) {
  const numbered = blocks.map((b, i) => ({ i, ...b }));
  const sample = numbered.slice(0, 400).map((b) => b.text).join(' ');
  return {
    format: SOURCE_FORMAT,
    name,
    kind,
    hash,
    lang: detectLang(sample),
    unit: kind === 'pptx' ? 'slide' : 'page',
    count,
    blocks: numbered,
    outline,
    sections,
    meta,
    warnings,
    ...extra,
  };
}

const JUNK_TITLE = /\.(?:docx?|dvi|tex|pdf|pptx?|indd|qxd|rtf)$|^microsoft (?:word|powerpoint)\b|^untitled\b|^slide \d+$|^no slide title$|^powerpoint presentation$|^presentation\d*$/i;

/**
 * A title from the file's metadata, unless it is a file name or a placeholder left by the
 * authoring tool ("Microsoft Word - notes.doc", "PowerPoint Presentation", "Slide 1", "2.01").
 * @param {string} title
 * @returns {string} the title, or "" when it is not one
 */
export function usableTitle(title) {
  const text = String(title ?? '').trim();
  return JUNK_TITLE.test(text) || !/\p{L}{2}/u.test(text) ? '' : text;
}

const PER_PAGE_OUTLINE = 0.6;    // share of the pages that carry a bookmark when bookmarks are slide titles
const FLAT_OUTLINE = 0.97;        // share of the bookmarks on one level when the outline has no depth
const MIN_PAGES_TO_JUDGE = 4;

/**
 * Is the bookmark outline one entry per page (slide titles written by an exporter) and not a
 * chapter structure? Such an outline is flat and lands on most pages. A book whose sections happen
 * to be a page long is not: its outline has chapters above the sections.
 * @param {{ count: number, outline: Array<{ level: number, block: number }>, blocks: Array<{ loc: number }> }} doc
 * @returns {boolean}
 */
export function outlineIsPerPage(doc) {
  const entries = doc.outline ?? [];
  if (doc.count < MIN_PAGES_TO_JUDGE || entries.length < PER_PAGE_OUTLINE * doc.count) return false;
  const levels = new Map();
  for (const e of entries) levels.set(e.level, (levels.get(e.level) ?? 0) + 1);
  let commonest = 0;
  for (const n of levels.values()) commonest = Math.max(commonest, n);
  const pages = new Set(entries.map((e) => doc.blocks[e.block]?.loc));
  return commonest >= FLAT_OUTLINE * entries.length && pages.size >= PER_PAGE_OUTLINE * doc.count;
}
