/**
 * An in-memory IndexedDB factory with the subset of the interface that db.js uses: versioned
 * open with an upgrade transaction, object stores with out-of-line keys, atomic transactions,
 * key ranges, structured-clone isolation, write serialisation, quota and version errors.
 *
 * It serves two purposes: tests run under Node without a browser, and the app can keep a session
 * alive from memory when the browser refuses IndexedDB (private windows, blocked storage).
 *
 *   const factory = createMemoryIDB();
 *   const db = await openDb(factory);          // factory.IDBKeyRange is picked up by openDb
 *   factory.faults.write = (store, key) => key === 'x' ? new Error('disk') : null;   // tests
 */
import { MemoryKeyRange, domError } from './memory-keys.js';
import { MemoryStore, MemoryTransaction } from './memory-tx.js';

export { compareKeys } from './memory-keys.js';

function storeNameList(names) {
  const list = [...names].sort();
  return Object.assign(list, { contains: (name) => list.includes(name) });
}

class MemoryConnection {
  constructor(factory, record, name, version) {
    Object.assign(this, { name, version, onversionchange: null, onclose: null });
    this._factory = factory;
    this._record = record;
    this._closed = false;
    this._upgrade = null;
  }

  get objectStoreNames() {
    return storeNameList((this._upgrade ? this._upgrade._view : this._record.stores).keys());
  }

  createObjectStore(name) {
    if (!this._upgrade || this._upgrade._state === 'done') {
      throw domError('InvalidStateError', 'Object stores can only be created during an upgrade');
    }
    if (this._upgrade._view.has(name)) throw domError('ConstraintError', `Object store "${name}" already exists`);
    this._upgrade._view.set(name, new Map());
    this._upgrade._dirty.add(name);
    return new MemoryStore(this._upgrade, name);
  }

  deleteObjectStore(name) {
    if (!this._upgrade || this._upgrade._state === 'done') {
      throw domError('InvalidStateError', 'Object stores can only be deleted during an upgrade');
    }
    if (!this._upgrade._view.delete(name)) throw domError('NotFoundError', `No object store "${name}"`);
  }

  transaction(storeNames, mode = 'readonly') {
    if (this._closed) throw domError('InvalidStateError', 'The database connection is closed');
    if (this._upgrade) throw domError('InvalidStateError', 'An upgrade transaction is running');
    const names = typeof storeNames === 'string' ? [storeNames] : [...storeNames];
    if (names.length === 0) throw domError('InvalidAccessError', 'A transaction needs at least one object store');
    const record = this._record;
    const view = new Map();
    for (const name of names) {
      if (!record.stores.has(name)) throw domError('NotFoundError', `No object store "${name}"`);
      view.set(name, record.stores.get(name));
    }
    if (mode === 'readonly') {
      const tx = new MemoryTransaction({ factory: this._factory, record, connection: this, names, mode, view, onDone: () => {} });
      tx._start();
      return tx;
    }
    const tx = new MemoryTransaction({
      factory: this._factory, record, connection: this, names, mode, view,
      onDone: (ok, done) => {
        if (ok) done._dirty.forEach((name) => record.stores.set(name, done._view.get(name)));
        releaseWriter(record, done);
      },
    });
    enqueueWriter(record, tx);
    return tx;
  }

  close() {
    if (this._closed) return;
    this._closed = true;
    this._record.connections.delete(this);
    if (this._record.connections.size === 0) this._record.waiters.splice(0).forEach((go) => go());
  }
}

/** Write transactions on one database run one after another; each sees the stores as committed before it. */
function enqueueWriter(record, tx) {
  record.writers.push(tx);
  if (record.writers[0] === tx) startWriter(record, tx);
}

function startWriter(record, tx) {
  for (const name of tx._names) {
    if (record.stores.has(name)) tx._view.set(name, record.stores.get(name));
  }
  tx._start();
}

function releaseWriter(record, tx) {
  const at = record.writers.indexOf(tx);
  if (at !== -1) record.writers.splice(at, 1);
  if (at === 0 && record.writers.length > 0) startWriter(record, record.writers[0]);
}

function openRequest() {
  return { result: undefined, error: null, readyState: 'pending', transaction: null, onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null };
}

function fail(request, err) {
  request.readyState = 'done';
  request.result = undefined;
  request.error = err;
  request.onerror?.({ type: 'error', target: request });
}

function whenUnused(record, request, change, go) {
  [...record.connections].forEach((c) => c.onversionchange?.({ type: 'versionchange', target: c, ...change }));
  if (record.connections.size === 0) {
    go();
    return;
  }
  request.onblocked?.({ type: 'blocked', target: request, ...change });
  record.waiters.push(go);
}

/**
 * @param {{ quotaBytes?: number }} [options] `quotaBytes` makes a commit fail with QuotaExceededError
 *   when the database would hold more than this many bytes (as estimated by lru.estimateBytes).
 * @returns {{ open: Function, deleteDatabase: Function, IDBKeyRange: typeof MemoryKeyRange,
 *   faults: { write: null | ((store:string, key:string|number, value:unknown) => Error|null|undefined) },
 *   quotaBytes: number, databases: () => string[] }}
 */
export function createMemoryIDB({ quotaBytes = Infinity } = {}) {
  const records = new Map();
  const factory = {
    IDBKeyRange: MemoryKeyRange,
    faults: { write: null },
    quotaBytes,
    databases: () => [...records.keys()].filter((name) => records.get(name).version > 0),
    open(name, version) {
      if (version !== undefined && (!Number.isInteger(version) || version < 1)) {
        throw new TypeError('The database version must be a positive whole number');
      }
      const request = openRequest();
      queueMicrotask(() => runOpen(factory, records, String(name), version, request));
      return request;
    },
    deleteDatabase(name) {
      const request = openRequest();
      queueMicrotask(() => {
        const record = records.get(String(name));
        const finish = () => {
          records.delete(String(name));
          request.readyState = 'done';
          request.onsuccess?.({ type: 'success', target: request, oldVersion: record ? record.version : 0 });
        };
        if (!record) finish();
        else whenUnused(record, request, { oldVersion: record.version, newVersion: null }, finish);
      });
      return request;
    },
  };
  return factory;
}

function runOpen(factory, records, name, version, request) {
  let record = records.get(name);
  if (!record) {
    record = { version: 0, stores: new Map(), connections: new Set(), waiters: [], writers: [] };
    records.set(name, record);
  }
  const target = version ?? (record.version || 1);
  if (target < record.version) {
    fail(request, domError('VersionError', `The stored database is version ${record.version}, newer than ${target}`));
    return;
  }
  if (target === record.version) {
    const connection = new MemoryConnection(factory, record, name, target);
    record.connections.add(connection);
    request.readyState = 'done';
    request.result = connection;
    request.onsuccess?.({ type: 'success', target: request });
    return;
  }
  const change = { oldVersion: record.version, newVersion: target };
  whenUnused(record, request, change, () => runUpgrade(factory, records, name, record, change, request));
}

function runUpgrade(factory, records, name, record, change, request) {
  const connection = new MemoryConnection(factory, record, name, change.newVersion);
  const tx = new MemoryTransaction({
    factory, record, connection, names: [...record.stores.keys()], mode: 'versionchange', view: new Map(record.stores),
    onDone: (ok, done) => {
      connection._upgrade = null;
      request.transaction = null;
      releaseWriter(record, done);
      if (!ok) {
        connection._closed = true;
        if (record.version === 0) records.delete(name);
        fail(request, domError('AbortError', 'The upgrade transaction was aborted'));
        return;
      }
      record.stores = done._view;
      record.version = change.newVersion;
      record.connections.add(connection);
      request.readyState = 'done';
      queueMicrotask(() => request.onsuccess?.({ type: 'success', target: request }));
    },
  });
  connection._upgrade = tx;
  request.result = connection;
  request.transaction = tx;
  record.writers.unshift(tx);
  tx._start();
  try {
    request.onupgradeneeded?.({ type: 'upgradeneeded', target: request, ...change });
  } catch (err) {
    tx._abort(err);
  }
}
