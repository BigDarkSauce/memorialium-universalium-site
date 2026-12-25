/**
 * Interventions that change the mechanism itself: block a process, open a leak across a barrier. Pure.
 * Each returns a new mechanism; the one passed in is left as it was.
 */

import { isId, isNum, list } from './schema.js';

const has = (items, id) => list(items).some((x) => x.id === id);

function block(mech, fault) {
  if (!has(mech.processes, fault.process)) throw new RangeError(`fault: no process "${String(fault.process)}" to block`);
  return { ...mech, processes: mech.processes.map((p) => (p.id === fault.process ? { ...p, blocked: true } : p)) };
}

/**
 * A passive path for one token across a barrier: it flows down its own difference, as spreading does,
 * so the process is emergent and is drawn along a diffusion path.
 */
function leak(mech, fault) {
  const { id, barrier, token, from, to, k } = fault;
  if (!isId(id) || has(mech.processes, id)) throw new RangeError(`fault: "${String(id)}" is not a free plain name`);
  const wall = list(mech.barriers).find((b) => b.id === barrier);
  if (!wall) throw new RangeError(`fault: no barrier "${String(barrier)}"`);
  if (!has(mech.tokens, token)) throw new RangeError(`fault: no token "${String(token)}"`);
  const sides = list(wall.between);
  if (from === to || !sides.includes(from) || !sides.includes(to)) throw new RangeError('fault: a leak runs from one side of its barrier to the other');
  if (!isNum(k) || k < 0) throw new RangeError('fault: a leak needs a rate constant from 0 up');
  const param = `${id}_k`;
  const path = `${id}_path`;
  // Where the two sides differ in volume, the leak follows crowding, not count: `fromScale` names the
  // parameter that turns the count on the `from` side into the units of the `to` side.
  const scale = fault.fromScale;
  if (scale !== undefined && !(isId(scale) && Object.hasOwn(mech.params ?? {}, scale))) throw new RangeError(`fault: "${String(scale)}" is not a parameter of this mechanism`);
  const head = scale === undefined ? `${token}.${from}` : `${token}.${from} * ${scale}`;
  return {
    ...mech,
    params: { ...mech.params, [param]: { value: k, unit: '1/s', provenance: 'HYPOTHETICAL', note: 'a fault opened by the learner' } },
    connections: [...list(mech.connections), { id: path, from, to, medium: 'diffusion', carries: [token] }],
    processes: [...mech.processes, {
      id, name: fault.name ?? 'leak', type: 'transport', kind: 'emergent', at: barrier, across: barrier, via: path,
      consumes: [{ token, n: 1, from }], produces: [{ token, n: 1, to }],
      rate: { expr: `${param} * max(0, ${head} - ${token}.${to})` },
      claim: fault.claim ?? 'fault',
    }],
  };
}

/**
 * @param {object} mech
 * @param {{ kind: 'block', process: string } |
 *         { kind: 'leak', id: string, barrier: string, token: string, from: string, to: string, k: number, name?: string, claim?: string }} fault
 * @returns {object} a new mechanism
 */
export function withFault(mech, fault) {
  if (fault?.kind === 'block') return block(mech, fault);
  if (fault?.kind === 'leak') return leak(mech, fault);
  throw new RangeError(`fault: unknown kind "${String(fault?.kind)}"`);
}
