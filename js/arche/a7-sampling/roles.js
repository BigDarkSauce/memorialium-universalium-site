/**
 * Pattern A7, file 1: ROLES. Which roles the pattern has and which layers of the lesson fill them. Pure.
 * A sampling lesson has layers where a mechanism lesson has bodies; a layer's id is its role.
 */
import { isSampleLesson } from '../../core/lesson2/sample-run.js';

export const ID = 'a7-sampling';
export const TITLE = 'sampling machine';

// The roles in the order they may enter. A lesson cannot show a later required role without the earlier ones.
export const REQUIRED = Object.freeze(['population', 'sample', 'mean', 'pile']);
export const OPTIONAL = Object.freeze(['sample2', 'spread', 'rule', 'band', 'slider', 'interval', 'coverage', 'bias']);

const list = (v) => (Array.isArray(v) ? v : []);

export class PatternError extends Error {
  constructor(code, message) { super(`${code}: ${message}`); this.name = 'PatternError'; this.code = code; }
}

/**
 * Read the lesson's layers as roles.
 * @param {object} lesson a mu-lesson/2 lesson whose model is mu-sample/1
 * @returns {{ required: string[], optional: string[], all: string[] }} the roles this lesson fills
 * @throws {PatternError} "pattern-model" for another model type; "pattern-role" when a required role is empty,
 *   a layer fills no role, or the model has no bias for a bias layer
 */
export function rolesOf(lesson) {
  if (!isSampleLesson(lesson)) throw new PatternError('pattern-model', `pattern "${ID}" draws a mu-sample/1 model; this lesson has none`);
  const ids = list(lesson.layers).map((l) => l?.id);
  for (const role of REQUIRED) if (!ids.includes(role)) throw new PatternError('pattern-role', `the lesson needs a layer "${role}"`);
  const unknown = ids.find((id) => !REQUIRED.includes(id) && !OPTIONAL.includes(id));
  if (unknown !== undefined) throw new PatternError('pattern-role', `the layer "${String(unknown)}" fills no role of this pattern (${[...REQUIRED, ...OPTIONAL].join(', ')})`);
  if (ids.includes('bias') && !lesson.model.bias) throw new PatternError('pattern-role', 'the lesson shows a bias the model does not declare');
  return { required: [...REQUIRED], optional: OPTIONAL.filter((r) => ids.includes(r)), all: ids };
}
