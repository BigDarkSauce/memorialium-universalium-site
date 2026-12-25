/**
 * Adding a document: drop or pick a file, read it (PDF through the vendored pdf.js, decks through
 * the PPTX reader), segment it, and show the inferred outline for the reader to confirm. Every
 * title says where it came from and how sure the segmenter is; units can be renamed, merged and
 * split before the volume is shelved. A course file (.json) is imported directly.
 */
import { ingestPdf, PDF_OPEN_OPTIONS } from '../core/ingest/pdf.js';
import { ingestPptx } from '../core/ingest/pptx.js';
import { hashBytes } from '../core/ingest/common.js';
import { segment } from '../core/segment/segment.js';
import { validateLesson } from '../core/ir/validate.js';
import { h, button, fill, notice, icon, messageOf } from './dom.js';
import { identify, faultFromError, faultFromSource, warningNotes, courseIdFor, titleFor } from './model/files.js';
import { roman } from './model/chart.js';
import { uiStrings } from './model/strings.js';
import {
  originOf, originText, renameUnit, renameChapter, mergeWithNext, canMerge, splitPoints, splitUnit, mergeChapters, splitChapter, outlineFacts,
} from './model/outline-edit.js';

const ACCEPT = '.pdf,.pptx,.pptm,.ppsx,.json,application/pdf,application/json,application/vnd.openxmlformats-officedocument.presentationml.presentation';
const WORKER_URL = new URL('../../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
const INGEST_WORKER_URL = new URL('./ingest-worker.js', import.meta.url);
const breathe = () => new Promise((resolve) => { setTimeout(resolve, 0); });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

async function readPdf(app, bytes, name, onProgress, signal) {
  const { mod, error, what } = await app.optional('pdfjs');
  if (!mod) throw new Error(`${what} could not be loaded: ${error}`);
  const hash = hashBytes(bytes);
  mod.GlobalWorkerOptions.workerSrc = WORKER_URL;
  const task = mod.getDocument({ ...PDF_OPEN_OPTIONS, data: bytes, isEvalSupported: false, verbosity: 0 });
  signal.addEventListener('abort', () => { task.destroy().catch(() => undefined); }, { once: true });
  try {
    const pdf = await task.promise;
    return await ingestPdf(pdf, { name, hash, onProgress, signal });
  } finally {
    await task.destroy().catch(() => undefined);
  }
}

/**
 * Read a file into a SourceDoc and an outline.
 * @returns {Promise<{ kind: 'document', source: object, outline: object } | { kind: 'course', text: string } | { kind: 'fault', fault: import('./model/files.js').ImportFault }>}
 */
async function readFile(app, file, onStage, signal) {
  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const seen = identify(file.name, head, file.size);
  if (seen.fault) return { kind: 'fault', fault: seen.fault };
  onStage('Reading the file', 0.05);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (seen.kind === 'course') return { kind: 'course', text: new TextDecoder('utf-8', { fatal: false }).decode(bytes) };
  let source;
  let outline = null;
  try {
    if (seen.kind === 'pdf') source = await readPdf(app, bytes, file.name, (f) => onStage(`Reading the pages (${Math.round(f * 100)}%)`, 0.1 + f * 0.7), signal);
    else { onStage('Reading the slides', 0.4); await breathe(); ({ source, outline } = await readDeck(bytes, file.name, signal)); }
  } catch (err) {
    return { kind: 'fault', fault: faultFromError(err, seen.kind) };
  }
  const unreadable = faultFromSource(source);
  if (unreadable) return { kind: 'fault', fault: unreadable };
  onStage('Finding where the subject turns', 0.86);
  await breathe();
  if (signal.aborted) return { kind: 'fault', fault: faultFromError(new DOMException('aborted', 'AbortError'), seen.kind) };
  try {
    return { kind: 'document', source, outline: outline ?? await findOutline(source, signal) };
  } catch (err) {
    return { kind: 'fault', fault: faultFromError(err, seen.kind) };
  }
}

/**
 * Run one job in the ingest worker (js/app/ingest-worker.js), so reading a deck and segmenting do
 * not hold the page still. Rejects with `unavailable: true` when no worker can be had; the caller
 * then does the same work on the page.
 * @param {{ op: 'pptx'|'segment' }} job
 * @param {AbortSignal} signal stopping terminates the worker at once
 * @returns {Promise<object>} the worker's answer
 */
function offThread(job, signal) {
  return new Promise((resolve, reject) => {
    let worker;
    try { worker = new Worker(INGEST_WORKER_URL, { type: 'module' }); } catch (err) { reject(Object.assign(new Error(messageOf(err)), { unavailable: true })); return; }
    const onAbort = () => settle(reject, new DOMException('aborted', 'AbortError'));
    const settle = (fn, value) => { worker.terminate(); signal.removeEventListener('abort', onAbort); fn(value); };
    signal.addEventListener('abort', onAbort, { once: true });
    worker.addEventListener('message', (event) => {
      if (event.data?.ok) settle(resolve, event.data);
      else settle(reject, Object.assign(new Error(event.data?.error?.message ?? 'The reader failed'), { name: event.data?.error?.name ?? 'Error' }));
    });
    // the worker's own script failing to load or to start is the one case where the page does the work itself
    worker.addEventListener('error', (event) => { event.preventDefault?.(); settle(reject, Object.assign(new Error(event.message || 'The reader could not be started'), { unavailable: true })); });
    worker.postMessage({ id: 1, ...job });
  });
}

async function readDeck(bytes, name, signal) {
  try {
    const got = await offThread({ op: 'pptx', bytes, name }, signal);
    return { source: got.source, outline: got.outline };
  } catch (err) {
    if (!err?.unavailable) throw err;
    return { source: await ingestPptx(bytes, { name }), outline: null };
  }
}

async function findOutline(source, signal) {
  try {
    return (await offThread({ op: 'segment', source }, signal)).outline;
  } catch (err) {
    if (!err?.unavailable) throw err;
    return segment(source);
  }
}

function dropZone(onFile) {
  const input = h('input', { type: 'file', accept: ACCEPT, class: 'mu-visually-hidden', 'aria-label': 'Choose a PDF, a PPTX or a course file', dataset: { act: 'file' }, on: { change: () => { if (input.files?.[0]) onFile(input.files[0]); input.value = ''; } } });
  const zone = h('div.mu-drop', { dataset: { act: 'drop' } },
    icon('import'),
    h('p', null, 'Drop a PDF or a PPTX here'),
    h('p.mu-caption', null, 'It is read on this computer. A course file (.json) exported earlier can be dropped too.'),
    button('Choose a file', { onClick: () => input.click(), attrs: { dataset: { act: 'choose' } } }), input);
  const over = (on) => (event) => { event.preventDefault(); if (on) zone.dataset.over = ''; else delete zone.dataset.over; };
  zone.addEventListener('dragenter', over(true));
  zone.addEventListener('dragover', over(true));
  zone.addEventListener('dragleave', over(false));
  zone.addEventListener('drop', (event) => { over(false)(event); const file = event.dataTransfer?.files?.[0]; if (file) onFile(file); });
  return zone;
}

function confidenceMark(value) {
  const v = Math.max(0, Math.min(1, Number(value) || 0));
  return h('span.mu-conf', { title: `Confidence of this boundary: ${v.toFixed(2)}`, 'aria-label': `confidence ${v.toFixed(2)}` },
    h('span.mu-meter.mu-conf__bar', { style: { '--mu-progress': v }, 'aria-hidden': 'true' }), h('span.mu-value', null, v.toFixed(2)));
}

function originChip(item) {
  const lane = originOf(item);
  return h('span.mu-chip', { dataset: { tone: lane === 'document' ? 'b' : lane === 'reader' ? 'accent' : 'c', origin: lane }, title: originText(item) },
    lane === 'document' ? 'from the document' : lane === 'reader' ? 'set by you' : 'inferred');
}

function titleInput(value, label, onCommit) {
  const input = h('input.mu-input.mu-outline__title', { value, 'aria-label': label, maxlength: 160 });
  const commit = () => { const next = input.value.replace(/\s+/g, ' ').trim(); if (next && next !== value) onCommit(next); else input.value = value; };
  input.addEventListener('change', commit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
  return input;
}

function splitList(state, unit, rerender) {
  const points = splitPoints(state.outline, state.source, unit.id);
  if (points.length === 0) return h('p.mu-caption', null, 'This unit is a single block of text, so there is nowhere to cut it.');
  return h('div.mu-split-list', null,
    h('p.mu-caption', null, 'Choose the block that should open the second part:'),
    h('ol', { class: 'mu-split-list__items' }, points.map((p) => h('li', null,
      h('button', { type: 'button', class: 'mu-split-list__item', dataset: { act: 'split-at', block: p.block }, on: { click: () => { state.outline = splitUnit(state.outline, state.source, unit.id, p.block); state.splitting = null; rerender(); } } },
        h('span.mu-label', null, `${state.source.unit === 'slide' ? 'sl.' : 'p.'} ${p.loc} · ${p.kind}`), h('span', null, p.text.replace(/\s+/g, ' ').slice(0, 150)))))));
}

function unitRow(state, chapter, unit, index, rerender) {
  const word = state.source.unit === 'slide' ? 'sl.' : 'p.';
  const locs = unit.locs[0] === unit.locs[1] ? `${word} ${unit.locs[0]}` : `${word} ${unit.locs[0]}–${unit.locs[1]}`;
  const edit = (next) => { state.outline = next; state.splitting = null; rerender(); };
  return h('li.mu-outline__unit', { dataset: { unit: unit.id } },
    h('span.mu-outline__n', { 'aria-hidden': 'true' }, `${index + 1}`),
    h('div.mu-outline__main', null,
      titleInput(unit.title, `Title of unit ${unit.id}`, (t) => edit(renameUnit(state.outline, unit.id, t))),
      h('div.mu-cluster.mu-outline__facts', null, originChip(unit), confidenceMark(unit.confidence),
        h('span.mu-label', null, `${locs} · ${plural(unit.words, 'word')}`),
        unit.keyphrases?.length ? h('span.mu-caption', null, unit.keyphrases.slice(0, 3).join(', ')) : null),
      state.splitting === unit.id ? splitList(state, unit, rerender) : null),
    h('div.mu-outline__acts', null,
      canMerge(state.outline, unit.id) ? button('Merge with next', { kind: 'quiet', onClick: () => edit(mergeWithNext(state.outline, unit.id)), attrs: { dataset: { act: 'merge' } } }) : null,
      button(state.splitting === unit.id ? 'Cancel split' : 'Split…', { kind: 'quiet', onClick: () => { state.splitting = state.splitting === unit.id ? null : unit.id; rerender(); }, attrs: { dataset: { act: 'split' } } }),
      index > 0 ? button('Start a chapter here', { kind: 'quiet', onClick: () => edit(splitChapter(state.outline, unit.id)), attrs: { dataset: { act: 'chapter-here' } } }) : null));
}

function chapterBlock(state, chapter, c, rerender) {
  const last = c === state.outline.chapters.length - 1;
  return h('section.mu-outline__chapter', { dataset: { chapter: chapter.id } },
    h('header.mu-outline__head', null,
      h('span.mu-outline__numeral', { 'aria-hidden': 'true' }, roman(c + 1)),
      h('div.mu-outline__main', null,
        titleInput(chapter.title, `Title of chapter ${c + 1}`, (t) => { state.outline = renameChapter(state.outline, chapter.id, t); rerender(); }),
        h('div.mu-cluster.mu-outline__facts', null, originChip(chapter), confidenceMark(chapter.confidence), h('span.mu-label', null, plural(chapter.units.length, 'unit')))),
      last ? null : button('Merge with next chapter', { kind: 'quiet', onClick: () => { state.outline = mergeChapters(state.outline, chapter.id); rerender(); }, attrs: { dataset: { act: 'merge-chapter' } } })),
    h('ol.mu-outline__units', null, chapter.units.map((unit, u) => unitRow(state, chapter, unit, u, rerender))));
}

function confirmView(state, { onShelve, onDiscard, onChange }) {
  const body = h('div.mu-outline');
  const facts = h('p.mu-lede');
  const titleField = h('input.mu-input', { id: 'mu-import-title', value: state.title, maxlength: 160 });
  titleField.addEventListener('input', () => { state.title = titleField.value; });
  titleField.addEventListener('change', () => onChange?.());
  let drawn = false;
  const rerender = () => {
    if (drawn) onChange?.();   // every redraw after the first follows an edit
    drawn = true;
    const f = outlineFacts(state.outline, state.source);
    fill(facts, `${plural(f.sourceCount, f.sourceUnit)} became ${plural(f.chapters, 'chapter')} and ${plural(f.units, 'unit')}`,
      f.inferred ? `; ${plural(f.inferred, 'title')} inferred from the wording` : '', f.edited ? `; ${f.edited} changed by you` : '', '.');
    fill(body, state.outline.chapters.map((ch, c) => chapterBlock(state, ch, c, rerender)));
  };
  rerender();
  const notes = warningNotes(state.source);
  return h('div.mu-stack.mu-import__confirm', { dataset: { stage: 'confirm' } },
    h('div.mu-field', null, h('label', { for: 'mu-import-title' }, 'Title of the volume'), titleField),
    facts,
    h('p.mu-caption', null, 'A unit is a stretch of argument, never a page or a slide. Check the cuts: a boundary or a title you set counts as certain.'),
    notes.length ? notice('note', 'Read with these notes', notes.map((n) => h('p', null, n))) : null,
    body,
    h('div.mu-cluster.mu-import__foot', null,
      button('Shelve this volume', { kind: 'ink', onClick: () => onShelve(), attrs: { dataset: { act: 'shelve' } } }),
      button('Discard', { kind: 'quiet', onClick: onDiscard, attrs: { dataset: { act: 'discard' } } })));
}

async function shelve(app, state) {
  const id = courseIdFor(state.source.hash);
  const course = {
    id, title: state.title.replace(/\s+/g, ' ').trim().slice(0, 160) || titleFor(state.source), kind: state.source.kind, lang: state.source.lang,
    count: state.source.count, unit: state.source.unit, origin: 'import', added: Date.now(), file: state.source.name,
  };
  const result = await app.importCourse({ format: 'mu-course/1', course, source: state.source, outline: state.outline, lessons: {}, ext: {} }, { onConflict: 'copy' });
  // a second copy of a document already on the shelf is named as one, so the two can be told apart
  if (result.copiedFrom) await app.patchCourse(result.id, { title: copyTitle(course.title, result.id, result.copiedFrom) });
  return result;
}

/**
 * The title of a volume stored as a copy of one that was already there: "Title (copy 2)".
 * @param {string} title
 * @param {string} id the id the copy was stored under ("<original>-2")
 * @param {string} original the id that was already taken
 * @returns {string}
 */
export function copyTitle(title, id, original) {
  const n = id.startsWith(`${original}-`) && /^\d+$/.test(id.slice(original.length + 1)) ? Number(id.slice(original.length + 1)) : 2;
  return `${String(title).replace(/\s+\(copy \d+\)$/, '')} (copy ${n})`;
}

async function importCourseFile(app, text) {
  const result = await app.importCourse(text, { onConflict: 'copy' });
  const bundle = await app.exportCourse(result.id, { ledger: false });
  const ctx = { source: bundle.source, outline: bundle.outline ?? undefined, ext: Object.keys(bundle.ext) };
  const bad = Object.entries(bundle.lessons).filter(([key, lesson]) => !validateLesson(lesson, { ...ctx, capstone: key === 'capstone' }).ok);
  // a course that came in as a file is the reader's own volume, not one of the examples; a copy says it is a copy
  const patch = { added: Date.now(), origin: 'file', example: false };
  if (result.copiedFrom) patch.title = copyTitle(bundle.course?.title ?? result.id, result.id, result.copiedFrom);
  await app.patchCourse(result.id, patch);
  return { ...result, lessonsWithFaults: bad.length };
}

/**
 * Mount the importer.
 * @param {object} app the app context
 * @param {HTMLElement} host
 * @param {{ onDone: (r: { id: string, note: string }) => void, onCancel: () => void, file?: File }} o
 * @returns {{ destroy: () => void, take: (file: File) => void }}
 */
export function mountImporter(app, host, { onDone, onCancel, file, draft }) {
  let abort = null;
  // The outline being confirmed has no address of its own, so it is kept as a draft beside the
  // library: a reload (or leaving and coming back) restores the read document and every edit. If the
  // draft cannot be kept (no room, or a window without storage), the browser asks before leaving.
  let unkept = false;
  const keepDraft = (state) => app.setFlag(DRAFT_FLAG, { format: DRAFT_FORMAT, source: state.source, outline: state.outline, title: state.title })
    .then(() => { unkept = !app.persistent; }, () => { unkept = true; });
  const dropDraft = () => { unkept = false; return app.setFlag(DRAFT_FLAG, null).catch(() => undefined); };
  const warn = (event) => { if (!unkept) return; event.preventDefault(); event.returnValue = ''; };
  globalThis.addEventListener?.('beforeunload', warn);
  const stage = h('div.mu-import__stage');
  const t = uiStrings();   // no document yet: the heading follows the browser's language
  const panel = h('section.mu-stack.mu-import', { 'aria-label': t('import.title') },
    h('div.mu-split', null, h('h2', null, t('import.title')), button(t('import.close'), { kind: 'quiet', icon: 'close', onClick: () => { abort?.abort(); dropDraft(); onCancel(); }, attrs: { dataset: { act: 'import-close' } } })),
    stage);
  host.append(panel);

  const showDrop = (fault) => {
    app.state = { ...app.state, importer: fault ? 'fault' : 'drop', importFault: fault?.code ?? null };
    fill(stage, fault ? notice('fault', fault.head, fault.body) : null, dropZone(take));
  };
  const showProgress = (text, share) => {
    app.state = { ...app.state, importer: 'reading' };
    fill(stage, h('div.mu-stack', { role: 'status', 'aria-live': 'polite' }, h('p.mu-say', null, text),
      h('div.mu-meter', { style: { '--mu-progress': share }, role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(share * 100) }),
      button('Stop', { kind: 'quiet', onClick: () => abort?.abort() })));
  };
  const showConfirm = (source, outline, restored = null) => {
    const state = { source, outline, title: restored?.title ?? titleFor(source), splitting: null };
    const report = () => { app.state = { ...app.state, importer: 'confirm', importRestored: Boolean(restored), importUnits: state.outline.chapters.reduce((n, c) => n + c.units.length, 0), importCount: source.count }; };
    report();
    if (!restored) keepDraft(state);
    fill(stage, restored ? notice('note', 'This outline was still open when the page was closed or reloaded, so it has been brought back with your changes.', 'Shelve it to keep it, or discard it.') : null, confirmView(state, {
      onChange: () => { report(); keepDraft(state); },
      onDiscard: () => { dropDraft(); showDrop(null); },
      onShelve: async () => {
        try {
          const r = await shelve(app, state);
          await dropDraft();
          onDone({ id: r.id, note: r.copiedFrom ? 'This document was already on the shelf, so a second copy was shelved; its title says it is a copy.' : 'Shelved. Open a unit to have its lesson drafted.' });
        } catch (err) {
          stage.prepend(notice('fault', 'The volume could not be stored.', messageOf(err)));
        }
      },
    }));
  };

  async function take(picked) {
    abort?.abort();
    abort = new AbortController();
    const { signal } = abort;
    dropDraft();   // another file replaces whatever outline was being confirmed
    showProgress('Opening the file', 0.02);
    try {
      const result = await readFile(app, picked, (text, share) => { if (!signal.aborted) showProgress(text, share); }, signal);
      if (signal.aborted && result.kind !== 'fault') return showDrop(null);
      if (result.kind === 'fault') return showDrop(result.fault.code === 'cancelled' ? null : result.fault);
      if (result.kind === 'course') {
        const r = await importCourseFile(app, result.text);
        return onDone({ id: r.id, note: r.lessonsWithFaults ? `Imported. ${plural(r.lessonsWithFaults, 'lesson')} did not pass the checks and will not be shown.` : r.copiedFrom ? 'Imported as a copy: a course with that id was already stored.' : 'Course imported.' });
      }
      return showConfirm(result.source, result.outline);
    } catch (err) {
      return showDrop({ code: 'failed', head: 'The file could not be imported.', body: messageOf(err) });
    }
  }

  if (isDraft(draft) && !file) showConfirm(draft.source, draft.outline, { title: typeof draft.title === 'string' ? draft.title : null });
  else showDrop(null);
  if (file) take(file);
  return { destroy() { abort?.abort(); globalThis.removeEventListener?.('beforeunload', warn); panel.remove(); }, take };
}

/** The flag under which the outline being confirmed is kept until it is shelved or discarded. */
export const DRAFT_FLAG = 'import-draft';
const DRAFT_FORMAT = 'mu-import-draft/1';

/** @param {unknown} v @returns {boolean} whether a stored value is an import draft that can be shown again */
export function isDraft(v) {
  return v !== null && typeof v === 'object' && v.format === DRAFT_FORMAT && Array.isArray(v.source?.blocks) && Array.isArray(v.outline?.chapters)
    && v.outline.chapters.every((ch) => Array.isArray(ch?.units));
}
