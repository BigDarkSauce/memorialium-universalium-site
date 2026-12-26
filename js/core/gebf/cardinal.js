/**
 * Counting the infinite (GEB foundations, station gf06; reused by gf10 and gf13). Pure: no DOM, no clock, no randomness;
 * BigInt where sizes pass 2^53. Owns Cantor pairing: gf13's primrec.pair is tested against cardinal.pair.
 *
 *   pair(x, y) = (x + y)(x + y + 1)/2 + y (Number or BigInt in, the same out)   unpair(z) -> [x, y]
 *   unpairTrace(z) -> { w, triangular, x, y }: the diagonal w, the triangular number w(w + 1)/2 it starts at
 *   calkinWilf(k) -> the first k terms [p, q] (cached)    shortlex(alphabet, k) -> the first k strings
 *   countUpTo(k, n) -> strings of length <= n over k letters, a BigInt: (k^(n+1) - 1)/(k - 1)
 *   cantorCheck(n) -> { maps, missed }: every f: A -> P(A), |A| = n, misses D = { a : a not in f(a) } (cached)
 *   hotel(rule, n) -> { injective, freed, firstFreed } on guests and seats 0..n-1    squaresUpTo(n)
 *   sbBijection([p, q]) -> h(x) for [0, 1] -> [0, 1): x/2 on the chain 1, 1/2, 1/4, ..., x elsewhere   sbInverse(y)
 */

const isqrtN = (x) => { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r -= 1; while ((r + 1) * (r + 1) <= x) r += 1; return r; };
function isqrtB(x) {
  if (x < 2n) return x;
  let r = BigInt(Math.floor(Math.sqrt(Number(x))));
  while (r * r > x) r -= 1n;
  while ((r + 1n) * (r + 1n) <= x) r += 1n;
  return r;
}

/** @template {number|bigint} T @param {T} x @param {T} y @returns {T} */
export function pair(x, y) {
  if (typeof x === 'bigint' || typeof y === 'bigint') { const X = BigInt(x); const Y = BigInt(y); return ((X + Y) * (X + Y + 1n)) / 2n + Y; }
  if (!(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0)) throw new RangeError(`pair takes natural numbers: ${x}, ${y}`);
  const z = ((x + y) * (x + y + 1)) / 2 + y;
  if (!Number.isSafeInteger(z)) throw new RangeError('pair outgrew the safe integers: pass BigInts');
  return z;
}

/** The diagonal w holding z, the triangular number it starts at, and the pair. */
export function unpairTrace(z) {
  if (typeof z === 'bigint') {
    const w = (isqrtB(8n * z + 1n) - 1n) / 2n; const t = (w * (w + 1n)) / 2n; const y = z - t;
    return { w, triangular: t, x: w - y, y };
  }
  if (!(Number.isSafeInteger(z) && z >= 0)) throw new RangeError(`unpair takes a natural number: ${z}`);
  const w = Math.floor((isqrtN(8 * z + 1) - 1) / 2); const t = (w * (w + 1)) / 2; const y = z - t;
  return { w, triangular: t, x: w - y, y };
}

export const unpair = (z) => { const { x, y } = unpairTrace(z); return [x, y]; };

const CW = [[1, 1]];
/** The Calkin-Wilf sequence: next = 1/(2 floor(x) - x + 1), in exact integers. */
export function calkinWilf(k) {
  while (CW.length < k) {
    const [p, q] = CW.at(-1);
    CW.push([q, 2 * Math.floor(p / q) * q - p + q]);
  }
  return CW.slice(0, k);
}

/** The first k strings over the alphabet in shortlex order (by length, then letter by letter in the alphabet's order). */
export function shortlex(alphabet, k) {
  const A = [...alphabet]; const out = [''];
  for (let len = 1; out.length < k; len += 1) {
    let layer = out.filter((s) => s.length === len - 1);
    layer = layer.flatMap((s) => A.map((c) => s + c));
    for (const s of layer) { if (out.length >= k) break; out.push(s); }
  }
  return out.slice(0, k);
}

/** @returns {bigint} the number of strings of length 0..n over k letters */
export function countUpTo(k, n) {
  const K = BigInt(k); const N = BigInt(n);
  return K === 1n ? N + 1n : (K ** (N + 1n) - 1n) / (K - 1n);
}

const CANTOR = new Map();
/** Every f: A -> P(A) with |A| = n (subsets as bitmasks), and how many miss D = { a : a not in f(a) }. */
export function cantorCheck(n) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 4)) throw new RangeError(`cantorCheck is exhaustive for n = 0..4: ${n}`);
  if (CANTOR.has(n)) return CANTOR.get(n);
  const sub = 2 ** n; const maps = sub ** n; let missed = 0;
  for (let m = 0; m < maps; m += 1) {
    const f = []; let x = m;
    for (let a = 0; a < n; a += 1) { f.push(x % sub); x = Math.floor(x / sub); }
    let D = 0;
    for (let a = 0; a < n; a += 1) if (!((f[a] >> a) & 1)) D |= 1 << a;
    if (!f.includes(D)) missed += 1;
  }
  const out = Object.freeze({ maps, missed });
  CANTOR.set(n, out);
  return out;
}

/**
 * Moving guest m to seat rule(m), on guests and seats 0..n-1: is the move injective, and how many seats are freed?
 * (Freed seats are counted correctly for rules with rule(m) >= m, so no guest beyond n lands below n.)
 */
export function hotel(rule, n = 1000) {
  const image = new Set(); let injective = true;
  for (let m = 0; m < n; m += 1) { const s = rule(m); if (image.has(s)) injective = false; image.add(s); }
  const free = [];
  for (let s = 0; s < n; s += 1) if (!image.has(s)) free.push(s);
  return { injective, freed: free.length, firstFreed: free.slice(0, 5) };
}

export const squaresUpTo = (n) => isqrtN(n);

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const reduce = ([p, q]) => { if (p === 0) return [0, 1]; const g = gcd(p, q); return [p / g, q / g]; };
const powerOfTwo = (q) => q >= 1 && (q & (q - 1)) === 0;

/** h: [0, 1] -> [0, 1), a bijection built from x -> x/2 and the inclusion back; rationals as [p, q]. */
export function sbBijection(x) {
  const [p, q] = reduce(x);
  if (p < 0 || p > q) throw new RangeError('h is defined on [0, 1]');
  return p === 1 && powerOfTwo(q) ? [1, 2 * q] : [p, q];
}

/** The inverse of h on [0, 1). */
export function sbInverse(y) {
  const [p, q] = reduce(y);
  if (p < 0 || p >= q) throw new RangeError('the inverse is defined on [0, 1)');
  return p === 1 && powerOfTwo(q) ? [1, q / 2] : [p, q];
}
