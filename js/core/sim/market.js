// Kernel `market`: one good, straight-line demand and supply, and a price that moves towards
// whichever side is short. Buyers want less as the price rises, sellers offer more; while more is
// wanted than offered the price climbs, and the other way round, until the two meet. A price
// floor or ceiling can hold it away from that meeting, which is what a glut or a shortage is.
//
// rule.params: demand "a" (wanted at price 0) and "b" (fewer wanted per unit of price); supply
//   "c" (offered at price 0, may be negative) and "d" (more offered per unit of price); "p0"
//   (price at the start), "adjust" (price change per second per unit of excess demand), "tax" (per
//   unit, paid by sellers), "floor" and "ceiling" (0 = none).
// out: "price", "demand", "supply", "traded" (the smaller of the two), "excess" (demand minus
//   supply), "pstar" and "qstar" (where the lines cross), "sold" (traded, summed over time),
//   "revenue", "bound" (1 at the ceiling, -1 at the floor, 0 free), "cleared".
// events: clears (demand and supply are within 1 % of each other), shortage (the price is held
//   at its ceiling with buyers left over), glut (held at its floor with goods left over).

import { begin, checkParams, clamp, ev, fault, pv, substeps, verdict } from './kernel.js';

const H = 0.001;
const NEAR = 0.01;
const G = (p, name) => pv(p, name, market.params[name]);

function lines(p, price) {
  const demand = Math.max(0, G(p, 'a') - G(p, 'b') * price);
  const supply = Math.max(0, G(p, 'c') + G(p, 'd') * (price - G(p, 'tax')));
  return { demand, supply, traded: Math.min(demand, supply), excess: demand - supply };
}

function crossing(p) {
  const slope = G(p, 'b') + G(p, 'd');
  const pstar = slope > 0 ? (G(p, 'a') - G(p, 'c') + G(p, 'd') * G(p, 'tax')) / slope : 0;
  return { pstar, qstar: Math.max(0, G(p, 'a') - G(p, 'b') * pstar) };
}

function limits(p) {
  const floor = G(p, 'floor');
  const ceiling = G(p, 'ceiling');
  return { lo: Math.max(0, floor), hi: ceiling > 0 ? ceiling : Infinity };
}

function standing(p, price) {
  const f = lines(p, price);
  const { lo, hi } = limits(p);
  const scale = Math.max(1e-9, crossing(p).qstar, f.demand, f.supply);
  const cleared = Math.abs(f.excess) <= NEAR * scale;
  const bound = !cleared && price >= hi - 1e-9 && f.excess > 0 ? 1 : !cleared && price <= lo + 1e-9 && lo > 0 && f.excess < 0 ? -1 : 0;
  return { ...f, cleared, bound, scale };
}

export const market = {
  name: 'market',
  slots: { buyers: 'one', sellers: 'one', price: 'one?', goods: 'one?' },
  accepts: { buyers: ['agent', 'store', 'subject'], sellers: ['agent', 'store', 'subject'], price: ['gauge', 'setting', 'subject'], goods: ['subject', 'store', 'path'] },
  params: {
    a: { min: 0, max: 1e6, unit: 'units', default: 100 },
    b: { min: 0, max: 1e6, unit: 'units per price', default: 2 },
    c: { min: -1e6, max: 1e6, unit: 'units', default: 10 },
    d: { min: 0, max: 1e6, unit: 'units per price', default: 1 },
    p0: { min: 0, max: 1e6, unit: 'price', default: 10 },
    adjust: { min: 0, max: 100, unit: 'price/s per unit', default: 0.2 },
    tax: { min: 0, max: 1e6, unit: 'price', default: 0 },
    floor: { min: 0, max: 1e6, unit: 'price', default: 0 },
    ceiling: { min: 0, max: 1e6, unit: 'price', default: 0 },
  },
  per: {},
  events: ['clears', 'shortage', 'glut'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const p = params ?? {};
    const faults = [];
    if (G(p, 'b') + G(p, 'd') <= 0) faults.push(fault('rule.params.b', 'param-range', 'Demand must fall or supply must rise with the price, or the two never meet'));
    if (G(p, 'ceiling') > 0 && G(p, 'ceiling') < G(p, 'floor')) faults.push(fault('rule.params.ceiling', 'param-range', `The ceiling ${G(p, 'ceiling')} is under the floor ${G(p, 'floor')}`));
    return [...faults, ...checkParams(market, params, wiring)];
  },

  init(params) {
    const p = params ?? {};
    const { lo, hi } = limits(p);
    const price = clamp(G(p, 'p0'), lo, hi);
    const now = standing(p, price);
    return { t: 0, fired: [], p, price, sold: 0, revenue: 0, cleared: now.cleared, bound: now.bound };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const { lo, hi } = limits(s.p);
    let price = clamp(s.price, lo, hi);
    let { sold, revenue } = s;
    const n = substeps(dt, H);
    const h = n > 0 ? dt / n : 0;
    // the price cannot move faster than the lines allow without overshooting: keep adjust * slope * h under 1
    const k = Math.min(G(s.p, 'adjust'), n > 0 ? 0.9 / (h * Math.max(1e-9, G(s.p, 'b') + G(s.p, 'd'))) : 0);
    for (let i = 0; i < n; i += 1) {
      const f = lines(s.p, price);
      sold += f.traded * h;
      revenue += f.traded * price * h;
      price = clamp(price + k * f.excess * h, lo, hi);
    }
    const t = s.t + Math.max(dt, 0);
    const now = standing(s.p, price);
    const fired = [];
    if (now.cleared && !s.cleared) fired.push(ev('clears', t));
    if (now.bound !== s.bound && now.bound !== 0) fired.push(ev(now.bound > 0 ? 'shortage' : 'glut', t));
    return { ...s, t, price, sold, revenue, cleared: now.cleared, bound: now.bound, fired };
  },

  out(state) {
    const now = standing(state.p, state.price);
    const x = crossing(state.p);
    return { price: state.price, demand: now.demand, supply: now.supply, traded: now.traded, excess: now.excess, pstar: x.pstar, qstar: x.qstar, sold: state.sold, revenue: state.revenue, bound: now.bound, cleared: now.cleared ? 1 : 0 };
  },

  invariants(_state0, state) {
    const now = standing(state.p, state.price);
    const { lo, hi } = limits(state.p);
    const x = crossing(state.p);
    const free = x.pstar >= lo && x.pstar <= hi;
    return [
      verdict('short-side', now.traded <= now.demand + 1e-12 && now.traded <= now.supply + 1e-12 && (now.traded === now.demand || now.traded === now.supply), `Traded ${now.traded.toPrecision(5)} is the smaller of wanted ${now.demand.toPrecision(5)} and offered ${now.supply.toPrecision(5)}`),
      verdict('price-in-bounds', state.price >= lo - 1e-9 && state.price <= hi + 1e-9, `The price ${state.price.toPrecision(5)} is between its floor and ceiling`),
      verdict('clears-at-crossing', !now.cleared || !free || now.traded <= 1e-9 || Math.abs(state.price - x.pstar) <= 0.02 * Math.max(1e-9, Math.abs(x.pstar)) + NEAR * now.scale / Math.max(1e-9, G(state.p, 'b') + G(state.p, 'd')), now.traded <= 1e-9 ? 'Nothing is wanted or offered at this price' : now.cleared ? `Cleared at ${state.price.toPrecision(5)}; the lines cross at ${x.pstar.toPrecision(5)}` : 'Not cleared yet'),
    ];
  },
};
