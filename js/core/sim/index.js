// Simulation kernels (design note 18, B.6). Pure, deterministic, fixed step, seeded.
//
// INTERFACE (what the scene runtime, the plate, the formula and the prose all read):
//
//   kernel = {
//     name,
//     slots:   { slot: "one" | "many" | "one?" | "many?" },  // "?" = may be left unwired
//     accepts: { slot: [role] },                             // actor roles a slot takes (fault wire-type)
//     params:  { name: { min, max, unit, default } },        // global parameters
//     per:     { field: { min, max, unit, default } },       // per-actor parameters, written "<actorId>.<field>"
//     events:  [EventName], verbs: [name], dt,               // dt = the size of one Tick, seconds
//     check(params, wiring) -> [{ path, code, message }],    // static faults of params and rule.net
//     init(params, wiring, seed) -> state,
//     step(state, dt, inputs) -> state,   // pure. dt = 0 re-solves after a parameter moved.
//                                         // inputs = { params?, act?: { verb, who?, value? } }
//     out(state) -> { name: number | string | array },       // THE values object
//     invariants(state0, state) -> [{ id, ok, detail }] }
//
//   wiring = { slots: { slot: [actorId] }, net }   net is rule.net: plain data, shape per kernel
//                                                  (documented at the top of each kernel file)
//   params = { name: number }                      already evaluated; expressions never reach a kernel
//   state  = immutable; always has t (simulated seconds), fired ([{ name, t, who? }] of the last
//            step call) and p (the live parameters). Never mutate a state: snapshots share them.
//
// Transport (run.js): createRun, tick (one dt), advance / frame (Run), stepEvent (Step: to the
// next event, then hold), seek (snapshots once per simulated second, at most 120, then replay),
// poke (inputs with no time passing), invariantsOf.

import { agents } from './agents.js';
import { assembly } from './assembly.js';
import { chronicle } from './chronicle.js';
import { circuit } from './circuit.js';
import { diffusion } from './diffusion.js';
import { flow } from './flow.js';
import { machine } from './machine.js';
import { market } from './market.js';
import { motion } from './motion.js';
import { particles } from './particles.js';
import { queue } from './queue.js';
import { reaction } from './reaction.js';
import { statics } from './statics.js';
import { stocks } from './stocks.js';
import { waves } from './waves.js';
import { weigh } from './weigh.js';

export * from './run.js';
export { agents, assembly, chronicle, circuit, diffusion, flow, machine, market, motion, particles, queue, reaction, statics, stocks, waves, weigh };

/** The kernels that exist in this build, by name: all sixteen of the scene registry. */
export const KERNELS = Object.freeze({ circuit, flow, stocks, motion, machine, assembly, statics, reaction, particles, queue, diffusion, waves, agents, weigh, chronicle, market });

/** @param {string} name @returns {object | null} */
export const kernelOf = (name) => (Object.hasOwn(KERNELS, name) ? KERNELS[name] : null);

/** Is this slot optional, and does it take several actors? */
export const slotRule = (kind) => ({ many: kind.startsWith('many'), optional: kind.endsWith('?') });
