// validateCourse: every lesson of a course against its SourceDoc, plus the capstone rule.
// A course is the bundle the store exports (mu-course/1):
//   { format, course: { id, ... }, source, outline, lessons: { <unitId>: Lesson, capstone: Lesson }, ext: { <extId>: record } }
// `lessons` may also be a list, and the capstone may sit at `course.capstone`.

import { COURSE_FORMAT } from './schema.js';
import { faultAt, isPlainObject, pathText } from './shape.js';
import { validateLesson } from './validate.js';
import { teachableUnits } from './units.js';

const list = (v) => (Array.isArray(v) ? v : []);

function lessonEntries(course) {
  if (Array.isArray(course.lessons)) return course.lessons.map((lesson, i) => ({ at: ['lessons', i], key: null, lesson }));
  if (isPlainObject(course.lessons)) return Object.keys(course.lessons).map((key) => ({ at: ['lessons', key], key, lesson: course.lessons[key] }));
  return [];
}

/** The instrument most steps show (the first wins a tie). */
function mainInstrument(lesson) {
  const counts = new Map();
  for (const step of list(lesson.steps)) { const ref = step?.show?.ref; if (typeof ref === 'string') counts.set(ref, (counts.get(ref) ?? 0) + 1); }
  let best = null;
  list(lesson.instruments).forEach((inst, index) => {
    if (!isPlainObject(inst)) return;
    const n = counts.get(inst.id) ?? 0;
    if (best === null || n > best.n) best = { inst, index, n };
  });
  return best;
}

/** The capstone ties the course together: one statechart whose every element names its units. */
function checkCapstone(lesson, at, units, needed, faults) {
  const main = mainInstrument(lesson);
  if (!main || main.inst.kind !== 'statechart') {
    faults.push(faultAt([...at, 'instruments'], 'capstone-main', `The capstone's main instrument must be a statechart; it is ${main ? `a ${main.inst.kind}` : 'missing'}`));
    return;
  }
  const here = [...at, 'instruments', main.index];
  const carriers = new Map(); // unit -> ids of the elements that name it
  const origin = (item, field, where) => {
    const from = item?.[field];
    if (!Array.isArray(from) || from.length === 0) { faults.push(faultAt([...where, field], 'capstone-origin', `"${item?.id}" must list the units it comes from in "${field}"`)); return; }
    from.forEach((u, k) => {
      if (units && !units.has(u)) faults.push(faultAt([...where, field, k], 'unit-unknown', `"${item.id}" names unit "${u}", which is not in the outline`));
      else carriers.set(u, [...(carriers.get(u) ?? []), item.id]);
    });
  };
  list(main.inst.nodes).forEach((n, i) => origin(n, 'from', [...here, 'nodes', i]));
  list(main.inst.edges).forEach((e, i) => origin(e, 'units', [...here, 'edges', i]));
  const wanted = needed ?? units;
  const missing = wanted ? [...wanted].filter((u) => !carriers.has(u)) : [];
  if (missing.length > 0) faults.push(faultAt(here, 'capstone-coverage', `The capstone leaves out ${missing.length === 1 ? 'unit' : 'units'} ${missing.map((u) => `"${u}"`).join(', ')}; every unit of the course must appear on a state or a transition`));
  // tying units together means spreading them over the chart, not listing them on one element
  const alone = new Map();
  for (const [u, ids] of carriers) { const only = new Set(ids); if (only.size === 1) alone.set(ids[0], [...(alone.get(ids[0]) ?? []), u]); }
  const elements = list(main.inst.nodes).length + list(main.inst.edges).length;
  for (const [id, mine] of alone) {
    if (carriers.size >= LUMP_MIN_UNITS && elements >= LUMP_MIN_UNITS && mine.length > Math.max(2, Math.ceil(carriers.size / 2))) {
      faults.push(faultAt(here, 'capstone-lumped', `"${id}" alone carries ${mine.length} of the ${carriers.size} units (${mine.slice(0, 6).map((u) => `"${u}"`).join(', ')}${mine.length > 6 ? ', …' : ''}), and nothing else on the chart names them. Give each unit the state or transition that stands for it`));
    }
  }
}

const LUMP_MIN_UNITS = 4;

/**
 * Validate a whole course.
 * @param {unknown} course a mu-course/1 bundle
 * @param {object} [source] the SourceDoc; defaults to course.source
 * @param {{ requireCapstone?: boolean, bound?: number, props?: Record<string, object> | string[] }} [opts] requireCapstone defaults to true; props: the scene props that are built
 * @returns {{ ok: boolean, faults: import('./shape.js').Fault[] }} fault paths start at the course root
 */
export function validateCourse(course, source, opts = {}) {
  const faults = [];
  if (!isPlainObject(course)) return { ok: false, faults: [faultAt([], 'type', 'A course must be an object')] };
  if (course.format !== COURSE_FORMAT) faults.push(faultAt(['format'], 'const', `format must be ${JSON.stringify(COURSE_FORMAT)}, got ${JSON.stringify(course.format)}`, { op: 'set', at: ['format'], value: COURSE_FORMAT }));
  const doc = source ?? course.source;
  if (!isPlainObject(doc) || !Array.isArray(doc.blocks)) faults.push(faultAt(['source'], 'source-missing', 'No SourceDoc with blocks was supplied, so no quote can be verified'));
  else if (isPlainObject(course.source) && source && typeof course.source.hash === 'string' && typeof source.hash === 'string' && course.source.hash !== source.hash) {
    faults.push(faultAt(['source', 'hash'], 'source-mismatch', 'The course was authored against a different document (the hashes differ)'));
  }
  const outline = isPlainObject(course.outline) ? course.outline : null;
  if (!outline || !Array.isArray(outline.chapters)) faults.push(faultAt(['outline'], 'outline-missing', 'The course has no outline with chapters'));
  const units = outline && Array.isArray(outline.chapters) ? new Set(outline.chapters.flatMap((c) => list(c?.units).map((u) => u?.id)).filter((u) => typeof u === 'string')) : null;
  const ext = Array.isArray(course.ext) ? course.ext.map((r) => r?.id).filter((x) => typeof x === 'string') : isPlainObject(course.ext) ? Object.keys(course.ext) : [];
  const ctx = { source: isPlainObject(doc) ? doc : undefined, outline: outline ?? undefined, ext, bound: opts.bound, ...(opts.props ? { props: opts.props } : {}) };

  const entries = lessonEntries(course);
  const capstoneEntry = isPlainObject(course.capstone) ? { at: ['capstone'], key: 'capstone', lesson: course.capstone } : entries.find((e) => e.key === 'capstone' || e.lesson?.unit === 'capstone');
  const seenIds = new Map();
  const seenUnits = new Map();
  for (const entry of [...entries.filter((e) => e !== capstoneEntry), ...(capstoneEntry ? [capstoneEntry] : [])]) {
    const isCapstone = entry === capstoneEntry;
    const prefix = pathText(entry.at);
    const result = validateLesson(entry.lesson, { ...ctx, capstone: isCapstone });
    for (const f of result.faults) {
      const moved = { ...f, path: f.path === '' ? prefix : `${prefix}.${f.path}` };
      if (f.fix) moved.fix = { ...f.fix, at: [...entry.at, ...f.fix.at] };
      faults.push(moved);
    }
    if (!isPlainObject(entry.lesson)) continue;
    const { id, unit } = entry.lesson;
    if (typeof id === 'string') { if (seenIds.has(id)) faults.push(faultAt([...entry.at, 'id'], 'id-duplicate', `Lesson id "${id}" is also used by ${seenIds.get(id)}`)); else seenIds.set(id, prefix); }
    if (!isCapstone && typeof unit === 'string') { if (seenUnits.has(unit)) faults.push(faultAt([...entry.at, 'unit'], 'unit-duplicate', `Unit "${unit}" already has a lesson at ${seenUnits.get(unit)}`)); else seenUnits.set(unit, prefix); }
    if (entry.key !== null && !isCapstone && typeof unit === 'string' && entry.key !== unit) faults.push(faultAt([...entry.at, 'unit'], 'lesson-key', `Lesson stored under "${entry.key}" says its unit is "${unit}"`));
    if (isCapstone) checkCapstone(entry.lesson, entry.at, units, outline ? new Set(teachableUnits(outline).map((u) => u.id)) : null, faults);
  }
  if (entries.length === 0 && !capstoneEntry) faults.push(faultAt(['lessons'], 'empty', 'The course has no lessons'));
  if (!capstoneEntry && opts.requireCapstone !== false) faults.push(faultAt(['capstone'], 'capstone-missing', 'The course has no capstone lesson (lessons.capstone)'));
  return { ok: faults.length === 0, faults };
}
