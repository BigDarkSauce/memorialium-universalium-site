/**
 * Persistent storage on IndexedDB.
 *
 *   const db = await openDb(indexedDB);                 // browser
 *   const db = await openDb(createMemoryIDB());         // Node tests, or a session without storage
 *
 * - Seven object stores, one per kind of entity: meta, sources, outlines, lessons, ledger, ext, cache.
 * - Keys are strings. Everything that belongs to a course lives under "<courseId>/..." in each
 *   store (see courseKey), so a course can be listed, exported or removed by prefix. App-level
 *   values live in meta under "@<name>" (see appKey).
 * - The schema has an explicit version and an ordered list of migrations.
 * - Every write resolves only after its transaction has committed and rejects with a StoreError
 *   otherwise. Reads return a fresh structured clone each time; there is no in-memory mirror.
 * - The cache store is bounded: least recently used entries are evicted (lru.js).
 *
 * Course-level operations (save, export, import) are in courses.js and re-exported here.
 */
import { StoreError, toStoreError } from './errors.js';
import { estimateBytes, planEviction, resolveLimits } from './lru.js';

export { StoreError } from './errors.js';
export { createMemoryIDB } from './memory.js';
export { isCourseId, courseKey, appKey } from './keys.js';
export * from './courses.js';

export const DB_NAME = 'memorialium-universalium';
export const STORES = Object.freeze(['meta', 'sources', 'outlines', 'lessons', 'ledger', 'ext', 'cache']);

/**
 * Ordered schema migrations. `up` runs inside the version-change transaction and may only issue
 * requests on `tx` (no awaits). To change the schema, append an entry; never edit a shipped one.
 * @type {ReadonlyArray<{ version:number, describe:string, up:(ctx:{ db:any, tx:any, oldVersion:number }) => void }>}
 */
export const MIGRATIONS = Object.freeze([
  {
    version: 1,
    describe: 'one object store per kind of entity, out-of-line string keys',
    up: ({ db }) => STORES.forEach((name) => db.createObjectStore(name)),
  },
]);

export const SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

const CACHE_VALUE = 'v/';
const CACHE_STAT = 's/';
const CACHE_CLOCK = '#clock';
const PREFIX_END = '￿';

function checkMigrations(migrations) {
  if (!Array.isArray(migrations) || migrations.length === 0) {
    throw new StoreError('migration', 'The schema needs at least one migration');
  }
  migrations.forEach((m, i) => {
    if (!m || m.version !== i + 1 || typeof m.up !== 'function') {
      throw new StoreError('migration', `Migrations must be numbered 1, 2, 3 in order; entry ${i + 1} is not`);
    }
  });
  return migrations;
}

function openConnection(factory, name, migrations, options) {
  const target = migrations[migrations.length - 1].version;
  return new Promise((resolve, reject) => {
    let request;
    try {
      request = factory.open(name, target);
    } catch (err) {
      reject(toStoreError(err, 'opening the database'));
      return;
    }
    let failure = null;
    let upgrading = false;
    request.onupgradeneeded = (event) => {
      upgrading = true;
      const ctx = { db: request.result, tx: request.transaction, oldVersion: event.oldVersion };
      for (const migration of migrations) {
        if (migration.version <= event.oldVersion) continue;
        try {
          migration.up(ctx);
        } catch (err) {
          const why = err instanceof Error ? err.message : String(err);
          failure = new StoreError('migration', `Migration to schema version ${migration.version} failed: ${why}`, { cause: err });
          try { ctx.tx.abort(); } catch { /* already aborted by the failure itself */ }
          return;
        }
      }
    };
    request.onblocked = () => options.onBlocked?.();
    request.onerror = () => {
      if (failure) reject(failure);
      else if (upgrading) reject(new StoreError('migration', 'The schema upgrade was aborted; stored data is unchanged', { cause: request.error }));
      else reject(toStoreError(request.error, 'opening the database'));
    };
    request.onsuccess = () => resolve(request.result);
  });
}

/** Runs `body` in one transaction. Resolves with the value given to `out` once the transaction has committed. */
function runTx(idb, stores, mode, doing, body) {
  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = idb.transaction(stores, mode);
    } catch (err) {
      reject(toStoreError(err, doing));
      return;
    }
    let result;
    let failure = null;
    const abortWith = (err) => {
      failure ??= err;
      try { tx.abort(); } catch { /* the transaction is already finished or aborting */ }
    };
    const then = (request, fn) => {
      request.onsuccess = () => {
        try { fn(request.result); } catch (err) { abortWith(err); }
      };
      return request;
    };
    tx.oncomplete = () => resolve(result);
    tx.onerror = (event) => { failure ??= event?.target?.error ?? null; };
    tx.onabort = () => reject(toStoreError(failure ?? tx.error ?? { name: 'AbortError' }, doing));
    try {
      body({ tx, then, out: (value) => { result = value; } });
    } catch (err) {
      abortWith(err);
    }
  });
}

function requireKey(key) {
  if (typeof key !== 'string' || key === '') throw new StoreError('bad-key', 'A key must be a non-empty string');
  return key;
}

function requireValue(value) {
  if (value === undefined) throw new StoreError('invalid', 'undefined cannot be stored; delete the key instead');
  return value;
}

/**
 * Opens the database, creating or migrating it as needed.
 * @param {{ open: Function, IDBKeyRange?: any }} [factory] an IDBFactory; defaults to the global indexedDB
 * @param {{ name?: string, migrations?: typeof MIGRATIONS, IDBKeyRange?: any,
 *   cache?: Partial<import('./lru.js').CacheLimits>, onBlocked?: () => void, onVersionChange?: () => void }} [options]
 *   `onVersionChange` is called after this handle closed itself because another tab is upgrading the schema.
 * @returns {Promise<ReturnType<typeof createHandle>>}
 * @throws {StoreError} unavailable | version | migration | failed
 */
export async function openDb(factory = globalThis.indexedDB, options = {}) {
  if (!factory || typeof factory.open !== 'function') {
    throw new StoreError('unavailable', 'IndexedDB is not available here');
  }
  const KeyRange = options.IDBKeyRange ?? factory.IDBKeyRange ?? globalThis.IDBKeyRange;
  if (!KeyRange || typeof KeyRange.bound !== 'function') {
    throw new StoreError('unavailable', 'IDBKeyRange is not available here');
  }
  const migrations = checkMigrations(options.migrations ?? MIGRATIONS);
  const limits = resolveLimits(options.cache);
  const idb = await openConnection(factory, options.name ?? DB_NAME, migrations, options);
  return createHandle(idb, KeyRange, limits, options);
}

/**
 * Opens the database, and when the browser refuses, opens `fallback` (an in-memory factory)
 * instead so the session can go on. The caller must tell the reader that nothing will be kept.
 * @param {any} factory
 * @param {any} fallback e.g. createMemoryIDB()
 * @param {Parameters<typeof openDb>[1]} [options]
 * @returns {Promise<{ db: Awaited<ReturnType<typeof openDb>>, persistent: boolean, reason: StoreError|null }>}
 */
export async function openDbOrMemory(factory, fallback, options = {}) {
  try {
    return { db: await openDb(factory, options), persistent: true, reason: null };
  } catch (err) {
    const reason = toStoreError(err, 'opening the database');
    if (reason.code === 'version' || reason.code === 'migration') throw reason;
    return { db: await openDb(fallback, { ...options, IDBKeyRange: undefined }), persistent: false, reason };
  }
}

function createHandle(idb, KeyRange, limits, options) {
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    idb.close();
  };
  idb.onversionchange = () => {
    close();
    options.onVersionChange?.();
  };
  idb.onclose = () => { closed = true; };

  const range = (prefix) => (prefix === '' ? undefined : KeyRange.bound(prefix, prefix + PREFIX_END));
  const run = async (stores, mode, doing, body) => {
    if (closed) throw new StoreError('closed', `The database is closed (while ${doing})`);
    return runTx(idb, stores, mode, doing, body);
  };
  const kv = keyValueApi(run, range);
  return Object.freeze({
    /** Schema version of the open database. */
    version: idb.version,
    get closed() { return closed; },
    close,
    ...kv,
    ...cacheApi(run, range, limits),
  });
}

function keyValueApi(run, range) {
  /** @param {Array<{ op:'put'|'delete'|'delete-prefix', store:string, key?:string, prefix?:string, value?:unknown }>} ops */
  const batch = async (ops) => {
    if (!Array.isArray(ops)) throw new StoreError('invalid', 'batch needs an array of operations');
    if (ops.length === 0) return;
    ops.forEach((op) => {
      if (op.op === 'put') { requireKey(op.key); requireValue(op.value); }
      else if (op.op === 'delete') requireKey(op.key);
      else if (op.op !== 'delete-prefix' || typeof op.prefix !== 'string') {
        throw new StoreError('invalid', `Unknown batch operation: ${JSON.stringify(op && op.op)}`);
      }
    });
    const stores = [...new Set(ops.map((op) => op.store))];
    await run(stores, 'readwrite', `writing ${ops.length} records`, ({ tx }) => {
      for (const op of ops) {
        const store = tx.objectStore(op.store);
        if (op.op === 'put') store.put(op.value, op.key);
        else if (op.op === 'delete') store.delete(op.key);
        else if (op.prefix === '') store.clear();
        else store.delete(range(op.prefix));
      }
    });
  };
  return {
    /** @returns {Promise<any>} the stored value, or undefined when the key is absent */
    get: (store, key) => run([store], 'readonly', `reading ${store}`, ({ tx, then, out }) => {
      then(tx.objectStore(store).get(requireKey(key)), out);
    }),
    /** Resolves once committed; rejects with a StoreError when the write did not happen. */
    put: (store, key, value) => batch([{ op: 'put', store, key, value }]),
    delete: (store, key) => batch([{ op: 'delete', store, key }]),
    /** @returns {Promise<string[]>} keys starting with `prefix`, sorted */
    keys: (store, prefix = '') => run([store], 'readonly', `listing ${store}`, ({ tx, then, out }) => {
      then(tx.objectStore(store).getAllKeys(range(prefix)), out);
    }),
    /** @returns {Promise<Array<[string, any]>>} [key, value] pairs for keys starting with `prefix`, sorted by key */
    entries: (store, prefix = '') => run([store], 'readonly', `reading ${store}`, ({ tx, then, out }) => {
      const os = tx.objectStore(store);
      then(os.getAllKeys(range(prefix)), (keys) => {
        then(os.getAll(range(prefix)), (values) => out(keys.map((key, i) => [key, values[i]])));
      });
    }),
    /** Applies puts and deletes across stores in one transaction: all of them, or none. */
    batch,
    clear: (store) => batch([{ op: 'delete-prefix', store, prefix: '' }]),
  };
}

function cacheApi(run, range, limits) {
  const statRange = () => range(CACHE_STAT);
  const readStats = (os, then, done) => {
    then(os.getAllKeys(statRange()), (keys) => {
      then(os.getAll(statRange()), (stats) => {
        done(keys.map((key, i) => ({ key: key.slice(CACHE_STAT.length), size: stats[i].size, tick: stats[i].tick })));
      });
    });
  };
  const touch = (key) => run(['cache'], 'readwrite', 'marking a cache entry as used', ({ tx, then }) => {
    const os = tx.objectStore('cache');
    then(os.get(CACHE_CLOCK), (clock) => {
      then(os.get(CACHE_STAT + key), (stat) => {
        if (!stat) return;
        os.put((clock ?? 0) + 1, CACHE_CLOCK);
        os.put({ size: stat.size, tick: (clock ?? 0) + 1 }, CACHE_STAT + key);
      });
    });
  });
  return {
    /**
     * @returns {Promise<any>} the cached value, or undefined. A hit marks the entry as recently used;
     * if that bookkeeping write fails the value is still returned, since only eviction order is affected.
     */
    cacheGet: async (key) => {
      requireKey(key);
      const value = await run(['cache'], 'readonly', 'reading the cache', ({ tx, then, out }) => {
        then(tx.objectStore('cache').get(CACHE_VALUE + key), out);
      });
      if (value !== undefined) await touch(key).catch(() => undefined);
      return value;
    },
    /**
     * Stores a value and evicts least recently used entries beyond the limits.
     * A value larger than the whole cache is not stored (`stored: false`).
     * @returns {Promise<{ stored:boolean, evicted:string[] }>}
     */
    cachePut: async (key, value) => {
      requireKey(key);
      const size = estimateBytes(requireValue(value));
      if (size > limits.maxBytes) return { stored: false, evicted: [] };
      return run(['cache'], 'readwrite', 'writing the cache', ({ tx, then, out }) => {
        const os = tx.objectStore('cache');
        then(os.get(CACHE_CLOCK), (clock) => {
          const tick = (clock ?? 0) + 1;
          os.put(tick, CACHE_CLOCK);
          os.put(value, CACHE_VALUE + key);
          os.put({ size, tick }, CACHE_STAT + key);
          readStats(os, then, (stats) => {
            const evicted = planEviction(stats, limits, [key]);
            evicted.forEach((old) => { os.delete(CACHE_VALUE + old); os.delete(CACHE_STAT + old); });
            out({ stored: true, evicted });
          });
        });
      });
    },
    cacheDelete: async (key) => {
      requireKey(key);
      await run(['cache'], 'readwrite', 'deleting from the cache', ({ tx }) => {
        const os = tx.objectStore('cache');
        os.delete(CACHE_VALUE + key);
        os.delete(CACHE_STAT + key);
      });
    },
    cacheClear: () => run(['cache'], 'readwrite', 'clearing the cache', ({ tx }) => { tx.objectStore('cache').clear(); }),
    /** @returns {Promise<{ entries:number, bytes:number, limits:import('./lru.js').CacheLimits, keys:string[] }>} keys from least to most recently used */
    cacheStats: () => run(['cache'], 'readonly', 'measuring the cache', ({ tx, then, out }) => {
      readStats(tx.objectStore('cache'), then, (stats) => {
        const ordered = [...stats].sort((a, b) => a.tick - b.tick);
        out({ entries: stats.length, bytes: stats.reduce((n, s) => n + s.size, 0), limits: { ...limits }, keys: ordered.map((s) => s.key) });
      });
    }),
  };
}
