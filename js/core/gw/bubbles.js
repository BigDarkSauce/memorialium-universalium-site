/**
 * Two bubbles on one pipe, a rubber balloon, and a cell alone (pure; film w11 of book gw). It imports the law of the field from
 * ./competition.js and changes nothing there.
 *
 * SOAP. A bubble on a round rim of radius a is a cap of a sphere: height h, V = pi h (3 a^2 + h^2) / 6, R = (a^2 + h^2) / (2 h). Its excess
 * pressure is 4 gamma / R (Young and Laplace; two faces). Here 4 gamma = 1. Pressure falls with size only once the cap is more than a
 * hemisphere; below that it rises with size. So when two bubbles are joined, the small one empties until it is a shallow cap of the SAME
 * curvature as the large one: together the two are then the two parts of one whole sphere, and hold all the air.
 * RUBBER. Mueller and Struchtrup (2002), Mooney-Rivlin: p ~ (1/x - 1/x^7) (1 + x^2 / K), x = radius over slack radius, K = 10 for a typical balloon.
 */
import { contest } from './competition.js';

const { PI, asinh, sinh, sqrt, cbrt } = Math;
export const ballVolume = (R) => (4 / 3) * PI * R ** 3;
export const ballRadius = (V) => cbrt((3 * V) / (4 * PI));
export const capVolume = (h, a) => (PI * h * (3 * a * a + h * h)) / 6;
/** The height of the cap of volume V on a rim of radius a (the one real root of its cubic). */
export const capHeight = (V, a) => (V <= 0 ? 0 : 2 * a * sinh(asinh((3 * V) / (PI * a ** 3)) / 3));
export const capRadius = (h, a) => (a * a + h * h) / (2 * h);
export const capPressure = (V, a) => { const h = capHeight(V, a); return h > 0 ? 1 / capRadius(h, a) : 0; };

/** Air passed on through an open pipe: dV1/dt = p(V2) - p(V1), dV2/dt the opposite. -> [V1, V2] after T; the sum is kept. */
export function passAir([v1, v2], T, p, h = 0.002) {
  const n = Math.max(1, Math.ceil(T / h)); const d = T / n; const sum = v1 + v2; const f = (v) => p(sum - v) - p(v); let v = v1;
  for (let i = 0; i < n; i += 1) { const a = f(v); const b = f(v + (d / 2) * a); const c = f(v + (d / 2) * b); const e = f(v + d * c); v = Math.min(sum, Math.max(0, v + (d / 6) * (a + 2 * b + 2 * c + e))); }
  return [v, sum - v];
}
/** Where two unequal bubbles come to rest: the two parts of one sphere that holds all the air -> { R, small, large } (heights). */
export function restOf(total, a) { const R = ballRadius(total); if (R <= a) return null; const s = sqrt(R * R - a * a); return { R, small: R - s, large: R + s }; }

// ---- rubber ------------------------------------------------------------------------------------------------------------------------------
export const RUBBER_K = 10;
export const balloon = (x, K = RUBBER_K) => (1 / x - 1 / x ** 7) * (1 + (x * x) / K);
const slope = (x, K) => (balloon(x + 1e-5, K) - balloon(x - 1e-5, K)) / 2e-5;
function zero(f, lo, hi) { let a = lo; let b = hi; const s = Math.sign(f(a)); for (let i = 0; i < 60; i += 1) { const m = (a + b) / 2; if (Math.sign(f(m)) === s) a = m; else b = m; } return (a + b) / 2; }
/** The stretch at which the pressure is highest, and the one from which it rises again. */
export const balloonTurns = (K = RUBBER_K) => ({ peak: zero((x) => slope(x, K), 1.05, 2), trough: zero((x) => slope(x, K), 2, 2 * sqrt(K)) });
/** Pressure against volume, in slack volumes. */
export const balloonPressure = (V) => (V <= 1 ? 0 : balloon(cbrt(V)));

// ---- the field ---------------------------------------------------------------------------------------------------------------------------
/** Three signals: per unit of the cell they rise, stay level and fall. */
export const SIGNALS = Object.freeze({ rising: (w) => w * w, level: (w) => w, falling: (w) => w / (1 + w) });
/** What a cell gains and loses per unit of itself: x_i'/x_i = B f(x_i)/x_i - (A + sum of all f). The loss is the same for all. */
export function ledger(x, { A = 0.1, B = 1, f = SIGNALS.rising } = {}) { const all = x.reduce((s, v) => s + f(v), 0); return { gain: x.map((v) => (B * f(v)) / v), loss: A + all }; }
/** The average signal per unit, each cell counted by its share. */
export const average = (x, f = SIGNALS.rising) => x.reduce((s, v) => s + f(v), 0) / x.reduce((s, v) => s + v, 0);
/** A cell alone with the squared signal rests where x (B - x) = A: [threshold, size], or null if the leak is too large. */
export function aloneRests(A, B = 1) { const d = B * B - 4 * A; return d < 0 ? null : [(B - sqrt(d)) / 2, (B + sqrt(d)) / 2]; }
/** A run of the law kept at n + 1 even moments -> { T, end, at(t) }. */
export function trace(start, T, law = {}, n = 160) {
  const kept = [[...start]]; for (let i = 0; i < n; i += 1) kept.push(contest(kept[i], T / n, { h: 0.05, ...law }));
  return { T, end: kept[n], at(t) { const s = (Math.min(T, Math.max(0, t)) / T) * n; const i = Math.min(n - 1, Math.floor(s)); return kept[i].map((v, c) => v + (kept[i + 1][c] - v) * (s - i)); } };
}

// ---- the colours of a film ---------------------------------------------------------------------------------------------------------------
/** Light sent back by a film `nm` thick (index 1.33), seen straight on: the two faces cancel in the thinnest film. -> [r, g, b] in 0..1 */
export const filmLight = (nm) => [610, 540, 450].map((wave) => Math.sin((2 * PI * 1.33 * nm) / wave) ** 2);
export const filmColour = (nm, wash = 0.35) => `#${filmLight(nm).map((v) => Math.round(255 * (wash + (1 - wash) * v)).toString(16).padStart(2, '0')).join('')}`;
