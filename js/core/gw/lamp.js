/**
 * The lamp of film w18 (pure): a store that is drained by what it gives, under a flash of light, after the two cone models of
 * Carpenter and Grossberg (1981); study: docs/rebuild/grossberg-study/phase3/p1981a.md, sections D and H, audit phase4/g02d.md.
 *
 *   wick   S(t) = S0 + J f(t)              light: the room's S0 and a weak flash f (a chain of six steps, (86), its top set to 1)
 *   oil    z' = A (B - z) - S z            the gate, exactly the law of js/core/cmrb/gate.js; B = 1
 *   flame  T = S z                         the answer is T - T0, T0 = S0 z0 at rest
 *   pump   A = A0 (1 + F S)/(1 + G S)      Model I: it follows the wick at once
 *          A' = -C (A - A0) + D (E - A + A0) S     Model II: it follows with a lag
 *
 * Three pumps: 'flash' (the paper's: it follows the wick through the flash), 'room' (ours: set by the room, held during the flash),
 * 'even' (ours: the same pace A0 in every room, as a plain clockwork runs).
 *
 * Why the peak moves (our short calculation, from the oil law alone): what burns is what comes in less what the store gains,
 * T = A (B - z) - z'. In a bright room z is near A B/S, so to first order in the flash
 *   T - T0 = (A B/S0^2) (e f + f'),   e = A + S0^2 A'(S0)/A:
 * f' is what the store gives up, greatest where the wick rises fastest; e f is what more comes in, greatest at the wick's own top.
 *
 * Times are in seconds inside and in ms from the middle of the 11 ms flash where shown. No clock, no randomness.
 */
import { steady } from '../cmrb/gate.js';

const { exp, expm1, sqrt, log } = Math;
export const HALF_FLASH = 5.5; // ms: half of the flash of 11 ms
/** Six backgrounds, log10 of photoisomerizations per cone and second, as the paper prints them. */
export const ROOMS = Object.freeze([3.26, 3.85, 4.52, 5.1, 5.79, 6.35]);
/** The constants as printed, (88) and (89). */
export const PRINTED = Object.freeze({
  one: Object.freeze({ g: 17.3, A0: 1.8, F: 0.00333, G: 0.00179 }),
  two: Object.freeze({ g: 17.6, A0: 0.5, C: 0.2, D: 0.00047, E: 18.836 }),
});
/** Our finding: F and G, or D, `by` times larger. */
export const larger = (p, by = 10) => Object.freeze(p.C === undefined ? { ...p, F: p.F * by, G: p.G * by } : { ...p, D: p.D * by });
export const TEN = Object.freeze({ one: larger(PRINTED.one), two: larger(PRINTED.two) });
/** The model curves of the paper's peak time figure, read by eye from the drawing (ms), one number a room. */
export const DRAWN = Object.freeze({ one: Object.freeze([94, 88, 73, 68, 66, 67]), two: Object.freeze([94, 90, 78, 70, 61, 64]) });

const TOP5 = 6 ** 6 / 5 ** 5;
/** The flash as it reaches the store: 0 before it, 1 at its top, at ln 6 / g. */
export const shape = (t, g) => { if (t <= 0) return 0; const u = exp(-g * t); return TOP5 * u * (1 - u) ** 5; };
export const shapeSlope = (t, g) => { if (t <= 0) return 0; const u = exp(-g * t); return TOP5 * g * u * (1 - u) ** 4 * (6 * u - 1); };
/** When the flash itself is at its top, and when it rises fastest (s). */
export const topOf = (g) => log(6) / g;
/** The pump's pace once it has settled to a wick S. */
export const pace = (S, p) => (p.C === undefined ? (p.A0 * (1 + p.F * S)) / (1 + p.G * S) : p.A0 + (p.D * p.E * S) / (p.C + p.D * S));
const paceSlope = (S, p) => (p.C === undefined ? (p.A0 * (p.F - p.G)) / (1 + p.G * S) ** 2 : (p.D * p.E * p.C) / (p.C + p.D * S) ** 2);

/** One flash in one room. -> { h, S, z, A, T, S0, z0, T0, A0, top: { t, x } }: arrays by step; top is the tallest moment of T - T0. */
export function flash(S0, p, { pump = 'flash', J = 0.05, h = 5e-4, span = 0.25 } = {}) {
  if (!(S0 >= 0) || !(J > 0) || !(h > 0)) throw new RangeError('a room, a flash and a step must not be negative');
  const slow = p.C !== undefined; const start = pump === 'even' ? p.A0 : pace(S0, p); const z0 = steady(S0, { A: start, B: 1 }).y; const n = Math.round(span / h);
  const out = { h, S0, z0, T0: S0 * z0, A0: start, S: new Float64Array(n + 1), z: new Float64Array(n + 1), A: new Float64Array(n + 1), T: new Float64Array(n + 1) };
  let z = z0; let A = start; let best = 0;
  for (let i = 0; i <= n; i += 1) {
    const S = S0 + J * shape(i * h, p.g); out.S[i] = S; out.z[i] = z; out.A[i] = A; out.T[i] = S * z; if (out.T[i] > out.T[best]) best = i;
    const mid = S0 + J * shape((i + 0.5) * h, p.g); const next = S0 + J * shape((i + 1) * h, p.g); const from = A / (A + S); let half = A;
    if (pump === 'flash') { if (slow) { const to = pace(mid, p); const k = p.C + p.D * mid; half = to + (A - to) * exp(-k * h / 2); A = to + (A - to) * exp(-k * h); } else { half = pace(mid, p); A = pace(next, p); } }
    const to = A / (A + next); const k = (half + mid) * h; // the level chases A B/(A + S), which moves evenly over the step; the chase is solved exactly
    z = to + (z - from) * exp(-k) + ((to - from) * expm1(-k)) / k;
  }
  const [a, b, c] = [out.T[Math.max(0, best - 1)], out.T[best], out.T[Math.min(n, best + 1)]]; const bend = a - 2 * b + c;
  out.top = { t: (best + (bend < 0 ? (a - c) / (2 * bend) : 0)) * h, x: b - out.T0 }; return out;
}
/** What burns, taken apart, against the rest: { come: more brought in by the pump, give: what the cup gives up, sum: T - T0 }. sum = come + give is the oil law itself. */
export const parts = (run, t) => { const z = at(run, 'z', t); const S = at(run, 'S', t); const A = at(run, 'A', t); const come = A * (1 - z) - run.A0 * (1 - run.z0); const sum = S * z - run.T0; return { come, give: sum - come, sum }; };
/** The time (s) at which fn is greatest, by steps of 0.1 ms. */
export const topBy = (fn, span = 0.2) => { let b = 0; for (let i = 0; i <= span * 1e4; i += 1) if (fn(i / 1e4) > fn(b)) b = i / 1e4; return b; };
/** Read a flash at any time (s). */
export const at = (run, key, t) => { const x = Math.min(run[key].length - 1, Math.max(0, t / run.h)); const i = Math.min(run[key].length - 2, Math.floor(x)); return run[key][i] + (run[key][i + 1] - run[key][i]) * (x - i); };
/** The shown time: ms from the middle of the flash. */
export const shown = (t) => t * 1000 - HALF_FLASH;

const HALVED = 0.508; // the first room's answer against the dark one's, from the paper's scaling (12.7 of 25)
const unitCache = new Map();
/** How much wick one unit of light turns: set once, so that the first room halves the answer; then five rooms are predictions. */
export function unitOf(p) {
  const key = JSON.stringify(p); if (unitCache.has(key)) return unitCache.get(key);
  const dark = flash(0, p, { h: 1e-3 }).top.x; let a = 1e-3; let b = 500;
  for (let i = 0; i < 30; i += 1) { const m = sqrt(a * b); if (flash(m, p, { h: 1e-3 }).top.x / dark > HALVED) a = m; else b = m; }
  const s = sqrt(a * b); unitCache.set(key, s); return s;
}
/** The wick at rest in a room of brightness `log`. */
export const roomOf = (l, p) => unitOf(p) * 10 ** (l - ROOMS[0]);
/** The time of the peak in each room (ms, shown). */
export const times = (p, o = {}, rooms = ROOMS) => rooms.map((l) => shown(flash(roomOf(l, p), p, o).top.t));
/** The usual miss between two lists: the root of the mean square. */
export const miss = (a, b) => sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);

/** The weight e of the flash's own shape in a bright room. */
export const weight = (S0, p, pump = 'flash') => { const A = pump === 'even' ? p.A0 : pace(S0, p); return A + (pump === 'flash' ? (S0 ** 2 * paceSlope(S0, p)) / A : 0); };
/** The top of e f + f' (s): the root of e f' + f'' between the steepest rise and the top of the flash. */
export function brightPeak(e, g) {
  const F = (t) => { const u = exp(-g * t); return e * (1 - u) * (6 * u - 1) + g * (36 * u * u - 17 * u + 1); };
  let a = 1e-6; let b = topOf(g); for (let i = 0; i < 60; i += 1) { const m = (a + b) / 2; if (F(m) > 0) a = m; else b = m; } return (a + b) / 2;
}
