/**
 * Pattern B6, "procedure with decision points and faults" (plan 3.2: procedural shape; primary view a decision
 * tree with fault injection). Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', layout, ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws for the core's state s (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, acts, pictures)
 *   actData / checkB6Act / answerOf              -> the learner's own work, keys computed by the simulator
 *   simulate(model, { procedure, conditions, fault })  -> the run every answer comes from
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * B6 never lifts: it is a figure pattern. Its model is mu-proc/1 (model.js), which the core's lesson validator
 * does not know; validateB6Lesson is B6's whole check, and checkLesson below hands it to the registry.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB6Lesson } from './lesson.js';
import { actData, checkB6Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: B6 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateB6Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB6Lesson, actData, checkB6Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { simulate, checkProc, graphOf } from './model.js';
