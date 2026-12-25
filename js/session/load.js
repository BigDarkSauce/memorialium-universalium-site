// What the session page loads before it can ask anything: the lessons with their catalogues (a fixed list,
// so no address comes from stored or fetched text) and the atlas (stills and short sentences; the page asks
// without pictures where it cannot be loaded).
import { validateLesson } from '../core/lesson2/index.js';
import { catalogOf as chainCatalog } from '../arche/a1-chain-barrier/items.js';
import { catalogOf as samplingCatalog } from '../arche/a7-sampling/items.js';

export const LESSONS = Object.freeze([
  { id: 's1-thylakoid', url: new URL('../../examples/slices/s1-thylakoid.lesson.json', import.meta.url), page: './s1.html', catalog: chainCatalog },
  { id: 's2-sampling', url: new URL('../../examples/slices/s2-sampling.lesson.json', import.meta.url), page: './s2.html', catalog: samplingCatalog },
]);
const ATLAS_URL = new URL('../../examples/slices/s3-atlas.json', import.meta.url);
const list = (v) => (Array.isArray(v) ? v : []);

export async function loadLessons() {
  const out = [];
  for (const l of LESSONS) {
    const response = await fetch(l.url);
    if (!response.ok) throw new Error(`a lesson could not be loaded (${response.status})`);
    const lesson = await response.json();
    const faults = validateLesson(lesson);
    if (faults.length || lesson.id !== l.id) throw new Error(`the lesson ${l.id} breaks its own rules`);
    out.push({ ...l, lesson, entries: l.catalog(lesson) });
  }
  return out;
}

/** The atlas: where each reasoning node's still is, and the short sentence of each relation. */
export async function loadAtlas() {
  const stills = new Map();
  try {
    const response = await fetch(ATLAS_URL);
    if (!response.ok) return { atlas: null, stills };
    const atlas = await response.json();
    for (const n of list(atlas.nodes)) if (n?.zoom === 'lesson' && typeof n.still === 'string') stills.set(`${n.lesson}/${n.ref}`, n.still);
    return { atlas, stills };
  } catch { return { atlas: null, stills }; }
}
