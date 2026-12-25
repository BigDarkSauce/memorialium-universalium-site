/**
 * Pattern B7, "assembly (parts, dependencies, tests)" (plan 3.2, 3.10): parts joined into a series loop in an
 * order that keeps every dependency, probed with meters, then broken on purpose (a part opened, a part shorted by
 * wrong wiring) with the consequence ledger written by the simulator. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang })         -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkB7Act / answerOf              -> the learner's own work, keys computed by the model
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * B7 is a figure pattern here: the room hosts a pattern-owned model only as a figure (the 3D stage is hosted for
 * mu-mech/1 lessons alone), so the assembly is a schematic whose parts fly into the loop as they are placed.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB7Lesson } from './lesson.js';
import { actData, checkB7Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateB7Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB7Lesson, actData, checkB7Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { simulate, validOrder, orderKey, orderCount, ledgerOf, checkAssembly } from './model.js';
