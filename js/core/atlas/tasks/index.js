/** The five map tasks (plan 3.4, note 31 B3), by type. Pure. */
import { AtlasError, own } from '../schema.js';
import * as rebuildEdge from './rebuild-edge.js';
import * as placeNode from './place-node.js';
import * as completeSkeleton from './complete-skeleton.js';
import * as find from './find.js';
import * as tracePath from './trace-path.js';

export const TASKS = Object.freeze(Object.fromEntries(
  [rebuildEdge, placeNode, completeSkeleton, find, tracePath].map((t) => [t.type, Object.freeze({ make: t.make, score: t.score })]),
));
export const TASK_TYPES = Object.freeze(Object.keys(TASKS));

const taskOf = (type) => {
  const task = own(TASKS, type);
  if (task === undefined) throw new AtlasError('atlas-task', `there is no map task "${type}"`);
  return task;
};

/** @returns {object|null} a task, or null when the learner has met nothing it could ask */
export const makeTask = (type, atlas, fog, seed, opts = {}) => taskOf(type).make(atlas, fog, seed, opts);
/** @returns {{ outcome: 'right'|'partial'|'wrong', parts: object, events: object[] }} */
export const scoreTask = (task, answer) => taskOf(task?.type).score(task, answer);
