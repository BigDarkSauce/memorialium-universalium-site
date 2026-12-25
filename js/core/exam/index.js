// The exam forge (plan 3.11): a coverage map over every lesson's catalogue, seeded mock papers with a stated
// blueprint, scoring by each item's own scorer, an honest readiness report, and per-target results.
// Pure: no DOM, no random source, no clock; the ledger, the seed and the time are arguments.

export { EXAM_TYPES, poolOf, specOf, viewOf } from './pool.js';
export { RELATION_WORDS, relationWord } from './words.js';
export { coverageOf } from './coverage.js';
export { FORMAT, MIN_PRODUCTION, DEFAULT_SIZE, MAX_SIZE, makePaper, paperFaults, lastSittingCells } from './paper.js';
export { itemAt, judgeAnswer, scorePaper, attemptEvent } from './score.js';
export { MIN_DELAYED, readinessOf } from './readiness.js';
export { reviewLink, resultsOf } from './results.js';
export { answerWords, rightWords } from './answer-words.js';
