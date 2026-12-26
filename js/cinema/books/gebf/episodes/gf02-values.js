/**
 * Station gf02 (book gebf): every number and formal string its films show, computed once from js/core/gebf/induction.js and
 * js/core/gebf/gf02-cinema.js (and js/core/geb/miu.js for the structural-induction example). Nothing here is typed by hand
 * except the claims themselves (the functions whose truth is computed).
 */
import * as I from '../../../../core/gebf/induction.js';
import * as C from '../../../../core/gebf/gf02-cinema.js';
import { layers, countI } from '../../../../core/geb/miu.js';

export { I, C };

/** The claims the films test: each is a function, its truth computed. */
export const CLAIMS = Object.freeze({
  pow2n: (n) => 2 ** n > n,
  pow2sq: (n) => 2 ** n > n * n,
  euler41: (n) => I.isPrime(n * n + n + 41),
  sum: (n) => { let s = 0; for (let k = 1; k <= n; k += 1) s += k; return s === (n * (n + 1)) / 2; },
  /** "every set of n horses is one colour", in a world of two colours (computed by enumerating colourings) */
  horses: (n) => C.horseBase(n, 2),
});

export const NUM3 = I.numeral(3);
export const ADD22 = Object.freeze(I.addTrace(2, 2));
export const MUL23 = Object.freeze(I.mulTrace(2, 3));
export const MUL23_VALUE = I.valueOf(MUL23.at(-1));
export const FIBS = Object.freeze(Array.from({ length: 11 }, (_, n) => I.fib(n)));
export const CALLS = Object.freeze(Array.from({ length: 11 }, (_, n) => I.fibCalls(n)));
export const F5_CALLS = I.fibCalls(5);
export const F5_ITER = I.fibIterSteps(5);
export const PINNED = Object.freeze(C.pinned(4));

/** The call tree of the naive F(n): nodes { n, depth, x } laid out by leaf order (each leaf one slot). */
export function callTree(n) {
  const nodes = []; let slot = 0;
  const go = (m, depth, parent) => {
    const me = nodes.length; nodes.push({ n: m, depth, parent, x: 0 });
    if (m >= 2) { const a = go(m - 1, depth + 1, me); const b = go(m - 2, depth + 1, me); nodes[me].x = (nodes[a].x + nodes[b].x) / 2; } else { nodes[me].x = slot; slot += 1; }
    return me;
  };
  go(n, 0, -1);
  return Object.freeze({ nodes: Object.freeze(nodes), leaves: slot });
}
export const TREE5 = callTree(5);

export const SUM_CHECK = I.stepHolds(CLAIMS.sum, 0, 100);
export const POW2N_CHECK = I.stepHolds(CLAIMS.pow2n, 0, 60);
export const EULER_FAIL = C.firstFailure(CLAIMS.euler41, 0, 100);
export const EULER_VALUE = EULER_FAIL * EULER_FAIL + EULER_FAIL + 41;
export const EULER_ROOT = Math.round(Math.sqrt(EULER_VALUE));
export const POW2SQ_FALSE = Object.freeze([0, 1, 2, 3, 4, 5, 6].filter((n) => !CLAIMS.pow2sq(n)));
export const POW2SQ_FROM5 = I.stepHolds(CLAIMS.pow2sq, 5, 50);
export const HORSE_OVERLAP = Object.freeze([1, 2, 3, 4].map((n) => C.horseOverlap(n)));

export const CATALAN = Object.freeze(Array.from({ length: 7 }, (_, n) => I.catalan(n)));
export const BAL3 = Object.freeze(I.balancedStrings(3));
export const READINGS = Object.freeze(I.readings(['p', 'v', 'q', '&', 'r']));
export const READ_VALS = Object.freeze({ p: true, q: false, r: false });
export const READ_TRUTH = Object.freeze(READINGS.map((r) => C.evalReading(r, READ_VALS)));
/** MIU theorems within five steps, all with #I mod 3 in {1, 2} (the structural induction's base and rules). */
export const MIU5 = Object.freeze([...new Set(layers('MI', 5).flat())]);
export const MIU5_OK = MIU5.every((s) => countI(s) % 3 !== 0);

export const FACT84 = I.factorChain(84);
export const EUCLID = I.euclid(84, 36);
export const COLLATZ27 = Object.freeze({ steps: I.collatzSteps(27), peak: I.collatzPeak(27) });
export const G20 = Object.freeze(Array.from({ length: 20 }, (_, i) => I.G(i + 1)));
export const Q20 = Object.freeze(Array.from({ length: 20 }, (_, i) => I.Q(i + 1)));
export const GOLDEN_AGREES = (() => { let k = 0; for (let n = 0; n <= 1000; n += 1) if (I.G(n) === I.goldenG(n)) k += 1; return k; })();

/** The Collatz orbit of n (every value from n down to 1). */
export function orbit(n) {
  const out = [n];
  while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; out.push(n); }
  return out;
}
export const ORBIT27 = Object.freeze(orbit(27));
