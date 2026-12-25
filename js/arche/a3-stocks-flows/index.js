/**
 * Pattern A3, "stocks and flows" (plan 3.2, note 27): stocks that fill and drain through flows, each flow under
 * one rate law of a closed set (constant, proportional to the stock, pulling toward a target); an integrator
 * runs the stock forward, the equilibrium is worked out exactly, and the document's own budget must close in
 * the model. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA3Act / answerOf              -> the learner's own work, keys computed by the model
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A3 never lifts: a stock and its flows are abstract (plan 3.5), so it is a figure pattern. Its model is
 * mu-stock/1 (model.js), which the core's lesson validator does not know; validateA3Lesson is A3's whole check.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA3Lesson } from './lesson.js';
import { actData, checkA3Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A3 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA3Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA3Lesson, actData, checkA3Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { ratesAt, equilibriumOf, simulate, timeToShare, checkStock } from './model.js';
