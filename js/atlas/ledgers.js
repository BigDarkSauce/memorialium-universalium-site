/**
 * The two ledgers of the atlas screen: the learner's own (kept on the device) and the demonstration one
 * (made from the map and the clock, kept in the page's memory only). The screen shows one of them; which
 * one is remembered on the device, and the demonstration one is always marked as such on the page.
 */
import { FORMAT } from '../core/learn/index.js';
import { createStore, memoryStorage } from '../learn/store.js';
import { openLedger } from '../learn/open.js';
import { demoLedger } from './demo.js';

const DEMO_KEY = 'mu.atlas.demo';

/**
 * @param {{ win: Window, clock: object, frozen: number|null, atlas: object, asked: string|null }} cx `asked` is the
 *   address's "demo" value: "1" shows the demonstration ledger, "0" the learner's own, anything else what was
 *   last chosen. `frozen`: a fixed time asked for by address (a photograph); it is the clock of the
 *   demonstration ledger only, never of the learner's own.
 */
export async function openLedgers({ win, clock, frozen, atlas, asked }) {
  const opened = await openLedger(win, clock);
  const mine = opened.store;
  const demoNow = frozen ?? clock.now;
  // A demonstration event says that it is one: its session is "demo-atlas". It is kept in the page's memory only.
  const shown = await createStore({ now: () => demoNow(), storage: memoryStorage(), key: 'demo', session: 'demo-atlas', horizon: () => Infinity });
  const kept = {
    get: () => { try { return win.localStorage.getItem(DEMO_KEY) === '1'; } catch { return false; } },
    set: (v) => { try { win.localStorage.setItem(DEMO_KEY, v ? '1' : '0'); } catch { /* the choice lasts for this page */ } },
  };
  const loadDemo = () => shown.import(JSON.stringify({ format: FORMAT, events: demoLedger(atlas, demoNow()) }));
  let demo = asked === '1' || (asked !== '0' && kept.get());
  if (demo) await loadDemo();
  return Object.freeze({
    mine,
    opened,
    storage: opened.memory ? 'memory' : 'device',
    demo: () => demo,
    /** The clock of the ledger shown: a fixed photograph time with the demonstration ledger, else the page's clock. */
    now: () => (demo && frozen ? frozen() : clock.now()),
    fixed: () => Boolean(demo && frozen),
    damaged: () => mine.damaged(),
    /** The ledger the screen shows now. */
    store: () => (demo ? shown : mine),
    async toggleDemo() { demo = !demo; kept.set(demo); if (demo) await loadDemo(); },
  });
}
