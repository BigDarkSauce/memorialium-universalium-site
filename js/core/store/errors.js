/**
 * One error type for everything the store can refuse or lose. A caller can always tell that a
 * write did not happen, and why, from `code`.
 */

/**
 * @typedef {'unavailable'|'blocked'|'version'|'migration'|'quota'|'clone'|'aborted'|'closed'
 *   |'not-found'|'conflict'|'invalid'|'bad-key'|'read-only'|'failed'} StoreErrorCode
 */

export class StoreError extends Error {
  /**
   * @param {StoreErrorCode} code
   * @param {string} message
   * @param {{ cause?: unknown, path?: string }} [detail]
   */
  constructor(code, message, detail = {}) {
    super(message, detail.cause === undefined ? undefined : { cause: detail.cause });
    this.name = 'StoreError';
    /** @type {StoreErrorCode} */
    this.code = code;
    /** Where in the data the problem is, when there is a place to name. */
    this.path = detail.path ?? '';
  }
}

const BY_DOM_NAME = Object.freeze({
  QuotaExceededError: ['quota', 'The browser has no room left to store this'],
  DataCloneError: ['clone', 'The value holds something that cannot be stored (a function, a DOM node or a live handle)'],
  VersionError: ['version', 'The stored data was written by a newer version of the app'],
  InvalidStateError: ['closed', 'The database connection is closed'],
  TransactionInactiveError: ['closed', 'The transaction has already finished'],
  ReadOnlyError: ['read-only', 'A write was attempted in a read-only transaction'],
  NotFoundError: ['not-found', 'The object store does not exist'],
  DataError: ['bad-key', 'The key is not a valid database key'],
  AbortError: ['aborted', 'The transaction was aborted, nothing was written'],
  ConstraintError: ['conflict', 'The write conflicts with stored data'],
  UnknownError: ['failed', 'The browser could not complete the storage operation'],
});

/**
 * Wraps whatever IndexedDB (or a migration) threw into a StoreError. A StoreError passes through.
 * @param {unknown} err
 * @param {string} doing what was being attempted, for the message
 * @returns {StoreError}
 */
export function toStoreError(err, doing) {
  if (err instanceof StoreError) return err;
  const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
  const known = BY_DOM_NAME[name];
  if (known) return new StoreError(known[0], `${known[1]} (while ${doing})`, { cause: err });
  const text = err instanceof Error ? err.message : err == null ? 'no reason given' : String(err);
  return new StoreError('failed', `Storage failed while ${doing}: ${text}`, { cause: err });
}
