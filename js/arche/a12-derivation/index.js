/**
 * Pattern A12, "derivation chain" (plan 3.2, note 27): a chain of steps from premises to a result, each step one
 * named rule applied to lines it cites, checked by the program (exact rational arithmetic where it can, seeded
 * sampled points where it cannot). Pure. Read FORM.md first.
 *
 *   compile(lesson)                                       -> compiled   { id, view: 'figure', ancestors, rowsOf }
 *   frame(lesson, compiled, s, { lang })                  -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })                   -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA12Act / answerOf                      -> the learner's own work, keys computed from the model
 *   checkDeriv(model, { claims })                         -> the model's faults: every step's rule applied and compared
 *   catalogOf(lesson)                                     -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })                        -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A12 never lifts: a derivation is abstract (plan 3.5), so it is a figure pattern. Its model is mu-deriv/1
 * (model.js), which the core's lesson validator does not know; validateA12Lesson is A12's whole check.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA12Lesson } from './lesson.js';
import { actData, checkA12Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A12 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA12Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA12Lesson, actData, checkA12Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { checkDeriv, orderOf, exampleValues } from './model.js';
