/**
 * Pattern B8, "structure atlas (whole, subsystem, part, molecule)" (plan 3.2, 3.5, 3.6): a ladder of levels,
 * each held in the one above, each a side view of one structure compiled from ground truth (js/parts, from PDB
 * coordinates). Every size shown is measured from the compiled structure (tools/b8-geometry.mjs) or quoted;
 * every part keeps one identity ink at every level; the membrane stays in view as the landmark. Pure. Read
 * FORM.md first.
 *
 *   compile(lesson) frame begin tick checkAct thumbnailState catalogOf checkLesson   the room's contract
 *   figureKey pictureOf transition trackersOf freeOf marksOf figureFaults           the figure host's contract
 *   fromSpec FILL                                                                   the S6 pipeline
 *
 * B8 is drawn on the room's 3D stage (stage.js; PATTERN-CONTRACT.md section 5): the compiled photosystem II
 * seated in its membrane, cut open at the reaction-centre level with its own site markers lit and named. The 2D
 * plate (figure.js) is kept as data for the figure contract and its tests; the room no longer draws it.
 */
import { compile, stateFor, ID, TITLE, PatternError } from './state.js';
import { validateB8Lesson } from './lesson.js';
import { figureFaults } from './figure.js';

export function checkLesson(lesson, opts = {}) {
  const faults = validateB8Lesson(lesson, opts);
  return faults.length ? faults : figureFaults(lesson);
}

export { ID as id, TITLE as title, compile, stateFor, PatternError, validateB8Lesson };
export { actData, checkB8Act, answerOf } from './acts.js';
export { frame, begin, tick, checkAct, thumbnailState } from './room.js';
export { figureKey, pictureOf, transition, trackersOf, freeOf, marksOf, figureFaults } from './figure.js';
export { catalogOf } from './items.js';
export { stageSpecOf, stageFrame } from './stage.js';
export { fromSpec, specOf, FILL } from './spec.js';
export { ladderOf, sideOf, sizeOf, checkAtlas } from './model.js';
