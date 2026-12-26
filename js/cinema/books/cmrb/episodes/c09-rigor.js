/**
 * Film c09 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof sets
 * the js/core/cmrb functions the film draws with against an independent computation (an RK4 time course, a replay of the ART 1
 * search, a count made here) over twenty or more cases that could fail, and most end with one negative control: a deliberately
 * wrong model that the same check must reject.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as A from '../../../../core/cmrb/art.js';
import * as L from '../../../../core/cmrb/learn.js';
import * as Sh from '../../../../core/cmrb/shunting.js';
import * as D from '../../../../core/cmrb/dipole.js';
import { LETTERS, ZV, S as S_FILM, instarAt, decayAt, H, Z0, LIT, letter, C_STAR, C_MATCH } from './c09-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const between = (x, a, b, tol = 1e-9) => x >= Math.min(a, b) - tol && x <= Math.max(a, b) + tol;
const count = (v) => v.reduce((s, x) => s + (x ? 1 : 0), 0);
const meet = (a, b) => a.map((x, i) => (x && b[i] ? 1 : 0));
const inside = (a, b) => a.every((x, i) => !x || b[i]);
const ORDERS = [0, 1, 2, 3];
const listOf = (o) => (o === 0 ? LETTERS : o === 1 ? [...LETTERS].reverse() : [...LETTERS.slice(o * 2), ...LETTERS.slice(0, o * 2)]);
const ALPHA = 0.5;

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * One weight integrated by RK4 from z0 over t (an independent route to learn.js's closed forms): the instar law
 * dz/dt = g (h − z) (the gate multiplies the decay too), or with `passive` the passive-decay law dz/dt = −z + g h.
 */
const weightRK4 = (z0, { g, h, passive = false }, t) => (t > 0 ? L.rk4((_, [z]) => [passive ? -z + g * h : g * (h - z)], [z0], 0, t, Math.min(0.01, t / 50))[0] : z0);
/** The feedforward shunting rows dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k, integrated by RK4 from rest to rest. */
const rowsRK4 = (I, { A: a, B }) => {
  const tot = I.reduce((s, v) => s + v, 0); const dt = 0.5 / (a + tot);
  return L.rk4((_, x) => x.map((v, i) => -a * v + (B - v) * I[i] - v * (tot - I[i])), I.map(() => 0), 0, 200 * dt, dt);
};
/**
 * The ART 1 search replayed here from first principles (our own prototypes, choice values, vigilance test and fast learning),
 * to set against art.js's art1 trace: for each step, the categories reset in order, the one chosen and the prototype learned.
 */
function replay(list, rho) {
  const W = []; const out = [];
  for (const { v: I } of list) {
    const nI = count(I);
    const cand = W.map((w, j) => ({ j, T: count(meet(I, w)) / (ALPHA + count(w)) })).concat([{ j: -1, T: nI / (ALPHA + I.length) }]).sort((a, b) => b.T - a.T);
    const resets = [];
    for (const c of cand) {
      if (c.j < 0) { W.push(I.slice()); out.push({ resets, chosen: W.length - 1, w: I.slice() }); break; }
      const m = count(meet(I, W[c.j])) / nI;
      if (m >= rho - 1e-12) { W[c.j] = meet(I, W[c.j]); out.push({ resets, chosen: c.j, w: W[c.j].slice() }); break; }
      resets.push(c.j);
    }
  }
  return out;
}
const sameSearch = (trace, mine) => trace.every((s, k) => s.chosen === mine[k].chosen && s.resets.map((x) => x.j).join() === mine[k].resets.join() && s.w.every((x, i) => x === mine[k].w[i]));
/**
 * A gated dipole run by RK4 (dipole.simulate) from rested gates: phasic J on at t = 0.5, the transmitters left to settle by
 * integration, then tonic arousal stepped from I to I + dI at t = 20. Returns the OFF output just after the step (−net) and
 * the integrated transmitters just before it.
 */
const crierRun = (I, J, dI, Ar) => {
  const dt = 0.01; const t1 = 20; const run = D.simulate({ I: [[0, I], [t1, I + dI]], J: [[0, 0], [0.5, J]] }, { A: Ar, B: 1, dt, T: t1 + 0.1 });
  const k = Math.round(t1 / dt);
  return { off: -run.net[k], y1: run.y1[k - 1], y2: run.y2[k - 1] };
};

/** The helpers above, shared with the dives' proofs (c09-d1 … c09-d5). */
export const RIG = Object.freeze({ grid, near, count, meet, inside, ORDERS, listOf, ALPHA, control, rowsRK4, replay, sameSearch, crierRun });

export const PROOFS = Object.freeze({
  'c09.seals': P('Wax creeps only under a lit candle: for 54 gated weights (z0, h, gate f > 0, time t) the instar closed form learn.gsd agrees with an RK4 time course of dz/dt = f(h − z) and lies between z0 and h; the film\'s three seals, integrated by RK4 through the moment the candle goes out (t = 3), match instarAt at six times and stay put once it is out, and the passive-decay seals match decayAt (dz/dt = −z + f h) and forget once it is out. Negative control: passive decay moves after the candle is out, which the stays-put check rejects.',
    () => {
      const gsdCases = grid([0, 0.2, 0.9], [0, 0.5, 1], [0.5, 1, 2], [0.5, 3]).map((c) => ['gsd', ...c]);
      const film = grid([0, 1, 2], [0.5, 1, 2, 3, 4, 6]).map((c) => ['film', ...c]);
      const instarRK4 = (i, t) => weightRK4(weightRK4(Z0[i], { g: 1, h: H[i] }, Math.min(t, LIT)), { g: 0, h: H[i] }, Math.max(0, t - LIT));
      const decayRK4 = (i, t) => weightRK4(weightRK4(Z0[i], { g: 1, h: H[i], passive: true }, Math.min(t, LIT)), { g: 0, h: H[i], passive: true }, Math.max(0, t - LIT));
      const r = every([...gsdCases, ...film], (c) => {
        if (c[0] === 'gsd') {
          const [, z0, h, f, t] = c; const z = L.gsd(z0, h, 1, f, t); const zr = weightRK4(z0, { g: f, h }, t);
          if (!near(z, zr, 1e-8)) return `closed form ${z} against RK4 ${zr}`;
          return between(zr, z0, h) ? true : 'the wax overshot';
        }
        const [, i, t] = c;
        if (!near(instarAt(t)[i], instarRK4(i, t), 1e-8)) return `instar seal ${i} at ${t}`;
        if (!near(decayAt(t)[i], decayRK4(i, t), 1e-8)) return `decay seal ${i} at ${t}`;
        if (t > LIT && !near(instarRK4(i, t), instarRK4(i, LIT), 1e-12)) return 'the wax moved with the candle out';
        if (t > LIT && Z0[i] + H[i] > 0 && !(decayRK4(i, t) < decayRK4(i, LIT))) return 'passive decay did not forget';
        return true;
      });
      return control(r, () => !near(decayRK4(0, 6), decayRK4(0, LIT), 1e-12), 'passive decay held still with the candle out');
    }),
  'c09.dot-product': P('The vane that faces the wind most squarely catches most: for six winds and two sets of unit vanes (36 cases with three tuning rates), each catch T_j from art.choice equals |S| cos θ_j with θ_j measured independently as atan2(|S × z|, S·z), the winner has the smallest angle, and the tuning run art.tune equals the closed form z_k = S + (1 − r)^k (z_0 − S) with a cosine that rises at every step. Negative control: one vane of length 2 wins without being the most parallel, which the smallest-angle check rejects.',
    () => {
      const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
      const SETS = [ZV.map((z) => [...z]), [unit([1, 1, 0]), unit([0, 1, 1]), unit([1, 0, 1]), unit([1, -1, 1])]];
      const WINDS = [[...S_FILM], [0.6, 0, 0.8], [0, 1, 0], [0.48, 0.6, 0.64], [1, 2, 2], [3, -1, 2]];
      const angle = (S, z) => { const c = [S[1] * z[2] - S[2] * z[1], S[2] * z[0] - S[0] * z[2], S[0] * z[1] - S[1] * z[0]]; return Math.atan2(Math.hypot(...c), S.reduce((s, x, i) => s + x * z[i], 0)); };
      const check = (S, Z) => {
        const { T, winner } = A.choice(S, Z); const th = Z.map((z) => angle(S, z));
        if (T.some((t, j) => !near(t, Math.hypot(...S) * Math.cos(th[j]), 1e-12))) return 'T is not |S| cos θ';
        return th[winner] <= Math.min(...th) + 1e-12 ? true : 'the winner is not the most parallel';
      };
      const r = every(grid(WINDS, [0, 1], [0.25, 0.5, 0.75]), ([S, k, r0]) => {
        const Z = SETS[k]; const c = check(S, Z); if (c !== true) return c;
        const z0 = Z[A.choice(S, Z).winner]; const run = A.tune(S, z0, r0, 4);
        for (let s = 0; s < run.length; s++) {
          const want = S.map((x, i) => x + (1 - r0) ** s * (z0[i] - x));
          if (run[s].z.some((x, i) => !near(x, want[i], 1e-12))) return 'tuning is not z_k = S + (1 − r)^k (z_0 − S)';
          if (s > 0 && !(run[s].cos > run[s - 1].cos) && run[s - 1].cos < 1 - 1e-12) return 'tuning turned the vane away';
        }
        return true;
      });
      return control(r, () => check([...S_FILM], [ZV[0], ZV[1], ZV[2].map((x) => 2 * x)]) !== true, 'a long vane won as the most parallel');
    }),
  'c09.mercury-cups': P('A fixed measure shared among cups: for four input patterns, four scales and two decays (32 cases, the film\'s 1, 2, 3, 4 and its tenfold among them), the feedforward shunting rows integrated by RK4 to rest agree with shunting.equilibrium, keep every ratio I_i/I, total less than B and total more when the input doubles. Negative control: cups without the off-surround (shunting.uncoupled) at a hundredfold input lose the ratios, which the same check rejects.',
    () => {
      const keepsRatios = (x, I) => { const tx = x.reduce((a, b) => a + b, 0); const tI = I.reduce((a, b) => a + b, 0); return x.every((v, i) => near(v / tx, I[i] / tI, 1e-6)); };
      const r = every(grid([[1, 2, 3, 4], [5, 1, 1, 1], [0.1, 0.2, 0.3], [2, 2]], [0.1, 1, 10, 100], [0.5, 1]), ([I0, s, a]) => {
        const I = I0.map((v) => v * s); const x = rowsRK4(I, { A: a, B: 1 }); const e = Sh.equilibrium(I, { A: a, B: 1 });
        if (x.some((v, i) => !near(v, e.x[i], 1e-6))) return 'RK4 rest and equilibrium disagree';
        if (!keepsRatios(x, I)) return 'a ratio changed';
        const tot = x.reduce((p, q) => p + q, 0); if (!(tot < 1)) return 'the total reached B';
        const more = rowsRK4(I.map((v) => 2 * v), { A: a, B: 1 }).reduce((p, q) => p + q, 0);
        return more > tot ? true : 'more input did not raise the total';
      });
      return control(r, () => { const I = [100, 200, 300, 400]; return !keepsRatios(Sh.uncoupled(I, { A: 1, B: 1 }), I); }, 'uncoupled cups kept the ratios');
    }),
  'c09.reseal': P('The ring keeps only what both share: in ART 1 runs of our letters at five vigilances and four orders (20 runs), every learned prototype equals I ∧ w computed here from the previous prototype and never gains a feature, and pressing the same letter again straight away (a second run) resonates with the same category at once, with no search and no change, its prototype wholly inside the letter; C against A ∧ B gives the film\'s X* and match (counted here). Negative control: learning without matching (w ← I) gains features, which the same check rejects.',
    () => {
      const check = (list, rho, rule) => {
        const { trace } = A.art1(list, { rho, rule }); const W = [];
        for (let k = 0; k < trace.length; k++) {
          const s = trace[k]; const I = list[k].v;
          if (s.isNew) { if (s.w.some((x, i) => x !== I[i])) return 'a new ring is not the letter'; W[s.chosen] = s.w.slice(); continue; }
          const prev = W[s.chosen]; const want = meet(I, prev);
          if (!inside(s.w, prev)) return 'a prototype gained a feature';
          if (s.w.some((x, i) => x !== want[i])) return 'the learned prototype is not I ∧ w';
          W[s.chosen] = s.w.slice();
        }
        return true;
      };
      const r = every(grid([0.3, 0.5, 0.65, 0.8, 0.9], ORDERS), ([rho, o]) => {
        const list = listOf(o); const c = check(list, rho); if (c !== true) return c;
        const { trace } = A.art1(list, { rho });
        for (let k = 0; k < list.length; k++) {
          const again = A.art1([...list.slice(0, k + 1), list[k]], { rho }).trace.at(-1);
          if (again.chosen !== trace[k].chosen || again.resets.length || again.changed) return `${list[k].id} pressed again searched or changed`;
          if (!inside(again.w, list[k].v)) return 'the prototype is not inside its letter';
        }
        const cs = meet(letter('C'), meet(letter('A'), letter('B')));
        return cs.every((x, i) => x === C_STAR[i]) && near(C_MATCH, count(cs) / count(letter('C')), 1e-12) ? true : 'the film\'s C ∧ (A ∧ B)';
      });
      return control(r, () => check(LETTERS, 0, 'replace') !== true, 'learning without matching never gained a feature');
    }),
  'c09.cycle': P('Keys are tried in order of choice and refused exactly when they fail vigilance: in 20 ART 1 runs of our letters (five vigilances, four orders), every step of art1\'s trace (which categories were reset, in what order, which one was chosen, what it learned) agrees with a search replayed here from first principles (choice |I ∧ w|/(α + |w|), the uncommitted node at |I|/(α + N), reset below ρ, fast learning). Negative control: art1 without the vigilance test (rule replace) departs from the replayed search, which the check rejects.',
    () => {
      const r = every(grid([0.3, 0.5, 0.65, 0.8, 0.9], ORDERS), ([rho, o]) => {
        const list = listOf(o); const { trace } = A.art1(list, { rho });
        if (trace.length !== list.length) return 'a letter was not presented';
        return sameSearch(trace, replay(list, rho)) ? true : 'art1 and the replayed search disagree';
      });
      return control(r, () => !sameSearch(A.art1(LETTERS, { rho: 0.8, rule: 'replace' }).trace, replay(LETTERS, 0.8)), 'a search without vigilance passed as the replayed one');
    }),
  'c09.crier': P('The bell reaches every office alike, yet only the busy ones answer: for 36 dipoles (tonic I, phasic J, step ΔI, A = B = 1) run by RK4 from rested gates (dipole.simulate), the OFF output just after the arousal step agrees with dipole.arousalStep and with ABJ(ΔI − A)/((A + I)(A + I + J)); it is 0 at an idle dipole (J = 0) and positive at an active one once ΔI > A; the integrated transmitters show why: the busier channel holds less, y = AB/(A + I + J) against AB/(A + I). Negative control: an ungated dipole (transmitters fixed at B) gives OFF = −J, no rebound, which the check rejects.',
    () => {
      const rebounds = (off, J, dI, Ar) => (J === 0 ? Math.abs(off) <= 1e-9 : dI > Ar ? off > 0 : off <= 1e-9);
      const r = every(grid([0.5, 1, 2], [0, 0.5, 1, 2], [0.5, 2, 3]), ([I, J, dI]) => {
        const Ar = 1; const run = crierRun(I, J, dI, Ar);
        const formula = (Ar * J * (dI - Ar)) / ((Ar + I) * (Ar + I + J));
        if (!near(run.off, D.arousalStep({ I, J, dI, A: Ar, B: 1 }), 1e-6) || !near(run.off, formula, 1e-6)) return `OFF ${run.off} against ${formula}`;
        if (!rebounds(run.off, J, dI, Ar)) return 'rebound not selective';
        if (!near(run.y1, Ar / (Ar + I + J), 1e-6) || !near(run.y2, Ar / (Ar + I), 1e-6)) return 'transmitters not at AB/(A + S)';
        return J === 0 || run.y1 < run.y2 ? true : 'the busier gate is not more habituated';
      });
      return control(r, () => { const I = 1; const J = 1; const dI = 2; const off = -((I + dI + J) - (I + dI)); return !rebounds(off, J, dI, 1); }, 'an ungated dipole rebounded');
    }),
  'c09.vigilance': P('The balance tips toward search exactly when ρ exceeds the match ratio: for every ordered pair of our letters whose prototype is tried first (counted here: its choice beats the uncommitted node), ART 1 presenting the second letter after the first resets the first category at ρ = |X*|/|I| + 0.01 and accepts it at the ratio itself (the boundary is resonance) and at the ratio − 0.01, with |X*|/|I| counted here; and a letter pressed on its own prototype never alarms, even at ρ = 1. Negative control: a balance that divides by the prototype\'s size |w| instead of |I| disagrees with ART 1 on some pair, which the check rejects.',
    () => {
      const pairs = grid(LETTERS, LETTERS).filter(([a, b]) => a !== b && count(meet(a.v, b.v)) / (ALPHA + count(a.v)) > count(b.v) / (ALPHA + b.v.length));
      const joins = (a, b, rho) => { const s = A.art1([a, b], { rho }).trace[1]; return s.chosen === 0 && !s.resets.length; };
      const agrees = (a, b, ratio) => [ratio - 0.01, ratio, ratio + 0.01].filter((rho) => rho >= 0 && rho <= 1).every((rho) => joins(a, b, rho) === (rho <= ratio + 1e-12));
      const cases = [...pairs.map((p) => ['pair', ...p]), ...LETTERS.map((a) => ['self', a])];
      const r = every(cases, ([kind, a, b]) => {
        if (kind === 'self') return joins(a, a, 1) ? true : `${a.id} alarmed on its own prototype`;
        return agrees(a, b, count(meet(a.v, b.v)) / count(b.v)) ? true : `${a.id} then ${b.id}: the tip is not at |X*|/|I|`;
      });
      return control(r, () => pairs.some(([a, b]) => !agrees(a, b, count(meet(a.v, b.v)) / count(a.v))), 'dividing by |w| agreed with ART 1 everywhere');
    }),
});
