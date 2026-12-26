/**
 * The habituative transmitter gate (medium-term memory) of Conscious Mind, Resonant Brain: Chapter 2 (the MTM law, Figure
 * 2.11) and Chapter 13 (Figures 13.26-13.28, the "Minor Mathematical Miracle" and the overshoot-habituation-undershoot time
 * course). A transmitter y is produced toward its maximum B at rate A and used up by the signal S it gates:
 *
 *     dy/dt = A(B - y) - S y,     gated output T = S y.
 *
 * Derivation, one step at a time (phase3/ch13.md, ch13.N.2): set dy/dt = 0; AB - Ay - Sy = 0; (A + S) y = AB;
 * y* = AB/(A + S); multiply by S: T* = ABS/(A + S), which rises with S (dT/dS = A²B/(A + S)² > 0) though y* falls.
 * For constant S the law is linear in y, so y(t) = y* + (y0 - y*) e^{-(A + S) t} exactly.
 *
 * Pure: no DOM, no clock, no randomness. Numbers in the tests (A = B = 1, S stepping 1 -> 3 -> 1) are the book's own
 * illustrative choice as worked in the synthesis; any other parameter set a film uses is [ours] and labelled so on screen.
 */

const CACHE_LIMIT = 64;
const trajectoryCache = new Map();

function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}
function nonNegative(name, v) {
  if (!Number.isFinite(v) || v < 0) throw new RangeError(`${name} must be a non-negative number (got ${v})`);
}
function checkRates({ A, B }) {
  positive('A (transmitter recovery rate)', A);
  positive('B (transmitter maximum)', B);
}

/**
 * Equilibrium of the gate under a constant signal.
 * @param {number} S signal (>= 0)
 * @param {{A: number, B: number}} p recovery rate A and maximum B
 * @returns {{y: number, T: number}} y* = AB/(A + S), T* = ABS/(A + S)
 */
export function steady(S, p) {
  nonNegative('S (signal)', S);
  checkRates(p);
  const y = (p.A * p.B) / (p.A + S);
  return { y, T: S * y };
}

/**
 * The four values printed on Figure 13.28 for a step S0 -> S1 and back.
 * @param {number} S0 signal before the step
 * @param {number} S1 signal after the step
 * @param {{A: number, B: number}} p
 * @returns {{before: number, overshoot: number, habituated: number, undershoot: number, recovered: number,
 *   rateUp: number, rateDown: number}} T at each landmark and the relaxation rates A + S1, A + S0
 */
export function step(S0, S1, p) {
  const lo = steady(S0, p);
  const hi = steady(S1, p);
  return {
    before: lo.T,
    overshoot: S1 * lo.y,
    habituated: hi.T,
    undershoot: S0 * hi.y,
    recovered: lo.T,
    rateUp: p.A + S1,
    rateDown: p.A + S0,
  };
}

/**
 * Exact transmitter level t time units after the signal became the constant S, starting from y0.
 * @param {number} t time since the signal changed (>= 0)
 * @param {number} S constant signal
 * @param {number} y0 transmitter at the change
 * @param {{A: number, B: number}} p
 * @returns {number} y(t) = y* + (y0 - y*) e^{-(A + S) t}
 */
export function yAt(t, S, y0, p) {
  nonNegative('t', t);
  const { y } = steady(S, p);
  return y + (y0 - y) * Math.exp(-(p.A + S) * t);
}

/**
 * Exact gated output t time units after the signal became S: S·y(t).
 * @param {number} t @param {number} S @param {number} y0 @param {{A: number, B: number}} p
 * @returns {number}
 */
export function outputAt(t, S, y0, p) {
  return S * yAt(t, S, y0, p);
}

function signalAt(schedule, t, eps) {
  let S = schedule[0][1];
  for (const [tb, v] of schedule) if (t >= tb - eps) S = v; else break;
  return S;
}

function checkSchedule(schedule) {
  if (!Array.isArray(schedule) || schedule.length === 0) throw new RangeError('schedule is a non-empty list of [time, signal]');
  let last = -Infinity;
  for (const pair of schedule) {
    if (!Array.isArray(pair) || pair.length !== 2) throw new RangeError('each schedule entry is [time, signal]');
    if (!(pair[0] > last) && last !== -Infinity) throw new RangeError('schedule times must increase');
    nonNegative('schedule signal', pair[1]);
    last = pair[0];
  }
}

/**
 * Integrates the gate by fixed-step RK4 under a piecewise-constant signal (held over each step). Results are cached by
 * arguments, so a film may call it every frame.
 * @param {Array<[number, number]>} schedule [[t0, S0], [t1, S1], ...] with increasing times; S holds until the next time
 * @param {{A: number, B: number, dt: number, T: number, y0?: number}} opts step dt, duration T; y0 defaults to the
 *   equilibrium of the first signal
 * @returns {{t: Float64Array, S: Float64Array, y: Float64Array, T: Float64Array, dt: number}} samples at k·dt
 */
export function trajectory(schedule, opts) {
  const { A, B, dt, T, y0 } = opts;
  const key = JSON.stringify([schedule, A, B, dt, T, y0 ?? null]);
  const hit = trajectoryCache.get(key);
  if (hit) return hit;
  checkRates({ A, B });
  positive('dt', dt);
  positive('T (duration)', T);
  checkSchedule(schedule);
  const n = Math.round(T / dt) + 1;
  const out = { t: new Float64Array(n), S: new Float64Array(n), y: new Float64Array(n), T: new Float64Array(n), dt };
  const eps = dt * 1e-9;
  let y = y0 ?? steady(schedule[0][1], { A, B }).y;
  for (let k = 0; k < n; k += 1) {
    const t = k * dt;
    const S = signalAt(schedule, t, eps);
    out.t[k] = t; out.S[k] = S; out.y[k] = y; out.T[k] = S * y;
    const d = (v) => A * (B - v) - S * v;
    const k1 = d(y); const k2 = d(y + 0.5 * dt * k1); const k3 = d(y + 0.5 * dt * k2); const k4 = d(y + dt * k3);
    y += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  if (trajectoryCache.size >= CACHE_LIMIT) trajectoryCache.delete(trajectoryCache.keys().next().value);
  trajectoryCache.set(key, Object.freeze(out));
  return out;
}

/**
 * Linear interpolation of one series of a trajectory (or a dipole simulation) at time t, clamped to its span.
 * @param {{t: Float64Array, dt: number}} tr result of trajectory()
 * @param {string} key series name ('S', 'y', 'T', ...)
 * @param {number} t time
 * @returns {number}
 */
export function sampleAt(tr, key, t) {
  const series = tr[key];
  if (!series) throw new RangeError(`no series ${key}`);
  const last = series.length - 1;
  const u = Math.min(Math.max(t / tr.dt, 0), last);
  const i = Math.min(Math.floor(u + 1e-9), last);
  const frac = u - i;
  if (i >= last || frac <= 1e-9) return series[i];
  return series[i] + (series[i + 1] - series[i]) * frac;
}
