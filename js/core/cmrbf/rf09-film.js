/**
 * Station rf09 (book cmrbf, "Energy, Lyapunov functions and the Cohen-Grossberg theorem"): the computations its films need
 * on top of lyapunov.js (read only), all pure: no DOM, no random source, no clock.
 *
 *   SHUNT, shunt(c)               the plan's three-unit shunting network in Cohen-Grossberg form (a = x, b = 1 − x + I, d sigmoid)
 *   ML, mlSpec(alpha, beta)       May-Leonard's ring in Cohen-Grossberg form, and its symmetrised partner
 *   cgRun(spec, x0, { dt, T })    RK4 run of the Cohen-Grossberg field
 *   brokenRun(c12, c21, o)        the hold: the network with c₁₂ and c₂₁ set, V checked every `every` steps (rises out of checks)
 *   split(c)                      c = S + A: the symmetric part (c + cᵀ)/2 and the antisymmetric part (c − cᵀ)/2
 *   rateGap(spec, x)              dV/dt measured along the field minus the derived −Σ aᵢ dᵢ′ [bᵢ − Σ cᵢₖ dₖ]²
 *   brackets(spec, x)             bᵢ − Σ cᵢₖ dₖ for each unit (zero for a unit at balance, negative for a silenced one)
 *   mlLog(o), mlPlain(o)          May-Leonard to a long time, in ln-variables and in plain numbers: the smallest activity reached
 *                                 and the first unit's crossings of 0.9 (the capture test)
 *   cubeRun(T, dt)                x′ = −x³ from 1, with the closed form 1/√(1 + 2t)
 */
import { rk4 } from './ode.js';
import { cohenGrossberg, cgV, cgRate, vRises } from './lyapunov.js';

/** @typedef {number[]} Vec */

export const INPUT = Object.freeze([0.2, 0.1, 0.3]);
export const C3 = Object.freeze([[0.5, 1, 1.5], [1, 0.5, 1], [1.5, 1, 0.5]].map((r) => Object.freeze(r)));
export const sig = (x) => (x * x) / (0.25 + x * x);
export const sigP = (x) => (0.5 * x) / (0.25 + x * x) ** 2;
/** The plan's shunting network with interaction matrix c. @param {number[][]} c */
export const shunt = (c) => ({ a: (x) => x, b: (x, i) => 1 - x + INPUT[i], c, d: (x) => sig(x), dp: (x) => sigP(x) });
export const SHUNT = shunt(C3);
/** May-Leonard: aᵢ = xᵢ, bᵢ = 1 − xᵢ, d = x, cᵢ,ᵢ₊₁ = α, cᵢ,ᵢ₊₂ = β. */
export const mlSpec = (alpha, beta) => ({ a: (x) => x, b: () => 1, c: [[1, alpha, beta], [beta, 1, alpha], [alpha, beta, 1]], d: (x) => x, dp: () => 1 });
export const ML = mlSpec(0.8, 1.3);
export const ML_SYM = mlSpec(1.05, 1.05);

/** @param {object} spec @param {Vec} x0 @param {{ dt: number, T: number }} o */
export const cgRun = (spec, x0, o) => { const f = cohenGrossberg(spec); return rk4((t, x) => f(x), x0, o); };

/** c with c₁₂ and c₂₁ replaced (units counted from 1). */
export function withPair(c, c12, c21) {
  const m = c.map((r) => r.slice()); m[0][1] = c12; m[1][0] = c21; return m;
}
const BROKEN = new Map();
/**
 * The hold's run: the plan's network with c₁₂ and c₂₁ set, from (0.4, 0.5, 0.3), RK4 dt 0.01 to T, V checked every 100 steps.
 * Cached (64 states); c12 = 0.2, c21 = 1.8 rises in 37 of 100 checks, c12 = c21 = 1 in 0.
 * @returns {{ c12: number, c21: number, checks: number, rises: number, values: number[], end: Vec, pts: Vec[] }}
 */
export function brokenRun(c12, c21, { T = 100, every = 100 } = {}) {
  const key = `${c12}|${c21}|${T}|${every}`; const hit = BROKEN.get(key); if (hit) return hit;
  const spec = shunt(withPair(C3, c12, c21)); const run = cgRun(spec, [0.4, 0.5, 0.3], { dt: 0.01, T });
  const r = vRises(run, (x) => cgV(spec, x), { every });
  const pts = []; for (let i = 0; i < run.length; i += every) pts.push(run[i].x);
  const out = Object.freeze({ c12, c21, checks: r.checks, rises: r.rises, values: Object.freeze(r.values), end: run.at(-1).x, pts: Object.freeze(pts) });
  if (BROKEN.size >= 64) BROKEN.delete(BROKEN.keys().next().value);
  BROKEN.set(key, out); return out;
}

/** c = S + A with S = (c + cᵀ)/2 and A = (c − cᵀ)/2. @param {number[][]} c */
export function split(c) {
  const S = c.map((r, i) => r.map((v, k) => (v + c[k][i]) / 2)); const A = c.map((r, i) => r.map((v, k) => (v - c[k][i]) / 2));
  return { S, A };
}
/** Unit i's bracket bᵢ(xᵢ) − Σₖ cᵢₖ dₖ(xₖ). */
export function brackets(spec, x) {
  const dk = x.map((v, k) => spec.d(v, k));
  return x.map((v, i) => spec.b(v, i) - spec.c[i].reduce((s, cik, k) => s + cik * dk[k], 0));
}
/** dV/dt measured by a centred difference along the field (V by quadrature with N panels) minus the derived rate cgRate. */
export function rateGap(spec, x, { h = 1e-5, N = 4000 } = {}) {
  const f = cohenGrossberg(spec)(x);
  const xp = x.map((v, i) => v + h * f[i]); const xm = x.map((v, i) => v - h * f[i]);
  return (cgV(spec, xp, { N }) - cgV(spec, xm, { N })) / (2 * h) - cgRate(spec, x);
}

/**
 * May-Leonard in ln-variables uᵢ = ln xᵢ: uᵢ′ = 1 − xᵢ − α xᵢ₊₁ − β xᵢ₊₂ with x = eᵘ. Returns the smallest u reached and the
 * times the first unit rises through 0.9.
 */
export function mlLog({ alpha = 0.8, beta = 1.3, x0 = [0.5, 0.3, 0.2], dt = 0.01, T, keep = 0 }) {
  const f = (t, u) => { const x = u.map(Math.exp); return [0, 1, 2].map((i) => 1 - x[i] - alpha * x[(i + 1) % 3] - beta * x[(i + 2) % 3]); };
  return longRun(f, x0.map(Math.log), dt, T, (s) => s.map(Math.exp), (s) => Math.min(...s), keep, (s) => s.slice());
}
/** The same ring in plain numbers; the smallest activity reached (as a natural log, so that 0 reads −Infinity). */
export function mlPlain({ alpha = 0.8, beta = 1.3, x0 = [0.5, 0.3, 0.2], dt = 0.01, T, keep = 0 }) {
  const f = (t, x) => [0, 1, 2].map((i) => x[i] * (1 - x[i] - alpha * x[(i + 1) % 3] - beta * x[(i + 2) % 3]));
  return longRun(f, x0, dt, T, (s) => s, (s) => Math.log(Math.min(...s)), keep, (s) => s.map(Math.log));
}
/** keep > 0: every keep steps the natural logs of the three activities are kept as [t, ln x₁, ln x₂, ln x₃]. */
function longRun(f, s0, dt, T, toX, lowOf, keep = 0, lnOf = (s) => s) {
  const n = Math.round(T / dt); let s = s0.slice(); let low = lowOf(s); let lowAt = 0; const crossings = []; let prev = toX(s)[0]; const samples = keep ? [[0, ...lnOf(s)]] : [];
  const h = dt / 2;
  for (let k = 1; k <= n; k += 1) {
    const t = (k - 1) * dt;
    const k1 = f(t, s); const k2 = f(t + h, s.map((v, i) => v + h * k1[i])); const k3 = f(t + h, s.map((v, i) => v + h * k2[i])); const k4 = f(t + dt, s.map((v, i) => v + dt * k3[i]));
    s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    const lo = lowOf(s); if (lo < low) { low = lo; lowAt = k * dt; }
    const x0 = toX(s)[0]; if (prev < 0.9 && x0 >= 0.9) crossings.push(k * dt); prev = x0;
    if (keep && k % keep === 0) samples.push([k * dt, ...lnOf(s)]);
  }
  return Object.freeze({ end: toX(s), low, lowAt, crossings: Object.freeze(crossings), samples: Object.freeze(samples) });
}

/** x′ = −x³ from 1 by RK4, and the closed form x = 1/√(1 + 2t). */
export function cubeRun(T = 10, dt = 0.001) {
  const run = rk4((t, x) => [-(x[0] ** 3)], [1], { dt, T });
  return { run, exact: (t) => 1 / Math.sqrt(1 + 2 * t) };
}
