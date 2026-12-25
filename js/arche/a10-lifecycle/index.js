/**
 * Pattern A10, "lifecycle state machine" (plan 3.2, note 27): the stages of a life and the events that move it
 * on, as a mu-chart/2 statechart run by the S4 core (js/core/chart: engine, checker, mutation). The checker's
 * properties are the lesson's stated behaviours; every key of the learner's work is computed by the engine.
 * Drawn as the S4 textbook plate (js/figure/chart) from layouts stored at authoring time. Pure. Read FORM.md.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, chart, properties, layouts, words, numbers, acts, pictures)
 *   actData / checkA10Act / answerOf             -> the learner's own work, keys computed by the engine
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang, layouts })      -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A10 never lifts: a lifecycle's stages are abstract (plan 3.5), so it is a figure pattern.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA10Lesson } from './lesson.js';
import { actData, checkA10Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA10Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA10Lesson, actData, checkA10Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { chartIn, lifeReport, runTo, replay, FORMAT } from './model.js';
