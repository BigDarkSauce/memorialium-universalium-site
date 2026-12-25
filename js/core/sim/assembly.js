// Kernel `assembly`: parts that go together in an order their needs allow.
//
// rule.net   = { parts: [{ id: actorId, needs?: [partId], orient?: { options: [string], correct: string } }] }
// rule.params: "every" seconds between automatic placements; "<part>.orient" index into
//   orient.options that the part is turned to (default: the correct one).
// out: "placed", "total", "progress" 0..1, "<part>.placed" 0|1, "<part>.fit" 0|1 (placed and
//   turned correctly), "<part>.order" (position in the build, -1 before it is placed).
// events: placed (who), blocked (who: a part whose needs are not yet placed), complete.
// learner verbs: { verb: "place", who } and { verb: "remove", who }.
// Left to run, the kernel places the next part of a topological order (ties in authoring order).

import { begin, checkParams, ev, fault, isObj, list, pv, slotsOf, verdict } from './kernel.js';

const partsOf = (wiring) => list(wiring?.net?.parts).filter(isObj).map((q) => ({ id: q.id, needs: list(q.needs), orient: isObj(q.orient) ? q.orient : null }));

/** Kahn's algorithm with authoring order as the tie-break. @returns {{ order: string[], stuck: string[] }} */
export function buildOrder(parts) {
  const done = new Set();
  const order = [];
  for (;;) {
    const q = parts.find((x) => !done.has(x.id) && x.needs.every((n) => done.has(n)));
    if (!q) break;
    done.add(q.id);
    order.push(q.id);
  }
  return { order, stuck: parts.filter((q) => !done.has(q.id)).map((q) => q.id) };
}

const fits = (s, q) => {
  if (!q.orient) return true;
  const want = list(q.orient.options).indexOf(q.orient.correct);
  return Math.round(pv(s.p, `${q.id}.orient`, want)) === want;
};

function place(s, id, t) {
  const q = s.parts.find((x) => x.id === id);
  if (!q || s.order.includes(id)) return s;
  if (!q.needs.every((n) => s.order.includes(n))) return { ...s, fired: [...s.fired, ev('blocked', t, id)] };
  const order = [...s.order, id];
  const fired = [...s.fired, ev('placed', t, id)];
  if (order.length === s.parts.length) fired.push(ev('complete', t));
  return { ...s, order, fired };
}

export const assembly = {
  name: 'assembly',
  slots: { parts: 'many', base: 'one?' },
  accepts: { parts: ['subject', 'agent', 'store', 'path', 'setting'], base: ['subject', 'store', 'setting', 'path'] },
  params: { every: { min: 0.05, max: 60, unit: 's', default: 1 } },
  per: { orient: { min: 0, max: 16, unit: '', default: 0 } },
  events: ['placed', 'blocked', 'complete'],
  verbs: ['place', 'remove'],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const parts = partsOf(wiring);
    if (parts.length === 0) return [fault('rule.net', 'net-shape', 'Kernel "assembly" needs rule.net = { parts: [{ id, needs }] }')];
    const wiredIds = new Set(slotsOf(assembly, wiring).parts);
    const ids = new Set(parts.map((q) => q.id));
    parts.forEach((q, i) => {
      const path = `rule.net.parts[${i}]`;
      if (typeof q.id !== 'string' || !wiredIds.has(q.id)) faults.push(fault(`${path}.id`, 'net-shape', `Part ${JSON.stringify(q.id)} is not an actor wired into the parts slot`));
      for (const n of q.needs) if (!ids.has(n)) faults.push(fault(`${path}.needs`, 'net-shape', `Part "${q.id}" needs "${n}", which is not a part`));
      if (q.orient && !list(q.orient.options).includes(q.orient.correct)) faults.push(fault(`${path}.orient`, 'net-shape', `Part "${q.id}": the correct orientation is not one of its options`));
    });
    const { stuck } = buildOrder(parts);
    if (stuck.length > 0 && faults.length === 0) faults.push(fault('rule.net.parts', 'net-cycle', `No build order exists: ${stuck.join(', ')} need each other in a circle`));
    return [...faults, ...checkParams(assembly, params, wiring)];
  },

  init(params, wiring) {
    return { t: 0, fired: [], p: params ?? {}, parts: partsOf(wiring), order: [], acc: 0 };
  },

  step(state, dt, inputs) {
    let s = begin(state, inputs);
    const act = inputs?.act;
    const end = s.t + Math.max(dt, 0);
    if (act?.verb === 'place' && typeof act.who === 'string') s = place(s, act.who, s.t);
    if (act?.verb === 'remove' && s.order.includes(act.who) && !s.parts.some((q) => s.order.includes(q.id) && q.needs.includes(act.who))) s = { ...s, order: s.order.filter((x) => x !== act.who) };
    const every = pv(s.p, 'every', assembly.params.every);
    let acc = s.acc + Math.max(dt, 0);
    while (acc >= every - 1e-9 && s.order.length < s.parts.length) {
      acc -= every;
      const q = s.parts.find((x) => !s.order.includes(x.id) && x.needs.every((n) => s.order.includes(n)));
      if (!q) break;
      s = place(s, q.id, end);
    }
    return { ...s, t: end, acc: s.order.length < s.parts.length ? acc : 0 };
  },

  out(state) {
    const o = { placed: state.order.length, total: state.parts.length, progress: state.parts.length > 0 ? state.order.length / state.parts.length : 0 };
    for (const q of state.parts) {
      const at = state.order.indexOf(q.id);
      o[`${q.id}.placed`] = at >= 0 ? 1 : 0;
      o[`${q.id}.fit`] = at >= 0 && fits(state, q) ? 1 : 0;
      o[`${q.id}.order`] = at;
    }
    return o;
  },

  invariants(_state0, state) {
    const bad = state.order.find((id, i) => !state.parts.find((q) => q.id === id).needs.every((n) => state.order.indexOf(n) >= 0 && state.order.indexOf(n) < i));
    return [verdict('order-topological', bad === undefined, bad === undefined ? `${state.order.length} placed, each after everything it needs` : `"${bad}" was placed before something it needs`)];
  },
};
