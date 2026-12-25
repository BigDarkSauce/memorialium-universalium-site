// A compiled course (mu-course/2): the source's identity, its chapters and units as compiled, and the
// cost of compiling. Units are lessons (a pattern's mu-lesson/2), readings (a rung of the ladder) or
// matter (not taught). Pure: the tool supplies the clock reading and the provider's name.
import { validateReading } from '../../arche/_fallback/index.js';

export const COURSE_FORMAT = 'mu-course/2';

/**
 * @param {{ doc: object, outline: object, results: object[], cost: object, meta: { model: string, provider: string, compiled: string, prompts: Record<string, number>, licence?: string, url?: string } }} input
 */
export function assembleCourse({ doc, outline, results, cost, meta }) {
  const byId = new Map(results.map((r) => [r.id, r]));
  const chapters = outline.chapters.map((c) => ({ id: c.id, title: c.title, units: c.units.map((u) => byId.get(u.id)).filter(Boolean) }));
  const units = results.length;
  const count = (pred) => results.filter(pred).length;
  return {
    format: COURSE_FORMAT,
    source: { name: doc.name, kind: doc.kind, hash: doc.hash, blocks: doc.blocks.length, licence: meta.licence ?? null, url: meta.url ?? null, attribution: meta.attribution ?? null },
    compiled: { at: meta.compiled, provider: meta.provider, model: meta.model, prompts: meta.prompts },
    summary: {
      units,
      lessons: count((r) => r.kind === 'lesson'),
      matter: count((r) => r.kind === 'matter'),
      rungs: Object.fromEntries(['L1', 'L2', 'L3', 'L4'].map((g) => [g, count((r) => r.kind === 'reading' && r.rung === g)])),
      chosen: Object.fromEntries(['A1', 'A7', 'fallback'].map((p) => [p, count((r) => r.choice?.id === p)])),
    },
    chapters,
    cost,
  };
}

/** Every reading re-checked against the source, as a page would on load. */
export function courseFaults(course, blocks) {
  const out = [];
  for (const ch of course.chapters) for (const u of ch.units) if (u.kind === 'reading') for (const f of validateReading(u, blocks)) out.push({ ...f, unit: u.id });
  return out;
}
