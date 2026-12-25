// Breadth-first exploration of a chart's reachable configurations under its declared events.
// Assumption stated with every result: any declared event may arrive in any configuration.
// The search stops at `bound` configurations; only an exhaustive search may support "holds" for a
// universal property. Paths are shortest (BFS parents).
import { compile } from '../util/expr.js';
import { modelOf, initial, step, keyOf, ChartError } from './engine.js';

/** Environment of a configuration for expressions: context values and one in_<state> flag per state. */
export function envFor(M, cfg) {
  const on = new Set(cfg.active);
  const env = { ...cfg.values };
  for (const id of M.order) env[`in_${id}`] = on.has(id);
  return env;
}

/** A predicate over configurations from expression source; it throws on a bad expression. */
export function predicate(M, src) {
  const e = compile(String(src));
  return (cfg) => {
    let v;
    try { v = e.eval(envFor(M, cfg)); } catch (err) { throw new ChartError('guard-error', `"${src}" could not be evaluated: ${err.message}`); }
    if (typeof v !== 'boolean') throw new ChartError('prop-type', `"${src}" gave ${v}, not true or false`);
    return v;
  };
}

/**
 * @param {object} chart
 * @param {{ bound?: number }} [opts]
 * @returns {object} graph: cfgs, par, via, succ, fired, nondet, conflicts, escapes, exhaustive, error
 */
export function explore(chart, opts = {}) {
  const bound = opts.bound ?? 20000;
  const M = modelOf(chart);
  const g = { M, cfgs: [], par: [], via: [], succ: [], index: new Map(), fired: new Set(), partial: new Set(), nondet: [], conflicts: [], escapes: [], exhaustive: true, error: null, bound };
  try {
    const c0 = initial(M);
    g.cfgs.push(c0); g.par.push(-1); g.via.push(null); g.index.set(keyOf(c0), 0);
    for (let i = 0; i < g.cfgs.length; i++) expand(g, M, i);
  } catch (e) {
    if (!(e instanceof ChartError)) throw e;
    g.error = e;
    g.exhaustive = false;
  }
  return g;
}

function expand(g, M, i) {
  g.succ[i] = [];
  for (const ev of M.events) {
    const r = step(M, g.cfgs[i], ev);
    r.taken.forEach((k) => g.fired.add(k));
    // `fired`: the external event fired from configuration i when the fault showed (a counterexample ends with it).
    r.nondet.forEach((n) => g.nondet.push({ at: i, fired: ev, ...n }));
    r.conflicts.forEach((c) => g.conflicts.push({ at: i, fired: ev, ...c }));
    r.escapes.forEach((x) => g.escapes.push({ at: i, event: ev, fired: ev, ...x }));
    const k = keyOf(r.config);
    let j = g.index.get(k);
    if (j === undefined) {
      if (g.cfgs.length >= g.bound) { g.exhaustive = false; g.partial.add(i); continue; }
      j = g.cfgs.length;
      g.index.set(k, j); g.cfgs.push(r.config); g.par.push(i); g.via.push(ev);
    }
    if (j !== i) g.succ[i].push({ ev, j });
  }
}

/** The events of the shortest path from the initial configuration to configuration i. */
export function pathTo(g, i) {
  const out = [];
  for (let n = i; g.par[n] >= 0; n = g.par[n]) out.unshift(g.via[n]);
  return out;
}

/** Indices of configurations from which some configuration satisfying `pred` can be reached. */
export function canReach(g, pred) {
  const rev = g.cfgs.map(() => []);
  g.succ.forEach((l, i) => (l ?? []).forEach(({ j }) => rev[j].push(i)));
  const ok = new Set(g.cfgs.flatMap((c, i) => (pred(c) ? [i] : [])));
  const queue = [...ok];
  while (queue.length) {
    const j = queue.pop();
    for (const i of rev[j]) if (!ok.has(i)) { ok.add(i); queue.push(i); }
  }
  return ok;
}

/** A path from a `from` configuration to a `to` configuration that never passes a `via` one, or null. */
export function reachAvoiding(g, from, to, via) {
  for (let s = 0; s < g.cfgs.length; s++) {
    if (!from(g.cfgs[s])) continue;
    const par = new Map([[s, null]]);
    const queue = [s];
    while (queue.length) {
      const i = queue.shift();
      if (i !== s && to(g.cfgs[i])) return [...pathTo(g, s), ...walkBack(par, i)];
      for (const { ev, j } of g.succ[i] ?? []) if (!par.has(j) && !via(g.cfgs[j])) { par.set(j, { i, ev }); queue.push(j); }
    }
  }
  return null;
}

function walkBack(par, i) {
  const out = [];
  for (let n = i; par.get(n); n = par.get(n).i) out.unshift(par.get(n).ev);
  return out;
}

/** The first configuration (BFS order) satisfying `from` from which some path over `events` misses `to` for k steps. */
export function responseFails(g, from, to, k, events) {
  for (let s = 0; s < g.cfgs.length; s++) {
    if (!from(g.cfgs[s])) continue;
    let front = [{ i: s, path: [] }];
    for (let d = 0; d <= k && front.length; d++) {
      front = front.filter(({ i }) => !to(g.cfgs[i]));
      if (d === k && front.length) return [...pathTo(g, s), ...front[0].path];
      front = front.flatMap(({ i, path }) => {
        const next = (g.succ[i] ?? []).filter((e) => events.includes(e.ev));
        return next.length ? next.map((e) => ({ i: e.j, path: [...path, e.ev] })) : [{ i, path }];
      });
    }
  }
  return null;
}
