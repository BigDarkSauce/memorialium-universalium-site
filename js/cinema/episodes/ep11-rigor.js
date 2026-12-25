/**
 * The rigor of episode 11's metaphors (docs/rebuild/cinema/02-MATTER.md): each mapping is checked over many cases with
 * the functions the film draws from (js/core/geb/loops.js, js/core/geb/bloop-cinema.js).
 *
 *   PROOFS: { 'bloop.hourglass', 'bloop.candle', 'bloop.stairs', 'bloop.avalanche', 'bloop.whirlpool', 'bloop.loom' }
 */
import { PROGRAMS, FUNCTIONS, depth, search, ackermann, ackermannBig, digits } from '../../core/geb/loops.js';
import { stepsOf, LADDER, rung, ROWS, goldbach, isPrime, wondrous, boundedSquare } from '../../core/geb/bloop-cinema.js';

const P = (says, run_) => Object.freeze({ says, run: run_ });
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const grid = (lo, hi) => { const out = []; for (let m = lo; m <= hi; m += 1) for (let n = lo; n <= hi; n += 1) out.push([m, n]); return out; };
const INPUTS = LADDER.flatMap((name) => grid(0, name === 'pow' ? 4 : 6).map(([m, n]) => [name, m, n]));

export const PROOFS = Object.freeze({
  'bloop.hourglass': P('every bounded program halts, after exactly the steps its inputs fix before it starts', () => every(INPUTS, ([name, m, n]) => {
    const r = rung(name, m, n);
    return (r.halted && r.steps === stepsOf(name, m, n)) || `${r.steps} steps, expected ${stepsOf(name, m, n)}`;
  })),
  'bloop.candle': P('each rung computes its function, nests one loop deeper than the rung below, and halts', () => {
    const d = LADDER.map((name) => depth(PROGRAMS[name]));
    if (d.some((x, k) => x !== k)) return { ok: false, cases: 4, fault: `depths ${d}` };
    return every(INPUTS, ([name, m, n]) => {
      const r = rung(name, m, n); const want = name === 'succ' ? FUNCTIONS.succ(n) : FUNCTIONS[name](m, n);
      return (r.halted && r.out === want) || `${name}(${m}, ${n}) = ${r.out}, not ${want}`;
    });
  }),
  'bloop.stairs': P('from 2 up, each rung of the ladder gives at least as much as the rung below', () => every(grid(2, 6), ([m, n]) => {
    const v = LADDER.map((name) => rung(name, m, n).out);
    return v.every((x, k) => k === 0 || x >= v[k - 1]) || `rungs ${v}`;
  })),
  'bloop.avalanche': P('A obeys its three rules and, from 1 to 3, is at least every rung of the ladder; A(4, 2) has 19,729 digits', () => {
    const r = every(grid(0, 3).flatMap(([m, n]) => [[m, n], [m, n + 3]]), ([m, n]) => {
      const a = ackermann(m, n); const rule = m === 0 ? n + 1 : n === 0 ? ackermann(m - 1, 1) : ackermann(m - 1, ackermann(m, n - 1));
      if (a !== rule || BigInt(a) !== ackermannBig(m, n)) return `A(${m}, ${n}) = ${a}`;
      if (m >= 1 && n >= 1 && n <= 3) for (const name of LADDER) { const f = rung(name, m, n).out; if (a < f) return `below ${name} (${f})`; }
      return true;
    });
    return r.ok && digits(4, 2) === 19729 ? r : { ok: false, cases: r.cases, fault: r.fault ?? `A(4, 2) has ${digits(4, 2)} digits` };
  }),
  'bloop.whirlpool': P('a free search for a square of at least a stops at the first n with n² ≥ a; a search for an odd double never stops', () => {
    const cases = Array.from({ length: 400 }, (_, a) => a + 1);
    const r = every(cases, (a) => { const s = search('square', a, { limit: 30 }); return (s.found && s.value === Math.ceil(Math.sqrt(a)) && s.tries === s.value + 1) || `square ${a}`; });
    if (!r.ok) return r;
    const never = search('odd-double', 0, { limit: 2000 });
    return !never.found && never.trace.every((t) => t.shown % 2 === 0) ? r : { ok: false, cases: r.cases, fault: 'an odd double was found' };
  }),
  'bloop.loom': P('in every list of bounded functions taken from the rows, the diagonal plus one differs from row i at place i, so it is no row', () => {
    const cases = []; for (let k = 2; k <= ROWS.length; k += 1) for (let s = 0; s + k <= ROWS.length; s += 1) cases.push([s, k]);
    return every(cases, ([s, k]) => {
      const rows = ROWS.slice(s, s + k).map((r) => Array.from({ length: k }, (_, n) => r.f(n)));
      const d = rows.map((row, i) => row[i] + 1);
      return rows.every((row, i) => row[i] !== d[i]) || 'the new row matches a row';
    });
  }),
  'bloop.ratchet': P('for every even number from 4 to 2,000 the bounded test, at most n / 2 passes, answers yes with a true pair of primes', () => {
    const cases = []; for (let n = 4; n <= 2000; n += 2) cases.push(n);
    return every(cases, (n) => { const g = goldbach(n); const [p, q] = g.pairs[0] ?? []; return (g.yes && g.turns <= g.bound && g.bound === n / 2 && isPrime(p) && isPrime(q) && p + q === n) || `no pair for ${n}`; });
  }),
  'bloop.waterfall': P('every number up to 10,000 reaches 1, within 261 steps, 27 after 111 steps peaking at 9,232; how long it takes jumps about with n', () => {
    const cases = Array.from({ length: 10000 }, (_, i) => i + 1); let most = 0;
    const r = every(cases, (n) => { const p = wondrous(n, 1000); if (!p) return 'did not reach 1'; most = Math.max(most, p.length - 1); return true; });
    if (!r.ok) return r;
    const p27 = wondrous(27); const p28 = wondrous(28);
    return most === 261 && p27.length - 1 === 111 && Math.max(...p27) === 9232 && p28.length - 1 < 20 ? r : { ok: false, cases: r.cases, fault: `most ${most}` };
  }),
  'bloop.bound': P('a search for a square of at least 50 with its bound fixed first finds 8 exactly when the bound is 9 or more', () => every(Array.from({ length: 20 }, (_, b) => b), (b) => {
    const s = boundedSquare(50, b); return (s.found === (b >= 9) && (!s.found || s.value === 8)) || `bound ${b}`;
  })),
});
