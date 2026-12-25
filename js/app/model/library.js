/**
 * The library as plain data. Only two things are stored: the shelves the learner named
 * (`{ collections:[{ id, name }] }` in app meta) and, on each course, which shelf it stands on and
 * in what order (`course.collection`, `course.order`). The arrangement is computed from that data
 * every time; no coordinates are ever stored. Pure: no DOM, no storage.
 */
import { unitSummaries, transferAccuracy, lastPlace } from '../../core/store/ledger-views.js';
import { bodyOutline } from './chart.js';

export const TABLE_ID = '';
export const TABLE_NAME = 'On the table';
const MAX_SHELVES = 40;
const MAX_NAME = 60;

/** @typedef {{ collections: Array<{ id: string, name: string }> }} Library */

const fail = (message) => { throw new RangeError(`library: ${message}`); };

/**
 * A clean library from whatever was stored.
 * @param {unknown} raw
 * @returns {Library}
 */
export function readLibrary(raw) {
  const list = raw && typeof raw === 'object' && Array.isArray(raw.collections) ? raw.collections : [];
  const seen = new Set();
  const collections = [];
  for (const item of list) {
    if (!item || typeof item.id !== 'string' || item.id === TABLE_ID || seen.has(item.id) || typeof item.name !== 'string') continue;
    const name = item.name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
    if (!name) continue;
    seen.add(item.id);
    collections.push({ id: item.id, name });
    if (collections.length >= MAX_SHELVES) break;
  }
  return { collections };
}

function cleanName(name, library, except) {
  const clean = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
  if (!clean) fail('a shelf needs a name');
  if (library.collections.some((c) => c.id !== except && c.name.toLowerCase() === clean.toLowerCase())) fail(`there is already a shelf named "${clean}"`);
  return clean;
}

/**
 * @param {Library} library
 * @param {string} name
 * @returns {{ library: Library, id: string }}
 */
export function addShelf(library, name) {
  if (library.collections.length >= MAX_SHELVES) fail(`a library holds at most ${MAX_SHELVES} shelves`);
  const clean = cleanName(name, library, null);
  let n = library.collections.length + 1;
  while (library.collections.some((c) => c.id === `s${n}`)) n += 1;
  return { library: { collections: [...library.collections, { id: `s${n}`, name: clean }] }, id: `s${n}` };
}

/** @param {Library} library @param {string} id @param {string} name @returns {Library} */
export function renameShelf(library, id, name) {
  if (!library.collections.some((c) => c.id === id)) fail(`no shelf "${id}"`);
  const clean = cleanName(name, library, id);
  return { collections: library.collections.map((c) => (c.id === id ? { ...c, name: clean } : c)) };
}

/** Remove a shelf; its volumes return to the table (arrange treats an unknown shelf as the table). */
export function removeShelf(library, id) {
  return { collections: library.collections.filter((c) => c.id !== id) };
}

/**
 * Facts shown on a volume.
 * @param {{ id: string, title?: string }} course the course meta record
 * @param {object|null} outline
 * @param {{ events: object[] }|null} ledger
 * @param {string[]} [lessonIds] ids of the lessons already authored
 * @returns {{ units: number, chapters: number, authored: number, touched: number, revealed: number, transferPassed: number,
 *   transferRate: number|null, share: number, state: string, hasCapstone: boolean, last: { unit: string, step: string|null }|null }}
 */
export function volumeFacts(course, outline, ledger, lessonIds = []) {
  const body = bodyOutline(outline);   // front and back matter is not counted as something to study
  const unitIds = (body?.chapters ?? []).flatMap((ch) => (ch.units ?? []).map((u) => u.id));
  const book = ledger ?? { events: [] };
  const summaries = unitSummaries(book, unitIds);
  let touched = 0;
  let revealed = 0;
  let passed = 0;
  for (const id of unitIds) {
    const s = summaries.get(id);
    if (s.state !== 'untouched') touched += 1;
    if (s.revealed) revealed += 1;
    if (s.transferPassed) passed += 1;
  }
  const authored = lessonIds.filter((id) => unitIds.includes(id)).length;
  const state = unitIds.length === 0 ? 'untouched' : passed === unitIds.length ? 'transfer-passed' : revealed > 0 ? 'revealed' : touched > 0 ? 'predicted' : 'untouched';
  return {
    units: unitIds.length, chapters: body?.chapters?.length ?? 0, authored, touched, revealed, transferPassed: passed,
    transferRate: transferAccuracy(book).rate, share: unitIds.length ? revealed / unitIds.length : 0, state,
    hasCapstone: lessonIds.includes('capstone'), last: lastPlace(book),
  };
}

/** Words for a volume's state. @param {string} state @returns {string} */
export function stateWords(state) {
  return { untouched: 'not started', predicted: 'begun', revealed: 'in progress', 'boundary-seen': 'in progress', 'transfer-passed': 'complete' }[state] ?? 'not started';
}

/**
 * Compute the arrangement: the table first, then each named shelf in the learner's order, each
 * with its volumes in order. A course whose shelf no longer exists stands on the table.
 * @template {{ id: string, title?: string, collection?: string|null, order?: number, added?: number }} C
 * @param {C[]} courses
 * @param {Library} library
 * @returns {Array<{ id: string, name: string, removable: boolean, volumes: C[] }>}
 */
export function arrange(courses, library) {
  const known = new Set(library.collections.map((c) => c.id));
  const shelves = [{ id: TABLE_ID, name: TABLE_NAME, removable: false, volumes: [] }, ...library.collections.map((c) => ({ id: c.id, name: c.name, removable: true, volumes: [] }))];
  const byId = new Map(shelves.map((s) => [s.id, s]));
  for (const course of courses) {
    const shelf = typeof course.collection === 'string' && known.has(course.collection) ? course.collection : TABLE_ID;
    byId.get(shelf).volumes.push(course);
  }
  const key = (c) => [Number.isFinite(c.order) ? c.order : Infinity, Number.isFinite(c.added) ? c.added : 0, String(c.title ?? ''), c.id];
  const compare = (a, b) => { const ka = key(a); const kb = key(b); for (let i = 0; i < ka.length; i += 1) { if (ka[i] < kb[i]) return -1; if (ka[i] > kb[i]) return 1; } return 0; };
  for (const shelf of shelves) shelf.volumes.sort(compare);
  return shelves;
}

/**
 * Stand a volume on a shelf, at the end.
 * @param {Array<{ id: string, collection?: string|null, order?: number }>} courses every course meta record
 * @param {string} courseId
 * @param {string} shelfId a shelf id, or TABLE_ID
 * @returns {{ id: string, collection: string, order: number }} the fields to merge into that course's meta record
 */
export function placeOnShelf(courses, courseId, shelfId) {
  if (!courses.some((c) => c.id === courseId)) fail(`no volume "${courseId}"`);
  const last = Math.max(-1, ...courses.filter((c) => c.id !== courseId && (c.collection ?? TABLE_ID) === shelfId).map((c) => (Number.isFinite(c.order) ? c.order : -1)));
  return { id: courseId, collection: shelfId, order: last + 1 };
}

/**
 * The volume to continue with: the one whose ledger was written to last.
 * @param {Array<{ id: string, facts: { last: { unit: string, step: string|null, at?: number|null }|null } }>} volumes
 * @returns {{ id: string, unit: string, step: string|null }|null}
 */
export function continueTarget(volumes) {
  let best = null;
  for (const v of volumes) {
    if (!v.facts?.last) continue;
    const at = v.facts.last.at ?? 0;
    if (!best || at > best.at) best = { id: v.id, unit: v.facts.last.unit, step: v.facts.last.step, at };
  }
  return best ? { id: best.id, unit: best.unit, step: best.step } : null;
}
