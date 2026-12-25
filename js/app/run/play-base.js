// What every part of the run page's play shares: writing the ledger in order, saving the three records (never
// over one that could not be read), logging an act in the run record, finding a node, the question of the
// item open now, and the targets an answer presents for the first time. State lives in `cx.s`.
import { STATES, stateOf } from '../../core/learn/index.js';
import { logAction } from '../../core/run/index.js';
import { askOf } from './logic.js';

const rank = (s) => STATES.indexOf(s);
const reason = (e) => String(e?.message ?? e).slice(0, 120);

export function createBase(cx) {
  const { s, store, clock, t } = cx;
  let writing = Promise.resolve();
  const write = (events) => {
    writing = writing.then(() => (events.length ? store.append(events) : null)).catch((e) => { s.note = t('store.error', { reason: reason(e) }); });
    return writing;
  };
  // A record that could not be read is not overwritten: the page says so and keeps what it has in memory.
  const save = () => {
    const kept = cx.stores.damagedKeys();
    try {
      cx.stores.setRun(s.lesson.id, s.record);
      if (!kept.includes('campaign')) cx.stores.setCampaign(s.campaign);
      if (!kept.includes('journal')) cx.stores.setJournal(s.journal);
    } catch (e) { s.note = t('store.error', { reason: reason(e) }); }
    if (kept.length) s.note = t('store.damaged', { which: kept.map((k) => t(`record.${k}`)).join(', ') });
  };
  const log = (action) => { s.record = logAction(s.record, { ...action, at: clock.now() }); save(); };
  const nodeById = (id) => s.record.run.rows.flat().find((n) => n.id === id) ?? s.record.run.sealed.find((n) => n.id === id) ?? null;
  const ask = () => askOf(s.node.items[s.enc.i], cx.byEntry, s.node.kind === 'camp' ? 'due' : 'new');

  /** Targets presented for the first time when their answer is shown: seen, then shown (the room's two events). */
  function presented(o) {
    const st = stateOf(store.events(), o.target, clock.now()).state;
    if (rank(st) >= rank('met')) return [];
    const base = { lesson: o.lesson, target: { kind: o.target.kind, id: o.target.id }, facet: o.facet };
    return [...(st === 'unknown' ? [{ ...base, type: 'sighted' }] : []), { ...base, type: 'shown' }];
  }
  return Object.freeze({ write, save, log, nodeById, ask, presented, rank });
}
