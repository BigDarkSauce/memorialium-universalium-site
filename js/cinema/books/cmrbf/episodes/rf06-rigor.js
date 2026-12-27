/**
 * Station rf06 (book cmrbf): the proofs its films and dives rest on. Every case could fail: walking is compared with adding
 * lists, inequalities are tested on a seeded sample of pairs (any of which could break them), angles measured with atan2
 * are compared with the dot product, equilibria are put back into the shunting equation, and velocities are rebuilt from
 * what two apertures report. One file for the station, so the main film and its two dives carry every proof the palette names.
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as R from '../../../../core/cmrbf/rf06-film.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { normalComponent } from '../../../../core/cmrb/motion.js';
import { populationVector, cosineRates } from '../../../../core/cmrb/motor.js';
import { P, fail } from '../../../dive-kit.js';

const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const ints = (seed, n, lo, hi) => { const r = R.rng(seed); return Array.from({ length: n }, () => [Math.floor(lo + (hi - lo + 1) * r()), Math.floor(lo + (hi - lo + 1) * r())]); };
const SAMPLE = R.pairs(40, 3, -2, 2, 2026);

export const PROOFS = Object.freeze({
  'rf06.stones': P('the two readings agree: for 24 pairs of whole moves (seed 7, components −4 … 4) a walker stepping stone by stone along u then v ends on add(u, v), and along v then u on the same stone; and for 12 scalings k (± 0.5 … 3) the cosine of v with k v is +1 for k > 0 and −1 for k < 0 (36 cases)', () => {
    const mv = ints(7, 48, -4, 4);
    return run([
      ...Array.from({ length: 24 }, (_, i) => { const u = mv[2 * i]; const v = mv[2 * i + 1]; const a = R.walk([u, v]).at(-1); const b = R.walk([v, u]).at(-1); const s = L.add(u, v); return [a[0] === s[0] && a[1] === s[1] && b[0] === s[0] && b[1] === s[1], `u ${u}, v ${v}`]; }),
      ...[0.5, 1, 2, 3, -0.5, -1, -2, -3, 1.5, -1.5, 2.5, -2.5].map((k, i) => { const v = [1 + i, 2 - i * 0.5, 0.3 * i + 1]; return [close(L.cosine(v, L.scale(k, v)), Math.sign(k), 1e-12), `k ${k}`]; }),
    ]);
  }),
  'rf06.chain': P('lengths: on the film\'s 40 sampled pairs (3 components in [−2, 2], seed 2026) the triangle inequality holds for the L1, L2 and maximum lengths (120 cases); the count of non-zero components fails the scaling axiom for 10 vectors scaled by 2, and the p = 0.5 "length" breaks the triangle inequality on (1, 0) and (0, 1)', () => run([
    ...SAMPLE.flatMap(([u, v], i) => [1, 2, Infinity].map((p) => [R.triGap(u, v, p) >= -1e-12, `pair ${i}, p ${p}`])),
    ...Array.from({ length: 10 }, (_, i) => { const v = [i % 3, (i + 1) % 2, i]; const c = R.countNonZero(v); return [c > 0 && R.countNonZero(L.scale(2, v)) !== 2 * c, `count of ${v}`]; }),
    [R.triGap([1, 0], [0, 1], 0.5) < 0, 'p = 0.5 is not a norm'],
  ])),
  'rf06.shadow': P('the dot product is the shadow: for 24 plane pairs (seed 11) u·v equals |u||v| cos θ with θ measured independently from the two arrows\' atan2 angles; Cauchy-Schwarz |u·v| ≤ |u||v| holds on the film\'s 40 sampled pairs, and is an equality for 6 vectors against a multiple of themselves (70 cases)', () => {
    const r = R.rng(11); const pl = Array.from({ length: 24 }, () => [[4 * r() - 2, 4 * r() - 2], [4 * r() - 2, 4 * r() - 2]]);
    return run([
      ...pl.map(([u, v], i) => { const th = Math.atan2(u[1], u[0]) - Math.atan2(v[1], v[0]); return [close(L.dot(u, v), L.norm(u) * L.norm(v) * Math.cos(th), 1e-12), `plane pair ${i}`]; }),
      ...SAMPLE.map(([u, v], i) => [R.csGap(u, v) >= 0, `pair ${i}`]),
      ...[[1, 2, 3], [3, 4], [-1, 0.5, 2], [2, -2, 1, 5], [0.1, 0.2], [7, 0, -3]].map((u, i) => [close(R.csGap(u, L.scale(1.5 + i, u)), 0, 1e-9 * (1 + L.norm(u) ** 2 * (1.5 + i))), `multiple ${i}`]),
    ]);
  }),
  'rf06.tray': P('normalisation keeps the pattern: for 20 positive vectors (seed 13) and a random brightness k in [0.1, 1000], the unit-sum and unit-length forms of k v equal those of v; the shunting equilibrium of k v has the same shares, a total below B, and puts the equation −A xᵢ + (B − xᵢ) Iᵢ − xᵢ Σₖ≠ᵢ Iₖ back to zero (20 cases)', () => {
    const r = R.rng(13);
    return run(Array.from({ length: 20 }, (_, i) => {
      const v = Array.from({ length: 3 + (i % 3) }, () => 0.05 + 3 * r()); const k = 0.1 + 999.9 * r(); const kv = L.scale(k, v); const A = 0.5 + r(); const B = 0.5 + 2 * r();
      const s1 = L.normalize(v, 1); const s2 = L.normalize(kv, 1); const u1 = L.normalize(v, 2); const u2 = L.normalize(kv, 2);
      const e = equilibrium(kv, { A, B }); const I = kv.reduce((a, b) => a + b, 0);
      const resid = e.x.map((x, j) => -A * x + (B - x) * kv[j] - x * (I - kv[j]));
      const shares = e.x.map((x) => x / e.total);
      return [s1.every((x, j) => close(x, s2[j], 1e-12)) && u1.every((x, j) => close(x, u2[j], 1e-12)) && shares.every((x, j) => close(x, s1[j], 1e-12)) && e.total < B && resid.every((x) => Math.abs(x) < 1e-9 * (1 + I)), `vector ${i}, k ${k}`];
    }));
  }),
  'rf06d1.ring': P('projection and the population vector: for 20 pairs (seed 17) the remainder u − p is perpendicular to d, p + r = u and |p| ≤ |u|; for N = 4, 6, 8, 10, 12 evenly spaced cells with rectified cosine tuning and 8 movement directions (every 37°), the population vector points along the movement within 1e-9 degrees with length N/4 (60 cases)', () => {
    const r = R.rng(17); const pr = Array.from({ length: 20 }, () => [[6 * r() - 3, 6 * r() - 3, 6 * r() - 3], [6 * r() - 3, 6 * r() - 3, 6 * r() - 3]]);
    return run([
      ...pr.map(([u, d], i) => { const p = L.project(u, d); const rest = L.add(u, L.scale(-1, p)); return [Math.abs(L.dot(rest, d)) < 1e-9 && L.add(p, rest).every((x, j) => close(x, u[j], 1e-12)) && L.norm(p) <= L.norm(u) + 1e-12, `pair ${i}`]; }),
      ...[4, 6, 8, 10, 12].flatMap((N) => Array.from({ length: 8 }, (_, k) => {
        const mv = 5 + 37 * k; const prefs = Array.from({ length: N }, (_, i) => (360 * i) / N); const pv = populationVector(cosineRates(mv, prefs), prefs);
        const err = Math.abs(((pv.angleDeg - mv + 540) % 360) - 180);
        return [err < 1e-9 && close(pv.length, N / 4, 1e-9), `N ${N}, move ${mv}`];
      })),
    ]);
  }),
  'rf06d1.slit': P('the aperture: for 20 velocities (seed 19) each slit reports only the normal component (its speed equals |v·n|, and sliding v along the edge leaves it unchanged), and two slits with different normals rebuild v exactly by the intersection of constraints (20 cases)', () => {
    const r = R.rng(19);
    return run(Array.from({ length: 20 }, (_, i) => {
      const v = [4 * r() - 2, 4 * r() - 2]; const n1 = 360 * r(); const n2 = n1 + 20 + 140 * r(); const n = [Math.cos((n1 * Math.PI) / 180), Math.sin((n1 * Math.PI) / 180)];
      const slid = L.add(v, L.scale(3 * r() - 1.5, [-n[1], n[0]]));
      const w = R.rebuild(v, n1, n2);
      return [close(normalComponent(v, n1).speed, Math.abs(L.dot(v, n)), 1e-12) && close(normalComponent(slid, n1).speed, normalComponent(v, n1).speed, 1e-9) && close(w[0], v[0], 1e-9) && close(w[1], v[1], 1e-9), `velocity ${i}`];
    }));
  }),
  'rf06d2.stencils': P('the fuzzy AND: for 20 random binary pairs (seed 23) |u ∧ v|₁ equals the count of features both have, counted separately; for 20 graded pairs every component of u ∧ v is the smaller of the two, so |u ∧ v|₁ ≤ |u|₁ and ≤ |v|₁, with u ∧ v = u exactly when u ≤ v (40 cases)', () => {
    const r = R.rng(23); const bin = () => Array.from({ length: 6 }, () => (r() < 0.5 ? 1 : 0)); const gr = () => Array.from({ length: 5 }, () => Math.round(10 * r()) / 10);
    return run([
      ...Array.from({ length: 20 }, (_, i) => { const u = bin(); const v = bin(); let both = 0; for (let j = 0; j < 6; j += 1) if (u[j] === 1 && v[j] === 1) both += 1; return [L.norm(L.fuzzyAnd(u, v), 1) === both, `binary ${i}`]; }),
      ...Array.from({ length: 20 }, (_, i) => { const u = gr(); const v = gr(); const a = L.fuzzyAnd(u, v); const sub = u.every((x, j) => x <= v[j]); return [a.every((x, j) => x === Math.min(u[j], v[j])) && L.norm(a, 1) <= L.norm(u, 1) + 1e-12 && L.norm(a, 1) <= L.norm(v, 1) + 1e-12 && (a.every((x, j) => x === u[j]) === sub), `graded ${i}`]; }),
    ]);
  }),
});
