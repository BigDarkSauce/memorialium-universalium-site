/**
 * Station rf06 of the CMRB foundations (book cmrbf), "Vectors, dot products and normalisation": the few computations its
 * films need that the shared cores (linalg.js, cmrb shunting.js, art.js, motion.js, motor.js) do not already provide. Pure:
 * no DOM, no clock; the only random source is a seeded generator, so a sample of pairs is the same on every run.
 *
 *   rng(seed), pairs(n, dim, lo, hi, seed)      a reproducible sample of vector pairs (the film's 40 sampled pairs)
 *   csGap(u, v), triGap(u, v, p)                |u||v| − |u·v| and |u|ₚ + |v|ₚ − |u + v|ₚ (≥ 0 when the inequality holds)
 *   countNonZero(v)                             the "L0 length" that fails the scaling axiom
 *   walk(moves)                                 head to tail, one stone at a time: where a walker ends
 *   parabola(u, v)                              |u − t v|² = a t² + b t + c: its coefficients, discriminant, lowest point
 *   firstBrightness(I, p, frac, kMax)           the smallest whole brightness k with the shunting total above frac · B
 *   rebuild(v, n1, n2)                          a velocity read through two apertures (normal speeds) and rebuilt
 */
import { add, dot, norm } from './linalg.js';
import { equilibrium } from '../cmrb/shunting.js';
import { normalComponent, intersectionOfConstraints } from '../cmrb/motion.js';

/** A seeded generator (mulberry32): the same seed gives the same numbers in [0, 1). @param {number} seed */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n pairs of dim-component vectors with components uniform in [lo, hi], from the seed. */
export function pairs(n, dim, lo, hi, seed) {
  if (!(n > 0) || !(dim > 0) || !(hi > lo)) throw new RangeError('pairs: needs n > 0, dim > 0 and hi > lo');
  const r = rng(seed); const vec = () => Array.from({ length: dim }, () => lo + (hi - lo) * r());
  return Array.from({ length: n }, () => [vec(), vec()]);
}

/** |u||v| − |u·v|: never negative by Cauchy-Schwarz, zero exactly when one is a multiple of the other. */
export const csGap = (u, v) => norm(u) * norm(v) - Math.abs(dot(u, v));
/** |u|ₚ + |v|ₚ − |u + v|ₚ: never negative when the p-length is a norm. */
export const triGap = (u, v, p = 2) => norm(u, p) + norm(v, p) - norm(add(u, v), p);
/** The number of non-zero components. */
export const countNonZero = (v) => v.filter((x) => x !== 0).length;

/**
 * A walker on a grid of stones takes each move [east, north] one stone at a time (whole moves only) and ends where the
 * steps lead: head-to-tail addition done by walking, not by adding lists. Returns every stone stood on, the end last.
 */
export function walk(moves) {
  const path = [[0, 0]]; let x = 0; let y = 0;
  for (const [e, n] of moves) {
    if (!Number.isInteger(e) || !Number.isInteger(n)) throw new RangeError('walk: moves are whole stones');
    for (let k = 0; k < Math.abs(e); k += 1) { x += Math.sign(e); path.push([x, y]); }
    for (let k = 0; k < Math.abs(n); k += 1) { y += Math.sign(n); path.push([x, y]); }
  }
  return path;
}

/** |u − t v|² as a t² + b t + c, its discriminant b² − 4ac and its lowest point (t*, f(t*)). v must not be zero. */
export function parabola(u, v) {
  const a = dot(v, v); if (a === 0) throw new RangeError('parabola: v is the zero vector');
  const b = -2 * dot(u, v); const c = dot(u, u); const tMin = -b / (2 * a);
  return { a, b, c, disc: b * b - 4 * a * c, tMin, fMin: c - (b * b) / (4 * a), at: (t) => a * t * t + b * t + c };
}

/** The smallest whole k in 1..kMax whose shunting total B·kI/(A + kI) exceeds frac·B; null if none does. */
export function firstBrightness(I, p, frac, kMax = 1000) {
  if (!(frac > 0 && frac < 1)) throw new RangeError('firstBrightness: frac lies strictly between 0 and 1');
  for (let k = 1; k <= kMax; k += 1) if (equilibrium(I.map((x) => k * x), p).total > frac * p.B) return k;
  return null;
}

/** A velocity v seen through two apertures with normals n1 and n2 (degrees): their normal speeds, then the velocity rebuilt. */
export function rebuild(v, n1, n2) {
  const s = (n) => { const c = normalComponent(v, n); return Math.cos(((c.dirDeg - n) * Math.PI) / 180) > 0 ? c.speed : -c.speed; };
  return intersectionOfConstraints([{ normalDeg: n1, speed: s(n1) }, { normalDeg: n2, speed: s(n2) }]);
}
