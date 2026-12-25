// What the ledger shows about each target: evidence per facet, the state the atlas draws, and confidence
// set beside outcome. All derived on demand; nothing here is stored (plan 3.11, note 24 rules R4, R23).

import { DAY_MS, targetKey, targetOf, eventKey } from './ledger.js';
import { cardsOf } from './cards.js';
import { retrievability } from './fsrs.js';
import { creditRows } from './credit.js';

export { PRODUCTION_ITEM_TYPES, CHOICE_ITEM_TYPES, isChoiceItem } from './credit.js';
export const STATES = Object.freeze(['unknown', 'sighted', 'met', 'shown', 'secure']);
/** Below this recall probability a target that was shown or secure is drawn as lapsed. */
export const LAPSE_RETRIEVABILITY = 0.8;
const SECURE_MIN_TEMPLATES = 2;
const SECURE_MIN_GAP_MS = DAY_MS;
const CONFIDENT = 3;

/** Is this event about the target: same lesson, kind and id. */
const about = (e, target) => e.lesson === target.lesson && e.target.kind === target.kind && e.target.id === target.id;

/**
 * The target's events, each attempt marked `credited` when it is evidence the learner can produce the
 * answer (credit.js): right, produced (a choice item never), not after the full hint, not after a reveal.
 */
const marked = (events, target) => creditRows(events.filter((e) => about(e, target)));

/** Independent evidence across sessions and templates, with the last answer right and unaided (R23). */
function isSecure(rows) {
  const credited = rows.filter((r) => r.credited);
  if (new Set(credited.map((r) => r.e.item.template)).size < SECURE_MIN_TEMPLATES) return false;
  const apart = credited.some((a) => credited.some((b) => a.e.session !== b.e.session && b.e.at - a.e.at >= SECURE_MIN_GAP_MS));
  if (!apart) return false;
  const attempts = rows.filter((r) => r.e.type === 'attempt');
  const last = attempts[attempts.length - 1];
  if (!last.credited || (last.e.hints ?? 0) > 0) return false;
  const since = credited[credited.length - 2].e.seq;
  return !attempts.some((r) => r.e.seq > since && r.e.outcome === 'wrong' && r.e.confidence === CONFIDENT);
}

function warranted(rows) {
  if (rows.some((r) => r.credited)) return isSecure(rows) ? 4 : 3;
  return rows.some((r) => r.e.type !== 'sighted') ? 2 : 1;
}

/** The rank after every event in turn: one act moves the target at most one state, and never back. */
function rankOf(rows) {
  let rank = 0;
  for (let i = 0; i < rows.length; i += 1) {
    rank = Math.max(rank, Math.min(warranted(rows.slice(0, i + 1)), rank + 1));
  }
  return rank;
}

function isLapsed(events, target, rows, now) {
  const attempts = rows.filter((r) => r.e.type === 'attempt');
  if (attempts.length && attempts[attempts.length - 1].e.outcome !== 'right') return true;
  const prefix = `${targetKey(target)}|`;
  for (const [key, card] of cardsOf(events.filter((e) => about(e, target)))) {
    if (key.startsWith(prefix) && retrievability(card, now) < LAPSE_RETRIEVABILITY) return true;
  }
  return false;
}

/** `{ state, lapsed }` of one target `{ kind, id, lesson }` at `now`. Lapsed is an overlay on shown and secure. */
export function stateOf(events, target, now) {
  targetKey(target);
  const rows = marked(events, target);
  const rank = rankOf(rows);
  return { state: STATES[rank], lapsed: rank >= 3 && isLapsed(events, target, rows, now) };
}

const emptyFacet = () => ({ attempts: 0, right: 0, wrong: 0, partial: 0, credited: 0, lastAt: null });

/** Map of `targetKey` to `{ target, facets, sessions, templates, lastAt }`; sessions and templates list only what earned credit. */
export function evidenceOf(events) {
  const out = new Map();
  const targets = new Map(events.map((e) => [eventKey(e), targetOf(e)]));
  for (const [key, target] of targets) {
    const rows = marked(events, target);
    const facets = {};
    for (const { e, credited } of rows.filter((r) => r.e.type === 'attempt')) {
      const f = facets[e.facet] ?? emptyFacet();
      facets[e.facet] = { ...f, attempts: f.attempts + 1, [e.outcome]: f[e.outcome] + 1, credited: f.credited + (credited ? 1 : 0), lastAt: e.at };
    }
    const credited = rows.filter((r) => r.credited);
    out.set(key, {
      target,
      facets,
      sessions: [...new Set(credited.map((r) => r.e.session))],
      templates: [...new Set(credited.map((r) => r.e.item.template))],
      lastAt: rows[rows.length - 1].e.at,
    });
  }
  return out;
}

/** Confidence set beside outcome: for each level, how many answers and how many of them right. */
export function calibration(events) {
  const byConfidence = { 1: { n: 0, right: 0 }, 2: { n: 0, right: 0 }, 3: { n: 0, right: 0 } };
  for (const e of events) {
    if (e.type !== 'attempt' || e.confidence === undefined) continue;
    const c = byConfidence[e.confidence];
    byConfidence[e.confidence] = { n: c.n + 1, right: c.right + (e.outcome === 'right' ? 1 : 0) };
  }
  return { byConfidence };
}
