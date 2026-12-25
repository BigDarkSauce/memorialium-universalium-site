// Kernel `queue`: a discrete-event queue with one to four servers and seeded arrivals and service.
//
// rule.params: "arrive" (arrivals per second, exponential gaps), "serve" (services per second per
//   server), "fixed" 0|1 (1 = every service takes exactly 1 / serve), "cap" (most that may wait;
//   an arrival beyond it is turned away).
// out: "length" (waiting), "busy" (servers at work), "wait" (mean wait of those served, s),
//   "util" 0..1, "arrived", "served", "lost", "<server>.busy" 0|1.
// events: arrive, serve (who: the server that finished), overflow.
// state also keeps when things last happened, so that a picture can show them as a function of the state alone:
//   lastServe (a service finished), joined (an arrival took a place in the line), moved (the line moved up one),
//   dropped (an arrival was turned away); servers[k] = { since, until, from: 'line' | 'door' }. NEVER is "not yet".

import { begin, checkParams, ev, fault, ln, pv, rand, seedOf, slotsOf, verdict } from './kernel.js';

const MAX_SERVERS = 4;
/** The time of something that has not happened yet. */
export const NEVER = -1e9;
const G = (p, name) => pv(p, name, queue.params[name]);

/** Exponential gap with the given rate; a rate of zero never happens. @returns {[number, number]} */
function gap(rs, rate) {
  const [u, next] = rand(rs);
  return [rate > 0 ? -ln(1 - u) / rate : Infinity, next];
}

function service(s) {
  const rate = G(s.p, 'serve');
  if (G(s.p, 'fixed') >= 0.5) return [rate > 0 ? 1 / rate : Infinity, s.rs];
  return gap(s.rs, rate);
}

function start(s, k, t, arrivedAt, from) {
  const [d, rs] = service(s);
  const servers = s.servers.map((x, i) => (i === k ? { until: t + d, since: t, from } : x));
  return { ...s, rs, servers, waitSum: s.waitSum + (t - arrivedAt), moved: from === 'line' ? t : s.moved };
}

export const queue = {
  name: 'queue',
  slots: { lane: 'one', servers: 'many', items: 'one?' },
  accepts: { lane: ['path', 'store'], servers: ['agent', 'subject'], items: ['subject', 'store'] },
  params: {
    arrive: { min: 0, max: 100, unit: '1/s', default: 1 },
    serve: { min: 0.001, max: 100, unit: '1/s', default: 1.25 },
    fixed: { min: 0, max: 1, unit: '', default: 0 },
    cap: { min: 0, max: 400, unit: '', default: 40 },
  },
  per: {},
  events: ['arrive', 'serve', 'overflow'],
  verbs: ['arrive'],
  dt: 1 / 60,

  check(params, wiring) {
    const n = slotsOf(queue, wiring).servers.length;
    const faults = n > MAX_SERVERS ? [fault('rule.wire.servers', 'net-shape', `A queue has at most ${MAX_SERVERS} servers, got ${n}`)] : [];
    return [...faults, ...checkParams(queue, params, wiring)];
  },

  init(params, wiring, seed) {
    const p = params ?? {};
    const ids = slotsOf(queue, wiring).servers.slice(0, MAX_SERVERS);
    const [first, rs] = gap(seedOf(seed), G(p, 'arrive'));
    return { t: 0, fired: [], p, ids, rs, nextArrival: first, servers: ids.map(() => null), waiting: [], arrived: 0, served: 0, lost: 0, waitSum: 0, busyTime: 0, lastServe: NEVER, joined: NEVER, moved: NEVER, dropped: NEVER };
  },

  step(state, dt, inputs) {
    let s = begin(state, inputs);
    const end = s.t + Math.max(dt, 0);
    const fired = [];
    if (inputs?.act?.verb === 'arrive') s = { ...s, nextArrival: s.t };
    if (!Number.isFinite(s.nextArrival) && G(s.p, 'arrive') > 0) { const [d, rs] = gap(s.rs, G(s.p, 'arrive')); s = { ...s, rs, nextArrival: s.t + d }; }
    for (let guard = 0; guard < 100000; guard += 1) {
      let k = -1;
      for (let i = 0; i < s.servers.length; i += 1) if (s.servers[i] && (k < 0 || s.servers[i].until < s.servers[k].until)) k = i;
      const done = k >= 0 ? s.servers[k].until : Infinity;
      const t = Math.min(done, s.nextArrival);
      if (!(t <= end)) break;
      if (done <= s.nextArrival) {
        s = { ...s, served: s.served + 1, lastServe: done, busyTime: s.busyTime + (done - s.servers[k].since), servers: s.servers.map((x, i) => (i === k ? null : x)) };
        fired.push(ev('serve', t, s.ids[k]));
        if (s.waiting.length > 0) s = start({ ...s, waiting: s.waiting.slice(1) }, k, t, s.waiting[0], 'line');
      } else {
        const [d, rs] = gap(s.rs, G(s.p, 'arrive'));
        s = { ...s, rs, nextArrival: t + d, arrived: s.arrived + 1 };
        fired.push(ev('arrive', t));
        const free = s.servers.indexOf(null);
        if (free >= 0) s = start(s, free, t, t, 'door');
        else if (s.waiting.length < Math.round(G(s.p, 'cap'))) s = { ...s, waiting: [...s.waiting, t], joined: t };
        else { s = { ...s, lost: s.lost + 1, dropped: t }; fired.push(ev('overflow', t)); }
      }
    }
    return { ...s, t: end, fired };
  },

  out(state) {
    const busy = state.servers.filter(Boolean).length;
    const working = state.busyTime + state.servers.reduce((a, x) => a + (x ? state.t - x.since : 0), 0);
    const o = {
      length: state.waiting.length, busy, wait: state.served + busy > 0 ? state.waitSum / (state.served + busy) : 0,
      util: state.t > 0 && state.servers.length > 0 ? Math.min(1, working / (state.t * state.servers.length)) : 0,
      arrived: state.arrived, served: state.served, lost: state.lost,
    };
    state.ids.forEach((id, i) => { o[`${id}.busy`] = state.servers[i] ? 1 : 0; });
    return o;
  },

  invariants(_state0, state) {
    const busy = state.servers.filter(Boolean).length;
    const sum = state.served + state.waiting.length + busy + state.lost;
    return [
      verdict('arrivals-accounted', sum === state.arrived, `${state.arrived} arrived = ${state.served} served + ${state.waiting.length} waiting + ${busy} being served + ${state.lost} turned away`),
      verdict('cap-respected', state.waiting.length <= Math.round(G(state.p, 'cap')) || state.p !== _state0.p, 'The line never exceeds its cap'),
    ];
  },
};
