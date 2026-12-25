/**
 * Pattern A4, "transformation with conservation" (plan 3.2, note 27): a mass carried through a chain of steps
 * (a source, a split, a reaction) with one element followed through every step; reactions balance in atoms and
 * in mass, and every step hands on all the element it receives, checked exactly. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA4Act / answerOf              -> the learner's own work, keys computed by the model
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A4 is a figure pattern: no structure-compiled part exists for a molecule in js/parts, and a mass balance is
 * abstract (plan 3.5), so it never lifts.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA4Lesson } from './lesson.js';
import { actData, checkA4Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA4Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA4Lesson, actData, checkA4Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { chainOf, runOf, reactionFaults, checkConserve } from './model.js';
