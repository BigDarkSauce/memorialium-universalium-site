/**
 * Rules about what the mechanism does (note 27 section 3: rules 5, 8 to 11, 14 to 16). Pure.
 * Several of them run the kernel: a claim about behaviour is checked by behaving.
 */

import { typeOf } from '../util/expr.js';
import { list, isObj, isNum, fault, tryParse } from './schema.js';
import { archetypeOf } from './archetypes.js';
import { allIds, byId, knownNames, namesIn } from './net.js';
import { createKernel, totals } from './engine.js';
import { predictOutcome, storyValues } from './replay.js';

const CHECK_DT = 0.1;
const CHECK_STEPS = 300;
const TOLERANCE = 1e-6;

function unbalanced(mech) {
  const tokens = byId(mech.tokens);
  const out = [];
  for (const q of list(mech.quantities).filter((x) => x.conserved)) {
    for (const p of list(mech.processes)) {
      const sum = (arcs) => list(arcs).reduce((s, arc) => s + arc.n * (tokens.get(arc.token)?.carries?.[q.id] ?? 0), 0);
      const [taken, given] = [sum(p.consumes), sum(p.produces)];
      if (Math.abs(taken - given) > TOLERANCE) out.push(fault('conservation', p.id, `process "${p.id}" takes ${taken} of "${q.id}" and gives ${given}`));
    }
  }
  return out;
}

export function conservation(mech) {
  const out = unbalanced(mech);
  const charged = list(mech.tokens).some((t) => isNum(t.carries?.charge) && t.carries.charge !== 0);
  if (charged && !list(mech.quantities).some((q) => q.id === 'charge' && q.conserved)) {
    out.push(fault('conservation', 'charge', 'a token is charged, so charge must be a conserved quantity'));
  }
  if (out.length) return out;
  const kernel = createKernel(mech);
  let state = kernel.init({ seed: 1 });
  const start = totals(mech, state);
  for (let i = 0; i < CHECK_STEPS; i += 1) state = kernel.step(state, CHECK_DT);
  const end = totals(mech, state);
  for (const q of Object.keys(start)) {
    if (Math.abs(end[q] - start[q]) > TOLERANCE * Math.max(1, Math.abs(start[q]))) out.push(fault('conservation', q, `"${q}" drifts from ${start[q]} to ${end[q]} over a run`));
  }
  return out;
}

export function introducedBeforeDrawn(mech) {
  const drawable = new Set([...list(mech.compartments), ...list(mech.barriers), ...list(mech.entities)].map((x) => x.id));
  const processes = byId(mech.processes);
  const present = new Set();
  const out = [];
  for (const step of list(mech.story)) {
    for (const id of list(step.introduces)) {
      if (!drawable.has(id)) out.push(fault('introduced-before-drawn', step.id, `step "${step.id}" adds "${id}"; only set-up parts are added, tokens and products come from processes`));
      else present.add(id);
    }
    for (const id of list(step.fires)) {
      const site = processes.get(id)?.at;
      if (site !== undefined && !present.has(site)) out.push(fault('introduced-before-drawn', step.id, `step "${step.id}" fires "${id}" at "${site}", which has not been introduced`));
    }
    for (const id of list(step.focus)) if (drawable.has(id) && !present.has(id)) out.push(fault('introduced-before-drawn', step.id, `step "${step.id}" looks at "${id}" before it is introduced`));
  }
  return out;
}

export function storyChained(mech) {
  const processes = byId(mech.processes);
  const out = [];
  const replay = storyValues(mech);
  for (const step of replay) for (const id of step.blocked) out.push(fault('story-chained', step.id, `in step "${step.id}" the process "${id}" cannot fire from what came before`));
  const made = new Set();
  let earlier = false;
  for (const step of list(mech.story)) {
    const fired = list(step.fires).map((id) => processes.get(id)).filter(Boolean);
    const needs = fired.flatMap((p) => [...list(p.consumes).map((a) => `${a.token}.${a.from}`), ...list(p.requires).map((a) => `${a.token}.${a.at}`)]);
    if (earlier && fired.length && !needs.some((n) => made.has(n))) out.push(fault('story-chained', step.id, `step "${step.id}" uses nothing that an earlier step produced`));
    for (const p of fired) for (const a of list(p.produces)) made.add(`${a.token}.${a.to}`);
    earlier = earlier || fired.length > 0;
  }
  return out;
}

function numberTyped(src, known) {
  const parsed = tryParse(src);
  if (!parsed.ast) return parsed.error;
  const unknown = namesIn(src).filter((n) => !known.has(n));
  if (unknown.length) return `reads "${unknown.join('", "')}", which the model does not define`;
  try {
    const type = typeOf(parsed.ast, Object.fromEntries(namesIn(src).map((n) => [n, 'number'])));
    return type === 'number' ? null : `gives a ${type}, not a number`;
  } catch (e) { return e.message; }
}

export function unitsAgree(mech) {
  const known = knownNames(mech);
  const out = [];
  for (const p of list(mech.processes)) {
    const why = numberTyped(p.rate?.expr, known);
    if (why) out.push(fault('units-agree', p.id, `the rate law of "${p.id}" ${why}`));
  }
  for (const [name, spec] of Object.entries(isObj(mech.params) ? mech.params : {})) {
    if (typeof spec.unit !== 'string' || spec.unit === '') out.push(fault('units-agree', name, `parameter "${name}" has no unit`));
  }
  for (const o of list(mech.observables)) if (typeof o.unit !== 'string' || o.unit === '') out.push(fault('units-agree', o.id, `readout "${o.id}" has no unit`));
  for (const q of list(mech.quantities)) if (typeof q.unit !== 'string' || q.unit === '') out.push(fault('units-agree', q.id, `quantity "${q.id}" has no unit`));
  return out;
}

const numeralsIn = (text) => (String(text ?? '').match(/\d+(?:[.,]\d+)?/gu) ?? []).map((s) => Number(s.replace(',', '.')));

export function claimComputed(mech, ctx) {
  const out = [];
  const replay = new Map(storyValues(mech).map((s) => [s.id, s.observables]));
  for (const step of list(mech.story)) {
    const declared = list(step.numbers);
    for (const n of numeralsIn(step.says)) {
      if (!declared.some((d) => d.value === n)) out.push(fault('claim-computed', step.id, `step "${step.id}" says ${n}, which is neither computed nor stated`));
    }
    for (const d of declared) {
      if (typeof d.stated === 'string' && d.stated !== '') {
        if (ctx.claims && !ctx.claims.has(d.stated)) out.push(fault('claim-computed', step.id, `step "${step.id}" states ${d.value} from "${d.stated}", which is not a claim`));
        continue;
      }
      const got = replay.get(step.id)?.[d.computed];
      if (!isNum(got) || Math.abs(got - d.value) > TOLERANCE) out.push(fault('claim-computed', step.id, `step "${step.id}" says ${d.value} for "${String(d.computed)}"; the model gives ${String(got)}`));
    }
  }
  return out;
}

export function oneModel(mech, ctx) {
  const known = knownNames(mech);
  const out = [];
  for (const o of list(mech.observables)) {
    const why = numberTyped(o.expr, known);
    if (why) out.push(fault('one-model', o.id, `readout "${o.id}" ${why}`));
  }
  const ids = allIds(mech);
  for (const ref of list(ctx.viewRefs)) if (!ids.has(ref)) out.push(fault('one-model', String(ref), `a view draws "${ref}", which is not in the model`));
  return out;
}

function observedAt(mech, param, value) {
  const kernel = createKernel(mech);
  let state = kernel.init({ seed: 1, params: { [param]: value } });
  for (let i = 0; i < CHECK_STEPS; i += 1) state = kernel.step(state, CHECK_DT);
  return kernel.observe(state);
}

export function interventionLive(mech) {
  const params = isObj(mech.params) ? mech.params : {};
  const out = [];
  for (const control of list(mech.interventions)) {
    const dead = (why) => out.push(fault('intervention-live', control.id, `control "${control.id}" ${why}`));
    if (!Object.hasOwn(params, control.sets)) { dead(`sets "${String(control.sets)}", which is not a parameter`); continue; }
    if (!list(mech.processes).some((p) => namesIn(p.rate?.expr).includes(control.sets))) { dead('sets a parameter no rate law reads'); continue; }
    const [lo, hi] = control.range;
    const [a, b] = [observedAt(mech, control.sets, lo), observedAt(mech, control.sets, hi)];
    if (!Object.keys(a).some((k) => Math.abs(a[k] - b[k]) > TOLERANCE)) dead('changes no readout across its range');
  }
  return out;
}

export function misconceptionProbe(mech, ctx) {
  const listed = archetypeOf(mech.archetype, ctx.archetypes)?.misconceptions ?? [];
  const out = [];
  let probes = 0;
  for (const pr of list(mech.predictions)) {
    const outcome = predictOutcome(mech, pr, { seed: 1 });
    const wrongChoice = list(pr.choices).some((c) => c.id === pr.misconception);
    if (outcome.correct === null) out.push(fault('misconception-probe', String(pr.id), `prediction "${pr.id}": ${outcome.holds.length} choices come out true, not one`));
    else if (!wrongChoice || outcome.correct === pr.misconception) out.push(fault('misconception-probe', String(pr.id), `prediction "${pr.id}": the misconception must be a choice, and a wrong one`));
    else if (listed.includes(pr.misconceptionId)) probes += 1;
  }
  if (probes === 0) out.push(fault('misconception-probe', String(mech.id), 'no prediction tests one of the pattern\'s listed misconceptions with a computed key'));
  return out;
}
