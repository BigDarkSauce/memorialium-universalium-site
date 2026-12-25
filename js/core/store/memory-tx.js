/**
 * Object stores and transactions of the in-memory IndexedDB (memory.js). A transaction works on a
 * copy-on-write view of the stores it covers and hands the view back on commit, so an abort leaves
 * no trace.
 */
import { estimateBytes } from './lru.js';
import { compareKeys, domError, isValidKey, matcher } from './memory-keys.js';

export class MemoryStore {
  constructor(tx, name) {
    this.name = name;
    this.transaction = tx;
  }

  #sortedKeys(query) {
    const test = matcher(query);
    return () => [...this.transaction._read(this.name).keys()].filter(test).sort(compareKeys);
  }

  get(key) {
    if (!isValidKey(key)) throw domError('DataError', 'The key is not a valid key');
    return this.transaction._request(() => structuredClone(this.transaction._read(this.name).get(key)));
  }

  getAll(query) {
    const keys = this.#sortedKeys(query);
    return this.transaction._request(() => {
      const map = this.transaction._read(this.name);
      return keys().map((key) => structuredClone(map.get(key)));
    });
  }

  getAllKeys(query) {
    return this.transaction._request(this.#sortedKeys(query));
  }

  count(query) {
    const keys = this.#sortedKeys(query);
    return this.transaction._request(() => keys().length);
  }

  put(value, key) {
    this.transaction._assertWritable();
    if (!isValidKey(key)) throw domError('DataError', 'The key is not a valid key');
    const stored = structuredClone(value);
    return this.transaction._request(() => {
      const fault = this.transaction._factory.faults.write?.(this.name, key, stored);
      if (fault) throw fault;
      this.transaction._write(this.name).set(key, stored);
      return key;
    });
  }

  delete(query) {
    this.transaction._assertWritable();
    const keys = this.#sortedKeys(query);
    return this.transaction._request(() => {
      const doomed = keys();
      const map = this.transaction._write(this.name);
      doomed.forEach((key) => map.delete(key));
      return undefined;
    });
  }

  clear() {
    this.transaction._assertWritable();
    return this.transaction._request(() => {
      this.transaction._write(this.name).clear();
      return undefined;
    });
  }
}

export class MemoryTransaction {
  constructor({ factory, record, connection, names, mode, view, onDone }) {
    Object.assign(this, { db: connection, mode, error: null, onabort: null, oncomplete: null, onerror: null });
    this._factory = factory;
    this._record = record;
    this._names = names;
    this._view = view;
    this._dirty = new Set();
    this._jobs = [];
    this._running = 0;
    this._state = 'waiting';
    this._onDone = onDone;
  }

  objectStore(name) {
    if (this._state === 'done') throw domError('InvalidStateError', 'The transaction has finished');
    if (!this._view.has(name)) throw domError('NotFoundError', `No object store "${name}" in this transaction`);
    return new MemoryStore(this, name);
  }

  abort() {
    if (this._state === 'done') throw domError('InvalidStateError', 'The transaction has finished');
    this._abort(domError('AbortError', 'The transaction was aborted'));
  }

  _assertWritable() {
    if (this._state === 'done') throw domError('TransactionInactiveError', 'The transaction has finished');
    if (this.mode === 'readonly') throw domError('ReadOnlyError', 'The transaction is read-only');
  }

  _read(name) {
    const map = this._view.get(name);
    if (!map) throw domError('NotFoundError', `No object store "${name}"`);
    return map;
  }

  _write(name) {
    if (!this._dirty.has(name)) {
      this._view.set(name, new Map(this._read(name)));
      this._dirty.add(name);
    }
    return this._view.get(name);
  }

  _request(work) {
    if (this._state === 'done') throw domError('TransactionInactiveError', 'The transaction has finished');
    const request = { result: undefined, error: null, readyState: 'pending', onsuccess: null, onerror: null, transaction: this };
    this._jobs.push({ request, work });
    if (this._state === 'active') this._pump();
    return request;
  }

  _start() {
    if (this._state !== 'waiting') return;
    this._state = 'active';
    this._pump();
    this._settleSoon();
  }

  _pump() {
    while (this._jobs.length > 0) {
      const job = this._jobs.shift();
      this._running += 1;
      queueMicrotask(() => {
        if (this._state === 'active') this._run(job);
        this._running -= 1;
        this._settleSoon();
      });
    }
  }

  _run({ request, work }) {
    request.readyState = 'done';
    try {
      request.result = work();
    } catch (err) {
      request.error = err;
      let prevented = false;
      const event = { type: 'error', target: request, preventDefault: () => { prevented = true; } };
      request.onerror?.(event);
      if (!prevented) {
        this.onerror?.(event);
        this._abort(err);
      }
      return;
    }
    try {
      request.onsuccess?.({ type: 'success', target: request });
    } catch (err) {
      this._abort(err);
    }
  }

  _settleSoon() {
    queueMicrotask(() => {
      if (this._state === 'active' && this._running === 0 && this._jobs.length === 0) this._commit();
    });
  }

  _commit() {
    const quota = this._factory.quotaBytes;
    if (quota !== Infinity && this._dirty.size > 0 && usageOf(this._view, this._record.stores) > quota) {
      this._abort(domError('QuotaExceededError', 'The quota has been exceeded'));
      return;
    }
    this._state = 'done';
    this._onDone(true, this);
    this.oncomplete?.({ type: 'complete', target: this });
  }

  _abort(err) {
    if (this._state === 'done') return;
    this._state = 'done';
    this._jobs = [];
    this.error = err;
    this._onDone(false, this);
    this.onabort?.({ type: 'abort', target: this });
  }
}

/** Bytes held by a database once `view` replaces the stores it covers. */
function usageOf(view, committed) {
  let total = 0;
  for (const [name, map] of committed) {
    for (const value of (view.get(name) ?? map).values()) total += estimateBytes(value);
  }
  for (const [name, map] of view) {
    if (committed.has(name)) continue;
    for (const value of map.values()) total += estimateBytes(value);
  }
  return total;
}
