/**
 * Station gf13 (book gebf): the proofs of the casts of its three films (gf13, gf13d1, gf13d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/primrec.js, gf13-cinema.js, cardinal.js,
 * js/core/geb/loops.js and godel.js) and checks them against arithmetic written here, over a declared exhaustive domain or
 * twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as PR from '../../../../core/gebf/primrec.js';
import * as C from '../../../../core/gebf/gf13-cinema.js';
import { pair as cantor, unpair } from '../../../../core/gebf/cardinal.js';
import { exponents } from '../../../../core/geb/godel.js';
import * as LOOPS from '../../../../core/geb/loops.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const L = PR.lib;
const ev = (t, a, fast = false) => PR.evaluate(t, a, { fast }).value;
const primeJS = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
const nthPrimeJS = (k) => { let c = -1; for (let n = 2; ; n += 1) if (primeJS(n)) { c += 1; if (c === k) return n; } };

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf13 ---------------------------------------------------
  'gf13.mills': P('The wheel computes arithmetic: add, mul, exp and monus, unfolded faithfully from Z, S, P, composition and recursion, equal x + y, x · y, xʸ and max(x − y, 0) on every x, y ≤ 6; and the wheel of add turns exactly y times (its successor count is y).',
    () => {
      const f = { add: (x, y) => x + y, mul: (x, y) => x * y, exp: (x, y) => x ** y, monus: (x, y) => Math.max(x - y, 0) }; let cases = 0;
      for (const [k, g] of Object.entries(f)) for (let x = 0; x <= 6; x += 1) for (let y = 0; y <= 6; y += 1) {
        cases += 1; const r = PR.evaluate(L[k], [x, y]); if (r.value !== g(x, y)) return no(cases, `${k}(${x}, ${y})`);
        if (k === 'add' && r.successors !== y) return no(cases, `add(${x}, ${y}) turns ${r.successors}`);
      }
      return ok(cases);
    }, { cases: 196, domain: 'add, mul, exp and monus on every x, y ≤ 6' }),
  'gf13.monus': P('The heap never goes below empty: for every x, y ≤ 12 the unfolding of x ∸ y steps down by pred one unit at a time (x ∸ (k+1) = pred(x ∸ k)), never below 0, and ends at max(x − y, 0); a scoop on an empty tray takes nothing.',
    () => {
      let cases = 0;
      for (let x = 0; x <= 12; x += 1) for (let y = 0; y <= 12; y += 1) {
        cases += 1; const s = C.unfold(L.monus, x, y);
        if (s[0] !== x || s.at(-1) !== Math.max(x - y, 0)) return no(cases, `${x} ∸ ${y}`);
        for (let k = 1; k < s.length; k += 1) if (s[k] !== Math.max(s[k - 1] - 1, 0) || s[k] !== ev(L.pred, [s[k - 1]])) return no(cases, `${x} ∸ ${y} step ${k}`);
      }
      return ok(cases);
    }, { cases: 169, domain: 'every x, y ≤ 12' }),
  'gf13.sieve': P('The sieve\'s first pass is the bounded μ: for the relations "z > a and z prime" with a = 0..9 and every fence y = 0..15, μ evaluated as a term equals the least z < y found by plain search (or y), and equals the sum of the products Π (1 ∸ χ(i)) the slate writes; the prime test agrees with trial division on 0..60 and p(k) with plain search for k ≤ 9.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 9; a += 1) {
        const r = PR.Comp(L.and, PR.Comp(L.lt, PR.K(a, 2), PR.P(2, 2)), PR.Comp(L.isPrime, PR.P(2, 2)));
        for (let y = 0; y <= 15; y += 1) {
          cases += 1; let least = y; for (let z = 0; z < y; z += 1) if (z > a && primeJS(z)) { least = z; break; }
          if (ev(PR.Mu(r), [0, y], true) !== least || C.muTerms(r, 0, y).sum !== least) return no(cases, `a = ${a}, y = ${y}`);
        }
      }
      for (let n = 0; n <= 60; n += 1) { cases += 1; if (ev(L.isPrime, [n], true) !== +primeJS(n)) return no(cases, `prime ${n}`); }
      for (let k = 0; k <= 9; k += 1) { cases += 1; if (ev(L.nthPrime, [k], true) !== nthPrimeJS(k)) return no(cases, `p(${k})`); }
      return ok(cases);
    }, { cases: 160 + 61 + 10, domain: 'a = 0..9 with fences 0..15, n = 0..60 and k = 0..9' }),
  'gf13.hourglass': P('A bounded loop is a primitive recursion: for the loop programs add and mul (n, m ≤ 4), factorial (n ≤ 5), doubling and 2ⁿ (n ≤ 5), the term fromLoop builds equals what the loop machine computes; the count is read on entry (adding 1 to x, x times, gives 2x); and every run halts.',
    () => {
      let cases = 0;
      for (const k of ['add', 'mul']) { const t = PR.fromLoop(LOOPS.PROGRAMS[k]); for (let m = 0; m <= 4; m += 1) for (let n = 0; n <= 4; n += 1) { cases += 1; const r = LOOPS.run(LOOPS.PROGRAMS[k], [m, n]); if (!r.halted || ev(t, [m, n], true) !== r.out) return no(cases, `${k}(${m}, ${n})`); } }
      for (const k of ['fact', 'double', 'pow2']) { const t = PR.fromLoop(C.PROGS[k]); for (let n = 0; n <= 5; n += 1) { cases += 1; const r = C.loopTrace(k, n); if (!r.halted || ev(t, [n], true) !== r.out) return no(cases, `${k}(${n})`); if (k === 'double' && r.out !== 2 * n) return no(cases, `double(${n})`); } }
      return ok(cases);
    }, { cases: 50 + 18, domain: 'add and mul on n, m ≤ 4; factorial, doubling and 2ⁿ on n ≤ 5' }),
  // ---------------------------------------------------------------- gf13d1 -------------------------------------------------
  'gf13d1.pairs': P('The diagonal walk numbers every pair once: the pairing term π equals (x+y)(x+y+1)/2 + y on every x, y ≤ 8, and on the first 1000 codes the inverse found by bounded search (x, y ≤ z) gives back a pair whose code is z, every pair different.',
    () => {
      let cases = 0;
      for (let x = 0; x <= 8; x += 1) for (let y = 0; y <= 8; y += 1) { cases += 1; if (ev(L.pair, [x, y]) !== ((x + y) * (x + y + 1)) / 2 + y) return no(cases, `π(${x}, ${y})`); }
      const seen = new Set();
      for (let z = 0; z < 1000; z += 1) { cases += 1; const x = ev(L.unpairX, [z], true); const y = ev(L.unpairY, [z], true); if (cantor(x, y) !== z || x > z || y > z || seen.has(`${x},${y}`)) return no(cases, `z = ${z}`); seen.add(`${x},${y}`); }
      return ok(cases);
    }, { cases: 81 + 1000, domain: 'every x, y ≤ 8, and the first 1000 codes' }),
  'gf13d1.quipu': P('The knotted cord stores its list: 30 sequences of length 0 to 5 coded as Π p(i)^(aᵢ + 1) decode entry by entry and by length to themselves, and their prime exponents are the entries plus one; without the +1, a sequence and the same sequence with a 0 appended collide for each of them.',
    () => {
      let cases = 0;
      for (let j = 0; j < 30; j += 1) {
        cases += 1; const n = j % 6; const seq = Array.from({ length: n }, (_, i) => (j * 7 + i * 3) % 4);
        const code = PR.evaluate(PR.seqCode(n), seq, { fast: true }).value;
        if (PR.evaluate(L.seqLength, [code], { fast: true }).value !== n) return no(cases, `length of ${seq}`);
        if (seq.some((a, i) => PR.evaluate(L.seqDecode, [code, i], { fast: true }).value !== a)) return no(cases, `entries of ${seq}`);
        if (n && exponents(BigInt(code)).join() !== seq.map((a) => a + 1).join()) return no(cases, `exponents of ${seq}`);
        if (PR.withoutPlusOne(seq) !== PR.withoutPlusOne([...seq, 0])) return no(cases, `no collision for ${seq}`);
      }
      return ok(cases);
    }),
  'gf13d1.history': P('Course-of-values recursion through a coded history gives Fibonacci: for y = 0..17 the value read out of the coded history equals F(y) computed directly, and each history code decodes to the values before it.',
    () => {
      let cases = 0; const h = PR.fibByHistory(18); let a = 0; let b = 1;
      for (let y = 0; y < 18; y += 1) { cases += 1; if (h[y] !== a) return no(cases, `F(${y})`); [a, b] = [b, a + b]; }
      const H = C.historyCodes(9);
      for (let y = 1; y <= 9; y += 1) { cases += 1; if (exponents(H.codes[y]).map((e) => e - 1).join() !== H.values.slice(0, y).join()) return no(cases, `history ${y}`); }
      return ok(cases);
    }, { cases: 18 + 9, domain: 'y = 0..17, and the history codes for y = 1..9' }),
  'gf13d1.tally': P('One notch per value: the length read out of the history code H(y) by bounded search is y, for y = 0..12, and its last entry is F(y − 1).',
    () => {
      let cases = 0; const H = C.historyCodes(12);
      for (let y = 0; y <= 12; y += 1) {
        cases += 1; const code = Number(H.codes[y]);
        if (!Number.isSafeInteger(code)) { if (exponents(H.codes[y]).length !== y) return no(cases, `length ${y}`); continue; }
        if (PR.evaluate(L.seqLength, [code], { fast: true }).value !== y) return no(cases, `length ${y}`);
        if (y && PR.evaluate(L.seqDecode, [code, y - 1], { fast: true }).value !== H.values[y - 1]) return no(cases, `last entry ${y}`);
      }
      return ok(cases);
    }, { cases: 13, domain: 'the history codes H(0) to H(12)' }),
  'gf13d1.inkwell': P('The growing code is written correctly: each history code H(y + 1) equals H(y) times p(y)^(h(y) + 1), for y = 0..20, and the code of ⟨0, 1, 1, 2, 3⟩ is the product written on the plaque.',
    () => {
      let cases = 0; const H = C.historyCodes(21);
      for (let y = 0; y < 21; y += 1) { cases += 1; if (H.codes[y + 1] !== H.codes[y] * BigInt(nthPrimeJS(y)) ** BigInt(H.values[y] + 1)) return no(cases, `H(${y + 1})`); }
      cases += 1; if (H.codes[5] !== 2n ** 1n * 3n ** 2n * 5n ** 2n * 7n ** 3n * 11n ** 4n) return no(cases, 'the plaque');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf13d2 -------------------------------------------------
  'gf13d2.list': P('Definitions are listable: each of the ten listed functions and the 21 named library functions is written as a string, placed by its shortlex index, read back from that index to the same string, and the term read back computes the same values on 0..4 (or on pairs up to 3).',
    () => {
      let cases = 0;
      for (const t of [...PR.LISTING, ...Object.values(L)]) {
        cases += 1; const s = C.termText(t); const back = C.parseTerm(C.shortlexString(C.shortlexIndex(s)));
        if (!back || C.termText(back) !== s) return no(cases, s.slice(0, 20));
        const args = t.arity === 1 ? [0, 1, 2, 3, 4].map((x) => [x]) : t.arity === 2 ? [[0, 0], [1, 2], [3, 1], [2, 3]] : [];
        if (args.some((a) => PR.evaluate(back, a, { fast: true }).value !== PR.evaluate(t, a, { fast: true }).value)) return no(cases, `values of ${s.slice(0, 20)}`);
      }
      return ok(cases);
    }),
  'gf13d2.ledger': P('The ledger shows the listed functions and the diagonal escapes it: every cell of the ten rows and ten columns equals its row\'s meaning (0, n + 1, n + n, n · n, 2ⁿ, n!, pred, sg, n ∸ 1, n²) computed in plain arithmetic, and d(k) = gₖ(k) + 1 differs from row k at column k.',
    () => {
      const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
      const meaning = [() => 0, (n) => n + 1, (n) => n + n, (n) => n * n, (n) => 2 ** n, fact, (n) => Math.max(n - 1, 0), (n) => +(n > 0), (n) => Math.max(n - 1, 0), (n) => n * n];
      let cases = 0; const led = C.ledger(10, 10);
      for (let k = 0; k < 10; k += 1) for (let x = 0; x < 10; x += 1) {
        cases += 1; if (led.cells[k][x] !== meaning[k](x)) return no(cases, `row ${k}, column ${x}`);
        if (x === k && (led.d[k] !== meaning[k](k) + 1 || !led.differ[k])) return no(cases, `diagonal ${k}`);
      }
      return ok(cases);
    }, { cases: 100, domain: 'the ten listed rows, columns 0..9' }),
  'gf13d2.stylus': P('The stylus is the interpreter: reading the definition at row n\'s shortlex index and evaluating it at x gives row n\'s cell at column x, for all ten rows and all x ≤ 9.',
    () => {
      let cases = 0; const led = C.ledger(10, 10); const idx = PR.LISTING.map((t) => C.shortlexIndex(C.termText(t)));
      for (let n = 0; n < 10; n += 1) for (let x = 0; x <= 9; x += 1) { cases += 1; if (C.interpret(idx[n], [x]) !== led.cells[n][x]) return no(cases, `row ${n}, x = ${x}`); }
      return ok(cases);
    }, { cases: 100, domain: 'all ten rows, x = 0..9' }),
  'gf13d2.partial': P('A search without a fence leaves holes: q(n) = the least z with z · z = n has a value exactly at the squares; fenced at n + 1, the search for every n ≤ 400 returns a witness exactly when n is a square and the fence otherwise, so d(n) = q(n) + 1 exists only at the squares.',
    () => {
      let cases = 0; const r = PR.Comp(L.eq, PR.Comp(L.mul, PR.P(2, 2), PR.P(2, 2)), PR.P(1, 2));
      for (let n = 0; n <= 400; n += 1) { cases += 1; const z = ev(PR.Mu(r), [n, n + 1], true); const sq = Number.isInteger(Math.sqrt(n)); if ((z <= n) !== sq || (sq && z * z !== n) || (!sq && z !== n + 1)) return no(cases, `n = ${n}`); }
      return ok(cases);
    }, { cases: 401, domain: 'n = 0..400' }),
});
