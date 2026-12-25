// The item types, one file each, one shape: { type, make(spec, seed) -> item, score(item, answer) }.

import { ItemError } from './_base.js';
import predict from './predict.js';
import recognise from './recognise.js';
import classify from './classify.js';
import cloze from './cloze.js';
import label from './label.js';
import edge from './edge.js';
import order from './order.js';
import diagnose from './diagnose.js';
import rebuild from './rebuild.js';
import transfer from './transfer.js';

export { ItemError };
export const ITEM_TYPES = Object.freeze({ recognise, classify, cloze, label, edge, order, predict, diagnose, rebuild, transfer });

function typeOf(name) {
  if (!Object.hasOwn(ITEM_TYPES, name)) throw new ItemError(`no item type "${name}"`);
  return ITEM_TYPES[name];
}

/** An item of the named type, made from typed data and a seed. */
export const makeItem = (type, spec, seed) => typeOf(type).make(spec, seed);

/** `{ outcome, facet, ... }` for an answer to an item. */
export const scoreItem = (item, answer) => typeOf(item.type).score(item, answer);

/** The item as the learner may see it: without its key. */
export function shownOf(item) {
  // An order's pairs are its key too: with them a page could sort the steps for the learner.
  const { key, pairs, ...rest } = item;
  return rest;
}
