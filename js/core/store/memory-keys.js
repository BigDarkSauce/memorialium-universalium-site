/**
 * Keys and key ranges of the in-memory IndexedDB (memory.js): strings and numbers, in IndexedDB order.
 */

/** @returns {DOMException} an error named like the one IndexedDB would raise */
export const domError = (name, message) => new DOMException(message, name);

/** Numbers sort before strings, each in natural order: the IndexedDB key order for these two types. */
export function compareKeys(a, b) {
  const ta = typeof a;
  const tb = typeof b;
  if (ta !== tb) return ta === 'number' ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
}


export const isValidKey = (key) => typeof key === 'string' || (typeof key === 'number' && !Number.isNaN(key));
export class MemoryKeyRange {
  constructor(lower, upper, lowerOpen, upperOpen) {
    Object.assign(this, { lower, upper, lowerOpen: Boolean(lowerOpen), upperOpen: Boolean(upperOpen) });
    Object.freeze(this);
  }

  static bound(lower, upper, lowerOpen = false, upperOpen = false) {
    if (!isValidKey(lower) || !isValidKey(upper) || compareKeys(lower, upper) > 0) {
      throw domError('DataError', 'The bounds of a key range must be valid keys in order');
    }
    return new MemoryKeyRange(lower, upper, lowerOpen, upperOpen);
  }

  static only(key) { return MemoryKeyRange.bound(key, key); }

  static lowerBound(lower, open = false) { return new MemoryKeyRange(lower, undefined, open, true); }

  static upperBound(upper, open = false) { return new MemoryKeyRange(undefined, upper, true, open); }

  includes(key) {
    if (this.lower !== undefined) {
      const c = compareKeys(key, this.lower);
      if (c < 0 || (c === 0 && this.lowerOpen)) return false;
    }
    if (this.upper !== undefined) {
      const c = compareKeys(key, this.upper);
      if (c > 0 || (c === 0 && this.upperOpen)) return false;
    }
    return true;
  }
}

export const matcher = (query) => {
  if (query === undefined || query === null) return () => true;
  if (query instanceof MemoryKeyRange) return (key) => query.includes(key);
  if (!isValidKey(query)) throw domError('DataError', 'The query is not a valid key or key range');
  return (key) => compareKeys(key, query) === 0;
};
