// Kernel `stocks`: first-order compartments (growth, decay, charge, SIR, predator and prey,
// half-life). Integrated by RK4 in substeps of 1 ms.
//
// rule.net   = { flows: [{ id, from?: stockId, to?: stockId, rate: expr }] }
//   `rate` is an expression (SPEC section 4) over stock ids, the rule's free parameters and `t`,
//   in units of stock per unit of time. A flow with no `from` enters from outside; with no `to`
//   it leaves. Flow ids need not be actors.
// rule.params: "<stock>.level" (start), "floor" (level under which a stock counts as extinct),
//   and any free constant the rates read (k, beta, birth ...).
// out: "<stock>" (level), "<flow>.rate", "total", "in", "out" (integrals across the boundary).

import { compile, ExprError } from '../util/expr.js';
import { begin, ev, fault, isNum, isObj, list, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;

function modelOf(wiring) {
  const stockIds = slotsOf(stocks, wiring).stocks;
  const flows = list(wiring?.net?.flows).filter(isObj).map((f) => {
    let rate = null;
    try { rate = compile(typeof f.rate === 'number' ? String(f.rate) : f.rate); } catch (err) { if (!(err instanceof ExprError)) throw err; }
    return { id: f.id, from: stockIds.indexOf(f.from), to: stockIds.indexOf(f.to), rate };
  });
  return { stockIds, flows };
}

const consts = (p) => Object.fromEntries(Object.entries(p ?? {}).filter(([k, v]) => !k.includes('.') && isNum(v)));

/** Rates of every flow at (t, levels). A rate that cannot be evaluated is zero and is reported. */
function ratesAt(m, env, y, t, errors) {
  const scope = { ...env, t };
  m.stockIds.forEach((id, i) => { scope[id] = y[i]; });
  return m.flows.map((f) => {
    if (!f.rate) return 0;
    try {
      const r = f.rate.eval(scope);
      return typeof r === 'number' ? r : 0;
    } catch (err) {
      if (!(err instanceof ExprError)) throw err;
      errors.push(`${f.id}: ${err.message}`);
      return 0;
    }
  });
}

/** Derivative of [levels..., in, out]. */
function deriv(m, env, y, t, errors) {
  const n = m.stockIds.length;
  const d = new Array(n + 2).fill(0);
  const r = ratesAt(m, env, y, t, errors);
  m.flows.forEach((f, k) => {
    if (f.from >= 0) d[f.from] -= r[k]; else d[n] += r[k];
    if (f.to >= 0) d[f.to] += r[k]; else d[n + 1] += r[k];
  });
  return d;
}

const axpy = (y, k, a) => y.map((v, i) => v + a * k[i]);

function rk4(m, env, y, t, h, errors) {
  const k1 = deriv(m, env, y, t, errors);
  const k2 = deriv(m, env, axpy(y, k1, h / 2), t + h / 2, errors);
  const k3 = deriv(m, env, axpy(y, k2, h / 2), t + h / 2, errors);
  const k4 = deriv(m, env, axpy(y, k3, h), t + h, errors);
  return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

const floorOf = (s) => (isNum(s.p.floor) ? s.p.floor : 1e-3 * Math.max(1e-12, ...s.y0.slice(0, s.m.stockIds.length)));

export const stocks = {
  name: 'stocks',
  slots: { stocks: 'many', flows: 'many?' },
  accepts: { stocks: ['store', 'subject'], flows: ['path', 'agent', 'setting'] },
  params: { floor: { min: 0, max: 1e12, unit: '', default: 0 } },
  per: { level: { min: 0, max: 1e12, unit: '', default: 0 } },
  freeParams: true,
  events: ['peak', 'half', 'extinct', 'steady'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const stockIds = slotsOf(stocks, wiring).stocks;
    const flows = list(wiring?.net?.flows);
    if (flows.length === 0) return [fault('rule.net', 'net-shape', 'Kernel "stocks" needs rule.net = { flows: [{ id, from?, to?, rate }] }')];
    const names = new Set([...stockIds, 't', ...Object.keys(consts(params))]);
    flows.forEach((f, i) => {
      const path = `rule.net.flows[${i}]`;
      if (!isObj(f) || typeof f.id !== 'string') { faults.push(fault(path, 'net-shape', 'A flow needs an id and a rate')); return; }
      for (const end of ['from', 'to']) if (f[end] !== undefined && f[end] !== null && !stockIds.includes(f[end])) faults.push(fault(`${path}.${end}`, 'net-shape', `Flow "${f.id}" names ${JSON.stringify(f[end])}, which is not wired into the stocks slot`));
      if ((f.from === undefined || f.from === null) && (f.to === undefined || f.to === null)) faults.push(fault(path, 'net-shape', `Flow "${f.id}" has neither a from nor a to`));
      try {
        const c = compile(typeof f.rate === 'number' ? String(f.rate) : f.rate);
        const unknown = c.vars.filter((v) => !names.has(v));
        if (unknown.length > 0) faults.push(fault(`${path}.rate`, 'expr-name', `Rate of "${f.id}" uses ${unknown.map((n) => `"${n}"`).join(', ')}; known names: ${[...names].join(', ')}`));
      } catch (err) {
        if (!(err instanceof ExprError)) throw err;
        faults.push(fault(`${path}.rate`, 'expr-parse', err.message));
      }
    });
    for (const [name, value] of Object.entries(params ?? {})) {
      if (!isNum(value)) faults.push(fault(`rule.params.${name}`, 'param-range', `Parameter "${name}" has no finite value`));
      const dot = name.lastIndexOf('.');
      if (dot >= 0 && (name.slice(dot + 1) !== 'level' || !stockIds.includes(name.slice(0, dot)))) faults.push(fault(`rule.params.${name}`, 'param-unknown', `Kernel "stocks" knows only "<stock>.level" as a per-actor parameter, got "${name}"`));
      if (name.endsWith('.level') && isNum(value) && value < 0) faults.push(fault(`rule.params.${name}`, 'param-range', `Stock level "${name}" is negative`));
    }
    return faults;
  },

  init(params, wiring) {
    const m = modelOf(wiring);
    const p = params ?? {};
    const y = [...m.stockIds.map((id) => (isNum(p[`${id}.level`]) ? p[`${id}.level`] : 0)), 0, 0];
    const errors = [];
    const d = deriv(m, consts(p), y, 0, errors);
    const base = { t: 0, fired: [], p, m, y, y0: y, d, errors, flags: null };
    return { ...base, flags: stocks.flagsOf(base) };
  },

  /** @private */
  flagsOf(s) {
    const n = s.m.stockIds.length;
    const floor = floorOf(s);
    let scale = 1e-12;
    for (let i = 0; i < n; i += 1) scale = Math.max(scale, Math.abs(s.y[i]), Math.abs(s.y0[i]));
    return {
      rising: s.d.slice(0, n).map((x) => x > 0),
      half: s.y.slice(0, n).map((v, i) => s.y0[i] > 0 && v <= s.y0[i] / 2),
      extinct: s.y.slice(0, n).map((v) => v <= floor),
      steady: s.d.slice(0, n).every((x) => Math.abs(x) <= 1e-4 * scale),
    };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const env = consts(s.p);
    const errors = [];
    let { y, t } = s;
    const n = substeps(dt, H);
    const h = n > 0 ? dt / n : 0;
    for (let i = 0; i < n; i += 1) { y = rk4(s.m, env, y, t, h, errors); t += h; }
    const d = deriv(s.m, env, y, t, errors);
    const now = { ...s, t, y, d, errors: errors.length > 0 ? [errors[0]] : s.errors };
    const flags = stocks.flagsOf(now);
    const fired = [];
    s.m.stockIds.forEach((id, i) => {
      if (s.flags.rising[i] && !flags.rising[i] && d[i] < 0) fired.push(ev('peak', t, id));
      if (flags.half[i] && !s.flags.half[i]) fired.push(ev('half', t, id));
      if (flags.extinct[i] && !s.flags.extinct[i]) fired.push(ev('extinct', t, id));
    });
    if (flags.steady && !s.flags.steady) fired.push(ev('steady', t));
    return { ...now, flags, fired };
  },

  out(state) {
    const { m, y } = state;
    const n = m.stockIds.length;
    const o = {};
    let total = 0;
    m.stockIds.forEach((id, i) => { o[id] = y[i]; total += y[i]; });
    const r = ratesAt(m, consts(state.p), y, state.t, []);
    m.flows.forEach((f, k) => { o[`${f.id}.rate`] = r[k]; });
    return { ...o, total, in: y[n], out: y[n + 1] };
  },

  invariants(state0, state) {
    const n = state.m.stockIds.length;
    const sum = (y) => y.slice(0, n).reduce((a, b) => a + b, 0);
    const change = sum(state.y) - sum(state0.y);
    const crossed = (state.y[n] - state0.y[n]) - (state.y[n + 1] - state0.y[n + 1]);
    const scale = Math.max(1e-9, Math.abs(sum(state0.y)), Math.abs(state.y[n]), Math.abs(state.y[n + 1]));
    const closed = state.m.flows.every((f) => f.from >= 0 && f.to >= 0);
    const low = Math.min(0, ...state.y.slice(0, n));
    return [
      verdict('sum-conserved', Math.abs(change - crossed) <= 1e-7 * scale, closed ? `Closed system: the total changed by ${change.toExponential(2)}` : `Total change ${change.toPrecision(6)} against inflow minus outflow ${crossed.toPrecision(6)}`),
      verdict('levels-nonnegative', low >= -1e-6 * scale, low < 0 ? `A stock fell to ${low.toPrecision(4)}; write its outflow as a rate times the stock` : 'No stock is negative'),
      verdict('rates-finite', state.errors.length === 0, state.errors[0] ?? 'Every rate evaluates'),
    ];
  },
};
