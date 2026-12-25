/**
 * First run: stand the example courses on the table. They are ordinary course files fetched from
 * examples/courses and stored through the same import path as a file the learner picks, so they
 * are parsed and checked like any stranger's data.
 */
import { messageOf } from './dom.js';

const INDEX_URL = './examples/courses/index.json';
const FLAG = 'seeded';

export function entriesOf(index) {
  // the showcase courses, then the samples (a Russian lesson) after them on the table
  const list = Array.isArray(index) ? index : [...(Array.isArray(index?.courses) ? index.courses : []), ...(Array.isArray(index?.samples) ? index.samples : [])];
  return list.map((item) => (typeof item === 'string' ? { file: item } : item)).filter((item) => item && typeof item.file === 'string' && /^[A-Za-z0-9._-]+\.json$/.test(item.file));
}

/**
 * Seed the library once. Does nothing when it was seeded before (so a deleted example stays
 * deleted) or when the examples are not there to fetch (then it tries again next time).
 * @param {object} app the app context
 * @returns {Promise<{ added: string[], skipped: string[], missing: boolean, faults: string[] }>}
 */
export async function seedExamples(app) {
  const result = { added: [], skipped: [], missing: false, faults: [] };
  if (await app.getFlag(FLAG)) return result;
  let entries;
  try {
    const res = await fetch(INDEX_URL, { cache: 'no-store' });
    if (!res.ok) return { ...result, missing: true };
    entries = entriesOf(await res.json());
  } catch {
    return { ...result, missing: true };
  }
  for (const [order, entry] of entries.entries()) {
    try {
      const res = await fetch(`./examples/courses/${entry.file}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${entry.file} answered ${res.status}`);
      const { id } = await app.importCourse(await res.text(), { onConflict: 'reject' });
      await app.patchCourse(id, { example: true, origin: 'example', order, added: Date.now() });
      result.added.push(id);
    } catch (err) {
      if (err && err.code === 'conflict') result.skipped.push(entry.file);
      else result.faults.push(`${entry.file}: ${messageOf(err)}`);
    }
  }
  if (entries.length > 0) await app.setFlag(FLAG, { at: Date.now(), ids: result.added });
  return result;
}
