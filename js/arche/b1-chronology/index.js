/**
 * Pattern B1, "chronology with sources" (plan 3.2: historical shape; primary view a timeline with source
 * cards). Pure. Read FORM.md first; the room drives it by docs/rebuild/PATTERN-CONTRACT.md.
 *
 *   compile(lesson)                                -> compiled   { id, view: 'figure', span, ticks, ancestors }
 *   frame(lesson, compiled, s, { lang })           -> what the room draws for the core's state `s` (room.js)
 *   begin / tick                                   -> a still: a chronology has no run
 *   checkAct(lesson, compiled, nodeId, answer, o)  -> the room's judgement (room.js); checkB1Act is B1's own
 *   stateFor(lesson, compiled, nodeId, { lang })   -> the state figure.js draws
 *   validateB1Lesson(lesson, { sourceText })       -> faults (knowledge, reasoning, dates, references, words, acts)
 *   catalogOf(lesson)                              -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })                 -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * B1 never lifts: it is a figure pattern. Its model is mu-chron/1 (model.js), which the core's lesson
 * validator does not know; checkLesson below is B1's whole check, and the registry hands it over.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB1Lesson } from './lesson.js';
import { actData, checkB1Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: B1 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateB1Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB1Lesson, actData, checkB1Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState, hostLesson } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL, COMPILED_FLOOR, thinFaults } from './spec.js';
export { PRODUCTION_FORMS, productionFaults } from './acts.js';
export { checkChron, parseDate, intervalOf, sourceKindOf } from './model.js';
