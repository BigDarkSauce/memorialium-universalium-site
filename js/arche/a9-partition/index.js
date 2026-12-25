/**
 * Pattern A9, "partition tree" (plan 3.2, note 27: "partition and filter tree": a whole split by successive
 * criteria into parts, with natural frequencies): every split covers its criterion's values once each and its
 * parts add up to it exactly; shares and rates are worked from the counts. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA9Act / answerOf              -> the learner's own work, keys computed from the tree
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A9 never lifts: a partition is abstract (plan 3.5), so it is a figure pattern. Its model is mu-part/1
 * (model.js), which the core's lesson validator does not know; validateA9Lesson is A9's whole check.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA9Lesson } from './lesson.js';
import { actData, checkA9Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A9 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA9Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA9Lesson, actData, checkA9Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { checkPart, routeOf, sumOf, percentOf, indexTree } from './model.js';
