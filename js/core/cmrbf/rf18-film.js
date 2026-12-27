/**
 * Station rf18 (book cmrbf, "The membrane"): small computations its films need beyond js/core/cmrbf/membrane.js, which stays
 * read-only. Pure: no DOM, no random source, no clock. Voltages in mV, conductances in units of the leak.
 *
 *   relax(branches, V0, { C, dt, T })     RK4 run of C dV/dt = -sum g (V - E) from V0: [{ t, V }] (the branches' dynamics,
 *                                         not their steady formula, so a proof can test where the voltage really settles)
 *   chargeRK4(t, { tau, dt })             RK4 run of tau dV/dt = -V + 1 from 0 to t: the charging fraction at t
 *   chargeEuler(t, { tau, dt })           the same run by Euler's step
 *   tauEff(gs, { C })                     C / sum g: how fast a cell with these open conductances settles
 *   chain(n, { gL, ga, EL, syn })         steady voltages of n compartments in a row (a dendrite as a trough of cisterns):
 *                                         gL (V_i - EL) + ga (2V_i - V_i-1 - V_i+1) + sum syn g (V_i - E) = 0, sealed ends;
 *                                         syn = [{ at, g, E }]; solved exactly by the tridiagonal (Thomas) algorithm
 *   chainLambda({ gL, ga })               the decay per compartment of the infinite chain: e^(-1/L) with
 *                                         cosh(1/L) = 1 + gL/(2 ga), L its length constant in compartments
 *   shuntShare(n, at, { gL, ga, EL, exc, inh })   how much of the soma's (compartment 0) depolarisation by `exc` survives an
 *                                         inhibitory conductance at compartment `at`: u(with) / u(without)
 */
import { stepRK4, stepEuler } from './ode.js';

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function pairsOf(branches) {
  if (!Array.isArray(branches) || !branches.length) throw new RangeError('need at least one branch');
  return branches.map((b) => { const [g, E] = Array.isArray(b) ? b : [b.g, b.E]; if (!(g >= 0) || !Number.isFinite(E)) throw new RangeError('a branch is [g >= 0, E]'); return [g, E]; });
}

/** RK4 run of C dV/dt = -sum g (V - E). @returns {{ t: number, V: number }[]} */
export function relax(branches, V0, { C = 1, dt = 0.01, T = 50 } = {}) {
  const pairs = pairsOf(branches); positive('C', C); positive('dt', dt); positive('T', T);
  const f = (t, x) => [-pairs.reduce((s, [g, E]) => s + g * (x[0] - E), 0) / C];
  const n = Math.round(T / dt); const out = [{ t: 0, V: V0 }]; let x = [V0];
  for (let k = 1; k <= n; k += 1) { x = stepRK4(f, (k - 1) * dt, x, dt); out.push({ t: k * dt, V: x[0] }); }
  return out;
}

const charge = (step) => (t, { tau = 10, dt = 0.1 } = {}) => {
  positive('tau', tau); positive('dt', dt); positive('t', t);
  const n = Math.round(t / dt); if (Math.abs(n * dt - t) > 1e-9 * t) throw new RangeError('t must be a whole number of steps');
  const f = (_, x) => [(-x[0] + 1) / tau]; let x = [0];
  for (let k = 0; k < n; k += 1) x = step(f, k * dt, x, dt);
  return x[0];
};
/** RK4 charging fraction at t (from rest, final value 1). */
export const chargeRK4 = charge(stepRK4);
/** Euler charging fraction at t. */
export const chargeEuler = charge(stepEuler);

/** Effective time constant C / sum g. */
export function tauEff(gs, { C = 10 } = {}) {
  positive('C', C); const G = gs.reduce((s, g) => s + g, 0); positive('sum of conductances', G);
  return C / G;
}

/** Steady voltages of a sealed chain of n compartments. @returns {number[]} */
export function chain(n, { gL = 1, ga = 25, EL = -70, syn = [] } = {}) {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`n must be a whole number >= 1, got ${n}`);
  positive('gL', gL); if (!(ga >= 0)) throw new RangeError('ga must be >= 0');
  const a = new Array(n).fill(0); const b = new Array(n).fill(0); const c = new Array(n).fill(0); const d = new Array(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    b[i] = gL; d[i] = gL * EL;
    if (i > 0) { b[i] += ga; a[i] = -ga; }
    if (i < n - 1) { b[i] += ga; c[i] = -ga; }
  }
  for (const s of syn) {
    if (!(Number.isInteger(s.at) && s.at >= 0 && s.at < n)) throw new RangeError(`synapse at ${s.at} is not a compartment`);
    if (!(s.g >= 0)) throw new RangeError('a synaptic conductance is >= 0');
    b[s.at] += s.g; d[s.at] += s.g * s.E;
  }
  // Thomas algorithm (the matrix is strictly diagonally dominant, so no pivoting is needed)
  const cp = new Array(n); const dp = new Array(n);
  cp[0] = c[0] / b[0]; dp[0] = d[0] / b[0];
  for (let i = 1; i < n; i += 1) { const m = b[i] - a[i] * cp[i - 1]; cp[i] = c[i] / m; dp[i] = (d[i] - a[i] * dp[i - 1]) / m; }
  const V = new Array(n); V[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i -= 1) V[i] = dp[i] - cp[i] * V[i + 1];
  return V;
}

/** Decay per compartment and length constant (in compartments) of the infinite chain. */
export function chainLambda({ gL = 1, ga = 25 } = {}) {
  positive('gL', gL); positive('ga', ga);
  const k = Math.acosh(1 + gL / (2 * ga));
  return { factor: Math.exp(-k), L: 1 / k };
}

/** Share of the soma's depolarisation that survives inhibition at compartment `at`. */
export function shuntShare(n, at, { gL = 1, ga = 25, EL = -70, exc, inh }) {
  const u0 = chain(n, { gL, ga, EL, syn: [exc] })[0] - EL;
  const u1 = chain(n, { gL, ga, EL, syn: [exc, { ...inh, at }] })[0] - EL;
  return u1 / u0;
}
