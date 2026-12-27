/**
 * Station gf09 (book gebf): the proofs of the casts of its three films (gf09, gf09d1, gf09d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/models.js, gf09-cinema.js, fol.js,
 * js/core/geb/geometry.js and logic.js) and checks them against an independent count, integral or construction written here,
 * over a declared exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as M from '../../../../core/gebf/models.js';
import * as F from '../../../../core/gebf/fol.js';
import * as C from '../../../../core/gebf/gf09-cinema.js';
import * as geo from '../../../../core/geb/geometry.js';
import { checkDerivation } from '../../../../core/geb/logic.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
const simpson = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let k = 1; k < n; k += 1) s += (k % 2 ? 4 : 2) * f(a + k * h); return (s * h) / 3; };

/** The four-point geometry's two axioms on a list of lines over points 0..3, decided by loops here. */
function fourAxioms(lines) {
  const pairsOk = range(4).every((a) => range(4).every((b) => a === b || lines.filter((l) => l.includes(a) && l.includes(b)).length === 1));
  const playfair = lines.every((l) => range(4).filter((p) => !l.includes(p)).every((p) => lines.filter((m) => m.includes(p) && !m.some((q) => l.includes(q))).length === 1));
  return { pairsOk, playfair };
}
/** Group axioms decided on a table by loops (independent of fol.evaluate). */
function isGroupTable(t, n) {
  const op = (a, b) => t[a * n + b];
  for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) for (let c = 0; c < n; c += 1) if (op(op(a, b), c) !== op(a, op(b, c))) return false;
  return range(n).some((e) => range(n).every((x) => op(e, x) === x && op(x, e) === x) && range(n).every((x) => range(n).some((y) => op(x, y) === e && op(y, x) === e)));
}
/** Small relational axiom sets, some consistent and some not (σ with ¬σ), for the key proof. */
const RAX = { irr: '∀x ¬R(x, x)', refl: '∀x R(x, x)', tr: '∀x ∀y ∀z ((R(x, y) ∧ R(y, z)) → R(x, z))', sym: '∀x ∀y (R(x, y) → R(y, x))', ne: '∃x ∃y R(x, y)', none: '¬∃x ∃y R(x, y)', ser: '∀x ∃y R(x, y)', asym: '∀x ∀y (R(x, y) → ¬R(y, x))' };
const SETS = [['irr', 'tr', 'ne'], ['irr', 'refl'], ['refl', 'sym', 'tr'], ['ne', 'none'], ['irr', 'sym', 'ne'], ['ser', 'none'], ['asym', 'ne'], ['asym', 'refl'], ['irr', 'tr', 'ser'], ['sym', 'ser'], ['tr', 'none'], ['refl', 'none'],
  ['irr', 'asym', 'tr'], ['ser', 'tr', 'sym'], ['irr', 'ser', 'sym'], ['refl', 'asym'], ['ne', 'irr'], ['tr', 'ser', 'ne'], ['sym', 'asym', 'ne'], ['irr', 'none'], ['refl', 'ne', 'irr']];
const R_SIG = { constants: [], functions: {}, predicates: { R: 2 } };
/** Grid triangles in the disk (vertices on a fixed grid, never three on one line): 24 of them. */
const DISK_TRIS = range(24).map((k) => { const g = (i) => [((i * 7) % 11) / 11 - 0.45, ((i * 5) % 13) / 13 - 0.45]; return [g(3 * k), g(3 * k + 1), g(3 * k + 2)]; })
  .filter(([a, b, c]) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 0.02);
/** Grid triangles on the sphere: 24 of them, lat 5..65, lon 0..90. */
const SPHERE_TRIS = range(24).map((k) => [[10 + ((k * 13) % 55), (k * 7) % 30], [5 + ((k * 11) % 40), 35 + ((k * 17) % 30)], [15 + ((k * 19) % 50), 70 + ((k * 3) % 20)]]);
const FORMS = ['p', 'q', '¬p', '(p → q)', '(q ∧ r)', '¬(p ∨ q)', '(p → (q → r))', '¬¬r', '(r ∨ ¬r)', '(p ∧ ¬q)'];

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf09 ---------------------------------------------------
  'gf09.blank': P('Repainting the pieces changes no verdict, exhaustively: the four-point geometry\'s two axioms (one line through every pair; exactly one parallel through a point off a line), decided here by loops, stay true under all 24 relabellings of its points, and a broken geometry (one line removed) stays false under all 24; models.fourPoint agrees on the original.',
    () => {
      let cases = 0; const G = M.fourPoint(); const broken = G.lines.slice(1);
      const f0 = fourAxioms(G.lines); if (!f0.pairsOk || !f0.playfair || !G.pairChecks.every((c) => c.lines === 1) || !G.parallelChecks.every((c) => c.parallels === 1)) return no(0, 'the four-point geometry');
      for (const p of perms([0, 1, 2, 3])) {
        cases += 1; const a = fourAxioms(G.lines.map((l) => l.map((x) => p[x]))); if (!a.pairsOk || !a.playfair) return no(cases, `relabelling ${p}`);
        cases += 1; const b = fourAxioms(broken.map((l) => l.map((x) => p[x]))); if (b.pairsOk) return no(cases, `broken under ${p}`);
      }
      return ok(cases);
    }, { cases: 48, domain: 'all 24 relabellings of the four points, for the geometry and for a broken copy' }),
  'gf09.key': P('A model refutes every contradiction: for 21 small axiom sets about a relation R, some containing a sentence and its negation, a model on at most three elements is searched exhaustively; every set built with a clash (R reflexive and irreflexive, not empty and empty, serial and empty, asymmetric and reflexive, symmetric and asymmetric yet not empty) has none, the one set with only infinite models (irreflexive, transitive, serial: ℕ with <) has none on three elements either, every model found makes each axiom true (models.checkAxioms) and no σ ∧ ¬σ true, and the film\'s key {0, 1, 2} with < opens all three of its locks.',
    () => {
      let cases = 0; const INFINITE_ONLY = 'irr,tr,ser'; const clash = (s) => (s.includes('refl') && (s.includes('irr') || s.includes('asym'))) || (s.includes('none') && (s.includes('ne') || s.includes('ser') || s.includes('refl'))) || (s.includes('sym') && s.includes('asym') && s.includes('ne'));
      for (const s of SETS) {
        cases += 1; const ax = s.map((k) => RAX[k]); let found = null;
        for (let n = 1; n <= 3 && !found; n += 1) { const r = M.findModels(ax, n, R_SIG); if (r.models.length) found = r.models[0]; }
        if (clash(s) && found) return no(cases, `${s} has a model`);
        if (s.join() === INFINITE_ONLY) { if (found) return no(cases, 'a finite model of irreflexive, transitive, serial'); continue; }
        if (!clash(s) && !found) return no(cases, `${s}: no model on three elements`);
        if (found) { if (!M.checkAxioms(ax, found).every((x) => x.holds)) return no(cases, `${s}: a model fails an axiom`); if (ax.some((a) => F.evaluate(`(${a} ∧ ¬${a})`, found))) return no(cases, `${s}: a contradiction holds`); }
      }
      const less = F.structure({ domain: [0, 1, 2], predicates: { R: (a, b) => a < b } });
      cases += 1; if (!M.checkAxioms([RAX.irr, RAX.tr, RAX.ne], less).every((x) => x.holds)) return no(cases, 'the key');
      return ok(cases);
    }),
  'gf09.lock': P('Exactly 2 of the 16 tables on two elements and 3 of the 19683 on three open the lock of the group axioms, exhaustively: each table is tried here by loops over associativity, identity and inverses, and the totals agree with models.findModels.',
    () => {
      let cases = 0; const tally = {};
      for (const n of [2, 3]) { tally[n] = 0; const N = n ** (n * n);
        for (let m = 0; m < N; m += 1) { cases += 1; const t = range(n * n).map((k) => Math.floor(m / n ** k) % n); if (isGroupTable(t, n)) tally[n] += 1; } }
      const f2 = M.findModels(M.GROUP_AXIOMS, 2, M.GROUP_SIGNATURE).models.length; const f3 = M.findModels(M.GROUP_AXIOMS, 3, M.GROUP_SIGNATURE).models.length;
      if (tally[2] !== 2 || tally[3] !== 3 || f2 !== 2 || f3 !== 3) return no(cases, JSON.stringify({ tally, f2, f3 }));
      return ok(cases);
    }, { cases: 19699, domain: 'every binary operation table on two elements (16) and on three (19683)' }),
  'gf09.globe-disk': P('Angle excess is area on the globe (Girard): for 24 grid triangles, the excess of geometry.sphericalAngles in radians equals the area found by integrating over the sphere (models.sphereAreaByIntegration) to 10⁻⁶, and each sum exceeds 180° (so the globe refutes postulates 1 to 4, which prove sums of at most 180°); the great circles with poles at 24 pairs of points cross at two opposite points on both; and through 24 pairs of points exactly one great circle passes when they are not opposite, while through 24 opposite pairs twelve different great circles pass (gf09-cinema.greatCirclesThrough, each circle checked through both points).',
    () => {
      let cases = 0;
      for (const T of SPHERE_TRIS) { cases += 1; const ex = geo.excessRad(geo.sphericalAngles(T)); const ar = M.sphereAreaByIntegration(T); if (Math.abs(ex - ar) > 1e-6) return no(cases, `${JSON.stringify(T)}: ${ex} vs ${ar}`); if (!(geo.angleSum(geo.sphericalAngles(T)) > 180)) return no(cases, 'a sum not above 180°'); }
      const dot3 = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      for (let k = 0; k < 24; k += 1) {
        const a = [-70 + ((k * 29) % 140), (k * 41) % 360]; const opp = [-a[0], a[1] + 180]; const b = [-60 + ((k * 17 + 11) % 120), (k * 67 + 23) % 360];
        cases += 1; const one = C.greatCirclesThrough(a, b); if (one.count !== 1 || one.normals.some((n) => Math.abs(dot3(n, geo.point(...a))) > 1e-9 || Math.abs(dot3(n, geo.point(...b))) > 1e-9)) return no(cases, `one circle through ${a} ${b}`);
        cases += 1; const many = C.greatCirclesThrough(a, opp);
        if (many.count !== Infinity || many.normals.length !== 12 || many.normals.some((n) => Math.abs(dot3(n, geo.point(...a))) > 1e-9 || Math.abs(dot3(n, geo.point(...opp))) > 1e-9)) return no(cases, `circles through ${a} and its opposite`);
        if (new Set(many.normals.map((n) => n.map((x) => Math.round(x * 1e6)).join())).size !== 12) return no(cases, 'repeated circles');
      }
      for (let k = 0; k < 24; k += 1) {
        cases += 1; const a = [-60 + ((k * 23) % 120), (k * 37) % 360]; const b = [-50 + ((k * 31) % 100), (k * 53 + 17) % 360];
        const [p, q] = C.crossings(a, b); const P1 = geo.point(...p); const Q1 = geo.point(...q); const A = geo.point(...a); const B = geo.point(...b);
        const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
        if (Math.abs(dot(P1, A)) > 1e-9 || Math.abs(dot(P1, B)) > 1e-9 || Math.abs(dot(P1, Q1) + 1) > 1e-9) return no(cases, `circles ${a} ${b}`);
      }
      return ok(cases);
    }),
  'gf09.disk': P('Defect is area in the disk (Gauss–Bonnet, curvature −1): for grid triangles in the disk, π minus the angle sum of models.diskAngles equals the area found by integrating the area element 4 dx dy / (1 − |z|²)² (models.diskAreaByIntegration) to 10⁻⁵, and every angle sum is below 180°; through every two of their corners runs exactly one disk line: the arc models.diskLine finds meets the rim at right angles and passes through both corners and the first one\'s reflection z/|z|², three points not on one straight line, so no other circle can.',
    () => {
      let cases = 0;
      for (const [a, b, c] of DISK_TRIS) {
        cases += 1; const t = M.diskTriangle(a, b, c); const ar = M.diskAreaByIntegration(a, b, c);
        if (Math.abs(t.area - ar) > 1e-5) return no(cases, `${JSON.stringify([a, b, c])}: ${t.area} vs ${ar}`);
        if (Math.abs(C.orthogonalGap(a, b)) > 1e-9) return no(cases, 'a line not orthogonal');
        if (!(t.sum < 180)) return no(cases, 'an angle sum not below 180°');
        for (const [z, w] of [[a, b], [b, c], [c, a]]) {
          const L = M.diskLine(z, w); if (L.kind === 'diameter') continue; const n2 = z[0] ** 2 + z[1] ** 2; const zr = [z[0] / n2, z[1] / n2];
          const on = (p) => Math.abs(Math.hypot(p[0] - L.center[0], p[1] - L.center[1]) - L.radius) < 1e-9;
          const area2 = (w[0] - z[0]) * (zr[1] - z[1]) - (w[1] - z[1]) * (zr[0] - z[0]);
          if (!on(z) || !on(w) || !on(zr) || Math.abs(area2) < 1e-9) return no(cases, 'the line through two corners is not unique');
        }
      }
      return cases >= 20 ? ok(cases) : no(cases, 'too few grid triangles');
    }),
  'gf09.ruler': P('The disk\'s distance from the centre is 2 artanh r: for 24 radii r = 0.04 .. 0.96 (and 0.99), models.diskDistance equals the length ∫₀ʳ 2 dt / (1 − t²) integrated here, and it grows past every bound as r nears 1 (each step from 0.9 toward 0.9999 adds at least 1).',
    () => {
      let cases = 0;
      for (const r of [...range(24).map((k) => 0.04 * (k + 1)), 0.99]) { cases += 1; const want = simpson((t) => 2 / (1 - t * t), 0, r, 2000); if (Math.abs(M.diskDistance([0, 0], [r, 0]) - want) > 1e-6) return no(cases, `r = ${r}`); }
      const rs = [0.9, 0.99, 0.999, 0.9999]; for (let k = 1; k < rs.length; k += 1) { cases += 1; if (M.diskDistance([0, 0], [rs[k], 0]) - M.diskDistance([0, 0], [rs[k - 1], 0]) < 1) return no(cases, 'growth'); }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf09d1 -------------------------------------------------
  'gf09d1.bridges': P('Every hyperbolic line is a Euclidean circle, so the disk translates into the plane: for 24 pairs of grid points in the disk, the circle models.diskLine finds passes through both points, through the first point\'s reflection z/|z|² in the rim, and meets the rim at right angles (|c|² = 1 + R²), all to 10⁻⁹.',
    () => {
      let cases = 0;
      for (let k = 0; k < 24; k += 1) {
        const z = [((k * 7) % 13) / 13 - 0.46, ((k * 5) % 11) / 11 - 0.43]; const w = [((k * 3 + 4) % 9) / 9 - 0.41, ((k * 11 + 2) % 7) / 7 - 0.4];
        const L = M.diskLine(z, w); if (L.kind === 'diameter') continue; cases += 1;
        const on = (p) => Math.abs(Math.hypot(p[0] - L.center[0], p[1] - L.center[1]) - L.radius) < 1e-9; const n2 = z[0] ** 2 + z[1] ** 2;
        if (!on(z) || !on(w) || !on([z[0] / n2, z[1] / n2]) || Math.abs(L.center[0] ** 2 + L.center[1] ** 2 - L.radius ** 2 - 1) > 1e-9) return no(cases, `pair ${k}`);
      }
      return ok(cases);
    }),
  'gf09d1.stone': P('From a contradiction, anything: for every pair (A, B) of ten formulas (100 pairs), the seven-line derivation of B from A and ¬A (hilbert.explode) passes geb/logic.js checkDerivation and ends in B; with its axiom-N line dropped, every one of them fails the check.',
    () => {
      let cases = 0;
      for (const A of FORMS) for (const B of FORMS) {
        cases += 1; const d = C.explosionDerivation(A, B);
        if (checkDerivation(d).length || d.lines.length !== 7) return no(cases, `${A}, ${B}`);
        const last = d.lines[6].f; const want = C.explosionDerivation(B, B).lines[5].f;
        if (last !== want) return no(cases, `${A}, ${B}: ends in ${last}`);
        const cut = { ...d, lines: d.lines.filter((l) => l.by !== 'N') };
        if (!checkDerivation(cut).length) return no(cases, `${A}, ${B}: a broken derivation passes`);
      }
      return ok(cases);
    }, { cases: 100, domain: 'every ordered pair of ten formulas' }),
  'gf09d1.lens': P('A disk line is the circle x² + y² − ax − by + 1 = 0: for 24 pairs of grid points, the coefficients a = 2cₓ, b = 2c_y read off models.diskLine make the equation vanish at both points, the constant term |c|² − R² is 1 (so the circle meets the rim at right angles), and a third grid point off the line makes it non-zero.',
    () => {
      let cases = 0;
      for (let k = 0; k < 30 && cases < 24; k += 1) {
        const z = [((k * 5) % 11) / 11 - 0.44, ((k * 7) % 9) / 9 - 0.42]; const w = [((k * 3 + 2) % 13) / 13 - 0.45, ((k * 11 + 5) % 10) / 10 - 0.43];
        const L = M.diskLine(z, w); if (L.kind === 'diameter') continue; cases += 1;
        const a = 2 * L.center[0]; const b = 2 * L.center[1]; const kk = L.center[0] ** 2 + L.center[1] ** 2 - L.radius ** 2;
        const f = (p) => p[0] * p[0] + p[1] * p[1] - a * p[0] - b * p[1] + kk;
        if (Math.abs(f(z)) > 1e-9 || Math.abs(f(w)) > 1e-9 || Math.abs(kk - 1) > 1e-9) return no(cases, `pair ${k}`);
        const off = [(z[0] + w[0]) / 2 + 0.05, (z[1] + w[1]) / 2 - 0.07]; if (Math.abs(f(off)) < 1e-6) return no(cases, `pair ${k}: an off point satisfies it`);
      }
      return cases >= 24 ? ok(cases) : no(cases, 'too few pairs');
    }),
  'gf09d1.ruler': P('Coordinates carry the plane into numbers: for 24 pairs of distinct whole-number points, the line ax + by = c with a = y₂ − y₁, b = x₁ − x₂, c = a·x₁ + b·y₁ holds exactly at both points (whole-number arithmetic), and fails at a point one step off the line.',
    () => {
      let cases = 0;
      for (let k = 0; k < 24; k += 1) {
        cases += 1; const p = [(k * 3) % 7 - 3, (k * 5) % 9 - 4]; const q = [(k * 7 + 2) % 11 - 5, (k * 2 + 3) % 8 - 4];
        if (p[0] === q[0] && p[1] === q[1]) return no(cases, 'equal points');
        const a = q[1] - p[1]; const b = p[0] - q[0]; const c = a * p[0] + b * p[1];
        if (a * q[0] + b * q[1] !== c) return no(cases, `pair ${k}`);
        const off = [p[0] + (a !== 0 ? 1 : 0), p[1] + (a === 0 ? 1 : 0)]; if (a * off[0] + b * off[1] === c) return no(cases, `pair ${k}: off point`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf09d2 -------------------------------------------------
  'gf09d2.gears': P('The gears disagree on commuting, and both are groups: for the cyclic trains of 2 to 7 teeth-steps and the six permutations of three objects, the group axioms hold (models.checkAxioms) and the non-commuting ordered pairs counted here by composing permutation arrays by hand match models.commutingPairs (0 for every cyclic train, 18 of 36 for the permutations); each of the 36 pairs of S3 is checked one by one.',
    () => {
      let cases = 0; const S3 = M.symmetricGroup(3);
      for (let n = 2; n <= 7; n += 1) { cases += 1; const g = M.cyclicGroup(n); if (M.commutingPairs(g).nonCommuting !== 0 || !M.checkAxioms(M.GROUP_AXIOMS, M.asStructure(g)).every((x) => x.holds)) return no(cases, `Z${n}`); }
      const comp = (p, q) => [0, 1, 2].map((x) => Number(p[Number(q[x])])).join('');
      let bad = 0;
      for (const a of S3.elements) for (const b of S3.elements) { cases += 1; if (comp(a, b) !== S3.op(a, b)) return no(cases, `${a}∘${b}`); if (comp(a, b) !== comp(b, a)) bad += 1; }
      cases += 1; if (bad !== 18 || M.commutingPairs(S3).nonCommuting !== 18 || !M.checkAxioms(M.GROUP_AXIOMS, M.asStructure(S3)).every((x) => x.holds)) return no(cases, 'S3');
      return ok(cases);
    }),
  'gf09d2.ruler': P('Back and forth keeps the order: for 24 steps between the dyadic rationals and all rationals in (0, 1), every pair of matched pairs is in the same order on both sides (checked by cross-multiplying), forth steps take the first unmatched dyadic and back steps the first unmatched rational, and no element is matched twice.',
    () => {
      let cases = 0; const A = C.dyadics(300); const B = C.rationals(4000); const steps = C.backAndForth(A, B, 24); const pairs = [];
      for (const s of steps) {
        cases += 1; const [x, y] = s.pair;
        const side = s.side === 'forth' ? 0 : 1; const list = side === 0 ? A : B; const firstFree = list.find((v) => !pairs.some((p) => C.cmp(p[side], v) === 0));
        if (C.cmp(firstFree, s.pair[side]) !== 0) return no(cases, `step ${s.step} skipped an element`);
        if (pairs.some((p) => C.cmp(p[0], x) === 0 || C.cmp(p[1], y) === 0)) return no(cases, `step ${s.step} reuses an element`);
        if (pairs.some((p) => Math.sign(C.cmp(p[0], x)) !== Math.sign(C.cmp(p[1], y)))) return no(cases, `step ${s.step} breaks the order`);
        pairs.push(s.pair);
      }
      return ok(cases);
    }),
  'gf09d2.stone': P('Group theory leaves sentences open: for 7 sentences about a group and 6 groups (the cyclic groups of 1 to 4 elements, the Klein four-group, the permutations of three), fol.evaluate agrees with a direct check written here on every one of the 42 pairs, and a sentence is left undecided by the axioms exactly when two of these groups disagree on it (commutativity among them).',
    () => {
      let cases = 0; const klein = { name: 'V4', elements: [0, 1, 2, 3], op: (a, b) => a ^ b };
      const GS = [M.cyclicGroup(1), M.cyclicGroup(2), M.cyclicGroup(3), M.cyclicGroup(4), klein, M.symmetricGroup(3)];
      const idOf = (g) => g.elements.find((e) => g.elements.every((x) => g.op(e, x) === x));
      const SENT = [
        ['∀x ∀y (x · y) = (y · x)', (g) => g.elements.every((a) => g.elements.every((b) => g.op(a, b) === g.op(b, a)))],
        ['∀x ∀y (x · x) = (y · y)', (g) => g.elements.every((a) => g.elements.every((b) => g.op(a, a) === g.op(b, b)))],
        ['∃x ∃y ¬x = y', (g) => g.elements.length > 1],
        ['∃x ∃y ∃z (¬x = y ∧ (¬x = z ∧ ¬y = z))', (g) => g.elements.length > 2],
        ['∃x ∀y (x · y) = y', (g) => idOf(g) !== undefined],
        ['∀x ∃y (y · y) = x', (g) => g.elements.every((x) => g.elements.some((y) => g.op(y, y) === x))],
        ['∃x ∃y ¬(x · y) = (y · x)', (g) => g.elements.some((a) => g.elements.some((b) => g.op(a, b) !== g.op(b, a)))],
      ];
      let open = 0;
      for (const [s, hand] of SENT) {
        const vals = GS.map((g) => { cases += 1; const v = F.evaluate(s, M.asStructure(g)); if (v !== hand(g)) throw new Error(`${s} on ${g.name}`); return v; });
        if (vals.some(Boolean) && vals.some((v) => !v)) open += 1;
      }
      if (open < 4) return no(cases, `only ${open} open`);
      return ok(cases);
    }),
  'gf09d2.lock': P('A complete theory decides every lock: over the atoms p, q, r, the theory {p, ¬q, r} (one valuation satisfies it) proves φ or ¬φ for every one of 24 formulas, found by checking all 8 valuations, while {p} leaves some of them open; the decision is the same as evaluating at the theory\'s one model.',
    () => {
      let cases = 0; const vals = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => ({ p: !!(m & 1), q: !!(m & 2), r: !!(m & 4) }));
      const FS = [(v) => v.p, (v) => v.q, (v) => v.r, (v) => v.p && v.q, (v) => v.p || v.q, (v) => !v.p || v.q, (v) => v.q || v.r, (v) => v.p && !v.r, (v) => v.p === v.q, (v) => v.p !== v.r, (v) => !(v.q && v.r), (v) => v.p && v.q && v.r,
        (v) => v.p || !v.q, (v) => !v.q, (v) => v.r && !v.q, (v) => !v.p && v.r, (v) => (v.p && v.q) || v.r, (v) => v.q === v.r, (v) => !v.r || v.p, (v) => v.p && (v.q || v.r), (v) => !v.p, (v) => v.q && !v.r, (v) => v.p || v.q || v.r, (v) => !(v.p || v.r)];
      const decides = (T, f) => { const ms = vals.filter(T); return ms.every(f) || ms.every((v) => !f(v)); };
      const full = (v) => v.p && !v.q && v.r; const thin = (v) => v.p; let openThin = 0;
      for (const f of FS) { cases += 1; if (!decides(full, f)) return no(cases, 'the complete theory leaves a formula open'); if (decides(full, f) && vals.filter(full).every(f) !== f({ p: true, q: false, r: true })) return no(cases, 'decision differs'); if (!decides(thin, f)) openThin += 1; }
      return openThin > 0 ? ok(cases) : no(cases, '{p} decides everything');
    }),
});
