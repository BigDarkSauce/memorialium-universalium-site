// Three records kept apart (master prompt 9.5, note 32 4.7). The run record is the map and an append-only log
// of what was done on it (resuming replays the log to the exact beat; dropping it loses nothing else). The
// campaign keeps resolved encounters (tools are computed from them), repair cards and boss reports. The
// journal keeps what the learner discovered, got wrong and repaired. None keeps points, streaks or lives. Pure.
import { startEncounter, stepEncounter } from './encounters/index.js';
import { repairCloses } from './conseq.js';

export const STORE_KEYS = Object.freeze({ run: 'mu.run.v1', campaign: 'mu.campaign.v1', journal: 'mu.journal.v1' });
export const RECORD_FORMAT = 'mu-run-record/1';

export const newRunRecord = (run) => Object.freeze({ format: RECORD_FORMAT, run, log: Object.freeze([]) });

const nodeOf = (run, id) => run.rows.flat().find((n) => n.id === id) ?? run.sealed.find((n) => n.id === id);
const onMap = (run, id) => Boolean(nodeOf(run, id));

/**
 * Where the learner stands: nodes of the route resolved, the node open now and its encounter rebuilt from
 * the log, and the gates opened. A node whose items are set on entry (the camp's due items, a gate's
 * prove-out or detour) is logged with its definition (`def`); a prove-out or detour is not a step of the route.
 */
export function positionOf(record) {
  const visited = [];
  const gatesOpen = [];
  const sealedDone = [];
  const defs = new Map();
  let node = null; let encounter = null;
  for (const a of record.log) {
    if (a.type === 'enter') {
      if (a.def) defs.set(a.node, a.def);
      if (node !== a.node) { node = a.node; encounter = startEncounter(defs.get(a.node) ?? nodeOf(record.run, a.node)); }
      encounter = stepEncounter(encounter, { type: 'enter' });
    } else if (a.type === 'answer' && encounter) {
      // An answer after a leave was taken on going back in: a record written before re-entry was logged still replays.
      if (encounter.phase === 'left') encounter = stepEncounter(encounter, { type: 'enter' });
      encounter = stepEncounter(encounter, a);
    } else if (a.type === 'leave' && encounter) encounter = stepEncounter(encounter, a);
    else if (a.type === 'resolve') {
      // A sealed node is a side visit: done, but the route goes on from where it was.
      if (record.run.sealed.some((n) => n.id === a.node)) sealedDone.push(a.node);
      else if (onMap(record.run, a.node)) visited.push(a.node);
      node = null; encounter = null;
    } else if (a.type === 'gate-open') gatesOpen.push(a.node);
  }
  return { visited, sealedDone, node, encounter, gatesOpen, def: node ? defs.get(node) ?? null : null };
}

/**
 * A node whose every item is answered but whose resolution was never logged (the page was left or reloaded
 * during the last item's verdict): its id, for the page to resolve before anything else; else null.
 */
export function pendingResolve(record) {
  const { node, encounter } = positionOf(record);
  return node && encounter?.phase === 'resolved' ? node : null;
}

/** The nodes the learner may enter next: orient first; then where the last resolved node leads. */
export function nextNodes(record) {
  const { visited, node, def } = positionOf(record);
  if (node) return [def?.of && !onMap(record.run, node) ? def.of : node];
  if (!visited.length) return [record.run.rows[0][0].id];
  const last = visited[visited.length - 1];
  return record.run.edges.filter(([a]) => a === last).map(([, b]) => b);
}

/** The record with one more action; entering a node the route does not reach is refused. */
export function logAction(record, action) {
  const reached = (id) => nextNodes(record).includes(id) || record.run.sealed.some((n) => n.id === id);
  const ok = action.def ? action.def.id === action.node && (reached(action.def.of) || positionOf(record).node === action.node) : reached(action.node);
  if (action.type === 'enter' && !ok) {
    throw new RangeError(`the node ${action.node} is not reachable from where the learner stands`);
  }
  return Object.freeze({ ...record, log: Object.freeze([...record.log, Object.freeze({ ...action })]) });
}

export const newCampaign = () => Object.freeze({ resolved: Object.freeze([]), repairs: Object.freeze([]), closed: Object.freeze([]), bosses: Object.freeze([]) });

/** The campaign after an event: resolved { kind, outcome, lesson, node, at }, repair { card }, answer {...} (may close a card), boss { report }. */
export function campaignAfter(c, ev) {
  if (ev.type === 'resolved') {
    const items = Number.isInteger(ev.items) && ev.items >= 0 ? ev.items : 0;
    return Object.freeze({ ...c, resolved: Object.freeze([...c.resolved, Object.freeze({ kind: ev.kind, outcome: ev.outcome, lesson: ev.lesson, node: ev.node, at: ev.at, items })]) });
  }
  if (ev.type === 'repair') return c.repairs.some((x) => x.id === ev.card.id) ? c : Object.freeze({ ...c, repairs: Object.freeze([...c.repairs, ev.card]) });
  if (ev.type === 'answer') {
    const closing = c.repairs.filter((card) => !c.closed.includes(card.id) && repairCloses(card, ev)).map((card) => card.id);
    return closing.length ? Object.freeze({ ...c, closed: Object.freeze([...c.closed, ...closing]) }) : c;
  }
  if (ev.type === 'boss') return Object.freeze({ ...c, bosses: Object.freeze([...c.bosses, ev.report]) });
  return c;
}

/** The repair cards still open. */
export const openRepairs = (c) => c.repairs.filter((card) => !c.closed.includes(card.id));

export const newJournal = () => Object.freeze({ entries: Object.freeze([]) });

/** The journal after an event: a discovery, a repair opened, a repair closed (the old answer struck through), a boss report. */
export function journalAfter(j, ev) {
  const add = (entry) => Object.freeze({ entries: Object.freeze([...j.entries, Object.freeze(entry)]) });
  if (ev.type === 'discovery') return add({ kind: 'discovery', entry: ev.entry, at: ev.at });
  if (ev.type === 'repair') return add({ kind: 'repair', entry: ev.card.entry, wrong: ev.card.wrong, diagnosis: ev.card.diagnosis, at: ev.at });
  if (ev.type === 'repair-closed') return add({ kind: 'repaired', entry: ev.card.entry, struck: ev.card.wrong, right: ev.right, at: ev.at });
  if (ev.type === 'boss') return add({ kind: 'boss', report: ev.report, at: ev.at });
  // The one question the learner chose at the end of a run to come back to (note 32 4.8: no cliffhanger, a choice).
  if (ev.type === 'question') return add({ kind: 'question', entry: ev.entry, at: ev.at });
  return j;
}
