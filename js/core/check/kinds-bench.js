// Assembly and break bench: checker and simulation.
// Names an expression (a reading or a break's `when`) may use:
//   <var>             a bench variable            <part>.<param>   a part parameter
//   <part>.orient     the chosen orientation      <part>.placed    true once the part is on the bench
//   power             true once a "power" op has run
// The checker proves the authored order of ops is buildable and that every break can actually be
// provoked (and is not already active on a correctly built bench).

import { evaluate, vars as exprVars, ExprError } from '../util/expr.js';
import { fault, compileVar, compileExpr, accepts, domainText } from './chart-model.js';
import { report, topoOrder, simpleCycles } from './graph.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const VERBS = ['place', 'join', 'connect', 'orient', 'power', 'probe'];
const EFFECTS = ['pop', 'smoke', 'burn', 'crack', 'leak', 'stall', 'collapse'];
const INT_FULL = 64; // integer ranges up to this size are enumerated in full
const REAL_SAMPLES = 33;
const COMBO_CAP = 60000;

function compileParts(inst, m) {
  list(inst.parts).forEach((p, i) => {
    const path = `parts[${i}]`;
    if (!isObj(p) || typeof p.id !== 'string' || p.id === '') { m.faults.push(fault(path, 'id-missing', 'A part needs a string id')); return; }
    if (m.partAt.has(p.id)) { m.faults.push(fault(`${path}.id`, 'id-duplicate', `Part id "${p.id}" is used twice`)); return; }
    let orient = null;
    if (p.orient !== undefined && p.orient !== null) {
      const options = list(p.orient?.options);
      if (options.length < 2 || !options.every((o) => typeof o === 'string') || !options.includes(p.orient.correct)) m.faults.push(fault(`${path}.orient`, 'orient-shape', `Part "${p.id}" needs orient: { options: [two or more strings], correct: one of them }`));
      else { orient = { options, correct: p.orient.correct }; m.domains.set(`${p.id}.orient`, { kind: 'string', values: options, rest: p.orient.correct }); }
    }
    for (const [name, def] of Object.entries(isObj(p.params) ? p.params : {})) {
      if (name === 'orient' || name === 'placed') { m.faults.push(fault(`${path}.params.${name}`, 'var-reserved', `"${name}" is built in and cannot be a parameter name`)); continue; }
      const v = compileVar(name, def, `${path}.params.${name}`, m.faults);
      if (v) m.domains.set(`${p.id}.${name}`, { kind: v.kind, v, rest: v.init });
    }
    m.domains.set(`${p.id}.placed`, { kind: 'boolean', values: [false, true], rest: true });
    m.partAt.set(p.id, m.parts.length);
    m.parts.push({ id: p.id, name: typeof p.name === 'string' && p.name ? p.name : p.id, i, orient, needs: [], raw: p });
  });
  m.parts.forEach((part) => {
    list(part.raw.needs).forEach((id, k) => {
      if (!m.partAt.has(id)) m.faults.push(fault(`parts[${part.i}].needs[${k}]`, 'ref-missing', `Part "${part.id}" needs ${JSON.stringify(id)}, which is not a part`));
      else if (id === part.id) m.faults.push(fault(`parts[${part.i}].needs[${k}]`, 'needs-cycle', `Part "${part.id}" needs itself`));
      else part.needs.push(m.partAt.get(id));
    });
  });
}

function compileOps(inst, m) {
  const seen = new Set();
  list(inst.ops).forEach((o, i) => {
    const path = `ops[${i}]`;
    if (!isObj(o) || typeof o.id !== 'string' || o.id === '') { m.faults.push(fault(path, 'id-missing', 'An op needs a string id')); return; }
    if (seen.has(o.id)) { m.faults.push(fault(`${path}.id`, 'id-duplicate', `Op id "${o.id}" is used twice`)); return; }
    seen.add(o.id);
    if (!VERBS.includes(o.verb)) { m.faults.push(fault(`${path}.verb`, 'op-verb', `Op "${o.id}" has verb ${JSON.stringify(o.verb)}; expected one of ${VERBS.join(', ')}`)); return; }
    const needsPart = o.verb !== 'power' || (o.part !== undefined && o.part !== null);
    if (needsPart && !m.partAt.has(o.part)) { m.faults.push(fault(`${path}.part`, 'ref-missing', `Op "${o.id}" acts on ${JSON.stringify(o.part)}, which is not a part`)); return; }
    m.ops.push({ id: o.id, i, verb: o.verb, part: needsPart ? m.partAt.get(o.part) : -1, say: o.say ?? '' });
  });
}

function compileExprs(inst, m) {
  for (const [name, def] of Object.entries(isObj(inst.vars) ? inst.vars : {})) {
    if (name === 'power') { m.faults.push(fault(`vars.${name}`, 'var-reserved', '"power" is built in and cannot name a variable')); continue; }
    const v = compileVar(name, def, `vars.${name}`, m.faults);
    if (v) m.domains.set(name, { kind: v.kind, v, rest: v.init });
  }
  m.domains.set('power', { kind: 'boolean', values: [false, true], rest: true });
  const types = Object.fromEntries([...m.domains].map(([name, d]) => [name, d.kind]));
  const ids = new Set();
  list(inst.readings).forEach((r, i) => {
    if (!isObj(r) || typeof r.id !== 'string' || r.id === '' || ids.has(r.id)) { m.faults.push(fault(`readings[${i}]`, 'id-missing', 'A reading needs its own string id')); return; }
    ids.add(r.id);
    const ast = compileExpr(r.expr, types, 'number', `readings[${i}].expr`, m.faults);
    if (ast) m.readings.push({ id: r.id, i, ast, label: r.label ?? r.id, unit: r.unit ?? '' });
  });
  list(inst.breaks).forEach((b, i) => {
    const path = `breaks[${i}]`;
    if (!isObj(b) || typeof b.id !== 'string' || b.id === '' || ids.has(b.id)) { m.faults.push(fault(path, 'id-missing', 'A break needs its own string id')); return; }
    ids.add(b.id);
    let ok = true;
    if (!m.partAt.has(b.at)) { m.faults.push(fault(`${path}.at`, 'ref-missing', `Break "${b.id}" happens at ${JSON.stringify(b.at)}, which is not a part`)); ok = false; }
    if (!EFFECTS.includes(b.effect)) { m.faults.push(fault(`${path}.effect`, 'break-effect', `Break "${b.id}" has effect ${JSON.stringify(b.effect)}; expected one of ${EFFECTS.join(', ')}`)); ok = false; }
    const ast = compileExpr(b.when, types, 'boolean', `${path}.when`, m.faults);
    if (ast && ok) m.breaks.push({ id: b.id, i, ast, names: exprVars(ast), at: b.at, effect: b.effect, why: b.why ?? '', fix: b.fix ?? '', when: b.when });
  });
}

const cache = new WeakMap();
function modelOf(inst) {
  if (!isObj(inst)) throw new TypeError('A bench instrument must be an object');
  if (cache.has(inst)) return cache.get(inst);
  const m = { faults: [], parts: [], partAt: new Map(), ops: [], domains: new Map(), readings: [], breaks: [] };
  compileParts(inst, m);
  if (m.parts.length === 0) m.faults.push(fault('parts', 'bench-empty', 'A bench needs at least one part'));
  compileOps(inst, m);
  compileExprs(inst, m);
  cache.set(inst, m);
  return m;
}

/** Values a name can take when hunting for a break; `full` is false when a range was sampled. */
function candidates(d) {
  if (d.values) return { values: d.values, full: true };
  const { v } = d;
  if (v.type === 'enum') return { values: v.values, full: true };
  if (v.type === 'int' && v.size <= INT_FULL) return { values: Array.from({ length: v.size }, (_, k) => v.min + k), full: true };
  const picks = new Set([v.min, v.max, v.init]);
  for (let s = 0; s < REAL_SAMPLES; s += 1) {
    const x = v.min + ((v.max - v.min) * s) / (REAL_SAMPLES - 1);
    picks.add(v.type === 'int' ? Math.round(x) : x);
  }
  return { values: [...picks].sort((a, b) => a - b), full: false };
}

/** Search for an assignment of the names in a break's condition that makes it true. */
function provoke(m, b, rest) {
  const names = b.names;
  const doms = names.map((n) => candidates(m.domains.get(n)));
  let full = doms.every((d) => d.full);
  const pick = names.map(() => 0);
  for (let tried = 0; ; tried += 1) {
    if (tried >= COMBO_CAP) { full = false; break; }
    const env = { ...rest };
    names.forEach((n, i) => { env[n] = doms[i].values[pick[i]]; });
    let hit = false;
    try { hit = evaluate(b.ast, env) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; }
    if (hit) return { witness: names.map((n, i) => `${n} = ${JSON.stringify(doms[i].values[pick[i]])}`).join(', ') || 'always', full };
    let i = names.length - 1;
    for (; i >= 0; i -= 1) { if (pick[i] < doms[i].values.length - 1) { pick[i] += 1; break; } pick[i] = 0; }
    if (i < 0) break;
  }
  return { witness: null, full };
}

function checkOrder(m, facts, faults) {
  const needEdges = m.parts.flatMap((p, k) => p.needs.map((n) => ({ from: n, to: k })));
  const { cycles } = simpleCycles(m.parts.length, needEdges, 3);
  for (const c of cycles) {
    const ring = [needEdges[c[0]].from, ...c.map((k) => needEdges[k].to)].map((i) => m.parts[i].id).join(' → ');
    faults.push(fault(`parts[${m.parts[needEdges[c[0]].to].i}].needs`, 'needs-cycle', `No assembly order exists: ${ring} need each other in a circle`));
  }
  const placedAt = new Map();
  let problems = cycles.length;
  const firstProblem = [];
  const bad = (path, code, message) => { faults.push(fault(path, code, message)); problems += 1; if (firstProblem.length === 0) firstProblem.push(message); };
  m.ops.forEach((op) => {
    const path = `ops[${op.i}]`;
    if (op.part < 0) return;
    const part = m.parts[op.part];
    if (op.verb === 'place') {
      if (placedAt.has(op.part)) { bad(path, 'part-placed-twice', `Op "${op.id}" places "${part.id}" a second time`); return; }
      const missing = part.needs.filter((n) => !placedAt.has(n)).map((n) => m.parts[n].id);
      if (missing.length > 0) bad(path, 'op-order', `Op "${op.id}" places "${part.id}" before ${missing.map((x) => `"${x}"`).join(', ')}, which it needs first`);
      placedAt.set(op.part, op.id);
      return;
    }
    if (!placedAt.has(op.part)) bad(path, 'op-order', `Op "${op.id}" (${op.verb}) acts on "${part.id}" before it is placed`);
    if (op.verb === 'orient' && !part.orient) bad(path, 'orient-undeclared', `Op "${op.id}" orients "${part.id}", which declares no orientations`);
  });
  m.parts.forEach((p, k) => { if (!placedAt.has(k)) bad(`parts[${p.i}]`, 'part-unplaced', `Part "${p.id}" is never placed by any op`); });
  const power = m.ops.find((o) => o.verb === 'power');
  if (power) {
    const after = m.ops.filter((o) => o.verb === 'place' && o.i > power.i).map((o) => m.parts[o.part].id);
    if (after.length > 0) bad(`ops[${power.i}]`, 'op-order', `Op "${power.id}" powers the bench before ${after.map((x) => `"${x}"`).join(', ')} ${after.length === 1 ? 'is' : 'are'} placed`);
  }
  facts.push({ id: 'order', claim: 'The assembly order respects what every part needs', verdict: problems === 0 ? 'holds' : 'violated', detail: problems === 0 ? `${m.ops.length} ops; each part is placed once, after the parts it needs` : firstProblem[0] ?? 'The parts need each other in a circle', trace: [] });
  return cycles.length === 0 ? topoOrder(m.parts.length, needEdges).order.map((i) => m.parts[i].id) : [];
}

/**
 * Bench: a buildable order of ops, readings that evaluate, breaks that can be provoked.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkBench(inst) {
  const m = modelOf(inst);
  const faults = m.faults.slice();
  const facts = [];
  const order = checkOrder(m, facts, faults);
  const rest = Object.fromEntries([...m.domains].map(([name, d]) => [name, d.rest]));
  for (const r of m.readings) {
    try { evaluate(r.ast, rest); } catch (err) {
      if (!(err instanceof ExprError)) throw err;
      faults.push(fault(`readings[${r.i}].expr`, 'reading-error', `Reading "${r.id}" has no value on the finished, working bench: ${err.message}`));
    }
  }
  for (const b of m.breaks) {
    let atRest = false;
    try { atRest = evaluate(b.ast, rest) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; }
    if (atRest) faults.push(fault(`breaks[${b.i}].when`, 'break-at-rest', `Break "${b.id}" is already active on a correctly built bench ("${b.when}" is true at the starting values)`));
    const { witness, full } = provoke(m, b, rest);
    const claim = `Break "${b.id}" (${b.effect} at ${b.at}) can be provoked`;
    if (witness !== null) { facts.push({ id: `break:${b.id}`, claim, verdict: 'holds', detail: `For example with ${witness}`, trace: [] }); continue; }
    facts.push({ id: `break:${b.id}`, claim, verdict: full ? 'violated' : 'bounded', detail: full ? 'No setting of the bench makes its condition true' : 'No sampled setting makes its condition true; the ranges were sampled, not enumerated', trace: [] });
    faults.push(fault(`breaks[${b.i}].when`, 'break-unreachable', `Break "${b.id}" can never happen: "${b.when}" is false for ${full ? 'every' : 'every sampled'} setting of ${b.names.join(', ') || 'the bench'}`));
  }
  facts.push({ id: 'healthy', claim: 'A correctly built bench is not broken', verdict: faults.some((f) => f.code === 'break-at-rest') ? 'violated' : 'holds', detail: `${m.breaks.length} break condition${m.breaks.length === 1 ? '' : 's'} evaluated at the starting values`, trace: [] });
  return report(facts, { parts: m.parts.length, ops: m.ops.map((o) => o.id), order, names: [...m.domains.keys()] }, faults);
}

/**
 * @typedef {object} BenchState
 * @property {string[]} done ops performed, in order
 * @property {string[]} placed parts on the bench
 * @property {Record<string, string>} orient part id -> chosen orientation
 * @property {boolean} power
 * @property {Record<string, number|string>} vars bench variables and "<part>.<param>" parameters
 * @property {{ id: string, at: string, effect: string }[]} broken breaks that have happened; they stay until reset
 */

/** A fresh bench: nothing placed, power off, every orientation correct. @returns {BenchState} */
export function initialBenchState(inst) {
  const m = modelOf(inst);
  const vars = {};
  for (const [name, d] of m.domains) if (d.v) vars[name] = d.v.init;
  return { done: [], placed: [], orient: Object.fromEntries(m.parts.filter((p) => p.orient).map((p) => [p.id, p.orient.correct])), power: false, vars, broken: [] };
}

function envOf(m, state) {
  const env = { power: state.power === true };
  for (const [name, d] of m.domains) if (d.v) env[name] = state.vars?.[name] ?? d.v.init;
  for (const p of m.parts) {
    env[`${p.id}.placed`] = list(state.placed).includes(p.id);
    if (p.orient) env[`${p.id}.orient`] = state.orient?.[p.id] ?? p.orient.correct;
  }
  return env;
}

function readingsOf(m, env) {
  return Object.fromEntries(m.readings.map((r) => {
    try { return [r.id, evaluate(r.ast, env)]; } catch (err) { if (!(err instanceof ExprError)) throw err; return [r.id, null]; }
  }));
}

function settle(m, state, note = null, done = true) {
  const env = envOf(m, state);
  const already = new Set(state.broken.map((b) => b.id));
  const triggered = [];
  for (const b of m.breaks) {
    if (already.has(b.id)) continue;
    let hit = false;
    try { hit = evaluate(b.ast, env) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; }
    if (hit) triggered.push({ id: b.id, at: b.at, effect: b.effect, why: b.why, fix: b.fix });
  }
  const next = triggered.length === 0 ? state : { ...state, broken: [...state.broken, ...triggered.map(({ id, at, effect }) => ({ id, at, effect }))] };
  return { state: next, done, note, triggered, readings: readingsOf(m, env) };
}

function performOp(m, state, id) {
  const op = m.ops.find((o) => o.id === id);
  if (!op) throw new RangeError(`Bench has no op "${id}"`);
  const refuse = (code, message, extra = {}) => settle(m, state, { code, message, ...extra }, false);
  if (state.done.includes(op.id)) return refuse('already-done', `"${op.id}" is already done`);
  const part = op.part >= 0 ? m.parts[op.part] : null;
  if (op.verb === 'place') {
    const missing = part.needs.map((n) => m.parts[n]).filter((p) => !state.placed.includes(p.id));
    if (missing.length > 0) return refuse('needs', `${part.name} goes on after ${missing.map((p) => p.name).join(' and ')}`, { missing: missing.map((p) => p.id) });
    return settle(m, { ...state, done: [...state.done, op.id], placed: [...state.placed, part.id] });
  }
  if (part && !state.placed.includes(part.id)) return refuse('needs', `${part.name} is not on the bench yet`, { missing: [part.id] });
  if (op.verb === 'power') {
    const missing = m.parts.filter((p) => !state.placed.includes(p.id));
    if (missing.length > 0) return refuse('needs', `Power comes last: ${missing.map((p) => p.name).join(', ')} still to place`, { missing: missing.map((p) => p.id) });
    return settle(m, { ...state, done: [...state.done, op.id], power: true });
  }
  return settle(m, { ...state, done: [...state.done, op.id] });
}

function setName(m, state, name, value) {
  const d = m.domains.get(name);
  if (!d) throw new RangeError(`Bench has nothing called "${name}"`);
  if (name === 'power') return { ...state, power: value === true };
  if (name.endsWith('.placed') && d.kind === 'boolean') {
    const id = name.slice(0, -'.placed'.length);
    return { ...state, placed: value === true ? [...new Set([...state.placed, id])] : state.placed.filter((p) => p !== id) };
  }
  if (d.values) {
    if (!d.values.includes(value)) throw new RangeError(`${name} = ${JSON.stringify(value)} is not one of ${d.values.join(', ')}`);
    return { ...state, orient: { ...state.orient, [name.slice(0, -'.orient'.length)]: value } };
  }
  if (!accepts(d.v, value)) throw new RangeError(`${name} = ${JSON.stringify(value)} is outside ${domainText(d.v)}`);
  return { ...state, vars: { ...state.vars, [name]: value } };
}

/**
 * One action on the bench. Never mutates `state`; an action out of order is refused with a note
 * that names what is missing (it never silently does nothing).
 * @param {object} inst
 * @param {BenchState} state
 * @param {{ type: 'op', id: string } | { type: 'set', name: string, value: unknown } |
 *   { type: 'orient', part: string, value: string } | { type: 'remove', part: string } | { type: 'reset' }} event
 * @returns {{ state: BenchState, done: boolean, note: null | { code: string, message: string, missing?: string[] },
 *   triggered: { id: string, at: string, effect: string, why: string, fix: string }[], readings: Record<string, number|null> }}
 * @throws {RangeError} unknown op, name or value
 */
export function runBench(inst, state, event) {
  const m = modelOf(inst);
  if (!isObj(event)) throw new RangeError('A bench event must be an object with a "type"');
  switch (event.type) {
    case 'reset': return settle(m, initialBenchState(inst));
    case 'op': return performOp(m, state, event.id);
    case 'set': return settle(m, setName(m, state, event.name, event.value));
    case 'orient': return settle(m, setName(m, state, `${event.part}.orient`, event.value));
    case 'remove': return settle(m, setName(m, state, `${event.part}.placed`, false));
    default: throw new RangeError(`Unknown bench event type ${JSON.stringify(event.type)}`);
  }
}

/**
 * Readings and active break conditions for a flat set of values (missing names take the values
 * of a finished, working bench).
 * @param {object} inst
 * @param {Record<string, number|string|boolean>} values
 * @returns {{ values: Record<string, number|null>, breaks: string[] }}
 */
export function solveBench(inst, values = {}) {
  const m = modelOf(inst);
  const env = Object.fromEntries([...m.domains].map(([name, d]) => [name, d.rest]));
  for (const [name, value] of Object.entries(values)) {
    if (!m.domains.has(name)) throw new RangeError(`Bench has nothing called "${name}"`);
    env[name] = value;
  }
  const breaks = m.breaks.filter((b) => { try { return evaluate(b.ast, env) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; return false; } }).map((b) => b.id);
  return { values: readingsOf(m, env), breaks };
}
