/**
 * Least-recently-used policy for the cache store, as pure functions: how big a value is, and
 * which entries must go to bring a cache back inside its limits.
 */

/** @typedef {{ key:string, size:number, tick:number }} CacheStat */
/** @typedef {{ maxEntries:number, maxBytes:number }} CacheLimits */

export const DEFAULT_CACHE_LIMITS = Object.freeze({ maxEntries: 400, maxBytes: 24 * 1024 * 1024 });

const NUMBER_BYTES = 8;
const OVERHEAD_BYTES = 8;

/**
 * Rough stored size of a structured-cloneable value, in bytes. Strings count two bytes per code
 * unit, binary counts its byte length, containers count their contents plus a small overhead.
 * Shared and cyclic references are counted once.
 * @param {unknown} value
 * @returns {number}
 */
export function estimateBytes(value) {
  return measure(value, new Set());
}

function measure(value, seen) {
  if (value === null || value === undefined) return 1;
  if (typeof value === 'string') return value.length * 2;
  if (typeof value === 'number' || typeof value === 'bigint') return NUMBER_BYTES;
  if (typeof value === 'boolean') return 1;
  if (typeof value !== 'object') return 0;
  if (seen.has(value)) return 0;
  seen.add(value);
  if (value instanceof ArrayBuffer) return value.byteLength;
  if (ArrayBuffer.isView(value)) return value.byteLength;
  if (value instanceof Date) return NUMBER_BYTES;
  if (typeof value.size === 'number' && typeof value.arrayBuffer === 'function') return value.size;
  let total = OVERHEAD_BYTES;
  if (value instanceof Map) {
    for (const [k, v] of value) total += measure(k, seen) + measure(v, seen);
  } else if (value instanceof Set || Array.isArray(value)) {
    for (const v of value) total += measure(v, seen);
  } else {
    for (const key of Object.keys(value)) total += key.length * 2 + measure(value[key], seen);
  }
  return total;
}

/**
 * Chooses what to evict. Oldest tick goes first; ties break on key so the plan is deterministic.
 * Keys in `keep` (the entry being written) are never chosen, even if it alone exceeds the limits.
 * @param {CacheStat[]} stats
 * @param {CacheLimits} limits
 * @param {Iterable<string>} [keep]
 * @returns {string[]} keys to delete, in eviction order
 */
export function planEviction(stats, limits, keep = []) {
  const kept = new Set(keep);
  let entries = stats.length;
  let bytes = stats.reduce((sum, s) => sum + s.size, 0);
  const oldestFirst = stats
    .filter((s) => !kept.has(s.key))
    .sort((a, b) => a.tick - b.tick || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const evict = [];
  for (const stat of oldestFirst) {
    if (entries <= limits.maxEntries && bytes <= limits.maxBytes) break;
    evict.push(stat.key);
    entries -= 1;
    bytes -= stat.size;
  }
  return evict;
}

/**
 * @param {Partial<CacheLimits>|undefined} limits
 * @returns {CacheLimits} validated limits with defaults filled in
 */
export function resolveLimits(limits) {
  const merged = { ...DEFAULT_CACHE_LIMITS, ...(limits ?? {}) };
  for (const name of ['maxEntries', 'maxBytes']) {
    if (typeof merged[name] !== 'number' || Number.isNaN(merged[name]) || merged[name] < 1) {
      throw new RangeError(`cache.${name} must be a number of at least 1`);
    }
  }
  return merged;
}
