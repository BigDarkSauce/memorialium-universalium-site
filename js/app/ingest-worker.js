/**
 * The importer's heavy reading, off the main thread: unzipping and reading a deck, and finding
 * where the subject turns (segment). Both are pure functions of their input (js/core), so the page
 * only posts bytes or a SourceDoc and gets plain data back; a legal deck at the text cap would
 * otherwise hold the page still for seconds. js/app/importer.js falls back to doing the same work
 * on the page when a worker cannot be started.
 *
 * in:  { id, op: 'pptx', bytes: Uint8Array, name }  ->  { id, ok: true, source, outline|null }
 *      { id, op: 'segment', source }                ->  { id, ok: true, outline }
 * out on failure: { id, ok: false, error: { name, message } }  (the reader's words are made from these on the page)
 */
import { ingestPptx } from '../core/ingest/pptx.js';
import { segment } from '../core/segment/segment.js';

/** Whether a read document has text to segment (the page says why not, from the same warnings). */
const readable = (source) => Array.isArray(source?.blocks) && source.blocks.length > 0 && !(source.warnings ?? []).some((w) => w === 'no-text' || w === 'garbled-text');

globalThis.addEventListener('message', async (event) => {
  const { id, op } = event.data ?? {};
  try {
    if (op === 'pptx') {
      const source = await ingestPptx(event.data.bytes, { name: event.data.name });
      globalThis.postMessage({ id, ok: true, source, outline: readable(source) ? segment(source) : null });
    } else if (op === 'segment') {
      globalThis.postMessage({ id, ok: true, outline: segment(event.data.source) });
    } else {
      throw new Error(`ingest worker: unknown op "${String(op)}"`);
    }
  } catch (err) {
    globalThis.postMessage({ id, ok: false, error: { name: String(err?.name ?? 'Error'), message: String(err?.message ?? err) } });
  }
});
