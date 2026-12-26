/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c16 "Reaching, hearing and speaking": the computations its films need
 * beyond js/core/cmrb/motor.js and audio.js (Chapter 12, sections A to Q; docs/rebuild/cmrb-study/phase3/ch12.md). Every one is
 * a toy of ours (the book prints no equation for any of them), labelled so on screen:
 *
 *   resonance     the continuity illusion (ch12.K): one tone channel's resonance r, built by bottom-up energy b in the tone's
 *                 band and amplified by its own top-down feedback, which is modulatory (no drive without b):
 *                   dr/dt = -A r + b (1 - r)(1 + F r^2),  A = 4, F = 30, tone b = 1, noise b = 0.4, silence b = 0
 *                 heard when r >= theta = 0.5. From scratch the tone needs 0.44 to cross theta; once resonant, noise holds r
 *                 above theta for 0.52 (the longest noise that still gives continuity), silence for only 0.13; noise alone
 *                 settles at 0.13 and is never heard as the tone. Times are in the toy's own units.
 *   opponent ITD  two populations tuned to interaural time difference (ch12.O.1: an opponent code, not a map): right-preferring
 *                 R = 1 / (1 + e^(-itd/s)), left-preferring L = 1 - R, read as the balance (gR R - gL L)/(gR R + gL L); a weak
 *                 left population (gL < 1, as after a right parietal lesion, ch12.J) biases every reading to the right.
 *   toyNumeric    the alpha -> infinity VITE toy dx/dt = -g t x integrated by RK4, to check motor.js's closed form (ch12.E.2).
 *   flete         length and tension factorized (ch12.G.2): two opposed springs of stiffness a (pulling to +1) and b (to -1)
 *                 rest at x = (a - b)/(a + b) with stiffness K = a + b; any (x, K) is set by a = K(1 + x)/2, b = K(1 - x)/2,
 *                 and a load L deflects the rest point by L/K (co-contraction stiffens without moving).
 *   plates        NormNet's strip of plates (ch12.Q.1): plate k shifts by k/perOctave octave; the anchor picks the nearest plate,
 *                 so a voice is moved to the standard range within half a plate.
 *   orderCodes    item chunks against list chunks (ch12.N): an item code adds the items (order lost); a list code weights
 *                 them by an activity gradient over positions (order kept).
 *
 * Pure: no DOM, no clock, no randomness. Runs are cached.
 */

export const RES = Object.freeze({ A: 4, F: 30, tone: 1, noise: 0.4, silence: 0, theta: 0.5, dt: 1e-3 });
const cache = new Map();
const LIMIT = 64;
const remember = (key, v) => { if (cache.size >= LIMIT) cache.delete(cache.keys().next().value); cache.set(key, v); return v; };

const drive = (r, b, A, F) => -A * r + b * (1 - r) * (1 + F * r * r);

/**
 * The resonance through a sequence of inputs [[b, duration], ...] from r0, by RK4.
 * @param {Array<[number, number]>} seq @param {{A?: number, F?: number, dt?: number, r0?: number}} [o]
 * @returns {{t: Float64Array, r: Float64Array, dt: number, ends: number[]}} samples every dt; ends: the end time of each piece
 */
export function resonanceRun(seq, o = {}) {
  const { A = RES.A, F = RES.F, dt = RES.dt, r0 = 0 } = o;
  const key = JSON.stringify(['res', seq, A, F, dt, r0]);
  const hit = cache.get(key); if (hit) return hit;
  const steps = seq.map(([, d]) => Math.round(d / dt)); const n = steps.reduce((a, b) => a + b, 0);
  const t = new Float64Array(n + 1); const r = new Float64Array(n + 1); r[0] = r0;
  let k = 0; let x = r0; const ends = [];
  seq.forEach(([b], p) => {
    for (let s = 0; s < steps[p]; s += 1) {
      const k1 = drive(x, b, A, F); const k2 = drive(x + 0.5 * dt * k1, b, A, F); const k3 = drive(x + 0.5 * dt * k2, b, A, F); const k4 = drive(x + dt * k3, b, A, F);
      x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); k += 1; t[k] = k * dt; r[k] = x;
    }
    ends.push(k * dt);
  });
  return remember(key, Object.freeze({ t, r, dt, ends: Object.freeze(ends) }));
}

/** r at time t of a run (linear between samples, held at the ends). */
export function resonanceAt(run, t) {
  const last = run.r.length - 1; const x = Math.min(Math.max(t / run.dt, 0), last); const j = Math.min(Math.floor(x), Math.max(0, last - 1));
  return run.r[j] + (x - j) * ((run.r[j + 1] ?? run.r[j]) - run.r[j]);
}

/** First time at or after `from` when the run crosses `level` going `dir` ('down' | 'up'); null if it never does. */
export function crossing(run, level, dir = 'down', from = 0) {
  const j0 = Math.max(1, Math.ceil(from / run.dt));
  for (let j = j0; j < run.r.length; j += 1) {
    const a = run.r[j - 1]; const b = run.r[j];
    if (dir === 'down' ? (a >= level && b < level) : (a < level && b >= level)) return run.t[j - 1] + (run.dt * (a - level)) / (a - b);
  }
  return null;
}

/** The steady resonance under input b (the stable root reached from r0 by a long run). */
export function steady(b, r0 = 0, o = {}) {
  const run = resonanceRun([[b, 12]], { ...o, r0 }); return run.r[run.r.length - 1];
}

/** Time for the tone to lift r from r0 to `level` (null if it never does). */
export const buildTime = (level = RES.theta, r0 = 0, o = {}) => crossing(resonanceRun([[RES.tone, 6]], { ...o, r0 }), level, 'up');

/** How long input b holds a steady tone resonance above theta (the window a second tone has to arrive in). */
export function holdWindow(b, o = {}) {
  const top = steady(RES.tone, 0, o); const run = resonanceRun([[b, 6]], { ...o, r0: top });
  return crossing(run, o.theta ?? RES.theta, 'down');
}

/**
 * The three conditions of the continuity illusion, as heard in the toy: a tone (duration `lead`), then the middle interval
 * (noise or silence, duration `mid`), then a second tone or nothing (duration `tail`).
 * @param {{middle: 'noise'|'silence', second: boolean, lead?: number, mid: number, tail?: number}} c
 * @returns {{run: object, continuous: boolean, minMid: number, heardTone: boolean}} continuous: r never fell below theta
 *   between the first tone's end and the second tone's start (or, with no second tone, through the middle interval)
 */
export function continuity({ middle, second, lead = 1, mid, tail = 0.6 }, o = {}) {
  const b = middle === 'noise' ? RES.noise : RES.silence;
  const seq = [[RES.tone, lead], [b, mid], [second ? RES.tone : b, tail]];
  const run = resonanceRun(seq, o); const theta = o.theta ?? RES.theta;
  const a = Math.round(lead / run.dt); const z = Math.round((lead + mid) / run.dt);
  let minMid = Infinity; for (let j = a; j <= z; j += 1) minMid = Math.min(minMid, run.r[j]);
  return { run, continuous: minMid >= theta, minMid, heardTone: run.r[a] >= theta };
}

/**
 * Opponent ITD code: populations preferring right and left ITDs; balance in [-1, 1] (positive: to the right).
 * @param {number} itdMs interaural time difference in ms (positive: the right ear leads)
 * @param {{s?: number, gainL?: number, gainR?: number}} [o] s: tuning width (ms); gains of the two populations
 */
export function opponentITD(itdMs, { s = 0.15, gainL = 1, gainR = 1 } = {}) {
  const R = 1 / (1 + Math.exp(-itdMs / s)); const L = 1 - R;
  const balance = (gainR * R - gainL * L) / (gainR * R + gainL * L);
  return { R, L, balance };
}

/**
 * The alpha -> infinity toy dx/dt = -g t x, x(0) = D0, integrated by RK4: peak speed, its time, half and 98 percent times.
 * @param {number} g @param {{D0?: number, dt?: number, tEnd?: number}} [o]
 */
export function toyNumeric(g, { D0 = 1, dt = 1e-4, tEnd = 6 } = {}) {
  const key = JSON.stringify(['toy', g, D0, dt, tEnd]); const hit = cache.get(key); if (hit) return hit;
  const f = (t, x) => -g * t * x; let x = D0; let peak = 0; let tPeak = 0; let tHalf = null; let t98 = null; let fPrev = 0;
  const steps = Math.round(tEnd / dt);
  for (let k = 1; k <= steps; k += 1) {
    const t = (k - 1) * dt;
    const k1 = f(t, x); const k2 = f(t + dt / 2, x + (dt / 2) * k1); const k3 = f(t + dt / 2, x + (dt / 2) * k2); const k4 = f(t + dt, x + dt * k3);
    x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    const tk = k * dt; const v = g * tk * x; if (v > peak) { peak = v; tPeak = tk; }
    const fr = 1 - x / D0;
    if (tHalf === null && fr >= 0.5) tHalf = tk - dt + (dt * (0.5 - fPrev)) / (fr - fPrev);
    if (t98 === null && fr >= 0.98) t98 = tk - dt + (dt * (0.98 - fPrev)) / (fr - fPrev);
    fPrev = fr;
  }
  return remember(key, Object.freeze({ peak, tPeak, tHalf, t98, SR: tHalf / t98 }));
}

/** Two opposed springs: rest point and stiffness. @param {number} a @param {number} b */
export function flete(a, b) {
  if (!(a >= 0 && b >= 0 && a + b > 0)) throw new RangeError('stiffnesses must be non-negative and not both zero');
  return { x: (a - b) / (a + b), K: a + b };
}
/** The spring stiffnesses that set rest point x (|x| < 1) at stiffness K. */
export function fleteCommands(x, K) {
  if (!(Math.abs(x) < 1) || !(K > 0)) throw new RangeError('need |x| < 1 and K > 0');
  return { a: (K * (1 + x)) / 2, b: (K * (1 - x)) / 2 };
}
/** Rest point under an external load L (force toward +): solves a(1 - x) - b(1 + x) + L = 0 by bisection on [-3, 3]. */
export function fleteUnderLoad(a, b, L) {
  let lo = -3; let hi = 3; const F = (x) => a * (1 - x) - b * (1 + x) + L;
  for (let k = 0; k < 80; k += 1) { const m = 0.5 * (lo + hi); if (F(m) > 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}

/**
 * NormNet plates: plate k shifts by k/perOctave octave; the anchor frequency picks the plate whose shift is nearest to
 * log2(anchor/ref). @returns {{k: number, shift: number, residual: number}} residual = log2(anchor/ref) - shift (octaves)
 */
export function plateFor(anchor, { ref = 500, perOctave = 12 } = {}) {
  const want = Math.log2(anchor / ref); const k = Math.round(want * perOctave); const shift = k / perOctave;
  return { k, shift, residual: want - shift };
}
/** A voice's frequencies normalized by its anchor's plate: log2(f/ref) - shift. */
export const plateNormalize = (fs, anchor, o) => { const { shift } = plateFor(anchor, o); const ref = o?.ref ?? 500; return fs.map((f) => Math.log2(f / ref) - shift); };

/**
 * Item and list codes of a sequence of item indices over `size` items: the item code adds unit vectors (order lost); the list
 * code adds them weighted by the gradient w (one weight per position, order kept).
 */
export function orderCodes(seq, size, w) {
  const item = Array(size).fill(0); const list = Array(size).fill(0);
  seq.forEach((s, p) => { item[s] += 1; list[s] += w[p]; });
  return { item, list };
}
