/**
 * Station gf22 (book gebf): the proofs of the casts of its three films (gf22, gf22d1, gf22d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/groups.js, gf22-cinema.js,
 * js/core/geb/canon.js) and checks them against what is computed independently here, over twenty or more cases that could fail or
 * a declared exhaustive domain, with a negative check that a wrong rule fails. A finite run TESTS; the theorems (Lagrange, the
 * uniqueness of inverses, orbit-stabiliser, Burnside's lemma) are proved on paper.
 */
import { P } from '../../../dive-kit.js';
import * as G from '../../../../core/gebf/groups.js';
import * as C from '../../../../core/gebf/gf22-cinema.js';
import { transpose, invert, retrograde, crab, isCrabPalindrome } from '../../../../core/geb/canon.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const key = (p) => p.join(',');
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Composition written again: (g∘f)(x) = g(f(x)). */
const after = (g, f) => f.map((v) => g[v]);
const inv = (p) => { const q = []; p.forEach((v, i) => { q[v] = i; }); return q; };
const perms = (n) => (n <= 1 ? [[0]] : perms(n - 1).flatMap((p) => range(n).map((i) => [...p.slice(0, i), n - 1, ...p.slice(i)])));
const D4 = G.D4; const inD4 = new Set(D4.map(key));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const line = (t) => t.map((midi) => ({ midi, beats: 1 }));
const pitches = (l) => l.map((n) => n.midi);
const THEMES = [[60, 62, 64, 65, 67], ...G.seededThemes(20, 22)];

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf22 ---------------------------------------------------
  'gf22.socket': P('For each of the 24 reshufflings of the square\'s corners (unit square, corners at (0,0), (1,0), (1,1), (0,1)), our own distance check (all six distances kept) agrees with membership in the group groups.js closes from r and s, and with "neighbours stay neighbours"; exactly 8 pass. For each of the 8, the tile\'s pose (quarter turns, then a flip about the vertical line) puts corner i at place p(i), checked by turning coordinates here. Negative: 0 1 2 3 ↦ 0 2 1 3 sends a side of length 1 to the diagonal √2.',
    () => {
      const pts = [[0, 0], [1, 0], [1, 1], [0, 1]]; const d = (a, b) => Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
      let cases = 0; let pass = 0;
      for (const p of perms(4)) {
        cases += 1; const iso = range(4).every((a) => range(4).every((b) => Math.abs(d(a, b) - d(p[a], p[b])) < 1e-9));
        const nb = range(4).every((a) => Math.abs(p[a] - p[(a + 1) % 4]) % 2 === 1);
        if (iso !== inD4.has(key(p)) || iso !== nb) return no(cases, `${p}`); if (iso) pass += 1;
      }
      if (pass !== 8) return no(cases, `${pass} isometries`);
      const place = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const p of D4) {
        cases += 1; const { turns, flip } = C.poseOf(p);
        const ok2 = range(4).every((i) => { let [x, y] = place[i]; for (let t = 0; t < turns; t += 1) [x, y] = [-y, x]; if (flip) x = -x; const [u, v] = place[p[i]]; return x === u && y === v; });
        if (!ok2) return no(cases, `pose of ${p}`);
      }
      if (Math.abs(d(0, 2) - Math.SQRT2) > 1e-9 || inD4.has('0,2,1,3')) return no(cases, 'the bad reshuffling');
      return ok(cases);
    }, { cases: 32, domain: 'the 24 reshufflings of the corners and the 8 poses of the tile' }),
  'gf22.compose': P('On all 64 ordered pairs of D4, groups.compose agrees with composition written here (f first, then g), the composite lies in D4 (closure), and the Cayley table built from it has each name once in every row and column; 24 pairs do not commute, among them r∘s ≠ s∘r; each of the four reflections has order two. Negative: a table with two cells swapped in one row fails the Latin check.',
    () => {
      let cases = 0; let non = 0;
      for (const a of D4) for (const b of D4) {
        cases += 1; const c = G.compose(a, b);
        if (key(c) !== key(after(a, b)) || !inD4.has(key(c))) return no(cases, `${a}∘${b}`);
        if (key(c) !== key(G.compose(b, a))) non += 1;
      }
      if (non !== 24) return no(cases, `${non} non-commuting`);
      const T = G.cayley(D4); if (!G.isLatin(T)) return no(cases, 'not Latin');
      const bad = T.map((r) => [...r]); [bad[1][0], bad[1][1]] = [bad[1][1], bad[1][0]]; bad[1][0] = bad[1][1]; if (G.isLatin(bad)) return no(cases, 'a broken table passed');
      const refl = D4.filter((p) => C.poseOf(p).flip); if (refl.length !== 4 || !refl.every((p) => G.order(p) === 2)) return no(cases, 'reflections');
      if (key(G.compose(G.GENERATORS.r, G.GENERATORS.s)) === key(G.compose(G.GENERATORS.s, G.GENERATORS.r))) return no(cases, 'r and s commute');
      return ok(cases);
    }, { cases: 64, domain: 'all 64 ordered pairs of D4' }),
  'gf22.undo': P('On all 512 triples of D4, (h∘g)∘f = h∘(g∘f), each side computed pointwise here; on all 64 pairs, (g∘f)⁻¹ = f⁻¹∘g⁻¹, while the wrong order g⁻¹∘f⁻¹ fails on exactly the 24 pairs that do not commute; each element has one inverse among the eight. Negative: integer subtraction is not associative: (a−b)−c ≠ a−(b−c) whenever c ≠ 0, on a 5 by 5 by 5 grid.',
    () => {
      let cases = 0;
      for (const h of D4) for (const g of D4) for (const f of D4) { cases += 1; if (key(after(after(h, g), f)) !== key(after(h, after(g, f)))) return no(cases, 'associativity'); }
      let wrong = 0;
      for (const g of D4) for (const f of D4) {
        cases += 1; const lhs = inv(after(g, f));
        if (key(lhs) !== key(after(inv(f), inv(g)))) return no(cases, 'shoes and socks');
        if (key(lhs) !== key(after(inv(g), inv(f)))) wrong += 1;
        if (D4.filter((x) => key(after(x, g)) === '0,1,2,3').length !== 1) return no(cases, 'inverse not unique');
      }
      if (wrong !== 24) return no(cases, `wrong order failed ${wrong} times`);
      for (let a = 1; a <= 5; a += 1) for (let b = 1; b <= 5; b += 1) for (let c = 1; c <= 5; c += 1) if ((a - b) - c === a - (b - c)) return no(cases, 'subtraction associative');
      return ok(cases);
    }, { cases: 576, domain: 'all 512 triples and 64 pairs of D4' }),
  'gf22.trays': P('For each of the 256 subsets of D4, our own subgroup test (holds e; closed, each product computed here) agrees with groups.isSubgroup; exactly 10 pass, of sizes 1, 2, 2, 2, 2, 2, 4, 4, 4, 8, each dividing 8; the cosets of each are equal in size, disjoint and cover D4. Negative: the four reflections fail (a reflection after a reflection is a turn).',
    () => {
      let cases = 0; const sizes = [];
      for (let m = 0; m < 256; m += 1) {
        cases += 1; const H = D4.filter((_, i) => (m >> i) & 1); const hs = new Set(H.map(key));
        const mine = H.length > 0 && hs.has('0,1,2,3') && H.every((a) => H.every((b) => hs.has(key(after(a, b)))));
        if (mine !== G.isSubgroup(D4, H)) return no(cases, `subset ${m}`);
        if (mine) { sizes.push(H.length); const L = G.lagrange(D4, H); if (!L.equalSizes || !L.disjoint || !L.covers || L.index * H.length !== 8) return no(cases, `cosets of ${m}`); }
      }
      if (key(sizes.sort((a, b) => a - b)) !== '1,2,2,2,2,2,4,4,4,8') return no(cases, `${sizes}`);
      const refl = D4.filter((p) => C.poseOf(p).flip); if (G.isSubgroup(D4, refl)) return no(cases, 'the reflections closed');
      return ok(cases);
    }, { cases: 256, domain: 'the 256 subsets of D4' }),
  'gf22.clock': P('For n = 1 to 20, groups.generatorsZn(n) is exactly the k < n coprime to n, and each such k reaches all n hours by jumps counted here (a k that is not coprime reaches only n / gcd(k, n)); for n = 2 to 12 every subgroup the subset search finds in the cyclic group of order n is cyclic, one per divisor of n. Negative: D4 has no element of order 8.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 20; n += 1) {
        cases += 1; const mine = range(n).filter((k) => gcd(k, n) === 1 && (n === 1 || k > 0));
        const reach = (k) => { const s = new Set(); let x = 0; for (let i = 0; i < n; i += 1) { s.add(x); x = (x + k) % n; } return s.size; };
        if (key(G.generatorsZn(n)) !== key(mine)) return no(cases, `n = ${n}`);
        if (!range(n).every((k) => reach(k) === n / gcd(k || n, n))) return no(cases, `reach ${n}`);
      }
      for (let n = 2; n <= 12; n += 1) {
        cases += 1; const Z = G.cyclicGroup(n); const S = G.subgroups(Z);
        if (!S.every((H) => G.isCyclic(H))) return no(cases, `a subgroup of order-${n} not cyclic`);
        if (S.length !== range(n).filter((d) => n % (d + 1) === 0).length) return no(cases, `subgroups of ${n}`);
      }
      if (G.isCyclic(D4)) return no(cases, 'D4 cyclic');
      return ok(cases);
    }),
  'gf22.actions': P('Orbit-stabiliser, |orbit(x)|·|Stab(x)| = |G|, on every point of five actions: the 24 cube rotations on 6 faces and on 8 corners, the 48 symmetries on 6 faces, D4 on 4 corners and D3 on 3; orbits and stabilisers computed here from the permutations; the stabiliser of each point is closed under composition. Negative: the set {e, s, rs}, which is not a group, sends corner 0 to 2 places and fixes it twice: 2·2 = 4, not 3.',
    () => {
      let cases = 0;
      const acts = [G.cubeRotations(), C.cubeCorners(), G.cubeSymmetries(), D4, G.D3];
      for (const A of acts) for (const x of range(A[0].length)) {
        cases += 1; const orb = new Set(A.map((p) => p[x])).size; const st = A.filter((p) => p[x] === x);
        if (orb * st.length !== A.length) return no(cases, `orbit-stabiliser at ${x}`);
        const ss = new Set(st.map(key)); if (!st.every((a) => st.every((b) => ss.has(key(after(a, b)))))) return no(cases, 'stabiliser not closed');
      }
      const X = ['e', 's', 'rs'].map(C.permOf); const orb = new Set(X.map((p) => p[0])).size; const st = X.filter((p) => p[0] === 0).length;
      if (orb * st === X.length) return no(cases, 'a set that is no group passed');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf22d1 -----------------------------------------------
  'gf22d1.necklaces': P('Burnside\'s average, groups.burnside, equals the orbits counted one by one (groups.orbitsBrute) and the orbits counted again here (each colouring\'s least rotation), for 1 to 6 beads, 2 and 3 colours, under rotations (Cn) and under rotations and reflections (Dn). Negative: dividing kⁿ by |G| gives a different count in some of these cases (16/4 = 4 for 4 beads in 2 colours under C4).',
    () => {
      let cases = 0; let naiveWrong = 0;
      for (const r of C.burnsideSweep()) {
        cases += 1; const Gr = r.kind === 'C' ? G.cyclicGroup(r.n) : G.dihedralGroup(r.n);
        const seen = new Set(); let orbits = 0;
        for (let m = 0; m < r.k ** r.n; m += 1) {
          const c = range(r.n).map((i) => Math.floor(m / r.k ** i) % r.k); if (seen.has(c.join(''))) continue; orbits += 1;
          for (const p of Gr) { const d = []; p.forEach((v, i) => { d[v] = c[i]; }); seen.add(d.join('')); }
        }
        if (r.burnside !== r.brute || r.burnside !== orbits) return no(cases, `${r.kind}${r.n}, k = ${r.k}`);
        if (r.k ** r.n / Gr.length !== orbits) naiveWrong += 1;
      }
      if (!naiveWrong || G.cyclicGroup(4).length !== 4 || 16 / 4 === G.burnside(G.cyclicGroup(4), 2)) return no(cases, 'the naive count was right');
      return ok(cases);
    }, { cases: 24, domain: '1 to 6 beads, 2 and 3 colours, Cn and Dn' }),
  'gf22d1.turntable': P('For each turn of each table (Cn for n = 1 to 6) and k = 2, 3 colours, the colourings it leaves unchanged, counted one by one here, number k to the power of its cycles (groups.fixedCounts). Negative: k to the power of n, the identity\'s count, is wrong for every other turn.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 6; n += 1) for (const k of [2, 3]) {
        const Gr = G.cyclicGroup(n); const fx = G.fixedCounts(Gr, k);
        for (const [gi, p] of Gr.entries()) {
          cases += 1; let mine = 0;
          for (let m = 0; m < k ** n; m += 1) { const c = range(n).map((i) => Math.floor(m / k ** i) % k); if (p.every((v, i) => c[v] === c[i])) mine += 1; }
          if (mine !== fx[gi]) return no(cases, `C${n} turn ${gi}`);
          if (gi > 0 && n > 1 && mine === k ** n) return no(cases, 'a turn fixed everything');
        }
      }
      return ok(cases);
    }),
  'gf22d1.fixed': P('Pairs (g, x) with g·x = x counted two ways, by g (Σ|Fix(g)|) and by x (Σ|Stab(x)|), agree for 1 to 6 beads, 2 and 3 colours, under Cn and Dn; and Σ over each orbit of 1/|orbit| is 1, so the sum by x is |G| times the orbits. Negative: Σ|Fix(g)| is not |G| times kⁿ / |G| in some case.',
    () => {
      let cases = 0; let neg = 0;
      for (let n = 1; n <= 6; n += 1) for (const k of [2, 3]) for (const kind of ['C', 'D']) {
        cases += 1; const Gr = kind === 'C' ? G.cyclicGroup(n) : G.dihedralGroup(n); let byG = 0; let byX = 0; let orbitSum = 0;
        for (let m = 0; m < k ** n; m += 1) {
          const c = range(n).map((i) => Math.floor(m / k ** i) % k); const imgs = new Set(); let st = 0;
          for (const p of Gr) { const d = []; p.forEach((v, i) => { d[v] = c[i]; }); imgs.add(d.join('')); if (d.join('') === c.join('')) st += 1; }
          byX += st; orbitSum += 1 / imgs.size;
        }
        for (const p of Gr) for (let m = 0; m < k ** n; m += 1) { const c = range(n).map((i) => Math.floor(m / k ** i) % k); if (p.every((v, i) => c[v] === c[i])) byG += 1; }
        if (byG !== byX || Math.abs(byX - Gr.length * Math.round(orbitSum)) > 1e-9 || Math.abs(orbitSum - G.orbitsBrute(Gr, k)) > 1e-9) return no(cases, `${kind}${n}, k = ${k}`);
        if (byG !== k ** n) neg += 1;
      }
      if (!neg) return no(cases, 'the naive sum held');
      return ok(cases);
    }, { cases: 24, domain: '1 to 6 beads, 2 and 3 colours, Cn and Dn' }),
  'gf22d1.orbits': P('The sixteen colourings of four beads in two colours, grouped by turning, fall into 6 orbits of sizes 1, 4, 4, 2, 4, 1 that cover all 16 once each; every orbit\'s size times the number of turns fixing one of its colourings is 4 (orbit-stabiliser), checked for each of the 16. Negative: grouping by the number of blue beads gives 5 groups, not orbits (0101 and 0011 both have two).',
    () => {
      let cases = 0; const rot = (x) => ((x << 1) | (x >> 3)) & 15; const orbitOf = (m) => { const o = new Set(); let x = m; for (let t = 0; t < 4; t += 1) { o.add(x); x = rot(x); } return o; };
      const groups = new Map();
      for (let m = 0; m < 16; m += 1) {
        cases += 1; const o = orbitOf(m); let st = 0; let x = m; for (let t = 0; t < 4; t += 1) { if (x === m) st += 1; x = rot(x); }
        if (o.size * st !== 4) return no(cases, `${m}`); groups.set(Math.min(...o), o.size);
      }
      if (groups.size !== 6 || [...groups.values()].reduce((a, b) => a + b, 0) !== 16) return no(cases, 'orbits');
      const pop = new Set(range(16).map((m) => m.toString(2).split('').filter((c) => c === '1').length)); if (pop.size === groups.size) return no(cases, 'counting blue beads gave the orbits');
      return ok(cases);
    }, { cases: 16, domain: 'the 16 colourings of four beads in two colours' }),
  // ---------------------------------------------------------------- gf22d2 -----------------------------------------------
  'gf22d2.roll': P('On the theme 60 62 64 65 67 and 20 seeded themes, retrograde then inversion about 60 (p ↦ 120 − p) equals inversion then retrograde, each written again here (reverse the list; 120 − p) and through canon.js; R and I each undo themselves; the theme gives RI = 53 55 56 58 60. Negative: transposition by 5 and inversion do not commute on any theme.',
    () => {
      let cases = 0;
      for (const t of THEMES) {
        cases += 1; const R = (x) => [...x].reverse(); const I = (x) => x.map((p) => 120 - p);
        const viaCanon = pitches(retrograde(invert(line(t), 60)));
        if (key(R(I(t))) !== key(I(R(t))) || key(R(I(t))) !== key(viaCanon) || key(R(R(t))) !== key(t) || key(I(I(t))) !== key(t)) return no(cases, `${t}`);
        if (key(pitches(transpose(invert(line(t), 60), 5))) === key(pitches(invert(transpose(line(t), 5), 60)))) return no(cases, `T5 and I commuted on ${t}`);
      }
      if (key(G.klein([60, 62, 64, 65, 67]).RI) !== '53,55,56,58,60') return no(cases, 'RI of the theme');
      return ok(cases);
    }),
  'gf22d2.klein': P('{e, R, I, RI} acting on 21 themes: for each theme every product of two of the four is again one of the four, the product of two different non-identity moves is the third, each move is its own inverse, so no move generates all four (the group is not cyclic). Negative: {e, R, T5} is not closed (T5∘T5 = T10 is new).',
    () => {
      let cases = 0;
      for (const t of THEMES) {
        cases += 1; const ops = { e: (x) => x, R: (x) => [...x].reverse(), I: (x) => x.map((p) => 120 - p) }; ops.RI = (x) => ops.R(ops.I(x));
        const names = Object.keys(ops); const img = Object.fromEntries(names.map((n) => [n, key(ops[n](t))]));
        if (new Set(Object.values(img)).size !== 4 && key(t) !== key([...t].reverse())) return no(cases, `distinct images on ${t}`);
        for (const a of names) for (const b of names) { const ab = key(ops[a](ops[b](t))); if (!names.some((c) => img[c] === ab)) return no(cases, `${a}${b} not closed`); }
        if (key(ops.R(ops.I(t))) !== img.RI || key(ops.I(ops.RI(t))) !== img.R || key(ops.R(ops.RI(t))) !== img.I) return no(cases, 'third');
        for (const a of names) if (key(ops[a](ops[a](t))) !== key(t)) return no(cases, `${a} twice`);
      }
      const t = [60, 62, 64]; const T5 = (x) => x.map((p) => p + 5); if ([key(t), key(T5(t))].includes(key(T5(T5(t))))) return no(cases, 'T5 closed');
      return ok(cases);
    }),
  'gf22d2.shift': P('For k = 1 to 11 and each of 21 themes, Tₖ∘I sends p to 120 − p + k and I∘Tₖ to 120 − p − k (written here), so they differ by 2k and never agree; T₀ commutes with I. Transpositions compose by adding: Tₘ∘Tₖ = Tₖ₊ₘ, mod 12 on pitch classes.',
    () => {
      let cases = 0;
      for (const t of THEMES) for (let k = 1; k <= 11; k += 1) {
        cases += 1; const a = pitches(transpose(invert(line(t), 60), k)); const b = pitches(invert(transpose(line(t), k), 60));
        if (key(a) !== key(t.map((p) => 120 - p + k)) || key(b) !== key(t.map((p) => 120 - p - k)) || key(a) === key(b)) return no(cases, `k = ${k}`);
        const m = (k * 7) % 12; const c = pitches(transpose(transpose(line(t), k), m)); if (!c.every((p, i) => ((p - t[i]) % 12 + 12) % 12 === (k + m) % 12)) return no(cases, 'adding');
      }
      if (key(pitches(transpose(invert(line(THEMES[0]), 60), 0))) !== key(pitches(invert(transpose(line(THEMES[0]), 0), 60)))) return no(cases, 'T0');
      return ok(cases);
    }),
  'gf22d2.crab': P('For 21 themes, canon.js crab puts the theme against its own retrograde: the lower voice read backwards is the upper, checked note by note here and by isCrabPalindrome; the voices meet in the middle note of an odd-length theme. Negative: the theme against itself transposed by 7 is no crab; a theme equal to its retrograde makes both voices the same.',
    () => {
      let cases = 0;
      for (const t of THEMES) {
        cases += 1; const c = crab(line(t)); const up = pitches(c.upper); const lo = pitches(c.lower);
        if (key([...lo].reverse()) !== key(up) || !isCrabPalindrome(c)) return no(cases, `${t}`);
        if (t.length % 2 === 1 && up[(t.length - 1) / 2] !== lo[(t.length - 1) / 2]) return no(cases, 'middle');
        if (isCrabPalindrome({ upper: c.upper, lower: transpose(c.upper, 7) })) return no(cases, 'a transposed copy passed');
      }
      const pal = [60, 64, 67, 64, 60]; const c = crab(line(pal)); if (key(pitches(c.upper)) !== key(pitches(c.lower))) return no(cases, 'palindrome');
      return ok(cases);
    }),
});
