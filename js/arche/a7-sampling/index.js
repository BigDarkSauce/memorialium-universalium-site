/**
 * Pattern A7, "sampling machine" (plan 3.2, note 31 figure F4). Pure. The exports are those of the golden
 * exemplar (a1-chain-barrier), so the room drives both the same way:
 *
 *   compile(lesson)                           -> compiled   throws PatternError with what is missing
 *   frame(lesson, compiled, s, { lang, run }) -> what to draw for the core's stateAt result `s`
 *   begin(lesson, compiled, s, prevRun, { params }) -> run  samples drawn so far, for a state
 *   tick(lesson, compiled, run, dt)           -> run        draw more, then hold at the node's count
 *   setParams(lesson, compiled, s, run, { n })              the learner's sample size, where a node frees it
 *   items(lesson, { lang })                   -> the questions it can ask, keyed by the kernel
 *   checkAct(lesson, compiled, nodeId, answer)-> is the learner's own work right
 *
 * A7 never lifts: frame() gives `view: 'figure'`, no stage ids, and the whole picture as `figure`
 * (state.js stateOf). The drawing of that state is the figure engine's work.
 */
import { stateAt } from '../../core/reason/index.js';
import { sampleConfig } from '../../core/lesson2/sample-run.js';
import { ID, TITLE, PatternError, rolesOf } from './roles.js';
import { SKELETON, begin, tick, setParams, running } from './beats.js';
import { stateOf } from './state.js';
import { contractFor } from './contract.js';
import { itemsOf, actOf, checkAct } from './items.js';
import { stateFor } from './node-state.js';

const list = (v) => (Array.isArray(v) ? v : []);
export const FIGURES = Object.freeze(['sampling']);

/**
 * The picture of one node, held at its count, for its thumbnail in the reasoning graph.
 * @returns {{ node: string, view: 'figure', figure: object }}
 * @throws {PatternError} "pattern-node" for an unknown node
 */
export function thumbnailState(lesson, compiled, nodeId, opts = {}) {
  const lang = opts.lang ?? 'en';
  const s = stateAt(lesson, stateFor(lesson, nodeId), { lang });
  return { node: nodeId, view: 'figure', figure: stateOf(lesson, compiled, s, begin(lesson, compiled, s, null), { lang }) };
}

/**
 * @param {object} lesson a mu-lesson/2 lesson of this pattern
 * @returns {Readonly<object>} { id, title, view, roles, figures, runs, questionOf, sizes, draws, timeUnit, stageSpec: null, lifts: [] }
 * @throws {PatternError} "pattern-mismatch", "pattern-model", "pattern-role"
 */
export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  const roles = rolesOf(lesson);
  const cfg = sampleConfig(lesson);
  const nodes = list(lesson.reason?.nodes);
  return Object.freeze({
    id: ID, title: TITLE, view: 'figure', roles, figures: [...FIGURES], stageSpec: null, lifts: [],
    // Nodes at which samples are on the figure, so a run may be drawing them while the learner watches.
    runs: nodes.filter((n) => Number.isInteger(n.setting?.count) && n.setting.count > 0).map((n) => n.id),
    questionOf: Object.fromEntries(nodes.map((n) => [n.id, n.question])),
    sizes: [...cfg.compiled.sizes], draws: cfg.compiled.draws, timeUnit: 'samples',
  });
}

/**
 * What to draw for a state. Nothing here is a stage body: `ids` is empty and `figure` is the whole picture.
 * @param {object} s the core's stateAt(lesson, questionState, { lang })
 * @param {{ lang?: string, run?: object }} [opts] `run` from begin()/tick(); without it the node is held at its count
 * @returns {{ view: 'figure', ids: string[], sets: object, tokens: object, pose: string, lift: null, lifts: object[], focus: string[],
 *   readouts: object[], running: boolean, start: null, notes: object[], outlines: object[], act: object|null, figure: object, contract: object }}
 */
export function frame(lesson, compiled, s, opts = {}) {
  const lang = opts.lang ?? 'en';
  const run = opts.run ?? begin(lesson, compiled, s, null);
  const figure = stateOf(lesson, compiled, s, run, { lang });
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [],
    focus: figure.focus, readouts: figure.readouts, running: running(run), start: null, notes: [], outlines: [],
    act: actOf(lesson, s, lang),
    figure,
    contract: contractFor(lesson, compiled, lang),
  };
}

export { begin, tick, setParams, stateOf, PatternError, SKELETON, ID as id, TITLE as title };
// The drawing of a state, as mu-fig/1 descriptions for js/figure/stage.js (figure.js; FORM.md "The drawing").
export { figureKey, transition, trackersOf, freeOf, pictureOf, marksOf } from './figure.js';
// Can every picture of the lesson be drawn? (check.js; the registry's checkLesson and `npm run check` ask it.)
export { figureFaults } from './check.js';
export const items = itemsOf;
export { checkAct };
// Compiling a document's sampling unit into a lesson (S6): from a filled spec, every number stated or computed.
export { fromSpec } from './from-spec.js';
export const FILL = Object.freeze({ id: 'A7', prompt: 'prompts/fill-A7.md', schema: 'mu-spec-a7/1' });
