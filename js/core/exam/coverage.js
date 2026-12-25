// The coverage map (plan 3.11): per lesson and facet, how many targets the lessons ask about, how many an
// exam can ask, and how far the learner's ledger has carried each (unknown, sighted, met, shown, secure).
// Pure: the ledger and the clock are arguments.
import { stateOf, STATES } from '../learn/index.js';
import { poolOf } from './pool.js';

const list = (v) => (Array.isArray(v) ? v : []);
const blank = () => ({ cells: 0, askable: 0, production: 0, ...Object.fromEntries(STATES.map((s) => [s, 0])) });

/**
 * @param {{ lessons: { id: string, entries: object[] }[], events: object[], now: number }} x
 * @returns {{ lessons: { id: string, byFacet: Record<string, object> }[], facets: string[] }}
 */
export function coverageOf({ lessons, events, now }) {
  const pool = poolOf(lessons);
  const facets = new Set();
  const out = lessons.map((l) => {
    const byFacet = {};
    const seen = new Set();
    for (const entry of list(l.entries)) {
      if (entry.lesson !== l.id) continue;
      const key = `${entry.target.kind}:${entry.target.id}|${entry.facet}`;
      if (seen.has(key)) continue;
      seen.add(key);
      facets.add(entry.facet);
      const row = byFacet[entry.facet] ?? blank();
      const target = { kind: entry.target.kind, id: entry.target.id, lesson: l.id };
      const asked = pool.filter((r) => r.lesson === l.id && r.facet === entry.facet && r.target.kind === target.kind && r.target.id === target.id);
      const state = stateOf(events, target, now).state;
      byFacet[entry.facet] = {
        ...row, cells: row.cells + 1, askable: row.askable + (asked.length ? 1 : 0),
        production: row.production + (asked.some((r) => r.production) ? 1 : 0), [state]: row[state] + 1,
      };
    }
    return Object.freeze({ id: l.id, byFacet: Object.freeze(byFacet) });
  });
  return Object.freeze({ lessons: Object.freeze(out), facets: Object.freeze([...facets].sort()) });
}
