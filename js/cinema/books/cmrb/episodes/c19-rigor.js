/**
 * Film c19 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each runs the
 * js/core/cmrb functions the film draws with (cogem, dipole, wm, c19-pfc) over twenty or more cases, every one of which could
 * fail (02-POLISH.md): an independent recomputation, a numerical integration set against a closed form, or a claim the film
 * makes checked case by case. The deep dives carry their own proofs (./c19-d1.js to ./c19-d3.js).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { polyvalent } from '../../../../core/cmrb/cogem.js';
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

/** An independent reading of the sieve-and-sluice rule, item by item. */
function storeByHand(stream, want) {
  let held = []; let lost = 0;
  for (let i = 0; i < stream.length; i += 1) {
    const it = stream[i];
    if (it.gate === 'reset') { lost += held.length; held = []; continue; }
    if (it.f === want && it.gate !== 'shut') held = [...held, i];
  }
  return { held, lost };
}
const COLORS = ['red', 'blue', 'ochre'];
/** Twenty-four deterministic streams of 6 to 12 items, with shut gates and resets scattered by index arithmetic. */
export const STREAMS = Array.from({ length: 24 }, (_, s) => Array.from({ length: 6 + (s % 7) }, (_, i) => {
  const r = (s * 7 + i * 13) % 17;
  return r === 0 ? { gate: 'reset' } : r === 5 ? { f: COLORS[(s + i) % 3], gate: 'shut' } : { f: COLORS[(s * 3 + i * 5) % 3] };
}));

export const PROOFS = Object.freeze({
  'c19.lottery-lock': P('Two keys, products not sums: for reinforcers R₁ from 0.5 to 3 and drives D₁ from 0 to 1 against food 2 at R = D = 1, polyvalent() equals R × D and R + D recomputed, picks the larger product; a drive of 0.2 or less vetoes every cue up to R₁ = 3 under products, while sums let R₁ = 3 at D₁ = 0 win; and the hold\'s satiation score at full is cogem\'s 42.39 points, with an OFC or amygdala lesion leaving 0.',
    () => {
      const sat = satiationAt({ fed: 1 });
      if (!near(sat.score, 100 * (2.4 / 3.7 - 0.316 / 1.406), 1e-9)) return { ok: false, cases: 1, fault: `score ${sat.score}` };
      if (satiationAt({ fed: 1, lesion: 'ofc' }).score !== 0 || satiationAt({ fed: 1, lesion: 'amygdala' }).score !== 0) return { ok: false, cases: 1, fault: 'a lesion left a shift' };
      const r = every(grid([0.5, 1, 1.5, 2, 3], [0, 0.2, 0.5, 1]), ([R1, D1]) => {
        const v = polyvalent({ R: [R1, 1], D: [D1, 1] });
        if (!near(v.product[0], R1 * D1) || !near(v.sum[0], R1 + D1) || v.product[1] !== 1 || v.sum[1] !== 2) return `values ${JSON.stringify(v)}`;
        const want = R1 * D1 > 1 ? 0 : 1; if (R1 * D1 !== 1 && v.winnerProduct !== want) return `winner ${v.winnerProduct}`;
        if (D1 <= 0.2 && v.winnerProduct !== 1) return 'satiety failed to veto';
        if (D1 === 0 && R1 === 3 && v.winnerSum !== 0) return 'sums should let the vivid cue win';
        return true;
      });
      return { ...r, cases: r.cases + 3 };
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
  'c19.bead-strings': P('Combs that fit: in the Masking Field (wm.js) the chunk of exactly the heard list wins for AB, ABC, ABCD and ABCDE; the reward gain found by bisection lets AB beat ABCD and a gain 0.01 smaller does not; and for twenty pairs of reward rates the history p(1 − p)/(p − q)² is the sample count at which the binomial standard error equals the gap, growing as the rates close in.',
    () => {
      for (const [h, k] of [['AB', 0], ['ABC', 1], ['ABCD', 2], ['ABCDE', 3]]) {
        const x = fieldWith(Object.values(maskingInputs(h, CHUNKS)), 0, 0);
        if (x.indexOf(Math.max(...x)) !== k) return { ok: false, cases: 1, fault: `heard ${h}: winner ${x.indexOf(Math.max(...x))}` };
      }
      const I = Object.values(maskingInputs('ABCD', CHUNKS)); const g = reinforcedGain(I, 0);
      const won = (gg) => { const x = fieldWith(I, 0, gg); return x.every((v, i) => i === 0 || v < x[0]); };
      if (!won(g) || won(g - 0.01)) return { ok: false, cases: 6, fault: `gain ${g}` };
      const r = every(grid([0.3, 0.5, 0.7, 0.9], [0.05, 0.1, 0.2, 0.3, 0.4]), ([p, gap]) => {
        const q = p - gap; const n = historyNeeded(p, q);
        if (!near(Math.sqrt((p * (1 - p)) / n), gap, 1e-9)) return `n ${n}`;
        return gap === 0.05 || historyNeeded(p, p - gap / 2) > n ? true : 'closer rates should need more history';
      });
      return { ...r, cases: r.cases + 6 };
    }),
  'c19.sluice-sieve': P('A sieve and a sluice: for twenty-four streams of 6 to 12 items with shut gates and resets scattered through them, gatedStore keeps exactly the red items that passed while the gate was open since the last reset, in arrival order, counts every flushed item, lets through the sieve every red item and no other, and stores them on a strictly falling primacy gradient.',
    () => every(STREAMS, (st) => {
      const r = gatedStore(st, { want: 'red' }); const h = storeByHand(st, 'red');
      if (JSON.stringify(r.stored) !== JSON.stringify(h.held)) return `stored ${r.stored} vs ${h.held}`;
      if (r.flushed !== h.lost) return `flushed ${r.flushed} vs ${h.lost}`;
      const reds = st.map((it, i) => (it.f === 'red' ? i : -1)).filter((i) => i >= 0);
      if (JSON.stringify(r.passed) !== JSON.stringify(reds)) return 'sieve';
      return r.levels.every((v, k) => k === 0 || v < r.levels[k - 1]) ? true : 'gradient';
    })),
});
