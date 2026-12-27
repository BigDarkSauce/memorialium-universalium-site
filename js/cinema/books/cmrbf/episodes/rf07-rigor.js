/**
 * Station rf07 (book cmrbf): the proofs its films and dives rest on. Every case could fail: maps defined by geometry (a turn
 * from the polar angle, a slide by height, a stretch along the axes) are compared with the matrix read off their two
 * columns; products are compared with maps applied one after another; determinants with the shoelace area of the image;
 * eigenpairs are put back into M v = λ v; powers through the eigenbasis are compared with repeated multiplication; the
 * modes of the on-centre off-surround matrix are measured by multiplying, not assumed. One file for the station, so the
 * main film and its two dives carry every proof the palette names.
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as R from '../../../../core/cmrbf/rf07-film.js';
import { silencesUniform } from '../../../../core/cmrb/shunting.js';
import { P, fail } from '../../../dive-kit.js';

const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * (1 + Math.abs(a) + Math.abs(b));
const closeV = (u, v, tol) => u.length === v.length && u.every((x, i) => close(x, v[i], tol));
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const mats = (seed, n, lo = -3, hi = 3) => { const r = R.rng(seed); const x = () => lo + (hi - lo) * r(); return Array.from({ length: n }, () => [[x(), x()], [x(), x()]]); };
const vecs = (seed, n) => { const r = R.rng(seed); return Array.from({ length: n }, () => [6 * r() - 3, 6 * r() - 3]); };
const colsMatrix = (f) => { const c1 = f([1, 0]); const c2 = f([0, 1]); return [[c1[0], c2[0]], [c1[1], c2[1]]]; };

export const PROOFS = Object.freeze({
  'rf07.frame': P('the columns fix the map: for 21 maps defined by geometry (7 turns computed from the polar angle, 7 slides along x by k times the height, 7 stretches along the axes; seed 31) the matrix whose columns are L(e₁) and L(e₂) gives L(v) for three seeded vectors each, and L keeps sums and multiples; a slide by (1, 0) is caught: its column matrix misses T(v) (22 cases)', () => {
    const r = R.rng(31); const vs = vecs(32, 3);
    const maps = [
      ...Array.from({ length: 7 }, () => { const th = 6.2 * r() - 3.1; return (v) => R.rotatePolar(v, th); }),
      ...Array.from({ length: 7 }, () => { const k = 4 * r() - 2; return (v) => [v[0] + k * v[1], v[1]]; }),
      ...Array.from({ length: 7 }, () => { const a = 4 * r() - 2; const d = 4 * r() - 2; return (v) => [a * v[0], d * v[1]]; }),
    ];
    const T = (v) => [v[0] + 1, v[1]];
    return run([
      ...maps.map((f, i) => { const M = colsMatrix(f); const k = 3 * r() - 1.5; return [vs.every((v) => closeV(L.matVec(M, v), f(v), 1e-12)) && closeV(f(L.add(vs[0], vs[1])), L.add(f(vs[0]), f(vs[1])), 1e-12) && closeV(f(L.scale(k, vs[2])), L.scale(k, f(vs[2])), 1e-12), `map ${i}`]; }),
      [!closeV(L.matVec(colsMatrix(T), vs[0]), T(vs[0]), 1e-6), 'the slide is not caught'],
    ]);
  }),
  'rf07.twoframes': P('composition is the product: for 20 seeded pairs (seed 41) A B applied to a vector equals B then A applied in turn, and (A B) C = A (B C); for 10 pairs of turn angles the product of the two turn matrices turns a vector exactly as the polar angle α + β does; and the shear and the quarter turn do not commute (31 cases)', () => {
    const A = mats(41, 20); const B = mats(42, 20); const C = mats(43, 20); const vs = vecs(44, 20); const r = R.rng(45);
    const RS = L.matMul([[0, -1], [1, 0]], [[1, 1], [0, 1]]); const SR = L.matMul([[1, 1], [0, 1]], [[0, -1], [1, 0]]);
    return run([
      ...A.map((a, i) => [closeV(L.matVec(L.matMul(a, B[i]), vs[i]), L.matVec(a, L.matVec(B[i], vs[i])), 1e-12) && L.matMul(L.matMul(a, B[i]), C[i]).flat().every((x, j) => close(x, L.matMul(a, L.matMul(B[i], C[i])).flat()[j], 1e-12)), `pair ${i}`]),
      ...Array.from({ length: 10 }, (_, i) => { const al = 6 * r() - 3; const be = 6 * r() - 3; return [closeV(L.matVec(L.matMul(R.rot(al), R.rot(be)), vs[i]), R.rotatePolar(vs[i], al + be), 1e-12), `turns ${i}`]; }),
      [RS.flat().some((x, j) => x !== SR.flat()[j]), 'R S equals S R'],
    ]);
  }),
  'rf07.gold': P('the determinant is the area: for 20 seeded matrices (seed 51) ad − bc equals the shoelace area of the image of the unit square, det(A B) = det A det B, solve2 returns an x with M x = b, and M times the formula inverse is the identity (20 cases)', () => {
    const A = mats(51, 20); const B = mats(52, 20); const bs = vecs(53, 20);
    return run(A.map((a, i) => {
      const d = L.det2(a); const okArea = close(d, R.imageArea(a), 1e-12); const okProd = close(L.det2(L.matMul(a, B[i])), d * L.det2(B[i]), 1e-10);
      const x = L.solve2(a, bs[i]); const okSolve = closeV(L.matVec(a, x), bs[i], 1e-9); const okInv = L.matMul(a, R.inverse2(a)).flat().every((y, j) => close(y, [1, 0, 0, 1][j], 1e-9));
      return [okArea && okProd && okSolve && okInv, `matrix ${i}: det ${d}`];
    }));
  }),
  'rf07.needles': P('eigenpairs: for 20 seeded symmetric matrices (seed 61) both computed eigenpairs satisfy M v = λ v with a unit v, and each λ is a root of λ² − trace λ + det (40 cases); and 12 turns by angles that are not multiples of 180° have no real eigenvalue (52 cases)', () => {
    const r = R.rng(61); const S = Array.from({ length: 20 }, () => { const a = 6 * r() - 3; const b = 6 * r() - 3; const d = 6 * r() - 3; return [[a, b], [b, d]]; });
    return run([
      ...S.flatMap((M, i) => { const e = L.eig2(M); return [0, 1].map((k) => { const v = e.vectors[k]; const l = e.values[k]; return [e.real && Math.abs(L.norm(v) - 1) < 1e-12 && closeV(L.matVec(M, v), L.scale(l, v), 1e-9) && Math.abs(l * l - L.trace2(M) * l + L.det2(M)) < 1e-9 * (1 + l * l), `matrix ${i}, pair ${k}`]; }); }),
      ...Array.from({ length: 12 }, (_, i) => { const th = 0.2 + (i * 2.7) / 11 + (i > 5 ? Math.PI : 0); return [!L.eig2(R.rot(th)).real, `turn ${th}`]; }),
    ]);
  }),
  'rf07d1.powers': P('powers through the eigenvectors: for every k = 1 … 5, Qᵏ (1, 0) computed as c₁ 3ᵏ v₁ + c₂ 1ᵏ v₂ from the eigenbasis equals Q applied k times by repeated multiplication', () => {
    const Q = [[2, 1], [1, 2]]; const direct = R.powers(Q, [1, 0], 5);
    return run([1, 2, 3, 4, 5].map((k) => [closeV(R.powerByEigen(Q, [1, 0], k).result, direct[k], 1e-12), `k ${k}`]));
  }, { cases: 5, domain: 'k = 1 … 5 for Q = [[2, 1], [1, 2]] from (1, 0)' }),
  'rf07d1.basis': P('diagonalisation: for 20 seeded matrices with two real, distinct eigenvalues (seed 71), P D P⁻¹ rebuilds M from its eigenvectors and eigenvalues, and Mᵏ v for k = 6 through the eigenbasis equals six multiplications (20 cases)', () => {
    const all = mats(71, 80).filter((M) => { const e = L.eig2(M); return e.real && !e.repeated && Math.abs(e.values[0] - e.values[1]) > 0.3; }).slice(0, 20); const vs = vecs(72, 20);
    return run(all.map((M, i) => {
      const e = L.eig2(M); const Pm = [[e.vectors[0][0], e.vectors[1][0]], [e.vectors[0][1], e.vectors[1][1]]]; const D = [[e.values[0], 0], [0, e.values[1]]];
      const back = L.matMul(L.matMul(Pm, D), R.inverse2(Pm));
      return [all.length === 20 && back.flat().every((x, j) => close(x, M.flat()[j], 1e-9)) && closeV(R.powerByEigen(M, vs[i], 6).result, R.powers(M, vs[i], 6)[6], 1e-8), `matrix ${i}`];
    }));
  }),
  'rf07d2.levers': P('the modes of the jars: for n = 2 … 10 and three settings (a, b) = (1, 0.5), (2, 0.3), (0.5, 0.1), W times the uniform vector is (a − (n − 1) b) times it and W times a zero-sum pattern is (a + b) times it, measured by multiplying (27 cases); for 20 seeded symmetric 2 × 2 matrices the two eigenvectors are perpendicular; and the linear silencing a = (n − 1) b agrees with shunting\'s silencesUniform (B for a, C for b) on 9 settings (56 cases)', () => {
    const r = R.rng(81);
    const modes = [2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap((n) => [[1, 0.5], [2, 0.3], [0.5, 0.1]].map(([a, b]) => {
      const W = R.surround(n, a, b); const u = Array(n).fill(1); const p = Array.from({ length: n }, (_, i) => Math.sin(i + 1) + (i === n - 1 ? 0 : 0)); const mean = p.reduce((s, x) => s + x, 0) / n; const z = p.map((x) => x - mean);
      return [closeV(L.matVec(W, u), L.scale(a - (n - 1) * b, u), 1e-12) && closeV(L.matVec(W, z), L.scale(a + b, z), 1e-12), `n ${n}, a ${a}, b ${b}`];
    }));
    const perp = Array.from({ length: 20 }, (_, i) => { const a = 4 * r() - 2; const b = 4 * r() - 2 || 0.5; const d = 4 * r() - 2; const e = L.eig2([[a, b], [b, d]]); return [Math.abs(L.dot(e.vectors[0], e.vectors[1])) < 1e-9, `symmetric ${i}`]; });
    const agree = [[3, 1, 0.5], [3, 1, 0.4], [5, 1, 0.25], [5, 1, 0.2], [4, 1.5, 0.5], [2, 0.7, 0.7], [2, 0.7, 0.6], [10, 0.9, 0.1], [10, 1, 0.1]].map(([n, a, b]) => {
      const lin = R.surround(n, a, b); const out = L.matVec(lin, Array(n).fill(1)); const silent = out.every((x) => Math.abs(x) < 1e-9);
      return [silent === silencesUniform(n, { B: a, C: b }), `n ${n}, a ${a}, b ${b}`];
    });
    return run([...modes, ...perp, ...agree]);
  }),
});
