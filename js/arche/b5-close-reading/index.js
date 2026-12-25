/**
 * Pattern B5, "close reading (passage, interpretation, frame)" (plan 3.2: humanities shape; primary view an
 * annotated passage). Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws for the core's state s (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, passage, model, references, words, acts, pictures)
 *   actData / checkB5Act / answerOf              -> the learner's own work, keys computed from the model
 *   spanOf / schemeOf / linesOf                  -> a span's exact range, a stanza's counted rhyme scheme, the numbered lines
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * B5 never lifts: it is a figure pattern. Its model is mu-read/1 (model.js), which the core's lesson validator
 * does not know; validateB5Lesson is B5's whole check, and checkLesson below hands it to the registry.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB5Lesson } from './lesson.js';
import { actData, checkB5Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: B5 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateB5Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB5Lesson, actData, checkB5Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { checkRead, spanOf, schemeOf, linesOf } from './model.js';
