// Memory states replayed from the ledger: one FSRS card per (target, facet), never stored.

import { DAY_MS, TARGET_KINDS, cellKey, targetOf, eventKey } from './ledger.js';
import { newCard, review, retrievability, gradeOf } from './fsrs.js';
import { creditRows } from './credit.js';

/**
 * The attempts that review a card, each with its grade: a credited answer takes its own grade (fsrs.js
 * `gradeOf`); any wrong answer, and a produced answer right only with the full hint or after a reveal,
 * reviews as Again; a choice answered right reviews nothing (it feeds only calibration). An uncredited right
 * answer can therefore never push a review further out, and a wrong one always brings it nearer.
 */
function reviewsOf(events) {
  const byTarget = new Map();
  for (const e of events) (byTarget.get(eventKey(e)) ?? byTarget.set(eventKey(e), []).get(eventKey(e))).push(e);
  const graded = [];
  for (const list of byTarget.values()) {
    for (const r of creditRows(list)) {
      if (r.e.type !== 'attempt' || (r.choice && r.e.outcome === 'right')) continue;
      graded.push({ e: r.e, grade: r.credited ? gradeOf(r.e) : 1 });
    }
  }
  return graded.sort((a, b) => a.e.seq - b.e.seq);
}

/** Map of `cellKey(target, facet)` to the card that the attempts so far leave behind. */
export function cardsOf(events) {
  const cards = new Map();
  for (const { e, grade } of reviewsOf(events)) {
    const key = cellKey(targetOf(e), e.facet);
    cards.set(key, review(cards.get(key) ?? newCard(), grade, e.at));
  }
  return cards;
}

/**
 * The scheduler checked against what happened (note 24 section 5.5): for every review that came a day or
 * more after the one before, the recall probability FSRS predicted and whether the answer was right, per
 * kind of target. FSRS was fitted to flashcards; this is how a drift on relations or claims would show.
 */
export function schedulerCheck(events) {
  const cards = new Map();
  const sums = Object.fromEntries(TARGET_KINDS.map((kind) => [kind, { n: 0, right: 0, sum: 0 }]));
  for (const { e, grade } of reviewsOf(events)) {
    const key = cellKey(targetOf(e), e.facet);
    const card = cards.get(key) ?? newCard();
    if (card.last !== null && e.at - card.last >= DAY_MS) {
      const s = sums[e.target.kind];
      s.n += 1;
      s.right += e.outcome === 'right' ? 1 : 0;
      s.sum += retrievability(card, e.at);
    }
    cards.set(key, review(card, grade, e.at));
  }
  return Object.fromEntries(TARGET_KINDS.map((kind) => {
    const { n, right, sum } = sums[kind];
    return [kind, { n, right, predicted: n ? sum / n : null }];
  }));
}
