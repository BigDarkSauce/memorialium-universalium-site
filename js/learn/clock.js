/**
 * The one clock of every page that reads or writes the ledger (the atlas, the lesson rooms, the session): the
 * device's time plus a demonstration offset of whole days, kept on the device under one key, so "two days
 * later" can be shown without waiting two days. A page that runs with an offset must say so on screen, and
 * writes to the demonstration ledger, never the learner's own (`ledgerKeyOf`).
 *
 *   const clock = pageClock(window)   clock.now()  clock.real()  clock.offsetDays()  clock.setOffsetDays(n)
 *
 * The storage and the real clock can be passed in, for tests (`clockOf`).
 */

export const OFFSET_KEY = 'mu.demoClockOffset';
export const DAY_MS = 86400000;
export const MAX_OFFSET_DAYS = 3650;
/** The learner's own ledger and the demonstration one (js/learn/store.js keeps the first as its default). */
export const REAL_LEDGER_KEY = 'mu.ledger.v1';
export const DEMO_LEDGER_KEY = 'mu.ledger.demo.v1';

const deviceStorage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };

/** The stored offset in milliseconds: a whole number of days from 0 to the limit, else none. */
function storedOffset(storage) {
  let raw = null;
  try { raw = storage?.getItem?.(OFFSET_KEY) ?? null; } catch { return 0; }
  if (typeof raw !== 'string' || !/^\d{1,15}$/u.test(raw)) return 0;
  const ms = Number(raw);
  return Number.isSafeInteger(ms) && ms % DAY_MS === 0 && ms <= MAX_OFFSET_DAYS * DAY_MS ? ms : 0;
}

/**
 * @param {{ getItem: Function, setItem?: Function, removeItem?: Function }|null} storage localStorage, or a stand-in
 * @param {() => number} real the real clock, in milliseconds
 */
export function clockOf(storage, real) {
  if (typeof real !== 'function') throw new TypeError('a clock is needed');
  return Object.freeze({
    now: () => real() + storedOffset(storage),
    real: () => real(),
    offsetDays: () => storedOffset(storage) / DAY_MS,
    setOffsetDays(days) {
      if (!Number.isInteger(days) || days < 0 || days > MAX_OFFSET_DAYS) throw new RangeError(`the demo clock takes a whole number of days from 0 to ${MAX_OFFSET_DAYS}`);
      if (days === 0) storage.removeItem(OFFSET_KEY); else storage.setItem(OFFSET_KEY, String(days * DAY_MS));
    },
  });
}

/** The page's clock: localStorage where the browser gives it, the real clock alone where it does not. */
export function pageClock(win) {
  let storage = null;
  try { storage = win.localStorage; } catch { storage = null; }
  return clockOf(storage, () => Date.now());
}

/** The ledger a page with this clock writes to: the demonstration one while an offset runs. */
export const ledgerKeyOf = (clock) => (clock.offsetDays() === 0 ? REAL_LEDGER_KEY : DEMO_LEDGER_KEY);

/** The offset in milliseconds (0 when there is none or it is not whole days in range). */
export const demoOffset = (opts = {}) => storedOffset(opts.storage ?? deviceStorage());

/** @param {{ storage?: object, base?: () => number }} [opts] */
export const now = (opts = {}) => (opts.base ?? Date.now)() + demoOffset(opts);

/** Set the offset in milliseconds (whole days); zero removes it. */
export function setDemoOffset(ms, opts = {}) {
  if (!Number.isFinite(ms) || ms % DAY_MS !== 0) throw new RangeError('the demonstration offset is a whole number of days, in milliseconds');
  const storage = opts.storage ?? deviceStorage();
  if (!storage) return;
  clockOf(storage, () => 0).setOffsetDays(ms / DAY_MS);
}

/** A count of days in Russian: 1 день, 2 дня, 5 дней. */
const ruDays = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'дня' : 'дней');

/**
 * The words of the mark a page shows while the offset is not zero, or null, in the page's language.
 * @param {'en'|'ru'|{ storage?: object }} [lang] a language, or (as before) the options alone
 * @param {{ getItem: (key: string) => string|null }} [storage]
 */
export function demoClockMark(lang = 'en', storage) {
  const opts = typeof lang === 'object' && lang !== null ? lang : storage ? { storage } : {};
  const n = demoOffset(opts) / DAY_MS;
  if (n === 0) return null;
  if (lang === 'ru') return `демонстрационные часы: +${n} ${ruDays(n)}`;
  return `demo clock: +${n} ${n === 1 ? 'day' : 'days'}`;
}

/** The words of the mark a page shows while its clock is fixed by its address (a photograph), in its language. */
export const fixedClockMark = (lang = 'en') => (lang === 'ru' ? 'часы остановлены для снимка' : 'clock fixed for a photograph');
