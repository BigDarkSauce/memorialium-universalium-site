/**
 * Library files in and out of the hall: a course or a whole library file (mu-library/1) shelved
 * (its bookcases first, then every course on its own), the library written to one file, the
 * examples shelved again. Nothing here draws; hall/index.js redraws afterwards. What it says back
 * is in the hall's words (hall/words.js).
 */
import { addShelf, TABLE_ID } from '../model/library.js';
import { readImport, libraryBundle, LIBRARY_FORMAT } from '../model/hall.js';
import { download } from '../dom.js';
import { slug } from '../hub-list.js';
import { seedExamples } from '../seed.js';

/**
 * Shelve a course or a library file.
 * @returns {Promise<{ id: string|null, text: string }>} the course shelved (the hall selects it), or what was done
 */
export async function importInto(app, file, { library, hall, words }) {
  const data = readImport(JSON.parse(await file.text()));
  if (data.kind === 'unknown') throw new Error(data.why);
  if (data.kind === 'lesson') throw new Error(words.port.lessonAlone);
  if (data.kind === 'course') {
    const { id } = await app.importCourse(data.course, { onConflict: 'copy' });
    await app.patchCourse(id, { added: Date.now(), example: false });
    return { id, text: '' };
  }
  const n = await shelveLibrary(app, data, library, hall);
  return { id: null, text: words.port.imported(n) };
}

/** Write the library, or only its scrolls marked visible (without their ledgers), to one file. @returns {Promise<string>} */
export async function exportLibraryFile(app, volumes, { library, hall, onlyVisible, words }) {
  const picked = volumes.filter((v) => !v.broken && (!onlyVisible || v.visibility === 'visible'));
  const bundles = [];
  for (const v of picked) bundles.push(await app.exportCourse(v.id, { ledger: !onlyVisible }));
  download(`${slug(app.saves.current.name)}.library.json`, JSON.stringify(libraryBundle(library, hall, bundles)));
  return words.port.written(bundles.length, LIBRARY_FORMAT);
}

/** Shelve the example courses again. @returns {Promise<string>} */
export async function reseedExamples(app, words) {
  await app.db.delete('meta', '@seeded');
  const r = await seedExamples(app);
  return r.missing ? words.port.noExamples : words.port.reseeded(r.added.length, r.skipped.length);
}

/**
 * @param {object} app the app context
 * @param {{ library: { collections: object[] }, hall: { cases: object }, courses: object[] }} data from model/hall.js readImport
 * @param {{ collections: object[] }} library the library as it stands
 * @param {{ cases: object }} hall the hall as it stands
 * @returns {Promise<number>} how many courses were shelved
 */
export async function shelveLibrary(app, data, library, hall) {
  // a library: its shelves are added (a name already here is reused), then every course, each on its shelf
  let lib = library;
  const cases = { ...hall.cases };
  const shelfId = new Map();
  for (const c of data.library.collections) {
    const same = lib.collections.find((x) => x.name.toLowerCase() === String(c.name ?? '').toLowerCase());
    if (same) { shelfId.set(c.id, same.id); continue; }
    try { const made = addShelf(lib, c.name); lib = made.library; shelfId.set(c.id, made.id); if (data.hall.cases[c.id]) cases[made.id] = { ...data.hall.cases[c.id], at: null }; } catch { /* a shelf that cannot be made leaves its scrolls on the table */ }
  }
  await app.saveLibrary(lib);
  await app.saveHall({ cases });
  let n = 0;
  for (const bundle of data.courses) {
    const { id } = await app.importCourse(bundle, { onConflict: 'copy' });
    const meta = bundle.course ?? {};
    await app.patchCourse(id, { collection: shelfId.get(meta.collection) ?? TABLE_ID, added: Date.now(), example: false });
    n += 1;
  }
  return n;
}
