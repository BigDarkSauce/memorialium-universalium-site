/**
 * Pattern A5, "cycle on state axes" (plan 3.2, note 27): a working cycle drawn on T–s axes, as the document
 * draws it: corners are states, legs keep what their law keeps (an isotherm its temperature, a reversible
 * adiabat its entropy), the area under a leg is its heat and the area inside the loop is the net work, all
 * checked exactly. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA5Act / answerOf              -> the learner's own work, keys computed by the model
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A5 is a figure pattern (plan 3.5): a state diagram is a 2D picture, and no structure-compiled part exists for
 * an engine in js/parts, so it never lifts.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA5Lesson } from './lesson.js';
import { actData, checkA5Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA5Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA5Lesson, actData, checkA5Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { loopOf, runOf, checkCycle } from './model.js';
