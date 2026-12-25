// What a session asks, in order (note 24 section 5.5): reviews that are due, weakest memory first, then
// targets a lesson has presented and the learner has never practised in that facet. Pure: same ledger,
// catalogue and clock give the same plan.

import { targetKey, cellKey, eventKey, targetOf } from './ledger.js';
import { cardsOf } from './cards.js';
import { retrievability, dueAt } from './fsrs.js';

/** Item types that ask for a spatial act; offered only from the learner's second session on. */
export const SPATIAL_ITEM_TYPES = Object.freeze(['label', 'rebuild']);
const DEFAULT_LIMIT = 12;

const byKey = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function historyOf(events) {
  const presented = new Set();
  const practised = new Set();
  const lastTemplate = new Map();
  const uses = new Map();
  for (const e of events) {
    const key = eventKey(e);
    if (e.type !== 'sighted') presented.add(key);
    if (e.type !== 'attempt') continue;
    // Practised in this facet, whether or not the answer left a card (a choice answered right leaves none).
    practised.add(cellKey(targetOf(e), e.facet));
    lastTemplate.set(key, e.item.template);
    const use = `${key}|${e.item.template}`;
    uses.set(use, (uses.get(use) ?? 0) + 1);
  }
  return { presented, practised, lastTemplate, uses };
}

/** The first allowed item type that differs from the template this target met last; else the first allowed. */
function pickType(entry, avoid, spatialAllowed) {
  const allowed = entry.itemTypes.filter((t) => spatialAllowed || !SPATIAL_ITEM_TYPES.includes(t));
  return allowed.find((t) => t !== avoid) ?? allowed[0] ?? null;
}

function candidates(events, catalog, now, presented, practised) {
  const cards = cardsOf(events);
  const due = [];
  const fresh = [];
  catalog.forEach((raw, index) => {
    const entry = { ...raw, target: { kind: raw.target.kind, id: raw.target.id, lesson: raw.lesson } };
    const key = cellKey(entry.target, entry.facet);
    const card = cards.get(key);
    if (card && dueAt(card) <= now) due.push({ entry, key, r: retrievability(card, now) });
    else if (!card && !practised.has(key) && presented.has(targetKey(entry.target))) fresh.push({ entry, key, index });
  });
  due.sort((a, b) => a.r - b.r || byKey(a.key, b.key));
  return [...due.map((d) => ({ ...d, reason: 'due' })), ...fresh.map((f) => ({ ...f, reason: 'new' }))];
}

/**
 * The plan of one session: `[{ target, facet, itemType, template, seed, reason, lesson }]`.
 * `catalog` is `[{ target, facet, itemTypes, lesson }]`; `session` names the session being planned, so
 * that its own events do not count as an earlier session.
 */
export function planSession(events, catalog, now, { limit = DEFAULT_LIMIT, session = null } = {}) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit must be a whole number from 1');
  if (!Number.isFinite(now)) throw new RangeError('now must be a time in milliseconds');
  const { presented, practised, lastTemplate, uses } = historyOf(events);
  const earlier = new Set(events.map((e) => e.session).filter((s) => s !== session));
  const spatialAllowed = earlier.size >= 1;
  const running = new Map(lastTemplate);
  const plan = [];
  for (const { entry, reason } of candidates(events, catalog, now, presented, practised)) {
    if (plan.length >= limit) break;
    const tKey = targetKey(entry.target);
    const itemType = pickType(entry, running.get(tKey), spatialAllowed);
    if (itemType === null) continue;
    running.set(tKey, itemType);
    plan.push({
      target: entry.target, facet: entry.facet, itemType, template: itemType,
      seed: uses.get(`${tKey}|${itemType}`) ?? 0, reason, lesson: entry.lesson,
    });
  }
  return plan;
}
