/**
 * Station c14 (book cmrb): the proofs of its casts, for the film and its two dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with (laminar, boundary, shunting, learn,
 * c14-laminar) over twenty or more cases that could fail: two independent computations that must agree (a closed form against
 * a threshold solved by hand, or against RK4), or a direction the film shows, checked at every setting of a stated grid.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { onCenter, attend, attentionCrossover, gainToy, groupingRace, groupingRaceIntegrated, balance, primeChain, maskProtection, orientationContrast } from '../../../../core/cmrb/laminar.js';
import { bipole, ccLoop, analogLevel, flanker, flankerCrossover } from '../../../../core/cmrb/boundary.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { reach, gapNet, selfPriming, rimLearning, PRIME } from '../../../../core/cmrb/c14-laminar.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const U = { A: 1, B: 1, C: 1 };
const EBS = [0, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2];

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c14 -------------------------------------------------
  'c14.loom': P('One frame for every cloth: for twelve near-balanced 6-to-4 on-centres (E_t 0.5 to 2, J_t = E_t(1 − δ), δ 0, 0.1, 0.2) and eight direct inputs, the fold alone never lifts layer 4 to 0.1, and layer 4 fires exactly when the direct input passes the onset solved by hand, E_b* = (θ(A + E_t + J_t) − B·E_t + C·J_t)/(B − θ).',
    () => every(grid([0.5, 1, 1.5, 2], [0, 0.1, 0.2], EBS), ([Et, d, Eb]) => {
      const Jt = Et * (1 - d); const th = 0.1;
      if (!(onCenter({ ...U, Eb: 0, Et, Jt }) < th)) return `the fold alone fires at E_t ${Et}, δ ${d}`;
      const onset = (th * (1 + Et + Jt) - Et + Jt) / (1 - th);
      const x = onCenter({ ...U, Eb, Et, Jt });
      if (Math.abs(Eb - onset) < 1e-9) return true;
      return (x > th) === (Eb > onset) ? true : `E_b ${Eb}: x ${x}, onset ${onset}`;
    })),
  'c14.frost-breath': P('Frost needs two seeds, breath only warms: with no bottom-up input the bipole (w = v = 1, a = 0.1) fires for both flanks and for neither single flank nor none; attention (E_t = 1, J_t = 0.8) alone stays under 0.1, and at twenty inputs from 0.01 to 4 it enhances exactly the inputs below its crossover e/(E_t + J_t) and suppresses the rest.',
    () => {
      const p = { w: 1, v: 1, a: 0.1, theta: 0.3 }; const at = { ...U, Et: 1, Jt: 0.8 }; const cross = attentionCrossover(at);
      const seeds = grid([0, 1], [0, 1]).map(([L, R]) => () => bipole(L, R, p).fires === (L === 1 && R === 1) || `seeds ${L}${R}`);
      const breath = Array.from({ length: 20 }, (_, i) => 0.01 + (i * (4 - 0.01)) / 19).map((Eb) => () => {
        const r = attend({ ...at, Eb }); if (near(Eb, cross.Eb, 1e-6)) return true;
        return (r.effect === 'enhanced') === (Eb < cross.Eb) && (r.x1 > r.x0) === (Eb < cross.Eb) ? true : `breath at ${Eb}: ${r.effect}`;
      });
      return every([...seeds, () => onCenter({ ...at, Eb: 0 }) < 0.1 || 'attention alone fires', ...breath], (f) => f());
    }),
  'c14.two-banks': P('The bridge holds only from both banks: for excitation w 0.95 to 1.05, pool constant a 0.05 to 0.15, bottom-up b 0 or 0.5 and every pair of flanks, the net input equals b + w·S − v·S/(a + S) computed apart, and the cell fires iff b = 0.5 or both flanks pull; with w ≤ 1, two unshared pools never reach 0.3.',
    () => every(grid([0.95, 1, 1.05], [0.05, 0.1, 0.15], [0, 0.5], [[0, 0], [1, 0], [0, 1], [1, 1]]), ([w, a, b, [L, R]]) => {
      const p = { w, v: 1, a, theta: 0.3, b }; const r = bipole(L, R, p); const S = L + R;
      const u = b + w * S - (S > 0 ? S / (a + S) : 0);
      if (!near(r.u, u, 1e-12)) return `u ${r.u} vs ${u}`;
      if (r.fires !== (b === 0.5 || (L === 1 && R === 1))) return `fires ${r.fires} at w ${w}, a ${a}, b ${b}, ${L}${R}`;
      if (w <= 1 && bipole(1, 1, { ...p, b: 0, shared: false }).fires) return `unshared pools group at w ${w}, a ${a}`;
      return true;
    })),
  'c14.pedestals': P('Folded feedback picks the strongest and keeps it analog: for twenty-four starting triples, each square-law cycle keeps the shares summing to 1, squares the ratio of any two contenders exactly, raises the strongest share and lowers the weakest; and the winner\'s sustained level E/(1 + E) rises with its evidence and stays below 1.',
    () => every(grid([0.36, 0.4, 0.45, 0.5], [0.3, 0.32, 0.34], [0.2, 0.25]), ([s0, s1, s2]) => {
      const { cycles } = ccLoop([s0, s1, s2], 4);
      for (let k = 1; k < cycles.length; k += 1) {
        const c = cycles[k]; const q = cycles[k - 1];
        if (!near(c.reduce((x, y) => x + y, 0), 1, 1e-12)) return 'shares do not sum to 1';
        if (!near(c[0] / c[1], (q[0] / q[1]) ** 2, 1e-9 * (q[0] / q[1]) ** 2)) return 'ratio not squared';
        if (!(c[0] > q[0]) || !(c[2] < q[2])) return 'the strongest did not rise';
      }
      const E = s0 * 4; return analogLevel(E) < analogLevel(E + 0.5) && analogLevel(E + 0.5) < 1 ? true : 'analog level';
    })),
  'c14.aqueduct': P('Primes cascade without firing: for chains of 2 to 6 areas and the river under any one of them or none (25 cases), every layer 4 without the river sits exactly at (B·E − C·J)/(A + E + J) = 0.1/2.9, under 0.1, and only the area with the river fires.',
    () => {
      const cases = []; for (let L = 2; L <= 6; L += 1) for (let at = -1; at < L; at += 1) cases.push([L, at]);
      return every(cases, ([L, at]) => {
        const r = primeChain({ levels: L, Et: 1, Jt: 0.9, theta: 0.1, ...(at >= 0 ? { input: { level: at, Eb: 0.5 } } : {}) });
        for (const lv of r.levels) {
          if (lv.level === at) { if (!lv.fires) return `the river level ${at} does not fire`; continue; }
          if (!near(lv.layer4, 0.1 / 2.9, 1e-12) || lv.fires) return `level ${lv.level} at ${lv.layer4}`;
        }
        return true;
      });
    }, { cases: 25, domain: 'chains of 2 to 6 areas, river under each area or none' }),
  'c14.race': P('Certainty costs time: for 1 to 8 equal groupings and spouts G 0.1, 0.15, 0.2, the closed-form time −ln(1 − G/x*)/(A + S) agrees with an RK4 integration of the printed network to 2·10⁻³, a channel spills exactly when B/(A + n) > G, and the time grows with n.',
    () => every(grid([0.1, 0.15, 0.2], [1, 2, 3, 4, 5, 6, 7, 8]), ([G, n]) => {
      const c = groupingRace(n, { A: 1, B: 1, G }); const r = groupingRaceIntegrated(n, { A: 1, B: 1, G, dt: 0.002, T: 3 });
      if (c.fires !== (1 / (1 + n) > G)) return `fires ${c.fires} at n ${n}, G ${G}`;
      if (c.fires ? !near(c.time, r.time, 2e-3) : Number.isFinite(r.time)) return `closed ${c.time} vs RK4 ${r.time}`;
      if (n > 1 && c.fires && !(c.time > groupingRace(n - 1, { A: 1, B: 1, G }).time)) return 'not slower with more';
      return true;
    })),
  'c14.stepping-stones': P('A grouping primes itself: for lines of 4 to 9 stones and a lantern at no stone or any one (45 cases), every stone is grouped and matched, each empty stone\'s layer 4 sits at the on-centre value under 0.1, the stray never sets its mortar, and with a lantern every stone sets sooner, and along the empty middle of the line the hardening is fastest nearest the lantern and slower step by step away from it.',
    () => {
      const cases = []; for (let n = 4; n <= 9; n += 1) for (let p = -1; p < n; p += 1) cases.push([n, p]);
      return every(cases, ([n, p]) => {
        const base = selfPriming({ n }); const r = p >= 0 ? selfPriming({ n, lantern: p }) : base;
        if (!r.stones.every((s) => s.grouped && s.matched)) return 'a stone is not grouped';
        const empty = onCenter({ A: PRIME.A, B: PRIME.B, C: PRIME.C, Eb: 0, Et: PRIME.Et, Jt: PRIME.Jt });
        if (!r.stones.slice(1, -1).every((s) => near(s.layer4, empty, 1e-12) && s.layer4 < PRIME.theta4)) return 'an empty stone fires';
        if (Number.isFinite(r.stray.setTime)) return 'the stray sets';
        if (p < 0) return true;
        if (!r.stones.every((s, i) => s.setTime < base.stones[i].setTime)) return 'the lantern does not speed every stone';
        for (let i = 1; i < n - 1; i += 1) { const j = i < p ? i + 1 : i > p ? i - 1 : i; if (i !== p && j >= 1 && j <= n - 2 && !(r.stones[i].setTime > r.stones[j].setTime)) return `stone ${i} not slower than ${j}`; }
        return true;
      });
    }, { cases: 45, domain: 'lines of 4 to 9 stones, lantern at none or each stone' }),
  // ------------------------------------------------------------- dive c14d1 -----------------------------------------------
  'c14d1.universal-developmental': P('One law builds and tunes: the balance law dz/dt = L(w − z) that grows the infant counterweight is the gated steepest descent of learn.js, and its closed form w(1 − e^(−Lt)) agrees with an RK4 integration at thirty-six settings (w 0.5 to 2, gate L 0.5 to 2, t 0.5 to 3), while the single-flank net w − z falls with t at each.',
    () => every(grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2, 3]), ([w, L, t]) => {
      const r = balance(t, { w, L });
      if (!near(r.z, w * (1 - Math.exp(-L * t)), 1e-12)) return 'closed form';
      if (!near(r.z, r.zIntegrated, 1e-6)) return `RK4 ${r.zIntegrated} vs ${r.z}`;
      return balance(t + 0.5, { w, L }).net < r.net ? true : 'net does not fall';
    })),
  'c14d1.bottom-paths-1': P('Feedforward normalization keeps ratios and bounds the total: for six input patterns at five intensities, the equilibrium B·I_i/(A + I) keeps each ratio to the largest input exactly, the total stays below B and rises with intensity.',
    () => every(grid([[1, 2, 1], [1, 1, 1, 1], [3, 1], [1, 4, 2, 1], [0.5, 1, 2], [2, 2, 1, 1, 1]], [0.1, 1, 3, 10, 100]), ([pat, k]) => {
      const I = pat.map((v) => v * k); const e = equilibrium(I, { A: 1, B: 1 }); const m = Math.max(...pat); const im = pat.indexOf(m);
      if (!pat.every((v, i) => near(e.x[i] / e.x[im], v / m, 1e-12))) return 'ratio lost';
      if (!(e.total < 1)) return 'total reaches B';
      return equilibrium(pat.map((v) => v * k * 2), { A: 1, B: 1 }).total > e.total ? true : 'total does not rise';
    })),
  'c14d1.bottom-paths-2': P('The dimmer needs the switch: for four balanced on-centres (B·E_t = C·J_t, E_t 0.25 to 2) and six direct inputs, the on-centre alone gives exactly 0, and with the switch on it gives B·E_b/(A + E_b + E_t + J_t), computed apart, which never exceeds the switch alone.',
    () => every(grid([0.25, 0.5, 1, 2], [0, 0.1, 0.25, 0.5, 1, 4]), ([Et, Eb]) => {
      const x = onCenter({ ...U, Eb, Et, Jt: Et });
      if (!near(x, Eb / (1 + Eb + 2 * Et), 1e-12)) return `x ${x}`;
      if (Eb === 0) return x === 0 ? true : 'the dimmer alone lights';
      return x <= Eb / (1 + Eb) ? true : 'the balanced pair adds drive';
    })),
  'c14d1.bottom-paths-3': P('A slight bias helps the weak and spares or dims the strong: for four biased on-centres (E_t = 1, J_t 0.7 to 0.95) and eight inputs, attention enhances exactly when e > x0·(E_t + J_t), the derivation\'s condition; and the gain simplification lifts 0 to 0 and helps a weaker input by a larger fraction at gains 0.5, 1, 2.',
    () => {
      const a = grid([0.7, 0.8, 0.9, 0.95], [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 4]).map(([Jt, Eb]) => () => {
        const r = attend({ ...U, Et: 1, Jt, Eb }); const e = 1 - Jt;
        if (near(e, r.x0 * (1 + Jt), 1e-9)) return true;
        return (r.x1 > r.x0) === (e > r.x0 * (1 + Jt)) || `J_t ${Jt}, E_b ${Eb}`;
      });
      const g = [0.5, 1, 2].map((gT) => () => gainToy(0, { A: 1, B: 1, gT }).after === 0 && gainToy(0.25, { A: 1, B: 1, gT }).change > gainToy(4, { A: 1, B: 1, gT }).change || `gain ${gT}`);
      return every([...a, ...g], (f) => f());
    }),
  // ------------------------------------------------------------- dive c14d2 -----------------------------------------------
  'c14d2.self-similar': P('A wider reach bridges a wider gap: for reaches λ = 1, 2, 3 and ten half-gaps from 0.2 to 2, two decaying flanks fire the bipole exactly when the half-gap is under −λ·ln s_c (s_c solved from the quadratic), and at that half-gap the net input equals the threshold 0.3.',
    () => every(grid([1, 2, 3], [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2]), ([lambda, d]) => {
      const r = reach({ lambda });
      if (!near(gapNet(r.d, { lambda }).u, 0.3, 1e-9)) return 'net at the reach is not θ';
      return gapNet(d, { lambda }).fires === (d < r.d) ? true : `λ ${lambda}, d ${d}`;
    })),
  'c14d2.model-many': P('Flankers help a faint target and hurt a strong one: for excitation e 0.1 to 0.5, inhibition k 0.3 to 0.9 and five target contrasts, the flanked response beats the lone one exactly when b < e/k, and at b = e/k the two are equal, as the cancelled algebra says.',
    () => every(grid([0.1, 0.3, 0.5], [0.3, 0.6, 0.9], [0.05, 0.2, 0.7, 1.5, 4]), ([e, k, b]) => {
      const c = flankerCrossover({ e, k }); const at = flanker(c.b, { e, k });
      if (!near(at.alone, at.flanked, 1e-12)) return 'not equal at the crossover';
      if (near(b, c.b, 1e-9)) return true;
      return flanker(b, { e, k }).facilitated === (b < c.b) ? true : `e ${e}, k ${k}, b ${b}`;
    })),
  'c14d2.many-data': P('One circuit, two more data sets: at twenty settings of attention\'s bias (0.05 to 0.2) and surround (1 to 3) the masked target is below the lone one and attention restores part of it, more with the bias than without; at eight neighbour counts parallel neighbours suppress more than perpendicular ones.',
    () => {
      const m = grid([0.05, 0.1, 0.15, 0.2], [1, 1.5, 2, 2.5, 3]).map(([bias, surround]) => () => { const r = maskProtection({ bias, surround }); return (r.masked < r.attendedNoBias && r.attendedNoBias < r.attended && r.masked < r.alone) || `mask ${bias}, ${surround}`; });
      const o = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => () => { const r = orientationContrast({ n }); return (r.parallel < r.perpendicular && r.perpendicular < r.alone) || `n ${n}`; });
      return every([...m, ...o], (f) => f());
    }),
  'c14d2.learning-attention': P('Slow learning without attention: for coherence 1 to 10 percent and five lengths of exposure, the coherent direction\'s weight grows with every night while random directions stay at 0, a motion inside the task\'s off-surround (J ≥ E) learns nothing, and zero coherence learns nothing.',
    () => every(grid([0.01, 0.025, 0.05, 0.075, 0.1], [1, 5, 10, 20, 40]), ([c, n]) => {
      const r = rimLearning({ coherence: c, nights: n }); const later = rimLearning({ coherence: c, nights: n + 1 });
      if (!(later.z > r.z && r.z > 0)) return 'no growth';
      if (r.zRandom !== 0) return 'random learns';
      if (rimLearning({ coherence: c, nights: n, surround: c * 20 }).z !== 0) return 'learns inside the surround';
      return rimLearning({ coherence: 0, nights: n }).z === 0 ? true : 'zero coherence learns';
    })),
});
