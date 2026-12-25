/**
 * mu-lesson/2: one lesson as a knowledge subset, a model, a reasoning graph and its words (plan 3). Pure.
 * The model is a mechanism (`mech`, mu-mech/1) or a sampling model (`model`, mu-sample/1; see sample.js).
 *
 * The validator runs the three inner validators and then the checks that only make sense across them:
 * a node cites a claim that exists, a caption names only what is on the stage, a lift stands on a spatial
 * claim, a question does not give its answer away.
 */

import { validateKnow, verifyQuotes } from '../know/index.js';
import { checkMech } from '../mech/check.js';
import { validateReason, indexReason } from '../reason/graph.js';
import { checkWords } from './words.js';
import { checkStage } from './staging.js';
import { checkExpectations, expectFormFaults } from './expect.js';
import { contractOf as mechContractOf } from './contract.js';
import { actData as mechActData, checkAct as mechCheckAct } from './act.js';
import { isSampleLesson } from './sample-run.js';
import { validateSampleLesson, walkSampleExpectations } from './sample.js';
import { sampleActData, checkSampleAct } from './sample-act.js';
import { sampleContractOf } from './sample-contract.js';

export const FORMAT = 'mu-lesson/2';
export { BUDGET, namesEarly } from './text.js';
export { isSampleLesson, sampleConfig, settingAt, envAt, holdsAt, computedAt } from './sample-run.js';
export { predictionKey, caseKey } from './sample-act.js';
export { ACT_TYPES, orderEdges, checkOrder, rightOrders, startOrder, deriveSteps, transferKey } from './act.js';

/** The model's epistemic contract, whichever model type the lesson has. */
export const contractOf = (lesson, lang = 'en') => (isSampleLesson(lesson) ? sampleContractOf(lesson, lang) : mechContractOf(lesson, lang));
/** What the room shows for a node's own work, with no key in it. */
export const actData = (lesson, node, lang = 'en', opts = {}) => (isSampleLesson(lesson) ? sampleActData(lesson, node, lang, opts) : mechActData(lesson, node, lang, opts));
/** Is the learner's answer right? For a sampling lesson this also judges a prediction. */
export const checkAct = (lesson, nodeId, answer, opts = {}) => (isSampleLesson(lesson) ? checkSampleAct(lesson, nodeId, answer, opts) : mechCheckAct(lesson, nodeId, answer, opts));

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

function claimFaults(lesson, claims) {
  const out = [];
  for (const node of list(lesson.reason.nodes)) {
    if (!claims.has(node.claim)) out.push(fault('lesson-claim', node.id, `node "${node.id}" cites "${String(node.claim)}", which is not a claim of this lesson`));
  }
  const mech = lesson.mech;
  const parts = [...list(mech.compartments), ...list(mech.barriers), ...list(mech.entities), ...list(mech.processes)];
  for (const part of parts) {
    if (part.claim !== undefined && !claims.has(part.claim)) out.push(fault('lesson-claim', part.id, `"${part.id}" in the mechanism cites "${part.claim}", which is not a claim of this lesson`));
  }
  return out;
}

function partFaults(lesson) {
  const out = [];
  const table = isObj(lesson.parts) ? lesson.parts : {};
  for (const body of list(lesson.bodies)) {
    if (!Object.hasOwn(table, body.id) || table[body.id] !== body.part) out.push(fault('lesson-parts', body.id, `body "${body.id}" and the parts table disagree`));
  }
  for (const id of Object.keys(table)) if (!list(lesson.bodies).some((b) => b.id === id)) out.push(fault('lesson-parts', id, `the parts table lists "${id}", which is not a body`));
  return out;
}

function sourceFaults(lesson, opts) {
  const out = [];
  const s = lesson.source;
  if (!isObj(s) || typeof s.name !== 'string' || typeof s.hash !== 'string') out.push(fault('lesson-source', '', 'the lesson does not name its source and its hash'));
  if (typeof opts.sourceText === 'string') out.push(...verifyQuotes(lesson.know, opts.sourceText));
  return out;
}

const MAX_INITIAL_S = 600;

/** A question's declared starting condition: processes of the mechanism, parameters inside their ranges, a bounded time. */
function initialFaults(lesson) {
  const out = [];
  const processes = new Set(list(lesson.mech.processes).map((p) => p.id));
  const params = isObj(lesson.mech.params) ? lesson.mech.params : {};
  for (const q of list(lesson.reason.questions)) {
    if (q.initial === undefined) continue;
    const bad = (why) => out.push(fault('lesson-initial', q.id, `question "${q.id}": its starting condition ${why}`));
    if (!isObj(q.initial)) { bad('is not an object'); continue; }
    for (const id of list(q.initial.fires)) if (!processes.has(id)) bad(`fires "${String(id)}", which is not a process of the mechanism`);
    if (q.initial.fires !== undefined && !Array.isArray(q.initial.fires)) bad('names what fires as a list');
    if (q.initial.sets !== undefined && !isObj(q.initial.sets)) bad('sets parameters as an object');
    for (const [name, value] of Object.entries(isObj(q.initial.sets) ? q.initial.sets : {})) {
      if (!Object.hasOwn(params, name) || typeof value !== 'number' || !Number.isFinite(value)) { bad(`sets "${name}", which is not a parameter, or not to a number`); continue; }
      const [lo, hi] = Array.isArray(params[name].range) ? params[name].range : [-Infinity, Infinity];
      if (value < lo || value > hi) bad(`sets "${name}" = ${value}, outside its declared range`);
    }
    const s = q.initial.seconds;
    if (s !== undefined && !(typeof s === 'number' && s >= 0 && s <= MAX_INITIAL_S)) bad(`runs for a time that is not a number of seconds from 0 to ${MAX_INITIAL_S}`);
  }
  return out;
}

/**
 * @param {unknown} lesson
 * @param {{ sourceText?: string }} [opts] with the source text, every quote is checked word for word
 * @returns {{ code: string, id: string, message: string }[]} empty when the lesson is sound; it never throws for a lesson's content
 */
export function validateLesson(lesson, opts = {}) {
  if (isObj(lesson) && lesson.format === FORMAT && isSampleLesson(lesson)) {
    if (!isObj(lesson.know) || !isObj(lesson.reason) || !isObj(lesson.strings)) return [fault('lesson-format', '', `not a ${FORMAT} lesson`)];
    return validateSampleLesson(lesson, opts, sourceFaults);
  }
  if (!isObj(lesson) || lesson.format !== FORMAT || !isObj(lesson.know) || !isObj(lesson.mech) || !isObj(lesson.reason) || !isObj(lesson.strings)) {
    return [fault('lesson-format', '', `not a ${FORMAT} lesson`)];
  }
  const knowFaults = validateKnow(lesson.know);
  const reasonFaults = validateReason(lesson.reason);
  const knowNodes = list(lesson.know.nodes);
  const claims = new Set(knowNodes.filter((n) => n?.type === 'claim').map((n) => n.id));
  const named = knowNodes.filter((n) => n?.type === 'entity' && n.acts === true).map((n) => n.name);
  const viewRefs = list(lesson.bodies).map((b) => b.mech).filter((id) => id !== undefined);
  const mechFaults = checkMech(lesson.mech, { claims, named, viewRefs });
  const inner = [...knowFaults, ...mechFaults, ...reasonFaults];
  if (reasonFaults.length || mechFaults.some((f) => f.code.startsWith('mech-'))) return [...inner, ...sourceFaults(lesson, opts)];
  const ix = indexReason(lesson.reason);
  const initial = initialFaults(lesson);
  const across = [...inner, ...sourceFaults(lesson, opts), ...partFaults(lesson), ...claimFaults(lesson, claims), ...initial];
  // The checks below run the mechanism. Whatever a lesson's content makes them throw is a fault to report.
  try {
    return [...across, ...checkStage(lesson, ix), ...checkWords(lesson, ix), ...(inner.length || initial.length ? [] : expectFormFaults(lesson))];
  } catch (e) {
    return [...across, fault('lesson-run', '', `the lesson's mechanism could not be run: ${String(e?.message ?? e).slice(0, 160)}`)];
  }
}

/**
 * The slow half of "computed beats asserted": walk every reveal order the graph allows, run the mechanism
 * as the room does, and report each card statement (`expect`) the model contradicts. Seconds, not
 * milliseconds: the authoring check and the tests call it; the page never does.
 * @param {object} lesson a lesson that validateLesson accepts
 * @returns {{ code: string, id: string, message: string }[]} codes lesson-expect-form, lesson-expect, lesson-expect-bound
 */
export const walkExpectations = (lesson) => (isSampleLesson(lesson) ? walkSampleExpectations(lesson) : checkExpectations(lesson));

/** Both halves: the structural check and, when it is clean, the path walk. For authoring tools. */
export function validateLessonDeep(lesson, opts = {}) {
  const faults = validateLesson(lesson, opts);
  return faults.length ? faults : walkExpectations(lesson);
}
