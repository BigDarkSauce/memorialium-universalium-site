/**
 * Pattern C1, "computed plates" (made for the Gödel, Escher, Bach course; docs/rebuild/look/geb/NOTE.md): a lesson
 * whose figures are plates computed by js/core/geb (a formal game, a code, a canon, a figure and its ground), each
 * question opened by an original dialogue. Pure. Read FORM.md first.
 *
 *   compile(lesson) -> compiled { id, view: 'figure', ancestors }
 *   frame / begin / tick / checkAct / thumbnailState    the room (room.js)
 *   figureKey / pictureOf / transition / ...             the pictures (figure.js)
 *   checkLesson(lesson, { sourceText })                  -> faults (knowledge, reasoning, plates, words, acts, numbers, pictures)
 *   catalogOf(lesson)                                    -> questions for the S3 memory core
 *
 * C1 never lifts: its subjects are abstract (plan 3.5). Its model is mu-plate/1 (model.js).
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateC1Lesson } from './lesson.js';
import { actData, checkC1Act, answerOf } from './acts.js';
import { figureFaults } from './figure.js';

/** The registry's whole check: the lesson, then whether every picture can be drawn. */
export function checkLesson(lesson, opts = {}) {
  const faults = validateC1Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateC1Lesson, actData, checkC1Act, answerOf };
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { checkPlates, FORMAT as PLATE_FORMAT } from './model.js';
export { KINDS } from './kinds/index.js';
