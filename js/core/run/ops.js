// The approaches a run node can take to a stage of the argument (note 32 4.2), each made of the item types
// the S3 learning core can generate and score from the lesson's model. An approach with no items in a stage
// is not offered there. Anchors (orient, camp, boss) and the repair node are kinds, not approaches.
import { MEDIAN_MS } from '../learn/index.js';

export const OPS = Object.freeze({
  inspect: Object.freeze({ itemTypes: Object.freeze(['cloze', 'recognise']), facets: Object.freeze(['recall']) }),
  predict: Object.freeze({ itemTypes: Object.freeze(['predict']), facets: Object.freeze(['predict']) }),
  trace: Object.freeze({ itemTypes: Object.freeze(['edge']), facets: Object.freeze(['explain']) }),
  build: Object.freeze({ itemTypes: Object.freeze(['order']), facets: Object.freeze(['procedure', 'construct']) }),
  transfer: Object.freeze({ itemTypes: Object.freeze(['transfer']), facets: Object.freeze(['quantitative', 'transfer']) }),
});
export const OP_NAMES = Object.freeze(Object.keys(OPS));
export const ANCHORS = Object.freeze(['orient', 'camp', 'boss']);
export const KINDS = Object.freeze([...ANCHORS, ...OP_NAMES, 'repair']);

/** The approach an entry belongs to: by the item types it can be asked as. */
export function opOf(entry) {
  for (const name of OP_NAMES) if (entry.itemTypes.some((t) => OPS[name].itemTypes.includes(t))) return name;
  return null;
}

/** The item types of an entry this approach may ask it as. */
export const typesFor = (op, entry) => entry.itemTypes.filter((t) => OPS[op]?.itemTypes.includes(t));

// The timing model (stated, not measured on learners): reading and answering an item takes twice the S3
// core's typical time for a learner who knows the answer (MEDIAN_MS), then about 15 s to read the verdict;
// a node's brief takes 20 s. Orient is one minute; camp a minute and a half.
export const READ_FACTOR = 2;
export const FEEDBACK_MS = 15000;
export const BRIEF_MS = 20000;
export const ORIENT_MS = 60000;
export const CAMP_MS = 90000;

export const itemMs = (itemType) => READ_FACTOR * (MEDIAN_MS[itemType] ?? 20000) + FEEDBACK_MS;
export const nodeMs = (items) => BRIEF_MS + items.reduce((s, it) => s + itemMs(it.itemType), 0);
