// Kernel `flow`: stepped flow in a network down a gradient (water, heat, traffic, money, data).
//
// rule.net   = { links: [{ id: actorId, from: actorId, to: actorId }] }
//   from and to name a node, the source or the sink. A node stores volume; the source and the sink
//   are endless and sit at a fixed head.
// rule.params: node "<id>.level" (starting volume), "<id>.cap" (capacity), "<id>.area" (volume per
//   unit of head), "<id>.elev" (head of its floor); source or sink "<id>.head"; link "<id>.g"
//   (flow per unit of head difference), "<id>.max" (largest flow), "<id>.oneway" 0|1,
//   "<id>.open" 0..1 (a valve).
// out: "<node>.level", "<node>.fill" 0..1, "<node>.head", "<link>.q" (signed, from -> to),
//   "in", "out" (volume that has crossed from the source and to the sink), "stored".
// A link carries q = open * g * (head(from) - head(to)), limited so that no node goes below empty
// or above full; what cannot move stays where it is, so volume is conserved exactly.

import { begin, checkParams, clamp, ev, fault, isObj, list, pa, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const MAX_SUB = 4000;

function modelOf(wiring) {
  const slots = slotsOf(flow, wiring);
  const ends = new Set([...slots.source, ...slots.sink]);
  const links = list(wiring?.net?.links).filter(isObj).map((l) => ({ id: l.id, from: l.from, to: l.to }));
  return { nodes: slots.nodes, ends, links };
}

const headOf = (m, p, levels, id) => (m.ends.has(id) ? pa(flow, p, id, 'head') : pa(flow, p, id, 'elev') + (levels[id] ?? 0) / pa(flow, p, id, 'area'));

/** One substep. Returns new levels, actual link flows and what crossed the boundary. */
function sub(m, p, levels, h) {
  const next = { ...levels };
  const q = {};
  let inn = 0;
  let out = 0;
  for (const l of m.links) {
    let want = pa(flow, p, l.id, 'open') * pa(flow, p, l.id, 'g') * (headOf(m, p, levels, l.from) - headOf(m, p, levels, l.to));
    const cap = pa(flow, p, l.id, 'max');
    want = clamp(want, pa(flow, p, l.id, 'oneway') >= 0.5 ? 0 : -cap, cap);
    const [donor, taker] = want >= 0 ? [l.from, l.to] : [l.to, l.from];
    let amount = Math.abs(want) * h;
    if (!m.ends.has(donor)) amount = Math.min(amount, Math.max(0, next[donor]));
    if (!m.ends.has(taker)) amount = Math.min(amount, Math.max(0, pa(flow, p, taker, 'cap') - next[taker]));
    if (m.ends.has(donor)) inn += amount; else next[donor] -= amount;
    if (m.ends.has(taker)) out += amount; else next[taker] += amount;
    q[l.id] = h > 0 ? (Math.sign(want) * amount) / h : 0;
  }
  return { levels: next, q, inn, out };
}

function flagsOf(m, p, levels, q) {
  const full = {};
  const empty = {};
  const net = Object.fromEntries(m.nodes.map((id) => [id, 0]));
  for (const l of m.links) {
    if (l.from in net) net[l.from] -= q[l.id] ?? 0;
    if (l.to in net) net[l.to] += q[l.id] ?? 0;
  }
  let moving = 0;
  let scale = 1e-9;
  for (const id of m.nodes) {
    const cap = pa(flow, p, id, 'cap');
    full[id] = levels[id] >= cap * (1 - 1e-6);
    empty[id] = levels[id] <= cap * 1e-6;
    moving = Math.max(moving, Math.abs(net[id]));
    scale = Math.max(scale, cap);
  }
  return { full, empty, steady: moving <= 1e-4 * scale };
}

export const flow = {
  name: 'flow',
  slots: { nodes: 'many', links: 'many', source: 'one?', sink: 'one?' },
  accepts: { nodes: ['store'], links: ['path', 'setting', 'agent'], source: ['store', 'agent'], sink: ['store'] },
  params: {},
  per: {
    level: { min: 0, max: 1e9, unit: '', default: 0 },
    cap: { min: 1e-9, max: 1e9, unit: '', default: 1 },
    area: { min: 1e-6, max: 1e9, unit: '', default: 1 },
    elev: { min: -1e6, max: 1e6, unit: '', default: 0 },
    head: { min: -1e6, max: 1e6, unit: '', default: 0 },
    g: { min: 0, max: 1e6, unit: '', default: 1 },
    max: { min: 0, max: 1e9, unit: '', default: 1e9 },
    oneway: { min: 0, max: 1, unit: '', default: 0 },
    open: { min: 0, max: 1, unit: '', default: 1 },
  },
  events: ['full', 'empty', 'steady'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const m = modelOf(wiring);
    const links = list(wiring?.net?.links);
    if (links.length === 0) return [fault('rule.net', 'net-shape', 'Kernel "flow" needs rule.net = { links: [{ id, from, to }] }')];
    const linkIds = new Set(slotsOf(flow, wiring).links);
    const places = new Set([...m.nodes, ...m.ends]);
    links.forEach((l, i) => {
      const path = `rule.net.links[${i}]`;
      if (!isObj(l) || typeof l.id !== 'string') { faults.push(fault(path, 'net-shape', 'A link needs id, from and to')); return; }
      if (!linkIds.has(l.id)) faults.push(fault(`${path}.id`, 'net-shape', `Link "${l.id}" is not an actor wired into the links slot`));
      for (const end of ['from', 'to']) if (!places.has(l[end])) faults.push(fault(`${path}.${end}`, 'net-shape', `Link "${l.id}" ${end === 'from' ? 'leaves' : 'enters'} ${JSON.stringify(l[end])}, which is not a node, the source or the sink`));
      if (l.from === l.to) faults.push(fault(path, 'net-shape', `Link "${l.id}" joins "${l.from}" to itself`));
    });
    for (const id of m.nodes) {
      const level = params?.[`${id}.level`] ?? 0;
      if (level > pa(flow, params, id, 'cap')) faults.push(fault(`rule.params.${id}.level`, 'param-range', `Node "${id}" starts with ${level}, above its capacity ${pa(flow, params, id, 'cap')}`));
    }
    return [...faults, ...checkParams(flow, params, wiring)];
  },

  init(params, wiring) {
    const m = modelOf(wiring);
    const p = params ?? {};
    const levels = Object.fromEntries(m.nodes.map((id) => [id, Math.min(pa(flow, p, id, 'level'), pa(flow, p, id, 'cap'))]));
    const probe = sub(m, p, levels, 1e-6);
    return { t: 0, fired: [], p, m, levels, q: probe.q, inn: 0, out: 0, flags: flagsOf(m, p, levels, probe.q) };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const { m, p } = s;
    let { levels, q, inn, out } = s;
    if (dt <= 0) {
      q = sub(m, p, levels, 1e-6).q;
    } else {
      let stiff = 0;
      for (const l of m.links) for (const id of [l.from, l.to]) if (!m.ends.has(id)) stiff = Math.max(stiff, pa(flow, p, l.id, 'g') / pa(flow, p, id, 'area'));
      const n = Math.min(MAX_SUB, Math.max(substeps(dt, H), Math.ceil(dt * stiff * m.links.length * 4)));
      const h = dt / n;
      for (let i = 0; i < n; i += 1) {
        const r = sub(m, p, levels, h);
        levels = r.levels; q = r.q; inn += r.inn; out += r.out;
      }
    }
    const t = s.t + Math.max(dt, 0);
    const flags = flagsOf(m, p, levels, q);
    const fired = [];
    for (const id of m.nodes) {
      if (flags.full[id] && !s.flags.full[id]) fired.push(ev('full', t, id));
      if (flags.empty[id] && !s.flags.empty[id]) fired.push(ev('empty', t, id));
    }
    if (flags.steady && !s.flags.steady) fired.push(ev('steady', t));
    return { ...s, t, levels, q, inn, out, flags, fired };
  },

  out(state) {
    const { m, p, levels, q } = state;
    const o = {};
    let stored = 0;
    for (const id of m.nodes) {
      o[`${id}.level`] = levels[id];
      o[`${id}.fill`] = levels[id] / pa(flow, p, id, 'cap');
      o[`${id}.head`] = headOf(m, p, levels, id);
      stored += levels[id];
    }
    for (const l of m.links) o[`${l.id}.q`] = q[l.id] ?? 0;
    return { ...o, in: state.inn, out: state.out, stored };
  },

  invariants(state0, state) {
    const sum = (s) => s.m.nodes.reduce((a, id) => a + s.levels[id], 0);
    const change = sum(state) - sum(state0);
    const crossed = state.inn - state.out;
    const scale = Math.max(1e-9, Math.abs(sum(state0)), Math.abs(state.inn), Math.abs(state.out));
    const bounded = state.m.nodes.every((id) => state.levels[id] >= -1e-9 && state.levels[id] <= pa(flow, state.p, id, 'cap') * (1 + 1e-9) + 1e-9);
    return [
      verdict('volume-conserved', Math.abs(change - crossed) <= 1e-7 * scale, `Stored change ${change.toPrecision(6)} against inflow minus outflow ${crossed.toPrecision(6)}`),
      verdict('levels-bounded', bounded, 'Every node stays between empty and its capacity'),
    ];
  },
};
