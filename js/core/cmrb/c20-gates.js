/**
 * Station c20 of Conscious Mind, Resonant Brain (book `cmrb`), Chapter 15: the toys its films compute beyond
 * js/core/cmrb/timing.js (which holds the book's spectral timing laws, the SNc filter, START's window, nSTART consolidation and
 * the Gated Pacemaker). The book prints no equations for any of these circuits, so every form and number here is [ours] and is
 * labelled so on screen.
 *
 *   cerebellum   timed Purkinje gate over the deep nuclei, intact or with the cerebellar cortex ablated (ch15.J.2, ch15.M.1)
 *   staircase    a tipping-bucket saccade generator: charge, burst, shutdown, rest; a held input repeats it (ch15.P.3)
 *   pathways     direct (GO) and indirect (STOP) basal ganglia pathways setting a thalamic gate (ch15.Q.3)
 *   calciumWave  discrete calcium units recruited in sequence, summed into a graded wave (ch15.O.1)
 *   crib         trials until a learned pose-to-place association lets the student look ahead of the glint (ch15.R.3)
 *   heldStepRK4  the held-step activation law integrated step by step, against which the closed form is checked (ch15.D.1)
 *   gateRK4      the habituative gate under a constant signal, integrated, against y* = C/(C + D f) (ch15.D.2)
 *   zRK4         gated steepest descent under a constant sampling signal, integrated, against the exact pulse law (ch15.E.1)
 *
 * Pure: no DOM, no clock, no randomness; fixed-step RK4 with the step passed in; runs cached by their arguments.
 */
import { train, valueAt, PARAMS } from './timing.js';

const cache = new Map();
function cached(key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size >= 64) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}
const pos = (w) => Math.max(0, w);

/** Fixed-step RK4 for a scalar law dv/dt = g(t, v) from v0 over [0, T]; returns v(T). */
function rk4Scalar(g, v0, T, dt) {
  const steps = Math.round(T / dt); let v = v0; let t = 0;
  for (let k = 0; k < steps; k++) {
    const k1 = g(t, v); const k2 = g(t + dt / 2, v + (dt / 2) * k1);
    const k3 = g(t + dt / 2, v + (dt / 2) * k2); const k4 = g(t + dt, v + dt * k3);
    v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += dt;
  }
  return v;
}

/**
 * The activation law dx/dt = r[-A x + (1 - B x) I] integrated from x(0) = 0 to time t (RK4, step dt).
 * @param {number} t @param {number} r @param {{ A?: number, B?: number, I?: number, dt?: number }} [o] @returns {number}
 */
export function heldStepRK4(t, r, { A = PARAMS.A, B = PARAMS.B, I = PARAMS.I, dt = 1e-3 } = {}) {
  return rk4Scalar((_, x) => r * (-A * x + (1 - B * x) * I), 0, t, dt);
}

/**
 * The gate dy/dt = C(1 - y) - D f y under a constant signal f, integrated from y0 over T (RK4).
 * @param {number} f @param {{ C?: number, D?: number, y0?: number, T?: number, dt?: number }} [o] @returns {number}
 */
export function gateRK4(f, { C = PARAMS.C, D = PARAMS.D, y0 = 1, T = 50, dt = 1e-3 } = {}) {
  return rk4Scalar((_, y) => C * (1 - y) - D * f * y, y0, T, dt);
}

/**
 * Gated steepest descent dz/dt = E g (-z + I_US) with a constant sampling signal g over a US of duration dur (RK4).
 * @param {number} g @param {number} dur @param {{ E?: number, Ius?: number, z0?: number, dt?: number }} [o] @returns {number}
 */
export function zRK4(g, dur, { E = PARAMS.E, Ius = PARAMS.Ius, z0 = 0, dt = 1e-4 } = {}) {
  return rk4Scalar((_, z) => E * g * (Ius - z), z0, dur, dt);
}

// --- the cerebellar gate (ch15.J, ch15.M.1) [toy, ours] ---------------------------------------------------------------------

/**
 * Our toy of the cerebellar timing gate. The CS (held from t = 0) drives the deep nuclei through a learned gain and the
 * Purkinje cells, which inhibit the nuclei tonically; LTD at the parallel fibre synapses active at the US makes the Purkinje
 * activity dip around the ISI. We take the dip from the spectral sum R(t) trained at that ISI (timing.js train): Purkinje
 * P(t) = 1 - R(t)/R_peak. The nuclei integrate their disinhibited drive: tau dn/dt = -n + gain [1 - P(t)] while the
 * cortex is intact; with the cerebellar cortex ablated there is no Purkinje inhibition at all (P = 0), so the nuclei follow
 * the gain from the start. Returns the response onset (n first reaches half its peak), its peak time and value.
 * [ours] gain 1, tau 0.05 s, dt 0.001, run 8 s (timing.js PARAMS for the spectrum).
 * @param {{ isi: number, ablated?: boolean, gain?: number, tau?: number }} o
 * @returns {{ onset: number, peak: number, amp: number, n: Float64Array, dt: number }}
 */
export function cerebellum({ isi, ablated = false, gain = 1, tau = 0.05 }) {
  return cached(JSON.stringify(['cb', isi, ablated, gain, tau]), () => {
    const run = train({ isis: [isi] }); const { dt } = run; const steps = run.R.length - 1;
    const drive = (t) => gain * (ablated ? 1 : valueAt(run, 'R', t) / run.amp);
    const n = new Float64Array(steps + 1); let v = 0;
    for (let k = 0; k < steps; k++) {
      const t = k * dt; const g = (tt, x) => (-x + drive(tt)) / tau;
      const k1 = g(t, v); const k2 = g(t + dt / 2, v + (dt / 2) * k1); const k3 = g(t + dt / 2, v + (dt / 2) * k2); const k4 = g(t + dt, v + dt * k3);
      n[k] = v; v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    n[steps] = v;
    let amp = -Infinity; let kb = 0; for (let k = 0; k <= steps; k++) if (n[k] > amp) { amp = n[k]; kb = k; }
    let ko = 0; while (ko < kb && n[ko] < amp / 2) ko++;
    const onset = ko === 0 ? 0 : (ko - 1 + (amp / 2 - n[ko - 1]) / (n[ko] - n[ko - 1])) * dt;
    // An ablated response is flat after it rises: its "peak" is where it first comes within 0.1 % of its plateau.
    let kp = kb; if (ablated) { kp = 0; while (kp < steps && n[kp] < 0.999 * amp) kp++; }
    return { onset, peak: kp * dt, amp, n, dt };
  });
}

// --- the saccade staircase (ch15.P.3) [toy, ours] -----------------------------------------------------------------------------

/**
 * A tipping-bucket toy of FOVEATE's four phases. Long lead burst neurons charge from the collicular input u with a leak:
 * dL/dt = u - k L (rest while L < theta: the omnipause neurons still silence the burst neurons). When L reaches theta the
 * omnipause cells switch off, the burst neurons fire for a fixed burst time b and move the eye by one step s; the inhibitory
 * burst neurons then reset L to 0 (shutdown) and the cycle restarts while the input stays on. Closed form of the charge time:
 * L(t) = (u/k)(1 - e^{-k t}) reaches theta at t* = -(1/k) ln(1 - k theta / u), which exists only if u > k theta.
 * [ours] k = 2 per s, theta = 0.5, b = 0.05 s, s = 10 degrees, dt = 0.0005 s.
 * @param {{ u: number, T: number, k?: number, theta?: number, b?: number, s?: number, dt?: number }} o
 * @returns {{ charge: number, period: number, count: number, countStep: number, onsets: number[], eye: (t: number) => number }}
 *   charge = t* (Infinity if never), count = saccades within T by the closed form, countStep = by stepping the charge law
 */
export function staircase({ u, T, k = 2, theta = 0.5, b = 0.05, s = 10, dt = 0.0005 }) {
  return cached(JSON.stringify(['sc', u, T, k, theta, b, s, dt]), () => {
    const charge = u > k * theta ? -Math.log(1 - (k * theta) / u) / k : Infinity;
    const period = charge + b;
    const count = Number.isFinite(charge) ? Math.floor((T - charge) / period) + (T >= charge ? 1 : 0) : 0;
    // Stepped: integrate L, fire, hold the burst, reset.
    const onsets = []; let L = 0; let burstLeft = 0; let t = 0;
    const steps = Math.round(T / dt);
    for (let j = 0; j < steps; j++) {
      if (burstLeft > 0) { burstLeft -= dt; if (burstLeft <= 1e-12) { burstLeft = 0; L = 0; } t += dt; continue; }
      const f = (x) => u - k * x;
      const k1 = f(L); const k2 = f(L + (dt / 2) * k1); const k3 = f(L + (dt / 2) * k2); const k4 = f(L + dt * k3);
      L += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); t += dt;
      if (L >= theta) { onsets.push(t); burstLeft = b; }
    }
    const eye = (tt) => {
      let e = 0;
      for (const o of onsets) { if (tt >= o + b) e += s; else if (tt > o) e += (s * (tt - o)) / b; }
      return e;
    };
    return { charge, period, count, countStep: onsets.length, onsets, eye };
  });
}

// --- direct and indirect pathways (ch15.Q.3) [toy, ours] ----------------------------------------------------------------------

/**
 * Our toy of basal ganglia gating. Striatal direct (GO) activity d, boosted by dopamine through D1 receptors (1 + d1), and
 * indirect (STOP) activity i, damped by dopamine through D2 receptors (1 - d2), set the pallidal and thalamic levels:
 *   GPe = [1 - i(1 - d2)]^+,  GPi = [1 - d(1 + d1) + (1 - GPe) - a]^+,  thalamus = [1 - GPi]^+
 * where a is extra inhibition of GPi from an enlarged nucleus accumbens. The gate is open when thalamus > 1/2.
 * GO alone opens the gate; STOP (with no GO) keeps it shut; extra accumbens inhibition a can hold it open against STOP.
 * @param {{ d: number, i: number, d1?: number, d2?: number, a?: number }} o
 * @returns {{ GPe: number, GPi: number, thalamus: number, open: boolean }}
 */
export function pathways({ d, i, d1 = 0, d2 = 0, a = 0 }) {
  const GPe = pos(1 - i * (1 - d2));
  const GPi = pos(1 - d * (1 + d1) + (1 - GPe) - a);
  const thalamus = pos(1 - GPi);
  return { GPe, GPi, thalamus, open: thalamus > 0.5 };
}

// --- an ancient calcium spectrum (ch15.O.1) [toy, ours] ----------------------------------------------------------------------

/**
 * Our toy of HeLa calcium units: m discrete units, unit j releasing at delay j·spacing with a local pulse
 * u(t) = (t/tau) e^{1 - t/tau} (height 1 at t = tau); the global signal is their sum. Recruiting more units grades the
 * amplitude, and the summed wave travels with the recruitment. Returns the sum sampled every dt, its peak and peak time.
 * [ours] spacing 0.1 s, tau 0.15 s, dt 0.001 s, run to (m - 1)·spacing + 8 tau.
 * @param {{ m: number, spacing?: number, tau?: number, dt?: number }} o
 * @returns {{ peak: number, at: number, sum: Float64Array, dt: number, unit: (t: number) => number }}
 */
export function calciumWave({ m, spacing = 0.1, tau = 0.15, dt = 0.001 }) {
  return cached(JSON.stringify(['ca', m, spacing, tau, dt]), () => {
    const unit = (t) => (t <= 0 ? 0 : (t / tau) * Math.exp(1 - t / tau));
    const T = (m - 1) * spacing + 8 * tau; const steps = Math.round(T / dt);
    const sum = new Float64Array(steps + 1); let peak = 0; let at = 0;
    for (let k = 0; k <= steps; k++) {
      let v = 0; for (let j = 0; j < m; j++) v += unit(k * dt - j * spacing);
      sum[k] = v; if (v > peak) { peak = v; at = k * dt; }
    }
    return { peak, at, sum, dt, unit };
  });
}

// --- CRIB: learning where the teacher looks (ch15.R.3) [toy, ours] ------------------------------------------------------------

/**
 * Our toy of the pose-to-place association: on each trial the glint teaches the association z by the outstar step
 * z <- z + eps (1 - z) (gated steepest descent for one unit of sampling); the student looks ahead of the glint once z > theta.
 * Closed form: z_k = 1 - (1 - eps)^k, so the first such trial is the least k with (1 - eps)^k < 1 - theta.
 * @param {{ eps: number, theta?: number, max?: number }} o
 * @returns {{ trials: number, z: number[] }} z after each trial up to and including the first look-ahead trial
 */
export function crib({ eps, theta = 0.8, max = 1000 }) {
  const z = []; let v = 0;
  for (let k = 1; k <= max; k++) { v += eps * (1 - v); z.push(v); if (v > theta) return { trials: k, z }; }
  return { trials: Infinity, z };
}

// --- delay and trace procedures (ch15.B) ---------------------------------------------------------------------------------------

/**
 * A conditioning trial by its timing: the CS lasts `cs` seconds from 0, the US starts at the ISI. If the CS is still on at US
 * onset (cs >= isi) the procedure is delay conditioning; otherwise it is trace conditioning, with a stimulus-free trace interval
 * isi - cs that the hippocampus has to bridge (ch15.B.1-2).
 * @param {{ cs: number, isi: number }} o seconds @returns {{ gap: number, trace: boolean }}
 */
export function procedure({ cs, isi }) {
  if (!(cs > 0) || !(isi > 0)) throw new RangeError('cs and isi must be positive');
  const gap = Math.max(0, isi - cs);
  return { gap, trace: gap > 0 };
}
