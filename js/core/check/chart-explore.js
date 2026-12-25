// Statechart: exhaustive breadth-first exploration of configurations.
// Every configuration stores its parent and the transition that first reached it, so every
// stored path is a shortest path. The search has a hard bound; reaching it is reported, and the
// caller must treat it as a fault (a bounded search is a search, never a proof).

import { enabledAt, applyEdge, envOf } from './chart-model.js';

/** Engine hard cap on configurations (SPEC section 9). */
export const DEFAULT_BOUND = 200000;

/**
 * Build the function that maps (state, values) to a Map key: one integer by mixed-radix packing
 * when every variable is discrete and the space fits in a safe integer, otherwise a string.
 */
function keyer(model) {
  const sizes = model.vars.map((v) => v.size);
  let space = model.states.length;
  for (const n of sizes) space = n === null ? Infinity : space * n;
  if (!Number.isSafeInteger(space)) {
    return { possible: Number.isFinite(space) ? space : null, key: (s, vals) => `${s}|${vals.join('|')}` };
  }
  const digit = model.vars.map((v) => (v.type === 'enum' ? (x) => v.index.get(x) : (x) => x - v.min));
  return {
    possible: space,
    key: (s, vals) => {
      let k = s;
      for (let i = 0; i < sizes.length; i += 1) k = k * sizes[i] + digit[i](vals[i]);
      return k;
    },
  };
}

/**
 * @typedef {object} ChartGraph
 * @property {number} count configurations stored
 * @property {number[]} st state index per configuration
 * @property {(string|number)[][]} vals variable values per configuration
 * @property {number[]} parent parent configuration (-1 for the first)
 * @property {number[]} via edge index that first reached the configuration (-1 for the first)
 * @property {number[]} depth distance from the start
 * @property {number[][]} succ per configuration, flat pairs [target, edge, target, edge, ...]
 * @property {number[]} firstAt per state: first configuration in that state, or -1
 * @property {number[]} firedAt per edge: first configuration from which it fired, or -1
 * @property {number[]} deadlocks configurations with no enabled transition outside terminals
 * @property {{ cfg: number, event: string, edges: number[] }[]} nondet
 * @property {{ cfg: number, edge: number, v: number, value: unknown, message?: string }[]} escapes
 * @property {{ cfg: number, edge: number, message: string }[]} guardErrors
 * @property {Map<string, { yes: number, no: number, firstNo: number }>[]} handled per state: event -> counts
 * @property {boolean} boundHit
 * @property {number} bound
 * @property {number} steps transitions taken, counting repeats
 * @property {number} maxDepth
 * @property {number|null} possible size of the full space, null when a real variable makes it unbounded
 */

/**
 * @param {import('./chart-model.js').ChartModel} model
 * @param {number} [bound]
 * @returns {ChartGraph}
 */
export function explore(model, bound = DEFAULT_BOUND) {
  if (!Number.isInteger(bound) || bound < 1) throw new RangeError(`explore: bound must be a positive integer, got ${bound}`);
  const { key, possible } = keyer(model);
  const g = {
    count: 0, st: [], vals: [], parent: [], via: [], depth: [], succ: [],
    firstAt: model.states.map(() => -1), firedAt: model.edges.map(() => -1),
    deadlocks: [], nondet: [], escapes: [], guardErrors: [],
    handled: model.states.map(() => new Map()),
    boundHit: false, bound, steps: 0, maxDepth: 0, possible,
  };
  const seen = new Map();
  const add = (s, vals, parent, via) => {
    const id = g.count;
    seen.set(key(s, vals), id);
    g.st.push(s); g.vals.push(vals); g.parent.push(parent); g.via.push(via);
    g.depth.push(parent < 0 ? 0 : g.depth[parent] + 1);
    g.succ.push([]);
    if (g.firstAt[s] < 0) g.firstAt[s] = id;
    g.count += 1;
    return id;
  };
  add(model.initial, model.vars.map((v) => v.init), -1, -1);
  const seenNondet = new Set();
  const seenEscape = new Set();
  const seenGuardError = new Set();

  for (let c = 0; c < g.count; c += 1) {
    const s = g.st[c];
    const vals = g.vals[c];
    const env = envOf(model, s, vals);
    const errors = [];
    const groups = enabledAt(model, s, env, errors);
    for (const err of errors) {
      if (!seenGuardError.has(err.edge)) { seenGuardError.add(err.edge); g.guardErrors.push({ cfg: c, edge: err.edge, message: err.message }); }
    }
    tally(g.handled[s], model.table[s], groups, c);
    if (groups.length === 0 && model.states[s].kind !== 'terminal') g.deadlocks.push(c);
    if (g.depth[c] > g.maxDepth) g.maxDepth = g.depth[c];
    for (const grp of groups) {
      if (grp.edges.length > 1) {
        const tag = grp.edges.join(',');
        if (!seenNondet.has(tag)) { seenNondet.add(tag); g.nondet.push({ cfg: c, event: grp.event, edges: grp.edges }); }
      }
      for (const k of grp.edges) {
        const edge = model.edges[k];
        const result = applyEdge(model, edge, env, vals);
        if (result.escape) {
          const tag = `${k}:${result.escape.v}`;
          if (!seenEscape.has(tag)) { seenEscape.add(tag); g.escapes.push({ cfg: c, edge: k, ...result.escape }); }
          continue;
        }
        if (g.firedAt[k] < 0) g.firedAt[k] = c;
        g.steps += 1;
        let target = seen.get(key(edge.to, result.vals));
        if (target === undefined) {
          if (g.count >= bound) { g.boundHit = true; continue; }
          target = add(edge.to, result.vals, c, k);
        }
        g.succ[c].push(target, k);
      }
    }
  }
  return g;
}

function tally(handled, table, groups, cfg) {
  const on = new Set(groups.map((grp) => grp.event));
  for (const event of table.keys()) {
    let row = handled.get(event);
    if (!row) { row = { yes: 0, no: 0, firstNo: -1 }; handled.set(event, row); }
    if (on.has(event)) row.yes += 1; else { row.no += 1; if (row.firstNo < 0) row.firstNo = cfg; }
  }
}

/**
 * Shortest path from the start to a configuration, as edge ids.
 * @param {import('./chart-model.js').ChartModel} model
 * @param {ChartGraph} g
 * @param {number} cfg
 * @returns {string[]}
 */
export function traceTo(model, g, cfg) {
  const out = [];
  for (let c = cfg; g.parent[c] >= 0; c = g.parent[c]) out.push(model.edges[g.via[c]].id);
  return out.reverse();
}

/**
 * A configuration in reader words: `Locked (coins = 2)`.
 * @returns {string}
 */
export function configText(model, g, cfg) {
  const vars = model.vars.map((v, i) => `${v.name} = ${g.vals[cfg][i]}`).join(', ');
  return vars ? `${model.states[g.st[cfg]].label} (${vars})` : model.states[g.st[cfg]].label;
}
