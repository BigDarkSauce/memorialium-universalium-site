/**
 * Orders under a partial order: what a rebuild from memory is checked against, whatever model gives the
 * [before, after] pairs (a mechanism's "what feeds what", a sampling model's stages). Pure.
 */

const list = (v) => (Array.isArray(v) ? v : []);
const MAX_COUNTED_ITEMS = 7;

/**
 * @param {[string, string][]} edges pairs [before, after] @param {string[]} items @param {string[]|string} order
 * @returns {{ correct: boolean, firstWrongIndex: number, misplaced: string[] }} the first place holding something
 *   whose predecessor comes later (or -1), and every item that stands before one of its predecessors
 */
export function checkOrderBy(edges, items, order) {
  const asList = typeof order === 'string' && order.includes(',') ? order.split(',') : order;
  const given = list(asList).map(String);
  const complete = Array.isArray(asList) && given.length === list(items).length && list(items).every((id) => given.includes(id));
  if (!complete) return { correct: false, firstWrongIndex: 0, misplaced: given };
  const at = new Map(given.map((id, i) => [id, i]));
  const early = (id, i) => edges.some(([before, after]) => after === id && at.get(before) > i);
  const firstWrongIndex = given.findIndex(early);
  return { correct: firstWrongIndex === -1, firstWrongIndex, misplaced: given.filter(early) };
}

/** How many orders of the items meet the bar (counted only for short lists; otherwise 0 for "not counted"). */
export function rightOrdersBy(edges, items) {
  const ids = list(items);
  if (ids.length > MAX_COUNTED_ITEMS) return 0;
  const count = (placed, left) => (left.length === 0 ? 1 : left.reduce((sum, id) => (
    edges.every(([before, after]) => after !== id || placed.includes(before)) ? sum + count([...placed, id], left.filter((x) => x !== id)) : sum), 0));
  return count([], ids);
}

/**
 * The order a rebuild starts from: the one the lesson shows when that is a wrong order, else the first
 * rotation or swap of the items that is wrong. Never a right order, so an untouched list earns nothing.
 */
export function startOrderBy(edges, items, shown) {
  const ids = list(items);
  const wrong = (order) => order.length === ids.length && ids.every((id) => order.includes(id)) && !checkOrderBy(edges, ids, order).correct;
  if (wrong(list(shown))) return list(shown).slice();
  const tries = [ids.slice().reverse(), ...ids.map((_, i) => [...ids.slice(i), ...ids.slice(0, i)])];
  return tries.find(wrong) ?? ids.slice().reverse();
}

/** One right order: the items as listed, each moved only as far back as its predecessors demand. */
export function rightOrderBy(edges, items) {
  const out = [];
  const left = list(items).slice();
  while (left.length) {
    const i = left.findIndex((id) => edges.every(([before, after]) => after !== id || out.includes(before)));
    out.push(...left.splice(i === -1 ? 0 : i, 1));
  }
  return out;
}
