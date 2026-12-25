/**
 * How a page opens the learner's ledger: with the one clock (js/learn/clock.js), the ledger that clock
 * writes to (the demonstration one while an offset runs), the browser's lock between pages, and what the
 * page must say about where the record is kept. Every page that writes the ledger opens it here.
 */
import { createStore, openStorage, localStorageOf, AHEAD_MS } from './store.js';
import { ledgerKeyOf, DEMO_LEDGER_KEY, REAL_LEDGER_KEY } from './clock.js';

/**
 * @param {Window} win
 * @param {{ now: () => number, offsetDays: () => number }} clock
 * @param {{ session?: string }} [opts]
 * @returns {Promise<{ store: object, demo: boolean, memory: boolean, split: boolean }>}
 *   `memory`: nothing on the device keeps the record (it lasts as long as the page);
 *   `split`: two of the browser's stores hold different records under the same name
 */
export async function openLedger(win, clock, { session } = {}) {
  const storage = await openStorage(win);
  const key = ledgerKeyOf(clock);
  await keepDemoApart(storage, key);
  let locks = null;
  try { locks = win.navigator?.locks ?? null; } catch { locks = null; }
  const store = await createStore({ now: clock.now, storage, key, session, horizon: () => clock.now() + AHEAD_MS, locks });
  let split = false;
  if (storage.kind === 'indexed') {
    const local = localStorageOf(win);
    const other = local ? await local.get(key) : null;
    split = typeof other === 'string' && other !== (await storage.get(key));
  }
  return { store, demo: key === DEMO_LEDGER_KEY, memory: storage.kind === 'memory', split };
}

/**
 * The demonstration record begins as a copy of the learner's own when the demo clock is first set (so "two
 * days later" shows their real history), takes every event while it runs, and is dropped when the clock is
 * real again. The learner's own record never takes a demonstration event.
 */
export async function keepDemoApart(storage, key) {
  if (key === DEMO_LEDGER_KEY) {
    if ((await storage.get(DEMO_LEDGER_KEY)) === null) {
      const own = await storage.get(REAL_LEDGER_KEY);
      if (typeof own === 'string') await storage.set(DEMO_LEDGER_KEY, own);
    }
    return;
  }
  if ((await storage.get(DEMO_LEDGER_KEY)) !== null) await storage.remove?.(DEMO_LEDGER_KEY);
}

const WORDS = Object.freeze({
  en: {
    memory: 'Your record is kept only while this page is open: this browser gives it no storage.',
    split: 'This browser holds two different records; the one in its database is used.',
    demo: 'Demo clock: what you do now goes to a separate demonstration record.',
  },
  ru: {
    memory: 'Журнал хранится, только пока открыта эта страница: браузер не даёт ему места.',
    split: 'В этом браузере два разных журнала; используется тот, что в его базе данных.',
    demo: 'Демонстрационные часы: всё, что вы делаете, идёт в отдельный демонстрационный журнал.',
  },
});

/** The sentences a page shows about its record, in its language; empty when there is nothing to say. */
export function ledgerNotes(opened, lang) {
  const w = WORDS[lang === 'ru' ? 'ru' : 'en'];
  return [opened.demo ? w.demo : null, opened.memory ? w.memory : null, opened.split ? w.split : null].filter(Boolean);
}
