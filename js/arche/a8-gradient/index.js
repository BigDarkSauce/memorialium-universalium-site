/**
 * Pattern A8, "gradient across a barrier" (plan 3.2, note 27): a difference in temperature, concentration,
 * pressure or charge across a barrier drives a flux down the gradient. One algebra serves a closed set of laws
 * (Fourier, Fick, Darcy, Ohm): each layer resists by its thickness over its coefficient, resistances in series
 * add, and the flux per area is the difference over their sum. Pure. Read FORM.md first.
 *
 *   compile(lesson)                              -> compiled   { id, view: 'figure', ancestors }
 *   frame(lesson, compiled, s, { lang, run })    -> what the room draws (room.js), with begin, tick, checkAct, thumbnailState
 *   stateFor(lesson, compiled, nodeId, { lang, solved, free }) -> the state figure.js draws
 *   checkLesson(lesson, { sourceText })          -> faults (knowledge, reasoning, model, references, words, numbers, acts, pictures)
 *   actData / checkA8Act / answerOf              -> the learner's own work, keys computed by the model
 *   catalogOf(lesson)                            -> questions for the S3 memory core
 *   fromSpec(spec, unit, { lang })               -> { lesson } | { faults }      FILL: the prompt and its schema
 *
 * A8 is drawn as a figure: the conduction drawing (two sides, the layered wall, the profile through it) says
 * what the gradient does, and no structure-compiled part in js/parts stands for a concrete floor or a composite
 * wall, so a 3D body would be invented. Its model is mu-gradient/1 (model.js), which the core's lesson validator
 * does not know; validateA8Lesson is A8's whole check.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateA8Lesson } from './lesson.js';
import { actData, checkA8Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. `load` changes nothing: A8 reads no source at load. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateA8Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateA8Lesson, actData, checkA8Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { fluxOf, rateOf, dropsOf, resistanceOf, profileOf, equilibriumOf, simulate, checkGradient } from './model.js';
