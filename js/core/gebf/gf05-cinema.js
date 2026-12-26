/**
 * Station gf05 (GEB foundations): the computations its films show that js/core/gebf/sets.js does not already make. Pure:
 * no DOM, no clock, no randomness. Built on sets.js and js/core/geb/pq.js.
 *
 *   split(n)            the subsets of n + 1 letters, split by the new letter: { without, with, total }
 *   grayBits(n)         the reflected Gray code as binary strings, the first letter rightmost (000, 001, 011, ...)
 *   changes(codes)      how many elements change between consecutive subsets (strings of letters)
 *   holding(n, letter)  how many subsets of the first n letters hold the letter
 *   cupCounts(f, n)     how many beads land in each of n cups
 *   pairSet(a, b)       Kuratowski's pair {{a}, {a, b}} as a canonical string; plainPair(a, b) = {a, b}
 *   pairsOf(rel, n)     a relation (bitmask) as its list of pairs [a, b]
 *   reachClasses(rel, n) the sets [x] = {y : x R y}, one per x (for a relation that need not be an equivalence)
 *   orderShapeSizes(n)  the partial orders on n points grouped by shape: the size of each class, largest first
 *   subsetOrder(n)      ⊆ on the subsets of n letters: { size, pairs, covers, incomparable, partial, total }
 *   closest(points)     the closest pair of points: { d, i, j }; quarter(p) the quarter of the unit square holding p
 *   FIVE, CORNERS       our five points in the unit square; the four corners and the centre (the tight case)
 *   parity(N)           checks of n ↦ n mod 2 against + and × for all a, b < N, and its kernel
 *   doubling(N)         n ↦ 2n on 0..N-1: images, collisions, odd numbers missed
 *   readAs(op, max)     how many of the pq strings (runs 1..max) and of its theorems read true when p is read as op
 *   seat(f)             the hold's verdict for four beads in four cups
 */
import * as S from './sets.js';
import * as pq from '../geb/pq.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

export function split(n) {
  const all = S.powerSet([...LETTERS.slice(0, n + 1)]); const last = LETTERS[n];
  const without = all.filter((x) => !x.includes(last)); const withIt = all.filter((x) => x.includes(last));
  return { without: without.length, with: withIt.length, total: all.length, base: S.powerSet([...LETTERS.slice(0, n)]).length };
}

export function grayBits(n) {
  return S.grayCode(n).map((s) => range(n).map((b) => (s.includes(LETTERS[n - 1 - b]) ? '1' : '0')).join(''));
}

export function changes(codes) {
  return codes.slice(1).map((s, i) => { const a = new Set(codes[i]); const b = new Set(s); return [...a].filter((x) => !b.has(x)).length + [...b].filter((x) => !a.has(x)).length; });
}

export const holding = (n, letter) => S.powerSet([...LETTERS.slice(0, n)]).filter((x) => x.includes(letter)).length;

export function cupCounts(f, n) { const c = new Array(n).fill(0); f.forEach((y) => { c[y] += 1; }); return c; }

const setString = (xs) => `{${[...new Set(xs)].sort().join(',')}}`;
/** Kuratowski's ordered pair {{a}, {a, b}} written canonically (members sorted), so equal sets give equal strings. */
export const pairSet = (a, b) => `{${[setString([a]), setString([a, b])].filter((v, i, xs) => xs.indexOf(v) === i).sort().join(',')}}`;
export const plainPair = (a, b) => setString([a, b]);

export const pairsOf = (rel, n) => range(n * n).filter((k) => Math.floor(rel / 2 ** k) % 2 === 1).map((k) => [Math.floor(k / n), k % n]);

export function reachClasses(rel, n) {
  const ps = pairsOf(rel, n);
  return range(n).map((x) => ps.filter(([a]) => a === x).map(([, b]) => b));
}

const permutations = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
/**
 * Partial orders on n labelled points, grouped by shape (relabelling), largest class first: { size, rep, covers, level }
 * with rep the first relation of the class, covers its covering pairs [low, high] and level[x] the length of the longest
 * chain below x (the height at which x is drawn).
 */
export function orderShapeClasses(n) {
  const perms = permutations(range(n)); const classes = new Map();
  for (const r of S.relationsOn(n)) {
    if (!(S.isReflexive(r, n) && S.isAntisymmetric(r, n) && S.isTransitive(r, n))) continue;
    const ps = pairsOf(r, n);
    const canon = Math.min(...perms.map((p) => ps.reduce((k, [a, b]) => k + 2 ** (p[a] * n + p[b]), 0)));
    const c = classes.get(canon); if (c) c.size += 1; else classes.set(canon, { size: 1, rep: r });
  }
  return [...classes.values()].sort((a, b) => b.size - a.size || a.rep - b.rep).map(({ size, rep }) => {
    const strict = pairsOf(rep, n).filter(([a, b]) => a !== b);
    const covers = strict.filter(([a, b]) => !strict.some(([x, y]) => x === a && y !== b && strict.some(([u, v]) => u === y && v === b)));
    const level = range(n).map(() => 0);
    for (let k = 0; k < n; k += 1) covers.forEach(([a, b]) => { level[b] = Math.max(level[b], level[a] + 1); });
    return { size, rep, covers, level };
  });
}
export const orderShapeSizes = (n) => orderShapeClasses(n).map((c) => c.size);

/** ⊆ on the 2^n subsets of the first n letters (subsets as bitmasks). */
export function subsetOrder(n) {
  const N = 2 ** n; const sub = (x, y) => (x & y) === x; let pairs = 0; let covers = 0; let incomparable = 0;
  let refl = true; let anti = true; let trans = true;
  for (let x = 0; x < N; x += 1) {
    refl &&= sub(x, x);
    for (let y = 0; y < N; y += 1) {
      if (sub(x, y)) { pairs += 1; if (bitCount(y ^ x) === 1) covers += 1; }
      if (x < y && !sub(x, y) && !sub(y, x)) incomparable += 1;
      if (x !== y && sub(x, y) && sub(y, x)) anti = false;
      for (let z = 0; z < N && trans; z += 1) if (sub(x, y) && sub(y, z) && !sub(x, z)) trans = false;
    }
  }
  return { size: N, pairs, covers, incomparable, partial: refl && anti && trans, total: incomparable === 0 };
}
const bitCount = (x) => { let c = 0; for (let v = x; v; v >>= 1) c += v & 1; return c; };
export { bitCount };

export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export function closest(points) {
  let best = { d: Infinity, i: -1, j: -1 };
  points.forEach((p, i) => points.forEach((q, j) => { if (i < j && dist(p, q) < best.d) best = { d: dist(p, q), i, j }; }));
  return best;
}
/** Which quarter of the unit square (cut at 1/2) holds p: 0 lower left, 1 lower right, 2 upper left, 3 upper right. */
export const quarter = (p) => (p[0] < 0.5 ? 0 : 1) + (p[1] < 0.5 ? 0 : 2);
/** Our model: five points scattered in the unit square (any five would do). */
export const FIVE = Object.freeze([[0.12, 0.2], [0.82, 0.14], [0.66, 0.38], [0.3, 0.86], [0.88, 0.78]].map((p) => Object.freeze(p)));
/** The tight case: the four corners and the centre, closest pair exactly √2/2 apart. */
export const CORNERS = Object.freeze([[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]].map((p) => Object.freeze(p)));
/** Two of the five share a quarter: the first such pair. */
export function sharedQuarter(points) {
  for (let i = 0; i < points.length; i += 1) for (let j = i + 1; j < points.length; j += 1) if (quarter(points[i]) === quarter(points[j])) return { i, j, q: quarter(points[i]), d: dist(points[i], points[j]) };
  return null;
}

export function parity(N = 20) {
  let plus = 0; let times = 0; let pairs = 0;
  for (let a = 0; a < N; a += 1) for (let b = 0; b < N; b += 1) {
    pairs += 1;
    if ((a + b) % 2 === ((a % 2) + (b % 2)) % 2) plus += 1;
    if ((a * b) % 2 === ((a % 2) * (b % 2)) % 2) times += 1;
  }
  const kernel = range(N).filter((n) => n % 2 === 0);
  return { pairs, plus, times, kernel, kernelAllEven: kernel.every((n) => n / 2 === Math.floor(n / 2)) };
}

export function doubling(N) {
  const img = range(N).map((n) => 2 * n);
  return { images: img, collisions: img.length - new Set(img).size, missed: range(2 * N).filter((k) => !img.includes(k)) };
}

const OPS = Object.freeze({ plus: (x, y) => x + y, times: (x, y) => x * y });
export function readAs(op, max = 5) {
  const f = OPS[op]; const all = []; for (let x = 1; x <= max; x += 1) for (let y = 1; y <= max; y += 1) for (let z = 1; z <= max; z += 1) all.push(pq.string(x, y, z));
  const holds = (s) => { const t = pq.parse(s); return f(t.x, t.y) === t.z; };
  const thms = all.filter(pq.isTheorem);
  return { strings: all.length, trueReadings: all.filter(holds).length, theorems: thms.length, theoremsTrue: thms.filter(holds).length, survivors: thms.filter(holds) };
}

export function seat(f) {
  const counts = cupCounts(f, 4);
  return { counts, bijective: S.isBijective(f, 4, 4), shared: counts.filter((c) => c > 1).length, empty: counts.filter((c) => c === 0).length };
}
