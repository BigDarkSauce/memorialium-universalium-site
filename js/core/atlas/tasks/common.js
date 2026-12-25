/** What the five map tasks share: a seeded choice, "has the learner met this", and the event a score writes. Pure. */
import { FOG_STATES } from '../fog.js';

/** A small seeded generator (mulberry32 over a string hash). The seed picks which task, never its facts. */
export function rngOf(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  let a = h >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (items) => items[Math.floor(next() * items.length)];
  const shuffle = (items) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { next, pick, shuffle };
}

const MET = FOG_STATES.indexOf('met');
/** Has the learner at least met this node? A task is never made from anything less. */
export const met = (fog, id) => FOG_STATES.indexOf(fog?.nodes?.get(id)?.state) >= MET;

/**
 * How each map task counts in the ledger (js/core/learn): the item type says whether the learner produced
 * the answer (edge, rebuild) or picked it from what was offered (recognise, which earns no credit there).
 */
const LEDGER = Object.freeze({
  'rebuild-edge': { item: 'edge', facet: 'construct' },
  'complete-skeleton': { item: 'rebuild', facet: 'construct' },
  'trace-path': { item: 'edge', facet: 'construct' },
  'place-node': { item: 'recognise', facet: 'recall' },
  find: { item: 'recognise', facet: 'recall' },
});

/** The mu-ledger/1 event of one scored unit. The caller adds seq, at and session. */
export const attempt = (task, lesson, target, outcome) => ({
  lesson, target: { kind: target.kind, id: target.id }, facet: LEDGER[task].facet, type: 'attempt',
  item: { type: LEDGER[task].item, template: `atlas.${task}` }, outcome,
});

/** right when every part is, wrong when none is, partial between. */
export const outcomeOf = (flags) => (flags.length > 0 && flags.every(Boolean) ? 'right' : flags.some(Boolean) ? 'partial' : 'wrong');

export const SYMMETRIC = Object.freeze(['contrast', 'analogy', 'contradicts']);
