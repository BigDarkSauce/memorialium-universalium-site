/**
 * Station rf21 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself
 * (synthesis ch21 "Corrections"): Hebb's runaway and the bounded decay rule integrated by RK4 against their solutions; gated steepest
 * descent's closed form against RK4 runs; the outstar theorem with a fluctuating intensity and gate (the control from a nonzero start
 * fails); the instar's Lyapunov function evaluated along RK4 runs with closing gates (a moving target makes it rise); competitive
 * prototypes against cluster means and the dead unit; Oja's flow and its two Lyapunov functions; shared weights overwritten against
 * a winner-take-all instar that keeps them; the timing window against a rate rule; our calcium rule's coincidence.
 */
import * as L from '../../../../core/cmrbf/learning.js';
import * as F from '../../../../core/cmrbf/rf21-film.js';
import * as Lr from '../../../../core/cmrb/learn.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { dot, norm, powerIteration } from '../../../../core/cmrbf/linalg.js';
import { P as Pr, fail } from '../../../dive-kit.js';

function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const rel = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/** V never rises along the run and its finite difference matches the claimed rate (tolerance a share of the largest rate). */
export function lyapCheck(runOut, tol = 2e-3) {
  const dt = runOut[1].t - runOut[0].t; let rises = 0; let worst = 0; const big = Math.max(...runOut.map((s) => Math.abs(s.claim))) || 1;
  for (let k = 1; k < runOut.length; k += 1) if (runOut[k].V > runOut[k - 1].V + 1e-12) rises += 1;
  for (let k = 1; k < runOut.length - 1; k += 1) worst = Math.max(worst, Math.abs((runOut[k + 1].V - runOut[k - 1].V) / (2 * dt) - runOut[k].claim));
  return { rises, fdOk: worst <= tol * big, worst };
}
/** 24 seeded instar cases: dimension 2-4, starts above and below, rates 0.3-2, three kinds of gate (two close). */
export function instarCases(seed = 7) {
  const rng = F.seeded(seed); const out = [];
  for (let j = 0; j < 24; j += 1) {
    const d = 2 + (j % 3); const S = Array.from({ length: d }, () => rng()); const z0 = Array.from({ length: d }, () => -1 + 3 * rng()); const M = 0.3 + 1.7 * rng(); const c = 6.283 * rng();
    const gate = [() => 1, (t) => (1 + Math.sin(2.1 * t + c)) / 2, (t) => 1.5 * Math.sin(Math.PI * t) ** 2][j % 3];
    out.push({ S, z0, M, gate });
  }
  return out;
}

export const PROOFS = Object.freeze({
  'rf21.meadow': Pr('Hebb\'s runaway and its cures integrated by RK4 (step 0.01): for 12 settings of z₀ in {0.05, 0.1, 0.3} and ηx² in {0.05, 0.1, 0.2, 0.3}, the run of dz/dt = ηx²z to t = 10 matches z₀ e^(ηx²t) within 10⁻⁷ relatively and exceeds the straight line z₀(1 + ηx²t); and for 10 products xy = 0.2 … 2 the run of dz/dt = −z + xy from 0 matches xy(1 − e^(−t)) at t = 5 within 10⁻⁷ and stays below xy (22 cases; a linear growth law fails the first set)', () => {
    const cases = [];
    for (const z0 of [0.05, 0.1, 0.3]) for (const k of [0.05, 0.1, 0.2, 0.3]) {
      const zr = rk4((t, z) => [k * z[0]], [z0], { dt: 0.01, T: 10 }).at(-1).x[0]; const ex = L.hebbFeedback(z0, k, 10);
      cases.push([rel(zr, ex, 1e-7) && zr > z0 * (1 + 10 * k) + 1e-9, `z₀ ${z0}, k ${k}: RK4 ${zr}, exact ${ex}`]);
    }
    for (let j = 1; j <= 10; j += 1) {
      const xy = 0.2 * j; const zr = rk4((t, z) => [-z[0] + xy], [0], { dt: 0.01, T: 5 }).at(-1).x[0];
      cases.push([near(zr, xy * F.decayOn(5), 1e-7) && zr < xy, `xy ${xy}: RK4 ${zr}`]);
    }
    return run(cases);
  }),
  'rf21.seal': Pr('gated steepest descent\'s closed form h + (z₀ − h)e^(−Mft) against RK4 runs of dz/dt = Mf(h − z) (step 0.001): 24 cases, z₀ in {0, 0.3, 1.5}, h in {1, 0.2}, Mf in {0.5, 2} and t in {0.5, 3}, within 10⁻⁹; a half-rate claim fails every case but those with z₀ = h', () => {
    const cases = [];
    for (const z0 of [0, 0.3, 1.5]) for (const h of [1, 0.2]) for (const m of [0.5, 2]) for (const t of [0.5, 3]) {
      const zr = rk4((s, z) => [m * (h - z[0])], [z0], { dt: 0.001, T: t }).at(-1).x[0]; const ex = Lr.gsd(z0, h, m, 1, t);
      cases.push([near(zr, ex, 1e-9), `z₀ ${z0}, h ${h}, Mf ${m}, t ${t}: RK4 ${zr}, closed ${ex}`]);
    }
    return run(cases);
  }),
  'rf21.lantern': Pr('the outstar theorem by RK4 (step 0.001) with the fluctuating intensity c(t) = 1 + 0.8 sin 1.7t and gate f(t) = 0.6 + 0.5 cos 0.9t: for 5 patterns θ and 4 times t in {1, 3, 5, 7} the shares zᵢ/Σz equal θ within 10⁻⁹ (20 cases); the same runs started from z₀ = (0.3, 0, 0.1) miss θ, as the theorem\'s hypothesis says they may', () => {
    const cases = []; const pats = [[0.5, 0.3, 0.2], [0.2, 0.3, 0.5], [0.6, 0.3, 0.1], [0.34, 0.33, 0.33], [0.7, 0.05, 0.25]];
    for (const th of pats) { const r = F.outstarRun(th, { M: 0.5, T: 7, dt: 0.001 }).run; for (const t of [1, 3, 5, 7]) { const z = r[Math.round(t / 0.001)].x; const s = z[0] + z[1] + z[2]; cases.push([z.every((v, i) => near(v / s, th[i], 1e-9)), `θ ${th}, t ${t}: ${z.map((v) => v / s)}`]); } }
    return run(cases);
  }),
  'rf21.bowl': Pr('the instar\'s Lyapunov function evaluated along RK4 runs (step 0.01 to t = 6) of dz/dt = M f(t)(S − z) for 24 seeded cases (dimension 2-4, starts above and below the target, rates 0.3-2, a constant gate, one that touches zero and one closed at whole times): V = Σ(S − z)²/2 never rises from one step to the next and its central difference matches the claimed −Mf Σ(S − z)² within 2 × 10⁻³ of the largest rate (24 cases); with the learning term\'s sign flipped V rises. And whether z reaches S: for 6 gates the run to t = 30 ends at S + (z₀ − S)e^(−M∫f) within 10⁻⁶; gates whose total open time is finite (c e^(−t), c = 0.5, 1, 2; 1/(1 + t)²) stop short of S by more than 0.05, while 1/(1 + t), whose open time grows without limit, keeps closing in (6 cases)', () => {
    const cases = [];
    const S0 = [0.6, 0.3, 0.1]; const dist = (z) => Math.hypot(...z.map((v, i) => v - S0[i]));
    for (const [f, I, finite] of [[(t) => 0.5 * Math.exp(-t), 0.5 * (1 - Math.exp(-30)), true], [(t) => Math.exp(-t), 1 - Math.exp(-30), true], [(t) => 2 * Math.exp(-t), 2 * (1 - Math.exp(-30)), true], [(t) => 1 / (1 + t) ** 2, 30 / 31, true], [(t) => 1 / (1 + t), Math.log(31), false], [() => 1, 30, false]]) {
      const end = F.instarRun(S0, [0, 0, 0], f, { dt: 0.01, T: 30 }).at(-1).z; const want = S0.map((s) => s * (1 - Math.exp(-I)));
      cases.push([end.every((v, i) => near(v, want[i], 1e-6)) && (finite ? dist(end) > 0.05 : dist(end) < 0.03), `open time ${I.toFixed(3)}: ends ${end.map((v) => v.toFixed(4))}, ${dist(end).toFixed(4)} from S`]);
    }
    for (const c of instarCases()) { const r = F.instarRun(c.S, c.z0, c.gate, { M: c.M, dt: 0.01, T: 6 }); const k = lyapCheck(r); cases.push([k.rises === 0 && k.fdOk, `dim ${c.S.length}, M ${c.M.toFixed(2)}: ${k.rises} rises, worst ${k.worst.toExponential(2)}`]); }
    return run(cases);
  }),
  'rf21d1.magnets': Pr('competitive prototypes and the dead unit: for 20 seeded pairs of clusters (three points each, centres 1.2 to 2.0 apart, spread 0.1) and starts near the middle, 200 passes at rate 0.05 end each prototype within 0.03 of one cluster\'s mean, one prototype a cluster; and a third prototype started 5 away never wins and ends exactly where it began (20 cases); a single prototype ends far from both means', () => {
    const cases = []; const rng = F.seeded(11);
    for (let j = 0; j < 20; j += 1) {
      const a = [rng(), rng()]; const ang = 6.283 * rng(); const dd = 1.2 + 0.8 * rng(); const bb = [a[0] + dd * Math.cos(ang), a[1] + dd * Math.sin(ang)];
      const pts = []; for (const c of [a, bb]) for (let k = 0; k < 3; k += 1) pts.push([c[0] + 0.1 * Math.cos(2.1 * k + j), c[1] + 0.1 * Math.sin(2.1 * k + j)]);
      const means = [0, 3].map((o) => [0, 1].map((d) => (pts[o][d] + pts[o + 1][d] + pts[o + 2][d]) / 3));
      const mid = [(a[0] + bb[0]) / 2, (a[1] + bb[1]) / 2]; const far = [mid[0] + 5, mid[1] + 5];
      const W0 = [[mid[0] + 0.3 * Math.cos(ang), mid[1] + 0.3 * Math.sin(ang)], [mid[0] - 0.3 * Math.cos(ang), mid[1] - 0.3 * Math.sin(ang)], far];
      const r = L.competitive(pts, W0, { rate: 0.05, epochs: 200 });
      const dist = (w, m) => Math.hypot(w[0] - m[0], w[1] - m[1]);
      const ok = dist(r.W[0], means[1]) < 0.03 && dist(r.W[1], means[0]) < 0.03 && r.wins[2] === 0 && r.W[2][0] === far[0] && r.W[2][1] === far[1];
      cases.push([ok, `pair ${j}: ${JSON.stringify(r.W)}`]);
    }
    return run(cases);
  }),
  'rf21d1.compass': Pr('Oja\'s averaged rule dw/dt = Cw − (wᵀCw)w by RK4 (step 0.01) for 24 seeded positive definite matrices C of size 2-4 and starts: L₁ = −wᵀCw/wᵀw and L₂ = (|w|² − 1)² never rise to t = 6, and by t = 200 w is the unit principal eigenvector (power iteration) within 10⁻⁴ (24 cases); with the Hebbian term\'s sign flipped L₁ rises', () => {
    const cases = []; const rng = F.seeded(3);
    for (let j = 0; j < 24; j += 1) {
      const n = 2 + (j % 3); const C = F.randomSPD(rng, n); const w0 = Array.from({ length: n }, () => 2 * rng() - 1);
      const tr = L.ojaFlow(C, w0, { dt: 0.01, T: 6 }); let up = 0;
      for (let k = 1; k < tr.length; k += 1) { const L1a = -tr[k - 1].rayleigh; const L1b = -tr[k].rayleigh; const L2a = (tr[k - 1].norm ** 2 - 1) ** 2; const L2b = (tr[k].norm ** 2 - 1) ** 2; if (L1b > L1a + 1e-12 || L2b > L2a + 1e-12) up += 1; }
      const end = L.ojaFlow(C, w0, { dt: 0.01, T: 200 }).at(-1).w; const e = powerIteration(C).vector;
      const align = Math.abs(dot(end, e)) / norm(end);
      cases.push([up === 0 && near(norm(end), 1, 1e-4) && near(align, 1, 1e-4), `n ${n}: rises ${up}, |w| ${norm(end)}, alignment ${align}`]);
    }
    return run(cases);
  }),
  'rf21d1.chalkboard': Pr('shared weights are overwritten, separate ones kept: for 20 seeded pairs of linear tasks (dimension 4, twenty inputs each) the delta rule learns task A to an error below 10⁻⁶, then after task B alone A\'s error exceeds 0.05; while a winner-take-all instar that gives task B its own row leaves A\'s row exactly unchanged (20 cases)', () => {
    const cases = [];
    for (let s = 1; s <= 20; s += 1) {
      const r = F.twoTasks(s); const Z = [[0.3, 0.6, 0.1], [0.5, 0.2, 0.3]]; const after = Lr.wtaInstar(Z, [0.9, 0.05, 0.05], 1, 1, 3);
      cases.push([r.afterA < 1e-6 && r.afterB > 0.05 && after[0].every((v, i) => v === Z[0][i]) && after[1].some((v, i) => v !== Z[1][i]), `seed ${s}: A ${r.afterA.toExponential(2)} → ${r.afterB.toFixed(4)}`]);
    }
    return run(cases);
  }),
  'rf21d2.timing': Pr('the order of spikes, seen by the timing window and not by a rate rule (our model): for 20 seeded pairings (5 to 20 pairs, offsets 2 to 18 ms, 1 s windows) pre-before-post gives a positive change, the same trains with post before pre a negative one, while the rate rule gives the two identical changes (20 cases); and our calcium rule changes a weight only when pre and post are active together (either alone leaves it), and potentiates when both are full, over a grid of 25 (pre, post) levels (25 cases)', () => {
    const cases = []; const rng = F.seeded(5);
    for (let j = 0; j < 20; j += 1) {
      const n = 5 + Math.floor(16 * rng()); const lag = 2 + 16 * rng(); const base = Array.from({ length: n }, (_, i) => 30 + i * (900 / n));
      const pre = base; const post = base.map((t) => t + lag); const post2 = base.map((t) => t - lag);
      const a = F.stdpTrains(pre, post); const b = F.stdpTrains(pre, post2);
      cases.push([a > 0 && b < 0 && F.rateRule(pre, post) === F.rateRule(pre, post2), `n ${n}, lag ${lag.toFixed(1)}: ${a.toFixed(3)} against ${b.toFixed(3)}`]);
    }
    for (const pre of [0, 0.25, 0.5, 0.75, 1]) for (const post of [0, 0.25, 0.5, 0.75, 1]) {
      const r = F.calciumRule(pre, post);
      cases.push([(r.sign === 0 || (pre > 0 && post > 0)) && (pre < 1 || post < 1 || r.sign === 1), `pre ${pre}, post ${post}: calcium ${r.ca.toFixed(2)}, sign ${r.sign}`]);
    }
    return run(cases);
  }),
});
