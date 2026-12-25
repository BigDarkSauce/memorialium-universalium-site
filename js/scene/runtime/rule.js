// The rule of a scene on the step clock (research note 18, B.6): one kernel run, a mark at the
// start of every step, and the plain values object every view reads. No DOM, no three.js.
//
//   createRule({ scene, seed, st, sim, evalExpr, steps, onEvent, faults }) -> rule
//     st       the transport state of the runtime: { index, t, playing, simCap, playFrom, overrides, event }
//     sim      js/core/sim (kernels by name), or null
//     steps    () -> the compiled steps
//   rule.start(vars0)     make the run (called once the steps are compiled)
//   rule.prepare(i)       the kernel at the start of step i: replay every earlier step to its end
//   rule.sync()           bring the kernel to st.t of the current step; reports events
//   rule.values(vars)     kernel outputs + variables + quantities, flattened
//   rule.vary()           a slider moved: later marks are void
//   rule.clear()          forget every mark (state restored from outside)
//   rule.restAt(i)        the step time at which step i has come to rest: its verbs done and its rule run as playing would
//                         run it (to its `until` event, else to the end of its run). Reduced motion enters a step there
//   rule.endNow(step) / endLocal(step) / stepTimeOf(step, local) / inputsFor(i) / base(i) / varsNow(step, t)
//   rule.run              the run (steps/sim.js createRun) or null;  rule.gas  particle wiring or null

import { hash } from '../../core/util/rng.js';
import { kernelOf } from '../world/adapt.js';
import { varsAt } from '../steps/compile.js';
import { createRun, flatten, EVENT_HORIZON } from '../steps/sim.js';

/** A `run` with no end lasts this many simulated seconds (js/core/scene/replay.js DEFAULT_RUN). */
export const DEFAULT_RUN = 4;

export function createRule({ scene, seed, st, sim, evalExpr, steps, onEvent, faults }) {
  const quantities = scene.quantities ?? [];
  const kernel = kernelOf(sim, scene.rule?.kernel);
  let run = null;
  let marks = [];
  let bases = [];
  let pokedKey = '';
  let gas = null;

  function paramsFor(vars) {
    const out = {};
    for (const [name, v] of Object.entries(scene.rule?.params ?? {})) out[name] = typeof v === 'number' ? v : Object.hasOwn(vars, v) ? vars[v] : evalExpr(String(v), vars);
    // a variable named like a parameter is that parameter
    for (const [name, v] of Object.entries(vars)) if (Object.hasOwn(kernel?.params ?? {}, name) || /\./.test(name)) out[name] = v;
    return out;
  }
  const varsNow = (step, t) => ({ ...varsAt(step, t), ...st.overrides });
  const endLocal = (step) => {
    if (!step.run) return 0;
    const r = step.run;
    // run.until stops Run at its event (sync); Step and Tick may go on to the end of run.for
    const caps = [r.for, r.ticks !== null && run ? r.ticks * run.dt : null].filter((x) => x !== null);
    if (caps.length > 0) return Math.min(...caps);
    // waiting for an event: as long as it takes, up to the horizon. Otherwise a `run` with no end
    // runs DEFAULT_RUN simulated seconds, as js/core/scene/replay.js replays it.
    return r.until ? EVENT_HORIZON : DEFAULT_RUN;
  };
  // the step being played may be held at its `until` event (st.simCap) while its verbs finish
  const endNow = (step) => Math.min(endLocal(step), st.simCap ?? Infinity);
  const localSim = (step, t) => (step.run ? Math.min(Math.max(0, (t - step.run.start) * step.run.rate), endNow(step)) : 0);
  const stepTimeOf = (step, local) => (step.run ? step.run.start + local / step.run.rate : 0);
  const inputsFor = (i) => (simT) => ({ params: paramsFor(varsNow(steps()[i], stepTimeOf(steps()[i], simT - bases[i]))) });

  function prepare(i) {
    if (!run) return;
    const all = steps();
    let k = Math.min(marks.length - 1, i);
    if (k < 0) { run.reset(); marks = [run.mark()]; bases = [0]; k = 0; }
    run.restore(marks[k]);
    for (; k < i; k += 1) {
      const step = all[k];
      if (step.run) {
        // as far as playing the step takes the rule: to its `until` event, else to the end of the run
        // (the run outlasts the step's verbs: step.duration does not count it)
        const length = Math.min(endLocal(step), EVENT_HORIZON);
        // the same inputs as when the step is played (variables on their way while the rule runs), so seeking equals playing
        run.advance(bases[k] + length, inputsFor(k), step.run.until ?? null);
      }
      // a step that set a variable without running still leaves the rule solved for it
      run.poke({ params: paramsFor(step.end.vars) });
      marks[k + 1] = run.mark();
      bases[k + 1] = run.time;
    }
    marks.length = i + 1;
    bases.length = i + 1;
  }

  /**
   * Where step i comes to rest when no frame of it is drawn (platform r5, B: under reduced motion the beam of statistics c1.u1
   * step 4 stayed tilted at 0.29 rad, held at the end of the step's verbs, before its rule had run). The kernel is left at
   * the start of step i.
   * @param {number} i @returns {number} step time
   */
  function restAt(i) {
    const step = steps()[i];
    if (!step) return 0;
    if (!run || !step.run) return step.duration;
    prepare(i);
    const length = Math.min(endLocal(step), EVENT_HORIZON);
    run.advance(bases[i] + length, inputsFor(i), step.run.until ?? null);
    const local = run.time - bases[i];
    run.restore(marks[i]);
    return Math.max(step.duration, stepTimeOf(step, local));
  }

  function sync() {
    if (!run) return;
    const step = steps()[st.index];
    const base = bases[st.index];
    const inputs = inputsFor(st.index);
    const goTo = (target) => {
      let fired = run.seek(target, inputs, base);
      if (fired === null) { run.restore(marks[st.index]); fired = run.advance(target, inputs); }
      return fired;
    };
    let events = goTo(base + localSim(step, st.t));
    // variables may have moved with no time passing (a `set` outside a run, a slider): solve again
    // (held at its `until` event, the rule still follows a variable that has not finished its way)
    const now = step.run && st.simCap === null ? inputs(run.time) : { params: paramsFor(varsNow(step, st.t)) };
    const key = JSON.stringify(now.params);
    if (key !== pokedKey) { pokedKey = key; events = events.concat(run.poke(now) ?? []); }
    for (const e of events) {
      st.event = e;
      onEvent?.({ type: 'event', id: e.name, value: e.t, who: e.who });
      // Run holds the rule at the `until` event of the step: the first one after the moment Run was pressed
      if (st.playing && st.simCap === null && step.run?.until === e.name && e.t > st.playFrom + 1e-9) st.simCap = e.t - base;
    }
    // held there, the verbs of the step (a variable still on its way) play out
    if (st.simCap !== null && run.time > base + st.simCap + 1e-9) goTo(base + st.simCap);
  }

  function values(vars) {
    const flat = flatten(run ? run.values() : {}, vars, scene.rule?.wire ?? {});
    for (const q of quantities) {
      if (typeof q.expr === 'string') flat[q.id] = evalExpr(q.expr, flat);
      else if (!Number.isFinite(flat[q.id])) flat[q.id] = Number(flat[q.id]);
    }
    return flat;
  }

  return {
    paramsFor, varsNow, endLocal, endNow, stepTimeOf, inputsFor, prepare, sync, values, restAt,
    get run() { return run; },
    get gas() { return gas; },
    base: (i) => bases[i],
    start(vars0) {
      run = null; marks = []; bases = []; pokedKey = ''; gas = null;
      if (kernel) {
        try {
          run = createRun(kernel, { params: paramsFor(vars0), wiring: { slots: scene.rule.wire ?? {}, net: scene.rule.net }, seed: hash(`${seed}/rule`) });
          marks = [run.mark()]; bases = [0];
        } catch (err) { faults.push({ code: 'kernel-failed', message: err instanceof Error ? err.message : String(err) }); run = null; }
      } else if (scene.rule?.kernel) faults.push({ code: 'kernel-unknown', message: `No kernel "${scene.rule.kernel}"` });
      const num = (v, d) => (typeof v === 'number' && v > 0 ? v : d);
      gas = run && scene.rule.kernel === 'particles' ? { ids: [scene.rule.wire?.species ?? []].flat(), length: num(scene.rule.params?.Lmax, 1), height: num(scene.rule.params?.height, 1), along: null, across: null } : null;
    },
    vary() {
      if (!run) return;
      run.forget();
      run.poke({ params: paramsFor(varsNow(steps()[st.index], st.t)) });
      marks.length = Math.min(marks.length, st.index + 1);
      bases.length = Math.min(bases.length, st.index + 1);
    },
    clear() { marks = []; bases = []; },
  };
}
