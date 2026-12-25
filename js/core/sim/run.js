// Transport for a kernel: Run, Step (to the next event) and Tick, with snapshots for seeking
// backwards (design note 18, B.6). A run is an immutable record; every function returns a new one.
//
// Time is counted in whole ticks of `kernel.dt`, so a replay from a snapshot walks exactly the same
// tick boundaries as the first pass and reproduces the same state.

const SNAP_EVERY = 1; // simulated seconds between snapshots
const SNAP_MAX = 120;
/** A frame never advances more than this much wall time (B.6: frame clamp 0.25 s). */
export const FRAME_CLAMP = 0.25;
/** `Step` gives up after this much simulated time without an event. */
export const EVENT_LIMIT = 60;

/**
 * @typedef {object} Run
 * @property {object} kernel
 * @property {object} state0 state at tick 0 (kept for invariants and for seeking before the oldest snapshot)
 * @property {object} state current state
 * @property {number} n ticks done; simulated time is n * kernel.dt
 * @property {number} t simulated seconds
 * @property {{ n: number, state: object }[]} snaps at most 120, one per simulated second
 * @property {{ n: number, params?: object, act?: object }[]} log inputs in the order they were given
 * @property {import('./kernel.js').SimEvent[]} fired events of the last tick, advance or step
 */

/**
 * @param {object} kernel @param {Record<string, number>} params @param {import('./kernel.js').Wiring} wiring
 * @param {number|string} [seed]
 * @returns {Run}
 */
export function createRun(kernel, params, wiring, seed = 0) {
  const state = kernel.init(params, wiring, seed);
  return Object.freeze({ kernel, state0: state, state, n: 0, t: 0, snaps: [{ n: 0, state }], log: [], fired: [] });
}

const perSnap = (kernel) => Math.max(1, Math.round(SNAP_EVERY / kernel.dt));

function next(run, state, inputs, fired, dn) {
  const n = run.n + dn;
  let { snaps, log } = run;
  if (inputs && (inputs.params || inputs.act)) log = [...log, { n: run.n, ...(inputs.params ? { params: inputs.params } : {}), ...(inputs.act ? { act: inputs.act } : {}) }];
  if (dn > 0 && n % perSnap(run.kernel) === 0 && snaps[snaps.length - 1].n < n) {
    snaps = [...snaps, { n, state }];
    if (snaps.length > SNAP_MAX) snaps = snaps.slice(snaps.length - SNAP_MAX);
  }
  return Object.freeze({ ...run, state, n, t: n * run.kernel.dt, snaps, log, fired });
}

/** Apply inputs without letting time pass (a re-solve after a slider moved). @returns {Run} */
export function poke(run, inputs) {
  const state = run.kernel.step(run.state, 0, inputs);
  return next(run, state, inputs, state.fired, 0);
}

/** Tick: one fixed `dt`. @returns {Run} */
export function tick(run, inputs) {
  const state = run.kernel.step(run.state, run.kernel.dt, inputs);
  return next(run, state, inputs, state.fired, 1);
}

/** Whole ticks in `seconds` of simulated time. */
export const ticksIn = (kernel, seconds) => Math.max(0, Math.round(seconds / kernel.dt + 1e-9));

/**
 * Run for a number of ticks; inputs apply to the first tick only.
 * @param {Run} run @param {number} ticks @param {object} [inputs] @param {string} [until] stop after the tick that fires this event
 * @returns {Run} `fired` holds every event of the stretch
 */
export function advanceTicks(run, ticks, inputs, until) {
  let r = run;
  const fired = [];
  for (let i = 0; i < ticks; i += 1) {
    r = tick(r, i === 0 ? inputs : undefined);
    if (r.fired.length > 0) fired.push(...r.fired);
    if (until !== undefined && r.fired.some((e) => e.name === until)) break;
  }
  return r === run ? run : Object.freeze({ ...r, fired });
}

/** Run: advance by simulated seconds. @returns {Run} */
export const advance = (run, seconds, inputs) => advanceTicks(run, ticksIn(run.kernel, seconds), inputs);

/** One animation frame of Run: wall time is clamped to 0.25 s, then scaled by `rate`. @returns {Run} */
export const frame = (run, wallDt, rate = 1, inputs) => advance(run, Math.min(Math.max(wallDt, 0), FRAME_CLAMP) * rate, inputs);

/**
 * Step: advance to the next event (or to the next event called `until`), then hold.
 * @returns {{ run: Run, event: import('./kernel.js').SimEvent | null }} event is null when none fired within `limit` simulated seconds
 */
export function stepEvent(run, opts = {}, inputs) {
  const limit = ticksIn(run.kernel, opts.limit ?? EVENT_LIMIT);
  let r = run;
  for (let i = 0; i < limit; i += 1) {
    r = tick(r, i === 0 ? inputs : undefined);
    const hit = opts.until === undefined ? r.fired[0] : r.fired.find((e) => e.name === opts.until);
    if (hit) return { run: r, event: hit };
  }
  return { run: r, event: null };
}

/**
 * Seek to simulated time `t` (rounded down to a tick): restore the nearest snapshot at or before
 * it and replay the logged inputs. Seeking forward past the present simply runs on.
 * @returns {Run}
 */
export function seek(run, t) {
  const target = Math.max(0, Math.floor(t / run.kernel.dt + 1e-9));
  if (target >= run.n) return advanceTicks(run, target - run.n);
  let from = { n: 0, state: run.state0 };
  for (const s of run.snaps) if (s.n <= target && s.n >= from.n) from = s;
  const log = run.log.filter((e) => e.n < target);
  const pending = log.filter((e) => e.n >= from.n);
  let { state } = from;
  let fired = [];
  let k = 0;
  for (let n = from.n; n < target; n += 1) {
    let inputs;
    while (k < pending.length && pending[k].n === n) {
      // several inputs on one tick: all but the last are applied with no time passing
      if (inputs) state = run.kernel.step(state, 0, inputs);
      inputs = pending[k];
      k += 1;
    }
    state = run.kernel.step(state, run.kernel.dt, inputs);
    fired = state.fired;
  }
  return Object.freeze({ ...run, state, n: target, t: target * run.kernel.dt, snaps: run.snaps.filter((s) => s.n <= target), log, fired });
}

/** Invariants of the run so far. @returns {{ id: string, ok: boolean, detail: string }[]} */
export const invariantsOf = (run) => run.kernel.invariants(run.state0, run.state);
