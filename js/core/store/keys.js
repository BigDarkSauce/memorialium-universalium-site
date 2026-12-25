/**
 * Key layout shared by every object store.
 *
 *   "<courseId>/<name>"   a record that belongs to a course (all stores)
 *   "@<name>"             an app-level value (meta store only)
 *
 * A course id cannot contain "/" or start with "@", so the two families never collide and
 * "<courseId>/" is a safe prefix for listing, exporting and deleting one course.
 */
import { StoreError } from './errors.js';

const COURSE_ID = /^[A-Za-z0-9][A-Za-z0-9._~-]{0,127}$/;

/** Record names used under a course prefix. Lessons and ext records use their own ids as names. */
export const RECORD = Object.freeze({ course: 'course', source: 'source', outline: 'outline', ledger: 'ledger' });

/**
 * @param {unknown} id
 * @returns {boolean} true when `id` can name a course (letters, digits, . _ ~ -, at most 128)
 */
export function isCourseId(id) {
  return typeof id === 'string' && COURSE_ID.test(id);
}

/**
 * The key of a course's record in any store. `courseKey(id)` is the prefix of all its records.
 * @param {string} courseId
 * @param {string} [name] "course", "source", "outline", "ledger", a unit id or an ext id
 * @returns {string}
 */
export function courseKey(courseId, name = '') {
  if (!isCourseId(courseId)) {
    throw new StoreError('bad-key', `Not a course id: ${JSON.stringify(courseId)}`);
  }
  if (typeof name !== 'string') throw new StoreError('bad-key', 'A record name must be a string');
  return `${courseId}/${name}`;
}

/**
 * The key of an app-level value in the meta store (settings, the place to continue from).
 * @param {string} name
 * @returns {string}
 */
export function appKey(name) {
  if (typeof name !== 'string' || name === '') throw new StoreError('bad-key', 'An app value needs a name');
  return `@${name}`;
}

/**
 * A name that may be used for a lesson or ext record: non-empty, and not a word that would
 * disturb a plain object when the records are gathered into one.
 * @param {unknown} name
 * @returns {boolean}
 */
export function isRecordName(name) {
  return typeof name === 'string' && name !== '' && name.length <= 512
    && name !== '__proto__' && name !== 'constructor' && name !== 'prototype';
}
