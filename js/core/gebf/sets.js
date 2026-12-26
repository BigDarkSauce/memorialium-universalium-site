/**
 * Sets, functions, relations and isomorphism (GEB foundations, station gf05; reused by gf09 and gf22). Pure: no DOM,
 * no clock, no randomness.
 *
 * A relation on n points is a bitmask: bit a*n + b set means a R b. A function m -> n is an array f with f[i] in 0..n-1.
 * A structure is { elements, op } where op[i][j] is the index of elements[i] * elements[j].
 *
 *   powerSet(xs)   grayCode(n) -> subsets of 'abc...' as strings, one change per step
 *   relationsOn(n)   isReflexive, isSymmetric, isAntisymmetric, isTransitive, isTotal (rel, n)   relationStats(n) (cached)
 *   orderShapes(n)   classesOf(rel, n)   relationOf(partition, n)   partitions(n)   bell(n)
 *   functions(m, n)   injections(m, n)   surjections(m, n)   allFunctions(m, n)   bijections(n)
 *   isInjective(f)   isSurjective(f, n)   isBijective(f, m, n)   compose(g, f)   inverse(f, n)
 *   cyclic(n)   Z4, ROTATIONS (computed from turning a square's corners), KLEIN, XOR, SIGN
 *   isHomomorphism(f, A, B)   isomorphisms(A, B)   elementOrders(G)   selfInverse(G)   pqReading(maxHyphens)
 */
import * as pq from '../geb/pq.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

/** Every subset, in binary counting order (element i is in subset k when bit i of k is set). */
export function powerSet(xs) {
  return range(2 ** xs.length).map((k) => xs.filter((_, i) => (k >> i) & 1));
}

/** The reflected Gray code: subsets of the first n letters, each differing from the last by one element. */
export function grayCode(n) {
  return range(2 ** n).map((i) => { const g = i ^ (i >> 1); return [...LETTERS.slice(0, n)].filter((_, b) => (g >> b) & 1).join(''); });
}

const has = (rel, n, a, b) => Math.floor(rel / 2 ** (a * n + b)) % 2 === 1;

export function relationsOn(n) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 4)) throw new RangeError(`relationsOn lists the relations for n = 0..4: ${n}`);
  return range(2 ** (n * n));
}
export const isReflexive = (rel, n) => range(n).every((a) => has(rel, n, a, a));
export const isSymmetric = (rel, n) => range(n).every((a) => range(n).every((b) => !has(rel, n, a, b) || has(rel, n, b, a)));
export const isAntisymmetric = (rel, n) => range(n).every((a) => range(n).every((b) => a === b || !(has(rel, n, a, b) && has(rel, n, b, a))));
export const isTransitive = (rel, n) => range(n).every((a) => range(n).every((b) => !has(rel, n, a, b) || range(n).every((c) => !has(rel, n, b, c) || has(rel, n, a, c))));
export const isTotal = (rel, n) => range(n).every((a) => range(n).every((b) => has(rel, n, a, b) || has(rel, n, b, a)));

const STATS = new Map();
/** Counts of every kind of relation on n points, exhaustively (cached). */
export function relationStats(n) {
  if (STATS.has(n)) return STATS.get(n);
  const s = { all: 0, reflexive: 0, symmetric: 0, antisymmetric: 0, transitive: 0, equivalence: 0, partialOrder: 0, totalOrder: 0 };
  for (const r of relationsOn(n)) {
    const refl = isReflexive(r, n); const sym = isSymmetric(r, n); const anti = isAntisymmetric(r, n); const tr = isTransitive(r, n);
    s.all += 1; s.reflexive += refl; s.symmetric += sym; s.antisymmetric += anti; s.transitive += tr;
    if (refl && sym && tr) s.equivalence += 1;
    if (refl && anti && tr) { s.partialOrder += 1; if (isTotal(r, n)) s.totalOrder += 1; }
  }
  STATS.set(n, Object.freeze(s));
  return STATS.get(n);
}

const permutations = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));

/** Partial orders on n unlabelled points: classes under relabelling. */
export function orderShapes(n) {
  const perms = permutations(range(n)); const seen = new Set();
  for (const r of relationsOn(n)) {
    if (!(isReflexive(r, n) && isAntisymmetric(r, n) && isTransitive(r, n))) continue;
    const canon = Math.min(...perms.map((p) => { let k = 0; for (const a of range(n)) for (const b of range(n)) if (has(r, n, a, b)) k += 2 ** (p[a] * n + p[b]); return k; }));
    seen.add(canon);
  }
  return seen.size;
}

/** The classes of an equivalence relation, each sorted, ordered by least member. */
export function classesOf(rel, n) {
  const out = []; const done = new Set();
  for (const a of range(n)) {
    if (done.has(a)) continue;
    const cls = range(n).filter((b) => has(rel, n, a, b));
    cls.forEach((b) => done.add(b));
    out.push(cls);
  }
  return out;
}

/** The equivalence relation whose classes are the blocks of the partition. */
export function relationOf(partition, n) {
  let r = 0;
  for (const block of partition) for (const a of block) for (const b of block) r += 2 ** (a * n + b);
  if (partition.flat().length !== n) throw new RangeError('a partition covers every point once');
  return r;
}

/** Every partition of 0..n-1, blocks sorted by least member (restricted growth strings). */
export function partitions(n) {
  const out = [];
  const go = (i, blocks) => {
    if (i === n) { out.push(blocks.map((b) => [...b])); return; }
    blocks.forEach((b) => { b.push(i); go(i + 1, blocks); b.pop(); });
    blocks.push([i]); go(i + 1, blocks); blocks.pop();
  };
  go(0, []);
  return out;
}

/** Bell numbers by the Bell triangle. */
export function bell(n) {
  let row = [1];
  for (let i = 0; i < n; i += 1) { const next = [row.at(-1)]; for (const x of row) next.push(next.at(-1) + x); row = next; }
  return row[0];
}

export const functions = (m, n) => n ** m;
export function injections(m, n) { let p = 1; for (let i = 0; i < m; i += 1) p *= n - i; return Math.max(p, 0); }
const choose = (a, b) => { let r = 1; for (let i = 0; i < b; i += 1) r = (r * (a - i)) / (i + 1); return r; };
/** Surjections m -> n by inclusion-exclusion: sum (-1)^k C(n, k) (n - k)^m. */
export function surjections(m, n) { let s = 0; for (let k = 0; k <= n; k += 1) s += (-1) ** k * choose(n, k) * (n - k) ** m; return s; }

/** Every function m -> n as an array, in counting order. */
export function allFunctions(m, n) {
  return range(n ** m).map((k) => range(m).map((i) => Math.floor(k / n ** i) % n));
}
export const bijections = (n) => injections(n, n);

export const isInjective = (f) => new Set(f).size === f.length;
export const isSurjective = (f, n) => new Set(f).size === n && f.every((y) => y >= 0 && y < n);
export const isBijective = (f, m = f.length, n = m) => f.length === m && isInjective(f) && isSurjective(f, n);
/** g ∘ f: first f, then g. */
export const compose = (g, f) => f.map((y) => g[y]);
/** The inverse of f: n -> n, or null when f is not a bijection. */
export function inverse(f, n = f.length) {
  if (!isBijective(f, f.length, n)) return null;
  const g = new Array(n);
  f.forEach((y, x) => { g[y] = x; });
  return g;
}

const table = (elements, op) => Object.freeze({ elements: Object.freeze(elements), op: Object.freeze(elements.map((_, i) => Object.freeze(elements.map((__, j) => op(i, j))))) });
export const cyclic = (n) => table(range(n), (a, b) => (a + b) % n);
export const Z4 = cyclic(4);
export const KLEIN = table(['e', 'a', 'b', 'c'], (a, b) => a ^ b);
export const XOR = table([0, 1], (a, b) => a ^ b);
export const SIGN = table([1, -1], (a, b) => [1, -1].indexOf([1, -1][a] * [1, -1][b]));

/** The square's rotations, computed by composing corner permutations; listed by quarter turns 0, 2, 1, 3. */
export const ROTATIONS = (() => {
  const turns = [0, 2, 1, 3];
  const perm = (k) => range(4).map((v) => (v + k) % 4);
  const perms = turns.map(perm);
  const after = (p, q) => q.map((v) => p[v]);
  const find = (p) => perms.findIndex((x) => x.every((v, i) => v === p[i]));
  const t = table(turns.map((k) => `R${90 * k}`), (i, j) => find(after(perms[i], perms[j])));
  return Object.freeze({ ...t, turns: Object.freeze(turns) });
})();

/** Does f carry the operation of A to that of B? f(a * b) = f(a) • f(b) for every pair. */
export function isHomomorphism(f, A, B) {
  return A.elements.every((_, a) => A.elements.every((__, b) => f[A.op[a][b]] === B.op[f[a]][f[b]]));
}

/** Every isomorphism A -> B, found by trying every bijection (lexicographic order). */
export function isomorphisms(A, B) {
  if (A.elements.length !== B.elements.length) return [];
  return permutations(range(B.elements.length)).filter((f) => isHomomorphism(f, A, B));
}

const identity = (G) => G.elements.findIndex((_, e) => G.elements.every((__, x) => G.op[e][x] === x && G.op[x][e] === x));
/** The order of each element: the least k with x^k = e. */
export function elementOrders(G) {
  const e = identity(G);
  return G.elements.map((_, x) => { let y = x; let k = 1; while (y !== e) { y = G.op[y][x]; k += 1; if (k > G.elements.length) return Infinity; } return k; });
}
/** How many elements equal their own inverse (x * x = e). */
export const selfInverse = (G) => { const e = identity(G); return G.elements.filter((_, x) => G.op[x][x] === e).length; };

/** The pq strings x p y q z with runs 1..max read as sums: theorems, true sums, and the "taken from" reading. */
export function pqReading(maxHyphens = 5) {
  const all = [];
  for (let x = 1; x <= maxHyphens; x += 1) for (let y = 1; y <= maxHyphens; y += 1) for (let z = 1; z <= maxHyphens; z += 1) all.push(pq.string(x, y, z));
  const theorems = all.filter(pq.isTheorem);
  const trueSums = all.filter((s) => { const t = pq.parse(s); return t.x + t.y === t.z; });
  const same = theorems.length === trueSums.length && theorems.every((s, i) => s === trueSums[i]);
  const takenFromTrue = theorems.every((s) => { const t = pq.parse(s); return t.z - t.y === t.x; });
  return { strings: all.length, theorems, trueSums, same, takenFromTrue };
}
