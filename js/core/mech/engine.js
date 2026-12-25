/**
 * The token-net kernel over a mu-mech/1 mechanism (plan 3.1, note 27). Pure and deterministic.
 *
 * Counted tokens fire in whole numbers: each process keeps a running fraction of "firings owed" and fires
 * as often as its inputs allow. Continuous levels are integrated with RK4. A boundary compartment is the
 * outside world: it never runs out, and what leaves it or enters it is kept in the same ledger, so every
 * conserved quantity can be summed over the whole system at any instant.
 *
 * A step returns a new state. Nothing here reads a clock or a random source: the seed is in the state.
 */

import { compile } from '../util/expr.js';
import { rand, seedOf } from '../sim/kernel.js';
import { validateMech, list, isObj, isNum } from './schema.js';

export class MechError extends Error {
  constructor(code, message) { super(`${code}: ${message}`); this.name = 'MechError'; this.code = code; }
}

const key = (token, place) => `${token}.${place}`;
const MAX_FIRINGS_PER_STEP = 10000;

function compileMech(mech) {
  const faults = validateMech(mech);
  if (faults.length) throw new MechError(faults[0].code, faults[0].message);
  const boundary = new Set(list(mech.compartments).filter((c) => c.boundary).map((c) => c.id));
  const places = [...list(mech.compartments), ...list(mech.entities)].map((x) => x.id);
  const grain = new Map(mech.tokens.map((t) => [t.id, t.granularity]));
  const processes = mech.processes.filter((p) => !p.blocked).map((p) => ({
    id: p.id,
    rate: compile(p.rate.expr),
    consumes: list(p.consumes), produces: list(p.produces), requires: list(p.requires),
    continuous: [...list(p.consumes), ...list(p.produces)].every((arc) => grain.get(arc.token) === 'continuous'),
  }));
  const observables = list(mech.observables).map((o) => ({ id: o.id, expr: compile(o.expr) }));
  const keys = mech.tokens.flatMap((t) => places.map((place) => key(t.id, place)));
  return { boundary, processes, observables, keys, all: mech.processes.map((p) => p.id) };
}

function envOf(net, state) {
  const env = { ...state.params, t: state.t };
  for (const k of net.keys) env[k] = state.amounts[k] ?? 0;
  for (const id of net.all) env[`fired.${id}`] = state.fired[id] ?? 0;
  return env;
}

/** @throws {MechError} "mech-rate" when the rate law gives a number that is not finite */
const rateOf = (proc, env) => {
  const r = proc.rate.eval(env);
  if (typeof r === 'number' && !Number.isFinite(r)) throw new MechError('mech-rate', `the rate law of "${proc.id}" does not come to a finite number`);
  return typeof r === 'number' && r > 0 ? r : 0;
};

/** How many times a counted process could fire with what is there now. */
function room(net, proc, amounts) {
  for (const arc of proc.requires) if ((amounts[key(arc.token, arc.at)] ?? 0) < arc.n) return 0;
  let most = MAX_FIRINGS_PER_STEP;
  for (const arc of proc.consumes) {
    if (net.boundary.has(arc.from)) continue;
    most = Math.min(most, Math.floor((amounts[key(arc.token, arc.from)] ?? 0) / arc.n));
  }
  return most;
}

function applyFirings(proc, amounts, times) {
  const next = { ...amounts };
  for (const arc of proc.consumes) next[key(arc.token, arc.from)] = (next[key(arc.token, arc.from)] ?? 0) - arc.n * times;
  for (const arc of proc.produces) next[key(arc.token, arc.to)] = (next[key(arc.token, arc.to)] ?? 0) + arc.n * times;
  return next;
}

/** Counted processes, in an order rotated by the seed so that no process is always served first. */
function stepDiscrete(net, state, dt) {
  const procs = net.processes.filter((p) => !p.continuous);
  const [r, rng] = rand(state.rng);
  let s = { ...state, rng };
  const offset = procs.length ? Math.floor(r * procs.length) : 0;
  for (let i = 0; i < procs.length; i += 1) {
    const proc = procs[(i + offset) % procs.length];
    const owed = (s.acc[proc.id] ?? 0) + rateOf(proc, envOf(net, s)) * dt;
    const times = Math.min(Math.floor(owed), room(net, proc, s.amounts));
    const left = times < Math.floor(owed) ? Math.min(owed - times, 1) : owed - times;
    s = {
      ...s,
      amounts: times > 0 ? applyFirings(proc, s.amounts, times) : s.amounts,
      acc: { ...s.acc, [proc.id]: left },
      fired: times > 0 ? { ...s.fired, [proc.id]: (s.fired[proc.id] ?? 0) + times } : s.fired,
    };
  }
  return s;
}

/** Flow of each continuous process at these amounts; a drained input stops its process. */
function fluxes(net, procs, state, amounts, limitDt) {
  const env = envOf(net, { ...state, amounts });
  return procs.map((proc) => {
    let flux = rateOf(proc, env);
    for (const arc of proc.consumes) {
      if (net.boundary.has(arc.from)) continue;
      const have = amounts[key(arc.token, arc.from)] ?? 0;
      if (have <= 0) flux = 0;
      else if (limitDt > 0) flux = Math.min(flux, have / (arc.n * limitDt));
    }
    return flux;
  });
}

const moved = (procs, flux, amounts, h) => procs.reduce((acc, proc, i) => applyFirings(proc, acc, flux[i] * h), amounts);

function stepContinuous(net, state, dt) {
  const procs = net.processes.filter((p) => p.continuous);
  if (!procs.length) return state;
  const at = (flux, h) => moved(procs, flux, state.amounts, h);
  const k1 = fluxes(net, procs, state, state.amounts, 0);
  const k2 = fluxes(net, procs, state, at(k1, dt / 2), 0);
  const k3 = fluxes(net, procs, state, at(k2, dt / 2), 0);
  const k4 = fluxes(net, procs, state, at(k3, dt), 0);
  let flux = k1.map((v, i) => (v + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
  let amounts = at(flux, dt);
  const negative = Object.entries(amounts).some(([k, v]) => v < 0 && !net.boundary.has(k.slice(k.indexOf('.') + 1)));
  if (negative) { flux = fluxes(net, procs, state, state.amounts, dt * procs.length); amounts = at(flux, dt); }
  const fired = procs.reduce((f, proc, i) => ({ ...f, [proc.id]: (f[proc.id] ?? 0) + flux[i] * dt }), state.fired);
  return { ...state, amounts, fired };
}

function initState(mech, net, opts) {
  const amounts = {};
  for (const token of mech.tokens) {
    for (const [place, n] of Object.entries(isObj(token.init) ? token.init : {})) amounts[key(token.id, place)] = n;
  }
  const params = {};
  for (const [name, spec] of Object.entries(isObj(mech.params) ? mech.params : {})) params[name] = spec.value;
  for (const [name, value] of Object.entries(isObj(opts.params) ? opts.params : {})) {
    if (!Object.hasOwn(params, name) || !isNum(value)) throw new MechError('mech-param', `"${name}" is not a parameter of this mechanism, or its value is not a number`);
    params[name] = value;
  }
  return { t: 0, rng: seedOf(opts.seed ?? 1), amounts, acc: {}, fired: {}, params };
}

/**
 * @param {object} mech a mu-mech/1 mechanism
 * @returns {{ mech: object, init: Function, step: Function, observe: Function, withParams: Function, adopt: Function }}
 * @throws {MechError} when the mechanism is ill-formed
 */
export function createKernel(mech) {
  const net = compileMech(mech);
  const step = (state, dt) => {
    if (!(dt > 0) || !Number.isFinite(dt)) return { ...state };
    const s = stepContinuous(net, stepDiscrete(net, state, dt), dt);
    return { ...s, t: state.t + dt };
  };
  const observe = (state) => {
    const env = envOf(net, state);
    return Object.fromEntries(net.observables.map((o) => [o.id, o.expr.eval(env)]));
  };
  const withParams = (state, sets) => {
    for (const [name, value] of Object.entries(sets ?? {})) {
      if (!Object.hasOwn(state.params, name) || !isNum(value)) throw new MechError('mech-param', `"${name}" is not a parameter, or its value is not a number`);
    }
    return { ...state, params: { ...state.params, ...sets } };
  };
  /** Take over a state made by another kernel of a variant of this mechanism (a fault applied). */
  const adopt = (state) => {
    const fresh = initState(mech, net, {});
    return { ...state, params: { ...fresh.params, ...state.params } };
  };
  return Object.freeze({ mech, init: (opts = {}) => initState(mech, net, opts), step, observe, withParams, adopt });
}

/**
 * Sum of every conserved quantity over the whole system, boundary included.
 * @returns {Record<string, number>}
 */
export function totals(mech, state) {
  const out = {};
  for (const q of list(mech.quantities)) if (q.conserved) out[q.id] = 0;
  for (const token of mech.tokens) {
    for (const [k, amount] of Object.entries(state.amounts)) {
      if (k.slice(0, k.indexOf('.')) !== token.id) continue;
      for (const [q, per] of Object.entries(isObj(token.carries) ? token.carries : {})) {
        if (Object.hasOwn(out, q)) out[q] += per * amount;
      }
    }
  }
  return out;
}
