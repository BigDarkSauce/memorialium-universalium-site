/**
 * Film c19 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each runs the
 * js/core/cmrb functions the film draws with (cogem, dipole, wm, c19-pfc) over twenty or more cases, every one of which could
 * fail (02-POLISH.md): an independent recomputation, a numerical integration set against a closed form, or a claim the film
 * makes checked case by case. The deep dives carry their own proofs (./c19-d1.js to ./c19-d3.js).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { polyvalent, satiation } from '../../../../core/cmrb/cogem.js';
import { steady, noveltyRebound } from '../../../../core/cmrb/dipole.js';
import { maskingInputs } from '../../../../core/cmrb/wm.js';
import { satiationAt, historyNeeded, CHUNKS, fieldWith, reinforcedGain, gatedStore } from '../../../../core/cmrb/c19-pfc.js';

export const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
export const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** RK4 of the transmitter dy/dt = A(B - y) - S y from y = B over time T (an independent integration of the gate). */
export function integrateGate(S, A, B, T, dt = 0.01) {
  const f = (y) => A * (B - y) - S * y; let y = B;
  for (let t = 0; t < T - 1e-12; t += dt) { const k1 = f(y); const k2 = f(y + (dt / 2) * k1); const k3 = f(y + (dt / 2) * k2); const k4 = f(y + dt * k3); y += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
  return y;
}

/** Fixed-step RK4 of a scalar law dv/dt = g(v) from v0 over T in `steps` steps (independent of the core closed forms). */
export function rk4Scalar(g, v0, T, steps = 4000) {
  const dt = T / steps; let v = v0;
  for (let k = 0; k < steps; k += 1) { const k1 = g(v); const k2 = g(v + 0.5 * dt * k1); const k3 = g(v + 0.5 * dt * k2); const k4 = g(v + dt * k3); v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
  return v;
}
/** A shunting cell dx/dt = −A x + (B − x)E − (C + x)J integrated by RK4 from 0 to rest (40 relaxation times). */
export const shuntRest = ({ A = 1, B = 1, C = 1, E, J }) => rk4Scalar((x) => -A * x + (B - x) * E - (C + x) * J, 0, 40 / (A + E + J));
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
export const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
const COLORS = ['red', 'blue', 'ochre'];
/** Twenty-four deterministic streams of 6 to 12 items, with shut gates and resets scattered by index arithmetic. */
export const STREAMS = Array.from({ length: 24 }, (_, s) => Array.from({ length: 6 + (s % 7) }, (_, i) => {
  const r = (s * 7 + i * 13) % 17;
  return r === 0 ? { gate: 'reset' } : r === 5 ? { f: COLORS[(s + i) % 3], gate: 'shut' } : { f: COLORS[(s * 3 + i * 5) % 3] };
}));

export const PROOFS = Object.freeze({
  'c19.lottery-lock': P('Two keys, products not sums: for a rival cue\'s drive D₁ from 0 to 1 against food at R = D = 1, a bisection on the vivid cue\'s reinforcer R₁ (0 to 20) with cogem.js polyvalent choosing finds the least R₁ that wins at the hand-solved edge 1/D₁ under products (none at D₁ = 0) and 2 − D₁ under sums, to 10⁻⁶ (20 cases); so a drive of 0.2 or less vetoes every cue up to R₁ = 3 under products, while sums let R₁ = 3 win at D₁ = 0; and the hold\'s satiation score at full, from c19-pfc.js satiationAt, equals cogem.js satiation() (42.39 points), with an OFC or amygdala lesion leaving 0 in both. Negative control: the same veto check applied to sums at D₁ = 0.2 fails, as it must.',
    () => {
      const edge = (D1, rule) => { // least R1 in [0, 20] whose cue wins, by bisection on polyvalent's choice
        const wins = (R1) => polyvalent({ R: [R1, 1], D: [D1, 1] })[rule === 'product' ? 'winnerProduct' : 'winnerSum'] === 0;
        if (!wins(20)) return Infinity; let lo = 0; let hi = 20;
        for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (wins(m)) hi = m; else lo = m; }
        return hi;
      };
      const vetoes = (D1, rule) => edge(D1, rule) > 3;
      const r = every(grid([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 0.9, 1], ['product', 'sum']), ([D1, rule]) => {
        const want = rule === 'product' ? (D1 === 0 ? Infinity : 1 / D1) : 2 - D1; const got = edge(D1, rule);
        if (!(got === want || Math.abs(got - want) < 1e-6)) return `edge ${got} vs ${want}`;
        if (rule === 'product' && D1 <= 0.2 && !vetoes(D1, rule)) return 'satiety failed to veto';
        return rule === 'sum' && D1 === 0 && vetoes(D1, rule) ? 'sums should let R₁ = 3 win' : true;
      });
      if (!r.ok) return r;
      const s = satiationAt({ fed: 1 }); const lesions = ['ofc', 'amygdala'].every((l) => satiationAt({ fed: 1, lesion: l }).score === 0 && satiation({ lesion: l }).score === 0);
      const sat = near(s.score, satiation().score, 1e-12) && lesions ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `score ${s.score} vs ${satiation().score}` };
      return control(sat, () => !vetoes(0.2, 'sum'), 'sums vetoed a vivid cue');
    }),
  'c19.two-seesaws': P('Leaking pails: for tonic arousal I from 0.25 to 2, phasic input J from 0.5 to 2 and recovery rate A of 0.1 or 0.5 (B = 1, f linear), an RK4 integration of dy/dt = A(B − y) − S·y settles on AB/(A + S); the gated outputs give ON = A²B J/((A+I)(A+I+J)); the offset rebound is f(I)/A times ON; and an arousal step ΔI = 0.5, read off the integrated pails with the signals jumped, equals ABJ(ΔI − A)/((A+I)(A+I+J)), positive exactly when ΔI > A.',
    () => every(grid([0.25, 0.5, 1, 2], [0.5, 1, 2], [0.1, 0.5]), ([I, J, A]) => {
      const B = 1; const d = steady({ I, J, A, B }); const T = 60 / A;
      const y1 = integrateGate(I + J, A, B, T); const y2 = integrateGate(I, A, B, T);
      if (!near(y1, d.y1, 1e-6) || !near(y2, d.y2, 1e-6)) return `pails ${y1}, ${y2}`;
      if (!near((I + J) * y1 - I * y2, d.on, 1e-6) || !near(d.on, (A * A * B * J) / ((A + I) * (A + I + J)), 1e-12)) return `ON ${d.on}`;
      if (!near(d.rebound / d.on, I / A, 1e-9)) return `ratio ${d.rebound / d.on}`;
      const dI = 0.5; const jumped = (I + dI) * y2 - (I + dI + J) * y1; const nr = noveltyRebound({ I, J, dI, A, B });
      if (!near(jumped, nr, 1e-6)) return `rebound ${jumped} vs ${nr}`;
      return (nr > 0) === (dI > A) ? true : 'sign';
    })),
  'c19.bead-strings': P('Combs that fit: in the Masking Field (wm.js) the chunk of exactly the heard list wins for AB, ABC, ABCD and ABCDE; the reward gain found by bisection lets AB beat ABCD and a gain 0.01 smaller does not; and for twenty pairs of reward rates (p 0.5 to 0.9, gaps 0.05 to 0.4, so q ≥ 0.1) the least whole number of samples at which the exact binomial standard error, summed over every outcome, falls to the gap equals ⌈p(1 − p)/(p − q)²⌉. Negative control: the rule p/(p − q)², without the 1 − p, misses that count, which the check catches.',
    () => {
      for (const [h, k] of [['AB', 0], ['ABC', 1], ['ABCD', 2], ['ABCDE', 3]]) {
        const x = fieldWith(Object.values(maskingInputs(h, CHUNKS)), 0, 0);
        if (x.indexOf(Math.max(...x)) !== k) return { ok: false, cases: 1, fault: `heard ${h}: winner ${x.indexOf(Math.max(...x))}` };
      }
      const I = Object.values(maskingInputs('ABCD', CHUNKS)); const g = reinforcedGain(I, 0);
      const won = (gg) => { const x = fieldWith(I, 0, gg); return x.every((v, i) => i === 0 || v < x[0]); };
      if (!won(g) || won(g - 0.01)) return { ok: false, cases: 6, fault: `gain ${g}` };
      const se = (p, n) => { let pm = (1 - p) ** n; let v = 0; for (let k = 0; k <= n; k += 1) { v += (k / n - p) ** 2 * pm; pm *= ((n - k) / (k + 1)) * (p / (1 - p)); } return Math.sqrt(v); };
      const least = (p, gap) => { let n = 1; while (se(p, n) > gap * (1 + 1e-9)) n += 1; return n; };
      const r = every(grid([0.5, 0.6, 0.7, 0.9], [0.05, 0.1, 0.2, 0.3, 0.4]), ([p, gap]) => {
        const n = least(p, gap); const h = historyNeeded(p, p - gap);
        return n === Math.max(1, Math.ceil(h - 1e-9)) ? true : `exact count ${n} vs ${h}`;
      });
      return control({ ...r, cases: r.cases + 6 }, () => grid([0.3, 0.5, 0.7, 0.9], [0.05, 0.1]).some(([p, gap]) => least(p, gap) !== Math.ceil(p / gap ** 2 - 1e-9)), 'p/(p − q)² matched the exact counts');
    }),
  'c19.sluice-sieve': P('A sieve and a sluice: for twenty-four streams of 6 to 12 items with shut gates and resets scattered through them, gatedStore\'s store equals the declarative answer read off the whole stream at once (every red item not arriving at a shut gate and lying after the last reset, in arrival order), its flushed count equals the red items at open gates before the last reset, its sieve passes every red item and no other, and the stored levels fall strictly. Negative control: a store that ignored the sluice (kept red items arriving at a shut gate) differs on a stream with one, which the check catches.',
    () => {
      const declare = (st, keepShut = false) => {
        const last = st.map((it) => it.gate).lastIndexOf('reset');
        const ok = (it) => it.f === 'red' && (keepShut || it.gate !== 'shut');
        return { held: st.map((it, i) => (i > last && ok(it) ? i : -1)).filter((i) => i >= 0), lost: st.filter((it, i) => i < last && ok(it)).length };
      };
      const same = (st, d) => { const r = gatedStore(st, { want: 'red' }); return JSON.stringify(r.stored) === JSON.stringify(d.held) && r.flushed === d.lost; };
      const r = every(STREAMS, (st) => {
        const g = gatedStore(st, { want: 'red' });
        if (!same(st, declare(st))) return `stored ${g.stored} flushed ${g.flushed} vs ${JSON.stringify(declare(st))}`;
        if (JSON.stringify(g.passed) !== JSON.stringify(st.map((it, i) => (it.f === 'red' ? i : -1)).filter((i) => i >= 0))) return 'sieve';
        return g.levels.every((v, k) => k === 0 || v < g.levels[k - 1]) ? true : 'gradient';
      });
      const withShut = STREAMS.find((st) => st.some((it) => it.f === 'red' && it.gate === 'shut' && st.map((x) => x.gate).lastIndexOf('reset') < st.indexOf(it)));
      return control(r, () => withShut !== undefined && !same(withShut, declare(withShut, true)), 'a store blind to the sluice passed');
    }),
});
