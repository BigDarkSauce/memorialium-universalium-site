// Knowledge gates with two ways through (master prompt 9.1, note 32 4.3). A row that opens a new question
// stands behind the previous question's answer: if the learner has not yet shown it, two doors: prove it
// (three items of that stage, two right with the production item among them) or take the detour (an inspect
// of that stage, which opens the gate whatever its outcome). A failed prove-out opens the detour; there is
// no third door that skips the prerequisite, and no gate stands on orient, camp or the boss. Pure.
import { PRODUCTION_ITEM_TYPES } from '../learn/index.js';
import { CHOICE_SUFFIX } from '../learn/credit.js';
import { rngOf } from './rng.js';

export const PROVE_ITEMS = 3;

export const startGate = (gate) => Object.freeze({ gate, open: Boolean(gate.open), door: null, doors: Object.freeze(['prove', 'detour']), failedProve: false });

/** Actions: prove, proved { results: [{ outcome, production }] }, detour, detoured. */
export function stepGate(state, action) {
  if (state.open) return state;
  switch (action.type) {
    case 'prove': return Object.freeze({ ...state, door: 'prove' });
    case 'detour': return Object.freeze({ ...state, door: 'detour' });
    case 'proved': {
      const right = action.results.filter((r) => r.outcome === 'right');
      const pass = right.length >= 2 && action.results.some((r) => r.production && r.outcome === 'right');
      return Object.freeze(pass ? { ...state, open: true, door: 'prove' } : { ...state, door: 'detour', failedProve: true });
    }
    case 'detoured': return Object.freeze({ ...state, open: true, door: 'detour' });
    default: throw new RangeError(`a gate knows no action "${action?.type}"`);
  }
}

/** A produced answer: a production type asked in its produced form (a transfer answered by picking is a choice). */
export const isProductionItem = (itemType, template = itemType) => PRODUCTION_ITEM_TYPES.includes(itemType) && !String(template).endsWith(CHOICE_SUFFIX);

/**
 * The detour's items (note 32 4.3): two items of the prerequisite stage, entries the map does not ask first,
 * each a new instance of its cell; never empty while the stage has an entry.
 */
export function detourItems(run, catalog, stageIndex, seed) {
  const rng = rngOf(seed);
  const ids = new Set(run.stages[stageIndex].entries);
  const onMap = new Set(run.rows.flat().flatMap((n) => n.items.map((it) => it.entry)));
  const pool = catalog.filter((e) => ids.has(e.id));
  const ordered = [...rng.shuffled(pool.filter((e) => !onMap.has(e.id))), ...rng.shuffled(pool.filter((e) => onMap.has(e.id)))];
  const asked = new Set(run.rows.flat().flatMap((n) => n.items.map((it) => `${it.entry}|${it.itemType}|${it.seed}`)));
  return ordered.slice(0, 2).map((e) => {
    const itemType = e.itemTypes[rng.int(e.itemTypes.length)];
    let s = 3000 + rng.int(1000);
    while (asked.has(`${e.id}|${itemType}|${s}`)) s += 1;
    return Object.freeze({ entry: e.id, itemType, seed: s });
  });
}

/** The prove-out's items: three of the prerequisite stage, a production item first among them. */
export function proveItems(run, catalog, stageIndex, seed) {
  const rng = rngOf(seed);
  const ids = new Set(run.stages[stageIndex].entries);
  const pool = catalog.filter((e) => ids.has(e.id));
  const production = (e) => e.itemTypes.filter((t) => PRODUCTION_ITEM_TYPES.includes(t));
  const first = rng.shuffled(pool.filter((e) => production(e).length))[0];
  const rest = rng.shuffled(pool.filter((e) => e !== first)).slice(0, PROVE_ITEMS - (first ? 1 : 0));
  return [first, ...rest].filter(Boolean).map((e, i) => {
    const types = i === 0 && first ? production(e) : e.itemTypes;
    const itemType = types[rng.int(types.length)];
    return Object.freeze({ entry: e.id, itemType, seed: 2000 + rng.int(1000), production: PRODUCTION_ITEM_TYPES.includes(itemType) });
  });
}
