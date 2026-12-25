// Kernel `weigh`: reasons weighed on a balance. Every reason has a weight and stands for or
// against; one that has been answered (a rebuttal) can be taken off the pan. The beam swings to
// the heavier side and settles there, so "which side wins, and by how much" is read off a thing
// that moved, not asserted.
//
// rule.wire: scale (the balance), pro and con (the reasons on each pan).
// rule.params (global): "margin" (how far one side must outweigh the other before a verdict is
//   given), "full" (the lead at which the beam reaches its stop: below it the tilt is in
//   proportion, so a narrow win looks narrow), "stop" (largest tilt, rad), "stiff" (1/s2) and
//   "damp" (1/s) of the swing.
// rule.params (per reason): "<id>.w" (its weight), "<id>.on" (0 | 1: still standing).
// out: "pro", "con" (weight on each pan), "net" (pro minus con), "tilt" (rad, positive = the pro
//   pan is down), "verdict" (1 pro, -1 con, 0 too close to call), "<id>.share" (its part of all the
//   weight on the pans), "count" (reasons still standing).
// events: tips (who: "pro" | "con"), balanced (the verdict became "too close"), flip (the verdict
//   went straight from one side to the other).

import { begin, checkParams, clamp, ev, pa, pv, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const G = (p, name) => pv(p, name, weigh.params[name]);

function pans(s) {
  const side = (ids) => ids.reduce((a, id) => a + (pa(weigh, s.p, id, 'on') >= 0.5 ? pa(weigh, s.p, id, 'w') : 0), 0);
  const pro = side(s.pro);
  const con = side(s.con);
  const net = pro - con;
  const margin = G(s.p, 'margin');
  return { pro, con, net, sum: pro + con, call: net > margin ? 1 : net < -margin ? -1 : 0 };
}

/** Where the beam comes to rest: tilted in proportion to the lead, at its stop from a lead of `full`. */
function rest(s, f) {
  return clamp(f.net / Math.max(1e-9, G(s.p, 'full')), -1, 1) * G(s.p, 'stop');
}

export const weigh = {
  name: 'weigh',
  slots: { scale: 'one', pro: 'many?', con: 'many?' },
  accepts: { scale: ['gauge', 'subject', 'setting'], pro: ['subject', 'store', 'agent'], con: ['subject', 'store', 'agent'] },
  params: {
    margin: { min: 0, max: 1000, unit: '', default: 0.5 },
    full: { min: 0.001, max: 1000, unit: '', default: 5 },
    stop: { min: 0.01, max: 1.2, unit: 'rad', default: 0.3 },
    stiff: { min: 0.1, max: 400, unit: '1/s2', default: 30 },
    damp: { min: 0, max: 100, unit: '1/s', default: 7 },
  },
  per: {
    w: { min: 0, max: 1000, unit: '', default: 1 },
    on: { min: 0, max: 1, unit: '', default: 1 },
  },
  events: ['tips', 'balanced', 'flip'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) { return checkParams(weigh, params, wiring); },

  init(params, wiring) {
    const slots = slotsOf(weigh, wiring);
    const base = { t: 0, fired: [], p: params ?? {}, pro: slots.pro, con: slots.con, q: 0, v: 0 };
    const f = pans(base);
    return { ...base, q: rest(base, f), call: f.call };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const f = pans(s);
    const fired = [];
    const t = s.t + Math.max(dt, 0);
    if (f.call !== s.call) {
      if (f.call === 0) fired.push(ev('balanced', t));
      else {
        if (s.call === -f.call) fired.push(ev('flip', t));
        fired.push(ev('tips', t, f.call > 0 ? 'pro' : 'con'));
      }
    }
    let { q, v } = s;
    const n = substeps(dt, H);
    const h = n > 0 ? dt / n : 0;
    const to = rest(s, f);
    const stop = G(s.p, 'stop');
    for (let i = 0; i < n; i += 1) {
      v += h * (G(s.p, 'stiff') * (to - q) - G(s.p, 'damp') * v);
      q += h * v;
      if (Math.abs(q) > stop) { q = clamp(q, -stop, stop); v = 0; }
    }
    return { ...s, t, q, v, call: f.call, fired };
  },

  out(state) {
    const f = pans(state);
    const o = { pro: f.pro, con: f.con, net: f.net, tilt: state.q, verdict: f.call, count: [...state.pro, ...state.con].filter((id) => pa(weigh, state.p, id, 'on') >= 0.5).length };
    for (const id of [...state.pro, ...state.con]) o[`${id}.share`] = f.sum > 0 && pa(weigh, state.p, id, 'on') >= 0.5 ? pa(weigh, state.p, id, 'w') / f.sum : 0;
    return o;
  },

  invariants(_state0, state) {
    const f = pans(state);
    let signed = 0;
    for (const id of state.pro) signed += pa(weigh, state.p, id, 'on') >= 0.5 ? pa(weigh, state.p, id, 'w') : 0;
    for (const id of state.con) signed -= pa(weigh, state.p, id, 'on') >= 0.5 ? pa(weigh, state.p, id, 'w') : 0;
    const to = rest(state, f);
    const settled = Math.abs(state.v) < 1e-3 && Math.abs(state.q - to) < 1e-3;
    return [
      verdict('weights-add-up', Math.abs(signed - f.net) <= 1e-9 * Math.max(1, f.sum), `For ${f.pro.toPrecision(4)} minus against ${f.con.toPrecision(4)} is the net ${f.net.toPrecision(4)}`),
      verdict('beam-agrees', !settled || f.call === 0 || Math.abs(to) < 2e-3 || Math.sign(state.q) === f.call, settled ? `At rest the beam leans ${state.q > 0 ? 'for' : state.q < 0 ? 'against' : 'neither way'}, as the weights do` : 'The beam is still swinging'),
      verdict('within-stops', Math.abs(state.q) <= G(state.p, 'stop') + 1e-12, 'The beam is between its stops'),
    ];
  },
};
