/**
 * Pattern A6, "cyclic pathway" (plan 3.2, note 27): a ring of steps that makes its starting carrier again (the
 * Calvin cycle). Counts are exact (rationals): every step balances the element followed, the carrier is made
 * again exactly, and the totals the document states for a number of turns are what the steps give. Pure. Read
 * FORM.md first.
 *
 *   compile(lesson) -> compiled { id, view: 'figure', ancestors }      stateFor(lesson, compiled, nodeId, { lang, solved })
 *   frame, begin, tick, checkAct, thumbnailState (room.js)             catalogOf (items.js)
 *   checkLesson(lesson, { sourceText }) -> faults                      fromSpec(spec, unit), FILL (spec.js)
 *
 * A6 is abstract (plan 3.5): a figure, never a lift.
 */
import { compile, stateFor, ringOf, ID, TITLE, PatternError } from './state.js';
import { validateA6Lesson } from './lesson.js';
import { actData, checkA6Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

export function checkLesson(lesson, opts = {}) {
  const faults = validateA6Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, ringOf, PatternError, validateA6Lesson, actData, checkA6Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { chainOf, ledgerOf, checkCycle, carrierOf } from './model.js';
