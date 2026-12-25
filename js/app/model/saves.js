/**
 * Save slots: several private libraries in one browser. The list of slots is small plain data kept
 * outside the libraries themselves (`{ slots:[{ id, name, created, played, examples }], last }`);
 * each slot is its own database. The first slot, "main", is the database the app always had, so
 * nothing stored before slots existed is lost. Pure: the caller reads and writes the list and
 * supplies the time.
 */
export const MAIN_SLOT = 'main';
export const SAVES_KEY = 'mu-saves';
const MAX_SLOTS = 12;
const MAX_NAME = 40;

const cleanName = (name) => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);

/**
 * @param {unknown} raw what was stored (a parsed object, or a JSON string)
 * @returns {{ slots: Array<{ id: string, name: string, created: number, played: number, examples: boolean }>, last: string }}
 */
export function readSaves(raw) {
  let data = raw;
  if (typeof raw === 'string') { try { data = JSON.parse(raw); } catch { data = null; } }
  const seen = new Set();
  const slots = [];
  for (const s of Array.isArray(data?.slots) ? data.slots : []) {
    if (!s || typeof s.id !== 'string' || !/^[a-z0-9]{1,16}$/.test(s.id) || seen.has(s.id)) continue;
    seen.add(s.id);
    slots.push({ id: s.id, name: cleanName(s.name) || 'Library', created: Number.isFinite(s.created) ? s.created : 0, played: Number.isFinite(s.played) ? s.played : 0, examples: s.examples !== false });
    if (slots.length >= MAX_SLOTS) break;
  }
  if (!seen.has(MAIN_SLOT)) slots.unshift({ id: MAIN_SLOT, name: 'My library', created: 0, played: 0, examples: true });
  const last = typeof data?.last === 'string' && slots.some((s) => s.id === data.last) ? data.last : MAIN_SLOT;
  return { slots, last };
}

/** The name of the database a slot lives in. @param {string} base @param {string} id */
export function slotDbName(base, id) {
  return id === MAIN_SLOT ? base : `${base}:${id}`;
}

/** @returns {{ saves: ReturnType<typeof readSaves>, id: string }} */
export function addSlot(saves, name, now, examples = true) {
  if (saves.slots.length >= MAX_SLOTS) throw new RangeError(`saves: at most ${MAX_SLOTS} libraries`);
  const clean = cleanName(name);
  if (!clean) throw new RangeError('saves: a library needs a name');
  let n = saves.slots.length;
  while (saves.slots.some((s) => s.id === `s${n}`)) n += 1;
  const id = `s${n}`;
  return { saves: { slots: [...saves.slots, { id, name: clean, created: now, played: now, examples }], last: id }, id };
}

export function renameSlot(saves, id, name) {
  const clean = cleanName(name);
  if (!clean) throw new RangeError('saves: a library needs a name');
  return { ...saves, slots: saves.slots.map((s) => (s.id === id ? { ...s, name: clean } : s)) };
}

/** The first library cannot be removed; removing the one in use falls back to it. */
export function removeSlot(saves, id) {
  if (id === MAIN_SLOT) throw new RangeError('saves: the first library cannot be removed');
  return { slots: saves.slots.filter((s) => s.id !== id), last: saves.last === id ? MAIN_SLOT : saves.last };
}

export function useSlot(saves, id, now) {
  if (!saves.slots.some((s) => s.id === id)) throw new RangeError(`saves: no library "${id}"`);
  return { slots: saves.slots.map((s) => (s.id === id ? { ...s, played: now } : s)), last: id };
}
