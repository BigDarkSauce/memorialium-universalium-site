/**
 * Looking outside the document, on the learner's request only. A lesson carries search intents
 * (a kind and a query); the sources module turns them into records fetched from public catalogues.
 * Every title, author, link and date shown afterwards comes from such a record, never from a
 * model. Nothing is sent anywhere until the learner presses the button, and what will be sent (the
 * queries) is shown beside it.
 */
import { isRecordName } from '../core/store/keys.js';

/**
 * What a lookup would send.
 * @param {object} lesson
 * @returns {Array<{ kind: string, query: string }>}
 */
export function intentsOf(lesson) {
  return (Array.isArray(lesson?.intents) ? lesson.intents : []).filter((i) => i && typeof i.query === 'string' && i.query.trim() !== '');
}

function unitBlocks(held, unit) {
  for (const chapter of held.outline.chapters) for (const u of chapter.units) if (u.id === unit) return held.source.blocks.slice(u.from, u.to);
  return [];
}

/**
 * Fetch outside records for a lesson and keep them with the course.
 * @param {object} app the app context
 * @param {{ course: object, source: object, outline: object }} held
 * @param {string} unit unit id, or "capstone"
 * @param {object} lesson
 * @param {AbortSignal} [signal]
 * @returns {Promise<{ ids: string[], found: number, lanes: string[], skipped: number }>}
 * @throws {Error} with a message for the page when the sources module is missing or fails
 */
export async function lookOutside(app, held, unit, lesson, signal) {
  const { mod, error, what } = await app.optional('sources');
  if (!mod || typeof mod.ground !== 'function') throw new Error(`${what} is not part of this copy yet${error ? ` (${error})` : ''}.`);
  const result = await mod.ground({
    intents: intentsOf(lesson), blocks: unitBlocks(held, unit), retrievedAt: new Date().toISOString(),
    lang: held.source.lang === 'ru' ? 'ru' : 'en', signal,
  });
  const records = (Array.isArray(result) ? result : result?.records ?? []).filter((r) => r && isRecordName(r.id) && typeof r.title === 'string');
  const ids = records.length ? await app.keepRecords(held.course.id, unit, records) : await app.lookupsOf(held.course.id, unit);
  const lanes = Object.entries(result?.lanes ?? {}).filter(([, lane]) => lane && lane.ok === false).map(([name, lane]) => `${name}: ${lane.error ?? 'failed'}`);
  return { ids, found: records.length, lanes, skipped: Array.isArray(result?.skipped) ? result.skipped.length : 0 };
}
