/**
 * Pattern A2, "closed loop" (plan 3.2, note 27): variables joined by signed links that close on themselves. A
 * loop's sign is the product of its links' signs: a positive loop runs away, a negative one holds a level. Where
 * the document states its rules, the level a negative loop holds is shown as a run. Pure. Read FORM.md first.
 *
 *   compile(lesson)                                   -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang, run })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved, free }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })               -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA2Act / answerOf                   -> the learner's own work, keys computed by the model
 *   loopSign / loopFate / runSeries / propagate       -> the model
 *   catalogOf(lesson)                                 -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })                    -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A2 is a figure pattern: a feedback loop is abstract, and no part in js/parts is a structure-compiled picture of
 * one (plan 3.5 allows a lift only where it is taught and adds something). Its model is mu-loop/1 (model.js).
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA2Lesson } from './lesson.js';
import { actData, checkA2Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A2 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA2Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA2Lesson, actData, checkA2Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { loopSign, loopFate, runSeries, propagate, checkLoop } from './model.js';
