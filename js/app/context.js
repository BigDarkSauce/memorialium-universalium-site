/**
 * The app's shared context: storage, settings, the API key held for this session, and the
 * modules that may or may not be present yet (plates, stage, author, sources, pdf.js). Views get
 * one `app` object and never reach for globals.
 */
import {
  openDbOrMemory, createMemoryIDB, appKey, courseKey, listCourses, getCourseMeta, putCourseMeta, getSource, getOutline, listLessons, listExt,
  getLesson, putLesson, putExt, importCourse, exportCourse, exportCourseJson, deleteCourse, saveCourse, DB_NAME,
} from '../core/store/db.js';
import { openLedger, loadLedger } from '../core/store/ledger.js';
import { readSettings, toStored, rootAttrs } from './model/prefs.js';
import { readLibrary } from './model/library.js';
import { readHall } from './model/hall.js';
import { readSaves, slotDbName, addSlot, renameSlot, removeSlot, useSlot, SAVES_KEY, MAIN_SLOT } from './model/saves.js';
import { messageOf } from './dom.js';
import { varsOfHash } from './room-scene.js';

// The scene sliders an address names (sv=..., room-scene.js). The router writes every address its canonical way and
// drops what it does not know, so they are read here first: when this module loads, and on every change of the
// address, ahead of the router's own listener. A room takes them once (takeAddressVars).
let addressVars = null;
const noteAddressVars = () => {
  const vars = varsOfHash(window.location.hash);
  if (Object.keys(vars).length > 0) addressVars = { path: window.location.hash.split('?')[0], vars };
};
if (typeof window !== 'undefined' && window.location) { noteAddressVars(); window.addEventListener('hashchange', noteAddressVars); }

/**
 * The scene sliders the address named for a lesson room, once.
 * @param {string} course @param {string} unit
 * @returns {Record<string, number>} empty when the address named none for this room
 */
export function takeAddressVars(course, unit) {
  const held = addressVars;
  if (!held) return {};
  let path = held.path;
  try { path = decodeURIComponent(path); } catch { /* compared as written */ }
  if (!path.startsWith(`#/course/${course}/unit/${unit}/`)) return {};
  addressVars = null;
  return held.vars;
}

const KEY_SLOT = 'mu-key';
const OPTIONAL = Object.freeze({
  plate: { path: '../plate/index.js', what: 'The plate renderer (js/plate/index.js)', css: './css/plate.css' },
  stage: { path: '../stage/index.js', what: 'The 3D stage (js/stage/index.js)', css: ['./css/stage.css', './css/scene.css'] },
  author: { path: '../core/author/index.js', what: 'The lesson author (js/core/author/index.js)' },
  providers: { path: '../core/author/providers.js', what: 'The model providers (js/core/author/providers.js)' },
  sources: { path: '../core/sources/index.js', what: 'The outside-source adapters (js/core/sources/index.js)' },
  pdfjs: { path: '../../vendor/pdfjs/pdf.min.mjs', what: 'The PDF reader (vendor/pdfjs/pdf.min.mjs)' },
});

/**
 * Load a module that another part of the project provides. Never throws: a missing or broken
 * module comes back as `{ mod: null, error }` so the caller can say so on the page and carry on.
 * The result is cached, including a failure.
 * @param {keyof typeof OPTIONAL} name
 * @returns {Promise<{ mod: any|null, error: string|null, what: string }>}
 */
export function optional(name) {
  if (!optional.cache.has(name)) {
    const { path, what, css } = OPTIONAL[name];
    optional.cache.set(name, import(path).then(
      // the part is handed over only once its styles apply: it measures its own elements
      (mod) => Promise.all([css ?? []].flat().map((href) => linkStyles(href))).then(() => ({ mod, error: null, what })),
      (err) => ({ mod: null, error: messageOf(err), what }),
    ));
  }
  return optional.cache.get(name);
}
optional.cache = new Map();

/** A module's own stylesheet is linked when the module turns out to be there (index.html links only the shell's). */
const STYLES_WAIT_MS = 4000;   // a stylesheet that neither loads nor fails in this time is not waited for any longer

/**
 * Link a stylesheet once and wait until it applies. A part that is used before its styles apply measures its own
 * elements unstyled (the pop-out read a caption's width as the width of the whole stage on a cold deep link).
 * Never rejects: a sheet that fails to load leaves the part unstyled, which the page survives.
 * @param {string} href
 * @returns {Promise<void>}
 */
function linkStyles(href) {
  if (typeof document === 'undefined') return Promise.resolve();
  if (!linkStyles.pending.has(href)) {
    linkStyles.pending.set(href, new Promise((resolve) => {
      if (document.querySelector(`link[href="${href}"]`)) { resolve(); return; }
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      const timer = setTimeout(resolve, STYLES_WAIT_MS);
      const done = () => { clearTimeout(timer); resolve(); };
      link.addEventListener('load', done, { once: true });
      link.addEventListener('error', done, { once: true });
      document.head.append(link);
    }));
  }
  return linkStyles.pending.get(href);
}
linkStyles.pending = new Map();

function sessionGet(slot) {
  try { return globalThis.sessionStorage?.getItem(slot) ?? ''; } catch { return ''; }
}

function sessionSet(slot, value) {
  try {
    if (value) globalThis.sessionStorage?.setItem(slot, value);
    else globalThis.sessionStorage?.removeItem(slot);
  } catch { /* a window without sessionStorage keeps the key in memory only */ }
}

/** The list of save slots lives outside every library, in localStorage; a window without it has the one main library. */
function loadSaves() {
  try { return readSaves(globalThis.localStorage?.getItem(SAVES_KEY) ?? null); } catch { return readSaves(null); }
}

function storeSaves(saves) {
  try { globalThis.localStorage?.setItem(SAVES_KEY, JSON.stringify(saves)); return true; } catch { return false; }
}

/** Write the theme, motion and quality choices onto <html>, where the tokens read them. */
export function applySettings(settings, root = document.documentElement) {
  const attrs = rootAttrs(settings);
  for (const name of ['theme', 'motion']) {
    if (attrs[name]) root.dataset[name] = attrs[name];
    else delete root.dataset[name];
  }
  root.dataset.quality = attrs.quality;
}

/** @returns {boolean} whether motion should be skipped, from the settings and the system */
export function reducedMotion(settings) {
  if (settings.motion === 'reduced') return true;
  if (settings.motion === 'full') return false;
  return Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

/**
 * Open storage and build the context.
 * @returns {Promise<object>} the app context
 */
export async function createContext() {
  let saves = loadSaves();
  const slot = saves.slots.find((s) => s.id === saves.last) ?? saves.slots[0];
  const { db, persistent, reason } = await openDbOrMemory(globalThis.indexedDB, createMemoryIDB(), { name: slotDbName(DB_NAME, slot.id) });
  let settings = readSettings(await db.get('meta', appKey('settings')));
  let key = settings.keyStore === 'session' ? sessionGet(KEY_SLOT) : '';
  applySettings(settings);
  const open = new Map();

  const app = {
    db, persistent, storeFault: reason ? reason.message : null,
    /** Free-form facts for window.__mu.state; each view writes its own. */
    state: { view: 'boot' },
    router: null,
    intent: null,
    /** Work that holds a place open and must stop when the reader leaves it: { course, unit, cancel() } (author.js), or null. */
    pending: null,
    optional,

    get settings() { return settings; },
    /** @param {Partial<import('./model/prefs.js').Settings>} patch */
    async saveSettings(patch) {
      settings = readSettings({ ...settings, ...patch });
      applySettings(settings);
      if (settings.keyStore === 'session') sessionSet(KEY_SLOT, key); else sessionSet(KEY_SLOT, '');
      await db.put('meta', appKey('settings'), toStored(settings));
      return settings;
    },
    get reducedMotion() { return reducedMotion(settings); },
    get hasKey() { return key !== ''; },
    /** The key is handed out only to build one request. */
    takeKey() { return key; },
    setKey(value) {
      key = typeof value === 'string' ? value.trim() : '';
      sessionSet(KEY_SLOT, settings.keyStore === 'session' ? key : '');
    },

    href: (route) => app.router.href(route),
    go: (route, options) => app.router.go(route, options),
    takeAddressVars,

    /** Save slots: several private libraries, each its own database. Changing slot reloads the page. */
    saves: {
      get current() { return slot; },
      list: () => saves.slots,
      create(name, examples = true) { const made = addSlot(saves, name, Date.now(), examples); saves = made.saves; storeSaves(saves); return made.id; },
      rename(id, name) { saves = renameSlot(saves, id, name); storeSaves(saves); },
      async remove(id) {
        saves = removeSlot(saves, id);
        storeSaves(saves);
        await new Promise((resolve) => { const req = globalThis.indexedDB?.deleteDatabase(slotDbName(DB_NAME, id)); if (!req) { resolve(); return; } req.onsuccess = req.onerror = req.onblocked = () => resolve(); });
      },
      use(id) { saves = useSlot(saves, id, Date.now()); return storeSaves(saves); },
      touch() { saves = useSlot(saves, slot.id, Date.now()); storeSaves(saves); },
      main: MAIN_SLOT,
    },
    /** The hall: room size, where each bookcase stands, the eye's last place (model/hall.js). */
    async hall() { return readHall(await db.get('meta', appKey('hall'))); },
    async saveHall(patch) { const next = readHall({ ...(await app.hall()), ...patch }); await db.put('meta', appKey('hall'), next); return next; },
    async library() { return readLibrary(await db.get('meta', appKey('library'))); },
    saveLibrary: (library) => db.put('meta', appKey('library'), readLibrary(library)),
    courses: () => listCourses(db),
    courseMeta: (id) => getCourseMeta(db, id),
    async patchCourse(id, patch) {
      const meta = await getCourseMeta(db, id);
      if (!meta) throw new Error(`No course "${id}" is stored`);
      await putCourseMeta(db, { ...meta, ...patch, id });
      open.delete(id);
    },
    importCourse: (input, options) => importCourse(db, input, options),
    saveCourse: (bundle) => saveCourse(db, bundle),
    exportCourse: (id, options) => exportCourse(db, id, options),
    exportCourseJson: (id, options) => exportCourseJson(db, id, options),
    async deleteCourse(id) { open.delete(id); await deleteCourse(db, id); },
    ledgerOf: (id) => loadLedger(db, id),
    lessonIds: async (id) => Object.keys(await listLessons(db, id)),
    getLesson: (id, lessonId) => getLesson(db, id, lessonId),
    async putLesson(id, lessonId, lesson) { await putLesson(db, id, lessonId, lesson); open.get(id)?.lessons.add(lessonId); },
    getFlag: (name) => db.get('meta', appKey(name)),
    setFlag: (name, value) => db.put('meta', appKey(name), value),
    /** The learner's free notes on objects: { "<unit>/<instrument>/<object>": text }. Kept beside the course, removed with it. */
    notesOf: async (id) => (await db.get('meta', courseKey(id, 'notes'))) ?? {},
    saveNotes: (id, notes) => db.put('meta', courseKey(id, 'notes'), notes),
    /** Store outside records fetched by an adapter, and remember which lesson they were looked up for. */
    async keepRecords(id, lessonId, records) {
      for (const record of records) await putExt(db, id, record.id, record);
      const all = (await db.get('meta', courseKey(id, 'lookups'))) ?? {};
      const ids = [...new Set([...(all[lessonId] ?? []), ...records.map((r) => r.id)])];
      await db.put('meta', courseKey(id, 'lookups'), { ...all, [lessonId]: ids });
      const held = open.get(id);
      if (held) for (const record of records) held.ext[record.id] = record;
      return ids;
    },
    lookupsOf: async (id, lessonId) => ((await db.get('meta', courseKey(id, 'lookups'))) ?? {})[lessonId] ?? [],
    /** What each authored lesson cost: { "<lessonId>": words }. */
    costsOf: async (id) => (await db.get('meta', courseKey(id, 'costs'))) ?? {},
    async saveCost(id, lessonId, words) { await db.put('meta', courseKey(id, 'costs'), { ...(await app.costsOf(id)), [lessonId]: words }); },

    /** Units the lesson author refused as front or back matter (DraftError "not-a-lesson"): { "<unitId>": why }. The map marks them. */
    unteachableOf: async (id) => (await db.get('meta', courseKey(id, 'unteachable'))) ?? {},
    async markUnteachable(id, unitId, why) { await db.put('meta', courseKey(id, 'unteachable'), { ...(await app.unteachableOf(id)), [unitId]: String(why ?? '').slice(0, 300) }); },

    /**
     * Everything a course view needs, loaded once and kept while the course is on screen.
     * @param {string} id
     * @returns {Promise<{ course: object, source: object, outline: object, lessons: Set<string>, ext: Record<string, object>, book: Awaited<ReturnType<typeof openLedger>> }|null>}
     *   null when no such course is stored
     */
    async open(id) {
      if (open.has(id)) return open.get(id);
      const [course, source, outline, lessons, ext] = await Promise.all([getCourseMeta(db, id), getSource(db, id), getOutline(db, id), listLessons(db, id), listExt(db, id)]);
      if (!course || !source || !outline) return null;
      const held = { course, source, outline, lessons: new Set(Object.keys(lessons)), ext, book: await openLedger(db, id) };
      open.clear();
      open.set(id, held);
      return held;
    },
    forget(id) { open.delete(id); },
  };
  warmRoom();
  return app;
}

/** How long after start the lesson room's parts are fetched, at the latest, when the browser is never idle. */
const WARM_WITHIN_MS = 2500;

/**
 * The lesson room's plate and stage are fetched while the reader is still on the title page, the hall
 * or the map: entering a lesson then waits only for the lesson, not for the modules, so the veil
 * between the map and the room is up for as short a time as it can be.
 */
function warmRoom() {
  const go = () => { optional('plate'); optional('stage'); };
  if (typeof globalThis.requestIdleCallback === 'function') globalThis.requestIdleCallback(go, { timeout: WARM_WITHIN_MS });
  else setTimeout(go, WARM_WITHIN_MS);
}
