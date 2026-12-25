// One small store for the shell's state. It holds where the learner is and what they answered:
// nothing secret, nothing personal. Storage may be absent or full; the lesson must work without it.

const PREFIX = 'mu.shell.';

/**
 * @param {Storage|null|undefined} storage usually window.localStorage
 * @returns {{ load: (key: string) => unknown, save: (key: string, value: unknown) => boolean, clear: (key: string) => void }}
 */
export function createStore(storage) {
  return {
    load(key) {
      try {
        const raw = storage?.getItem(PREFIX + key);
        return raw == null ? null : JSON.parse(raw);
      } catch {
        return null;   // unreadable or blocked storage is the same as none
      }
    },
    save(key, value) {
      try {
        storage?.setItem(PREFIX + key, JSON.stringify(value));
        return Boolean(storage);
      } catch {
        return false;  // full or blocked: the caller carries on in memory
      }
    },
    clear(key) {
      try { storage?.removeItem(PREFIX + key); } catch { /* nothing to clear */ }
    },
  };
}

/** @returns {Storage|null} localStorage when the browser allows it */
export function browserStorage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
