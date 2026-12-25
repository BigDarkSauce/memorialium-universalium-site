/** Lookups shared by the rules. Pure. */

import { vars } from '../util/expr.js';
import { list, isObj, tryParse } from './schema.js';

export const ids = (items) => new Set(list(items).map((x) => x.id));
export const byId = (items) => new Map(list(items).map((x) => [x.id, x]));

/** Places a token can be: compartments and entities. */
export const placesOf = (mech) => [...list(mech.compartments), ...list(mech.entities)].map((x) => x.id);

/** Every name a rate law or a readout may read. */
export function knownNames(mech) {
  const names = new Set(['t', ...Object.keys(isObj(mech.params) ? mech.params : {})]);
  const places = placesOf(mech);
  for (const token of list(mech.tokens)) for (const place of places) names.add(`${token.id}.${place}`);
  for (const p of list(mech.processes)) names.add(`fired.${p.id}`);
  return names;
}

/** Names an expression reads; empty when it does not parse. */
export function namesIn(src) {
  const parsed = tryParse(src);
  return parsed.ast ? vars(parsed.ast) : [];
}

/** Tokens a process moves from one place to another: [{ token, from, to }]. */
export function crossings(process) {
  const out = [];
  for (const c of list(process.consumes)) {
    for (const p of list(process.produces)) {
      if (c.token === p.token && c.from !== p.to) out.push({ token: c.token, from: c.from, to: p.to });
    }
  }
  return out;
}

/** Every id the mechanism defines. */
export function allIds(mech) {
  const groups = ['compartments', 'barriers', 'entities', 'tokens', 'connections', 'processes', 'observables', 'quantities'];
  return new Set(groups.flatMap((g) => list(mech[g]).map((x) => x.id)));
}
