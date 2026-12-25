// Where the three run records live (master prompt 9.5): one key each, the run record per chapter, all of
// them apart from the learning ledger (js/learn/store.js) and, while the demo clock runs, apart from the real
// ones. A record that cannot be read, or is too large, starts afresh and says so; it never breaks the page.
import { STORE_KEYS, RECORD_FORMAT, newCampaign, newJournal } from '../../core/run/index.js';

export const MAX_RECORD_CHARS = 2_000_000;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const arr = (v) => (Array.isArray(v) ? v : null);

const OURS = Object.values(STORE_KEYS);
const keysOf = (storage) => { const out = []; try { for (let i = 0; i < storage.length; i += 1) out.push(storage.key(i)); } catch { return []; } return out.filter((k) => typeof k === 'string' && OURS.some((p) => k.startsWith(p))); };

/**
 * As the learning ledger does (js/learn/open.js): the demo clock's records begin as a copy of the learner's
 * own when the clock is first set ahead, take every write while it runs, and are dropped when it is real again.
 */
function keepDemoApart(storage, demo) {
  const all = keysOf(storage);
  const isDemo = (k) => k.includes('.demo');
  if (!demo) { for (const k of all.filter(isDemo)) storage.removeItem(k); return; }
  if (all.some(isDemo)) return;
  for (const k of all) {
    const [base, ...rest] = k.split(':');
    storage.setItem(`${base}.demo${rest.length ? `:${rest.join(':')}` : ''}`, storage.getItem(k));
  }
}

/**
 * @param {{ getItem(k: string): string|null, setItem(k: string, v: string): void, removeItem(k: string): void, key(i: number): string|null, length: number }} storage
 * @param {{ demo: boolean }} opts
 */
export function createStores(storage, { demo }) {
  keepDemoApart(storage, demo);
  const suffix = demo ? '.demo' : '';
  const key = (name, lesson = '') => `${STORE_KEYS[name]}${suffix}${lesson ? `:${lesson}` : ''}`;
  // The names of the records that were there and could not be read: the page says so and does not write over them.
  const damagedNames = new Set();
  const read = (k, accept, name) => {
    let text = null;
    try { text = storage.getItem(k); } catch { damagedNames.add(name); return null; }
    if (text === null) return null;
    if (typeof text !== 'string' || text.length > MAX_RECORD_CHARS) { damagedNames.add(name); return null; }
    try { const v = JSON.parse(text); if (accept(v)) return v; } catch { /* unreadable: said below */ }
    damagedNames.add(name);
    return null;
  };
  const write = (k, v) => storage.setItem(k, JSON.stringify(v));
  const isRecord = (v) => isObj(v) && v.format === RECORD_FORMAT && isObj(v.run) && arr(v.run.rows) && arr(v.run.sealed) && arr(v.run.edges) && arr(v.log)
    && v.log.every(isObj) && v.run.rows.every((r) => arr(r) && r.every((n) => isObj(n) && arr(n.items)));
  const isCampaign = (v) => isObj(v) && arr(v.resolved) && arr(v.repairs) && arr(v.closed) && arr(v.bosses) && [...v.resolved, ...v.repairs, ...v.bosses].every(isObj);
  const isJournal = (v) => isObj(v) && arr(v.entries) && v.entries.every(isObj);
  return Object.freeze({
    run: (lesson) => read(key('run', lesson), isRecord, 'run'),
    setRun: (lesson, record) => write(key('run', lesson), record),
    dropRun: (lesson) => storage.removeItem(key('run', lesson)),
    campaign: () => read(key('campaign'), isCampaign, 'campaign') ?? newCampaign(),
    setCampaign: (c) => write(key('campaign'), c),
    journal: () => read(key('journal'), isJournal, 'journal') ?? newJournal(),
    setJournal: (j) => write(key('journal'), j),
    damaged: () => damagedNames.size > 0,
    /** 'campaign', 'journal': the records that could not be read; they are kept as they are. A run record is started afresh. */
    damagedKeys: () => [...damagedNames].filter((n) => n !== 'run'),
  });
}
