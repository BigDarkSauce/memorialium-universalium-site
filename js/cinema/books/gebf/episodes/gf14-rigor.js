/**
 * Station gf14 (book gebf): the proofs of the casts of its three films (gf14, gf14d1, gf14d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/mu.js, gf14-cinema.js, turing.js) and
 * checks them against arithmetic written here, over a declared exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as M from '../../../../core/gebf/mu.js';
import * as C from '../../../../core/gebf/gf14-cinema.js';
import { ADDER } from '../../../../core/gebf/turing.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const primeJS = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
/** Ackermann's value by plain recursion with a memo (a second, independent evaluation). */
const memo = new Map();
const ackRec = (m, n) => { const key = `${m},${n}`; if (memo.has(key)) return memo.get(key); let v; if (m === 0) v = n + 1; else if (n === 0) v = ackRec(m - 1, 1); else v = ackRec(m - 1, ackRec(m, n - 1)); memo.set(key, v); return v; };
const tapeOf = (a, b) => [...Array(a).fill(1), 0, ...Array(b).fill(1)];
/** Collatz steps by a second implementation: the shortcut map (3n + 1) / 2 counts two steps at once. */
const stepsAlt = (n) => { let s = 0; let x = n; while (x !== 1) { if (x % 2) { x = (3 * x + 1) / 2; s += 2; } else { x /= 2; s += 1; } } return s; };

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf14 ---------------------------------------------------
  'gf14.towers': P('The steps hold Ackermann\'s rows: for m ≤ 3 and n ≤ 8 the stack evaluation, plain recursion and the closed forms n + 1, n + 2, 2n + 3, 2ⁿ⁺³ − 3 agree; and row 4 iterates row 3: A(4, 0) = A(3, 1) and A(4, 1) = A(3, A(4, 0)).',
    () => {
      let cases = 0;
      for (let m = 0; m <= 3; m += 1) for (let n = 0; n <= 8; n += 1) {
        cases += 1; const v = M.ackermann(m, n).value; const closed = [n + 1, n + 2, 2 * n + 3, 2 ** (n + 3) - 3][m];
        if (v !== ackRec(m, n) || v !== closed || BigInt(v) !== M.closedRow(m, n)) return no(cases, `A(${m}, ${n})`);
      }
      cases += 1; if (M.closedRow(4, 0) !== BigInt(ackRec(3, 1))) return no(cases, 'A(4, 0)');
      cases += 1; if (M.closedRow(4, 1) !== M.closedRow(3, Number(M.closedRow(4, 0)))) return no(cases, 'A(4, 1)');
      return ok(cases);
    }, { cases: 38, domain: 'm ≤ 3 with n ≤ 8, and A(4, 0), A(4, 1)' }),
  'gf14.ratchet': P('The pair only goes down: in the plain recursion of A(m, n) for every m ≤ 2, n ≤ 6 and m = 3, n ≤ 2, every call\'s pair is lexicographically smaller than the pair of the call that made it; and m + n alone is not: some call has a larger sum than its maker.',
    () => {
      let cases = 0; let sumUp = false;
      const roots = []; for (let m = 0; m <= 2; m += 1) for (let n = 0; n <= 6; n += 1) roots.push([m, n]); for (let n = 0; n <= 2; n += 1) roots.push([3, n]);
      for (const [m0, n0] of roots) {
        const stack = [[m0, n0]];
        while (stack.length) {
          const [m, n] = stack.pop(); if (m === 0) continue;
          const kids = n === 0 ? [[m - 1, 1]] : [[m, n - 1], [m - 1, ackRec(m, n - 1)]];
          for (const k of kids) { cases += 1; if (!C.lexLess(k, [m, n])) return no(cases, `(${k}) under (${m}, ${n})`); if (k[0] + k[1] > m + n) sumUp = true; stack.push(k); }
        }
      }
      cases += 1; if (!sumUp) return no(cases, 'm + n never grew');
      return ok(cases);
    }),
  'gf14.flood': P('The flood\'s levels are the least rows that top each post: for x + y, x · y, xʸ and n! on inputs up to 10, every value lies below A(L, max of the inputs) at the computed level L, and some value does not at L − 1 (A written out exactly for rows up to 3 and row 4 up to n = 2, larger values of row 4 exceeding every value here).',
    () => {
      let cases = 0;
      const A = (k, n) => (k <= 3 ? M.closedRow(k, n) : n <= 2 ? M.closedRow(4, n) : 10n ** 100n);
      for (const key of ['add', 'mul', 'exp', 'fact']) {
        const { f, arity } = M.SHELF[key]; const L = M.dominatingLevel(f, 10, arity);
        const tuples = arity === 1 ? Array.from({ length: 11 }, (_, x) => [x]) : Array.from({ length: 121 }, (_, i) => [Math.floor(i / 11), i % 11]);
        let failsBelow = false;
        for (const t of tuples) {
          cases += 1; const v = BigInt(f(...t)); const mx = Math.max(...t);
          if (!(v < A(L, mx))) return no(cases, `${key}(${t}) at level ${L}`);
          if (L > 0 && !(v < A(L - 1, mx))) failsBelow = true;
        }
        cases += 1; if (!failsBelow) return no(cases, `${key} is already topped at level ${L - 1}`);
      }
      return ok(cases);
    }, { cases: 121 * 3 + 11 + 4, domain: 'x + y, x · y, xʸ on x, y ≤ 10 and n! on n ≤ 10, with each level\'s minimality' }),
  'gf14.cave': P('The lantern\'s search is the least witness or none: for c = 0..39, μy [y² ≥ c] returns the least such y after y + 1 tests, and μy [y² = c] with 1000 tests returns √c when c is a square and otherwise reports "still searching" (never a value).',
    () => {
      let cases = 0;
      for (let c = 0; c < 40; c += 1) {
        cases += 1; const r = M.mu((y) => y * y >= c, 1000); const least = Math.ceil(Math.sqrt(c)); if (r.value !== least || r.tested !== least + 1) return no(cases, `y² ≥ ${c}`);
        cases += 1; const q = M.mu((y) => y * y === c, 1000); const sq = Number.isInteger(Math.sqrt(c));
        if (sq ? q.value !== Math.sqrt(c) : !(q.searching && q.tested === 1000 && !('value' in q))) return no(cases, `y² = ${c}`);
      }
      return ok(cases);
    }, { cases: 80, domain: 'c = 0..39, both searches' }),
  // ---------------------------------------------------------------- gf14d1 -------------------------------------------------
  'gf14d1.hail': P('The hailstone\'s path is the Collatz process: for starts 1..30 the trajectory drawn ends at 1, each value follows its predecessor by n/2 or 3n + 1, and its length matches a second count by the shortcut map (3n + 1)/2.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 30; n += 1) {
        cases += 1; const t = C.trajectory(n);
        if (t.at(-1) !== 1 || t.some((x, i) => i && x !== (t[i - 1] % 2 ? 3 * t[i - 1] + 1 : t[i - 1] / 2))) return no(cases, `trajectory of ${n}`);
        if (t.length - 1 !== stepsAlt(n) || Math.max(...t) !== M.collatzPeak(n)) return no(cases, `steps of ${n}`);
      }
      return ok(cases);
    }, { cases: 30, domain: 'starts 1..30' }),
  'gf14d1.record': P('The record is the longest run: for N = 50, 100, …, 1000 the start collatzRecord finds has the most steps among 1..N − 1 by a direct count, and no earlier start ties it.',
    () => {
      let cases = 0;
      for (let N = 50; N <= 1000; N += 50) {
        cases += 1; const [s, k] = M.collatzRecord(N); let best = -1; let at = 0;
        for (let n = 1; n < N; n += 1) { const c = stepsAlt(n); if (c > best) { best = c; at = n; } }
        if (s !== at || k !== best) return no(cases, `N = ${N}`);
      }
      return ok(cases);
    }, { cases: 20, domain: 'N = 50, 100, …, 1000' }),
  'gf14d1.goldbach': P('Each even number from 4 to 1000 passes: its least prime p with n − p prime is found by the film\'s search, both parts are prime by trial division, and no smaller prime works; so the 499 tests G(n) all fail and the search runs on.',
    () => {
      let cases = 0;
      for (let n = 4; n <= 1000; n += 2) {
        cases += 1; const p = C.minimalPartition(n);
        if (p === null || !primeJS(p) || !primeJS(n - p)) return no(cases, `n = ${n}`);
        for (let q = 2; q < p; q += 1) if (primeJS(q) && primeJS(n - q)) return no(cases, `${n}: ${q} is smaller`);
      }
      if (M.goldbachUpTo(1000).passes !== cases) return no(cases, 'count');
      return ok(cases);
    }, { cases: 499, domain: 'every even n from 4 to 1000' }),
  'gf14d1.shape': P('A fenced search decides: for every N from 4 to 120, "every even number from 4 to N is a sum of two primes" is settled by a search that ends, and its verdict agrees with a direct check.',
    () => {
      let cases = 0;
      for (let N = 4; N <= 120; N += 2) {
        cases += 1; const g = M.goldbachUpTo(N); let all = true;
        for (let n = 4; n <= N; n += 2) { let f = false; for (let p = 2; p <= n - 2 && !f; p += 1) if (primeJS(p) && primeJS(n - p)) f = true; if (!f) all = false; }
        if ((g.passes === g.evens) !== all || g.evens !== (N - 2) / 2) return no(cases, `N = ${N}`);
      }
      return ok(cases);
    }, { cases: 59, domain: 'N = 4, 6, …, 120' }),
  // ---------------------------------------------------------------- gf14d2 -------------------------------------------------
  'gf14d2.filmstrip': P('The strip is the run and U reads the sum: for a, b ≤ 4 the unary adder\'s strip on 1ᵃ0 1ᵇ starts right, is accepted by T, and its last frame holds a + b ones.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; const nf = M.normalForm(ADDER, tapeOf(a, b));
        if (!nf.T || nf.output !== a + b) return no(cases, `${a} + ${b}`);
      }
      return ok(cases);
    }, { cases: 25, domain: 'a, b ≤ 4' }),
  'gf14d2.check': P('Checking is bounded: for a, b ≤ 4 the strip has a + b + 4 frames (one more than the a + b + 3 steps the machine ran), so T makes exactly as many rule lookups as there are neighbouring pairs, and the strip is accepted with every frame in place.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; const nf = M.normalForm(ADDER, tapeOf(a, b));
        if (nf.checks !== nf.configs - 1 || nf.configs !== a + b + 4 || !M.checkStrip(ADDER, tapeOf(a, b), nf.strip)) return no(cases, `${a} + ${b}`);
      }
      return ok(cases);
    }, { cases: 25, domain: 'a, b ≤ 4' }),
  'gf14d2.reject': P('Every spoiled strip is rejected: for a, b from 1 to 3, each of the twenty strips spoiled in one place (a wrong state, a flipped square, a dropped frame, a swap, a cut ending) fails T, while the unspoiled strip passes.',
    () => {
      let cases = 0;
      for (let a = 1; a <= 3; a += 1) for (let b = 1; b <= 3; b += 1) {
        const tape = tapeOf(a, b); const nf = M.normalForm(ADDER, tape);
        cases += 1; if (!M.checkStrip(ADDER, tape, nf.strip)) return no(cases, `${a} + ${b} unspoiled`);
        for (const s of M.corruptions(nf.strip)) { cases += 1; if (M.checkStrip(ADDER, tape, s)) return no(cases, `${a} + ${b} spoiled strip passed`); }
      }
      return ok(cases);
    }, { cases: 9 * 21, domain: 'a, b = 1..3, the strip and its twenty spoilings' }),
  'gf14d2.sigma': P('A strip answers only its own question: for a, b from 1 to 3, the strip of one input is rejected as a run on every other input (T(e, x, y) fails), so "some strip passes" depends on x.',
    () => {
      let cases = 0; const pairs = []; for (let a = 1; a <= 3; a += 1) for (let b = 1; b <= 3; b += 1) pairs.push([a, b]);
      for (const [a, b] of pairs) {
        const strip = M.normalForm(ADDER, tapeOf(a, b)).strip;
        for (const [c, d] of pairs) { if (a === c && b === d) continue; cases += 1; if (M.checkStrip(ADDER, tapeOf(c, d), strip)) return no(cases, `${a} + ${b} on ${c} + ${d}`); }
      }
      return ok(cases);
    }, { cases: 72, domain: 'ordered pairs of distinct inputs a, b = 1..3' }),
});
