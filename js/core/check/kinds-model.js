// Checkers and solvers for the two numeric instruments: causal graphs and plots.
// A causal node either has `fn` (an expression over its parents and the instrument's parameters)
// or is a root whose value comes from `vars[nodeId]`. Edges may carry a declared sign; where a
// function exists the sign is also computed by sampling, and the two must agree.

import { evaluate, ExprError } from '../util/expr.js';
import { fault, compileVar, compileExpr, accepts, domainText } from './chart-model.js';
import { indexGraph, report, topoOrder, simpleCycles, cycleText } from './graph.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const SAMPLES = 97;
const SIGN_STEPS = 5;
const EPS = 1e-9;

function compileVars(inst, faults) {
  const out = new Map();
  for (const [name, def] of Object.entries(isObj(inst.vars) ? inst.vars : {})) {
    const v = compileVar(name, def, `vars.${name}`, faults);
    if (v) out.set(name, v);
  }
  return out;
}

const safe = (ast, env) => {
  try { return { value: evaluate(ast, env) }; } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    return { error: err.message };
  }
};

// ---------------------------------------------------------------- causal

function causalModel(inst) {
  const faults = [];
  const g = indexGraph(inst, faults, { what: 'A causal graph' });
  const vars = compileVars(inst, faults);
  const params = [...vars.values()].filter((v) => !g.at.has(v.name));
  const fns = g.nodes.map((n, i) => {
    if (n.fn === undefined || n.fn === null) return null;
    const parents = new Set(g.inn[i].map((k) => g.nodes[g.edges[k].from].id));
    const types = Object.fromEntries([...g.nodes.map((x) => [x.id, 'number']), ...params.map((p) => [p.name, p.kind])]);
    const ast = compileExpr(n.fn, types, 'number', `${g.paths[i]}.fn`, faults);
    if (!ast) return null;
    const stray = [...usedNames(ast)].filter((nm) => g.at.has(nm) && !parents.has(nm));
    if (stray.length === 0) return ast;
    faults.push(fault(`${g.paths[i]}.fn`, 'fn-parent', `fn of "${n.id}" reads ${stray.map((s) => `"${s}"`).join(', ')}, but no edge runs from there to "${n.id}"; draw the edge or drop the name`));
    return null;
  });
  return { g, vars, params, fns, faults };
}

function usedNames(ast, acc = new Set()) {
  if (!ast) return acc;
  if (ast.t === 'var') acc.add(ast.name);
  for (const key of ['a', 'b', 'c']) if (ast[key]) usedNames(ast[key], acc);
  if (ast.args) ast.args.forEach((x) => usedNames(x, acc));
  return acc;
}

/** Numeric values of every node that can be computed, with `forced` overriding (do-operator). */
function valuesOf(m, forced = new Map()) {
  const { g, vars, params, fns } = m;
  const values = new Map();
  const errors = [];
  const { order } = topoOrder(g.nodes.length, g.edges);
  const base = Object.fromEntries(params.map((p) => [p.name, forced.has(p.name) ? forced.get(p.name) : p.init]));
  for (const i of order) {
    const { id } = g.nodes[i];
    if (forced.has(id)) { values.set(id, forced.get(id)); continue; }
    if (!fns[i]) { if (vars.has(id) && vars.get(id).kind === 'number') values.set(id, vars.get(id).init); continue; }
    const env = { ...base };
    let ready = true;
    for (const k of g.inn[i]) { const p = g.nodes[g.edges[k].from].id; if (values.has(p)) env[p] = values.get(p); else ready = false; }
    if (!ready && [...usedNames(fns[i])].some((nm) => !(nm in env))) continue;
    const r = safe(fns[i], env);
    if (r.error) errors.push({ node: i, message: r.error }); else values.set(id, r.value);
  }
  return { values, errors };
}

/** Direction of node n's function in parent p, by sampling p across its declared range. */
function computedSign(m, base, n, p) {
  const { g, vars, fns, params } = m;
  const v = vars.get(g.nodes[p].id);
  if (!fns[n] || !v || v.kind !== 'number' || v.max === v.min) return null;
  const env = Object.fromEntries(params.map((x) => [x.name, x.init]));
  for (const k of g.inn[n]) { const id = g.nodes[g.edges[k].from].id; if (!base.has(id)) return null; env[id] = base.get(id); }
  let up = false;
  let down = false;
  let prev = null;
  for (let s = 0; s < SIGN_STEPS; s += 1) {
    const r = safe(fns[n], { ...env, [v.name]: v.min + ((v.max - v.min) * s) / (SIGN_STEPS - 1) });
    if (r.error) return null;
    if (prev !== null) { if (r.value > prev + EPS) up = true; if (r.value < prev - EPS) down = true; }
    prev = r.value;
  }
  return up && down ? '±' : up ? '+' : down ? '-' : '0';
}

/** Spread a set of starting directions along signed edges. Returns node -> '+', '-' or '±'. */
function propagate(g, signs, starts, cut = new Set()) {
  const seen = g.nodes.map(() => new Set());
  const queue = [];
  for (const [node, dir] of starts) { seen[node].add(dir); queue.push([node, dir]); }
  for (let q = 0; q < queue.length; q += 1) {
    const [node, dir] = queue[q];
    for (const k of g.out[node]) {
      const to = g.edges[k].to;
      if (cut.has(to) || signs[k] === '0') continue;
      const flip = dir === '+' ? '-' : '+';
      const next = signs[k] === '+' ? [dir] : signs[k] === '-' ? [flip] : [dir, flip];
      for (const d of next) if (!seen[to].has(d)) { seen[to].add(d); queue.push([to, d]); }
    }
  }
  return seen.map((s) => (s.size === 2 ? '±' : s.size === 1 ? [...s][0] : null));
}

function analyse(m) {
  const { g, fns, faults } = m;
  const facts = [];
  const { cycles, truncated } = simpleCycles(g.nodes.length, g.edges);
  const hard = cycles.filter((c) => c.some((k) => fns[g.edges[k].to]));
  for (const c of hard) faults.push({ ...fault(`edges[${g.edges[c[0]].i}]`, 'causal-cycle', `Functions form a loop (${cycleText(g, c)}), so no value can be computed; break the loop or use signed edges without fn`), trace: c.map((k) => g.edges[k].id) });
  const { values: base, errors } = hard.length === 0 ? valuesOf(m) : { values: new Map(), errors: [] };
  for (const e of errors) faults.push(fault(`${g.paths[e.node]}.fn`, 'fn-error', `fn of "${g.nodes[e.node].id}" has no value at the starting values: ${e.message}`));
  if (hard.length === 0) {
    fns.forEach((ast, i) => {
      if (!ast || base.has(g.nodes[i].id) || errors.some((e) => e.node === i)) return;
      const missing = g.inn[i].map((k) => g.nodes[g.edges[k].from].id).filter((id) => !base.has(id));
      faults.push(fault(`${g.paths[i]}.fn`, 'fn-input', `fn of "${g.nodes[i].id}" cannot be computed: ${missing.map((x) => `"${x}"`).join(', ')} ${missing.length === 1 ? 'has' : 'have'} no starting value (declare a range and init under vars, or give it a fn)`));
    });
  }
  const signs = g.edges.map((e) => {
    const declared = e.raw.sign;
    const path = `edges[${e.i}]`;
    if (declared !== undefined && declared !== '+' && declared !== '-') { faults.push(fault(`${path}.sign`, 'sign-shape', `sign of "${e.id}" must be "+" or "-"`)); return null; }
    if (fns[e.to] && !usedNames(fns[e.to]).has(g.nodes[e.from].id)) faults.push(fault(path, 'edge-unused', `Edge "${e.id}" says "${g.nodes[e.from].id}" affects "${g.nodes[e.to].id}", but its fn does not read it`));
    const reads = fns[e.to] ? usedNames(fns[e.to]).has(g.nodes[e.from].id) : false;
    const computed = hard.length === 0 && reads ? computedSign(m, base, e.to, e.from) : null;
    if (!declared && !fns[e.to]) { faults.push(fault(`${path}.sign`, 'edge-unsigned', `Edge "${e.id}" needs a sign ("+" or "-") because "${g.nodes[e.to].id}" has no fn`)); return null; }
    if (declared && computed) {
      const ok = computed === declared;
      facts.push({ id: `sign:${e.id}`, claim: `More "${g.name(e.from)}" means ${declared === '+' ? 'more' : 'less'} "${g.name(e.to)}"`, verdict: ok ? 'holds' : 'violated', detail: ok ? 'Confirmed by sampling the function across the declared range' : `The function says ${{ '+': 'more', '-': 'less', '0': 'no change', '±': 'sometimes more, sometimes less' }[computed]}`, trace: [e.id] });
      if (!ok) faults.push(fault(`${path}.sign`, 'sign-mismatch', `Edge "${e.id}" is drawn "${declared}" but the function of "${g.nodes[e.to].id}" gives "${computed}" across the range of "${g.nodes[e.from].id}"`));
    }
    return computed ?? declared ?? null;
  });
  const loops = cycles.map((c, i) => {
    const neg = c.filter((k) => signs[k] === '-').length;
    const polarity = c.every((k) => signs[k] === '+' || signs[k] === '-') ? (neg % 2 === 0 ? 'reinforcing' : 'balancing') : 'unknown';
    facts.push({ id: `loop:${i}`, claim: `Loop: ${cycleText(g, c)}`, verdict: 'holds', detail: polarity === 'unknown' ? 'Its polarity cannot be told: an edge has no fixed sign' : `${polarity[0].toUpperCase()}${polarity.slice(1)}: ${neg} negative link${neg === 1 ? '' : 's'}, so a nudge comes back ${polarity === 'reinforcing' ? 'amplified' : 'opposed'}`, trace: c.map((k) => g.edges[k].id) });
    return { edges: c.map((k) => g.edges[k].id), polarity };
  });
  facts.push({ id: 'acyclic', claim: 'Causes do not loop back on themselves', verdict: cycles.length === 0 ? 'holds' : 'violated', detail: cycles.length === 0 ? 'Every effect can be traced forward from a root' : `${cycles.length}${truncated ? '+' : ''} feedback loop${cycles.length === 1 ? '' : 's'} named below`, trace: [] });
  return { facts, base, signs, loops };
}

const modelCache = new WeakMap();
function causalOf(inst) {
  if (!isObj(inst)) throw new TypeError('A causal instrument must be an object');
  if (!modelCache.has(inst)) { const m = causalModel(inst); modelCache.set(inst, { m, a: analyse(m) }); }
  return modelCache.get(inst);
}

/**
 * Causal graph: loops with polarity, functions that evaluate, declared signs that match the
 * functions, and the reach of an intervention on each node.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkCausal(inst) {
  const { m, a } = causalOf(inst);
  const { g } = m;
  const influence = Object.fromEntries(g.nodes.map((n, i) => {
    const dirs = propagate(g, a.signs, [[i, '+']], new Set([i]));
    return [n.id, Object.fromEntries(g.nodes.map((x, j) => [x.id, dirs[j]]).filter(([id, d]) => d !== null && id !== n.id))];
  }));
  const stats = { roots: g.nodes.filter((_, i) => g.inn[i].length === 0).map((n) => n.id), baseline: Object.fromEntries(a.base), loops: a.loops, influence };
  return report(a.facts, stats, m.faults);
}

/**
 * do(x = v): fix some nodes from outside, cut what used to cause them, and recompute.
 * @param {object} inst
 * @param {Record<string, number | '+' | '-'>} values node id (or parameter name) -> forced value;
 *   "+" / "-" push a node up or down where no numbers exist
 * @returns {{ values: Record<string, number>, baseline: Record<string, number>,
 *   signs: Record<string, '+'|'-'|'±'|'0'>, changed: string[] }}
 * @throws {RangeError} unknown name or a value outside the declared range
 */
export function solveCausal(inst, values = {}) {
  const { m, a } = causalOf(inst);
  const { g, vars } = m;
  const forced = new Map();
  const starts = [];
  const cut = new Set();
  for (const [name, value] of Object.entries(values)) {
    const node = g.at.get(name);
    if (node === undefined && !vars.has(name)) throw new RangeError(`do(): "${name}" is not a node or parameter of this graph`);
    if (node !== undefined) cut.add(node);
    if (value === '+' || value === '-') { if (node !== undefined) starts.push([node, value]); continue; }
    if (vars.has(name) && !accepts(vars.get(name), value)) throw new RangeError(`do(): ${name} = ${JSON.stringify(value)} is outside ${domainText(vars.get(name))}`);
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`do(): ${name} needs a finite number, "+" or "-"`);
    forced.set(name, value);
    if (node !== undefined && a.base.has(name) && Math.abs(value - a.base.get(name)) > EPS) starts.push([node, value > a.base.get(name) ? '+' : '-']);
  }
  const { values: now } = valuesOf(m, forced);
  const spread = propagate(g, a.signs, starts, cut);
  const pushed = Object.values(values).some((v) => v === '+' || v === '-');
  const signs = {};
  g.nodes.forEach((n, i) => {
    const d = now.has(n.id) && a.base.has(n.id) ? now.get(n.id) - a.base.get(n.id) : null;
    const start = starts.find(([s]) => s === i);
    if (d !== null && Math.abs(d) > EPS) signs[n.id] = d > 0 ? '+' : '-';
    else if (d !== null && !pushed) signs[n.id] = '0'; // the numbers say nothing moved (for example a saturated function)
    else signs[n.id] = start ? start[1] : spread[i] ?? '0';
  });
  return { values: Object.fromEntries(now), baseline: Object.fromEntries(a.base), signs, changed: g.nodes.map((n) => n.id).filter((id) => signs[id] !== '0') };
}

// ---------------------------------------------------------------- plot

function plotModel(inst) {
  const faults = [];
  const vars = compileVars(inst, faults);
  const x = isObj(inst.x) ? inst.x : {};
  let axis = null;
  if (typeof x.var !== 'string' || !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(x.var)) faults.push(fault('x.var', 'plot-axis', 'x.var must name the variable on the horizontal axis'));
  else if (![x.min, x.max].every((n) => typeof n === 'number' && Number.isFinite(n)) || x.min >= x.max) faults.push(fault('x', 'plot-axis', 'x needs finite numbers min < max'));
  else if (vars.has(x.var)) faults.push(fault('x.var', 'id-duplicate', `"${x.var}" is both the axis variable and a parameter`));
  else axis = { name: x.var, min: x.min, max: x.max };
  const types = Object.fromEntries([...(axis ? [[axis.name, 'number']] : []), ...[...vars.values()].map((v) => [v.name, v.kind])]);
  const fns = [];
  const seen = new Set();
  const list = Array.isArray(inst.fns) ? inst.fns : [];
  if (list.length === 0) faults.push(fault('fns', 'plot-empty', 'A plot needs at least one function'));
  list.forEach((f, i) => {
    if (!isObj(f) || typeof f.id !== 'string' || f.id === '') { faults.push(fault(`fns[${i}]`, 'id-missing', 'A function needs a string id')); return; }
    if (seen.has(f.id)) { faults.push(fault(`fns[${i}].id`, 'id-duplicate', `Function id "${f.id}" is used twice`)); return; }
    seen.add(f.id);
    const ast = axis ? compileExpr(f.expr, types, 'number', `fns[${i}].expr`, faults) : null;
    if (ast) fns.push({ id: f.id, label: f.label ?? f.id, expr: f.expr, ast, i });
  });
  return { faults, vars, axis, fns, complete: axis !== null && fns.length === list.length && list.length > 0 };
}

const plotCache = new WeakMap();
const plotOf = (inst) => {
  if (!isObj(inst)) throw new TypeError('A plot instrument must be an object');
  if (!plotCache.has(inst)) plotCache.set(inst, plotModel(inst));
  return plotCache.get(inst);
};

const initEnv = (vars) => Object.fromEntries([...vars.values()].map((v) => [v.name, v.init]));
const xAt = (axis, s, n) => (s === n - 1 ? axis.max : axis.min + ((axis.max - axis.min) * s) / (n - 1));

/**
 * Plot: expressions parse and name only declared variables, and every function has a finite
 * value across the x range, at the starting parameters and at each parameter's two extremes.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkPlot(inst) {
  const m = plotOf(inst);
  const faults = m.faults.slice();
  const facts = [];
  const range = {};
  const start = {};
  if (m.complete) {
    const settings = [{ env: initEnv(m.vars), note: '' }];
    for (const v of m.vars.values()) {
      if (v.kind !== 'number') { for (const val of v.values) if (val !== v.init) settings.push({ env: { ...initEnv(m.vars), [v.name]: val }, note: ` with ${v.name} = ${val}` }); continue; }
      for (const val of [v.min, v.max]) if (val !== v.init) settings.push({ env: { ...initEnv(m.vars), [v.name]: val }, note: ` with ${v.name} = ${val}` });
    }
    for (const f of m.fns) {
      let bad = null;
      // the span covers every setting that is sampled: the starting values and each parameter's extremes
      let lo = Infinity;
      let hi = -Infinity;
      let lo0 = Infinity;
      let hi0 = -Infinity;
      settings.forEach((set, si) => {
        for (let s = 0; s < SAMPLES && !bad; s += 1) {
          const x = xAt(m.axis, s, SAMPLES);
          const r = safe(f.ast, { ...set.env, [m.axis.name]: x });
          if (r.error) { bad = `${m.axis.name} = ${Number(x.toPrecision(6))}${set.note}: ${r.error}`; continue; }
          if (r.value < lo) lo = r.value;
          if (r.value > hi) hi = r.value;
          if (si === 0) { if (r.value < lo0) lo0 = r.value; if (r.value > hi0) hi0 = r.value; }
        }
      });
      const tidy = (n) => Number(n.toPrecision(4));
      const atStart = settings.length > 1 && (tidy(lo0) !== tidy(lo) || tidy(hi0) !== tidy(hi)) ? ` across the declared parameter ranges (from ${tidy(lo0)} to ${tidy(hi0)} at the starting values)` : '';
      facts.push({ id: `finite:${f.id}`, claim: `"${f.label}" has a value everywhere from ${m.axis.min} to ${m.axis.max}`, verdict: bad ? 'violated' : 'holds', detail: bad ? `No value at ${bad}` : `Sampled at ${SAMPLES} points for ${settings.length} parameter setting${settings.length === 1 ? '' : 's'}; values run from ${tidy(lo)} to ${tidy(hi)}${atStart}`, trace: [] });
      if (bad) faults.push(fault(`fns[${f.i}].expr`, 'plot-not-finite', `"${f.expr}" has no finite value at ${bad}. Narrow the x range or guard the expression`));
      else { range[f.id] = [lo, hi]; start[f.id] = [lo0, hi0]; }
    }
    checkMarks(inst, m, settings, faults);
  }
  const all = Object.values(range);
  const stats = { range, start, y: all.length ? [Math.min(...all.map((r) => r[0])), Math.max(...all.map((r) => r[1]))] : null, samples: SAMPLES };
  return report(facts, stats, faults);
}

/** A value stated in a mark's label: what follows the last colon or equals sign, when that is a number and at most one word. */
const STATED = /[:=]\s*(?:about|around|roughly|almost|nearly|примерно|около|≈|~)?\s*([-−]?\d+(?:[.,]\d+)?)\s*(%)?(?:\s*[^\s\d:=]+)?\s*$/iu;

/**
 * Do a stated number and a computed one agree, as a reader of a label would judge? Within half
 * a unit of the last digit that is written, or within one percent.
 */
function agrees(stated, written, computed) {
  const decimals = (written.split(/[.,]/)[1] ?? '').length;
  return Math.abs(stated - computed) <= 0.5 * 10 ** -decimals + 1e-9 || Math.abs(stated - computed) <= 0.01 * Math.abs(computed);
}

/**
 * Marks: inside the axis, on a function that exists, and saying nothing the curve contradicts.
 * A mark may carry `value`, the y it states; and a label that ends in a number after a colon or
 * an equals sign ("20 tests: 1 expected", "A: 66", "at 600 K: 50%") states one too. Either is
 * compared with the mark's function at the mark's x (with any function when it names none), at
 * the starting parameters and at each parameter extreme; a percentage may be the value times
 * 100. A label that states its number in words ("exactly half", "ninety percent"), or wraps it
 * in a longer phrase ("about 1 in 1000"), is not read: such a label remains the author's word.
 */
function checkMarks(inst, m, settings, faults) {
  (Array.isArray(inst.marks) ? inst.marks : []).forEach((mk, i) => {
    if (!isObj(mk) || typeof mk.id !== 'string') { faults.push(fault(`marks[${i}]`, 'id-missing', 'A mark needs a string id')); return; }
    const inside = typeof mk.x === 'number' && mk.x >= m.axis.min && mk.x <= m.axis.max;
    if (!inside) faults.push(fault(`marks[${i}].x`, 'mark-range', `Mark "${mk.id}" sits at x = ${JSON.stringify(mk.x)}, outside ${m.axis.min}..${m.axis.max}`));
    const known = mk.fn === undefined || m.fns.some((f) => f.id === mk.fn);
    if (!known) faults.push(fault(`marks[${i}].fn`, 'ref-missing', `Mark "${mk.id}" names function ${JSON.stringify(mk.fn)}, which does not exist`));
    if (!inside || !known) return;
    const fns = mk.fn === undefined ? m.fns : m.fns.filter((f) => f.id === mk.fn);
    const computed = settings.flatMap((set) => fns.map((f) => safe(f.ast, { ...set.env, [m.axis.name]: mk.x })).filter((r) => !r.error).map((r) => r.value));
    if (computed.length === 0) return;
    const shown = Number(computed[0].toPrecision(4));
    const curve = `"${fns[0].label}"${fns.length > 1 ? ' and the other curves' : ''}`;
    if (mk.value !== undefined) {
      if (typeof mk.value !== 'number' || !Number.isFinite(mk.value)) faults.push(fault(`marks[${i}].value`, 'mark-value', `Mark "${mk.id}": value must be a number`));
      else if (!computed.some((y) => agrees(mk.value, String(mk.value), y))) faults.push(fault(`marks[${i}].value`, 'mark-value', `Mark "${mk.id}" states the value ${mk.value}, but ${curve} give${fns.length > 1 ? '' : 's'} ${shown} at ${m.axis.name} = ${mk.x}; the mark and the curve must agree`));
    }
    const said = typeof mk.label === 'string' ? STATED.exec(mk.label) : null;
    if (!said) return;
    const stated = Number(said[1].replace('−', '-').replace(',', '.'));
    const ok = computed.some((y) => agrees(stated, said[1], y) || (said[2] && agrees(stated, said[1], y * 100))) || agrees(stated, said[1], mk.x);
    if (!ok) faults.push(fault(`marks[${i}].label`, 'mark-label', `Mark "${mk.id}" is labelled ${JSON.stringify(mk.label)}, which states ${said[1]}${said[2] ?? ''}, but ${curve} give${fns.length > 1 ? '' : 's'} ${shown} at ${m.axis.name} = ${mk.x}; correct the label`));
  });
}

/**
 * Evaluate a plot at one point and sample its curves with the given parameters.
 * @param {object} inst
 * @param {Record<string, number|string>} values the axis variable and any parameters; missing ones take their init
 * @param {number} [n] samples per curve
 * @returns {{ x: number, values: Record<string, number|null>, series: Record<string, [number, number|null][]> }}
 *   null marks a point with no finite value
 * @throws {RangeError} when the plot is not valid or a name is unknown
 */
export function solvePlot(inst, values = {}, n = SAMPLES) {
  const m = plotOf(inst);
  if (!m.complete) throw new RangeError(`Plot cannot be drawn: ${m.faults[0]?.message ?? 'invalid plot'}`);
  if (!Number.isInteger(n) || n < 2) throw new RangeError(`solvePlot: need at least 2 samples, got ${n}`);
  const env = initEnv(m.vars);
  for (const [name, value] of Object.entries(values)) {
    if (name === m.axis.name) continue;
    if (!m.vars.has(name)) throw new RangeError(`"${name}" is not a parameter of this plot`);
    if (!accepts(m.vars.get(name), value)) throw new RangeError(`${name} = ${JSON.stringify(value)} is outside ${domainText(m.vars.get(name))}`);
    env[name] = value;
  }
  const given = values[m.axis.name];
  const x = typeof given === 'number' && Number.isFinite(given) ? Math.min(m.axis.max, Math.max(m.axis.min, given)) : m.axis.min;
  const at = (f, px) => { const r = safe(f.ast, { ...env, [m.axis.name]: px }); return r.error ? null : r.value; };
  return {
    x,
    values: Object.fromEntries(m.fns.map((f) => [f.id, at(f, x)])),
    series: Object.fromEntries(m.fns.map((f) => [f.id, Array.from({ length: n }, (_, s) => { const px = xAt(m.axis, s, n); return [px, at(f, px)]; })])),
  };
}
