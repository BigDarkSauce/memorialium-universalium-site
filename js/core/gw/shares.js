/**
 * One sender with many receivers (an outstar), and what its traces keep: sizes and shares (pure; for film w02 of the book gw).
 * Study: docs/rebuild/grossberg-study/10-WAVE1-SYNTHESIS.md, 1.5 and 2.1; the settings of the melody are those of check/g01d1.mjs.
 *
 *   sharesOf(z)                     each part divided by the sum of all; NaN when the sum is nought
 *   gapOf(p, q)                     the largest difference between two lists of shares
 *   fade(z, rates, t)               silence: each trace shrinks at its own rate (one number: the same rate for all)
 *   star(o)                         a sender drives n receivers: activities x, traces z, Heun's method
 *     o = { law: 'ratio' | 'free' | 'gated', a, b, u, v, theta, light(t), signal(t), x0, z0, T, h?, each?(t, x, z) }
 *     x' = -a x + b S (z, or its share under 'ratio') + theta light ;  z' = -u z + v S x, all of it times S under 'gated'
 *   ring(z, o)                      the tallest answer of each receiver to one pull of the sender, from rest
 *   melody(law, o?)                 a tune with a rest, learned by a row of outstars and played back: { play: [[t, loudness]], before, rest, ratio }
 *
 * Fair fading, one rate for every link of a sender, is a hypothesis of the theory. In 'ratio' a link must know the other links' traces.
 */
const pos = (v) => (v > 0 ? v : 0);
const total = (a) => a.reduce((p, q) => p + q, 0);
export const LAW_NAMES = Object.freeze(['ratio', 'free', 'gated']);

export function sharesOf(z) { const s = total(z); return z.map((v) => (s > 0 ? v / s : NaN)); }
export const gapOf = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i])));

export function fade(z, rates, t) {
  if (!(t >= 0)) throw new RangeError('fade needs a time of zero or more');
  return z.map((v, i) => v * Math.exp(-(Array.isArray(rates) ? rates[i] : rates) * t));
}

export function star({ law = 'free', a = 1, b = 1, u, v, theta, light = () => 0, signal = () => 0, x0, z0, T, h = 0.02, each }) {
  if (!LAW_NAMES.includes(law)) throw new RangeError(`no law "${law}"`);
  if (z0.length !== theta.length) throw new RangeError('one trace for each part of the picture');
  let x = x0 ? [...x0] : theta.map(() => 0); let z = [...z0];
  const rates = (t, X, Z) => {
    const S = signal(t); const I = light(t); const sum = law === 'ratio' ? total(Z) : 1;
    return [X.map((w, i) => -a * w + (b * S * Z[i]) / sum + theta[i] * I), Z.map((w, i) => (law === 'gated' ? S * (v * X[i] - u * w) : v * S * X[i] - u * w))];
  };
  each?.(0, x, z);
  for (let k = 0; k < Math.round(T / h); k += 1) {
    const [dx, dz] = rates(k * h, x, z); const X = x.map((w, i) => w + h * dx[i]); const Z = z.map((w, i) => w + h * dz[i]);
    const [ex, ez] = rates(k * h + h, X, Z);
    x = x.map((w, i) => w + (h / 2) * (dx[i] + ex[i])); z = z.map((w, i) => w + (h / 2) * (dz[i] + ez[i])); each?.(k * h + h, x, z);
  }
  return { x, z };
}

/** One pull: the sender's signal stands at `S` for `len` units; nobody corrects the answer. */
export function ring(z, { law = 'free', a = 1, b = 0.2, u = 0.05, v = 0.5, S = 1, len = 1, T = 3 } = {}) {
  const peak = z.map(() => 0);
  star({ law, a, b, u, v, theta: z.map(() => 0), signal: (t) => (t < len ? S : 0), z0: z, T, each: (_, x) => x.forEach((w, i) => { peak[i] = Math.max(peak[i], w); }) });
  return peak;
}

// ---- a tune with a rest ------------------------------------------------------------------------------------------------------------------
/** The tune: a spot of light running to and fro over four places for `len` units, dark between rest[0] and rest[1]; a row of outstars, one every `step`. */
export const TUNE = Object.freeze({ len: 8, places: 4, rest: Object.freeze([3, 5]), step: 0.5, trials: 12, a: 6, b: 1, u: 0.02, gate: 20, v: 2, h: 0.01, z0: 0.05, top: 1.5, thresholds: Object.freeze([0.2, 0.05]), decay: 10, pulse: 0.2 });
export const tuneAt = (t, places = TUNE.places) => sharesOf(Array.from({ length: places }, (_, i) => 0.03 + Math.exp(-(((i - 1.5 - 1.5 * Math.sin((2 * Math.PI * t) / 6)) / 0.7) ** 2))));
export const litAtTime = (t, o = TUNE) => (t >= 0 && t < o.len && !(t > o.rest[0] && t < o.rest[1]) ? 1 : 0);

/** The signal of one outstar of the row: a short pulse through two leaky cells, each with its threshold, its highest value set to `top`. */
function rowSignal(o, m) {
  const s = new Float64Array(m); const rate = o.decay / o.step; const k = 1 - Math.exp(-rate * o.h); let p = 0; let q = 0;
  for (let i = 0; i < m; i += 1) { s[i] = pos(q - o.thresholds[1]); const drive = i * o.h < o.pulse * o.step - 1e-12 ? 1 : 0; q += k * (pos(p - o.thresholds[0]) - q); p += k * (drive - p); }
  const high = Math.max(...s); return s.map((w) => (w * o.top) / high);
}

export function melody(law, settings = {}) {
  if (!LAW_NAMES.includes(law)) throw new RangeError(`no law "${law}"`);
  const o = { ...TUNE, ...settings }; const row = Math.ceil(o.len / o.step - 1e-9); const steps = Math.round((o.len + 2) / o.h); const sig = rowSignal(o, steps);
  const z = Array.from({ length: row }, () => new Float64Array(o.places).fill(o.z0)); const play = [];
  const film = Array.from({ length: steps }, (_, q) => (litAtTime(q * o.h, o) ? tuneAt(q * o.h, o.places) : null));
  for (let trial = 0; trial <= o.trials; trial += 1) {
    const recall = trial === o.trials; const x = Array.from({ length: row }, () => new Float64Array(o.places));
    for (let q = 0; q < steps; q += 1) {
      if (recall) play.push([q * o.h, x.reduce((p, g) => p + total([...g]), 0)]);
      for (let k = 0; k < row; k += 1) {
        const late = q - Math.round((k * o.step) / o.h); const S = late >= 0 ? sig[late] : 0; const sum = law === 'ratio' ? total([...z[k]]) : 1; const loss = law === 'gated' ? o.u * o.gate * S : o.u;
        for (let i = 0; i < o.places; i += 1) {
          const now = x[k][i]; const push = S > 0 ? (o.b * S * z[k][i]) / sum : 0;
          z[k][i] += o.h * (o.v * S * now - loss * z[k][i]);
          x[k][i] = now + o.h * (push - o.a * now + (recall || !film[q] ? 0 : o.a * film[q][i]));
        }
      }
    }
  }
  const mean = (from, to) => { const part = play.filter(([t]) => t > from && t < to); return total(part.map((p) => p[1])) / part.length; };
  const before = mean(1, o.rest[0] - 0.2); const rest = mean(o.rest[0] + 0.8, o.rest[1]);
  return { play, before, rest, ratio: rest / before };
}
