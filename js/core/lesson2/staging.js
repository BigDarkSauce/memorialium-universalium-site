/**
 * Cross-checks between the reasoning graph and what stands on the stage. Pure.
 * A body enters once, joined to something already there; nothing is set, fired or looked at before it
 * exists; a claim about shape needs a structural body; a lift stands only on a spatial claim.
 */

import { checkBody } from '../fidelity.js';
import { actFaults as ownWorkFaults } from './act.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const MAX_LIFTS = 3;

/** Bodies on the stage just before a node, by the nodes it depends on. */
export function presentBefore(ix, nodeId) {
  const out = new Set();
  for (const id of ix.ancestors(nodeId)) for (const body of list(ix.node(id).introduces)) out.add(body);
  return out;
}

function bodyFaults(lesson) {
  const mech = lesson.mech;
  const mechIds = new Set([...list(mech.compartments), ...list(mech.barriers), ...list(mech.entities), ...list(mech.tokens)].map((x) => x.id));
  const ids = new Set(list(lesson.bodies).map((b) => b.id));
  const out = [];
  for (const body of list(lesson.bodies)) {
    if (!mechIds.has(body.mech)) out.push(fault('lesson-body-ref', body.id, `body "${body.id}" stands for "${String(body.mech)}", which is not in the mechanism`));
    for (const other of [body.in, ...list(body.along)].filter((x) => x !== undefined)) {
      if (!ids.has(other)) out.push(fault('lesson-body-ref', body.id, `body "${body.id}" is joined to "${other}", which is not a body`));
    }
  }
  return out;
}

function entryFaults(node, bodies, before) {
  const out = [];
  const here = new Set(before);
  const added = [];
  for (const id of list(node.introduces)) {
    if (!bodies.has(id)) { out.push(fault('lesson-body-ref', node.id, `node "${node.id}" introduces "${id}", which is not a body`)); continue; }
    if (here.has(id)) out.push(fault('lesson-body-ref', node.id, `node "${node.id}" introduces "${id}", which is already on the stage`));
    here.add(id); added.push(id);
  }
  for (const id of added) {
    const body = bodies.get(id);
    const joinedTo = body.kind === 'token' ? list(body.along) : [body.in].filter((x) => x !== undefined);
    if (joinedTo.some((other) => !here.has(other))) out.push(fault('lesson-orphan-body', node.id, `"${id}" enters at "${node.id}" joined to something that is not on the stage`));
  }
  return { out, here };
}

function useFaults(node, lesson, bodies, here) {
  const out = [];
  const touched = [...Object.keys(isObj(node.sets) ? node.sets : {}), ...Object.keys(isObj(node.tokens) ? node.tokens : {}), ...list(node.focus), ...Object.keys(isObj(node.callouts) ? node.callouts : {})];
  for (const id of touched) if (!here.has(id)) out.push(fault('lesson-body-ref', node.id, `node "${node.id}" uses "${id}", which is not on the stage then`));
  const observables = new Set(list(lesson.mech.observables).map((o) => o.id));
  for (const id of list(node.readouts)) if (!observables.has(id)) out.push(fault('lesson-body-ref', node.id, `node "${node.id}" shows the readout "${id}", which the model does not have`));
  const processes = new Map(list(lesson.mech.processes).map((p) => [p.id, p]));
  for (const pid of list(node.fires)) {
    const p = processes.get(pid);
    if (!p) { out.push(fault('lesson-fires', node.id, `node "${node.id}" fires "${pid}", which is not a process`)); continue; }
    const site = [...bodies.values()].filter((b) => b.mech === p.at);
    if (site.some((b) => !here.has(b.id))) out.push(fault('lesson-fires', node.id, `node "${node.id}" fires "${pid}" before its site "${p.at}" is on the stage`));
  }
  return out;
}

function fidelityFaults(node, claim, bodies) {
  const out = [];
  const shown = (list(node.focus).length ? list(node.focus) : list(node.introduces)).map((id) => bodies.get(id)).filter((b) => b && b.kind !== 'token');
  for (const body of shown) {
    try {
      for (const f of checkBody(body, { id: claim.id, aspects: list(claim.aspects) })) out.push(fault(f.code, node.id, `node "${node.id}": body "${body.id}" cannot carry claim "${claim.id}"${f.need ? ` (needs ${f.need}, has ${f.have})` : ''}`));
    } catch (e) {
      if (!(e instanceof RangeError)) throw e;
      out.push(fault('lesson-claim-aspect', claim.id, e.message));
    }
  }
  return out;
}

function actFaults(node, lesson) {
  if (!isObj(node.act)) return [];
  // The learner's own work is checked in act.js, which also refuses any act that carries its own answer.
  const own_ = ownWorkFaults(lesson, node);
  if (own_.length || (node.act.type !== 'predict' && node.act.type !== undefined)) return own_;
  if (node.act.prediction === undefined) return [];
  const prediction = list(lesson.mech.predictions).find((p) => p.id === node.act.prediction);
  if (!prediction) return [fault('lesson-act', node.id, `node "${node.id}" asks "${String(node.act.prediction)}", which the model does not compute`)];
  const own = list(node.act.choices).slice().sort().join('|');
  const theirs = list(prediction.choices).map((c) => c.id).sort().join('|');
  return own === theirs ? [] : [fault('lesson-act', node.id, `node "${node.id}" offers choices the model's prediction does not have`)];
}

function liftFaults(lesson, claims) {
  const out = [];
  const lifted = list(lesson.reason.nodes).filter((n) => isObj(n.lift));
  const allowed = list(lesson.pattern?.lifts);
  for (const node of lifted) {
    const spatial = claims.get(node.claim)?.spatial;
    if (typeof spatial !== 'string' || spatial === '') out.push(fault('lesson-lift', node.id, `node "${node.id}" lifts on a claim that is not spatial`));
    if (!allowed.includes(node.lift.kind)) out.push(fault('lesson-lift', node.id, `node "${node.id}" uses the lift "${node.lift.kind}", which the pattern does not declare`));
  }
  if (lifted.length > MAX_LIFTS) out.push(fault('lesson-lift', lifted[MAX_LIFTS].id, `the lesson has ${lifted.length} lifts; at most ${MAX_LIFTS}`));
  return out;
}

/** @returns faults with codes lesson-body-ref, lesson-orphan-body, lesson-fires, lesson-act, lesson-lift, fidelity-* */
export function checkStage(lesson, ix) {
  const bodies = new Map(list(lesson.bodies).map((b) => [b.id, b]));
  const claims = new Map(list(lesson.know.nodes).filter((n) => n.type === 'claim').map((n) => [n.id, n]));
  const out = bodyFaults(lesson);
  for (const node of list(lesson.reason.nodes)) {
    const entry = entryFaults(node, bodies, presentBefore(ix, node.id));
    out.push(...entry.out, ...useFaults(node, lesson, bodies, entry.here), ...actFaults(node, lesson));
    const claim = claims.get(node.claim);
    if (claim) out.push(...fidelityFaults(node, claim, bodies));
  }
  return [...out, ...liftFaults(lesson, claims)];
}
