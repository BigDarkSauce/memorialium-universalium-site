/**
 * Course-level storage: the records of one course across the stores, and its export and import
 * as a single JSON file (`mu-course/1`) that carries the SourceDoc.
 *
 *   store      key                      value
 *   meta       <id>/course              { id, title, ... }   (plain JSON, owned by the app)
 *   sources    <id>/source              SourceDoc  (mu-source/1)
 *   outlines   <id>/outline             Outline    (mu-outline/1)
 *   lessons    <id>/<lessonId>          Lesson     (mu-lesson/1), one per unit, plus e.g. "capstone"
 *   ext        <id>/<extId>             an external record fetched by an adapter
 *   ledger     <id>/ledger              Ledger     (mu-ledger/1)
 *
 * An imported file is data from a stranger: it is parsed, checked for shape and stored. Nothing
 * in it is ever evaluated, and the lesson content itself is still to be judged by validateCourse.
 */
import { StoreError } from './errors.js';
import { courseKey, isCourseId, isRecordName, RECORD } from './keys.js';
import { validateLedger } from './ledger.js';

export const COURSE_FORMAT = 'mu-course/1';
const COURSE_STORES = Object.freeze(['meta', 'sources', 'outlines', 'lessons', 'ext', 'ledger']);
/** Stores whose course records are replaced wholesale on save; meta and ledger records are overwritten one by one. */
const CONTENT_STORES = Object.freeze(['sources', 'outlines', 'lessons', 'ext']);
const MAX_DEPTH = 64;

const invalid = (message, path = '') => new StoreError('invalid', message, { path });
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
  && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

/**
 * @typedef {{ format:'mu-course/1', course:{ id:string, [k:string]:any }, source:object, outline:object|null,
 *   lessons:Record<string, object>, ext:Record<string, any>, ledger:object|null }} CourseBundle
 */

/** Throws unless `value` is plain JSON data: null, booleans, finite numbers, strings, arrays, plain objects. */
function assertJson(value, path, depth = 0) {
  if (depth > MAX_DEPTH) throw invalid('The data is nested too deeply', path);
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw invalid('Numbers must be finite', path);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => assertJson(item, `${path}[${i}]`, depth + 1));
    return;
  }
  if (!isPlain(value)) throw invalid(`Only plain data can be part of a course, found ${typeof value}`, path);
  for (const key of Object.keys(value)) assertJson(value[key], `${path}.${key}`, depth + 1);
}

/** JSON with object keys in sorted order, so equal data always gives the same text. */
function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const parts = Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`);
    return `{${parts.join(',')}}`;
  }
  return JSON.stringify(value);
}

function checkRecordMap(map, path) {
  if (!isPlain(map)) throw invalid(`${path} must be an object keyed by id`, path);
  for (const name of Object.keys(map)) {
    if (!isRecordName(name)) throw invalid(`${JSON.stringify(name)} cannot be used as an id`, `${path}.${name}`);
  }
  return map;
}

function checkFormat(value, prefix, path) {
  if (!isPlain(value) || typeof value.format !== 'string' || !value.format.startsWith(prefix)) {
    throw invalid(`${path} must be a ${prefix}* object`, path);
  }
  return value;
}

/**
 * Checks the shape of a course bundle and returns a clean deep copy with only the known fields.
 * @param {unknown} input a bundle object, or the text of an exported file
 * @returns {CourseBundle}
 * @throws {StoreError} invalid, with `path` naming the field
 */
export function parseCourse(input) {
  let raw = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input);
    } catch (err) {
      throw new StoreError('invalid', 'The file is not valid JSON', { cause: err });
    }
  }
  if (!isPlain(raw)) throw invalid('A course file holds one JSON object');
  if (raw.format !== COURSE_FORMAT) throw invalid(`Not a ${COURSE_FORMAT} file (format: ${JSON.stringify(raw.format)})`, 'format');
  assertJson(raw, 'course-file');
  if (!isPlain(raw.course) || !isCourseId(raw.course.id)) throw invalid('The course needs a valid id', 'course.id');
  checkFormat(raw.source, 'mu-source/', 'source');
  if (!Array.isArray(raw.source.blocks)) throw invalid('The SourceDoc has no blocks', 'source.blocks');
  const outline = raw.outline === undefined || raw.outline === null ? null : checkFormat(raw.outline, 'mu-outline/', 'outline');
  const lessons = checkRecordMap(raw.lessons ?? {}, 'lessons');
  for (const [name, lesson] of Object.entries(lessons)) {
    if (!isPlain(lesson)) throw invalid('A lesson must be an object', `lessons.${name}`);
  }
  const ext = checkRecordMap(raw.ext ?? {}, 'ext');
  let ledger = null;
  if (raw.ledger !== undefined && raw.ledger !== null) {
    ledger = validateLedger(raw.ledger);
    if (ledger.course !== raw.course.id) throw invalid('The ledger belongs to another course', 'ledger.course');
  }
  return structuredClone({ format: COURSE_FORMAT, course: raw.course, source: raw.source, outline, lessons, ext, ledger });
}

/**
 * @param {CourseBundle} bundle
 * @returns {string} the text of the course file; equal bundles give identical text
 */
export function serializeCourse(bundle) {
  return stableStringify(parseCourse(bundle));
}

function bundleOps(bundle) {
  const { id } = bundle.course;
  const ops = [
    { op: 'put', store: 'meta', key: courseKey(id, RECORD.course), value: bundle.course },
    { op: 'put', store: 'sources', key: courseKey(id, RECORD.source), value: bundle.source },
  ];
  if (bundle.outline) ops.push({ op: 'put', store: 'outlines', key: courseKey(id, RECORD.outline), value: bundle.outline });
  for (const [name, lesson] of Object.entries(bundle.lessons)) ops.push({ op: 'put', store: 'lessons', key: courseKey(id, name), value: lesson });
  for (const [name, record] of Object.entries(bundle.ext)) ops.push({ op: 'put', store: 'ext', key: courseKey(id, name), value: record });
  if (bundle.ledger) ops.push({ op: 'put', store: 'ledger', key: courseKey(id, RECORD.ledger), value: bundle.ledger });
  return ops;
}

const wipeOps = (id, stores) => stores.map((store) => ({ op: 'delete-prefix', store, prefix: courseKey(id) }));

/**
 * Stores a whole course in one transaction, replacing its source, outline, lessons and ext
 * records. The ledger is replaced only when the bundle carries one; other meta records of the
 * course (anything the app keeps under courseKey(id, ...)) are left alone.
 * @param {{ batch: Function }} db
 * @param {Omit<CourseBundle, 'format'> & { format?: string }} bundle
 * @returns {Promise<string>} the course id
 */
export async function saveCourse(db, bundle) {
  const clean = parseCourse({ ...bundle, format: COURSE_FORMAT });
  await db.batch([...wipeOps(clean.course.id, CONTENT_STORES), ...bundleOps(clean)]);
  return clean.course.id;
}

/** @returns {Promise<Array<{ id:string, [k:string]:any }>>} the meta record of every stored course, sorted by id */
export async function listCourses(db) {
  const entries = await db.entries('meta');
  return entries
    .filter(([key, value]) => !key.startsWith('@') && key.endsWith(`/${RECORD.course}`) && isPlain(value) && isCourseId(value.id))
    .map(([, value]) => value)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** @returns {Promise<{ id:string, [k:string]:any }|undefined>} */
export function getCourseMeta(db, id) {
  return db.get('meta', courseKey(id, RECORD.course));
}

/** Creates or replaces the meta record of a course. */
export async function putCourseMeta(db, course) {
  if (!isPlain(course) || !isCourseId(course.id)) throw invalid('The course needs a valid id', 'course.id');
  await db.put('meta', courseKey(course.id, RECORD.course), course);
}

/** @returns {Promise<object|undefined>} the SourceDoc */
export const getSource = (db, id) => db.get('sources', courseKey(id, RECORD.source));
export const putSource = (db, id, source) => db.put('sources', courseKey(id, RECORD.source), source);
/** @returns {Promise<object|undefined>} the Outline */
export const getOutline = (db, id) => db.get('outlines', courseKey(id, RECORD.outline));
export const putOutline = (db, id, outline) => db.put('outlines', courseKey(id, RECORD.outline), outline);

function recordName(name) {
  if (!isRecordName(name)) throw new StoreError('bad-key', `Not a usable record id: ${JSON.stringify(name)}`);
  return name;
}

/** @returns {Promise<object|undefined>} the lesson stored under `lessonId` (a unit id, or "capstone") */
export const getLesson = (db, id, lessonId) => db.get('lessons', courseKey(id, recordName(lessonId)));
export const putLesson = (db, id, lessonId, lesson) => db.put('lessons', courseKey(id, recordName(lessonId)), lesson);
export const getExt = (db, id, extId) => db.get('ext', courseKey(id, recordName(extId)));
export const putExt = (db, id, extId, record) => db.put('ext', courseKey(id, recordName(extId)), record);

async function recordsOf(db, store, id) {
  const prefix = courseKey(id);
  const entries = await db.entries(store, prefix);
  return Object.fromEntries(entries.map(([key, value]) => [key.slice(prefix.length), value]));
}

/** @returns {Promise<Record<string, object>>} every stored lesson of the course, by lesson id */
export const listLessons = (db, id) => recordsOf(db, 'lessons', id);
/** @returns {Promise<Record<string, any>>} every stored ext record of the course, by ext id */
export const listExt = (db, id) => recordsOf(db, 'ext', id);

/**
 * Removes a course and everything stored under it, in one transaction.
 * @returns {Promise<void>}
 */
export async function deleteCourse(db, id) {
  await db.batch(wipeOps(id, COURSE_STORES));
}

/**
 * Gathers one course into a bundle.
 * @param {{ get: Function, entries: Function }} db
 * @param {string} id
 * @param {{ ledger?: boolean }} [options] pass `ledger:false` to leave the learner's ledger out (for sharing)
 * @returns {Promise<CourseBundle>}
 * @throws {StoreError} not-found when the course or its SourceDoc is missing
 */
export async function exportCourse(db, id, { ledger = true } = {}) {
  const [course, source, outline, lessons, ext, storedLedger] = await Promise.all([
    getCourseMeta(db, id), getSource(db, id), getOutline(db, id), listLessons(db, id), listExt(db, id),
    ledger ? db.get('ledger', courseKey(id, RECORD.ledger)) : undefined,
  ]);
  if (!course) throw new StoreError('not-found', `No course ${JSON.stringify(id)} is stored`);
  if (!source) throw new StoreError('not-found', `Course ${JSON.stringify(id)} has no SourceDoc, so it cannot be exported`);
  return parseCourse({ format: COURSE_FORMAT, course, source, outline: outline ?? null, lessons, ext, ledger: storedLedger ?? null });
}

/** @returns {Promise<string>} the text of the course file */
export async function exportCourseJson(db, id, options) {
  return stableStringify(await exportCourse(db, id, options));
}

/** What an imported record says in place of the adapter that fetched it. */
export const IMPORTED_SOURCE = 'a course file (not fetched or checked on this device)';

/** Fields by which a record asserts that it was fetched and checked. */
const VOUCHING = Object.freeze(['source', 'retrievedAt', 'retrieved', 'fetchedAt', 'fetched', 'accessed', 'verified', 'checks']);

/**
 * An external record as it is kept after coming in with a course file. A record is evidence only
 * because an adapter on this device fetched it; a file can say anything. So what the record says
 * about its own fetching and checking is moved aside under `claimed`, its checks are reset, and
 * it is marked `imported`. The title, authors and the rest stay, so the reader can look it up;
 * fetching it again through an adapter replaces it with a checked record.
 * @param {unknown} record
 * @returns {unknown}
 */
export function asImported(record) {
  if (!isPlain(record)) return record;
  const kept = Object.fromEntries(Object.entries(record).filter(([name]) => !VOUCHING.includes(name) && name !== 'claimed' && name !== 'imported'));
  const said = isPlain(record.claimed) && record.imported === true ? record.claimed : Object.fromEntries(VOUCHING.filter((name) => Object.hasOwn(record, name)).map((name) => [name, record[name]]));
  return { ...kept, imported: true, source: IMPORTED_SOURCE, checks: { resolved: false, titleMatch: null, retracted: false }, claimed: said };
}

async function freeId(db, id) {
  for (let n = 2; n < 1000; n += 1) {
    const candidate = `${id.slice(0, 120)}-${n}`;
    if (!(await getCourseMeta(db, candidate))) return candidate;
  }
  throw new StoreError('conflict', `Too many copies of course ${JSON.stringify(id)}`);
}

/**
 * Stores a course from a bundle or from the text of an exported file, in one transaction.
 * @param {{ get: Function, batch: Function }} db
 * @param {unknown} input
 * @param {{ onConflict?: 'reject'|'replace'|'copy' }} [options] what to do when the id is taken:
 *   reject (default), replace the stored course, or store the file as a copy under a new id.
 *   On replace, a file without a ledger leaves the stored ledger in place.
 * @returns {Promise<{ id:string, replaced:boolean, copiedFrom:string|null }>}
 * @throws {StoreError} invalid | conflict | quota | ...
 */
export async function importCourse(db, input, { onConflict = 'reject' } = {}) {
  if (!['reject', 'replace', 'copy'].includes(onConflict)) throw invalid(`Unknown onConflict: ${JSON.stringify(onConflict)}`);
  const parsed = parseCourse(input);
  const bundle = { ...parsed, ext: Object.fromEntries(Object.entries(parsed.ext).map(([name, record]) => [name, asImported(record)])) };
  const original = bundle.course.id;
  const exists = (await getCourseMeta(db, original)) !== undefined;
  if (exists && onConflict === 'reject') {
    throw new StoreError('conflict', `A course with id ${JSON.stringify(original)} is already stored`);
  }
  let target = bundle;
  if (exists && onConflict === 'copy') {
    const id = await freeId(db, original);
    target = { ...bundle, course: { ...bundle.course, id }, ledger: bundle.ledger && { ...bundle.ledger, course: id } };
  }
  await saveCourse(db, target);
  return { id: target.course.id, replaced: exists && onConflict === 'replace', copiedFrom: target === bundle ? null : original };
}
