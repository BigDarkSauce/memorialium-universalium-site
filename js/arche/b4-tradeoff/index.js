/**
 * Pattern B4, "trade-off map" (plan 3.2: normative shape, scenario branches): options weighed against criteria,
 * who gains and who pays, the weightings the document states and the conclusions it draws. B4 never crowns a
 * winner the document does not: it shows what follows from each stated weighting and leaves blank cells blank.
 * Pure. Read FORM.md first.
 *
 *   compile(lesson)                                -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })           -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, opts)       -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })            -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkB4Act / answerOf                -> the learner's own work, keys computed by the evaluator
 *   rankBy, compareOptions, dominatedOf, effectsOf -> the evaluator (model.js)
 *   catalogOf(lesson)                              -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })                 -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * B4 never lifts: a trade-off is abstract (plan 3.5), so it is a figure pattern. Its model is mu-trade/1.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB4Lesson } from './lesson.js';
import { actData, checkB4Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: B4 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateB4Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB4Lesson, actData, checkB4Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { rankBy, compareOptions, dominatedOf, effectsOf, checkTrade } from './model.js';
