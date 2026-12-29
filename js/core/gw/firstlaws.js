/**
 * The two first laws of embedding fields, each term removable (pure): what a cell does and what a link remembers, derived in 1967 to 1971 from
 * saying A and then B. Study: docs/rebuild/grossberg-study/phase3/p1969a.md C and D (equations 1, 4, 7, 8), p1967a.md B, p1971a.md E.
 *
 *   dxA/dt = -alpha xA + IA                                  a strike is a short pulse, scaled so that a strike at rest lifts x to 1
 *   dxB/dt = -alpha xB + IB + b xA(t - tau) z                 the signal is multiplied by the link's strength on arrival; b is `pass`
 *   dz/dt  = -u z + c xA(t - tau) xB                          the past of A times the present of B, at the arrowhead
 *
 *   run({ a: [strike times], b: [strike times], z0, until, hold, ...PARAMS overrides, drop }) -> { dt, xA, xB, z, at(t) -> { xA, xB, z, came } }
 *   hold: z does not change (its action is studied alone). drop: 'fade' (no -alpha x), 'gate' (the signal passes without z), 'sender' or
 *   'receiver' (the growth looks at one factor only). Steps are exact for the linear part, inputs averaged over a step.
 */
export const PARAMS = Object.freeze({ alpha: 0.5, tau: 1, pass: 1, c: 0.2, u: 0.02, len: 0.2, dt: 0.01 });
export const DROPS = Object.freeze(['fade', 'gate', 'sender', 'receiver']);

export function run({ a = [], b = [], z0 = 0, until = 8, hold = false, drop = null, ...over } = {}) {
  if (drop !== null && !DROPS.includes(drop)) throw new Error(`firstlaws: no term "${drop}"`);
  const p = { ...PARAMS, ...over }; const { alpha, tau, c, u, len, dt } = p; const n = Math.round(until / dt); const lag = Math.round(tau / dt);
  const height = alpha / (1 - Math.exp(-alpha * len)); // a pulse this high and len long lifts a resting x to exactly 1
  const rate = drop === 'fade' ? 0 : alpha; const keep = Math.exp(-rate * dt); const gain = rate > 0 ? (1 - keep) / rate : dt;
  const pulse = (times, i) => times.reduce((s, t) => { const k = i - Math.round(t / dt); return s + (k >= 0 && k < Math.round(len / dt) ? height : 0); }, 0);
  const xA = new Float64Array(n + 1); const xB = new Float64Array(n + 1); const z = new Float64Array(n + 1); z[0] = z0;
  const came = (i) => (i >= lag ? xA[i - lag] : 0); const keepZ = Math.exp(-u * dt); const gainZ = u > 0 ? (1 - keepZ) / u : dt;
  for (let i = 0; i < n; i += 1) {
    xA[i + 1] = xA[i] * keep + pulse(a, i) * gain;
    const s = lag > 0 ? (came(i) + came(i + 1)) / 2 : xA[i]; const through = drop === 'gate' ? 1 : z[i];
    xB[i + 1] = xB[i] * keep + (pulse(b, i) + p.pass * s * through) * gain;
    const grow = drop === 'sender' ? s : drop === 'receiver' ? (xB[i] + xB[i + 1]) / 2 : (s * (xB[i] + xB[i + 1])) / 2;
    z[i + 1] = hold ? z[i] : z[i] * keepZ + c * grow * gainZ;
  }
  const read = (v, t) => { const q = Math.max(0, Math.min(n, t / dt)); const i = Math.min(n - 1, Math.floor(q)); return v[i] + (v[i + 1] - v[i]) * (q - i); };
  return Object.freeze({ dt, n, xA, xB, z, at: (t) => ({ xA: t < 0 ? 0 : read(xA, t), xB: t < 0 ? 0 : read(xB, t), z: t < 0 ? z0 : read(z, t), came: t < tau ? 0 : read(xA, t - tau) }) });
}

/** x a time t after the end of a strike from rest, in closed form. */
export const humAfter = (t, alpha = PARAMS.alpha) => Math.exp(-alpha * t);
/** What a quiet link keeps after a time t. */
export const quiet = (z0, u, t) => z0 * Math.exp(-u * t);
