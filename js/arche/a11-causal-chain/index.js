/**
 * Pattern A11, "causal chain" (plan 3.2, note 27): variables that rise or fall and signed links between them,
 * each resting on a stated mechanism or on evidence; a qualitative engine works out what an intervention does
 * downstream. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', layer, slot, ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA11Act / answerOf             -> the learner's own work, keys computed by propagation
 *   propagate(model, { set, cut, conditions })   -> how each variable moves
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A11 never lifts: a causal chain is abstract (plan 3.5), so it is a figure pattern. Its model is mu-cause/1
 * (model.js), which the core's lesson validator does not know; validateA11Lesson is A11's whole check.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA11Lesson } from './lesson.js';
import { actData, checkA11Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A11 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA11Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA11Lesson, actData, checkA11Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { propagate, checkCause, pathsBetween } from './model.js';
