// FSRS-6 as pure functions: one memory state (stability, difficulty, time of last review) per target and
// facet. Written from the published description of the algorithm, not from any implementation:
//   https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm (sections FSRS-6, FSRS-5,
//   FSRS-4.5 and FSRS v4; read 2026-11-16). Weights are that page's FSRS-6 defaults, unchanged.
// What is ours and what is recalled from memory is listed in docs/research/36-fsrs-parameters.md.
// Stability S is the number of days after which recall probability falls to 0.9. Times are milliseconds.

import { DAY_MS } from './ledger.js';

export const FSRS_VERSION = 'FSRS-6';
export const FSRS_WEIGHTS = Object.freeze([
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
]);
export const DESIRED_RETENTION = 0.9;
/**
 * A sure right answer faster than this (milliseconds) grades Easy; slower, Good. Per item type, set by the
 * authors as a typical time for a learner who knows the answer (not measured on learners: note 36).
 */
export const MEDIAN_MS = Object.freeze({
  predict: 6000, recognise: 5000, classify: 7000, cloze: 9000, label: 9000, edge: 12000,
  order: 25000, diagnose: 20000, rebuild: 40000, transfer: 30000,
});
const W = FSRS_WEIGHTS;
const DECAY = W[20];
const FACTOR = 0.9 ** (-1 / DECAY) - 1;      // makes R(S, S) = 0.9
const MIN_STABILITY = 0.001;
const MIN_DIFFICULTY = 1;
const MAX_DIFFICULTY = 10;

const clampD = (d) => Math.min(MAX_DIFFICULTY, Math.max(MIN_DIFFICULTY, d));
const initialDifficulty = (grade) => W[4] - Math.exp(W[5] * (grade - 1)) + 1;
const curve = (days, stability) => (1 + FACTOR * days / stability) ** -DECAY;

/** A card that has never been reviewed. */
export const newCard = () => Object.freeze({ stability: 0, difficulty: 0, last: null, reps: 0, lapses: 0 });

/** Probability of recall at `now`, from 0 to 1; 0 for a card never reviewed. */
export function retrievability(card, now) {
  if (card.last === null) return 0;
  const days = Math.max(0, (now - card.last) / DAY_MS);
  return curve(days, card.stability);
}

/** Days until recall probability falls to `retention`. Equal to the stability at 0.9. */
export function intervalDays(stability, retention = DESIRED_RETENTION) {
  if (!(retention > 0 && retention < 1)) throw new RangeError('retention must be between 0 and 1');
  return (stability / FACTOR) * (retention ** (-1 / DECAY) - 1);
}

/** When the card falls to the desired retention, in milliseconds; null for a card never reviewed. */
export function dueAt(card, retention = DESIRED_RETENTION) {
  if (card.last === null) return null;
  return card.last + intervalDays(card.stability, retention) * DAY_MS;
}

function nextDifficulty(difficulty, grade) {
  const delta = -W[6] * (grade - 3);
  const damped = difficulty + delta * (MAX_DIFFICULTY - difficulty) / 9;
  return clampD(W[7] * initialDifficulty(4) + (1 - W[7]) * damped);
}

function afterRecall(card, grade, r) {
  const hard = grade === 2 ? W[15] : 1;
  const easy = grade === 4 ? W[16] : 1;
  const growth = Math.exp(W[8]) * (11 - card.difficulty) * card.stability ** -W[9] * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy;
  return card.stability * (growth + 1);
}

function afterLapse(card, r) {
  const fresh = W[11] * card.difficulty ** -W[12] * ((card.stability + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - r));
  return Math.min(card.stability, fresh);
}

function sameDay(card, grade) {
  const next = card.stability * Math.exp(W[17] * (grade - 3 + W[18])) * card.stability ** -W[19];
  return grade >= 3 ? Math.max(card.stability, next) : next;
}

function nextStability(card, grade, now) {
  if ((now - card.last) < DAY_MS) return sameDay(card, grade);
  const r = retrievability(card, now);
  return grade === 1 ? afterLapse(card, r) : afterRecall(card, grade, r);
}

/** The card after one review at `now` with grade 1 (again), 2 (hard), 3 (good) or 4 (easy). A new card. */
export function review(card, grade, now) {
  if (![1, 2, 3, 4].includes(grade)) throw new RangeError('grade must be 1, 2, 3 or 4');
  if (!Number.isFinite(now)) throw new RangeError('now must be a time in milliseconds');
  if (card.last === null) {
    return Object.freeze({ stability: W[grade - 1], difficulty: clampD(initialDifficulty(grade)), last: now, reps: 1, lapses: 0 });
  }
  if (now < card.last) throw new RangeError('a review cannot come before the last one');
  return Object.freeze({
    stability: Math.max(MIN_STABILITY, nextStability(card, grade, now)),
    difficulty: nextDifficulty(card.difficulty, grade),
    last: now,
    reps: card.reps + 1,
    lapses: card.lapses + (grade === 1 ? 1 : 0),
  });
}

/**
 * The grade of an attempt (note 24, rule R9). The learner is never asked to rate recall.
 * wrong or partial: again. right with any hint: hard. right: good. right, unaided, sure and faster than
 * the item's median time: easy (only when the event carries `ms` and `medianMs`).
 */
export function gradeOf(e) {
  if (!e || e.type !== 'attempt') throw new TypeError('only an attempt has a grade');
  if (e.outcome !== 'right') return 1;
  if ((e.hints ?? 0) > 0) return 2;
  // The time an answer is compared with: the event's own median where it carries one, else its item type's.
  const median = Number.isFinite(e.medianMs) ? e.medianMs : MEDIAN_MS[e.item?.type];
  const fast = Number.isFinite(e.ms) && Number.isFinite(median) && e.ms < median;
  return e.confidence === 3 && fast ? 4 : 3;
}
