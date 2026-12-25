/**
 * What a dropped file is, and what to tell the reader when it cannot be compiled. Pure: no DOM.
 * A file is judged by its first bytes; its name only breaks ties between formats that share a
 * container (a .pptx and a Keynote file are both zip archives).
 */
import { sniff } from '../../core/ingest/common.js';

/** Largest file the importer reads into memory. */
export const MAX_BYTES = 160 * 1024 * 1024;
/** Most pages or slides compiled from one document. */
export const MAX_UNITS_OF_SOURCE = 3000;

/** @typedef {{ code: string, head: string, body: string }} ImportFault */

const fault = (code, head, body) => ({ code, head, body });
const ext = (name) => (/\.([a-z0-9]{1,6})$/i.exec(String(name ?? ''))?.[1] ?? '').toLowerCase();
const megabytes = (n) => `${Math.round(n / 1048576)} MB`;

const OTHER_OFFICE = Object.freeze({
  docx: 'a Word document', doc: 'a Word document', xlsx: 'a spreadsheet', xls: 'a spreadsheet', odp: 'an OpenDocument presentation',
  odt: 'an OpenDocument text', epub: 'an e-book', zip: 'a plain zip archive', pages: 'a Pages document', numbers: 'a Numbers sheet',
});

/**
 * Decide what a file is.
 * @param {string} name file name
 * @param {Uint8Array} bytes the whole file, or at least its first 8 bytes
 * @param {number} [size] the file's size in bytes when `bytes` is only its head
 * @returns {{ kind: 'pdf'|'pptx'|'course', fault: null } | { kind: null, fault: ImportFault }}
 */
export function identify(name, bytes, size = bytes?.length ?? 0) {
  if (!(bytes instanceof Uint8Array) || size === 0) return { kind: null, fault: fault('empty', 'The file is empty.', 'Nothing was read from it. Check that the download finished and add it again.') };
  if (size > MAX_BYTES) return { kind: null, fault: fault('oversized', `The file is ${megabytes(size)}, over the limit of ${megabytes(MAX_BYTES)}.`, 'The page reads a document into memory to compile it. Split the document, or export only the chapters you want to study.') };
  const magic = sniff(bytes);
  const e = ext(name);
  if (magic === 'pdf') return { kind: 'pdf', fault: null };
  if (magic === 'ole') {
    if (e === 'ppt' || e === 'pps') return { kind: null, fault: fault('legacy-ppt', 'This is a PowerPoint 97–2003 file (.ppt).', 'Only the newer .pptx format can be read. Open it in PowerPoint, Keynote or LibreOffice and save it as .pptx, or export it as PDF.') };
    if (e === 'pptx' || e === 'pptm' || e === 'ppsx') return { kind: null, fault: fault('encrypted', 'This presentation is password-protected.', 'An encrypted file cannot be read. Remove the password in PowerPoint (File, Info, Protect Presentation) and add it again.') };
    return { kind: null, fault: fault('unsupported', 'This is an old Office file, which cannot be read.', 'Add a PDF or a .pptx file instead.') };
  }
  if (magic === 'zip') {
    if (e === 'key') return { kind: null, fault: fault('keynote', 'This is a Keynote file (.key).', 'Keynote’s own format cannot be read. In Keynote choose File, Export To, PowerPoint or PDF, and add the exported file.') };
    if (Object.hasOwn(OTHER_OFFICE, e)) return { kind: null, fault: fault('unsupported', `This is ${OTHER_OFFICE[e]}, not a PDF or a presentation.`, 'Export it as PDF and add the PDF.') };
    return { kind: 'pptx', fault: null };
  }
  if (looksLikeJson(bytes)) return { kind: 'course', fault: null };
  if (e === 'ppt') return { kind: null, fault: fault('legacy-ppt', 'This is a PowerPoint 97–2003 file (.ppt).', 'Save it as .pptx or export it as PDF, and add that file.') };
  return { kind: null, fault: fault('unknown', 'This is neither a PDF nor a PowerPoint file.', 'The first bytes of the file are not those of a PDF, a .pptx presentation or a course file.') };
}

function looksLikeJson(bytes) {
  for (let i = 0; i < Math.min(bytes.length, 64); i += 1) {
    const b = bytes[i];
    if (b === 0x20 || b === 0x09 || b === 0x0a || b === 0x0d || b === 0xef || b === 0xbb || b === 0xbf) continue;
    return b === 0x7b;
  }
  return false;
}

/**
 * Turn an error thrown while reading a document into words for the reader.
 * @param {unknown} err
 * @param {'pdf'|'pptx'} kind
 * @returns {ImportFault}
 */
export function faultFromError(err, kind) {
  const name = err && typeof err === 'object' ? String(err.name ?? '') : '';
  const text = err instanceof Error ? err.message : String(err);
  if (name === 'PasswordException' || /password/i.test(text)) return fault('encrypted', 'This PDF is password-protected.', 'An encrypted file cannot be read. Open it in a PDF reader, save a copy without the password, and add the copy.');
  if (name === 'AbortError' || /aborted/i.test(text)) return fault('cancelled', 'Reading was cancelled.', 'Nothing was stored.');
  if (/encrypted entry/i.test(text)) return fault('encrypted', 'This presentation is password-protected.', 'Remove the password in PowerPoint and add the file again.');
  if (/not a PowerPoint file/i.test(text)) return fault('unsupported', 'This archive is not a PowerPoint presentation.', 'It is a zip file without a presentation inside. Add a .pptx file or a PDF.');
  if (/exceed|over the limit|beyond its declared size|total inflated size|zip64/i.test(text)) return fault('oversized', 'The file is too large to compile in the browser.', `${sentence(text)} Split the document or export only the part you want to study.`);
  if (name === 'InvalidPDFException' || name === 'FormatError' || /corrupt|truncated|CRC|bad central|bad local|not a zip|Invalid PDF/i.test(text)) {
    return fault('damaged', `The ${kind === 'pdf' ? 'PDF' : 'presentation'} is damaged and could not be read.`, `${sentence(text)} Try exporting it again from the program that made it.`);
  }
  return fault('failed', `The ${kind === 'pdf' ? 'PDF' : 'presentation'} could not be read.`, sentence(text));
}

const sentence = (text) => {
  const t = String(text).replace(/^(zip|pptx|pdf):\s*/i, '').trim();
  if (!t) return '';
  const cap = t[0].toUpperCase() + t.slice(1);
  return /[.!?]$/.test(cap) ? cap : `${cap}.`;
};

/**
 * A reason a read SourceDoc cannot be turned into lessons, or null when it can.
 * @param {{ blocks: unknown[], warnings?: string[], unit?: string, count?: number }} doc
 * @returns {ImportFault|null}
 */
export function faultFromSource(doc) {
  const warnings = Array.isArray(doc?.warnings) ? doc.warnings : [];
  const what = doc?.unit === 'slide' ? 'slides' : 'pages';
  if (Number(doc?.count) > MAX_UNITS_OF_SOURCE) return fault('oversized', `The document has ${doc.count} ${what}, over the limit of ${MAX_UNITS_OF_SOURCE}.`, 'Split it into volumes and add them one at a time.');
  if (warnings.includes('garbled-text')) return fault('no-text', 'The text of this PDF cannot be read.', 'Its fonts map letters to private codes, so the text layer is unusable. Run the file through OCR (for example in a PDF reader’s “Recognise text”) and add the result.');
  if (warnings.includes('no-text') || !Array.isArray(doc?.blocks) || doc.blocks.length === 0) {
    return doc?.kind === 'pptx'
      ? fault('no-text', 'These slides contain no text.', 'A deck made only of pictures has nothing to compile. Add the speaker’s notes or a text version of the talk.')
      : fault('no-text', 'This PDF has no text layer.', 'Its pages are images (a scan). Nothing can be compiled from pictures of text: run OCR on it and add the result.');
  }
  return null;
}

/**
 * Words for the warnings an ingest adapter left on a readable document.
 * @param {{ warnings?: string[], unit?: string }} doc
 * @returns {string[]}
 */
export function warningNotes(doc) {
  const what = doc?.unit === 'slide' ? 'slide' : 'page';
  const out = [];
  for (const w of Array.isArray(doc?.warnings) ? doc.warnings : []) {
    const [code, arg] = String(w).split(':');
    if (code === 'hidden-slides') out.push(`${arg} hidden ${arg === '1' ? 'slide is' : 'slides are'} kept in the document but left out of the lessons.`);
    else if (code === 'pages-without-text') out.push(`${arg} ${what}${arg === '1' ? ' has' : 's have'} no text (pictures only).`);
    else if (code === 'contents-page') out.push(`The printed table of contents (${what} ${String(arg).replace(/\+/g, ', ')}) was read as navigation, not as content.`);
    else if (code === 'outline-per-page') out.push('The bookmarks name every page, so they were treated as slide titles, not as chapters.');
    else if (code === 'unmapped-glyphs') {
      const n = Number(arg);
      const many = Number.isFinite(n) && n > 0 ? `${n.toLocaleString('en-US')} ${n === 1 ? 'symbol' : 'symbols'}` : 'Some symbols';
      out.push(`${many} of this PDF could not be read (its fonts do not say which character ${n === 1 ? 'it is' : 'they are'}). ${n === 1 ? 'It is' : 'They are'} shown as �, and a sentence that holds one is never quoted as the document’s words.`);
    }
  }
  return out;
}

/**
 * A course id for a document: stable for the same file.
 * @param {string} hash content hash of the source
 * @returns {string}
 */
export function courseIdFor(hash) {
  const clean = String(hash ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 16);
  return `d-${clean || 'unhashed'}`;
}

/**
 * A title for a document that names none: its file name without the extension.
 * @param {{ meta?: { title?: string }, name?: string }} doc
 * @returns {string}
 */
export function titleFor(doc) {
  const own = String(doc?.meta?.title ?? '').replace(/\s+/g, ' ').trim();
  if (own && !/^(untitled|microsoft (word|powerpoint)|powerpoint presentation|slide 1|document\d*)/i.test(own)) return own.slice(0, 160);
  const base = String(doc?.name ?? '').replace(/\.[a-z0-9]{1,6}$/i, '').replace(/[_]+/g, ' ').trim();
  return base || 'Untitled document';
}
