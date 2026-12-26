/**
 * Station gf02 (book gebf): the proofs of the casts of its three films (gf02, gf02d1, gf02d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/induction.js, gf02-cinema.js,
 * ./gf02-values.js, ./gf02-kit.js) over twenty or more cases that could each fail, or over a declared exhaustive domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as I from '../../../../core/gebf/induction.js';
import * as C from '../../../../core/gebf/gf02-cinema.js';
import { CLAIMS, callTree, orbit } from './gf02-values.js';
import { leftAfter } from './gf02-sets.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const outerS = (line) => /^(S*)\(/.exec(line)?.[1].length ?? 0;

/** Every string of '(' and ')' of length 0..max. */
function allBrackets(max) {
  const out = [''];
  for (let len = 1; len <= max; len += 1) for (let m = 0; m < 2 ** len; m += 1) out.push(Array.from({ length: len }, (_, i) => ((m >> i) & 1 ? ')' : '(')).join(''));
  return out;
}
const BRACKETS = allBrackets(12);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf02 ---------------------------------------------------
  'gf02.cairns': P('Each use of a + Sb = S(a + b) moves one S outside the bracket, as one stone moves to the first cairn: for a, b = 0..6 the trace has b + 1 rewrites, line k has k outer S\'s (= stones on the first cairn minus a) and numeral(b - k) inside (= stones left on the second), and it ends at numeral(a + b); 2 x b ends at numeral(2b).',
    () => every(grid(range(0, 6), range(0, 6)), ([a, b]) => {
      const tr = I.addTrace(a, b);
      if (tr.at(-1) !== I.numeral(a + b)) return `ends at ${tr.at(-1)}`;
      if (b > 0 && tr.length !== b + 2) return `${tr.length} lines`;
      for (let k = 1; k <= b; k += 1) {
        if (leftAfter(a, k) - a !== outerS(tr[k])) return `line ${k}: ${tr[k]}`;
        if (!tr[k].includes(`+${I.numeral(b - k)})`)) return `line ${k} keeps ${b - k} stones: ${tr[k]}`;
      }
      if (I.valueOf(I.mulTrace(a, b).at(-1)) !== a * b) return 'times';
      return true;
    })),
  'gf02.dominoes': P('A row falls exactly as far as induction carries: for five claims and bases 0..8 the drawn row (chain) stops at the last n before the first failure from the base, falls through the end iff no claim fails, and never falls when the base is false; and every line of the sum formula\'s step is equal for n = 0..100.',
    () => {
      const claims = Object.values(CLAIMS);
      const r = every(grid(claims.map((_, i) => i), range(0, 8)), ([ci, base]) => {
        const claim = claims[ci]; const run = C.chain(claim, base, 14); const f = C.firstFailure(claim, base, 14);
        if (!claim(base)) return !run.baseHolds && run.stop === base - 1 ? true : 'fell with a false base';
        if (f === null) return run.reaches && run.stop === 14 ? true : 'stopped although nothing fails';
        return run.stop === f - 1 && !run.reaches ? true : `stops at ${run.stop}, first failure ${f}`;
      });
      if (!r.ok) return r;
      for (let n = 0; n <= 100; n += 1) { const L = C.sumLines(n); if (!L.every((v) => v === L[0])) return { ok: false, cases: r.cases, fault: `sum step at ${n}: ${L}` }; }
      return { ok: true, cases: r.cases + 101 };
    }),
  'gf02.warnings': P('Gold pebbles are the n with n^2 + n + 41 prime: checked against trial division for n = 0..40, they are exactly n = 0..39, and n = 40 gives 1681 = 41 x 41; the first failure among 0..100 is 40.',
    () => {
      const r = every(range(0, 40), (n) => { const v = n * n + n + 41; let p = v > 1; for (let d = 2; d * d <= v; d += 1) if (v % d === 0) p = false; return p === I.isPrime(v) && p === (n < 40) ? true : `n = ${n}`; });
      if (!r.ok) return r;
      return C.firstFailure(CLAIMS.euler41, 0, 100) === 40 && 40 * 40 + 40 + 41 === 41 * 41 ? r : { ok: false, cases: r.cases, fault: 'n = 40' };
    }),
  'gf02.dolls': P('The dolls\' counter decides balance: over every string of ( and ) of length 0 to 12, balanced(s) holds iff the running count (open dolls) never dips below 0 and ends at 0; a balanced non-empty string splits at its first return into balanced u and v; and the balanced strings of n pairs number catalan(n).',
    () => {
      const counts = new Array(7).fill(0); let cases = 0;
      for (const s of BRACKETS) {
        cases += 1; const d = C.depths(s); const byCount = d.every((x) => x >= 0) && (d.at(-1) ?? 0) === 0;
        if (I.balanced(s) !== byCount) return { ok: false, cases, fault: s };
        if (byCount && s.length) { const { u, v } = C.firstReturn(s); if (!I.balanced(u) || !I.balanced(v) || `(${u})${v}` !== s) return { ok: false, cases, fault: `split ${s}` }; }
        if (byCount) counts[s.length / 2] += 1;
      }
      for (let n = 0; n <= 6; n += 1) if (counts[n] !== I.catalan(n) || I.balancedStrings(n).length !== counts[n]) return { ok: false, cases, fault: `catalan ${n}` };
      return { ok: true, cases };
    }, { cases: BRACKETS.length, domain: 'every string of ( and ) of length 0 to 12 (8191 strings)' }),
  'gf02.bottom': P('Sand only falls: in the naive F(n) every call is to a smaller argument, so the call tree for n = 0..24 has depth below n + 1 and exactly 2F(n+1) - 1 = fibCalls(n) calls.',
    () => every(range(0, 24), (n) => {
      const t = callTree(n);
      if (t.nodes.length !== I.fibCalls(n) || t.nodes.length !== 2 * I.fib(n + 1) - 1) return `${t.nodes.length} calls`;
      if (!t.nodes.every((nd) => nd.parent < 0 || nd.n < t.nodes[nd.parent].n)) return 'a call goes up';
      if (!t.nodes.every((nd) => nd.depth <= n)) return 'too deep';
      return true;
    })),
  // ---------------------------------------------------------------- gf02d1 -------------------------------------------------
  'gf02d1.floor': P('The walker stops on the floor: for 40 sets of naturals (multiples of k at least m) a search finds a least element equal to the formula; and for claims with a counterexample in 0..60, the least counterexample m is above 0, P(m - 1) holds, and m - 1 is a broken step.',
    () => {
      const r = every(grid([2, 3, 5, 7, 11], [0, 4, 9, 13, 20, 31, 40, 57]), ([k, m]) => {
        let least = null; for (let n = 0; n <= 200 && least === null; n += 1) if (n % k === 0 && n >= m) least = n;
        return least === Math.ceil(m / k) * k ? true : `least ${least}`;
      });
      if (!r.ok) return r;
      let cases = r.cases;
      for (const claim of [CLAIMS.euler41, CLAIMS.pow2sq, CLAIMS.horses, (n) => n < 17, (n) => n % 13 !== 12]) {
        cases += 1; const m = C.firstFailure(claim, 0, 60);
        if (claim(0) && m !== null && !(m > 0 && claim(m - 1) && C.brokenLinks(claim, 0, 60).includes(m - 1))) return { ok: false, cases, fault: `least counterexample ${m}` };
      }
      return { ok: true, cases };
    }),
  'gf02d1.well': P('The shaft has no floor: from each of 30 integers in -15..14 the descent n, n - 1, ... stays among the integers for 500 steps, always falling; the same descent among the naturals stops after exactly n steps (none below 0).',
    () => every(range(-15, 14), (n) => {
      let x = n; for (let k = 0; k < 500; k += 1) { const y = x - 1; if (!(y < x) || !Number.isInteger(y)) return 'not falling'; x = y; }
      let steps = 0; let y = Math.max(0, n); while (y > 0) { y -= 1; steps += 1; }
      return n < 0 || steps === n ? true : `stops after ${steps}`;
    })),
  'gf02d1.root': P('The root tree is the proof\'s recursion: for n = 2..200, factorChain splits at the least divisor, every split part is smaller than n, the leaves are primes and multiply to n.',
    () => every(range(2, 200), (n) => {
      const { factors, steps } = I.factorChain(n);
      if (factors.reduce((a, b) => a * b, 1) !== n) return 'product';
      if (!factors.every(I.isPrime)) return 'a leaf is not prime';
      for (const s of steps) { const m = /^(\d+) = (\d+) x (\d+)$/.exec(s); if (m) { const [N, a, b] = [+m[1], +m[2], +m[3]]; if (!(a < N && b < N && a * b === N)) return s; for (let d = 2; d < a; d += 1) if (N % d === 0) return `not least: ${s}`; } }
      return true;
    })),
  'gf02d1.counter': P('The brass counter lights Q(n) = P(k) for all k <= n: for six claims and n = 0..40, Q(n + 1) = Q(n) and P(n + 1), Q(n) implies P(n), and Q(0) = P(0).',
    () => {
      const claims = [CLAIMS.sum, CLAIMS.pow2n, CLAIMS.pow2sq, CLAIMS.euler41, CLAIMS.horses, (n) => n !== 23];
      return every(grid(range(0, claims.length - 1), range(0, 40)), ([ci, n]) => {
        const p = claims[ci]; const q = (m) => C.strongQ(p, m);
        if (q(n + 1) !== (q(n) && p(n + 1))) return 'Q(n+1)';
        if (q(n) && !p(n)) return 'Q(n) without P(n)';
        if (q(0) !== p(0)) return 'Q(0)';
        return true;
      });
    }),
  'gf02d1.descent': P('No pair descends forever: a^2 = 2 b^2 has no positive solution with b <= 3000 (searched), while for k = 4 every b gives a = 2b and the descent of (2b, b) halves only while b is even, stopping at an odd b.',
    () => {
      if (C.squareRatio(2, 3000).length) return { ok: false, cases: 3000, fault: 'a square root of 2' };
      return every(range(1, 64), (b) => {
        const st = C.descend(2 * b, b); const [a1, b1] = st.at(-1);
        if (C.squareRatio(4, b).length !== b) return 'k = 4';
        return b1 % 2 === 1 && a1 === 2 * b1 && st.length - 1 === Math.log2(b / b1) ? true : `descent ${JSON.stringify(st)}`;
      });
    }),
  // ---------------------------------------------------------------- gf02d2 -------------------------------------------------
  'gf02d2.hourglass': P('The glass runs down: for n = 1..1000, G(n - 1) lies in [0, n - 1] (the inner call is defined), G(G(n - 1)) asks for an argument below n, and G(n) lies in [1, n]; and G(n) = floor((n + 1)/phi) for all of them.',
    () => every(range(1, 1000), (n) => {
      const g1 = I.G(n - 1); if (!(g1 >= 0 && g1 <= n - 1)) return 'inner bound';
      const g = I.G(n); if (!(g >= 1 && g <= n)) return `G(${n}) = ${g}`;
      return g === I.goldenG(n) ? true : 'golden';
    })),
  'gf02d2.spring': P('The spring flows as far as computed: for n = 3..100000 both indices n - Q(n - 1) and n - Q(n - 2) stay in 1..n - 1; Q(15) = 10 and Q(16) = 9.',
    () => {
      let cases = 0;
      for (let n = 3; n <= 100000; n += 1) {
        cases += 1; const a = n - I.Q(n - 1); const b = n - I.Q(n - 2);
        if (!(a >= 1 && a < n && b >= 1 && b < n)) return { ok: false, cases, fault: `n = ${n}` };
      }
      return I.Q(15) === 10 && I.Q(16) === 9 ? { ok: true, cases } : { ok: false, cases, fault: 'Q(15), Q(16)' };
    }),
  'gf02d2.counter': P('The counter only runs down: for 400 pairs (a, b), Euclid\'s second entry strictly falls at every step, the steps are at most b, and the result is the greatest common divisor found by search.',
    () => every(grid(range(1, 20).map((x) => x * 7), range(1, 20).map((x) => x * 3)), ([a, b]) => {
      const { gcd, steps } = I.euclid(a, b);
      for (let i = 1; i < steps.length; i += 1) if (!(steps[i][1] < steps[i - 1][1])) return 'measure did not fall';
      if (steps.length - 1 > b) return 'too many steps';
      let g = 1; for (let d = 1; d <= Math.min(a, b); d += 1) if (a % d === 0 && b % d === 0) g = d;
      return g === gcd ? true : `gcd ${gcd}`;
    })),
  'gf02d2.collatz': P('The staircase is the orbit: for n = 1..1000 the drawn orbit has collatzSteps(n) + 1 values, its top is collatzPeak(n), it ends at 1, and it climbs somewhere for every odd n > 1 (no step-by-step falling measure); 27 takes 111 steps and peaks at 9232.',
    () => {
      const r = every(range(1, 1000), (n) => {
        const o = orbit(n);
        if (o.length !== I.collatzSteps(n) + 1 || Math.max(...o) !== I.collatzPeak(n) || o.at(-1) !== 1) return 'orbit';
        if (n > 1 && n % 2 === 1 && !o.some((x, i) => i > 0 && x > o[i - 1])) return 'never climbs';
        return true;
      });
      if (!r.ok) return r;
      return I.collatzSteps(27) === 111 && I.collatzPeak(27) === 9232 ? r : { ok: false, cases: r.cases, fault: '27' };
    }),
});
