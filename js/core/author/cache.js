// Content-hash cache for authored lessons (research note 07, B.4 and B.5.6).
// key = sha256(prefix version, schema version, model, unit hash, options). A repeat open of the
// same unit with the same settings costs nothing; a change to the prompt wording, the lesson
// format, the model or the unit's text gives a different key, so nothing stale is ever served and
// entries need no expiry. Values live in the store's bounded cache (js/core/store/db.js).

import { hash } from '../util/rng.js';

const KEY_PREFIX = 'lesson:';

/** Stable JSON: object keys sorted, so equal values give equal text. */
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    return `{${Object.keys(value).filter((k) => value[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}

/** Four salted 32-bit hashes: used only where SubtleCrypto is missing (a page served over plain http). */
function weakDigest(text) {
  return ['a', 'b', 'c', 'd'].map((salt) => hash(`${salt}:${text}`).toString(16).padStart(8, '0')).join('');
}

/**
 * SHA-256 of text as lower-case hex. Falls back to a 128-bit non-cryptographic digest, marked
 * with a leading "w", when the platform has no SubtleCrypto.
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function sha256(text) {
  if (typeof text !== 'string') throw new TypeError(`sha256: expected text, got ${typeof text}`);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return `w${weakDigest(text)}`;
  const digest = await subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash of what a unit says: its blocks' numbers, places, kinds and text. Titles and block
 * numbers are part of it because the prompt shows them.
 * @param {object[]} blocks the unit's blocks
 * @param {{ id: string, title?: string }} unit
 * @returns {Promise<string>}
 */
export function unitHash(blocks, unit) {
  return sha256(canonical({ id: unit.id, title: unit.title ?? '', blocks: blocks.map((b) => [b.i, b.loc, b.kind, b.text]) }));
}

/**
 * The cache key for one authoring request.
 * @param {{ prefixVersion: string, schemaVersion: string, model: string, unitHash: string, options?: object }} parts
 * @returns {Promise<string>}
 */
export async function cacheKey({ prefixVersion, schemaVersion, model, unitHash: unit, options = {} }) {
  for (const [name, value] of Object.entries({ prefixVersion, schemaVersion, model, unitHash: unit })) {
    if (typeof value !== 'string' || value === '') throw new TypeError(`cacheKey: ${name} must be non-empty text`);
  }
  return KEY_PREFIX + (await sha256(canonical([prefixVersion, schemaVersion, model, unit, options])));
}

/**
 * Read a cached lesson. A missing store or a failing read is a miss, never an error: the cache
 * only saves money.
 * @param {{ cacheGet(key: string): Promise<unknown> } | null | undefined} db
 * @param {string} key
 * @returns {Promise<unknown | undefined>}
 */
export async function cacheRead(db, key) {
  if (!db || typeof db.cacheGet !== 'function') return undefined;
  try { return await db.cacheGet(key); } catch { return undefined; }
}

/**
 * Store a lesson under its key.
 * @param {{ cachePut(key: string, value: unknown): Promise<unknown> } | null | undefined} db
 * @param {string} key
 * @param {unknown} value
 * @returns {Promise<boolean>} whether it was stored
 */
export async function cacheWrite(db, key, value) {
  if (!db || typeof db.cachePut !== 'function') return false;
  try { const result = await db.cachePut(key, value); return result?.stored !== false; } catch { return false; }
}
