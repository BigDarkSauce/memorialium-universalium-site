// Fail-forward (master prompt 9.3, note 32 4.5): every failed item writes a consequence with all nine fields,
// and a failure, a sure partial or a sure wrong answer opens a repair card that closes only on a right
// answer to a new instance at least a day later. Nothing earned is taken away. Pure.
import { DAY_MS } from '../learn/index.js';

export const CONSEQ_FIELDS = Object.freeze(['initial', 'prediction', 'intervention', 'changes', 'principle', 'outcome', 'diagnosis', 'repair', 'explanation']);
const SURE = 3;

/** The error type of a wrong answer (note 24): sure and wrong is a misconception, half sure a confusion, else a gap. */
export const diagnosisOf = (confidence) => (confidence === SURE ? 'misconception' : confidence === 2 ? 'confusion' : 'gap');

/**
 * The consequence of one failed item, its nine fields as data (the page says them in words).
 * @param {{ node: object, index: number, result: object, right: string, claim: string, stageOf: string }} x
 */
export function consequenceOf({ node, index, result, right, claim, stageOf }) {
  const item = node.items[index];
  return Object.freeze({
    at: result.at, node: node.id, entry: item.entry, itemType: item.itemType, seed: item.seed,
    fields: Object.freeze({
      initial: { stage: node.stage, question: stageOf, approach: node.kind },
      prediction: String(result.given ?? ''),
      intervention: `${node.kind}:${item.itemType}`,
      changes: { given: String(result.given ?? ''), model: String(right) },
      principle: claim,
      outcome: result.outcome,
      diagnosis: diagnosisOf(result.confidence),
      repair: result.confidence === SURE || result.outcome === 'wrong' ? 'card' : 'none',
      explanation: claim,
    }),
  });
}

/**
 * The repair card an encounter opens, or null: on F, on a P answered sure, on a sure wrong answer even in
 * an S. It holds the first wrong item, the learner's own wrong answer, and the earliest time it may close.
 */
export function repairOf(node, outcome, results) {
  const wrong = results.findIndex((r) => r.outcome !== 'right');
  if (wrong < 0) return null;
  const sureWrong = results.some((r) => r.outcome === 'wrong' && r.confidence === SURE);
  const sure = results[wrong].confidence === SURE;
  if (!(outcome === 'F' || (outcome === 'P' && sure) || sureWrong)) return null;
  const at = results[wrong].at;
  const item = node.items[wrong];
  return Object.freeze({
    id: `repair:${node.id}:${item.entry}:${at}`, entry: item.entry, itemType: item.itemType, seed: item.seed,
    openedAt: at, closesAfter: at + DAY_MS, wrong: String(results[wrong].given ?? ''), diagnosis: diagnosisOf(results[wrong].confidence),
  });
}

/** Whether an answer closes a card: the same cell, right, a new instance, a day or more after it opened. */
export const repairCloses = (card, a) => a.entry === card.entry && a.outcome === 'right' && a.seed !== card.seed && a.at >= card.closesAfter;
