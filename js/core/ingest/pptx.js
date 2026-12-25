// PPTX -> SourceDoc. Slide order comes from p:sldIdLst through the relationships, never from file names.
import { openZip } from '../util/zip.js';
import { parseXml, el, els, walk, textOf, xmlTextLength } from '../util/xml.js';
import { wordCount } from '../util/text.js';
import { makeSourceDoc, hashBytes, usableTitle } from './common.js';
import { readRels, relTarget, prefixedAttr, makeLayoutLoader } from './pptx-parts.js';
import { collectShapes, readingOrder, paragraphs } from './pptx-shapes.js';

const MAX_SLIDES = 5000;
const MAX_PART_BYTES = 32 * 1024 * 1024;
const MAX_TOTAL_BYTES = 128 * 1024 * 1024; // all XML read from one deck (a real 89-slide deck of drawings has 58 MB)
/** Most characters of text on one slide, in its notes or in one diagram (about 15,000 words). */
export const MAX_SLIDE_TEXT = 100_000;
/** Most characters of text in a whole deck (about 300,000 words: a thousand printed pages). */
export const MAX_DOC_TEXT = 2_000_000;
const TITLE_ROLES = new Set(['title', 'ctrTitle']);
const INFERRED_TITLE_ZONE = 0.3;  // share of the slide height, from the top
const INFERRED_TITLE_WORDS = 12;

async function mainPart(zip) {
  const root = await readRels(zip, '');
  const target = relTarget(root, 'officeDocument') ?? 'ppt/presentation.xml';
  if (!zip.has(target)) throw new Error('pptx: not a PowerPoint file (no presentation part)');
  return target;
}

function sectionsOf(pres, order) {
  const position = new Map(order.map((s, k) => [s.id, k + 1]));
  const out = [];
  for (const node of walk(pres)) {
    if (node.local !== 'section') continue;
    const locs = [];
    for (const child of walk(node)) if (child.local === 'sldId' && position.has(child.attrs.id)) locs.push(position.get(child.attrs.id));
    if (locs.length) out.push({ title: String(node.attrs.name ?? '').trim(), fromLoc: Math.min(...locs) });
  }
  return out.sort((a, b) => a.fromLoc - b.fromLoc);
}

/** A title for a slide without a title placeholder: the largest short text near the top. */
function inferTitle(shapes, slideH) {
  const texts = shapes.filter((s) => s.kind === 'text');
  const maxPt = Math.max(0, ...texts.flatMap((s) => s.paras.map((p) => p.pt)));
  const candidates = texts.filter((s) => s.box && s.box.y < slideH * INFERRED_TITLE_ZONE && s.paras.length === 1
    && wordCount(s.paras[0].text) <= INFERRED_TITLE_WORDS && s.paras[0].pt >= maxPt);
  const others = texts.filter((s) => !candidates.includes(s));
  const strictlyLargest = candidates.length === 1 && others.every((s) => s.paras.every((p) => p.pt < candidates[0].paras[0].pt));
  return strictlyLargest && others.length ? candidates[0] : null;
}

/**
 * A reader of text-bearing parts that refuses a flood. A slide is read aloud in a minute or two;
 * a part with more text than `MAX_SLIDE_TEXT` characters, or a deck with more than `maxDoc`, is
 * not a talk, and every later stage (tokens, vocabulary, titles) would pay for it on the main
 * thread. The count is taken from the raw XML, before a tree is built from it.
 * @param {{ text(name: string): Promise<string> }} zip
 * @param {number} maxDoc
 * @returns {(path: string, subject: string) => Promise<string>} subject opens the refusal: "slide 3 carries"
 */
function textBudget(zip, maxDoc) {
  let used = 0;
  return async (path, subject) => {
    const src = await zip.text(path);
    const chars = xmlTextLength(src);
    if (chars > MAX_SLIDE_TEXT) throw new Error(`pptx: ${subject} ${chars} characters of text, over the limit of ${MAX_SLIDE_TEXT}`);
    used += chars;
    if (used > maxDoc) throw new Error(`pptx: the deck carries more than ${maxDoc} characters of text`);
    return src;
  };
}

async function frameBlocks(zip, rels, shape, read, loc) {
  const relIds = [...walk(shape.node)].flatMap((n) => Object.keys(n.attrs).filter((k) => k.includes(':')).map((k) => n.attrs[k]));
  const target = relIds.map((id) => rels.get(id)).find((r) => r && (r.type === 'chart' || r.type === 'diagramData'));
  if (!target || !zip.has(target.target)) return [];
  const root = parseXml(await read(target.target, `a chart or diagram on slide ${loc} carries`));
  if (target.type === 'chart') {
    const title = textOf(el(root, 'chart', 'title')).replace(/\s+/g, ' ').trim();
    return title ? [{ kind: 'caption', text: title, pt: 0, bold: false, level: 0 }] : [];
  }
  const points = [...walk(root)].filter((n) => n.local === 'pt').map((n) => textOf(el(n, 't')).replace(/\s+/g, ' ').trim()).filter(Boolean);
  return points.map((text) => ({ kind: 'list', text, pt: 0, bold: false, level: 0 }));
}

function shapeBlocks(shape, isTitle) {
  if (shape.kind === 'picture') return shape.alt ? [{ kind: 'caption', text: shape.alt, pt: 0, bold: false, level: 0 }] : [];
  if (shape.kind === 'table') return shape.rows.length ? [{ kind: 'table', text: shape.rows.join('\n'), pt: 0, bold: false, level: 0 }] : [];
  if (isTitle) {
    const first = shape.paras[0];
    return [{ kind: 'title', text: shape.paras.map((p) => p.text).join(' '), pt: first.pt, bold: first.bold, level: 0 }];
  }
  return shape.paras.map((p) => ({ kind: p.bullet ? 'list' : 'para', text: p.text, pt: p.pt, bold: p.bold, level: p.bullet ? p.level : 0 }));
}

async function notesBlock(zip, rels, read, loc) {
  const path = relTarget(rels, 'notesSlide');
  if (!path || !zip.has(path)) return null;
  const tree = el(parseXml(await read(path, `the notes of slide ${loc} carry`)), 'cSld', 'spTree');
  const text = [];
  for (const sp of els(tree, 'sp')) {
    if (el(sp, 'nvSpPr', 'nvPr', 'ph')?.attrs.type !== 'body') continue;
    for (const p of paragraphs(el(sp, 'txBody') ?? { kids: [] }, [])) text.push(p.text);
  }
  return text.length ? { kind: 'note', text: text.join('\n'), pt: 0, bold: false, level: 0 } : null;
}

async function readSlide(zip, path, loc, layouts, slideH, read) {
  const root = parseXml(await read(path, `slide ${loc} carries`));
  const rels = await readRels(zip, path);
  const layout = await layouts.layout(relTarget(rels, 'slideLayout'));
  const hidden = root.attrs.show === '0' || root.attrs.show === 'false';
  const shapes = collectShapes(el(root, 'cSld', 'spTree') ?? { kids: [] }, layout);
  const byPlaceholder = shapes.find((s) => s.kind === 'text' && TITLE_ROLES.has(s.role));
  const title = byPlaceholder ?? inferTitle(shapes, slideH);
  const ordered = readingOrder(shapes.filter((s) => s !== title));
  const drafts = [];
  for (const shape of title ? [title, ...ordered] : ordered) {
    const y = shape.box && slideH ? Math.max(0, Math.min(1, shape.box.y / slideH)) : 0;
    const parts = shape.kind === 'frame' ? await frameBlocks(zip, rels, shape, read, loc) : shapeBlocks(shape, shape === title);
    for (const part of parts) drafts.push({ ...part, loc, y: Math.round(y * 1000) / 1000, hidden });
  }
  const note = await notesBlock(zip, rels, read, loc);
  if (note) drafts.push({ ...note, loc, y: 1, hidden });
  const roles = new Set(shapes.map((s) => s.role));
  const layoutType = layout?.type || (roles.has('ctrTitle') ? 'title' : 'unknown');
  return { drafts, fact: { loc, layout: layoutType, hidden, titleFrom: byPlaceholder ? 'placeholder' : title ? 'inferred' : 'none', pictures: shapes.filter((s) => s.kind === 'picture').length } };
}

function bodyPoints(drafts) {
  const tally = new Map();
  for (const d of drafts) if ((d.kind === 'list' || d.kind === 'para') && d.pt) tally.set(d.pt, (tally.get(d.pt) ?? 0) + d.text.length);
  let best = 18, chars = -1;
  for (const [pt, n] of tally) if (n > chars) { best = pt; chars = n; }
  return best;
}

async function coreTitle(zip) {
  if (!zip.has('docProps/core.xml')) return '';
  try {
    return textOf(el(parseXml(await zip.text('docProps/core.xml')), 'title')).trim();
  } catch {
    return '';
  }
}

/**
 * Convert a PowerPoint file (.pptx, .pptm, .ppsx) into a SourceDoc.
 * Blocks: slide title ("title"), text paragraphs ("para"), bullets ("list" with level), tables
 * ("table", cells joined by " | "), picture alt text and chart titles ("caption"), speaker notes
 * ("note"). Hidden slides stay in the document with `hidden: true`.
 * @param {Uint8Array} bytes the whole file
 * @param {{ name?: string, maxDocText?: number }} [opts] maxDocText: most characters of text in the whole deck (default MAX_DOC_TEXT)
 * @returns {Promise<import('./common.js').SourceDoc>}
 * @throws {Error} not a zip, not a presentation, encrypted, over the size or text caps, malformed XML
 */
export async function ingestPptx(bytes, opts = {}) {
  const zip = openZip(bytes, { maxEntryBytes: MAX_PART_BYTES, maxTotalBytes: MAX_TOTAL_BYTES });
  const presPath = await mainPart(zip);
  const pres = parseXml(await zip.text(presPath));
  const rels = await readRels(zip, presPath);
  const order = els(el(pres, 'sldIdLst'), 'sldId').map((node) => ({ id: node.attrs.id, path: rels.get(prefixedAttr(node, 'id'))?.target }));
  if (order.length > MAX_SLIDES) throw new Error(`pptx: ${order.length} slides exceed the limit of ${MAX_SLIDES}`);
  const missing = order.find((s) => !s.path || !zip.has(s.path));
  if (missing) throw new Error(`pptx: slide ${missing.id} is listed but its part is missing`);
  const slideH = Number(el(pres, 'sldSz')?.attrs.cy) || 0;
  const layouts = makeLayoutLoader(zip);
  const read = textBudget(zip, opts.maxDocText ?? MAX_DOC_TEXT);
  const drafts = [];
  const slides = [];
  for (let k = 0; k < order.length; k++) {
    const slide = await readSlide(zip, order[k].path, k + 1, layouts, slideH, read);
    drafts.push(...slide.drafts);
    slides.push(slide.fact);
  }
  const body = bodyPoints(drafts);
  const blocks = drafts.map(({ pt, ...d }) => ({ loc: d.loc, kind: d.kind, text: d.text, size: pt ? Math.round((pt / body) * 100) / 100 : 1, bold: d.bold, level: d.level, y: d.y, hidden: d.hidden }));
  const hiddenCount = slides.filter((s) => s.hidden).length;
  const firstTitle = blocks.find((b) => b.kind === 'title' && !b.hidden)?.text ?? '';
  const visibleText = blocks.some((b) => !b.hidden && b.kind !== 'note');
  return makeSourceDoc({
    name: opts.name ?? 'presentation.pptx',
    kind: 'pptx',
    hash: hashBytes(bytes),
    count: order.length,
    blocks: visibleText ? blocks : [],
    sections: sectionsOf(pres, order),
    meta: { title: usableTitle(await coreTitle(zip)) || firstTitle },
    warnings: [...(visibleText ? [] : ['no-text']), ...(hiddenCount ? [`hidden-slides:${hiddenCount}`] : [])],
    extra: { slides },
  });
}
