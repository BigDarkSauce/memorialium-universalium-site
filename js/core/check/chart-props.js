// Statechart: the authored properties (props), judged over the explored configuration graph.
//   invariant         AG expr                 shortest path to a violating configuration
//   never             AG not (expr | state)   shortest path to the forbidden configuration
//   reach             EF (expr | state)       witness path
//   always-can-reach  AG EF (expr | state)    shortest path into the region that cannot get back
//   response          AG (from -> AF to)      a lasso or dead end that avoids `to` (optional `within: k`)
// Verdicts: holds (exhaustive, no violation), violated (counterexample attached), bounded (the
// search stopped at the cap, so nothing was proved), vacuous (the condition never occurs).

import { evaluate, ExprError } from '../util/expr.js';
import { compileExpr, envOf, fault } from './chart-model.js';
import { traceTo, configText } from './chart-explore.js';

export const PROP_KINDS = Object.freeze(['invariant', 'never', 'reach', 'always-can-reach', 'response']);
const MAX_WITHIN = 64;

/** Build a predicate over configurations from a state id or an expression. */
function predicate(spec, model, path, faults) {
  if (typeof spec !== 'string' || spec.trim() === '') { faults.push(fault(path, 'prop-shape', 'Needs a state id or an expression')); return null; }
  if (model.index.has(spec)) {
    const s = model.index.get(spec);
    return { text: `in "${model.states[s].label}"`, test: (g, c) => g.st[c] === s, ast: null };
  }
  const ast = compileExpr(spec, model.types, 'boolean', path, faults);
  if (!ast) return null;
  return { text: spec, ast, test: (g, c) => truth(ast, model, g, c) };
}

function truth(ast, model, g, c) {
  try { return evaluate(ast, envOf(model, g.st[c], g.vals[c])) === true; } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    return false; // an expression that cannot be evaluated is not true; invariants then fail with a trace
  }
}

/** `!A || B` (or `B || !A`) is how an implication is written; A is its antecedent. */
function antecedent(ast) {
  if (!ast || ast.t !== 'bin' || ast.op !== '||') return null;
  if (ast.a.t === 'un' && ast.a.op === '!') return ast.a.a;
  if (ast.b.t === 'un' && ast.b.op === '!') return ast.b.a;
  return null;
}

/**
 * Static check and compilation of the authored props.
 * @returns {object[]} compiled props (faulty ones are left out and reported in `faults`)
 */
export function compileProps(chart, model, faults) {
  const out = [];
  (Array.isArray(chart.props) ? chart.props : []).forEach((p, i) => {
    const path = `props[${i}]`;
    if (p === null || typeof p !== 'object') { faults.push(fault(path, 'prop-shape', 'A prop must be an object')); return; }
    if (!PROP_KINDS.includes(p.kind)) { faults.push(fault(`${path}.kind`, 'prop-kind', `Unknown prop kind ${JSON.stringify(p.kind)}; expected ${PROP_KINDS.join(', ')}`)); return; }
    const expect = p.expect ?? 'holds';
    if (expect !== 'holds' && expect !== 'violated') { faults.push(fault(`${path}.expect`, 'prop-expect', 'expect must be "holds" or "violated"')); return; }
    const base = { i, id: typeof p.id === 'string' && p.id ? p.id : `prop:${i}`, kind: p.kind, expect, path };
    // the author's reading travels beside the verdict, never in place of what was evaluated
    const says = typeof p.text === 'string' && p.text.trim() !== '' ? p.text.trim() : null;
    const before = faults.length;
    if (p.kind === 'response') {
      const from = predicate(p.from, model, `${path}.from`, faults);
      const to = predicate(p.to, model, `${path}.to`, faults);
      const within = p.within ?? null;
      if (within !== null && !(Number.isInteger(within) && within >= 1 && within <= MAX_WITHIN)) faults.push(fault(`${path}.within`, 'prop-shape', `within must be a whole number from 1 to ${MAX_WITHIN}`));
      if (faults.length === before) out.push({ ...base, from, to, within, says, claim: `Whenever ${from.text}, ${to.text} follows${within ? ` within ${within} step${within === 1 ? '' : 's'}` : ''}, whatever happens` });
      return;
    }
    const usesState = p.state !== undefined && p.state !== null;
    if (p.kind === 'invariant' && usesState) { faults.push(fault(`${path}.state`, 'prop-shape', 'An invariant takes "expr", not "state"')); return; }
    if (usesState && !model.index.has(p.state)) { faults.push(fault(`${path}.state`, 'ref-missing', `Prop names state ${JSON.stringify(p.state)}, which does not exist`)); return; }
    const pred = predicate(usesState ? p.state : p.expr, model, `${path}.${usesState ? 'state' : 'expr'}`, faults);
    if (!pred) return;
    const words = { invariant: `Always: ${pred.text}`, never: `Never: ${pred.text}`, reach: `Can become: ${pred.text}`, 'always-can-reach': `From anywhere, can still become: ${pred.text}` };
    out.push({ ...base, pred, says, claim: words[p.kind] });
  });
  return out;
}

const DOMAIN_CAP = 200_000;

/** Every value a variable may take; a real is sampled at its ends, its start and its middle. */
const valuesOf = (v) => (v.type === 'enum' ? v.values : v.type === 'int' ? Array.from({ length: v.size }, (_, i) => v.min + i) : [...new Set([v.min, v.init, (v.min + v.max) / 2, v.max])]);

/**
 * A prop that is true for every state and every value in range cannot fail, whatever the
 * transitions are: it says nothing about the chart, and a verdict printed beside it would lend
 * the checker's name to free text. Tested over the declared domain, not the reachable part.
 * @returns {boolean} true when the prop's predicate has the same truth value everywhere
 */
export function isTautology(prop, model) {
  if (!prop.pred || !prop.pred.ast) return false; // a named state is false somewhere by construction
  const domains = model.vars.map(valuesOf);
  const size = domains.reduce((n, d) => n * d.length, model.states.length);
  if (size === 0 || size > DOMAIN_CAP) return false;
  const want = prop.kind !== 'never'; // invariant, reach, always-can-reach: trivially true; never: trivially absent
  const vals = domains.map((d) => d[0]);
  const at = domains.map(() => 0);
  for (;;) {
    for (let s = 0; s < model.states.length; s += 1) {
      let got;
      try { got = evaluate(prop.pred.ast, envOf(model, s, vals)) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; return false; }
      if (got !== want) return false;
    }
    let i = 0;
    for (; i < at.length; i += 1) {
      at[i] += 1;
      if (at[i] < domains[i].length) { vals[i] = domains[i][at[i]]; break; }
      at[i] = 0;
      vals[i] = domains[i][0];
    }
    if (i === at.length) return true;
  }
}

const first = (g, test) => { for (let c = 0; c < g.count; c += 1) if (test(c)) return c; return -1; };
const answer = (verdict, detail, trace = []) => ({ verdict, detail, trace });
const boundedText = (g) => `Checked the first ${g.count} configurations (everything within ${g.maxDepth} steps of the start) and found nothing against it; the chart is larger than that, so this is a search, not a proof`;

function judgeSafety(prop, model, g, bad, wording) {
  const c = first(g, bad);
  if (c >= 0) return answer('violated', `${wording} ${configText(model, g, c)}, ${g.depth[c]} step${g.depth[c] === 1 ? '' : 's'} from the start`, traceTo(model, g, c));
  if (g.boundHit) return answer('bounded', boundedText(g));
  const ante = prop.kind === 'invariant' ? antecedent(prop.pred.ast) : null;
  if (ante && first(g, (k) => truth(ante, model, g, k)) < 0) return answer('vacuous', 'Holds only because its condition never occurs in any reachable configuration');
  return answer('holds', `True in all ${g.count} reachable configurations`);
}

function judgeReach(prop, model, g) {
  const c = first(g, (k) => prop.pred.test(g, k));
  if (c >= 0) return answer('holds', `Reached as ${configText(model, g, c)} in ${g.depth[c]} step${g.depth[c] === 1 ? '' : 's'}`, traceTo(model, g, c));
  if (g.boundHit) return answer('bounded', `Not reached within the first ${g.count} configurations; the chart is larger than that`);
  return answer('violated', `None of the ${g.count} reachable configurations satisfies it`);
}

/** Reverse adjacency as arrays of predecessor configurations. */
function predecessors(g) {
  const pred = Array.from({ length: g.count }, () => []);
  for (let c = 0; c < g.count; c += 1) for (let i = 0; i < g.succ[c].length; i += 2) pred[g.succ[c][i]].push(c);
  return pred;
}

function judgeCanReach(prop, model, g) {
  if (g.boundHit) return answer('bounded', 'Needs the whole configuration graph, and the search stopped at the cap');
  const can = new Uint8Array(g.count);
  const queue = [];
  for (let c = 0; c < g.count; c += 1) if (prop.pred.test(g, c)) { can[c] = 1; queue.push(c); }
  const pred = predecessors(g);
  for (let q = 0; q < queue.length; q += 1) for (const p of pred[queue[q]]) if (!can[p]) { can[p] = 1; queue.push(p); }
  const c = first(g, (k) => !can[k]);
  if (c < 0) return answer('holds', `Every one of the ${g.count} reachable configurations has a path to it`);
  const trapped = new Set();
  for (let k = 0; k < g.count; k += 1) if (!can[k]) trapped.add(model.states[g.st[k]].label);
  return answer('violated', `After reaching ${configText(model, g, c)} there is no way back; trapped in: ${[...trapped].join(', ')}`, traceTo(model, g, c));
}

/** Configurations from which some path avoids `to` forever (greatest fixed point). */
function avoidForever(g, isTo) {
  const avoid = new Uint8Array(g.count);
  const live = new Int32Array(g.count);
  const pred = predecessors(g);
  const drop = [];
  for (let c = 0; c < g.count; c += 1) avoid[c] = isTo(c) ? 0 : 1;
  for (let c = 0; c < g.count; c += 1) {
    if (!avoid[c]) continue;
    for (let i = 0; i < g.succ[c].length; i += 2) if (avoid[g.succ[c][i]]) live[c] += 1;
    if (g.succ[c].length > 0 && live[c] === 0) drop.push(c);
  }
  for (let q = 0; q < drop.length; q += 1) {
    const c = drop[q];
    if (!avoid[c]) continue;
    avoid[c] = 0;
    for (const p of pred[c]) if (avoid[p]) { live[p] -= 1; if (live[p] === 0) drop.push(p); }
  }
  return avoid;
}

function lasso(model, g, start, avoid) {
  const trace = traceTo(model, g, start);
  const seenAt = new Map([[start, trace.length]]);
  let c = start;
  for (;;) {
    let next = -1;
    let edge = -1;
    for (let i = 0; i < g.succ[c].length; i += 2) if (avoid[g.succ[c][i]]) { next = g.succ[c][i]; edge = g.succ[c][i + 1]; break; }
    if (next < 0) return { trace, ending: `then stops in ${configText(model, g, c)} with nothing left to happen` };
    trace.push(model.edges[edge].id);
    if (seenAt.has(next)) return { trace, ending: `then steps ${seenAt.get(next) + 1} to ${trace.length} can repeat forever` };
    seenAt.set(next, trace.length);
    c = next;
  }
}

function judgeResponse(prop, model, g) {
  const isFrom = (c) => prop.from.test(g, c);
  const isTo = (c) => prop.to.test(g, c);
  if (g.boundHit) return answer('bounded', 'Needs the whole configuration graph, and the search stopped at the cap');
  if (first(g, isFrom) < 0) return answer('vacuous', `"${prop.from.text}" never occurs in any reachable configuration`);
  if (prop.within === null) {
    const avoid = avoidForever(g, isTo);
    const c = first(g, (k) => isFrom(k) && avoid[k]);
    if (c < 0) return answer('holds', `Every path from every configuration with ${prop.from.text} arrives at ${prop.to.text}`);
    const { trace, ending } = lasso(model, g, c, avoid);
    return answer('violated', `From ${configText(model, g, c)} the chart can avoid ${prop.to.text}: ${ending}`, trace);
  }
  return judgeWithin(prop, model, g, isFrom, isTo);
}

function judgeWithin(prop, model, g, isFrom, isTo) {
  const layers = [Uint8Array.from({ length: g.count }, (_, c) => (isTo(c) ? 0 : 1))];
  for (let k = 1; k <= prop.within; k += 1) {
    const prev = layers[k - 1];
    const cur = new Uint8Array(g.count);
    for (let c = 0; c < g.count; c += 1) {
      if (!layers[0][c]) continue;
      let some = g.succ[c].length === 0;
      for (let i = 0; i < g.succ[c].length && !some; i += 2) some = prev[g.succ[c][i]] === 1;
      cur[c] = some ? 1 : 0;
    }
    layers.push(cur);
  }
  const c = first(g, (k) => isFrom(k) && layers[prop.within][k]);
  if (c < 0) return answer('holds', `Every path from every configuration with ${prop.from.text} arrives at ${prop.to.text} within ${prop.within} step${prop.within === 1 ? '' : 's'}`);
  const trace = traceTo(model, g, c);
  let at = c;
  for (let k = prop.within; k >= 1; k -= 1) {
    let moved = false;
    for (let i = 0; i < g.succ[at].length && !moved; i += 2) {
      if (layers[k - 1][g.succ[at][i]]) { trace.push(model.edges[g.succ[at][i + 1]].id); at = g.succ[at][i]; moved = true; }
    }
    if (!moved) break;
  }
  return answer('violated', `From ${configText(model, g, c)} there are ${prop.within} step${prop.within === 1 ? '' : 's'} that never arrive at ${prop.to.text}`, trace);
}

/**
 * Judge one compiled prop.
 * @returns {{ verdict: 'holds'|'violated'|'bounded'|'vacuous', detail: string, trace: string[] }}
 */
export function judgeProp(prop, model, g) {
  switch (prop.kind) {
    case 'invariant': return judgeSafety(prop, model, g, (c) => !prop.pred.test(g, c), 'Broken in');
    case 'never': return judgeSafety(prop, model, g, (c) => prop.pred.test(g, c), 'Happens in');
    case 'reach': return judgeReach(prop, model, g);
    case 'always-can-reach': return judgeCanReach(prop, model, g);
    default: return judgeResponse(prop, model, g);
  }
}
