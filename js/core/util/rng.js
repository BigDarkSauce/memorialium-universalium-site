// Seeded randomness. Every stroke, wobble and tie-break in the site draws from a stream whose
// seed is the hash of an identity string ("lessonId/instrumentId/elementId"), so a picture is the
// same on every machine and every reload. Math.random is banned in core, plate and stage.

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const UINT32 = 4294967296;

/**
 * Hash a string to an unsigned 32-bit integer (FNV-1a over UTF-16 code units, then the
 * murmur3 finaliser so that near-identical identities give unrelated seeds).
 * @param {string} text
 * @returns {number} integer in [0, 2^32)
 */
export function hash(text) {
  if (typeof text !== 'string') throw new TypeError(`hash: expected a string, got ${typeof text}`);
  let h = FNV_OFFSET;
  for (let i = 0; i < text.length; i += 1) {
    const unit = text.charCodeAt(i);
    h = Math.imul(h ^ (unit & 0xff), FNV_PRIME);
    h = Math.imul(h ^ (unit >>> 8), FNV_PRIME);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * mulberry32: a 32-bit state generator, full period 2^32, one multiply per number.
 * @param {number} seed any number; it is truncated to uint32
 * @returns {() => number} function returning floats in [0, 1)
 */
export function mulberry32(seed) {
  if (typeof seed !== 'number' || !Number.isFinite(seed)) {
    throw new TypeError(`mulberry32: expected a finite number seed, got ${String(seed)}`);
  }
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32;
  };
}

/**
 * @typedef {object} Stream
 * @property {string} id identity the stream was seeded from
 * @property {number} seed uint32 seed
 * @property {() => number} next float in [0, 1)
 * @property {(lo: number, hi: number) => number} range float in [lo, hi)
 * @property {(lo: number, hi: number) => number} int integer in [lo, hi], both inclusive
 * @property {() => number} sign -1 or 1
 * @property {() => number} gauss standard normal deviate (Box-Muller, no cached spare)
 * @property {<T>(items: readonly T[]) => T} pick one element
 * @property {<T>(items: readonly T[]) => T[]} shuffle a shuffled copy (Fisher-Yates)
 * @property {(name: string) => Stream} fork independent child stream for "id/name"
 */

/**
 * A named stream of random numbers. Two streams with the same identity produce the same
 * numbers; a fork does not consume numbers from its parent, so adding an element to a
 * drawing never reshuffles the others.
 * @param {string} identity e.g. "lesson-3/chart/edge-7"
 * @returns {Stream}
 */
export function stream(identity) {
  const seed = hash(identity);
  const next = mulberry32(seed);
  const range = (lo, hi) => lo + (hi - lo) * next();
  const int = (lo, hi) => {
    if (!Number.isInteger(lo) || !Number.isInteger(hi) || hi < lo) {
      throw new RangeError(`stream.int: need integers lo <= hi, got ${lo}, ${hi}`);
    }
    return lo + Math.floor(next() * (hi - lo + 1));
  };
  const pick = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
      throw new RangeError('stream.pick: need a non-empty array');
    }
    return items[Math.floor(next() * items.length)];
  };
  const shuffle = (items) => {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      const held = out[i];
      out[i] = out[j];
      out[j] = held;
    }
    return out;
  };
  const gauss = () => {
    const u = 1 - next(); // (0, 1], so the logarithm is finite
    const v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return Object.freeze({
    id: identity,
    seed,
    next,
    range,
    int,
    sign: () => (next() < 0.5 ? -1 : 1),
    gauss,
    pick,
    shuffle,
    fork: (name) => stream(`${identity}/${name}`),
  });
}
