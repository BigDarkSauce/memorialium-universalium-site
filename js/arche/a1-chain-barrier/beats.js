/**
 * Pattern A1, file 4 of 8: BEATS. The order a lesson of this pattern reveals things in, and what runs at
 * a node. The running itself is the core's (js/core/lesson2/run.js), so the lesson validator, the picture
 * and the graph read one and the same run. Counts are never typed in: they come from the kernel. Pure.
 *
 * A later pattern copies this file and changes only the regions marked FILL.
 */
import { runConfig, beginRun, tickRun, flowingOf, observeRun, RUNS_ON } from '../../core/lesson2/run.js';

// FILL: the skeleton a lesson of this pattern follows (node kinds in dependency order). A lesson may
// branch and may skip an optional step; it may not reorder the required ones.
export const SKELETON = Object.freeze([
  { kind: 'whole', slot: 'barrier', required: true },
  { kind: 'pose', slot: 'barrier', lift: 'close' },
  { kind: 'part', slot: 'machine', required: true },
  { kind: 'run', slot: 'machine', required: true },
  { kind: 'reveal', slot: 'side.high' },
  { kind: 'predict', slot: 'drive' },
  { kind: 'part', slot: 'return' },
  { kind: 'zoom', slot: 'return', lift: 'slice' },
  { kind: 'run', slot: 'return' },
  { kind: 'break', slot: 'barrier' },
  { kind: 'recap', slot: 'barrier' },
]);

// FILL: node kinds that fire nothing of their own and are about what is already running.
const KEEPS_RUNNING = RUNS_ON;

/**
 * The run configuration of a lesson of this pattern: the trace follows the carrier on the crowded side.
 * @param {{ carrier: string, high: string }} sides token id and compartment id
 */
export const runOf = (lesson, sides) => runConfig(lesson, { traceKey: `${sides.carrier}.${sides.high}`, runsOn: KEEPS_RUNNING });

/**
 * Start, or carry on, the run for a state. Call it on every state change, handing in the previous run.
 * @param {object} s the core's stateAt result
 * @param {object|null} prev the run before this state change, or null
 * @param {{ seed?: number, params?: Record<string, number> }} [opts] `params`: the learner's values, each inside its declared range
 * @returns {object} a run state: { question, node, fires, fault, faulted, faultAt, params, warmed, kernelState, trace }
 */
export const begin = (lesson, compiled, s, prev = null, opts = {}) => beginRun(compiled.run, s, prev, opts);

/** The learner sets parameters of the running model. Returns a new run. @throws on a value outside its declared range */
export const setParams = (lesson, compiled, s, run, params) => beginRun(compiled.run, s, run, { params });

/** Advance a run. Returns a new run; dt is clamped to 0..0.25 s and a step that is not positive changes nothing. */
export const tick = (lesson, compiled, run, dt) => tickRun(compiled.run, run, dt);

/** Which of the firing processes can fire at all at these counts and settings (a dark photosystem cannot). */
export const flowing = (compiled, run) => flowingOf(compiled.run, run);

export const observe = (compiled, run) => observeRun(compiled.run, run);
