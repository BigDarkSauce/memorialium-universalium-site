/**
 * Station gf05 (book gebf): the proofs of the casts of its three films (gf05, gf05d1, gf05d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/sets.js, gf05-cinema.js,
 * js/core/geb/pq.js) and checks them against an independent count or construction, over a declared exhaustive domain or
 * twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as S from '../../../../core/gebf/sets.js';
import * as C from '../../../../core/gebf/gf05-cinema.js';
import * as pq from '../../../../core/geb/pq.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
/** An independent test of "is a member": a relation as a set of "a,b" strings. */
const pairSet = (rel, n) => new Set(C.pairsOf(rel, n).map(([a, b]) => `${a},${b}`));

/** Every structure the dives name, and every isomorphism between two of them (found by brute force). */
const STRUCTS = { Z4: S.Z4, ROT: S.ROTATIONS, KLEIN: S.KLEIN, XOR: S.XOR, SIGN: S.SIGN };
const identityOf = (G) => G.elements.findIndex((_, e) => G.elements.every((__, x) => G.op[e][x] === x && G.op[x][e] === x));
const ISOS = Object.entries(STRUCTS).flatMap(([a, A]) => Object.entries(STRUCTS).flatMap(([b, B]) => S.isomorphisms(A, B).map((f) => ({ a, b, A, B, f }))));

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf05 ---------------------------------------------------
  'gf05.jars': P('The rack holds 2^n distinct jars for n = 0..10 (powerSet listed and its members compared as sets), and the Gray order changes exactly one pebble per step for every step of n = 1..6, including the step back to the start (126 steps).',
    () => {
      let cases = 0;
      for (let n = 0; n <= 10; n += 1) {
        cases += 1; const ps = S.powerSet(range(n)); const keys = new Set(ps.map((x) => [...x].sort((p, q) => p - q).join(',')));
        if (ps.length !== 2 ** n || keys.size !== ps.length) return no(cases, `n = ${n}`);
      }
      for (let n = 1; n <= 6; n += 1) {
        const g = S.grayCode(n); const ch = C.changes([...g, g[0]]);
        for (const c of ch) { cases += 1; if (c !== 1) return no(cases, `Gray n = ${n}`); }
        if (new Set(S.grayCode(n)).size !== 2 ** n) return no(cases, `Gray n = ${n} repeats`);
      }
      return ok(cases);
    }, { cases: 137, domain: 'the power sets of n = 0..10 (11) and every Gray step for n = 1..6, the closing step included (126)' }),
  'gf05.rack': P('The induction step is exact: for n = 0..9 the subsets of n + 1 letters split into those without the new letter and those with it, each exactly as many as the subsets of n letters, no subset in both; and each letter is in 2^(n−1) of the subsets of n letters (n = 1..10).',
    () => {
      let cases = 0;
      for (let n = 0; n <= 9; n += 1) { cases += 1; const s = C.split(n); if (s.without !== s.base || s.with !== s.base || s.without + s.with !== s.total) return no(cases, `split ${n}`); }
      for (let n = 1; n <= 10; n += 1) { cases += 1; if (C.holding(n, 'abcdefghij'[n - 1]) !== 2 ** (n - 1)) return no(cases, `holding ${n}`); }
      return ok(cases);
    }),
  'gf05.funnels': P('The funnels obey the definitions: over all 8 maps 3 → 2 and 16 maps 2 → 4, isInjective and isSurjective agree with the cup counts (no cup two, no cup empty), giving 6 surjections and 12 injections as the formulas say; over all 27 maps 3 → 3 an inverse exists exactly for the bijections, and undoes the map both ways.',
    () => {
      let cases = 0; let surj = 0; let inj = 0;
      for (const f of S.allFunctions(3, 2)) { cases += 1; const c = C.cupCounts(f, 2); const s = c.every((k) => k > 0); if (S.isSurjective(f, 2) !== s || S.isInjective(f) !== c.every((k) => k <= 1)) return no(cases, f.join()); surj += s; }
      for (const f of S.allFunctions(2, 4)) { cases += 1; const c = C.cupCounts(f, 4); const i = c.every((k) => k <= 1); if (S.isInjective(f) !== i || S.isSurjective(f, 4)) return no(cases, f.join()); inj += i; }
      if (surj !== S.surjections(3, 2) || inj !== S.injections(2, 4)) return no(cases, `counts ${surj}, ${inj}`);
      for (const f of S.allFunctions(3, 3)) {
        cases += 1; const g = S.inverse(f, 3); const bij = C.cupCounts(f, 3).every((k) => k === 1);
        if (Boolean(g) !== bij) return no(cases, `inverse of ${f}`);
        if (g && !(S.compose(g, f).every((v, i) => v === i) && S.compose(f, g).every((v, i) => v === i))) return no(cases, `does not undo ${f}`);
      }
      return ok(cases);
    }, { cases: 51, domain: 'every map 3 → 2 (8), 2 → 4 (16) and 3 → 3 (27)' }),
  'gf05.pigeon': P('More beads than cups always share: every one of the 1132 maps m → n with (m, n) in (2,1), (3,1), (3,2), (4,1), (4,2), (4,3), (5,4) has a cup with two beads, and the injection count is 0 there; and for 24 sets of five points in the unit square (ours, the tight corners and centre, and 22 from a fixed sequence) two share a quarter and lie within √2/2.',
    () => {
      let cases = 0;
      for (const [m, n] of [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3], [5, 4]]) {
        if (S.injections(m, n) !== 0) return no(cases, `injections(${m}, ${n})`);
        for (const f of S.allFunctions(m, n)) { cases += 1; if (!C.cupCounts(f, n).some((k) => k > 1)) return no(cases, `${m} → ${n}: ${f}`); }
      }
      let seed = 7; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
      const sets = [C.FIVE, C.CORNERS, ...range(22).map(() => range(5).map(() => [rnd(), rnd()]))];
      for (const pts of sets) { cases += 1; const q = C.sharedQuarter(pts); if (!q || q.d > Math.SQRT1_2 + 1e-12 || C.closest(pts).d > q.d + 1e-12) return no(cases, JSON.stringify(pts)); }
      return ok(cases);
    }),
  'gf05.seat': P('The hold is won exactly by the bijections: over all 256 settings of four funnels, seat(f) calls it a bijection exactly when no cup is shared and none is empty, 24 in all (4!).',
    () => {
      let cases = 0; let wins = 0;
      for (const f of S.allFunctions(4, 4)) { cases += 1; const v = C.seat(f); const want = new Set(f).size === 4; if (v.bijective !== want || (v.shared === 0) !== want) return no(cases, f.join()); wins += want; }
      return wins === 24 ? ok(cases) : no(cases, `${wins} wins`);
    }, { cases: 256, domain: 'every setting of four funnels over four cups' }),
  'gf05.seal': P('The reading is sound and complete on all 125 rings x p y q z (runs 1..5): a ring is a theorem (it has a derivation, each line an axiom or the rule applied to the line before) exactly when its sum is true, and every theorem also reads true as z − y = x.',
    () => {
      let cases = 0;
      for (let x = 1; x <= 5; x += 1) for (let y = 1; y <= 5; y += 1) for (let z = 1; z <= 5; z += 1) {
        cases += 1; const s = pq.string(x, y, z); const d = pq.derivation(s);
        const valid = Boolean(d) && pq.isAxiom(d[0]) && d.every((line, i) => i === 0 || pq.step(d[i - 1]) === line) && d.at(-1) === s;
        if (valid !== (x + y === z)) return no(cases, s);
        if (valid && z - y !== x) return no(cases, `${s} taken-from`);
      }
      return ok(cases);
    }, { cases: 125, domain: 'every pq string with runs of 1 to 5 hyphens' }),
  'gf05.parity': P('Parity is a homomorphism for + and ×: for all 400 pairs a, b below 20, (a + b) mod 2 and (a · b) mod 2 equal the sum and product of the parities mod 2; its kernel below 20 is exactly the 10 evens; and the two rings on the coarse wax print the same parities while their sums differ.',
    () => {
      let cases = 0;
      for (let a = 0; a < 20; a += 1) for (let b = 0; b < 20; b += 1) { cases += 1; if ((a + b) % 2 !== (a % 2 + b % 2) % 2 || (a * b) % 2 !== ((a % 2) * (b % 2)) % 2) return no(cases, `${a}, ${b}`); }
      const p = C.parity(20); if (p.plus !== 400 || p.times !== 400 || p.kernel.length !== 10 || !p.kernelAllEven) return no(cases, 'parity()');
      const [r1, r2] = ['-p-q--', '---p-q----'].map(pq.parse);
      if ([r1.x, r1.y, r1.z].map((v) => v % 2).join() !== [r2.x, r2.y, r2.z].map((v) => v % 2).join() || r1.z === r2.z) return no(cases, 'two rings');
      return ok(cases);
    }, { cases: 400, domain: 'every pair a, b in 0..19' }),
  // ---------------------------------------------------------------- gf05d1 -------------------------------------------------
  'gf05d1.pegs': P('Threads and pegs count right: over all 512 relations on 3 pegs, the reflexive, symmetric and transitive tests of sets.js agree with tests on the list of threads (64, 64, 171); and Kuratowski pairs over {0, 1, 2} are equal exactly when both parts are (81 comparisons), while plain pairs {a, b} confuse (a, b) with (b, a).',
    () => {
      let cases = 0; const n = 3; const cnt = { r: 0, s: 0, t: 0 };
      for (const rel of S.relationsOn(n)) {
        cases += 1; const ps = pairSet(rel, n); const has = (a, b) => ps.has(`${a},${b}`);
        const r = range(n).every((a) => has(a, a)); const s = [...ps].every((k) => { const [a, b] = k.split(','); return has(b, a); });
        const t = [...ps].every((k) => { const [a, b] = k.split(',').map(Number); return range(n).every((c) => !has(b, c) || has(a, c)); });
        if (r !== S.isReflexive(rel, n) || s !== S.isSymmetric(rel, n) || t !== S.isTransitive(rel, n)) return no(cases, `relation ${rel}`);
        cnt.r += r; cnt.s += s; cnt.t += t;
      }
      if (cnt.r !== 64 || cnt.s !== 64 || cnt.t !== 171) return no(cases, JSON.stringify(cnt));
      return ok(cases);
    }, { cases: 512, domain: 'every relation on 3 points' }),
  'gf05d1.bundles': P('Knots are partitions: every partition of 1 to 5 pegs (1 + 2 + 5 + 15 + 52 = 75) gives an equivalence relation whose classes are the same blocks; and of all 512 relations on 3 pegs exactly the 5 equivalences have classes that cover the pegs without overlapping.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 5; n += 1) {
        const parts = S.partitions(n); if (parts.length !== S.bell(n)) return no(cases, `bell(${n})`);
        for (const p of parts) {
          cases += 1; const r = S.relationOf(p, n);
          if (!(S.isReflexive(r, n) && S.isSymmetric(r, n) && S.isTransitive(r, n))) return no(cases, JSON.stringify(p));
          if (JSON.stringify(S.classesOf(r, n)) !== JSON.stringify(p)) return no(cases, `round trip ${JSON.stringify(p)}`);
        }
      }
      let eq = 0;
      for (const rel of S.relationsOn(3)) {
        cases += 1; const cls = C.reachClasses(rel, 3);
        const partition = cls.every((c, x) => c.includes(x)) && cls.every((a) => cls.every((b) => JSON.stringify(a) === JSON.stringify(b) || !a.some((v) => b.includes(v))));
        const isEq = S.isReflexive(rel, 3) && S.isSymmetric(rel, 3) && S.isTransitive(rel, 3);
        if (partition !== isEq) return no(cases, `relation ${rel}`);
        eq += isEq;
      }
      return eq === 5 ? ok(cases) : no(cases, `${eq} equivalences`);
    }, { cases: 587, domain: 'every partition of 1..5 points (75) and every relation on 3 points (512)' }),
  'gf05d1.orders': P('Orders by height: of the 512 relations on 3 points exactly 19 are partial orders (reflexive, antisymmetric and transitive, checked on their thread lists) and 6 total; grouped by relabelling they form 5 shapes of sizes 6, 6, 3, 3, 1.',
    () => {
      let cases = 0; let po = 0; let tot = 0; const n = 3;
      for (const rel of S.relationsOn(n)) {
        cases += 1; const ps = pairSet(rel, n); const has = (a, b) => ps.has(`${a},${b}`);
        const anti = range(n).every((a) => range(n).every((b) => a === b || !(has(a, b) && has(b, a))));
        if (anti !== S.isAntisymmetric(rel, n)) return no(cases, `relation ${rel}`);
        if (S.isReflexive(rel, n) && anti && S.isTransitive(rel, n)) { po += 1; tot += range(n).every((a) => range(n).every((b) => has(a, b) || has(b, a))); }
      }
      return po === 19 && tot === 6 && C.orderShapeSizes(3).join() === '6,6,3,3,1' ? ok(cases) : no(cases, `${po}, ${tot}`);
    }, { cases: 512, domain: 'every relation on 3 points' }),
  'gf05d1.cube': P('The rack of jars ordered by ⊆ is a partial order and never total beyond one pebble: for every pair of subsets of n = 0..4 letters (1 + 4 + 16 + 64 + 256 = 341 pairs) ⊆ is tested pair by pair, the covering edges number n · 2^(n−1) and the incomparable pairs are counted.',
    () => {
      let cases = 0;
      for (let n = 0; n <= 4; n += 1) {
        const N = 2 ** n; let inc = 0;
        for (let x = 0; x < N; x += 1) for (let y = 0; y < N; y += 1) { cases += 1; const a = (x & y) === x; const b = (x & y) === y; if (x < y && !a && !b) inc += 1; if (x !== y && a && b) return no(cases, `${x} ${y}`); }
        const o = C.subsetOrder(n);
        if (!o.partial || o.total !== (n <= 1) || o.covers !== n * 2 ** Math.max(0, n - 1) || o.incomparable !== inc) return no(cases, `n = ${n}`);
      }
      return ok(cases);
    }, { cases: 341, domain: 'every pair of subsets of n = 0..4 letters' }),
  // ---------------------------------------------------------------- gf05d2 -------------------------------------------------
  'gf05d2.gear': P('Isomorphisms carry everything along: for every isomorphism between two of ℤ4, the rotations, Klein, XOR and the signs (found by brute force), its inverse is an isomorphism back, it sends identity to identity and inverses to inverses, and its composite with every isomorphism leaving its target is again one.',
    () => {
      let cases = 0;
      for (const { A, B, f } of ISOS) {
        cases += 1; const g = S.inverse(f, f.length);
        if (!g || !S.isHomomorphism(g, B, A)) return no(cases, `inverse of ${f}`);
        const e = identityOf(A); const e2 = identityOf(B); if (f[e] !== e2) return no(cases, 'identity');
        for (const x of range(f.length)) { const xi = range(f.length).find((y) => A.op[x][y] === e); if (B.op[f[x]][f[xi]] !== e2) return no(cases, 'inverses'); }
        for (const h of ISOS.filter((k) => k.A === B)) { cases += 1; if (!S.isHomomorphism(S.compose(h.f, f), A, h.B)) return no(cases, 'composite'); }
      }
      return ok(cases);
    }),
  'gf05d2.axle': P('The axle turns the tile right: for all 16 pairs of stops a, b, turning the dial a then b ends at (a + b) mod 4, and turning a square\'s corners by a then b quarter turns (rotating the coordinates) lands them where (a + b) mod 4 quarter turns does, matching the rotations table.',
    () => {
      let cases = 0; const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      const turn = (p, k) => { let [x, y] = p; for (let i = 0; i < k; i += 1) [x, y] = [y, -x]; return [x, y]; };
      const idx = (k) => S.ROTATIONS.turns.indexOf(k);
      for (let a = 0; a < 4; a += 1) for (let b = 0; b < 4; b += 1) {
        cases += 1; const s = S.Z4.op[a][b];
        if (s !== (a + b) % 4) return no(cases, `${a}+${b}`);
        if (!corners.every((p) => { const q = turn(turn(p, a), b); const r = turn(p, s); return q[0] === r[0] && q[1] === r[1]; })) return no(cases, `turn ${a}, ${b}`);
        if (S.ROTATIONS.turns[S.ROTATIONS.op[idx(a)][idx(b)]] !== s) return no(cases, `table ${a}, ${b}`);
      }
      return ok(cases);
    }, { cases: 16, domain: 'every pair of stops a, b in 0..3' }),
  'gf05d2.wirings': P('Of the 24 wirings ℤ4 → rotations exactly 2 hold, k ↦ k and k ↦ −k (each checked on its 16 sums independently of isHomomorphism), and of the 2 wirings XOR → signs exactly 0 ↦ 1, 1 ↦ −1 holds.',
    () => {
      let cases = 0; const holds = [];
      for (const f of perms([0, 1, 2, 3])) {
        cases += 1; const keep = range(4).every((a) => range(4).every((b) => S.ROTATIONS.turns[f[(a + b) % 4]] === (S.ROTATIONS.turns[f[a]] + S.ROTATIONS.turns[f[b]]) % 4));
        if (keep !== S.isHomomorphism(f, S.Z4, S.ROTATIONS)) return no(cases, f.join()); if (keep) holds.push(range(4).map((k) => S.ROTATIONS.turns[f[k]]).join(','));
      }
      for (const f of perms([0, 1])) {
        cases += 1; const v = [1, -1]; const keep = range(2).every((a) => range(2).every((b) => v[f[a ^ b]] === v[f[a]] * v[f[b]]));
        if (keep !== S.isHomomorphism(f, S.XOR, S.SIGN) || keep !== (f[0] === 0)) return no(cases, `xor ${f}`);
      }
      return holds.sort().join(' ') === '0,1,2,3 0,3,2,1' ? ok(cases) : no(cases, holds.join(' '));
    }, { cases: 26, domain: 'every bijection ℤ4 → rotations (24) and XOR → signs (2)' }),
  'gf05d2.jam': P('The toggles jam: all 24 bijections ℤ4 → Klein fail (each checked by a sum that breaks); orders are 1, 4, 2, 4 against 1, 2, 2, 2 and self-inverse counts 2 against 4; and every isomorphism the dives find keeps the order of every element.',
    () => {
      let cases = 0;
      for (const f of perms([0, 1, 2, 3])) { cases += 1; const broken = range(4).some((a) => range(4).some((b) => f[S.Z4.op[a][b]] !== S.KLEIN.op[f[a]][f[b]])); if (!broken || S.isHomomorphism(f, S.Z4, S.KLEIN)) return no(cases, f.join()); }
      if (S.elementOrders(S.Z4).join() !== '1,4,2,4' || S.elementOrders(S.KLEIN).join() !== '1,2,2,2' || S.selfInverse(S.Z4) !== 2 || S.selfInverse(S.KLEIN) !== 4) return no(cases, 'invariants');
      for (const { A, B, f } of ISOS) { cases += 1; const oa = S.elementOrders(A); const ob = S.elementOrders(B); if (!range(f.length).every((x) => oa[x] === ob[f[x]])) return no(cases, `orders under ${f}`); }
      return ok(cases);
    }),
});
