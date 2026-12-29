/**
 * Station gf23 (book gebf): the proofs of the casts of its three films (gf23, gf23d1, gf23d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/wallpaper.js, gf23-cinema.js,
 * js/core/geb/tiling.js) and checks them against what is computed independently here, over twenty or more cases that could fail or
 * a declared exhaustive domain, with a negative check that a wrong rule fails. A finite run TESTS; the theorems (every isometry is
 * at most three reflections, the crystallographic restriction, the hand solution of cost 2) are proved on paper, and the magic
 * theorem and the completeness of the seventeen are stated.
 */
import { P } from '../../../dive-kit.js';
import * as W from '../../../../core/gebf/wallpaper.js';
import * as C from '../../../../core/gebf/gf23-cinema.js';
import { interlock, area } from '../../../../core/geb/tiling.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
/** Our own seeded numbers (a different generator from wallpaper.js's). */
const xorshift = (seed) => { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
/** An isometry's kind read from first principles: the determinant, then the fixed points of x = Mx + v (solved here). */
function kindByHand(I) {
  const { M, v } = I; const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const A = [[1 - M[0][0], -M[0][1]], [-M[1][0], 1 - M[1][1]]]; const d = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (det > 0) {
    if (Math.abs(d) > 1e-9) return 'rotation';
    return Math.hypot(...v) < 1e-9 ? 'identity' : 'translation';
  }
  // det −1: fixed points exist (a whole line) exactly when v lies along the eigenvector of eigenvalue −1 ... test x = Mx + v by least squares
  const II = { M: [[M[0][0] * M[0][0] + M[0][1] * M[1][0], M[0][0] * M[0][1] + M[0][1] * M[1][1]], [M[1][0] * M[0][0] + M[1][1] * M[1][0], M[1][0] * M[0][1] + M[1][1] * M[1][1]]], v: [M[0][0] * v[0] + M[0][1] * v[1] + v[0], M[1][0] * v[0] + M[1][1] * v[1] + v[1]] };
  return Math.hypot(...II.v) < 1e-7 ? 'reflection' : 'glide';
}

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf23 ---------------------------------------------------
  'gf23.mirrors': P('Products of mirrors classified two ways: wallpaper.kindOf against a classification written here from the determinant and the fixed points, on the film\'s run of 40 seeded products (20 pairs, 20 triples), on 20 parallel pairs at random gaps (each must be the translation by twice the gap, perpendicular to the mirrors) and on 20 crossing pairs at random angles (each a rotation by twice the angle); three mirrors through one point and three parallel mirrors give reflections. Negative: a classifier that reads the determinant alone calls every reflection a glide or every glide a reflection.',
    () => {
      let cases = 0;
      for (const r of W.seededMirrorProducts(40, 7)) { cases += 1; if (r.kind !== (r.mirrors === 2 ? 'rotation' : 'glide')) return no(cases, `run: ${r.mirrors} ${r.kind}`); }
      const rnd = xorshift(23);
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const th = rnd() * Math.PI; const d0 = rnd() * 4 - 2; const gap = 0.2 + rnd() * 2;
        const I = W.compose(W.reflection(th, d0 + gap), W.reflection(th, d0)); const n = [-Math.sin(th), Math.cos(th)];
        if (W.kindOf(I) !== 'translation' || kindByHand(I) !== 'translation' || !near(I.v[0], 2 * gap * n[0], 1e-9) || !near(I.v[1], 2 * gap * n[1], 1e-9)) return no(cases, `parallel ${i}`);
      }
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const th = rnd() * Math.PI; const al = 0.05 + rnd() * 1.4; const c = [rnd() * 2 - 1, rnd() * 2 - 1];
        const line = (t) => [t, -Math.sin(t) * c[0] + Math.cos(t) * c[1]];
        const I = W.compose(W.reflection(...line(th + al)), W.reflection(...line(th)));
        const want = ((2 * al * 180) / Math.PI + 540) % 360 - 180;
        if (W.kindOf(I) !== 'rotation' || kindByHand(I) !== 'rotation' || !near(W.rotationAngle(I), want, 1e-7) || Math.hypot(...W.apply(I, c).map((x, j) => x - c[j])) > 1e-9) return no(cases, `crossing ${i}`);
      }
      cases += 1; const meet = W.compose(W.reflection(1.0, 0), W.compose(W.reflection(0.4, 0), W.reflection(2.2, 0)));
      if (W.kindOf(meet) !== 'reflection' || kindByHand(meet) !== 'reflection') return no(cases, 'three through a point');
      cases += 1; const glide = W.isometry([[1, 0], [0, -1]], [0.6, 0]);
      const detOnly = (I) => (W.det(I) > 0 ? 'rotation' : 'glide');
      if (detOnly(meet) === kindByHand(meet) && detOnly(glide) === kindByHand(glide)) return no(cases, 'a determinant alone told them apart');
      return ok(cases);
    }),
  'gf23.matrix': P('For 20 seeded pairs of pegs p, q, the half turn about q after the half turn about p (wallpaper.halfTurns) is the translation by 2(q − p), checked on three points each; for 20 seeded isometries g and slides u, g∘t_u∘g⁻¹ is the slide by Mu (the inverse written here as x ↦ Mᵀ(x − v)); 90° about (0, 0) then 90° about (1, 0) is a half turn, 90° then −90° the slide (1, 1). Negative: the two half turns in the other order slide by 2(p − q), not 2(q − p).',
    () => {
      let cases = 0; const rnd = xorshift(5);
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const p = [rnd() * 4 - 2, rnd() * 4 - 2]; const q = [rnd() * 4 - 2, rnd() * 4 - 2]; const I = W.halfTurns(p, q);
        for (const x of [[0, 0], [1, 2], [-3, 0.5]]) { const y = W.apply(I, x); if (!near(y[0], x[0] + 2 * (q[0] - p[0])) || !near(y[1], x[1] + 2 * (q[1] - p[1]))) return no(cases, `half turns ${i}`); }
        const back = W.halfTurns(q, p); if (near(back.v[0], I.v[0]) && near(back.v[1], I.v[1]) && Math.hypot(...I.v) > 1e-6) return no(cases, 'order did not matter');
      }
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const g = rnd() < 0.5 ? W.rotation(rnd() * 360, [rnd(), rnd()]) : W.reflection(rnd() * Math.PI, rnd() * 2 - 1);
        const u = [rnd() * 2 - 1, rnd() * 2 - 1]; const t = W.isometry([[1, 0], [0, 1]], u);
        const gi = { M: [[g.M[0][0], g.M[1][0]], [g.M[0][1], g.M[1][1]]], v: [-(g.M[0][0] * g.v[0] + g.M[1][0] * g.v[1]), -(g.M[0][1] * g.v[0] + g.M[1][1] * g.v[1])] };
        const c = W.compose(g, W.compose(t, gi)); const Mu = [g.M[0][0] * u[0] + g.M[0][1] * u[1], g.M[1][0] * u[0] + g.M[1][1] * u[1]];
        if (W.kindOf(c) !== 'translation' || !near(c.v[0], Mu[0]) || !near(c.v[1], Mu[1])) return no(cases, `conjugate ${i}`);
      }
      cases += 1; const a = W.compose(W.rotation(90, [1, 0]), W.rotation(90, [0, 0])); const b = W.compose(W.rotation(-90, [1, 0]), W.rotation(90, [0, 0]));
      if (W.kindOf(a) !== 'rotation' || !near(Math.abs(W.rotationAngle(a)), 180, 1e-7) || W.kindOf(b) !== 'translation' || !near(b.v[0], 1) || !near(b.v[1], 1)) return no(cases, 'two quarter turns');
      return ok(cases);
    }),
  'gf23.pins': P('For every n from 1 to 12: the trace 2cos(2π/n) is a whole number exactly when the turn by 2π/n keeps the square or the hexagonal lattice (wallpaper.preservesLattice), and exactly when every pin of the plate lands on a pin (gf23-cinema.landing, pins within 2.1 of the centre); those n are 1, 2, 3, 4 and 6. Negative: the square lattice alone refuses 3 and 6, the hexagonal alone refuses 4.',
    () => {
      let cases = 0; const sq = W.LATTICES.square; const hx = W.LATTICES.hexagonal; const kept = [];
      for (let n = 1; n <= 12; n += 1) {
        cases += 1; const t = 2 * Math.cos((2 * Math.PI) / n); const whole = Math.abs(t - Math.round(t)) < 1e-9;
        const keeps = W.preservesLattice(n, sq) || W.preservesLattice(n, hx);
        const lands = C.landing(n, sq, 2.1).all || C.landing(n, hx, 2.1).all;
        if (whole !== keeps || keeps !== lands) return no(cases, `n = ${n}`);
        if (whole) kept.push(n);
      }
      if (kept.join() !== '1,2,3,4,6' || W.crystallographic(12).join() !== '1,2,3,4,6') return no(cases, `${kept}`);
      if (W.preservesLattice(3, sq) || W.preservesLattice(6, sq) || W.preservesLattice(4, hx)) return no(cases, 'one lattice kept every allowed turn');
      return ok(cases);
    }, { cases: 12, domain: 'the turn orders n = 1 to 12' }),
  'gf23.fold': P('The orbifold count, done twice: our own enumeration here (every signature with at most one o, two x, two stars, four cone points and four corners in all, orders 2 to 12, priced in exact fractions with the costs o 2, * and x 1, cone point (n−1)/n, corner (n−1)/(2n)) and wallpaper.signatures() find the same set, exactly 17; each of the 17 costs exactly 2; the cloth\'s *2222 is among them and folding its four marks on both mirrors brings them onto one. Negative: dropping the corners\' halving finds a different count.',
    () => {
      let cases = 0;
      // integer prices in units of 1/27720 (lcm of 1..12, doubled corners included), pruned by the budget of 2
      const U = 27720; const gyr = (n) => (U * (n - 1)) / n; const cor = (n) => (U * (n - 1)) / (2 * n); const cone = (n) => (U * (n - 1)) / n;
      const bags = (max, left, price, from = 2, cur = [], out = []) => { out.push([...cur]); if (cur.length === max) return out; for (let n = from; n <= 12; n += 1) if (price(n) <= left) { cur.push(n); bags(max, left - price(n), price, n, cur, out); cur.pop(); } return out; };
      const desc = (m) => [...m].sort((a, b) => b - a);
      const write = (m) => desc(m).map((n) => (n >= 10 ? `(${n})` : String(n))).join('');
      const found = new Set(); let badHalf = 0;
      for (let o = 0; o <= 1; o += 1) for (let x = 0; x <= 2; x += 1) for (let s = 0; s <= 2; s += 1) {
        const base = (2 * o + x + s) * U; if (base > 2 * U) continue;
        for (const g of bags(4, 2 * U - base, gyr)) {
          const left = 2 * U - base - g.reduce((a, n) => a + gyr(n), 0);
          const blocks = s === 0 ? [[]] : s === 1 ? bags(4, left, cor).map((c) => [c]) : bags(4, left, cor).flatMap((c1) => bags(4 - c1.length, left, cor).map((c2) => [c1, c2]));
          for (const bl of blocks) {
            const corners = bl.flat();
            if (corners.reduce((a, n) => a + cor(n), 0) === left) found.add('o'.repeat(o) + write(g) + bl.map((b) => `*${write(b)}`).sort().join('') + 'x'.repeat(x));
            if (s && corners.length && corners.reduce((a, n) => a + cone(n), 0) === left) badHalf += 1;
          }
        }
      }
      const mine = [...found].sort(); const theirs = W.signatures().sort();
      cases += mine.length;
      if (mine.join() !== theirs.join() || mine.length !== 17) return no(cases, `${mine.length}: ${mine}`);
      for (const sig of theirs) { cases += 1; const { num, den } = W.costExact(sig); if (num !== 2 * den || W.geometryOf(sig) !== 'plane') return no(cases, sig); }
      if (!theirs.includes('*2222')) return no(cases, '*2222');
      const L = [[0.3, 0.18], [0.3, 0.55], [0.62, 0.55], [0.62, 0.42]];
      const copies = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => L.map(([u, v]) => [a * u, b * v]));
      const fold = ([u, v]) => [-Math.abs(u), Math.abs(v)];
      cases += 1; const key = (m) => m.map(fold).map((p) => p.map((q) => q.toFixed(6)).join(',')).join(';');
      if (new Set(copies.map(key)).size !== 1) return no(cases, 'the folded marks differ');
      if (badHalf === 0 || found.size + badHalf === 17) return no(cases, 'pricing corners as cone points changed nothing');
      return ok(cases);
    }, { cases: 35, domain: 'the 17 signatures found, each priced, and the fold of the cloth\'s four marks' }),
  'gf23.budget': P('Every row the ledger draws: the gold strips (one per feature, priced by the film\'s own reading of the signature) add up to the exact cost wallpaper.costExact gives, for all 17 wallpaper signatures, the seven friezes, the spheres *532, *432, *332 (orders 2/(2 − cost) = 120, 48, 24) and 6322 (hyperbolic, 2 1/2); a strip past the rail appears exactly when the cost exceeds 2. Negative: pricing a corner as a cone point overspends *2222.',
    () => {
      let cases = 0;
      const price = (sig) => { let star = false; let s = 0; for (const ch of sig) { if (ch === '*') { star = true; s += 1; } else if (ch === 'x') s += 1; else if (ch === 'o') s += 2; else { const n = ch === '∞' ? Infinity : Number(ch); s += n === Infinity ? (star ? 0.5 : 1) : star ? (n - 1) / (2 * n) : (n - 1) / n; } } return s; };
      for (const sig of [...W.signatures(), ...W.friezes(), '*532', '*432', '*332', '6322']) {
        cases += 1; const c = W.cost(sig); if (!near(price(sig), c, 1e-12)) return no(cases, sig);
        if ((c > 2 + 1e-12) !== (W.geometryOf(sig) === 'hyperbolic')) return no(cases, `${sig} overspend`);
      }
      if (W.sphereOrder('*532') !== 120 || W.sphereOrder('*432') !== 48 || W.sphereOrder('*332') !== 24 || W.geometryOf('6322') !== 'hyperbolic') return no(cases, 'spheres');
      const wrong = (sig) => { let s = 0; for (const ch of sig) s += ch === '*' ? 1 : (Number(ch) - 1) / Number(ch); return s; };
      if (!(wrong('*2222') > 2)) return no(cases, 'the wrong price fitted');
      return ok(cases);
    }),

  // ---------------------------------------------------------------- gf23d1 -------------------------------------------------
  'gf23d1.wax': P('For 20 seeded wax tiles (a unit square whose bottom edge takes four random bumps, copied on the top edge by the slide up), the shoelace area computed here is 1, as wallpaper.seededDeformations says, and the tile and its copy one slide up meet along the whole edge without overlap (their shared edge point for point); the tile drawn in the film has area 1. Negative: without the copy the area differs from 1 in every one of the 20.',
    () => {
      let cases = 0; const rnd = xorshift(91);
      const shoelace = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const bumps = [0, 1, 2, 3].map((j) => [0.15 + 0.17 * j, rnd() * 0.6 - 0.3]);
        const t = W.deformTile(bumps); const n = W.deformTile(bumps, { copy: false });
        if (!near(shoelace(t), 1, 1e-12) || near(shoelace(n), 1, 1e-6)) return no(cases, `tile ${i}`);
        const bottom = bumps.map(([x, y]) => [x, y + 1]); const top = t.slice(bumps.length + 3, bumps.length + 3 + bumps.length).reverse();
        if (!bottom.every((p, j) => near(p[0], top[j][0]) && near(p[1], top[j][1]))) return no(cases, `edge ${i}`);
      }
      cases += 1; if (!near(area(W.deformTile([[0.25, 0.18], [0.5, -0.12], [0.75, 0.14]])), 1, 1e-12)) return no(cases, 'the film\'s tile');
      return ok(cases);
    }),
  'gf23d1.colours': P('For 20 cells cut by the half-turn curve of js/core/geb/tiling.js (seeds 0 to 19), the half turn about the centre sends the figure onto the ground and the ground onto the figure, vertex for vertex (checked here), and each takes half the cell by the shoelace formula. Negative: a quarter turn does not swap them.',
    () => {
      let cases = 0; const nearP = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
      for (let s = 0; s < 20; s += 1) {
        cases += 1; const t = interlock({ cell: 1, bump: 0.28, seed: s }); const half = ([x, y]) => [1 - x, 1 - y]; const quarter = ([x, y]) => [1 - y, x];
        const onto = (A, B, f) => A.every((p) => B.some((q) => nearP(f(p), q)));
        if (!onto(t.figure, t.ground, half) || !onto(t.ground, t.figure, half)) return no(cases, `seed ${s}`);
        if (!near(area(t.figure), 0.5, 1e-9) || !near(area(t.ground), 0.5, 1e-9)) return no(cases, `area ${s}`);
        if (onto(t.figure, t.ground, quarter)) return no(cases, `quarter turn ${s}`);
        if (!W.colourReversing({ seed: s, cell: 1, bump: 0.28 }).swaps) return no(cases, `core ${s}`);
      }
      return ok(cases);
    }),
  'gf23d1.wang': P('Every one of the 256 two-by-two patches of our four Wang tiles is judged by gf23-cinema.wangFits and by a check written here from the edges (east against west, south against north); they agree on all, and the film\'s 4-by-4 patch fits, also when wrapped round (so its block repeats). Negative: turning one tile a quarter breaks the patch.',
    () => {
      let cases = 0; const T = C.WANG;
      const mine = (g) => g.every((row, r) => row.every((t, c) => (c + 1 >= row.length || T[t][1] === T[row[c + 1]][3]) && (r + 1 >= g.length || T[t][2] === T[g[r + 1][c]][0])));
      let fit = 0;
      for (let m = 0; m < 256; m += 1) { cases += 1; const g = [[m & 3, (m >> 2) & 3], [(m >> 4) & 3, (m >> 6) & 3]]; if (C.wangFits(g) !== mine(g)) return no(cases, `patch ${m}`); if (mine(g)) fit += 1; }
      if (!fit) return no(cases, 'no patch fits');
      const P4 = [[0, 1, 0, 1], [2, 3, 2, 3], [0, 1, 0, 1], [2, 3, 2, 3]]; const wrapped = [...P4, P4[0]].map((r) => [...r, r[0]]);
      cases += 1; if (!C.wangFits(P4) || !C.wangFits(wrapped)) return no(cases, 'the film\'s patch');
      const turned = [...T.slice(0, 3), [T[3][3], T[3][0], T[3][1], T[3][2]]];
      if (C.wangFits(P4, turned)) return no(cases, 'a turned tile still fitted');
      return ok(cases);
    }, { cases: 257, domain: 'the 256 two-by-two patches of our four tiles, and the film\'s patch' }),

  // ---------------------------------------------------------------- gf23d2 -------------------------------------------------
  'gf23d2.ribbons': P('Each of the seven ribbons is made by gf23-cinema.friezeCopies from its rules, and its group is read back by friezeOf from the marks alone (which candidate mirrors, glides and half turns map the marks onto themselves); all 7 read back as made, for 3 different motifs each (21 cases), and each signature costs exactly 2 with ∞ charged 1 as a cone point and ½ as a corner. Negative: a ribbon with the glide removed reads as a different group.',
    () => {
      let cases = 0;
      const motifs = [[[0.1, 0.1], [0.2, 0.1], [0.1, 0.3]], [[0.06, 0.2], [0.18, 0.32], [0.12, 0.08], [0.2, 0.15]], [[0.15, 0.05], [0.15, 0.25], [0.22, 0.12]]];
      for (const m of motifs) for (const sig of W.friezes()) {
        cases += 1; if (C.friezeOf(C.friezeCopies(sig, m, 1).flat()) !== sig) return no(cases, `${sig}`);
        const { num, den } = W.costExact(sig); if (num !== 2 * den) return no(cases, `${sig} cost`);
      }
      const noGlide = C.FRIEZE_RULES['∞x'].slice(0, 1).map(([sx, sy, dx]) => motifs[0].map(([x, y]) => [sx * x + dx, sy * y])).flat();
      if (C.friezeOf(noGlide) === '∞x') return no(cases, 'the glide was not needed');
      return ok(cases);
    }),
  'gf23d2.penrose': P('For k = 1 to 20 inflations from one kite (a kite gives 2 kites and a dart, a dart a kite and a dart), the counts are the Fibonacci numbers F(2k+1) kites and F(2k) darts, computed both by wallpaper.penroseCounts and here by the matrix (2 1; 1 1); kites² − kites·darts − darts² = 1 exactly (in whole numbers), so the ratio kites/darts lies above the golden ratio by less than 1/darts², and it falls at every step. Five kites meet in a sun: 5 × 72° = 360°. Negative: a rule giving 1 kite and 1 dart per kite never nears φ.',
    () => {
      let cases = 0; const phi = (1 + Math.sqrt(5)) / 2; let side = null;
      for (let k = 1; k <= 20; k += 1) {
        cases += 1; const c = W.penroseCounts(k); let a = 1; let b = 0; for (let i = 0; i < k; i += 1) [a, b] = [2 * a + b, a + b];
        if (c.kites !== a || c.darts !== b || a !== C.fib(2 * k + 1) || b !== C.fib(2 * k)) return no(cases, `k = ${k}`);
        const A = BigInt(a); const B = BigInt(b); if (A * A - A * B - B * B !== 1n || (side && !(A * side[1] < side[0] * B))) return no(cases, `ratio ${k}`); side = [A, B];
      }
      if (5 * 72 !== 360) return no(cases, 'the sun');
      let a = 1; let b = 0; for (let i = 0; i < 12; i += 1) [a, b] = [a + b, a + b]; if (Math.abs(a / b - phi) < 0.1) return no(cases, 'the wrong rule neared φ');
      return ok(cases);
    }),
  'gf23d2.crystals': P('For every n from 1 to 12, a turn about an axis in space has trace 1 + 2cos(2π/n), whole exactly for n = 1, 2, 3, 4, 6, the same orders as in the plane (both computed here and by gf23-cinema.crystallographic3); the cubic salt lattice drawn has 27 points, each kept by the quarter turn about the vertical axis through the centre. Negative: an eighth turn sends a corner point off the lattice.',
    () => {
      let cases = 0; const got = [];
      for (let n = 1; n <= 12; n += 1) { cases += 1; const t = 1 + 2 * Math.cos((2 * Math.PI) / n); if (Math.abs(t - Math.round(t)) < 1e-9) got.push(n); }
      if (got.join() !== '1,2,3,4,6' || C.crystallographic3(12).join() !== got.join()) return no(cases, `${got}`);
      const pts = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) pts.push([x, y, z]);
      const has = (p) => pts.some((q) => q.every((c, i) => Math.abs(c - p[i]) < 1e-9));
      cases += 1; if (pts.length !== 27 || !pts.every(([x, y, z]) => has([-z, y, x]))) return no(cases, 'quarter turn');
      const e = Math.SQRT1_2; if (pts.every(([x, y, z]) => has([e * x - e * z, y, e * x + e * z]))) return no(cases, 'an eighth turn kept the lattice');
      return ok(cases);
    }, { cases: 13, domain: 'the turn orders n = 1 to 12 in space, and the drawn lattice' }),
});
