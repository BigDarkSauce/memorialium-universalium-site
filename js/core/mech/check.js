/**
 * The checker of a mechanism: the eighteen rules of note 27 section 3, in order. Pure.
 *
 * @typedef {{ archetypes?: object, named?: string[], claims?: Set<string>, viewRefs?: string[] }} MechContext
 *   archetypes  a role catalogue, when not the built-in one
 *   named       what the source names as doing something (rule 13)
 *   claims      ids of the claims a stated number may cite (rule 11)
 *   viewRefs    ids that plates, graphs and scenes draw (rule 14)
 */

import { validateMech, fault, isObj } from './schema.js';
import { createKernel } from './engine.js';
import {
  mechArchetype, entityIdle, processSiteless, tokenUncarried, barrierSides, orderRespected,
  processKindHonest, granularity, fallbackHonest, layoutFromRoles,
} from './rules-structure.js';
import {
  conservation, introducedBeforeDrawn, storyChained, unitsAgree, claimComputed, oneModel,
  interventionLive, misconceptionProbe,
} from './rules-dynamics.js';

/** [number, code, rule] in the order of the note. */
export const RULES = Object.freeze([
  [1, 'mech-archetype', mechArchetype],
  [2, 'entity-idle', entityIdle],
  [3, 'process-siteless', processSiteless],
  [4, 'token-uncarried', tokenUncarried],
  [5, 'conservation', conservation],
  [6, 'barrier-sides', barrierSides],
  [7, 'order-respected', orderRespected],
  [8, 'introduced-before-drawn', introducedBeforeDrawn],
  [9, 'story-chained', storyChained],
  [10, 'units-agree', unitsAgree],
  [11, 'claim-computed', claimComputed],
  [12, 'process-kind-honest', processKindHonest],
  [13, 'granularity', granularity],
  [14, 'one-model', oneModel],
  [15, 'intervention-live', interventionLive],
  [16, 'misconception-probe', misconceptionProbe],
  [17, 'fallback-honest', fallbackHonest],
  [18, 'layout-from-roles', layoutFromRoles],
].map((r) => Object.freeze(r)));

/** Rules that run the kernel; they are skipped while a rate law or a readout cannot be evaluated. */
const NEEDS_RUN = new Set(['conservation', 'story-chained', 'claim-computed', 'intervention-live', 'misconception-probe']);

/**
 * @param {object} mech
 * @param {MechContext} [ctx]
 * @returns {{ code: string, id: string, message: string }[]} shape faults alone when the shape is unsound
 */
export function checkMech(mech, ctx = {}) {
  const shape = validateMech(mech);
  if (shape.length) return shape;
  const out = [];
  const runnable = unitsAgree(mech).length === 0 && oneModel(mech, {}).length === 0;
  for (const [, code, rule] of RULES) {
    if (NEEDS_RUN.has(code) && !runnable) continue;
    // A rule that runs the kernel can meet a rate law that cannot be evaluated (a division by zero, say).
    // That is a fault of the mechanism to report, never an exception out of the checker.
    try { out.push(...rule(mech, ctx)); } catch (e) { out.push(fault('mech-run', code, `the mechanism could not be run for rule "${code}": ${why(e)}`)); }
  }
  return runnable ? [...out, ...rangeFaults(mech)] : out;
}

const why = (e) => String(e?.message ?? e).slice(0, 160);
const RANGE_STEPS = 200;
const RANGE_DT = 0.1;

/** Every parameter the learner may set is tried at both ends of its range: the model must run and stay finite there. */
function rangeFaults(mech) {
  const out = [];
  const boundary = new Set((Array.isArray(mech.compartments) ? mech.compartments : []).filter((c) => c.boundary).map((c) => c.id));
  for (const [name, spec] of Object.entries(isObj(mech.params) ? mech.params : {})) {
    if (!Array.isArray(spec.range)) continue;
    for (const value of spec.range) {
      try {
        const kernel = createKernel(mech);
        let state = kernel.init({ seed: 1, params: { [name]: value } });
        for (let i = 0; i < RANGE_STEPS; i += 1) state = kernel.step(state, RANGE_DT);
        const seen = [...Object.values(state.amounts), ...Object.values(kernel.observe(state))];
        if (seen.some((v) => typeof v === 'number' && !Number.isFinite(v))) throw new RangeError('a count or a readout is not a finite number');
        // The outside world's ledger may run negative by design; a count inside the system may not.
        const inside = Object.entries(state.amounts).filter(([k]) => !boundary.has(k.slice(k.indexOf('.') + 1)));
        if (inside.some(([, v]) => v < -1e-9)) throw new RangeError('a count falls below zero');
      } catch (e) {
        out.push(fault('mech-param-range', name, `with "${name}" = ${value}, an end of its declared range, the mechanism cannot run: ${why(e)}`));
        break;
      }
    }
  }
  return out;
}
