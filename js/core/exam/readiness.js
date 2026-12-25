// Readiness (note 24 R23, R24; plan 3.11): an interval with its coverage, never a single number and never
// from evidence taken the day the material was first shown. Only a finished paper counts, and on it only the
// production items whose target the learner was first shown at least a day before the paper. Too few such
// answers is an honest refusal ("take a paper again after a day"), not a guess. The interval is Wilson's at
// 90% over those answers (the run's own formula, js/core/run/camp.js); coverage is the share of the
// askable targets of these lessons that the counted answers reach. Calibration sets confidence beside outcome.
import { DAY_MS } from '../learn/index.js';
import { readinessOf as wilson, READINESS_COVERAGE } from '../run/camp.js';

/** The fewest delayed production answers an interval is given for. */
export const MIN_DELAYED = 8;
const list = (v) => (Array.isArray(v) ? v : []);
const targetKeyOf = (lesson, t) => `${lesson}/${t.kind}:${t.id}`;

/** When the learner first saw each target (sighted or shown), by `lesson/kind:id`. */
function firstSeen(events) {
  const out = new Map();
  for (const e of list(events)) {
    if (e.type !== 'sighted' && e.type !== 'shown') continue;
    const k = targetKeyOf(e.lesson, e.target);
    if (!out.has(k)) out.set(k, e.at);
  }
  return out;
}

/**
 * @param {{ papers: { paper: object, results: object[], confidence?: (number|null)[] }[], events: object[], pool: object[], lessons: string[] }} x
 * @returns {{ ready: boolean, reason?: 'none'|'same-day'|'thin', k?: number, n?: number, low: number|null, high: number|null, level: number, coverage: number|null, relativeTo: string[], calibration: object, today?: object }}
 */
export function readinessOf({ papers, events, pool, lessons }) {
  const done = list(papers).filter((p) => p && p.paper && list(p.results).length === p.paper.items.length);
  const base = { level: READINESS_COVERAGE, relativeTo: [...lessons], low: null, high: null, coverage: null };
  if (!done.length) return { ...base, ready: false, reason: 'none', calibration: calibrationOf([]) };
  const last = done[done.length - 1];
  const seen = firstSeen(events);
  const rows = last.paper.items.map((it, i) => ({ it, result: last.results[i], confidence: list(last.confidence)[i] ?? null }));
  const today = { k: rows.filter((r) => r.result.outcome === 'right').length, n: rows.length };
  const delayed = rows.filter((r) => isProduction(r.it) && (last.paper.at - (seen.get(targetKeyOf(r.it.lesson, r.it.target)) ?? last.paper.at)) >= DAY_MS);
  const calibration = calibrationOf(rows);
  if (!rows.some((r) => (last.paper.at - (seen.get(targetKeyOf(r.it.lesson, r.it.target)) ?? last.paper.at)) >= DAY_MS)) return { ...base, ready: false, reason: 'same-day', today, calibration };
  if (delayed.length < MIN_DELAYED) return { ...base, ready: false, reason: 'thin', today, n: delayed.length, calibration };
  const w = wilson(delayed.map((r) => r.result));
  return { ...base, ready: true, k: w.k, n: w.n, low: w.low, high: w.high, coverage: coverageShare(delayed, pool, lessons), today, calibration };
}

const isProduction = (it) => !['recognise', 'predict'].includes(it.itemType);

function coverageShare(rows, pool, lessons) {
  const askable = new Set(pool.filter((r) => lessons.includes(r.lesson) && r.production).map((r) => targetKeyOf(r.lesson, r.target)));
  if (!askable.size) return 0;
  const reached = new Set(rows.map((r) => targetKeyOf(r.it.lesson, r.it.target)).filter((k) => askable.has(k)));
  return reached.size / askable.size;
}

function calibrationOf(rows) {
  const byConfidence = { 1: { n: 0, right: 0 }, 2: { n: 0, right: 0 }, 3: { n: 0, right: 0 } };
  for (const r of rows) {
    if (![1, 2, 3].includes(r.confidence)) continue;
    const c = byConfidence[r.confidence];
    byConfidence[r.confidence] = { n: c.n + 1, right: c.right + (r.result.outcome === 'right' ? 1 : 0) };
  }
  return { byConfidence };
}
