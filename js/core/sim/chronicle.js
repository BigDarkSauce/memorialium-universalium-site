// Kernel `chronicle`: a marker travelling along a line of dated events. It answers "what had
// happened by then, what was still to come, and how long between": the questions a chronology is
// for. Causes may be declared; a chronicle in which an effect is dated before its cause is refused.
//
// rule.wire: track (the line), events (the dated things, in any order), marker (what travels).
// rule.net  = { causes?: [{ from: eventId, to: eventId }] }
// rule.params (global): "from", "to" (the years the line runs between), "pace" (years per second),
//   "year" (when given above "from": the marker is put there, for a learner's slider).
// rule.params (per event): "<id>.at" (its year), "<id>.span" (how many years it lasts; 0 = a moment).
// out: "year", "progress" (0..1 along the line), "reached" (events begun so far), "<id>.reached",
//   "<id>.active" (1 while it lasts), "<id>.since" (years since it began; 0 before), "<id>.order"
//   (1 = earliest), "gap" (years to the next event; 0 when none is left), "ended".
// events: arrive (who: the event the marker has reached), end (the line is finished).

import { begin, checkParams, clamp, ev, fault, isObj, list, pa, pv, slotsOf, verdict } from './kernel.js';

const G = (p, name) => pv(p, name, chronicle.params[name]);
const causesOf = (net) => list(net?.causes).filter((c) => isObj(c) && typeof c.from === 'string' && typeof c.to === 'string');
const dateOf = (p, id) => pa(chronicle, p, id, 'at');

export const chronicle = {
  name: 'chronicle',
  slots: { track: 'one', events: 'many', marker: 'one?' },
  accepts: { track: ['path', 'setting', 'store', 'gauge'], events: ['subject', 'store', 'agent', 'setting'], marker: ['agent', 'subject', 'gauge'] },
  params: {
    from: { min: -1e5, max: 1e5, unit: 'year', default: 0 },
    to: { min: -1e5, max: 1e5, unit: 'year', default: 100 },
    pace: { min: 0, max: 1e4, unit: 'years/s', default: 10 },
    year: { min: -1e5, max: 1e5, unit: 'year', default: -1e5 },
  },
  per: {
    at: { min: -1e5, max: 1e5, unit: 'year', default: 0 },
    span: { min: 0, max: 1e5, unit: 'years', default: 0 },
  },
  events: ['arrive', 'end'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const p = params ?? {};
    const ids = slotsOf(chronicle, wiring).events;
    const [from, to] = [G(p, 'from'), G(p, 'to')];
    if (!(to > from)) faults.push(fault('rule.params.to', 'param-range', `The line must run forwards: it ends in ${to}, which is not after ${from}`));
    for (const id of ids) {
      const at = dateOf(p, id);
      if (at < from || at > to) faults.push(fault(`rule.params.${id}.at`, 'param-range', `"${id}" is dated ${at}, outside the line ${from}..${to}`));
    }
    causesOf(wiring?.net).forEach((c, i) => {
      const path = `rule.net.causes[${i}]`;
      if (!ids.includes(c.from) || !ids.includes(c.to)) faults.push(fault(path, 'net-shape', `A cause links two events of the chronicle; "${c.from}" or "${c.to}" is not one`));
      else if (!(dateOf(p, c.from) <= dateOf(p, c.to))) faults.push(fault(path, 'net-cycle', `"${c.from}" (${dateOf(p, c.from)}) is given as a cause of "${c.to}" (${dateOf(p, c.to)}), which came first`));
    });
    return [...faults, ...checkParams(chronicle, params, wiring)];
  },

  init(params, wiring) {
    const p = params ?? {};
    const ids = slotsOf(chronicle, wiring).events;
    const from = G(p, 'from');
    return { t: 0, fired: [], p, ids, causes: causesOf(wiring?.net), year: from, seen: ids.filter((id) => dateOf(p, id) <= from), log: [], ended: false, pinned: G(p, 'year') };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const [from, to] = [G(s.p, 'from'), G(s.p, 'to')];
    const t = s.t + Math.max(dt, 0);
    let year = s.year + G(s.p, 'pace') * Math.max(dt, 0);
    // a slider named "year" puts the marker where the learner says, when it moves
    const pin = G(s.p, 'year');
    if (pin !== s.pinned && pin >= from) year = pin;
    year = clamp(year, from, to);
    const fired = [];
    const order = s.ids.map((id, i) => ({ id, at: dateOf(s.p, id), i })).sort((a, b) => a.at - b.at || a.i - b.i);
    const seen = order.filter((e) => e.at <= year).map((e) => e.id);
    const log = s.log.slice();
    for (const id of seen) if (!s.seen.includes(id)) { fired.push(ev('arrive', t, id)); log.push(id); }
    const ended = year >= to;
    if (ended && !s.ended) fired.push(ev('end', t));
    return { ...s, t, year, seen, log, ended, pinned: pin, fired };
  },

  out(state) {
    const { p } = state;
    const [from, to] = [G(p, 'from'), G(p, 'to')];
    const order = state.ids.map((id, i) => ({ id, at: dateOf(p, id), i })).sort((a, b) => a.at - b.at || a.i - b.i);
    const o = { year: state.year, progress: to > from ? (state.year - from) / (to - from) : 1, reached: state.seen.length, ended: state.ended ? 1 : 0 };
    const next = order.find((e) => e.at > state.year);
    o.gap = next ? next.at - state.year : 0;
    order.forEach((e, k) => {
      const on = e.at <= state.year;
      o[`${e.id}.reached`] = on ? 1 : 0;
      o[`${e.id}.active`] = on && state.year <= e.at + pa(chronicle, p, e.id, 'span') ? 1 : 0;
      o[`${e.id}.since`] = on ? state.year - e.at : 0;
      o[`${e.id}.order`] = k + 1;
    });
    return o;
  },

  invariants(_state0, state) {
    const { p } = state;
    const inOrder = state.log.every((id, i) => i === 0 || dateOf(p, state.log[i - 1]) <= dateOf(p, id));
    const caused = state.causes.every((c) => !state.seen.includes(c.to) || state.seen.includes(c.from));
    const inside = state.year >= G(p, 'from') - 1e-9 && state.year <= G(p, 'to') + 1e-9;
    return [
      verdict('in-order', inOrder, `Events were reached in the order of their dates: ${state.log.join(', ') || 'none yet'}`),
      verdict('cause-first', caused, 'No event has been reached before one of its causes'),
      verdict('on-the-line', inside, `The marker stands at ${state.year.toPrecision(6)}`),
    ];
  },
};
