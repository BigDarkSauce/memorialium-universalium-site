// The camp and the boss's report (note 32 4.2 camp, 4.8). The camp asks ripe repairs first (as new
// instances), then the chapter's due reviews, at most CAMP_LIMIT items; it never says how many more wait,
// only whether more do. The boss's readiness is a Wilson score interval at 90% over its production items:
// the share of items like these the learner would get right, with the uncertainty of a small sample. Pure.
import { planSession, DAY_MS } from '../learn/index.js';

export const CAMP_LIMIT = 3;
const Z = 1.645;

export function campItems({ events, catalog, now, session, repairs = [] }) {
  const ripe = repairs.filter((card) => card.closesAfter <= now)
    .map((card) => ({ entry: card.entry, itemType: card.itemType, seed: (card.seed + 101) % 1000, repair: card.id }));
  const byCell = new Map(catalog.map((e) => [`${e.lesson}/${e.target.kind}:${e.target.id}|${e.facet}`, e]));
  const due = planSession(events, catalog, now, { session, limit: CAMP_LIMIT * 4 })
    .filter((p) => p.reason === 'due')
    .map((p) => ({ entry: byCell.get(`${p.lesson}/${p.target.kind}:${p.target.id}|${p.facet}`)?.id, itemType: p.itemType, seed: p.seed }))
    .filter((p) => p.entry && !ripe.some((r) => r.entry === p.entry));
  const all = [...ripe, ...due];
  return Object.freeze({ items: Object.freeze(all.slice(0, CAMP_LIMIT)), more: all.length > CAMP_LIMIT });
}

export const READINESS_COVERAGE = 0.9;

/**
 * The closed-book test's report (design review of 2026-11-16, item 4; note 24 R23, R24). A score taken the
 * day its material was first shown says how much is in mind now, not how ready the learner is: only today's
 * count, and that readiness needs a retest after a day. When every item's target was first shown at least a
 * day before, the Wilson interval at 90% over the answers, with its coverage, relative to what this lesson's source covers.
 * @param {{ results: { outcome: string }[], targets: { kind: string, id: string, lesson: string }[], events: object[], at: number }} x
 */
export function readinessReport({ results, targets, events, at }) {
  const firstShown = (t) => {
    const e = events.find((x) => (x.type === 'shown' || x.type === 'sighted') && x.lesson === t.lesson && x.target.kind === t.kind && x.target.id === t.id);
    return e ? e.at : at;
  };
  const delayed = targets.length > 0 && targets.every((t) => at - firstShown(t) >= DAY_MS);
  const r = readinessOf(results);
  if (!delayed) return { k: r.k, n: r.n, share: r.share, delayed: false, low: null, high: null, coverage: null };
  return { ...r, delayed: true, coverage: READINESS_COVERAGE };
}

/** The readiness interval over answers [{ outcome }]: k right of n, share, low and high (Wilson, 90%). */
export function readinessOf(results) {
  const n = results.length;
  if (!n) return { k: 0, n: 0, share: null, low: 0, high: 1 };
  const k = results.filter((r) => r.outcome === 'right').length;
  const p = k / n;
  const z2 = Z * Z;
  const denom = 1 + z2 / n;
  const centre = (p + z2 / (2 * n)) / denom;
  const half = (Z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom;
  return { k, n, share: p, low: Math.max(0, centre - half), high: Math.min(1, centre + half) };
}
