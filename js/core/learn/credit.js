// Which attempts are evidence that the learner can produce the answer (plan 3.11, note 24 rule R23). One
// rule, read by the states (evidence.js) and by the scheduler (cards.js), so the two never disagree.

import { hintBlocksCredit } from './hints.js';

/** Item types in which the learner chooses among offered options. Choosing never earns credit. */
export const CHOICE_ITEM_TYPES = Object.freeze(['predict', 'recognise', 'classify']);
/** Item types in which the learner produces the answer (typed, ordered, placed or drawn). */
export const PRODUCTION_ITEM_TYPES = Object.freeze(['cloze', 'label', 'edge', 'order', 'diagnose', 'rebuild', 'transfer']);
/** A template that ends so is the choice form of a produced type (a transfer answered by picking a case). */
export const CHOICE_SUFFIX = '.choice';

/** Is this item answered by choosing among options? Such answers feed calibration and nothing else. */
export const isChoiceItem = (item) => CHOICE_ITEM_TYPES.includes(item?.type) || !PRODUCTION_ITEM_TYPES.includes(item?.type) || String(item?.template ?? '').endsWith(CHOICE_SUFFIX);

/**
 * The attempts of a list of events, in order, each marked: `choice` when it was answered by choosing,
 * `credited` when it is right, produced, not after the full hint and not after the answer was revealed in
 * that session. The events must all be about one target.
 * @returns {{ e: object, choice: boolean, credited: boolean, helped: boolean }[]} `helped`: right but not credited for help or a reveal
 */
export function creditRows(events) {
  const revealedIn = new Set();
  const out = [];
  for (const e of events) {
    if (e.type === 'reveal') revealedIn.add(e.session);
    if (e.type !== 'attempt') { out.push({ e, choice: false, credited: false, helped: false }); continue; }
    const choice = isChoiceItem(e.item);
    const aided = hintBlocksCredit(e.hints ?? 0) || revealedIn.has(e.session);
    const right = e.outcome === 'right';
    out.push({ e, choice, credited: right && !choice && !aided, helped: right && !choice && aided });
  }
  return out;
}
