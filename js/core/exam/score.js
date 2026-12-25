// Scoring a paper: each item is made again from its pool row and seed (so the key never has to be kept or
// shown) and judged by its own item type's scorer. An answer that cannot be read is not judged; on a closed
// paper an item left unanswered counts as wrong. Each answer is one ledger attempt, lesson-qualified, with
// the item's own type and template (an exam is not a template of its own). Pure.
import { makeItem, scoreItem, ItemError } from '../learn/index.js';

const rowOf = (paper, pool, i) => {
  const item = paper.items[i];
  const row = item && (item.spec ? item : pool.find((r) => r.cell === item.cell));
  if (!row) throw new RangeError(`item ${i} of the paper is not in the pool`);
  return row;
};

/** The item with its key: for the scorer and for the results' right answer, never for the page. */
export function itemAt(paper, pool, i) {
  return makeItem(rowOf(paper, pool, i).itemType, rowOf(paper, pool, i).spec, paper.items[i].seed ?? 0);
}

/** A typed number with a point or a comma; null when it is not one. */
function numberOf(text) {
  const tidy = String(text ?? '').trim().replace(',', '.');
  return /^-?\d+(\.\d+)?$/u.test(tidy) ? Number(tidy) : null;
}

/**
 * @returns {{ outcome: 'right'|'wrong'|'partial' }|null} null when the answer is empty or cannot be read
 */
export function judgeAnswer(paper, pool, i, answer) {
  if (answer === undefined || answer === null || answer === '' || (Array.isArray(answer) && !answer.length)) return null;
  const item = itemAt(paper, pool, i);
  const given = item.type === 'transfer' && item.numeric ? numberOf(answer) : answer;
  if (given === null) return null;
  try { return { outcome: scoreItem(item, given).outcome }; } catch (e) { if (e instanceof ItemError) return null; throw e; }
}

/** Every item judged; one not answered or not readable is wrong. */
export function scorePaper(paper, pool, answers) {
  return paper.items.map((it, i) => {
    const judged = judgeAnswer(paper, pool, i, answers[i]);
    return Object.freeze({ n: i, cell: it.cell, outcome: judged ? judged.outcome : 'wrong', answered: Boolean(judged) });
  });
}

/** The ledger attempt of one answered item (without seq, at and session: the store fills them). */
export function attemptEvent(paper, i, outcome, { confidence, ms } = {}) {
  const it = paper.items[i];
  return {
    lesson: it.lesson, target: { kind: it.target.kind, id: it.target.id, lesson: it.lesson }, facet: it.facet, type: 'attempt',
    item: { type: it.itemType, template: it.itemType }, outcome, hints: 0,
    ...([1, 2, 3].includes(confidence) ? { confidence } : {}),
    ...(Number.isFinite(ms) && ms >= 0 ? { ms: Math.round(ms) } : {}),
  };
}
