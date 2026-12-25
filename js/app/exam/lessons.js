// The lessons the exam page reads: a fixed list (no address comes from stored or fetched text), each loaded,
// checked by its own pattern (`loadFaults`), hosted and catalogued by its pattern (`catalogOf`). A lesson
// that cannot be loaded or breaks its own rules is left out and named on the page, never quietly used.
import { hostedLesson, loadFaults, patternOf } from '../../arche/index.js';

export const EXAM_LESSONS = Object.freeze([
  's1-thylakoid', 's2-sampling', 's7-b1-romanov', 's7-b2-igneous', 's7-b3-tqmp', 's7-b4-carbon', 's7-b5-wordsworth', 's7-b6-ppe', 's7-a11-ocean',
]);

const urlOf = (id) => new URL(`../../../examples/slices/${id}.lesson.json`, import.meta.url);

/** @returns {Promise<{ lessons: { id: string, lesson: object, entries: object[] }[], missing: { id: string, reason: string }[] }>} */
export async function loadExamLessons(ids = EXAM_LESSONS) {
  const lessons = [];
  const missing = [];
  for (const id of ids) {
    try {
      const response = await fetch(urlOf(id));
      if (!response.ok) { missing.push({ id, reason: `not found (${response.status})` }); continue; }
      const raw = await response.json();
      if (raw?.id !== id) { missing.push({ id, reason: 'its id does not match' }); continue; }
      const faults = loadFaults(raw);
      if (faults.length) { missing.push({ id, reason: `${faults.length} faults` }); continue; }
      const lesson = hostedLesson(raw);
      lessons.push(Object.freeze({ id, lesson, entries: patternOf(raw).catalogOf(lesson) }));
    } catch (e) {
      missing.push({ id, reason: String(e?.message ?? e).slice(0, 120) });
    }
  }
  return { lessons, missing };
}

/** A lesson's title in a language: its own, else English, else its id. */
export const titleOf = (l, lang) => {
  const s = l.lesson.strings ?? {};
  const t = l.lesson.title;
  return s[lang]?.title ?? (typeof t === 'object' ? t?.[lang] ?? t?.en : null) ?? s.en?.title ?? l.id;
};
