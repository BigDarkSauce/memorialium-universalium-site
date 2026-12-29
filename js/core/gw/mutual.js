/**
 * An activity x and a trace z that raise each other (pure; for the dive "Bees and clover" of the book gw).
 * Study: docs/rebuild/grossberg-study, phase3/p1969g.md D, p1969h.md D, p1970b.md B and C.
 *   free law    x' = -a x + b S z,  z' = -u z + v S x          gated law    z' = (-u z + v x) S          S: the sender's signal, x and z the totals
 *
 *   BASE                     the constants the dive uses
 *   safeMark(law, q)         the printed sufficient bound on S: 2 sqrt(a u) / (b + v) for the free law, min(a / u, 4 a u / (b + v)^2) for the gated one
 *   exactEdge(law, q)        ours, for a steady signal and no light: S^2 = a u / (b v) (free), S = a u / (b v) (gated)
 *   rate(law, S, q)          the larger rate of growth of the pair; below nought both die out
 *   grow(o)                  the pair alone: at(t) -> { x, z }, started in the proportion of its slowest mode so that both change together
 *   power(x, z, S, q)        half the speed of x^2 + z^2: { gain: the product's part, loss: the two squares' part }
 *   places(o)                a sender whose x has only `room` places: x' = -a x + d (room - x) b S z (section 10 of 1970, without light)
 *   restOf(S, q)             where that one comes to rest; 0 below its edge
 */
import { star } from './shares.js';

export const BASE = Object.freeze({ a: 1, b: 2, u: 0.25, v: 0.5 });
const { sqrt, min, max, round, floor } = Math;
export const LAWS = Object.freeze(['free', 'gated']);
const known = (law) => { if (!LAWS.includes(law)) throw new RangeError(`no law "${law}"`); return law === 'gated'; };
export const safeMark = (law, { a, b, u, v } = BASE) => (known(law) ? min(a / u, (4 * a * u) / (b + v) ** 2) : (2 * sqrt(a * u)) / (b + v));
export const exactEdge = (law, { a, b, u, v } = BASE) => (known(law) ? (a * u) / (b * v) : sqrt((a * u) / (b * v)));
export function rate(law, S, { a, b, u, v } = BASE) { const loss = known(law) ? u * S : u; return (-(a + loss) + sqrt((a - loss) ** 2 + 4 * b * v * S * S)) / 2; }

/** Samples of a run every `h`, with straight lines between them. */
function track(list, h) { return (t) => { const f = max(0, min(list.length - 1, t / h)); const i = min(list.length - 2, floor(f)); return Object.fromEntries(Object.keys(list[0]).map((k) => [k, list[i][k] + (f - i) * (list[i + 1][k] - list[i][k])])); }; }
export function grow({ law = 'free', S, z0 = 1, x0, T = 60, h = 0.02, q = BASE }) {
  const { a, b, u, v } = q; const from = x0 ?? (typeof S === 'number' ? (b * S * z0) / (a + rate(law, S, q)) : 0); const list = [];
  star({ law, a, b, u, v, theta: [1], signal: typeof S === 'number' ? () => S : S, x0: [from], z0: [z0], T, h, each: (t, x, z) => list.push({ x: x[0], z: z[0] }) });
  return { at: track(list, h), T };
}
export const power = (x, z, S, { a, b, u, v } = BASE) => ({ gain: (b + v) * S * x * z, loss: a * x * x + u * z * z });

export function places({ S, room = 1, d = 1, x0 = 0, z0 = 1, T = 60, h = 0.01, light = () => 0, q = BASE }) {
  const { a, b, u, v } = q; const sig = typeof S === 'number' ? () => S : S; const list = [{ x: x0, z: z0 }]; let x = x0; let z = z0;
  const f = (t, X, Z) => [-a * X + d * (room - X) * (b * sig(t) * Z + light(t)), -u * Z + v * sig(t) * X];
  for (let k = 0; k < round(T / h); k += 1) { const [p, r] = f(k * h, x, z); const [p2, r2] = f((k + 1) * h, x + h * p, z + h * r); x += (h / 2) * (p + p2); z += (h / 2) * (r + r2); list.push({ x, z }); }
  return { at: track(list, h), T, most: max(...list.map((w) => w.x)) };
}
export function restOf(S, { room = 1, d = 1, q = BASE } = {}) { const { a, b, u, v } = q; const x = max(0, room - (a * u) / (d * b * v * S * S)); return { x, z: (v * S * x) / u }; }
