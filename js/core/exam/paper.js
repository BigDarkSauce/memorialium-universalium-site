// A mock paper (plan 3.11): a seeded draw from the pool of the chosen lessons by a stated blueprint. The
// blueprint shares the paper evenly among the facets the lessons can be asked on, draws production items
// first (typed, ordered, a relation) and allows choices only up to a stated share; it never pads a short
// pool with choices, and says so (`short`). Nothing the learner was asked in their last sitting is drawn.
// Seeded variation picks which entries and which seed each item is made with (the order of steps, the case of
// a transfer, the lures); a fact or a key never changes. The paper holds no key. Pure.
import { rng, shuffled } from '../learn/items/_base.js';
import { viewOf } from './pool.js';

export const FORMAT = 'mu-exam/1';
/** At least this share of a paper's items are production items. */
export const MIN_PRODUCTION = 0.8;
export const DEFAULT_SIZE = 12;
export const MAX_SIZE = 40;
const MAX_SEED = 1000;
const list = (v) => (Array.isArray(v) ? v : []);

/** The session of the learner's latest attempt, and the cells it asked (`lesson/kind:id|facet`). */
export function lastSittingCells(events) {
  const attempts = list(events).filter((e) => e.type === 'attempt');
  if (!attempts.length) return new Set();
  const session = attempts[attempts.length - 1].session;
  return new Set(attempts.filter((e) => e.session === session).map((e) => `${e.lesson}/${e.target.kind}:${e.target.id}|${e.facet}`));
}

const cellOf = (row) => `${row.lesson}/${row.target.kind}:${row.target.id}|${row.facet}`;

/**
 * @param {{ pool: object[], lessons: string[], events: object[], now: number, seed: number, size?: number, lang: 'en'|'ru', timed?: boolean }} x
 * @returns {object} `{ format, id, seed, at, lang, lessons, timed, minutes, short, blueprint, items }`; items
 *   `{ n, cell, lesson, itemType, facet, target, seed }`, no key
 */
export function makePaper({ pool, lessons, events, now, seed, size = DEFAULT_SIZE, lang, timed = false }) {
  if (!Number.isInteger(seed) || seed < 0) throw new RangeError('a paper needs a seed: a whole number, zero or more');
  if (!Number.isInteger(size) || size < 1 || size > MAX_SIZE) throw new RangeError(`a paper has 1 to ${MAX_SIZE} items`);
  const next = rng(seed);
  const recent = lastSittingCells(events);
  const usable = pool.filter((r) => lessons.includes(r.lesson) && !recent.has(cellOf(r)));
  const facets = [...new Set(usable.map((r) => r.facet))].sort();
  const byFacet = new Map(facets.map((f) => [f, { prod: shuffled(usable.filter((r) => r.facet === f && r.production), next), choice: shuffled(usable.filter((r) => r.facet === f && !r.production), next) }]));
  const picked = [];
  const cells = new Set();
  const maxChoice = Math.floor(size * (1 - MIN_PRODUCTION));
  let choices = 0;
  const take = (bag, allowChoice) => {
    while (bag.prod.length) { const r = bag.prod.shift(); if (!cells.has(cellOf(r)) && viewOf(r, 0, lang)) return r; }
    while (allowChoice && bag.choice.length) { const r = bag.choice.shift(); if (!cells.has(cellOf(r)) && viewOf(r, 0, lang)) return r; }
    return null;
  };
  for (let round = 0; picked.length < size && round < size; round += 1) {
    let added = false;
    for (const f of shuffled(facets, next)) {
      if (picked.length >= size) break;
      const r = take(byFacet.get(f), choices < maxChoice && (picked.length + 1) * (1 - MIN_PRODUCTION) >= choices + 1);
      if (!r) continue;
      if (!r.production) choices += 1;
      cells.add(cellOf(r));
      picked.push(r);
      added = true;
    }
    if (!added) break;
  }
  const items = picked.map((r, n) => Object.freeze({ n, cell: r.cell, lesson: r.lesson, itemType: r.itemType, facet: r.facet, target: r.target, seed: Math.floor(next() * MAX_SEED) }));
  return Object.freeze({
    format: FORMAT, id: `p-${seed}-${Math.max(0, Math.floor(now)).toString(36)}`, seed, at: now, lang,
    lessons: Object.freeze([...lessons]), timed: Boolean(timed), minutes: timed ? items.length * 2 : null,
    short: items.length < size, blueprint: blueprintOf(items, size), items: Object.freeze(items),
  });
}

function blueprintOf(items, size) {
  const count = (key) => items.reduce((o, i) => ({ ...o, [i[key]]: (o[i[key]] ?? 0) + 1 }), {});
  const produced = items.filter((i) => !['recognise', 'predict'].includes(i.itemType)).length;
  return Object.freeze({ size, facets: Object.freeze(count('facet')), types: Object.freeze(count('itemType')), minProduction: MIN_PRODUCTION, production: items.length ? produced / items.length : 0 });
}

/** What breaks a paper's own blueprint: a cell asked twice, too few production items, counts that disagree. */
export function paperFaults(paper, pool) {
  const out = [];
  const cells = paper.items.map((i) => i.cell);
  if (new Set(cells).size !== cells.length) out.push('a cell is asked twice');
  if (paper.items.length && paper.blueprint.production < MIN_PRODUCTION) out.push(`production share ${paper.blueprint.production} under ${MIN_PRODUCTION}`);
  const facets = Object.values(paper.blueprint.facets).reduce((s, n) => s + n, 0);
  if (facets !== paper.items.length) out.push('the blueprint does not count every item');
  for (const i of paper.items) if (!pool.some((r) => r.cell === i.cell)) out.push(`${i.cell} is not in the pool`);
  return out;
}
