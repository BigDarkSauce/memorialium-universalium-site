/**
 * The action potential (CMRB foundations, Board 5, station rf19 `spike`). Pure: no DOM, no random source, no clock.
 * Time in ms, voltage in mV, current density in uA/cm^2. Heavy results (traces, thresholds, rates, the FHN period) are cached.
 *
 *   HH                              Hodgkin-Huxley parameters, modern convention with rest near -65 mV (external: Hodgkin and
 *                                   Huxley 1952 via Wikipedia "Hodgkin-Huxley model")
 *   rates(V)                        alpha_m .. beta_n, with the removable singularities at -40 and -55 mV filled by their limits
 *   gates(V)                        steady states m, h, n and time constants tm, th, tn: at -65 mV 0.0529, 0.5961, 0.3177
 *   hh(I)                           the law (t, [v, m, h, n]) -> derivative, for ode.js rk4/euler; I a number or a function of t
 *   simulate(I, { dt, T, method })  a trace from rest by a scalar RK4 or Euler step (same law); stops at a blow-up
 *   rest()                          the resting state found by simulation: -65.00 mV, gates 0.0530, 0.5960, 0.3177
 *   spikes(trace, { threshold })    times of the first samples at or above 0 mV after being below
 *   spikeShape(trace, { onset })    peak, its time after onset, width at 0 mV, trough after the peak
 *   threshold({ duration })         least pulse amplitude that fires, by bisection on simulated runs: 6.92 for 1 ms
 *   refractory(delays)              least amplitude of a second pulse that fires, per delay: none at 2-4 ms, 272.6 at 5 ms ...
 *   rate(I), rheobase()             firing rate from a simulated train (55.1 Hz at 6.5 ... 0 at 80, block); least current: 6.25
 *   lifRate(RI, o), lifSimulate     leaky integrate-and-fire: the interval t_ref + tau ln(RI/(RI - theta)); Euler: 63.0 at 20
 *   fhn(o), fhnEquilibrium(I)       FitzHugh-Nagumo (external a 0.7, b 0.8, eps 0.08) and its equilibrium with trace and det
 *   fhnHopf(), fhnPeriod(I)         Hopf points 0.3313 and 1.4187; period 39.47 at I = 0.5
 *
 * Stimuli: a number (constant), a function of t, or { base?, pulses: [{ at, dur, amp }] } with each pulse on at <= t < at + dur.
 * Within a step the stimulus is read at t, t + dt/2 and t + dt (as ode.js does).
 */
import { trace2, det2, classify2 } from './linalg.js';

/** Hodgkin-Huxley parameters (C in uF/cm^2, conductances in mS/cm^2, potentials in mV). External. */
export const HH = Object.freeze({ C: 1, gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.387 });

const BLOWUP = 1e3; // |v| beyond this (mV) counts as a numerical blow-up
const CACHE_LIMIT = 24;
const traceCache = new Map();
const valueCache = new Map();

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function cached(key, make) {
  if (valueCache.has(key)) return valueCache.get(key);
  const v = make();
  if (valueCache.size >= 512) valueCache.delete(valueCache.keys().next().value);
  valueCache.set(key, v);
  return v;
}

/** x/(1 - e^(-x/10)) with its limit 10 + x/2 at x = 0. */
function vtrap(x) {
  return Math.abs(x) < 1e-6 ? 10 + x / 2 : x / -Math.expm1(-x / 10);
}

/**
 * Opening (alpha) and closing (beta) rates of the three gates, per ms.
 * @param {number} V mV @returns {{ am: number, bm: number, ah: number, bh: number, an: number, bn: number }}
 */
export function rates(V) {
  return {
    am: 0.1 * vtrap(V + 40),
    bm: 4 * Math.exp(-(V + 65) / 18),
    ah: 0.07 * Math.exp(-(V + 65) / 20),
    bh: 1 / (1 + Math.exp(-(V + 35) / 10)),
    an: 0.01 * vtrap(V + 55),
    bn: 0.125 * Math.exp(-(V + 65) / 80),
  };
}

/**
 * Steady states x_inf = alpha/(alpha + beta) and time constants 1/(alpha + beta) of m, h, n.
 * @param {number} V mV @returns {{ m: number, h: number, n: number, tm: number, th: number, tn: number }}
 */
export function gates(V) {
  const r = rates(V);
  return {
    m: r.am / (r.am + r.bm), h: r.ah / (r.ah + r.bh), n: r.an / (r.an + r.bn),
    tm: 1 / (r.am + r.bm), th: 1 / (r.ah + r.bh), tn: 1 / (r.an + r.bn),
  };
}

/** @typedef {number | ((t: number) => number) | { base?: number, pulses: Array<{ at: number, dur: number, amp: number }> }} Stimulus */

function stimulusFn(I) {
  if (typeof I === 'number') {
    if (!Number.isFinite(I)) throw new RangeError(`current must be finite, got ${I}`);
    return () => I;
  }
  if (typeof I === 'function') return I;
  if (I && Array.isArray(I.pulses)) {
    const base = I.base ?? 0;
    const ps = I.pulses.map(({ at, dur, amp }) => {
      positive('pulse duration', dur);
      if (!Number.isFinite(at) || !Number.isFinite(amp)) throw new RangeError('pulse needs a finite start and amplitude');
      return [at - 1e-9, at + dur - 1e-9, amp];
    });
    return (t) => ps.reduce((s, [a, b, amp]) => (t >= a && t < b ? s + amp : s), base);
  }
  throw new RangeError('stimulus must be a number, a function of t or { pulses }');
}

function deriv(v, m, h, n, I, out) {
  const r = rates(v);
  out[0] = (I - HH.gNa * m * m * m * h * (v - HH.ENa) - HH.gK * n * n * n * n * (v - HH.EK) - HH.gL * (v - HH.EL)) / HH.C;
  out[1] = r.am * (1 - m) - r.bm * m;
  out[2] = r.ah * (1 - h) - r.bh * h;
  out[3] = r.an * (1 - n) - r.bn * n;
}

/**
 * The Hodgkin-Huxley law for ode.js: (t, [v, m, h, n]) -> [dv/dt, dm/dt, dh/dt, dn/dt].
 * @param {Stimulus} I @returns {(t: number, x: number[]) => number[]}
 */
export function hh(I) {
  const at = stimulusFn(I);
  return (t, [v, m, h, n]) => { const d = [0, 0, 0, 0]; deriv(v, m, h, n, at(t), d); return d; };
}

/**
 * Scalar fixed-step integration (no allocation per step); calls visit(k, v, m, h, n) at every sample k = 0..steps.
 * Returns the time of a blow-up (the first step whose v is not finite or beyond 1000 mV) or null.
 */
function integrate(at, { dt, steps, method, x0 }, visit) {
  let [v, m, h, n] = x0;
  visit(0, v, m, h, n);
  const k1 = [0, 0, 0, 0]; const k2 = [0, 0, 0, 0]; const k3 = [0, 0, 0, 0]; const k4 = [0, 0, 0, 0];
  const half = dt / 2;
  for (let k = 0; k < steps; k++) {
    const t = k * dt;
    deriv(v, m, h, n, at(t), k1);
    if (method === 'euler') {
      v += dt * k1[0]; m += dt * k1[1]; h += dt * k1[2]; n += dt * k1[3];
    } else {
      deriv(v + half * k1[0], m + half * k1[1], h + half * k1[2], n + half * k1[3], at(t + half), k2);
      deriv(v + half * k2[0], m + half * k2[1], h + half * k2[2], n + half * k2[3], at(t + half), k3);
      deriv(v + dt * k3[0], m + dt * k3[1], h + dt * k3[2], n + dt * k3[3], at(t + dt), k4);
      const s = dt / 6;
      v += s * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      m += s * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      h += s * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      n += s * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    }
    if (!Number.isFinite(v) || Math.abs(v) > BLOWUP) return (k + 1) * dt;
    visit(k + 1, v, m, h, n);
  }
  return null;
}

function checkRun({ dt, T, method }) {
  positive('dt', dt);
  positive('T', T);
  if (method !== 'rk4' && method !== 'euler') throw new RangeError(`method must be 'rk4' or 'euler', got ${method}`);
  return Math.round(T / dt);
}

let restCache = null;

/**
 * The resting state: from -65 mV with the gates at their steady states, 200 ms without current (RK4, step 0.01 ms).
 * @returns {{ v: number, m: number, h: number, n: number }}
 */
export function rest() {
  if (restCache) return restCache;
  const g = gates(-65);
  let last = null;
  integrate(() => 0, { dt: 0.01, steps: 20000, method: 'rk4', x0: [-65, g.m, g.h, g.n] }, (k, v, m, h, n) => { last = { v, m, h, n }; });
  restCache = Object.freeze(last);
  return restCache;
}

function restState() { const r = rest(); return [r.v, r.m, r.h, r.n]; }

/** @typedef {{ t: Float64Array, v: Float64Array, m: Float64Array, h: Float64Array, n: Float64Array, dt: number, blowup: number | null }} Trace */

/**
 * A simulated trace from rest (or x0). Cached unless the stimulus is a function. Arrays end at a blow-up.
 * @param {Stimulus} I @param {{ dt?: number, T?: number, method?: 'rk4' | 'euler', x0?: number[] }} [o] defaults 0.01, 50, 'rk4'
 * @returns {Trace}
 */
export function simulate(I, { dt = 0.01, T = 50, method = 'rk4', x0 } = {}) {
  const steps = checkRun({ dt, T, method });
  const key = typeof I === 'function' ? null : JSON.stringify([I, dt, T, method, x0 ?? null]);
  if (key && traceCache.has(key)) return traceCache.get(key);
  const at = stimulusFn(I);
  const names = ['t', 'v', 'm', 'h', 'n'];
  const buf = Object.fromEntries(names.map((k) => [k, new Float64Array(steps + 1)]));
  let count = 0;
  const blowup = integrate(at, { dt, steps, method, x0: x0 ?? restState() }, (k, v, m, h, n) => {
    buf.t[k] = k * dt; buf.v[k] = v; buf.m[k] = m; buf.h[k] = h; buf.n[k] = n; count = k + 1;
  });
  const out = Object.freeze({ ...Object.fromEntries(names.map((k) => [k, buf[k].subarray(0, count)])), dt, blowup });
  if (key) {
    if (traceCache.size >= CACHE_LIMIT) traceCache.delete(traceCache.keys().next().value);
    traceCache.set(key, out);
  }
  return out;
}

/**
 * Spike times: the first sample at or above the threshold after a sample below it.
 * @param {{ t: ArrayLike<number>, v: ArrayLike<number> }} trace @param {{ threshold?: number }} [o] default 0 mV
 * @returns {number[]}
 */
export function spikes(trace, { threshold: th = 0 } = {}) {
  const out = [];
  for (let k = 1; k < trace.v.length; k++) if (trace.v[k - 1] < th && trace.v[k] >= th) out.push(trace.t[k]);
  return out;
}

/**
 * Shape of the first spike: peak voltage and its time after onset, width between the crossings of 0 mV (sample times),
 * and the lowest voltage after the peak.
 * @param {Trace} trace @param {{ onset?: number }} [o] @returns {{ peak: number, peakTime: number, width: number, trough: number }}
 */
export function spikeShape(trace, { onset = 0 } = {}) {
  let ip = 0;
  for (let k = 1; k < trace.v.length; k++) if (trace.v[k] > trace.v[ip]) ip = k;
  let trough = Infinity;
  for (let k = ip + 1; k < trace.v.length; k++) trough = Math.min(trough, trace.v[k]);
  const up = spikes(trace)[0];
  let down = NaN;
  for (let k = ip; k < trace.v.length; k++) if (trace.v[k] < 0) { down = trace.t[k]; break; }
  return { peak: trace.v[ip], peakTime: trace.t[ip] - onset, width: down - up, trough };
}

function firesWith(I, T, dt) {
  let below = false; let fired = false;
  integrate(stimulusFn(I), { dt, steps: Math.round(T / dt), method: 'rk4', x0: restState() }, (k, v) => {
    if (v < 0) below = true; else if (below) fired = true;
  });
  return fired;
}

/**
 * Least amplitude of a single pulse that fires (crosses 0 mV), by bisection on simulated runs from rest.
 * @param {{ duration?: number, at?: number, T?: number, dt?: number, hi?: number, iterations?: number }} [o]
 * @returns {number} the upper end of the final bracket (fires)
 */
export function threshold({ duration = 1, at = 5, T = 40, dt = 0.01, hi = 50, iterations = 30 } = {}) {
  positive('duration', duration);
  return cached(JSON.stringify(['thr', duration, at, T, dt, hi, iterations]), () => {
    let lo = 0; let up = hi;
    if (!firesWith({ pulses: [{ at, dur: duration, amp: up }] }, T, dt)) throw new RangeError(`no spike up to ${hi}`);
    for (let k = 0; k < iterations; k++) {
      const mid = (lo + up) / 2;
      if (firesWith({ pulses: [{ at, dur: duration, amp: mid }] }, T, dt)) up = mid; else lo = mid;
    }
    return up;
  });
}

function countSpikes(I, T, dt, from = 0) {
  let below = false; let count = 0; let first = NaN; let last = NaN;
  integrate(stimulusFn(I), { dt, steps: Math.round(T / dt), method: 'rk4', x0: restState() }, (k, v) => {
    if (v < 0) below = true;
    else if (below) {
      below = false;
      const t = k * dt;
      if (t > from) { count += 1; if (count === 1) first = t; last = t; }
    }
  });
  return { count, first, last };
}

/**
 * Refractoriness: after a first 1 ms pulse of `first` at t = at, the least amplitude of a second 1 ms pulse at at + delay that
 * gives a second spike (bisection on [0, max]); null if even max fails.
 * @param {number[]} delays ms
 * @param {{ first?: number, duration?: number, at?: number, T?: number, dt?: number, max?: number, iterations?: number }} [o]
 * @returns {Array<{ delay: number, threshold: number | null }>}
 */
export function refractory(delays, { first = 20, duration = 1, at = 5, T = 60, dt = 0.01, max = 400, iterations = 22 } = {}) {
  return delays.map((delay) => {
    positive('delay', delay);
    const thr = cached(JSON.stringify(['ref', delay, first, duration, at, T, dt, max, iterations]), () => {
      const two = (a2) => countSpikes({ pulses: [{ at, dur: duration, amp: first }, { at: at + delay, dur: duration, amp: a2 }] }, T, dt).count >= 2;
      if (!two(max)) return null;
      let lo = 0; let hi = max;
      for (let k = 0; k < iterations; k++) { const mid = (lo + hi) / 2; if (two(mid)) hi = mid; else lo = mid; }
      return hi;
    });
    return { delay, threshold: thr };
  });
}

/**
 * Firing rate (Hz) under a constant current: spikes after `from` ms of a run to `to` ms, (count - 1)/(last - first).
 * Zero when fewer than two spikes fall in the window.
 * @param {number} I uA/cm^2 @param {{ from?: number, to?: number, dt?: number }} [o] defaults 100, 1100, 0.01
 * @returns {number}
 */
export function rate(I, { from = 100, to = 1100, dt = 0.01 } = {}) {
  return cached(JSON.stringify(['rate', I, from, to, dt]), () => {
    const s = countSpikes(I, to, dt, from);
    return s.count >= 2 ? (s.count - 1) / ((s.last - s.first) / 1000) : 0;
  });
}

/**
 * Rheobase for repetitive firing: the least constant current with a non-zero rate, by bisection.
 * @param {{ lo?: number, hi?: number, iterations?: number }} [o] defaults 5, 8, 16 @returns {number}
 */
export function rheobase({ lo = 5, hi = 8, iterations = 16 } = {}) {
  let a = lo; let b = hi;
  if (rate(a) > 0 || rate(b) === 0) throw new RangeError('the bracket must hold silence at lo and firing at hi');
  for (let k = 0; k < iterations; k++) { const m = (a + b) / 2; if (rate(m) > 0) b = m; else a = m; }
  return b;
}

/**
 * Leaky integrate-and-fire rate (Hz) for a steady drive RI (mV above rest): 1000/(t_ref + tau ln(RI/(RI - theta))).
 * @param {number} RI mV @param {{ tau?: number, theta?: number, tref?: number }} [o] defaults 10 ms, 15 mV, 2 ms
 * @returns {number}
 */
export function lifRate(RI, { tau = 10, theta = 15, tref = 2 } = {}) {
  positive('tau', tau); positive('theta', theta);
  if (!(tref >= 0)) throw new RangeError(`tref must be >= 0, got ${tref}`);
  return RI <= theta ? 0 : 1000 / (tref + tau * Math.log(RI / (RI - theta)));
}

/**
 * Leaky integrate-and-fire by Euler steps: tau dv/dt = -v + RI; at v >= theta, a spike, v = 0 and t_ref of silence.
 * @param {number} RI @param {{ tau?: number, theta?: number, tref?: number, dt?: number, T?: number }} [o] dt 0.001, T 1000 ms
 * @returns {{ rate: number, spikes: number[] }}
 */
export function lifSimulate(RI, { tau = 10, theta = 15, tref = 2, dt = 0.001, T = 1000 } = {}) {
  positive('tau', tau); positive('theta', theta); positive('dt', dt); positive('T', T);
  return cached(JSON.stringify(['lif', RI, tau, theta, tref, dt, T]), () => {
    const steps = Math.round(T / dt); const dead = Math.round(tref / dt);
    let v = 0; let ref = 0; const ts = [];
    for (let k = 0; k < steps; k++) {
      if (ref > 0) { ref -= 1; continue; }
      v += (dt * (-v + RI)) / tau;
      if (v >= theta) { v = 0; ts.push(k * dt); ref = dead; }
    }
    return { rate: ts.length >= 2 ? (ts.length - 1) / ((ts.at(-1) - ts[0]) / 1000) : 0, spikes: ts };
  });
}

const FHN = { a: 0.7, b: 0.8, eps: 0.08 };

/**
 * FitzHugh-Nagumo law: dv/dt = v - v^3/3 - w + I, dw/dt = eps (v + a - b w).
 * @param {{ a?: number, b?: number, eps?: number, I?: number }} [o] @returns {(t: number, x: number[]) => number[]}
 */
export function fhn({ a = FHN.a, b = FHN.b, eps = FHN.eps, I = 0 } = {}) {
  return (t, [v, w]) => [v - (v ** 3) / 3 - w + I, eps * (v + a - b * w)];
}

/**
 * The equilibrium (unique while b < 1) by bisection on v - v^3/3 - (v + a)/b + I = 0, with its Jacobian's trace and det.
 * @param {number} I @param {{ a?: number, b?: number, eps?: number }} [o]
 * @returns {{ v: number, w: number, trace: number, det: number, stable: boolean, type: string }}
 */
export function fhnEquilibrium(I, { a = FHN.a, b = FHN.b, eps = FHN.eps } = {}) {
  const g = (v) => v - (v ** 3) / 3 - (v + a) / b + I;
  let lo = -10; let hi = 10;
  if (g(lo) * g(hi) > 0) throw new RangeError('no equilibrium within |v| <= 10');
  for (let k = 0; k < 200 && hi - lo > 1e-15; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
  const v = (lo + hi) / 2;
  const J = [[1 - v * v, -1], [eps, -eps * b]];
  const trace = trace2(J);
  return { v, w: (v + a) / b, trace, det: det2(J), stable: trace < 0, type: classify2(J) };
}

/**
 * Hopf points: the equilibria whose trace 1 - v^2 - eps b vanishes, v = ±sqrt(1 - eps b), and the currents that put them there.
 * @param {{ a?: number, b?: number, eps?: number }} [o] @returns {{ v: number[], I: number[] }}
 */
export function fhnHopf({ a = FHN.a, b = FHN.b, eps = FHN.eps } = {}) {
  const s = 1 - eps * b;
  if (!(s > 0)) throw new RangeError('no Hopf point: eps b >= 1');
  const vs = [-Math.sqrt(s), Math.sqrt(s)];
  return { v: vs, I: vs.map((v) => -(v - (v ** 3) / 3 - (v + a) / b)) };
}

/**
 * Period of the FitzHugh-Nagumo oscillation: mean interval between upward crossings of v = 1 after t = 100
 * (RK4 from (-1.2, -0.6)). 39.47 at I = 0.5. NaN when it does not oscillate.
 * @param {number} I @param {{ a?: number, b?: number, eps?: number, dt?: number, T?: number }} [o] dt 0.01, T 4000
 * @returns {number}
 */
export function fhnPeriod(I, { a = FHN.a, b = FHN.b, eps = FHN.eps, dt = 0.01, T = 4000 } = {}) {
  positive('dt', dt); positive('T', T);
  return cached(JSON.stringify(['fhnT', I, a, b, eps, dt, T]), () => {
    const f = (v, w) => [v - (v ** 3) / 3 - w + I, eps * (v + a - b * w)];
    let v = -1.2; let w = -0.6; const ts = [];
    const steps = Math.round(T / dt);
    for (let k = 0; k < steps; k++) {
      const [a1, b1] = f(v, w);
      const [a2, b2] = f(v + (dt / 2) * a1, w + (dt / 2) * b1);
      const [a3, b3] = f(v + (dt / 2) * a2, w + (dt / 2) * b2);
      const [a4, b4] = f(v + dt * a3, w + dt * b3);
      const prev = v;
      v += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      w += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
      const t = (k + 1) * dt;
      if (prev < 1 && v >= 1 && t > 100) ts.push(t);
    }
    return ts.length >= 2 ? (ts.at(-1) - ts[0]) / (ts.length - 1) : NaN;
  });
}
