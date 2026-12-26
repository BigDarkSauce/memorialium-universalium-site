/**
 * Ackermann, unbounded search and partial functions (GEB foundations, station gf14; read by its film, dives and lesson
 * u14). Pure: no DOM, no clock, no randomness; BigInt where values outgrow 2^53. Reuses geb/loops.js (Ackermann's closed
 * forms) and induction.js (owner of collatzSteps); the normal form runs turing.js machines.
 *
 *   ackermann(m, n) -> { value, maxDepth }   by an explicit stack of pending first arguments (pop m: m = 0 adds one to the
 *                      value; value 0 pushes m - 1 and sets 1; otherwise pushes m - 1, then m, and takes one off the value)
 *   callCount(m, n) -> invocations of the plain three-equation recursion     closedRow(m, n) -> BigInt (m <= 4) | null
 *   ackLess(v, k, n) -> whether v < A(k, n), exactly, also where A(k, n) cannot be written out
 *   lemmaChecks() -> L1-L3 on m <= 3, n <= 10; L5 on k <= 1, n <= 10; L6 on x, y <= 10 (each a check, not the proof)
 *   dominatingLevel(f, N, arity) -> the least k with f(x) < A(k, max x) for every x in 0..N (null past level 6)
 *   SHELF -> the hold's functions { add, mul, exp, fact }
 *   mu(pred, limit) -> { value, tested } | { searching: true, tested }   (a cut-off search never says "no answer")
 *   collatz(n), collatzPeak(n), collatzRecord(N) -> [start, steps] of the longest run among starts 1..N-1
 *   goldbachUpTo(N) -> { evens, passes, firstCounterexample }
 *   normalForm(table, tape) -> { strip, configs, checks, output, T }: phi_e(x) = U(mu y T(e, x, y)) on one run
 *   checkStrip(table, tape, strip) -> T: the strip starts right, every step follows by one rule, the last halts
 *   corruptions(strip) -> 20 strips each spoiled in one place (for the light table's pile of rejected strips)
 */
import { ackermannBig } from '../geb/loops.js';
import { collatzSteps, collatzPeak as peak, isPrime } from './induction.js';
import { run } from './turing.js';

const whole = (n) => Number.isInteger(n) && n >= 0;

// ---- Ackermann ------------------------------------------------------------------------------------------------------
/** @param {number} m @param {number} n @returns {{ value: number, maxDepth: number }} */
export function ackermann(m, n) {
  if (!whole(m) || !whole(n) || m > 3) throw new RangeError(`the stack evaluation runs A(m, n) for m <= 3: ${m}, ${n}`);
  const stack = [m]; let value = n; let maxDepth = 0;
  while (stack.length) {
    if (stack.length > maxDepth) maxDepth = stack.length;
    const k = stack.pop();
    if (k === 0) value += 1;
    else if (value === 0) { stack.push(k - 1); value = 1; } else { stack.push(k - 1, k); value -= 1; }
  }
  return { value, maxDepth };
}

/** Invocations of A(0, n) = n + 1, A(m + 1, 0) = A(m, 1), A(m + 1, n + 1) = A(m, A(m + 1, n)), each call counted. */
export function callCount(m, n) {
  if (!whole(m) || !whole(n) || m > 3) throw new RangeError(`callCount runs m <= 3: ${m}, ${n}`);
  // frames: [m, n, stage]; stage 0 = entered, 1 = waiting for the inner A(m, n - 1)
  let calls = 0; let ret = 0; const frames = [[m, n, 0]];
  while (frames.length) {
    const f = frames.at(-1);
    if (f[2] === 0) {
      calls += 1;
      if (f[0] === 0) { ret = f[1] + 1; frames.pop(); } else if (f[1] === 0) { frames.pop(); frames.push([f[0] - 1, 1, 0]); } else { f[2] = 1; frames.push([f[0], f[1] - 1, 0]); }
    } else { frames.pop(); frames.push([f[0] - 1, ret, 0]); }
  }
  return calls;
}

/** @returns {bigint|null} the closed forms n + 1, n + 2, 2n + 3, 2^(n+3) - 3, 2↑↑(n+3) - 3 (geb/loops.js) */
export const closedRow = (m, n) => ackermannBig(m, n);

const INF = null;
const bits = (v) => BigInt(v.toString(2).length);
/** A(k, n) if it is at most cap, else null. n may be a BigInt. */
function capped(k, n, cap) {
  const N = BigInt(n); let v;
  if (k === 0) v = N + 1n;
  else if (k === 1) v = N + 2n;
  else if (k === 2) v = 2n * N + 3n;
  else if (k === 3) { if (N + 3n > bits(cap) + 1n) return INF; v = 2n ** (N + 3n) - 3n; } else {
    let x = capped(k - 1, 1n, cap);
    for (let i = 0n; i < N; i += 1n) { if (x === INF) return INF; x = capped(k - 1, x, cap); }
    v = x;
  }
  return v === INF || v > cap ? INF : v;
}

/** @param {bigint|number} v @param {number} k @param {number|bigint} n @returns {boolean} v < A(k, n) */
export function ackLess(v, k, n) {
  const V = BigInt(v);
  if (V < 0n) return true;
  const a = capped(k, n, V + 1n);
  return a === INF || a > V;
}

/** A(k1, n1) <= A(k2, n2), with the left side writable (k1 <= 3). */
const leq = (k1, n1, k2, n2) => ackLess(closedRow(k1, n1) - 1n, k2, n2);

export function lemmaChecks() {
  const mono = { cases: 0, fails: 0 }; const l5 = { cases: 0, fails: 0 }; const l6 = { cases: 0, fails: 0 };
  for (let m = 0; m <= 3; m += 1) for (let n = 0; n <= 10; n += 1) {
    mono.cases += 1;
    const a = closedRow(m, n); const b = closedRow(m, n + 1);
    const ok = a > BigInt(n) && a < b && leq(m, n + 1, m + 1, n);
    if (!ok) mono.fails += 1;
  }
  for (let k = 0; k <= 1; k += 1) for (let n = 0; n <= 10; n += 1) {
    l5.cases += 1;
    if (!ackLess(closedRow(k, Number(closedRow(k, n))), k + 2, n)) l5.fails += 1;
  }
  for (let x = 0; x <= 10; x += 1) for (let y = 0; y <= 10; y += 1) {
    l6.cases += 1;
    if (!ackLess(x + y, 2, Math.max(x, y))) l6.fails += 1;
  }
  return { mono, l5, l6 };
}

/** @param {(...xs: number[]) => number|bigint} f @param {number} N @param {number} arity */
export function dominatingLevel(f, N, arity = 1) {
  const tuples = [[]];
  for (let i = 0; i < arity; i += 1) tuples.splice(0, tuples.length, ...tuples.flatMap((t) => Array.from({ length: N + 1 }, (_, x) => [...t, x])));
  const values = tuples.map((t) => [BigInt(f(...t)), t.length ? Math.max(...t) : 0]);
  for (let k = 0; k <= 6; k += 1) if (values.every(([v, mx]) => ackLess(v, k, mx))) return k;
  return null;
}

const factBig = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i += 1n) f *= i; return f; };
export const SHELF = Object.freeze({
  add: Object.freeze({ arity: 2, f: (x, y) => x + y }),
  mul: Object.freeze({ arity: 2, f: (x, y) => x * y }),
  exp: Object.freeze({ arity: 2, f: (x, y) => BigInt(x) ** BigInt(y) }),
  fact: Object.freeze({ arity: 1, f: factBig }),
});

// ---- unbounded search -----------------------------------------------------------------------------------------------
/** @param {(y: number) => boolean} pred @param {number} limit how many tests before the film stops watching */
export function mu(pred, limit) {
  for (let y = 0; y < limit; y += 1) if (pred(y)) return { value: y, tested: y + 1 };
  return { searching: true, tested: limit };
}

export const collatz = (n) => collatzSteps(n);
export const collatzPeak = (n) => peak(n);
export function collatzRecord(N) {
  let best = [0, -1];
  for (let n = 1; n < N; n += 1) { const s = collatzSteps(n); if (s > best[1]) best = [n, s]; }
  return best;
}

export function goldbachUpTo(N) {
  let evens = 0; let passes = 0; let firstCounterexample = null;
  for (let n = 4; n <= N; n += 2) {
    evens += 1; let ok = false;
    for (let p = 2; p <= n / 2 && !ok; p += 1) if (isPrime(p) && isPrime(n - p)) ok = true;
    if (ok) passes += 1; else if (firstCounterexample === null) firstCounterexample = n;
  }
  return { evens, passes, firstCounterexample };
}

// ---- Kleene's normal form -------------------------------------------------------------------------------------------
const same = (a, b) => a.state === b.state && a.head === b.head && a.low === b.low && a.cells.length === b.cells.length && a.cells.every((c, i) => c === b.cells[i]);

/** The configuration after one rule of the table, worked out from the configuration alone (null when none applies). */
function stepConfig(table, c) {
  const blank = table.blank ?? 0;
  const rule = table.rules.find(([st, read]) => st === c.state && read === (c.cells[c.head - c.low] ?? blank));
  if (!rule) return null;
  const [, , write, move, next] = rule;
  const cells = [...c.cells]; cells[c.head - c.low] = write;
  const head = c.head + (move === 'R' ? 1 : move === 'L' ? -1 : 0);
  let low = c.low;
  if (head < low) { cells.unshift(blank); low = head; }
  if (head > low + cells.length - 1) cells.push(blank);
  return { state: next, head, low, cells };
}

const startConfig = (table, tape) => ({ state: table.start, head: 0, low: 0, cells: tape.length ? [...tape] : [table.blank ?? 0] });

/** T(e, x, y): bounded work, at most one rule lookup per pair of neighbouring configurations. */
export function checkStrip(table, tape, strip) {
  if (!Array.isArray(strip) || !strip.length) return false;
  if (!same(strip[0], startConfig(table, tape))) return false;
  for (let i = 0; i + 1 < strip.length; i += 1) {
    if (strip[i].state === table.halt) return false;
    const next = stepConfig(table, strip[i]);
    if (!next || !same(next, strip[i + 1])) return false;
  }
  return strip.at(-1).state === table.halt;
}

/** @param {{ start: string, halt: string, blank?: any, rules: any[][] }} table @param {any[]} tape */
export function normalForm(table, tape, { limit = 10000 } = {}) {
  const r = run(table, { tape, limit, trace: true });
  const strip = r.configs;
  const T = checkStrip(table, tape, strip);
  return { strip, configs: strip.length, checks: strip.length - 1, output: T ? strip.at(-1).cells.filter((c) => c === 1).length : null, T };
}

/** Twenty strips, each spoiled in one place: 8 wrong states, 8 flipped squares, 2 dropped frames, 1 swap, 1 cut ending. */
export function corruptions(strip) {
  const out = []; const states = [...new Set(strip.map((c) => c.state))];
  const copy = (c) => ({ ...c, cells: [...c.cells] });
  for (let i = 1; i <= 8; i += 1) {
    const k = Math.min(i, strip.length - 1); const s = strip.map(copy);
    s[k] = { ...s[k], state: states.find((q) => q !== s[k].state) };
    out.push(s);
  }
  for (let i = 1; i <= 8; i += 1) {
    const k = Math.min(i, strip.length - 1); const s = strip.map(copy);
    s[k].cells[0] = s[k].cells[0] === 1 ? 0 : 1;
    out.push(s);
  }
  out.push(strip.filter((_, i) => i !== 3).map(copy), strip.filter((_, i) => i !== 5).map(copy));
  const sw = strip.map(copy); [sw[4], sw[5]] = [sw[5], sw[4]]; out.push(sw);
  out.push(strip.slice(0, -1).map(copy));
  return out;
}
