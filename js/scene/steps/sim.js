// Runs one simulation kernel (research note 18, B.6) on a fixed step, with snapshots, so that the
// state at any simulated time is reproducible: seeking back restores the nearest snapshot and
// replays. Pure: no DOM, no clock, no randomness of its own (the kernel is seeded).
//
// The kernel contract is B.6: { init(params, wiring, seed) -> state, step(state, dt, inputs) -> state,
// out(state) -> values, events:[name] }. Which events fired in a step is read, in this order, from
// kernel.fired(prev, next), next.events, next.event, out(next).events; a name counts once per step.
//
//   createRun(kernel, { params, wiring, seed, dt? }) ->
//     { time, state, values(), advance(toTime, inputsAt, stopOn?) -> [{ t, name, who }], seek(time, inputsAt, floor), poke(inputs),
//       nextEvent(inputsAt, horizon?) -> { t, name } | null, reset(), mark() -> token, restore(token),
//       flowPhase(key) }

/** Seconds of simulated time between kept snapshots, and how many are kept (B.6). */
export const SNAPSHOT_EVERY = 1;
export const SNAPSHOT_MAX = 120;
/** A kernel never simulates further than this looking for an event (B.8 event-unreachable). */
export const EVENT_HORIZON = 60;
const DEFAULT_DT = 1 / 60;
const EPS = 1e-9;

// The run of a scene, findable by the scene's own rule.wire object. The world (js/scene/world)
// draws what the rule is doing (beads at a branch's current, atoms in transit, strikes on a
// piston) and reads the live kernel state through this, with no second simulation.
const LIVE = new WeakMap();
/** The run created with wiring.slots === key (a scene's rule.wire), or null. */
export const liveRun = (key) => (key !== null && typeof key === 'object' ? LIVE.get(key) ?? null : null);

// kernels of js/core/sim never mutate a state they have returned, so a snapshot is the reference itself
const copy = (v) => v;

function firedIn(kernel, prev, next) {
  let names = null;
  // js/core/sim kernels list the events of the last step in state.fired, already once per step
  if (Array.isArray(next?.fired)) return next.fired.map((e) => (typeof e === 'string' ? { name: e } : e)).filter((e) => e?.name);
  if (typeof kernel.fired === 'function') names = kernel.fired(prev, next);
  else if (Array.isArray(next?.events)) names = next.events;
  else if (typeof next?.event === 'string') names = [next.event];
  else {
    const o = kernel.out(next);
    if (Array.isArray(o?.events)) names = o.events;
    else if (typeof o?.event === 'string' && o.event) names = [o.event];
  }
  if (!names) return [];
  return [...new Set(names.map((n) => (typeof n === 'string' ? n : n?.name)).filter(Boolean))].map((name) => ({ name, edge: true }));
}

/**
 * @param {object} kernel a B.6 kernel
 * @param {{ params?: object, wiring?: object, seed?: number, dt?: number }} setup
 */
export function createRun(kernel, setup = {}) {
  if (!kernel || typeof kernel.init !== 'function' || typeof kernel.step !== 'function' || typeof kernel.out !== 'function') {
    throw new TypeError('scene sim: a kernel needs init, step and out');
  }
  const dt = setup.dt ?? kernel.dt ?? DEFAULT_DT;
  let state;
  let ticks = 0;
  let snapshots = [];
  let lastEvents = new Set();

  const init = () => {
    state = kernel.init(setup.params ?? {}, setup.wiring ?? { slots: {} }, setup.seed ?? 1);
    ticks = 0;
    snapshots = [{ ticks: 0, state: copy(state) }];
    lastEvents = new Set();
  };
  init();

  const every = Math.max(1, Math.round(SNAPSHOT_EVERY / dt));

  function tick(inputsAt) {
    const prev = state;
    state = kernel.step(state, dt, inputsAt ? inputsAt(ticks * dt) : {});
    ticks += 1;
    if (ticks % every === 0 && snapshots[snapshots.length - 1].ticks < ticks) {
      snapshots.push({ ticks, state: copy(state) });
      if (snapshots.length > SNAPSHOT_MAX) snapshots.splice(1, 1); // the start is always kept
    }
    // an event is reported on the step it starts, not on every step it stays true
    const now = firedIn(kernel, prev, state);
    const fresh = now.filter((e) => !e.edge || !lastEvents.has(e.name));
    lastEvents = new Set(now.filter((e) => e.edge).map((e) => e.name));
    return fresh;
  }

  const run = {
    dt,
    get time() { return ticks * dt; },
    get ticks() { return ticks; },
    get state() { return state; },
    values() { return kernel.out(state) ?? {}; },
    reset: init,
    /** Step forward to `toTime`; returns the events that fired on the way. */
    advance(toTime, inputsAt, stopOn = null) {
      const events = [];
      const target = Math.floor(toTime / dt + EPS);
      while (ticks < target) {
        const fresh = tick(inputsAt);
        for (const e of fresh) events.push({ t: ticks * dt, name: e.name, who: e.who });
        if (stopOn && fresh.some((e) => e.name === stopOn)) break;
      }
      return events;
    },
    /**
     * Go to any simulated time, earlier or later. Going back restores the nearest snapshot at or
     * after `floor` (a simulated time); when there is none it returns null and moves nothing, and
     * the caller restores its own mark first.
     */
    seek(time, inputsAt, floor = 0) {
      const target = Math.max(0, Math.floor(time / dt + EPS));
      if (target < ticks) {
        const lowest = Math.floor(floor / dt + EPS);
        let best = null;
        for (const s of snapshots) if (s.ticks <= target && s.ticks >= lowest) best = s;
        if (!best) return null;
        snapshots = snapshots.filter((s) => s.ticks <= best.ticks);
        state = copy(best.state);
        ticks = best.ticks;
        lastEvents = new Set();
      }
      return run.advance(target * dt, inputsAt);
    },
    /** Apply inputs with no time passing (a re-solve after a slider moved). */
    poke(inputs) {
      const prev = state;
      state = kernel.step(state, 0, inputs ?? {});
      // an input can cause an event by itself (a switch closes, a lamp lights): it is reported like any other
      const now = firedIn(kernel, prev, state);
      const fresh = now.filter((e) => !e.edge || !lastEvents.has(e.name));
      for (const e of now) if (e.edge) lastEvents.add(e.name);
      return fresh.map((e) => ({ t: ticks * dt, name: e.name, who: e.who }));
    },
    /** Drop every snapshot after now: the inputs changed, the future is not what was recorded. */
    forget() { snapshots = snapshots.filter((s) => s.ticks <= ticks); if (snapshots.length === 0) snapshots = [{ ticks, state: copy(state) }]; },
    /** Find the next event without moving: simulate ahead on a copy. */
    nextEvent(inputsAt, horizon = EVENT_HORIZON, only = null) {
      const keep = { state: copy(state), ticks, lastEvents: new Set(lastEvents), snapshots };
      snapshots = [{ ticks, state: keep.state }];
      let found = null;
      const limit = ticks + Math.ceil(horizon / dt);
      while (ticks < limit && !found) {
        const fresh = tick(inputsAt).filter((e) => !only || e.name === only);
        if (fresh.length > 0) found = { t: ticks * dt, name: fresh[0].name, who: fresh[0].who };
      }
      state = keep.state; ticks = keep.ticks; lastEvents = keep.lastEvents; snapshots = keep.snapshots;
      return found;
    },
    /** The kernel this run steps (its params and per tables are what a drawing scales by). */
    kernel,
    mark() { return { ticks, state: copy(state), lastEvents: [...lastEvents] }; },
    restore(token) {
      state = copy(token.state); ticks = token.ticks; lastEvents = new Set(token.lastEvents);
      snapshots = snapshots.filter((s) => s.ticks <= ticks);
      if (snapshots.length === 0 || snapshots[snapshots.length - 1].ticks !== ticks) snapshots.push({ ticks, state: copy(state) });
    },
  };
  const key = setup.wiring?.slots;
  if (key !== null && typeof key === 'object') LIVE.set(key, run);
  return run;
}

/**
 * One flat values object from kernel outputs and variables: arrays are spread to `name_0`,
 * `name_1` and, when the slot wiring names actors, `name_<actorId>`.
 * @param {object} out kernel.out(state) @param {object} vars @param {object} [wiring]
 * @returns {Record<string, number>}
 */
export function flatten(out, vars = {}, wiring = {}) {
  const flat = { ...vars };
  const slotLists = Object.values(wiring).filter(Array.isArray);
  for (const [name, v] of Object.entries(out ?? {})) {
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') {
      flat[name] = v;
      // "<actor>.I" is also reachable as "<actor>_I", for expressions that cannot name a dot
      if (/[^A-Za-z0-9_]/.test(name)) flat[name.replace(/[^A-Za-z0-9_]/g, '_')] = v;
      continue;
    }
    if (Array.isArray(v) || ArrayBuffer.isView(v)) {
      const ids = slotLists.find((l) => l.length === v.length);
      for (let i = 0; i < v.length; i += 1) {
        if (typeof v[i] !== 'number') continue;
        flat[`${name}_${i}`] = v[i];
        if (ids && typeof ids[i] === 'string') flat[`${name}_${ids[i].replace(/[^A-Za-z0-9_]/g, '_')}`] = v[i];
      }
      continue;
    }
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) if (typeof x === 'number') flat[`${name}_${k.replace(/[^A-Za-z0-9_]/g, '_')}`] = x;
    }
  }
  return flat;
}
