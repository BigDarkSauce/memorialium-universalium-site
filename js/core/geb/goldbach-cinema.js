/**
 * Goldbach, its mirror and the wondrous numbers, computed (pure; for episode 15's deep dive 10, ep15-d10.js), after the
 * Aria with Diverse Variations dialogue.
 *
 *   sieve(n) · isPrime(n) · goldbachWays(n) -> [[p, q]] odd primes p ≤ q with p + q = n
 *   factor(n) -> prime factors · threePrimes(n) -> [p, q, r] or null · primePlusAlmost(n) -> [p, m] with m having ≤ 2 prime factors
 *   sumSearch(n) -> { found, looks }  (bounded by n) · differenceSearch(n, cap) -> { found, p, q, looks }  (no bound but the cap)
 *   collatz(n) -> { steps, peak, path }
 */
const LIMIT = 200000;
const SIEVE = (() => { const s = new Uint8Array(LIMIT + 1).fill(1); s[0] = 0; s[1] = 0; for (let i = 2; i * i <= LIMIT; i += 1) if (s[i]) for (let j = i * i; j <= LIMIT; j += i) s[j] = 0; return s; })();
export const isPrime = (n) => (n <= LIMIT ? SIEVE[n] === 1 : (() => { for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return n > 1; })());

export function goldbachWays(n) { const out = []; for (let p = 3; p <= n / 2; p += 2) if (isPrime(p) && isPrime(n - p)) out.push([p, n - p]); return out; }
export function factor(n) { const out = []; let m = n; for (let d = 2; d * d <= m; d += 1) while (m % d === 0) { out.push(d); m /= d; } if (m > 1) out.push(m); return out; }
export function threePrimes(n) {
  for (let p = 2; p <= n; p += 1) if (isPrime(p)) for (let q = p; q <= n - p; q += 1) if (isPrime(q) && isPrime(n - p - q) && n - p - q >= q) return [p, q, n - p - q];
  return null;
}
export function primePlusAlmost(n) { for (let p = 2; p < n; p += 1) if (isPrime(p) && factor(n - p).length <= 2 && n - p > 1) return [p, n - p]; return null; }

/** The sum test: try p = 3, 5, ... up to n/2; it is sure to stop, after at most n/4 looks. */
export function sumSearch(n) { let looks = 0; for (let p = 3; p <= n / 2; p += 2) { looks += 1; if (isPrime(p) && isPrime(n - p)) return { found: true, looks, p, q: n - p }; } return { found: false, looks }; }
/** The difference test: try p = 3, 5, 7, ... and ask whether p + n is prime; nothing bounds p, so only a cap stops it. */
export function differenceSearch(n, cap = 100000) { let looks = 0; for (let p = 3; p <= cap; p += 2) { looks += 1; if (isPrime(p) && isPrime(p + n)) return { found: true, looks, p, q: p + n }; } return { found: false, looks }; }

export function collatz(n) { const path = [n]; let x = n; while (x !== 1) { x = x % 2 ? 3 * x + 1 : x / 2; path.push(x); } return { steps: path.length - 1, peak: Math.max(...path), path }; }
