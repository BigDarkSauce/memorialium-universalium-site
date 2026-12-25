/**
 * The Magnificrab dialogue in small, computed (pure; for episode 15's deep dive 4, js/cinema/episodes/ep15-d4.js): the
 * pieces the Crab plays, checked for form and for truth; the irrationality of the square root of 2 by a sweep and by
 * descent; the least number that is a sum of two squares in two ways (and of two cubes, two fourth powers); the napkin's
 * variant of Goldbach checked as far as one cares to go; the Crab's greeting said backwards and put right.
 *
 *   PIECES · truthOf(piece) -> { value, how }  · numeral(n)
 *   twoSquaresNoSquare(limit) -> how many b in 1..limit have 2·b·b a perfect square (none)
 *   descent(a, b) -> the smaller pair (a/2, b... ) a solution of a·a = 2·b·b would give, or null
 *   twoWays(power, limit) -> the least n up to limit that is x^p + y^p in two different ways (order of the summands not counted)
 *   nonComposite(n) · napkinUpTo(limit) -> { checked, failures }   every even 2a ≤ limit as a sum of two non-composites
 *   reversed(lines) · isPalindrome(text)
 */
import { evaluate, parse } from './tnt.js';

export const numeral = (n) => `${'S'.repeat(n)}0`;
const prime = (n) => `~∃a:∃b:(SSa·SSb)=${numeral(n)}`;

/**
 * The pieces, in the dialogue's order, written in our TNT notation. word: what the Crab says of it in the dialogue (in
 * our words); bound: a range over which every quantifier of a bounded piece may be checked exactly; kind: how its truth
 * could be found (closed, bounded, universal, minimal, open, form).
 */
export const PIECES = Object.freeze([
  { id: 'postulate', text: '∀a:~Sa=0', word: 'charming', kind: 'universal', truth: 'axiom' },
  { id: 'thirteen', text: prime(13), word: 'lovely', kind: 'bounded', bound: 13 },
  { id: 'squares', text: '((SSS0·SSS0)+(SSSS0·SSSS0))=(SSSSS0·SSSSS0)', word: 'nice', kind: 'closed' },
  { id: 'fourteen', text: prime(14), word: 'disliked', kind: 'bounded', bound: 14 },
  { id: 'seventeen', text: prime(17), word: 'suggested', kind: 'bounded', bound: 17 },
  { id: 'twotildes', text: `~${prime(14)}`, word: 'suggested', kind: 'bounded', bound: 14 },
  { id: 'both', text: `~${prime(17)}`, word: 'ruined', kind: 'bounded', bound: 17 },
  { id: 'noise', text: '0∀(=S:~<+b·0⊃⊃(Sc', word: 'cacophony', kind: 'form' },
  { id: 'pythagoras', text: '∀a:∀b:<(a·a)=(SS0·(b·b))⊃a=0>', word: 'a gem', kind: 'universal', truth: 'descent' },
  { id: 'taxi', text: 'fifty: 5²+5² = 7²+1², and no smaller number', word: 'too simple for India', kind: 'minimal' },
  { id: 'napkin', text: '∀a:∃b:∃c:<~∃d:∃e:<(SSd·SSe)=b∨(SSd·SSe)=c>∧(a+a)=(b+c)>', word: 'never played', kind: 'open' },
].map(Object.freeze));
export const LIKES = Object.freeze({ charming: true, lovely: true, nice: true, suggested: true, 'a gem': true, disliked: false, ruined: false });

/** The truth of a piece, with how it is known: computed exactly (closed or bounded), by proof (universal), or not known. */
export function truthOf(p) {
  if (p.kind === 'form') return { value: null, how: 'not a formula' };
  if (p.kind === 'closed') return { value: evaluate(p.text), how: 'computed' };
  if (p.kind === 'bounded') return { value: evaluate(p.text, {}, [0, p.bound]), how: `computed over 0..${p.bound}` };
  if (p.kind === 'minimal') return { value: twoWays(2, 200).n === 50, how: 'computed' };
  if (p.kind === 'open') return { value: null, how: 'unknown to anyone' };
  return { value: true, how: p.truth === 'axiom' ? 'an axiom' : 'proved by descent' };
}
export const wellFormed = (p) => { try { parse(p.text); return true; } catch { return false; } };

// ---- the song of Pythagoras ---------------------------------------------------------------------------------------
const isSquare = (n) => { const r = Math.round(Math.sqrt(n)); return r * r === n; };
export function twoSquaresNoSquare(limit) { let hits = 0; for (let b = 1; b <= limit; b += 1) if (isSquare(2 * b * b)) hits += 1; return hits; }
/** If a·a = 2·b·b with a, b > 0, then a is even, a = 2c, and b·b = 2·c·c: the smaller pair (b, c). Null if a·a ≠ 2·b·b or a is odd. */
export function descent(a, b) { if (a * a !== 2 * b * b || a % 2) return null; return [b, a / 2]; }
/** The step of the descent holds for every pair: whenever a·a is even, a is even (checked over a range). */
export const evenSquareEvenRoot = (limit) => { for (let a = 0; a <= limit; a += 1) if ((a * a) % 2 === 0 && a % 2) return false; return true; };

// ---- sums of two powers -------------------------------------------------------------------------------------------
/** The least n ≤ limit (if any) with two different ways x^p + y^p, 1 ≤ x ≤ y; with its ways. */
export function twoWays(p, limit) {
  const ways = new Map(); const top = Math.floor(limit ** (1 / p)) + 1;
  for (let x = 1; x <= top; x += 1) for (let y = x; y <= top; y += 1) {
    const n = x ** p + y ** p; if (n > limit) break;
    if (!ways.has(n)) ways.set(n, []); ways.get(n).push([x, y]);
  }
  let best = null;
  for (const [n, w] of ways) if (w.length >= 2 && (best === null || n < best)) best = n;
  return best === null ? { n: null } : { n: best, ways: ways.get(best) };
}

// ---- the napkin -------------------------------------------------------------------------------------------------------
/** Not a product of two factors each at least 2: 0, 1 and the primes. */
export const nonComposite = (n) => { if (n < 4) return true; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
/** Every even number 2a up to limit written as b + c with b and c not composite; the evens checked and any failure. */
export function napkinUpTo(limit) {
  const nc = Array.from({ length: limit + 1 }, (_, n) => nonComposite(n));
  let checked = 0; const failures = [];
  for (let e = 0; e <= limit; e += 2) {
    checked += 1; let ok = false;
    for (let b = 0; b <= e / 2 && !ok; b += 1) if (nc[b] && nc[e - b]) ok = true;
    if (!ok) failures.push(e);
  }
  return { checked, failures };
}

// ---- the Crab coming down the hill -------------------------------------------------------------------------------------
export const reversed = (lines) => [...lines].reverse();
export const isPalindrome = (text) => { const s = text.toLowerCase().replace(/[^a-z]/g, ''); return s === [...s].reverse().join(''); };
