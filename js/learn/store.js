/**
 * The learner's ledger on this device (plan 3.11): mu-ledger/1 events, append-only, checked by the learning
 * core on the way in and on the way out. The clock and the storage are passed in. The ledger holds what the
 * learner did and nothing that names them. Every page that writes to it (the atlas, the lesson room, the
 * session screen) uses this one shape, and they share one record through the storage:
 *
 *   const store = await createStore({ now, storage: await openStorage(window) });
 *   store.events()            the ledger, in memory (a frozen array; read it again after a change)
 *   store.nextSeq()           the seq the next event will take
 *   store.session()           the id of this page's sitting
 *   await store.append(e)     one event or a list; seq, at and session are filled in where absent
 *   store.export()            the whole record as JSON text
 *   await store.import(json)  replace the record by a file the learner gives
 *   await store.clear()
 *   store.subscribe(fn)       fn(events) after every change made here; returns the way to leave
 * Also: store.refresh() reads what another page wrote, store.damaged() says the stored record could not be read.
 */
import { FORMAT, appendEvent, ledgerOf } from '../core/learn/index.js';
import { REAL_LEDGER_KEY } from './clock.js';

export const FILE_FORMAT = FORMAT;
export const MAX_EVENTS = 50000;
export const MAX_FILE_CHARS = 20_000_000;
export const DEFAULT_KEY = REAL_LEDGER_KEY;
/** The real ledger refuses an event stamped further ahead of the real clock than this. */
export const AHEAD_MS = 5 * 60000;
const RETRIES = 8;

/** A whole list through the core's own gate, in one pass: the result is a ledger or an error says why not. */
function checked(list) {
  if (!Array.isArray(list)) throw new RangeError('events must be a list');
  if (list.length > MAX_EVENTS) throw new RangeError(`a ledger holds at most ${MAX_EVENTS} events; this one has ${list.length}`);
  return ledgerOf(list);
}

function parsed(text) {
  if (typeof text !== 'string' || text.length > MAX_FILE_CHARS) throw new RangeError('the ledger cannot be read: it is not a text of a size a ledger has');
  let file;
  try { file = JSON.parse(text); } catch { throw new RangeError('the ledger cannot be read: it is not JSON'); }
  if (file === null || typeof file !== 'object' || file.format !== FILE_FORMAT) throw new RangeError(`the ledger cannot be read: its format is not "${FILE_FORMAT}"`);
  return file;
}

/** Storage for tests and for a page where nothing else works: it lasts as long as the page. */
export function memoryStorage() {
  const map = new Map();
  return { kind: 'memory', get: async (key) => map.get(key) ?? null, set: async (key, value) => { map.set(key, value); }, remove: async (key) => { map.delete(key); } };
}

let made = 0;
/** A name for a page's sitting: the time it began and a few random letters where the browser gives them. */
function sessionId(now) {
  made += 1;
  let tail = made.toString(36);
  try { tail = [...globalThis.crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(36)).join(''); } catch { /* the counter serves */ }
  return `s-${Math.max(0, Math.floor(now())).toString(36)}-${tail}`;
}

/**
 * @param {{ now: () => number, storage: { get: (key: string) => Promise<string|null>, set: (key: string, value: string) => Promise<void> }, key?: string, session?: string, horizon?: () => number, locks?: { request: Function } }} opts
 *   `horizon`: the latest time an event may carry (default: the real clock and five minutes); `locks`: the
 *   browser's `navigator.locks`, which keeps two pages from writing the ledger at once
 */
export async function createStore({ now, storage, key = DEFAULT_KEY, session, horizon = () => Date.now() + AHEAD_MS, locks = null }) {
  if (typeof now !== 'function' || typeof storage?.get !== 'function' || typeof storage?.set !== 'function') throw new TypeError('a clock and a storage are needed');
  const sitting = typeof session === 'string' && session !== '' ? session : sessionId(now);
  let events = Object.freeze([]);
  let damaged = false;
  let lastText = null;
  const listeners = new Set();
  const tell = () => { for (const fn of [...listeners]) fn(events); };

  /** What the storage holds now, as a ledger; a record that cannot be read marks the store damaged. */
  async function read() {
    const text = await storage.get(key);
    if (text === null || text === undefined) { damaged = false; lastText = null; return Object.freeze([]); }
    // The same text as last read or written: the same ledger, not checked again (a long ledger stays quick).
    if (text === lastText && !damaged) return events;
    try { const got = checked(parsed(text).events); damaged = false; lastText = text; return got; } catch { damaged = true; return events; }
  }
  async function save(next) {
    const text = JSON.stringify({ format: FILE_FORMAT, events: next });
    try { await storage.set(key, text); } catch (error) {
      throw new Error(`the ledger could not be saved: ${String(error?.message ?? error).slice(0, 120)}`);
    }
    events = next;
    lastText = text;
    damaged = false;
    tell();
  }
  // Writes are taken one at a time in this page (a chain of promises) and across pages (the browser's lock
  // where it has one; else the stored seq is read again just before saving, and the write is tried again).
  let queue = Promise.resolve();
  const exclusive = (work) => {
    const run = () => (locks?.request ? locks.request(`mu-ledger:${key}`, work) : work());
    const next = queue.then(run, run);
    queue = next.catch(() => {});
    return next;
  };
  events = await read();

  /** The events appended after `fresh`, checked against the last stored one only. */
  function extended(fresh, event) {
    let next = fresh;
    for (const e of Array.isArray(event) ? event : [event]) {
      const last = next[next.length - 1];
      if (e?.seq !== undefined && e.seq !== (last?.seq ?? 0) + 1) throw new RangeError(`seq must be the next one, ${(last?.seq ?? 0) + 1}; the event says ${e.seq}`);
      const at = e?.at ?? now();
      if (!(at <= horizon())) throw new RangeError(`the event's time ${at} is ahead of the clock: it is refused, not moved`);
      next = appendEvent(next, { ...e, seq: e?.seq ?? (last?.seq ?? 0) + 1, at, session: e?.session ?? sitting });
    }
    if (next.length > MAX_EVENTS) throw new RangeError(`a ledger holds at most ${MAX_EVENTS} events`);
    return next;
  }

  return Object.freeze({
    events: () => events,
    nextSeq: () => (events[events.length - 1]?.seq ?? 0) + 1,
    session: () => sitting,
    damaged: () => damaged,
    /** Read what another page wrote since this one last looked. */
    async refresh() { const before = events; events = await read(); if (events !== before) tell(); return events; },
    /**
     * Add one event, or a list kept whole or not at all, after whatever another page has written meanwhile.
     * seq, at and session are filled in where absent; a seq that is given must be the next one.
     */
    append(event) {
      return exclusive(async () => {
        for (let tries = 0; tries < RETRIES; tries += 1) {
          const fresh = await read();
          if (damaged) throw new Error('the stored ledger is damaged: take it out as a file or clear it before writing');
          const next = extended(fresh, event);
          // Another page may have written while this one worked: then begin again from what it wrote.
          if (!locks?.request && (await storage.get(key)) !== lastText) continue;
          await save(next);
          return events;
        }
        throw new Error('the ledger kept changing under this page: the event was not written');
      });
    },
    export: () => JSON.stringify({ format: FILE_FORMAT, events }, null, 1),
    /** Replace the ledger by a file the learner gives. A file that is not a ledger changes nothing. */
    import(json) { return exclusive(async () => { await save(checked(parsed(json).events)); return events; }); },
    clear() { return exclusive(() => save(Object.freeze([]))); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  });
}

/** localStorage as a storage; null where the browser refuses it. */
export function localStorageOf(win) {
  try {
    const ls = win.localStorage;
    ls.setItem('mu.probe', '1');
    ls.removeItem('mu.probe');
    return { kind: 'local', get: async (key) => ls.getItem(key), set: async (key, value) => { ls.setItem(key, value); }, remove: async (key) => { ls.removeItem(key); } };
  } catch { return null; }
}

/** IndexedDB as a storage: one database, one object store of texts by key; null where it cannot be opened. */
export function indexedStorageOf(win, name = 'mu-learn') {
  if (!win.indexedDB) return Promise.resolve(null);
  return new Promise((resolve) => {
    let request;
    try { request = win.indexedDB.open(name, 1); } catch { resolve(null); return; }
    request.onupgradeneeded = () => { request.result.createObjectStore('texts'); };
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
    request.onsuccess = () => {
      const db = request.result;
      const run = (mode, work) => new Promise((done, fail) => {
        const tx = db.transaction('texts', mode);
        const req = work(tx.objectStore('texts'));
        tx.oncomplete = () => done(req.result ?? null);
        tx.onerror = () => fail(tx.error ?? new Error('the database refused'));
        tx.onabort = () => fail(tx.error ?? new Error('the database gave up'));
      });
      resolve({ kind: 'indexed', get: (key) => run('readonly', (s) => s.get(key)), set: (key, value) => run('readwrite', (s) => s.put(value, key)).then(() => {}), remove: (key) => run('readwrite', (s) => s.delete(key)).then(() => {}) });
    };
  });
}

/** The best storage this browser gives: IndexedDB, else localStorage, else the page's memory. */
export async function openStorage(win) {
  return (await indexedStorageOf(win)) ?? localStorageOf(win) ?? memoryStorage();
}
