/**
 * Station c14 (book cmrb): the proofs of its casts, for the film and its two dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with (laminar, boundary, shunting, learn,
 * c14-laminar) over twenty or more cases that could fail, set against a second computation written here: every closed-form
 * resting value is the rest of a shunting law dx/dt = −A x + (B − x)E − (C + x)J integrated by RK4 from a starting level
 * (independent of shunting.js), every pool the rest of its own interneuron, every learned weight its law integrated in time.
 * Where a property could hold trivially, a negative control (a deliberately wrong answer the same check must refuse) is
 * counted as one more case.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { onCenter, attend, attentionCrossover, gainToy, groupingRace, groupingRaceIntegrated, balance, primeChain, maskProtection, orientationContrast } from '../../../../core/cmrb/laminar.js';
import { bipole, ccLoop, analogLevel, flanker, flankerCrossover } from '../../../../core/cmrb/boundary.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { reach, gapNet, selfPriming, rimLearning, PRIME, RIM } from '../../../../core/cmrb/c14-laminar.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const U = { A: 1, B: 1, C: 1 };
const EBS = [0, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2];

/** Classical RK4 of dy/dt = f(y) from y0 over time T in steps of dt (vector state). */
function rk4(f, y0, T, dt) {
  let y = y0.slice(); const n = Math.round(T / dt); const h = T / n;
  const add = (a, b, s) => a.map((v, i) => v + s * b[i]);
  for (let k = 0; k < n; k += 1) {
    const k1 = f(y); const k2 = f(add(y, k1, h / 2)); const k3 = f(add(y, k2, h / 2)); const k4 = f(add(y, k3, h));
    y = y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return y;
}
/** The rest of one shunting cell dx/dt = −A x + (B − x)E − (C + x)J, integrated by RK4 from x0 for thirty time constants. */
const cellRest = ({ A = 1, B = 1, C = 1, E = 0, J = 0 }, x0 = 0) => {
  const r = A + E + J; return rk4(([x]) => [-A * x + (B - x) * E - (C + x) * J], [x0], 30 / r, 0.05 / r)[0];
};
/** The bipole's shared pool as its own interneuron dp/dt = −a p + (v − p) S, at rest (RK4): independent of boundary.js. */
const poolRest = (S, { v = 1, a }) => (S > 0 ? rk4(([p]) => [-a * p + (v - p) * S], [0], 30 / (a + S), 0.05 / (a + S))[0] : 0);
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};

// The loom's grid and its firing check, shared by the proof and its control (a wrong onset must fail it somewhere).
const LOOM_GRID = grid([0.5, 1, 1.5, 2], [0, 0.1, 0.2], EBS);
const loomFault = ([Et, d, Eb], onsetOf) => {
  const Jt = Et * (1 - d); const th = 0.1;
  const alone = cellRest({ E: Et, J: Jt }); if (!(alone < th)) return `the fold alone rests at ${alone} at E_t ${Et}, δ ${d}`;
  const x = cellRest({ E: Eb + Et, J: Jt }); if (!near(x, onCenter({ ...U, Eb, Et, Jt }), 1e-9)) return `RK4 ${x} vs onCenter`;
  const onset = onsetOf(Et, Jt, th); if (Math.abs(Eb - onset) < 1e-9) return true;
  return (x > th) === (Eb > onset) ? true : `E_b ${Eb}: x ${x}, onset ${onset}`;
};
const ONSET = (Et, Jt, th) => (th * (1 + Et + Jt) - Et + Jt) / (1 - th);
// Attention's breath: twenty direct inputs and the enhance/suppress verdict of RK4 rests against a crossover.
const BREATH = Array.from({ length: 20 }, (_, i) => 0.01 + (i * (4 - 0.01)) / 19);
const breathFault = (Eb, cross) => {
  const at = { ...U, Et: 1, Jt: 0.8 }; const x0 = cellRest({ E: Eb }); const x1 = cellRest({ E: Eb + 1, J: 0.8 }); const r = attend({ ...at, Eb });
  if (!near(r.x0, x0, 1e-9) || !near(r.x1, x1, 1e-9)) return `attend ${r.x0}, ${r.x1} vs RK4 ${x0}, ${x1}`;
  if (near(Eb, cross, 1e-6)) return true;
  return (x1 > x0) === (Eb < cross) && (r.effect === 'enhanced') === (Eb < cross) ? true : `breath at ${Eb}: ${r.effect}`;
};
// The stepping stones: one line of n stones with or without a lantern, every stone rebuilt here.
const stoneFault = (n, p, { mortarSpan = 1 } = {}) => {
  const base = selfPriming({ n }); const r = p >= 0 ? selfPriming({ n, lantern: p }) : base; const Q = PRIME;
  const empty = cellRest({ A: Q.A, B: Q.B, C: Q.C, E: Q.Et, J: Q.Jt });
  for (const s of r.stones) {
    const end = s.i === 0 || s.i === n - 1; const S = end ? 1 : 2;
    const b = end ? cellRest({ A: Q.A, B: Q.B, C: Q.C, E: Q.inducer }) : 0;
    const u0 = b + Q.w * S - poolRest(S, { v: Q.v, a: Q.a });
    if ((u0 > Q.theta) !== s.grouped || !s.matched) return `stone ${s.i}: net ${u0}, grouped ${s.grouped}`;
    if (!end && !(near(s.layer4, empty, 1e-9) && s.layer4 < Q.theta4)) return `empty stone ${s.i} at ${s.layer4} vs RK4 ${empty}`;
    const u = u0 + (p >= 0 ? Q.bias * Q.spread ** Math.abs(s.i - p) : 0); if (!near(s.u, u, 1e-9)) return `stone ${s.i}: u ${s.u} vs ${u}`;
    const y = u / (1 + u); const z = rk4(([q]) => [Q.eps * y * (1 - q)], [0], mortarSpan * s.setTime, s.setTime / 400)[0];
    if (!near(z, Q.set, 1e-6)) return `stone ${s.i}: mortar ${z} at the closed-form set time ${s.setTime}`;
  }
  const sx = cellRest({ A: Q.A, B: Q.B, C: Q.C, E: 0.3, J: Q.surround });
  if (!(sx < 0) || r.stray.grouped || Number.isFinite(r.stray.setTime) || !near(r.stray.x, sx, 1e-9)) return `the stray rests at ${sx} and sets`;
  if (p < 0) return true;
  if (!r.stones.every((s, i) => s.setTime < base.stones[i].setTime)) return 'the lantern does not speed every stone';
  for (let i = 1; i < n - 1; i += 1) { const j = i < p ? i + 1 : i > p ? i - 1 : i; if (i !== p && j >= 1 && j <= n - 2 && !(r.stones[i].setTime > r.stones[j].setTime)) return `stone ${i} not slower than ${j}`; }
  return true;
};
const STONES = []; for (let n = 4; n <= 9; n += 1) for (let p = -1; p < n; p += 1) STONES.push([n, p]);
// The feedforward rows dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k, by RK4 from rest (off = false drops the off-surround).
const rowsRK4 = (I, { A = 1, B = 1, off = true } = {}) => {
  const tot = I.reduce((a, b) => a + b, 0); const r = A + tot;
  return rk4((x) => x.map((v, i) => -A * v + (B - v) * I[i] - (off ? v * (tot - I[i]) : 0)), I.map(() => 0), 30 / r, 0.05 / r);
};
const PATS = [[1, 2, 1], [1, 1, 1, 1], [3, 1], [1, 4, 2, 1], [0.5, 1, 2], [2, 2, 1, 1, 1]];
const ratioFault = (pat, x) => { const m = Math.max(...pat); const im = pat.indexOf(m); return pat.every((v, i) => near(x[i] / x[im], v / m, 1e-9)) ? true : `ratios ${x.map((v) => v / x[im])}`; };
// The rim: a resonance y = rest of dy/dt = −y + (1 − y)E − (1 + y)J, rectified; weight dz/dt = ε y (1 − z) over n nights.
const rimRK4 = (coherence, nights, surround = 0) => {
  const y = Math.max(0, cellRest({ E: coherence * RIM.K, J: surround }));
  return { y, z: nights > 0 ? rk4(([z]) => [RIM.eps * y * (1 - z)], [0], nights, nights / 400)[0] : 0 };
};

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c14 -------------------------------------------------
  'c14.loom': P('One frame for every cloth: for twelve near-balanced 6-to-4 on-centres (E_t 0.5 to 2, J_t = E_t(1 − δ), δ 0, 0.1, 0.2) and eight direct inputs (96 cases), layer 4 integrated by RK4 from rest agrees with laminar.js onCenter, the fold alone rests under 0.1, and layer 4 passes 0.1 exactly when the direct input passes the onset solved by hand, E_b* = (θ(A + E_t + J_t) − B·E_t + C·J_t)/(B − θ). Negative control: the onset with the fold\'s signs swapped, (θ(A + E_t + J_t) + B·E_t − C·J_t)/(B − θ), is refused.',
    () => control(every(LOOM_GRID, (c) => loomFault(c, ONSET)),
      () => !LOOM_GRID.every((c) => loomFault(c, (Et, Jt, th) => (th * (1 + Et + Jt) + Et - Jt) / (1 - th)) === true),
      'an onset with the signs swapped matched every cell')),
  'c14.frost-breath': P('Frost needs two seeds, breath only warms: with no bottom-up input the bipole (w = v = 1, a = 0.1) fires, by its net input rebuilt from the shared pool\'s own interneuron, for both flanks and for neither single flank nor none, as boundary.js says; attention (E_t = 1, J_t = 0.8) alone rests under 0.1 (RK4); and at twenty inputs from 0.01 to 4 the RK4 rests with and without attention, which match laminar.js attend, show enhancement exactly below the crossover E_b = 0.125 of attentionCrossover and suppression above. Negative control: a crossover twice as far out is refused.',
    () => {
      const p = { w: 1, v: 1, a: 0.1, theta: 0.3 }; const cross = attentionCrossover({ ...U, Et: 1, Jt: 0.8 }).Eb;
      const seeds = grid([0, 1], [0, 1]).map(([L, R]) => () => {
        const S = L + R; const u = p.w * S - poolRest(S, p); const both = L === 1 && R === 1;
        return ((u > p.theta) === both && bipole(L, R, p).fires === both && near(bipole(L, R, p).u, u, 1e-9)) || `seeds ${L}${R}: net ${u}`;
      });
      const r = every([...seeds, () => cellRest({ E: 1, J: 0.8 }) < 0.1 || 'attention alone fires', ...BREATH.map((Eb) => () => breathFault(Eb, cross))], (f) => f());
      return control(r, () => !BREATH.every((Eb) => breathFault(Eb, 2 * cross) === true), 'a doubled crossover matched every input');
    }),
  'c14.two-banks': P('The bridge holds only from both banks: for excitation w 0.95 to 1.05, pool constant a 0.05 to 0.15, bottom-up b 0 or 0.5 and every pair of flanks (72 cases), boundary.js\'s net input equals b + w·S minus the rest of the shared pool\'s interneuron dp/dt = −a p + (1 − p)S integrated by RK4, and the cell fires iff b = 0.5 or both flanks pull; with w ≤ 1, two flanks each with its own pool (two interneurons) stay under 0.3. Negative control: with unshared pools, "fires iff both flanks pull" is refused.',
    () => {
      const check = ([w, a, b, [L, R]], shared = true) => {
        const p = { w, v: 1, a, theta: 0.3, b, shared }; const r = bipole(L, R, p); const S = L + R;
        const inh = shared ? poolRest(S, p) : poolRest(L, p) + poolRest(R, p); const u = b + w * S - inh;
        if (!near(r.u, u, 1e-9)) return `u ${r.u} vs RK4 ${u}`;
        if ((u > 0.3) !== r.fires) return 'the verdict disagrees with the rebuilt net';
        if (r.fires !== (b === 0.5 || (L === 1 && R === 1))) return `fires ${r.fires} at w ${w}, a ${a}, b ${b}, ${L}${R}`;
        if (shared && w <= 1) { const two = 2 * w - 2 * poolRest(1, p); if (two > 0.3 || bipole(1, 1, { ...p, b: 0, shared: false }).fires) return `unshared pools group at w ${w}, a ${a}`; }
        return true;
      };
      return control(every(grid([0.95, 1, 1.05], [0.05, 0.1, 0.15], [0, 0.5], [[0, 0], [1, 0], [0, 1], [1, 1]]), (c) => check(c)),
        () => check([1, 0.1, 0, [1, 1]], false) !== true, 'unshared pools grouped from both banks');
    }),
  'c14.pedestals': P('Folded feedback picks the strongest and keeps it analog: for twenty-four starting triples, each of four square-law cycles of boundary.js ccLoop equals the closed form s_i^(2^k)/Σ s_j^(2^k) computed straight from the start, raises the strongest share and lowers the weakest; and the winner\'s sustained level, the rest of dx/dt = −x + (1 − x)E integrated by RK4 for evidence E = 4·s, equals analogLevel E/(1 + E), rises with E and stays below 1. Negative control: a loop with a linear signal (no squaring) leaves the strongest share where it was and is refused.',
    () => {
      const rises = (cycles) => cycles.slice(1).every((c, k) => c[0] > cycles[k][0] && c[2] < cycles[k][2]);
      const r = every(grid([0.36, 0.4, 0.45, 0.5], [0.3, 0.32, 0.34], [0.2, 0.25]), ([s0, s1, s2]) => {
        const { cycles } = ccLoop([s0, s1, s2], 4); const s = [s0, s1, s2];
        for (let k = 0; k <= 4; k += 1) {
          const pw = s.map((v) => v ** (2 ** k)); const tot = pw.reduce((a, b) => a + b, 0);
          if (!cycles[k].every((v, i) => near(v, pw[i] / tot, 1e-12))) return `cycle ${k}: ${cycles[k]} vs closed form`;
        }
        if (!rises(cycles)) return 'the strongest did not rise or the weakest did not fall';
        const E = 4 * s0; const x = cellRest({ E, C: 0 }); const x2 = cellRest({ E: E + 0.5, C: 0 });
        if (!near(x, analogLevel(E), 1e-9) || !near(x2, analogLevel(E + 0.5), 1e-9)) return `RK4 ${x} vs E/(1 + E)`;
        return x < x2 && x2 < 1 ? true : 'analog level';
      });
      return control(r, () => {
        const lin = [[0.4, 0.35, 0.25]]; for (let k = 0; k < 4; k += 1) { const c = lin[k]; const t = c.reduce((a, b) => a + b, 0); lin.push(c.map((v) => v / t)); }
        return !rises(lin);
      }, 'a linear loop raised the strongest');
    }),
  'c14.aqueduct': P('Primes cascade without firing: for chains of 2 to 6 areas and the river under any one of them or none (25 cases), every level of laminar.js primeChain equals its layer 4 integrated by RK4 from rest; every layer 4 without the river rests at the printed 0.1/2.9 = (B·E − C·J)/(A + E + J), under 0.1; and only the area with the river fires. Negative control: an unbalanced prime (J_t = 0.5) fires a level with no river, which the check refuses.',
    () => {
      const cases = []; for (let L = 2; L <= 6; L += 1) for (let at = -1; at < L; at += 1) cases.push([L, at]);
      const check = ([L, at], Jt = 0.9) => {
        const r = primeChain({ levels: L, Et: 1, Jt, theta: 0.1, ...(at >= 0 ? { input: { level: at, Eb: 0.5 } } : {}) });
        for (const lv of r.levels) {
          const x = cellRest({ E: (lv.level === at ? 0.5 : 0) + 1, J: Jt });
          if (!near(lv.layer4, x, 1e-9)) return `level ${lv.level}: ${lv.layer4} vs RK4 ${x}`;
          if (lv.level === at) { if (!(x > 0.1) || !lv.fires) return `the river level ${at} does not fire`; continue; }
          if (!near(x, 0.1 / 2.9, 1e-9) || x >= 0.1 || lv.fires) return `level ${lv.level} at ${x}`;
        }
        return true;
      };
      return control(every(cases, (c) => check(c)), () => check([3, -1], 0.5) !== true, 'an unbalanced prime fired nothing');
    }, { cases: 26, domain: 'chains of 2 to 6 areas, river under each area or none (25), plus one negative control' }),
  'c14.race': P('Certainty costs time: for 1 to 8 equal groupings and spouts G 0.1, 0.15, 0.2, the closed-form time −ln(1 − G/x*)/(A + S) agrees with an RK4 integration of the printed network to 2·10⁻³, a channel spills exactly when B/(A + n) > G, and the time grows with n.',
    () => every(grid([0.1, 0.15, 0.2], [1, 2, 3, 4, 5, 6, 7, 8]), ([G, n]) => {
      const c = groupingRace(n, { A: 1, B: 1, G }); const r = groupingRaceIntegrated(n, { A: 1, B: 1, G, dt: 0.002, T: 3 });
      if (c.fires !== (1 / (1 + n) > G)) return `fires ${c.fires} at n ${n}, G ${G}`;
      if (c.fires ? !near(c.time, r.time, 2e-3) : Number.isFinite(r.time)) return `closed ${c.time} vs RK4 ${r.time}`;
      if (n > 1 && c.fires && !(c.time > groupingRace(n - 1, { A: 1, B: 1, G }).time)) return 'not slower with more';
      return true;
    })),
  'c14.stepping-stones': P('A grouping primes itself: for lines of 4 to 9 stones and a lantern at no stone or any one (45 cases), every stone\'s grouping agrees with its net input rebuilt here (layer 4 and the shared pool integrated by RK4), each empty stone\'s layer 4 equals the RK4 rest of the on-centre, under 0.1, every stone\'s mortar dz/dt = ε y (1 − z) integrated by RK4 reaches 0.5 exactly at the set time c14-laminar.js prints, the stray rests below zero under the off-surround and never sets; with a lantern every stone sets sooner, and along the empty middle of the line the hardening is fastest nearest the lantern and slower step by step away from it. Negative control: mortar integrated for only half the printed time is refused.',
    () => control(every(STONES, ([n, p]) => stoneFault(n, p)), () => stoneFault(7, 3, { mortarSpan: 0.5 }) !== true, 'half-set mortar was accepted'),
    { cases: 46, domain: 'lines of 4 to 9 stones, lantern at none or each stone (45), plus one negative control' }),
  // ------------------------------------------------------------- dive c14d1 -----------------------------------------------
  'c14d1.universal-developmental': P('One law builds and tunes: the balance law dz/dt = L(w − z) that grows the infant counterweight is the gated steepest descent of learn.js, and its closed form w(1 − e^(−Lt)) agrees with an RK4 integration at thirty-six settings (w 0.5 to 2, gate L 0.5 to 2, t 0.5 to 3), while the single-flank net w − z falls with t at each.',
    () => every(grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2, 3]), ([w, L, t]) => {
      const r = balance(t, { w, L });
      if (!near(r.z, w * (1 - Math.exp(-L * t)), 1e-12)) return 'closed form';
      if (!near(r.z, r.zIntegrated, 1e-6)) return `RK4 ${r.zIntegrated} vs ${r.z}`;
      return balance(t + 0.5, { w, L }).net < r.net ? true : 'net does not fall';
    })),
  'c14d1.bottom-paths-1': P('Feedforward normalization keeps ratios and bounds the total: for six input patterns at five intensities (30 cases), the feedforward shunting rows dx_i/dt = −A x_i + (B − x_i)I_i − x_i Σ_{k≠i} I_k integrated by RK4 from rest settle on shunting.js equilibrium B·I_i/(A + I), keep each ratio to the largest input, keep the total below B, and the total rises with intensity. Negative control: the same rows without the off-surround lose the ratio of 1:2:1 at intensity 10, which the check refuses.',
    () => control(every(grid(PATS, [0.1, 1, 3, 10, 100]), ([pat, k]) => {
      const I = pat.map((v) => v * k); const e = equilibrium(I, { A: 1, B: 1 }); const x = rowsRK4(I);
      if (!x.every((v, i) => near(v, e.x[i], 1e-9))) return `RK4 ${x} vs equilibrium ${e.x}`;
      const rf = ratioFault(pat, x); if (rf !== true) return rf;
      const tot = x.reduce((a, b) => a + b, 0); if (!(tot < 1)) return 'total reaches B';
      return rowsRK4(I.map((v) => 2 * v)).reduce((a, b) => a + b, 0) > tot ? true : 'total does not rise';
    }), () => ratioFault([1, 2, 1], rowsRK4([10, 20, 10], { off: false })) !== true, 'rows without the off-surround kept the ratio')),
  'c14d1.bottom-paths-2': P('The dimmer needs the switch: for four balanced on-centres (B·E_t = C·J_t, E_t 0.25 to 2) and six direct inputs (24 cases), layer 4 integrated by RK4 from a leftover 0.4 equals laminar.js onCenter and B·E_b/(A + E_b + E_t + J_t); the on-centre alone decays to 0, and with the switch on the cell never exceeds the switch alone (its own RK4 rest). Negative control: an unbalanced pair (J_t = E_t/2) lights the cell with no switch, which the check refuses.',
    () => {
      const check = ([Et, Eb], Jt = Et) => {
        const x = cellRest({ E: Eb + Et, J: Jt }, 0.4);
        if (!near(x, onCenter({ ...U, Eb, Et, Jt }), 1e-9)) return `RK4 ${x} vs onCenter`;
        if (Eb === 0) return Math.abs(x) < 1e-9 ? true : `the dimmer alone rests at ${x}`;
        if (!near(x, Eb / (1 + Eb + 2 * Et), 1e-9)) return `x ${x}`;
        return x <= cellRest({ E: Eb }) ? true : 'the balanced pair adds drive';
      };
      return control(every(grid([0.25, 0.5, 1, 2], [0, 0.1, 0.25, 0.5, 1, 4]), (c) => check(c)), () => check([1, 0], 0.5) !== true, 'an unbalanced dimmer stayed dark');
    }),
  'c14d1.bottom-paths-3': P('A slight bias helps the weak and spares or dims the strong: for four biased on-centres (E_t = 1, J_t 0.7 to 0.95) and eight inputs (32 cases), the attended and unattended RK4 rests match laminar.js attend, and attention raises the cell exactly when e > x0·(E_t + J_t), e = B·E_t − C·J_t, the derivation\'s condition evaluated on the RK4 x0; and at gains 0.5, 1, 2 the gain simplification\'s RK4 rest matches gainToy, lifts 0 to 0 and helps a weaker input by a larger fraction along six inputs 0.1 to 4. Negative control: the condition with e replaced by the whole E_t is refused.',
    () => {
      const RUNS = grid([0.7, 0.8, 0.9, 0.95], [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 4]);
      const check = ([Jt, Eb], eOf) => {
        const r = attend({ ...U, Et: 1, Jt, Eb }); const x0 = cellRest({ E: Eb }); const x1 = cellRest({ E: Eb + 1, J: Jt });
        if (!near(r.x0, x0, 1e-9) || !near(r.x1, x1, 1e-9)) return `attend vs RK4 at J_t ${Jt}, E_b ${Eb}`;
        const e = eOf(Jt); if (near(e, x0 * (1 + Jt), 1e-9)) return true;
        return (x1 > x0) === (e > x0 * (1 + Jt)) || `J_t ${Jt}, E_b ${Eb}`;
      };
      const a = RUNS.map((c) => () => check(c, (Jt) => 1 - Jt));
      const g = [0.5, 1, 2].map((gT) => () => {
        const Es = [0.1, 0.25, 0.5, 1, 2, 4]; const ch = [];
        for (const E of Es) { const t = gainToy(E, { A: 1, B: 1, gT }); const x = cellRest({ E: E * (1 + gT), C: 0 }); if (!near(t.after, x, 1e-9)) return `gain ${gT}: RK4 ${x} vs ${t.after}`; ch.push(x / cellRest({ E, C: 0 }) - 1); }
        if (!(Math.abs(cellRest({ E: 0, C: 0 })) < 1e-12 && gainToy(0, { A: 1, B: 1, gT }).after === 0)) return 'gain lifts 0';
        return ch.every((c, i) => i === 0 || c < ch[i - 1]) || `gain ${gT}: changes ${ch}`;
      });
      return control(every([...a, ...g], (f) => f()), () => !RUNS.every((c) => check(c, () => 1) === true), 'the whole E_t as the bias matched every cell');
    }),
  // ------------------------------------------------------------- dive c14d2 -----------------------------------------------
  'c14d2.self-similar': P('A wider reach bridges a wider gap: for reaches λ = 1, 2, 3 and ten half-gaps from 0.2 to 2, two decaying flanks fire the bipole exactly when the half-gap is under −λ·ln s_c (s_c solved from the quadratic), and at that half-gap the net input equals the threshold 0.3.',
    () => every(grid([1, 2, 3], [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2]), ([lambda, d]) => {
      const r = reach({ lambda });
      if (!near(gapNet(r.d, { lambda }).u, 0.3, 1e-9)) return 'net at the reach is not θ';
      return gapNet(d, { lambda }).fires === (d < r.d) ? true : `λ ${lambda}, d ${d}`;
    })),
  'c14d2.model-many': P('Flankers help a faint target and hurt a strong one: for excitation e 0.1 to 0.5, inhibition k 0.3 to 0.9 and five target contrasts (45 cases), the lone and flanked cells integrated by RK4 (dx/dt = −x + (1 − x)b and −x + (1 − x)(b + e) − k·x) match boundary.js flanker, the flanked rest beats the lone one exactly when b < e/k (flankerCrossover), and at b = e/k the two RK4 rests are equal. Negative control: the inverted crossover k/e is refused.',
    () => {
      const G3 = grid([0.1, 0.3, 0.5], [0.3, 0.6, 0.9], [0.05, 0.2, 0.7, 1.5, 4]);
      const check = ([e, k, b], cross) => {
        const alone = cellRest({ E: b, C: 0 }); const fl = cellRest({ E: b + e, J: k, C: 0 }); const f = flanker(b, { e, k });
        if (!near(alone, f.alone, 1e-9) || !near(fl, f.flanked, 1e-9)) return `RK4 ${alone}, ${fl} vs flanker`;
        const cb = cross(e, k); if (near(b, cb, 1e-9)) return true;
        return (fl > alone) === (b < cb) && f.facilitated === (b < cb) ? true : `e ${e}, k ${k}, b ${b}`;
      };
      const atCross = grid([0.1, 0.3, 0.5], [0.3, 0.6, 0.9]).map(([e, k]) => () => { const c = flankerCrossover({ e, k }).b; return near(cellRest({ E: c, C: 0 }), cellRest({ E: c + e, J: k, C: 0 }), 1e-9) || `not equal at the crossover e ${e}, k ${k}`; });
      const r = every([...G3.map((c) => () => check(c, (e, k) => flankerCrossover({ e, k }).b)), ...atCross], (f) => f());
      return control(r, () => !G3.every((c) => check(c, (e, k) => k / e) === true), 'the inverted crossover matched every target');
    }),
  'c14d2.many-data': P('One circuit, two more data sets: at twenty settings of attention\'s bias (0.05 to 0.2) and surround (1 to 3) the mask and target cells integrated together by RK4 (dm/dt = −m + (1 − m) − s·m, dx/dt = −x + (1 − x)(1 + b) − 2m·x) match laminar.js maskProtection, the masked target rests below the lone one, and attention restores part of it, more with the bias than without; at eight neighbour counts the RK4 rest of dx/dt = −x + (1 − x) − k·n·x matches orientationContrast, parallel neighbours (k = 0.5) suppressing more than perpendicular ones (k = 0.1). Negative control: a mask with no inhibitory weight (c = 0) leaves the target unmasked, which the check refuses.',
    () => {
      const pair = (b, s, c) => rk4(([m, x]) => [-m + (1 - m) - s * m, -x + (1 - x) * (1 + b) - c * m * x], [0, 0], 60, 0.01);
      const lone = cellRest({ E: 1, C: 0 });
      const maskFault = (bias, surround, c = 2) => {
        const r = maskProtection({ bias, surround, c }); const masked = pair(0, 0, c)[1]; const noBias = pair(0, surround, c)[1]; const att = pair(bias, surround, c)[1];
        if (!near(r.masked, masked, 1e-9) || !near(r.attendedNoBias, noBias, 1e-9) || !near(r.attended, att, 1e-9) || !near(r.alone, lone, 1e-9)) return `RK4 vs maskProtection at ${bias}, ${surround}`;
        return (masked < noBias && noBias < att && masked < lone) || `mask ${bias}, ${surround}`;
      };
      const m = grid([0.05, 0.1, 0.15, 0.2], [1, 1.5, 2, 2.5, 3]).map(([bias, surround]) => () => maskFault(bias, surround));
      const o = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => () => {
        const r = orientationContrast({ n }); const par = cellRest({ E: 1, J: 0.5 * n, C: 0 }); const per = cellRest({ E: 1, J: 0.1 * n, C: 0 });
        if (!near(r.parallel, par, 1e-9) || !near(r.perpendicular, per, 1e-9) || !near(r.alone, lone, 1e-9)) return `RK4 vs orientationContrast at n ${n}`;
        return (par < per && per < lone) || `n ${n}`;
      });
      return control(every([...m, ...o], (f) => f()), () => maskFault(0.1, 2, 0) !== true, 'a mask without weight still masked');
    }),
  'c14d2.learning-attention': P('Slow learning without attention: for coherence 1 to 10 percent and five lengths of exposure (25 cases), the coherent direction\'s resonance (the rest of dy/dt = −y + (1 − y)E − (1 + y)J by RK4, rectified, E = 20·coherence) and its weight (dz/dt = 0.05·y(1 − z) integrated by RK4 over the nights) match c14-laminar.js rimLearning, the weight grows with every night, random directions (E = 0) stay at 0, a motion inside the task\'s off-surround (J = 2E) rests below zero and learns nothing, and zero coherence learns nothing. Negative control: an off-surround half the evidence lets the motion learn, which the check refuses.',
    () => {
      const inside = (c, n, J) => { const q = rimRK4(c, n, J); return (cellRest({ E: c * RIM.K, J }) < 0 && q.z === 0 && rimLearning({ coherence: c, nights: n, surround: J }).z === 0) || 'learns inside the surround'; };
      return control(every(grid([0.01, 0.025, 0.05, 0.075, 0.1], [1, 5, 10, 20, 40]), ([c, n]) => {
        const r = rimLearning({ coherence: c, nights: n }); const q = rimRK4(c, n); const later = rimRK4(c, n + 1);
        if (!near(r.y, q.y, 1e-9) || !near(r.z, q.z, 1e-9)) return `rim ${r.y}, ${r.z} vs RK4 ${q.y}, ${q.z}`;
        if (!(later.z > q.z && q.z > 0)) return 'no growth';
        if (r.zRandom !== 0 || rimRK4(0, n).z !== 0) return 'random learns';
        const ins = inside(c, n, c * RIM.K * 2); if (ins !== true) return ins;
        return rimLearning({ coherence: 0, nights: n }).z === 0 ? true : 'zero coherence learns';
      }), () => inside(0.05, 20, 0.05 * RIM.K / 2) !== true, 'a weak off-surround stopped learning');
    }),
});
