/**
 * The computed core of the Zeno deep dive hosted on episode 1 (Three-Part Invention; plan s1.dv8 in
 * docs/rebuild/geb-study/coverage/s1.json). Pure: no DOM, no clock, no Math.random. Exact sums use BigInt fractions.
 *
 *   race     catchPoint(r, h), legs(r, h, n) (exact partial sums), runners(r, h, t) (positions in time)
 *   halves   halfway(n) -> [numerator, denominator] of 1 - 1/2^n, left(n)
 *   lineage  FIGURES (with levels), EDGES; sameLevel(edges)
 *   voices   TURNS (our own 24-turn dialogue as motifs, three voices), imitation(a, b, offset), bestOffset(a, b)
 */

// ---- the race ------------------------------------------------------------------------------------------------------------
/** Where a runner r times as fast catches one given a head start h: h·r / (r − 1). */
export const catchPoint = (r, h) => (h * r) / (r - 1);
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
/** Exact distance the fast runner covers in n legs (each leg reaches where the slow one was): h·(1 − (1/r)^n)/(1 − 1/r), as [num, den]. */
export function legs(r, h, n) {
  const R = BigInt(r); const H = BigInt(h); const rn = R ** BigInt(n);
  const num = H * (rn - 1n) * R; const den = rn * (R - 1n); const g = gcd(num, den); return [num / g, den / g];
}
/** Positions at time t when the slow runner moves at 1 rod per unit time. */
export const runners = (r, h, t) => ({ fast: r * t, slow: h + t });

// ---- halving --------------------------------------------------------------------------------------------------------------
export const halfway = (n) => [2n ** BigInt(n) - 1n, 2n ** BigInt(n)];
export const left = (n) => [1n, 2n ** BigInt(n)];

// ---- who invented whom ---------------------------------------------------------------------------------------------------
const Fg = (id, level, date) => Object.freeze({ id, level, date });
/** Level 0: people who write; level 1: figures inside a dialogue. */
export const FIGURES = Object.freeze([
  Fg('Zeno of Elea', 0, 'about 490 to 430 BC'), Fg('Lewis Carroll', 0, '1895'), Fg('the book\'s author', 0, '1979'), Fg('this course', 0, '2026'),
  Fg('Achilles', 1, ''), Fg('the Tortoise', 1, ''), Fg('Zeno in the dialogue', 1, ''), Fg('Figure', 1, ''), Fg('Ground', 1, ''),
]);
const E = (from, to, how) => Object.freeze({ from, to, how });
export const EDGES = Object.freeze([
  E('Zeno of Elea', 'Achilles', 'invented'), E('Zeno of Elea', 'the Tortoise', 'invented'),
  E('Lewis Carroll', 'Achilles', 'borrowed'), E('Lewis Carroll', 'the Tortoise', 'borrowed'),
  E('the book\'s author', 'Achilles', 'borrowed'), E('the book\'s author', 'the Tortoise', 'borrowed'), E('the book\'s author', 'Zeno in the dialogue', 'portrayed'),
  E('this course', 'Figure', 'invented'), E('this course', 'Ground', 'invented'),
  E('Zeno in the dialogue', 'Achilles', 'walks in and names'),
]);
export const levelOf = (id) => FIGURES.find((f) => f.id === id).level;
export const sameLevel = (edges = EDGES) => edges.filter((e) => levelOf(e.from) === levelOf(e.to));

// ---- three voices -------------------------------------------------------------------------------------------------------------
/** Our own dialogue of 24 turns, reduced to who speaks and which motif: flag, wind, mind, race, name. */
export const TURNS = Object.freeze(['1:flag', '2:wind', '1:mind', '2:flag', '1:wind', '2:mind', '1:race', '2:race', '3:name', '1:flag', '2:wind', '3:flag',
  '1:wind', '3:mind', '2:name', '3:race', '1:race', '2:flag', '3:wind', '1:mind', '2:race', '3:race', '1:name', '2:mind'].map((s) => Object.freeze({ voice: Number(s[0]), motif: s.slice(2) })));
/** A voice's line: its motif at each turn it speaks, null elsewhere. */
export const line = (v) => TURNS.map((t) => (t.voice === v ? t.motif : null));
/** How many of a's motifs are answered by the same motif in b, `offset` turns later. */
export function imitation(a, b, offset) {
  const A = line(a); const B = line(b); let n = 0;
  for (let k = 0; k < A.length; k += 1) if (A[k] && k + offset < B.length && k + offset >= 0 && B[k + offset] === A[k]) n += 1;
  return n;
}
export function bestOffset(a, b) { let best = { offset: 0, score: -1 }; for (let o = -23; o <= 23; o += 1) { const s = imitation(a, b, o); if (s > best.score) best = { offset: o, score: s }; } return best; }
