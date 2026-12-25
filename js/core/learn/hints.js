// The hint ladder (master prompt 8.3): focus attention, a conceptual cue, the relevant relation, one worked
// step, the full solution. Help carries no penalty, with one exception that is not a penalty but a fact:
// an answer given after the full solution was shown is not evidence that the learner can produce it.

export const HINT_STEPS = Object.freeze(['attend', 'cue', 'relation', 'worked', 'full']);

/** The next step after `used` steps have been taken, or null when the ladder is spent. */
export function nextHint(used) {
  if (!Number.isInteger(used) || used < 0 || used > HINT_STEPS.length) {
    throw new RangeError(`hints used must be a whole number from 0 to ${HINT_STEPS.length}`);
  }
  return used < HINT_STEPS.length ? HINT_STEPS[used] : null;
}

/** True when the full solution was shown: the attempt that follows earns no credit toward secure. */
export const hintBlocksCredit = (used) => used >= HINT_STEPS.length;
