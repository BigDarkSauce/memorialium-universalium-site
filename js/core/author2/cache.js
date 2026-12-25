// Cache by content hash (package P6.2): the key covers the prompt's name and version, the model and the
// canonical input, so a rerun with nothing changed costs nothing and any change misses.
import { canonical, sha256 } from '../author/cache.js';

/**
 * @param {{ prompt: string, version: number, model: string, input: unknown }} what
 * @returns {Promise<string>}
 */
export async function cacheKey({ prompt, version, model, input }) {
  return `a2:${prompt}:${await sha256(canonical({ prompt, version, model, input }))}`;
}

/**
 * A cache over any get/set store (a Map in tests, files in the compile tool).
 * @param {{ get(key: string): Promise<unknown>|unknown, set(key: string, value: unknown): Promise<void>|void }} store
 */
export function createCache(store) {
  return {
    async get(key) { return (await store.get(key)) ?? null; },
    async set(key, value) { await store.set(key, value); },
  };
}
