/**
 * Rules about what the mechanism is made of (note 27 section 3: rules 1 to 4, 6, 7, 12, 13, 17, 18). Pure.
 * Each rule takes (mech, ctx) and returns faults carrying the rule's own code.
 */

import { list, isObj, fault } from './schema.js';
import { archetypeOf } from './archetypes.js';
import { byId, crossings, namesIn } from './net.js';

const ROLE_GROUPS = ['compartments', 'barriers', 'entities', 'tokens'];

export function mechArchetype(mech, ctx) {
  const code = 'mech-archetype';
  const pattern = archetypeOf(mech.archetype, ctx.archetypes);
  if (!pattern) return [fault(code, String(mech.archetype), `"${String(mech.archetype)}" is not a known pattern`)];
  const out = [];
  const filled = new Map();
  for (const group of ROLE_GROUPS) {
    for (const part of list(mech[group])) {
      if (part.role === undefined) continue;
      const spec = Object.hasOwn(pattern.roles, part.role) ? pattern.roles[part.role] : undefined;
      if (!spec || spec.of !== group) { out.push(fault(code, part.id, `"${part.id}" takes the role "${part.role}", which this pattern does not offer to ${group}`)); continue; }
      filled.set(part.role, [...(filled.get(part.role) ?? []), part.id]);
    }
  }
  for (const [name, spec] of Object.entries(pattern.roles)) {
    const by = filled.get(name) ?? [];
    if (spec.required && by.length === 0) out.push(fault(code, name, `the role "${name}" is not filled`));
    if (!spec.many && by.length > 1) out.push(fault(code, name, `the role "${name}" is filled twice: ${by.join(', ')}`));
  }
  return out;
}

export function entityIdle(mech) {
  const touched = new Set();
  for (const p of list(mech.processes)) {
    for (const id of [p.at, p.across]) if (id !== undefined) touched.add(id);
    for (const arc of list(p.consumes)) touched.add(arc.from);
    for (const arc of list(p.produces)) touched.add(arc.to);
    for (const arc of list(p.requires)) touched.add(arc.at);
  }
  const barriers = byId(mech.barriers);
  for (const id of [...touched]) for (const side of list(barriers.get(id)?.between)) touched.add(side);
  for (const e of list(mech.entities)) if (touched.has(e.id)) touched.add(e.at);
  const out = [];
  const idle = (part, what) => out.push(fault('entity-idle', part.id, `${what} "${part.id}" takes part in no process`));
  for (const e of list(mech.entities)) if (!touched.has(e.id)) idle(e, 'entity');
  for (const b of list(mech.barriers)) if (!touched.has(b.id)) idle(b, 'barrier');
  for (const c of list(mech.compartments)) if (!touched.has(c.id) && !c.boundary) idle(c, 'compartment');
  return out;
}

export function processSiteless(mech) {
  return list(mech.processes).filter((p) => typeof p.at !== 'string' || p.at === '')
    .map((p) => fault('process-siteless', p.id, `process "${p.id}" happens nowhere that is drawn`));
}

const joins = (pair, a, b) => (pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a);

export function tokenUncarried(mech) {
  const connections = byId(mech.connections);
  const barriers = byId(mech.barriers);
  const out = [];
  for (const p of list(mech.processes)) {
    for (const move of crossings(p)) {
      const path = connections.get(p.via);
      const byPath = path && joins([path.from, path.to], move.from, move.to) && list(path.carries).includes(move.token);
      const wall = barriers.get(p.across);
      const byWall = wall && joins(list(wall.between), move.from, move.to);
      if (!byPath && !byWall) out.push(fault('token-uncarried', p.id, `"${move.token}" goes from "${move.from}" to "${move.to}" in "${p.id}" with no path to carry it`));
    }
  }
  return out;
}

export function barrierSides(mech) {
  const barriers = byId(mech.barriers);
  const out = [];
  const bad = (p, why) => out.push(fault('barrier-sides', p.id, `transport "${p.id}" ${why}`));
  for (const p of list(mech.processes)) {
    if (p.type !== 'transport') continue;
    const wall = barriers.get(p.across);
    if (!wall) { bad(p, 'names no barrier to cross'); continue; }
    const moves = crossings(p);
    if (moves.length === 0) bad(p, 'moves nothing from one side to the other');
    for (const move of moves) if (!joins(list(wall.between), move.from, move.to)) bad(p, `moves "${move.token}" between places that are not the two sides of "${wall.id}"`);
  }
  return out;
}

export function orderRespected(mech) {
  const entities = byId(mech.entities);
  const out = [];
  const seen = new Map();
  for (const e of list(mech.entities)) {
    if (e.order === undefined) continue;
    if (seen.has(e.order)) out.push(fault('order-respected', e.id, `"${e.id}" and "${seen.get(e.order)}" share the place ${e.order} in the chain`));
    seen.set(e.order, e.id);
  }
  for (const c of list(mech.connections)) {
    const [a, b] = [entities.get(c.from), entities.get(c.to)];
    if (a?.order === undefined || b?.order === undefined) continue;
    const between = [...seen.keys()].filter((o) => o > Math.min(a.order, b.order) && o < Math.max(a.order, b.order));
    // A path may run past a part only if that part works the path (a carrier chain between two machines).
    const skipsWorker = between.some((o) => !list(mech.processes).some((p) => p.via === c.id && p.at === seen.get(o)));
    if (skipsWorker) out.push(fault('order-respected', c.id, `connection "${c.id}" joins "${a.id}" to "${b.id}" past a part that stands between them`));
  }
  return out;
}

const SPREADING = new Set(['diffusion', 'field']);

export function processKindHonest(mech) {
  const connections = byId(mech.connections);
  const entities = byId(mech.entities);
  const out = [];
  const lie = (p, why) => out.push(fault('process-kind-honest', p.id, `process "${p.id}" ${why}`));
  for (const p of list(mech.processes)) {
    const spreads = SPREADING.has(connections.get(p.via)?.medium);
    if (spreads && p.kind !== 'emergent') lie(p, 'runs along a diffusion path and must be emergent');
    if (entities.get(p.at)?.type === 'machine' && p.kind !== 'sequential') lie(p, 'is done by a machine and must be sequential');
    if (p.kind === 'emergent') {
      const tokens = new Set([...list(p.consumes), ...list(p.produces)].map((arc) => arc.token));
      const shown = list(mech.observables).some((o) => namesIn(o.expr).some((name) => tokens.has(name.split('.')[0])));
      if (!shown) lie(p, 'is emergent and no readout shows its aggregate');
    }
  }
  return out;
}

const fold = (text) => String(text ?? '').toLowerCase().replace(/\s+/gu, ' ').trim();

export function granularity(mech, ctx) {
  const out = [];
  const boxes = list(mech.entities).filter((e) => e.type === 'box');
  for (const box of boxes) if (fold(box.hides) === '') out.push(fault('granularity', box.id, `box "${box.id}" does not say what it hides`));
  const names = new Set([...list(mech.entities), ...list(mech.barriers), ...list(mech.compartments)].map((e) => fold(e.name)));
  for (const named of list(ctx.named)) {
    const hidden = boxes.some((b) => fold(b.hides).includes(fold(named)));
    if (!names.has(fold(named)) && !hidden) out.push(fault('granularity', String(named), `the source names "${named}" as acting; it is neither a part nor inside a box`));
  }
  return out;
}

const SIMULATED_RUNGS = new Set(['L2', 'L3', 'L4']);

export function fallbackHonest(mech) {
  if (mech.fallback === undefined) return [];
  const fb = mech.fallback;
  const out = [];
  const bad = (why) => out.push(fault('fallback-honest', String(fb?.rung), why));
  if (!isObj(fb) || !['L1', 'L2', 'L3', 'L4'].includes(fb.rung)) return [fault('fallback-honest', '', 'a fallback names its rung, L1 to L4')];
  if (fold(fb.why) === '') bad('a fallback says why no pattern fit');
  if (list(mech.interventions).length) bad('a fallback carries no learner control');
  if (SIMULATED_RUNGS.has(fb.rung) && list(mech.processes).some((p) => p.rate?.expr)) bad(`rung ${fb.rung} carries no simulation`);
  if (SIMULATED_RUNGS.has(fb.rung) && list(mech.predictions).length) bad(`rung ${fb.rung} carries no computed prediction`);
  if (fb.lift) bad('a fallback carries no 3D lift');
  return out;
}

const PLACING_KEYS = new Set([
  'x', 'y', 'z', 'position', 'pos', 'coords', 'coordinates', 'rotation', 'camera', 'shot', 'color', 'colour',
  'where', 'place', 'left', 'right', 'top', 'bottom', 'angle', 'offset',
]);

export function layoutFromRoles(mech) {
  const out = [];
  const walk = (node, path, owner) => {
    if (Array.isArray(node)) { node.forEach((v, i) => walk(v, `${path}[${i}]`, isObj(v) && v.id ? v.id : owner)); return; }
    if (!isObj(node)) return;
    for (const [k, v] of Object.entries(node)) {
      if (PLACING_KEYS.has(k)) out.push(fault('layout-from-roles', String(owner), `"${path}.${k}" places a thing; positions come only from roles`));
      else if (k !== 'params') walk(v, `${path}.${k}`, isObj(v) && v.id ? v.id : owner);
    }
  };
  walk(mech, 'mech', mech.id);
  return out;
}
