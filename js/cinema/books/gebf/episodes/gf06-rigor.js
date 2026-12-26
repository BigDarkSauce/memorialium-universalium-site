/**
 * Station gf06 (book gebf): the proofs of the casts of its three films (gf06, gf06d1, gf06d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/cardinal.js, gf06-cinema.js,
 * js/core/geb/diagonal.js, bluecat-cinema.js) and checks them against an independent count or construction, over a declared
 * exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as K from '../../../../core/gebf/cardinal.js';
import * as C from '../../../../core/gebf/gf06-cinema.js';
import * as D from '../../../../core/geb/diagonal.js';
import { bookRule, safeRule, newRow, sampleTable } from '../../../../core/geb/bluecat-cinema.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Every string over the alphabet of length 0..n, built by brute force (independent of shortlex). */
const allStrings = (alpha, n) => { let layer = ['']; const out = ['']; for (let k = 1; k <= n; k += 1) { layer = layer.flatMap((s) => [...alpha].map((c) => s + c)); out.push(...layer); } return out; };
/** Is the move with newcomers a bijection onto seats 0..N-1? Each seat counted by hand. */
function seatsOnce(move, newcomers, N = 1000) {
  const hits = new Array(N).fill(0);
  for (let n = 0; n < N; n += 1) { const s = move(n); if (s < N) hits[s] += 1; }
  for (const s of newcomers) if (s < N) hits[s] += 1;
  return hits.every((h) => h === 1);
}

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf06 ---------------------------------------------------
  'gf06.theatre': P('The theatre\'s moves are what the film says: for k = 1..20 the shift n ↦ n + k is injective on seats 0..999 and frees exactly seats 0..k − 1 (cardinal.hotel against a count by hand), and with newcomer j in seat j every seat of 0..999 is filled exactly once; for n ↦ 2n the freed seats are exactly the 500 odd ones and the coach in 2j + 1 fills them, each seat once.',
    () => {
      let cases = 0;
      for (let k = 1; k <= 20; k += 1) {
        cases += 1; const h = K.hotel((n) => n + k);
        if (!h.injective || h.freed !== k || h.firstFreed.join() !== range(Math.min(5, k)).join()) return no(cases, `n + ${k}`);
        if (!seatsOnce((n) => n + k, range(k))) return no(cases, `n + ${k} with newcomers`);
      }
      cases += 1; const c = K.hotel((n) => 2 * n);
      if (!c.injective || c.freed !== 500 || c.firstFreed.join() !== '1,3,5,7,9' || !seatsOnce((n) => 2 * n, range(500).map((j) => 2 * j + 1))) return no(cases, '2n');
      return ok(cases);
    }),
  'gf06.squares': P('The heaps are the true shares: for 40 values of N (100, 1000, 10 000, and each k² − 1, k², k² + 1 for k = 2..13) squaresBelow(N) equals the squares 1..N counted one by one, and n ↦ n² sends 0..999 to 1000 different squares.',
    () => {
      let cases = 0; const Ns = [100, 1000, 10000, ...range(12).flatMap((i) => { const k = i + 2; return [k * k - 1, k * k, k * k + 1]; })].slice(0, 39);
      for (const N of [...Ns, 99]) {
        cases += 1; let count = 0; for (let m = 1; m * m <= N; m += 1) count += 1;
        if (C.squaresBelow(N).squares !== count || K.squaresUpTo(N) !== count) return no(cases, `N = ${N}`);
      }
      if (new Set(range(1000).map((n) => n * n)).size !== 1000) return no(cases, 'n² repeats');
      return ok(cases);
    }),
  'gf06.ledger': P('The stripe escapes every list: for 20 seeded tables of sizes 4 to 23 (digits mod 2 for the binary ledger) the flipped diagonal is in no row and first differs from row n at a column ≤ n + 1; the safe rule\'s row uses only 4 and 5 and differs from row n at digit n, so it is no listed number; and on our constructed ledger the careless rule writes 0.4999… = 0.5000…, a listed number, while the safe rule does not.',
    () => {
      let cases = 0;
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const k = 4 + i; const t = sampleTable(k, 101 + i); const bin = t.map((r) => r.map((d) => d % 2));
        const fl = D.flipped(bin); if (D.inTable(bin, fl)) return no(cases, `binary table ${k}`);
        if (!D.firstDifferences(bin).every((c, n) => c >= 1 && c <= n + 1)) return no(cases, `first differences ${k}`);
        const safe = newRow(t, safeRule); if (!safe.every((d) => d === 4 || d === 5) || !t.every((r, n) => r[n] !== safe[n])) return no(cases, `safe row ${k}`);
        const e = { digits: safe, tail: 5 }; if (t.some((r) => C.sameNumber(e, { digits: r, tail: 0 }) || C.sameNumber(e, { digits: r, tail: 9 }))) return no(cases, `safe value ${k}`);
      }
      cases += 1;
      if (!C.sameNumber(C.trapRow(bookRule), C.TRAP[0]) || C.TRAP.some((r) => C.sameNumber(C.trapRow(safeRule), r)) || C.doubleExpansion(C.trapRow(safeRule))) return no(cases, 'the trap');
      return ok(cases);
    }),
  'gf06.sky': P('The names are counted right: for k = 1..4 letters and lengths n = 0..5, countUpTo(k, n) equals the strings built letter by letter (24 cases), and the 27-symbol count up to length 10 equals 27⁰ + 27¹ + … + 27¹⁰ summed in BigInt.',
    () => {
      let cases = 0;
      for (let k = 1; k <= 4; k += 1) for (let n = 0; n <= 5; n += 1) { cases += 1; if (K.countUpTo(k, n) !== BigInt(allStrings('abcd'.slice(0, k), n).length)) return no(cases, `${k}, ${n}`); }
      cases += 1; let s = 0n; for (let i = 0n; i <= 10n; i += 1n) s += 27n ** i;
      return K.countUpTo(27, 10) === s && s === 213810021790597n ? ok(cases) : no(cases, '27, 10');
    }),
  'gf06.tags': P('One list holds every tag: each of the 31 strings over two letters of length at most 4 appears exactly once in the shortlex list, at a position below the count of strings no longer than it.',
    () => {
      const list = K.shortlex('ab', 31); let cases = 0;
      for (const s of allStrings('ab', 4)) {
        cases += 1; const pos = list.indexOf(s);
        if (pos < 0 || list.lastIndexOf(s) !== pos || BigInt(pos) >= K.countUpTo(2, s.length)) return no(cases, s);
      }
      return ok(cases);
    }, { cases: 31, domain: 'every string over {a, b} of length 0..4' }),
  // ---------------------------------------------------------------- gf06d1 -------------------------------------------------
  'gf06d1.pairing': P('The path numbers every pair once: for every z in 0..999, unpair(z) is a pair of naturals that pair() sends back to z, and the pairs found are all different.',
    () => {
      const seen = new Set(); let cases = 0;
      for (let z = 0; z < 1000; z += 1) {
        cases += 1; const [x, y] = K.unpair(z);
        if (!(x >= 0 && y >= 0) || K.pair(x, y) !== z || seen.has(`${x},${y}`)) return no(cases, `z = ${z}`); seen.add(`${x},${y}`);
      }
      return ok(cases);
    }, { cases: 1000, domain: 'every z in 0..999' }),
  'gf06d1.path': P('The sand path walks diagonal by diagonal: for every z in 0..999 the diagonal w found by unpairTrace has w(w + 1)/2 ≤ z < (w + 1)(w + 2)/2, the pair lies on it (x + y = w), and the next number is the next stone of the walk (one step up the diagonal, or the start of the next).',
    () => {
      let cases = 0;
      for (let z = 0; z < 1000; z += 1) {
        cases += 1; const t = K.unpairTrace(z); const [x2, y2] = K.unpair(z + 1);
        if (!(t.triangular <= z && z < ((t.w + 1) * (t.w + 2)) / 2) || t.x + t.y !== t.w) return no(cases, `z = ${z}`);
        const next = t.x > 0 ? [t.x - 1, t.y + 1] : [t.w + 1, 0];
        if (x2 !== next[0] || y2 !== next[1]) return no(cases, `step from ${z}`);
      }
      return ok(cases);
    }, { cases: 1000, domain: 'every z in 0..999' }),
  'gf06d1.rationals': P('The root lists the fractions once each: the first 524 288 Calkin-Wilf terms are all different and in lowest terms, and they contain every one of the 127 reduced fractions p/q with p + q ≤ 20.',
    () => {
      const terms = K.calkinWilf(524288); const seen = new Set(); let cases = 0;
      for (const [p, q] of terms) { cases += 1; const k = `${p}/${q}`; if (seen.has(k) || gcd(p, q) !== 1) return no(cases, k); seen.add(k); }
      let want = 0;
      for (let s = 2; s <= 20; s += 1) for (let p = 1; p < s; p += 1) { if (gcd(p, s - p) !== 1) continue; want += 1; cases += 1; if (!seen.has(`${p}/${s - p}`)) return no(cases, `${p}/${s - p}`); }
      return want === 127 ? ok(cases) : no(cases, `${want} reduced fractions`);
    }, { cases: 524288 + 127, domain: 'the first 524 288 terms and the 127 reduced fractions with p + q ≤ 20' }),
  'gf06d1.strings': P('Shortlex reaches every word: the first 63 shortlex strings over {a, b} are exactly the 63 strings of length 0..5, each once, ordered by length; while alphabetical order\'s first 63 words a, aa, aaa, … never reach b.',
    () => {
      const list = K.shortlex('ab', 63); const all = new Set(allStrings('ab', 5)); let cases = 0;
      for (let i = 0; i < list.length; i += 1) { cases += 1; if (!all.has(list[i]) || list.indexOf(list[i]) !== i || (i && list[i].length < list[i - 1].length)) return no(cases, list[i]); }
      if (C.dictionaryPrefix(63).includes('b')) return no(cases, 'dictionary reached b');
      return ok(cases);
    }, { cases: 63, domain: 'every string over {a, b} of length 0..5' }),
  'gf06d1.find': P('The hold has one answer per number: for every z in 0..300 exactly one diagonal w puts the stone on the path (0 ≤ z − w(w + 1)/2 ≤ w), and it is unpairTrace(z).w.',
    () => {
      let cases = 0;
      for (let z = 0; z <= 300; z += 1) {
        cases += 1; const good = range(30).filter((w) => { const y = z - (w * (w + 1)) / 2; return y >= 0 && y <= w; });
        if (good.length !== 1 || good[0] !== K.unpairTrace(z).w) return no(cases, `z = ${z}`);
      }
      return ok(cases);
    }, { cases: 301, domain: 'every z in 0..300' }),
  // ---------------------------------------------------------------- gf06d2 -------------------------------------------------
  'gf06d2.d-set': P('Cantor\'s theorem checked exhaustively up to four jars: every one of the 1 + 2 + 16 + 512 + 65 536 = 66 067 maps f: A → P(A) with |A| ≤ 4 misses D = {x : x ∉ f(x)} (cantorCheck, and dSet re-run independently on each map of |A| ≤ 3).',
    () => {
      let cases = 0;
      for (let n = 0; n <= 4; n += 1) {
        const c = K.cantorCheck(n); cases += c.maps; if (c.missed !== c.maps || c.maps !== (2 ** n) ** n) return no(cases, `n = ${n}`);
        if (n <= 3) for (let m = 0; m < c.maps; m += 1) { const f = range(n).map((a) => Math.floor(m / (2 ** n) ** a) % 2 ** n); if (C.dSet(f, n).hit !== -1) return no(cases, `dSet n = ${n}`); }
      }
      return ok(cases);
    }, { cases: 66067, domain: 'every map f: A → P(A) with |A| = 0..4' }),
  'gf06d2.slips': P('D differs from each slip exactly at its own jar: for all 512 maps on three jars and each jar y, y is in D exactly when y is not on its own slip, so D and f(y) disagree about y.',
    () => {
      let cases = 0;
      for (let m = 0; m < 512; m += 1) {
        const f = [m & 7, (m >> 3) & 7, (m >> 6) & 7]; const { D: d } = C.dSet(f, 3);
        for (let y = 0; y < 3; y += 1) { cases += 1; if ((((d ^ f[y]) >> y) & 1) !== 1) return no(cases, `${f} at ${y}`); }
      }
      return ok(cases);
    }, { cases: 1536, domain: 'every map on three jars and each of its three jars' }),
  'gf06d2.ladder': P('Each floor is larger: for n = 0..30, n < 2ⁿ, and a ↦ {a} is an injection A → P(A) for |A| = 0..10 (n distinct singletons among 2ⁿ subsets); and the tower 2, 4, 16, 65536 is 2 to the power of the floor below.',
    () => {
      let cases = 0;
      for (let n = 0; n <= 30; n += 1) { cases += 1; if (!(n < 2 ** n)) return no(cases, `n = ${n}`); }
      for (let n = 0; n <= 10; n += 1) { cases += 1; const s = new Set(range(n).map((a) => 1 << a)); if (s.size !== n || [...s].some((x) => x >= 2 ** n)) return no(cases, `singletons ${n}`); }
      const t = C.tower(4); cases += 1; if (t.join() !== '2,4,16,65536' || !t.slice(1).every((v, i) => v === 2n ** t[i])) return no(cases, 'tower');
      return ok(cases);
    }),
  'gf06d2.back-forth': P('h is a bijection [0, 1] → [0, 1) on the points tried: on the first 20 chain points 1, 1/2, 1/4, … it halves (the next point), on 20 other rationals it is the identity, h is injective there, never reaches 1, and sbInverse undoes it.',
    () => {
      let cases = 0; const pts = [...C.sbChain(20), ...range(20).map((i) => [3 + 2 * i, 7 + 4 * i + 2 * (i % 3)])]; const seen = new Set();
      for (const x of pts) {
        cases += 1; const y = K.sbBijection(x); const chain = x[0] === 1 && (x[1] & (x[1] - 1)) === 0;
        const want = chain ? [1, 2 * x[1]] : (() => { const g = gcd(x[0], x[1]); return [x[0] / g, x[1] / g]; })();
        if (y[0] !== want[0] || y[1] !== want[1] || y[0] >= y[1] || seen.has(`${y}`)) return no(cases, `h(${x})`);
        seen.add(`${y}`); const back = K.sbInverse(y); if (back[0] * x[1] !== back[1] * x[0]) return no(cases, `inverse at ${x}`);
      }
      return ok(cases);
    }),
});
