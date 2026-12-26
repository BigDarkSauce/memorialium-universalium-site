/**
 * The proofs of station c02's films (docs/rebuild/cinema/02-MATTER.md: an analogy on screen is a claim, checked like one).
 * Each proof computes over twenty cases or more, or declares itself exhaustive over a stated domain, with the same functions
 * the films draw with (js/core/cmrb/*, js/core/cmrb/c02-memory.js). One map per film: PROOFS (c02), D1..D4 (c02d1..c02d4).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { equilibrium, additive, kernelNetwork, rampInput, extremes, hyperpolarizing } from '../../../../core/cmrb/shunting.js';
import { gsd, hovland, hebbBounded, syncPattern, rk4, serialList } from '../../../../core/cmrb/learn.js';
import { steady, trajectory, sampleAt, yAt } from '../../../../core/cmrb/gate.js';
import {
  rng, illuminant, serialTrace, predictors, resonance, chimeInverse, shuntRate, additiveRate, tankRun, mp, separates,
  forgettingSeeds, hrm, gsdGradient, backpropGrads, ablate,
} from '../../../../core/cmrb/c02-memory.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const total = (v) => v.reduce((a, b) => a + b, 0);

/** Feedforward shunting rows dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k (or, with surround false, the uncoupled cells), by RK4 from rest. */
const rowsRK4 = (I, { A, B }, surround = true) => {
  const tot = total(I); const dt = 0.5 / (A + tot);
  return rk4((t, x) => x.map((v, i) => -A * v + (B - v) * I[i] - (surround ? v * (tot - I[i]) : 0)), I.map(() => 0), 0, 200 * dt, dt);
};
/** A cell's level after `T` seconds of constant inputs under either model, by the RK4 of tankRun (from rest). */
const settle = (model, p, exc, inh, T = 40) => tankRun(model, p, () => exc, () => inh, { T, dt: 0.002 }).end;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * Two learning laws by RK4 over one benchmark [ours]: a trace from z0 told to reach `target`. Gated steepest descent
 * dz/dt = rate·(target − z); Hebb-only growth dz/dt = rate·target (presynaptic times postsynaptic, never negative), clipped at the cap 1.
 */
const race = (z0, target, rate, T) => {
  const dt = 0.01 / rate; const steps = Math.round(T / dt); let g = z0; let h = z0; let hMin = z0; let hRises = true;
  for (let q = 0; q < steps; q += 1) {
    g = rk4((t, [z]) => [rate * (target - z)], [g], 0, dt, dt)[0];
    const next = Math.min(1, rk4((t, [z]) => [rate * target], [h], 0, dt, dt)[0]); if (next < h) hRises = false; h = next; hMin = Math.min(hMin, h);
  }
  return { gsd: g, hebb: h, hebbMin: hMin, hebbRises: hRises, t: steps * dt };
};

/** The Mach ramp the delta scene draws (our DOG/SOG kernels, ch02.S): a ramp over cells [start, start + len). */
export const MACH = Object.freeze({ C: { amp: 1, sigma: 1 }, E: { amp: 1, sigma: 4 }, p: { A: 1, B: 1, D: 0.25 } });
export const machRamp = (n, start, len, lo, hi) => kernelNetwork(rampInput(n, start, len, lo, hi), MACH.C, MACH.E, MACH.p);
/** The Hovland conditions the bell scene draws: [w, W]. */
export const HOVLAND = Object.freeze([[2, 6], [2, 126], [4, 6], [4, 126]]);

export const PROOFS = Object.freeze({
  'c02.delta': P('A luminance ramp through our lateral-inhibition network gives a dark band at its foot and a bright band at its top, with silent plateaus (Mach bands)', () => every(
    range(24, (i) => ({ start: 16 + (i % 4) * 2, len: 6 + (i % 6) * 2, lo: 1 + (i % 3), hi: 3 + (i % 3) + (i % 5) })), ({ start, len, lo, hi }) => {
      const x = machRamp(64, start, len, lo, hi); const e = extremes(x);
      if (!(e.min < 0 && e.max > 0)) return 'no bands';
      if (Math.abs(e.argmin - start) > 1 || Math.abs(e.argmax - (start + len)) > 1) return `bands at ${e.argmin}, ${e.argmax}`;
      return Math.abs(x[Math.max(0, start - 12)]) < 2e-3 && Math.abs(x[Math.min(63, start + len + 12)]) < 2e-3 ? true : 'plateau not silent';
    })),
  'c02.three-ns': P('Under any illuminant the shunting network reads reflectances: for 30 reflectance triples under two lights (1 to 201), the activities integrated by RK4 from rest settle at B·I_i/(A + I), the luminance ratios to the mean the film prints equal R_i over the mean reflectance, and the network\'s activity shares equal R_i/ΣR under both lights, while its total stays below B and rises with the light. Negative control: uncoupled cells (no off-surround) give shares that move with the light, which the check catches.', () => {
    const r = rng(2); const p = { A: 1, B: 1 };
    const shares = (x) => x.map((v) => v / total(x));
    return control(every(range(30, () => ({ R: [r(), r(), r()].map((v) => 0.05 + 0.9 * v), L1: 1 + 200 * r(), L2: 1 + 200 * r() })), ({ R, L1, L2 }) => {
      const a = illuminant(R, L1); const mR = total(R) / 3;
      if (!a.ratio.every((v, i) => close(v, R[i] / mR, 1e-12))) return 'printed ratio is not R over the mean reflectance';
      const x1 = rowsRK4(R.map((v) => v * L1), p); const x2 = rowsRK4(R.map((v) => v * L2), p);
      if (!x1.every((v, i) => close(v, equilibrium(a.lum, p).x[i], 1e-9))) return 'RK4 rest is not B·I_i/(A + I)';
      if (![shares(x1), shares(x2)].every((sh) => sh.every((v, i) => close(v, R[i] / total(R), 1e-9)))) return 'shares moved with the light';
      const [lo, hi] = L1 < L2 ? [x1, x2] : [x2, x1];
      return (total(x1) < 1 && total(x2) < 1 && total(hi) > total(lo)) || 'total not bounded or not rising with the light';
    }), () => { const R = [0.2, 0.5, 0.8]; const a = shares(rowsRK4(R.map((v) => v * 2), p, false)); const b = shares(rowsRK4(R.map((v) => v * 200), p, false)); return a.some((v, i) => !close(v, b[i], 1e-3)); },
    'uncoupled cells kept their shares under both lights');
  }),
  'c02.arrow-of-time': P('One presentation of A, B, C at spacing w in [1, 4] s: the forward trace z_BC ends above the backward z_BA, and the film\'s trace record (c02-memory serialTrace) matches the separate integrator learn.js serialList to 1e-6', () => every(
    range(21, (i) => 1 + i * 0.15), (w) => {
      const t = serialTrace({ w }); const e = t.end; const s = serialList({ w });
      if (!e.every((rw, j) => rw.every((v, k) => Math.abs(v - s.z[j][k]) < 1e-6))) return 'the film\'s trace record differs from learn.js serialList';
      return e[1][2] > e[1][0] && e[0][2] > e[2][0] ? true : `z_BC ${e[1][2]} z_BA ${e[1][0]}`;
    })),
  'c02.bow': P('Our eight-item list: summed errors bow (the middle above both ends) in every Hovland condition, and slow items (w = 4 s) make fewer errors than fast (w = 2 s) at every rest', () => every(
    [...HOVLAND, [2, 12], [2, 30], [2, 60], [3, 6], [3, 12], [3, 30], [3, 60], [3, 126], [4, 12], [4, 30], [4, 60], [2.5, 6], [2.5, 30], [3.5, 6], [3.5, 30], [2.5, 126], [3.5, 126]], ([w, W]) => {
      const e = hovland({ w, W }).errors; const mid = Math.max(...e.slice(2, 5));
      if (!(mid > e[0] && mid > e.at(-1))) return 'not bowed';
      return w < 4 ? (hovland({ w, W }).total > hovland({ w: 4, W }).total ? true : 'slow not easier') : true;
    })),
  'c02.chunks': P('Over all 729 lists of six items from three letters, the item just seen fails to name the next exactly in the lists that are not an orbit of a successor map: the orbits, generated independently by iterating each of the 27 maps from each start (33 distinct lists), are the only lists chaining can predict, so it fails in 729 − 33 = 696, the count predictors() reports; the list so far (every prefix) never fails.', () => {
    const L = 'ABC'; const orbits = new Set();
    for (let m = 0; m < 27; m += 1) for (let s0 = 0; s0 < 3; s0 += 1) { const f = [m % 3, Math.floor(m / 3) % 3, Math.floor(m / 9)]; let s = s0; let w = ''; for (let i = 0; i < 6; i += 1) { w += L[s]; s = f[s]; } orbits.add(w); }
    const r = predictors(6, 3);
    if (orbits.size !== 33 || r.lists !== 729 || r.chainFails !== 729 - orbits.size || r.chunkFails !== 0) return { ok: false, cases: 1, fault: `${orbits.size} orbits, ${JSON.stringify(r)}` };
    const lists = range(729, (c) => range(6, (i) => L[Math.floor(c / 3 ** (5 - i)) % 3]).join(''));
    return every(lists, (w) => {
      const next = new Map(); let chain = true;
      for (let i = 0; i + 1 < 6; i += 1) { if (next.has(w[i]) && next.get(w[i]) !== w[i + 1]) chain = false; next.set(w[i], w[i + 1]); }
      if (chain !== orbits.has(w)) return `chaining ${chain ? 'works' : 'fails'} on ${w} against the orbit test`;
      const pre = new Set(range(5, (i) => w.slice(0, i + 1)));
      return pre.size === 5 || 'a prefix repeated';
    });
  }, { cases: 729, domain: 'every list of six items over the letters A, B, C' }),
  'c02.two-traces': P('Directed traces differ by direction (z_BC ≠ z_BA) and a trace holds still once its sender has gone quiet (the gate closes)', () => every(
    range(21, (i) => 1 + i * 0.15), (w) => {
      const t = serialTrace({ w }); const s = t.t.length - 1; const q = t.t.findIndex((v) => v >= 2 * w + 25);
      if (close(t.end[1][2], t.end[1][0], 1e-3)) return 'no direction';
      return Math.abs(t.z[q][0][1] - t.z[s][0][1]) < 1e-4 ? true : 'trace drifted with its sender silent';
    })),
  'c02.three-clocks': P('Gates multiply: the film\'s doubled inputs (0.5, 0.5) → (1, 1) take the shunting cell from 0.25 to 1/3 (integrated by RK4, against the hand values), not to 0.50; over 30 input patterns scaled by k in [1.5, 4.5], the RK4-integrated shunting rows grow by exactly (A + I)/(A + kI)·k, short of k, while the Additive Model (the same rows without the gains) integrated by RK4 scales by exactly k.', () => {
    const p = { A: 1, B: 1 }; const d0 = rowsRK4([0.5, 0.5], p)[0]; const d1 = rowsRK4([1, 1], p)[0];
    if (!close(d0, 0.25, 1e-9) || !close(d1, 1 / 3, 1e-9)) return { ok: false, cases: 1, fault: `doubled ${d0} → ${d1}` };
    const r = rng(7);
    const addRK4 = (I) => { return rk4((t, x) => x.map((v, i) => -v + I[i]), I.map(() => 0), 0, 40, 0.01); };
    const res = every(range(30, () => ({ I: [r(), r(), r(), r()], k: 1.5 + 3 * r() })), ({ I, k }) => {
      const a = rowsRK4(I, p); const b = rowsRK4(I.map((v) => v * k), p); const want = (k * (1 + total(I))) / (1 + k * total(I));
      if (!a.every((v, i) => close(b[i] / v, want, 1e-8))) return `shunting grew by ${b[0] / a[0]}, not ${want}`;
      if (!(want < k)) return 'shunting scaled linearly';
      const c = addRK4(I); const d = addRK4(I.map((v) => v * k));
      return c.every((v, i) => close(d[i], k * v, 1e-8)) ? true : 'additive did not scale';
    });
    return res.ok ? { ok: true, cases: res.cases + 1 } : res;
  }),
});

// ---- c02d1 ----------------------------------------------------------------------------------------------------------------
export const D1 = Object.freeze({
  'c02d1.pipe': P('A device that passes signal in proportion (the additive cell) breaks every finite ceiling as input grows, while the derived shunting cell stays below its ceiling B', () => every(
    range(24, (i) => 0.5 * (i + 1)), (scale) => {
      const I = [3, 2, 1].map((v) => v * scale);
      const add = additive(I, { A: 1, C: 0 }); const sh = equilibrium(I, { A: 1, B: 1 });
      if (!(sh.total < 1)) return 'shunting broke its ceiling';
      return scale >= 1 && !(Math.max(...add) > 1) ? 'additive stayed bounded' : true;
    })),
  'c02d1.lantern': P('Our toy: item one is heard only if item two arrives by 0.70 s, and always after item two\'s onset; from 0.76 s on, or with no item two, the loop dies away and it is never heard', () => every(
    [null, ...range(13, (i) => 0.1 + i * 0.05), ...range(10, (i) => 0.76 + i * 0.05)], (later) => {
      const r = resonance({ later });
      if (later === null || later > 0.75) return r.heard1 === null && r.final < 0.01 ? true : `heard at ${r.heard1}`;
      return r.heard1 !== null && r.heard1 > later ? true : `heard1 ${r.heard1}`;
    })),
  'c02d1.chime': P('A habituative gate\'s steady output ABS/(A + S) rises with the signal yet stays below AB', () => every(
    range(25, (i) => ({ A: 0.5 + (i % 5) * 0.5, B: 0.5 + Math.floor(i / 5) * 0.4 })), ({ A, B }) => {
      let last = -1;
      for (const S of [0.1, 0.5, 1, 2, 5, 20, 100]) { const T = steady(S, { A, B }).T; if (!(T > last && T < A * B)) return `S = ${S}`; last = T; }
      return true;
    })),
  'c02d1.clockwork': P('Two measured outputs of the gate fix both of its hidden rates exactly (1/T is a line in 1/S)', () => every(
    range(25, (i) => ({ A: 0.3 + (i % 5) * 0.7, B: 0.4 + Math.floor(i / 5) * 0.6, S1: 0.5 + (i % 3), S2: 4 + (i % 4) })), ({ A, B, S1, S2 }) => {
      const g = chimeInverse(S1, steady(S1, { A, B }).T, S2, steady(S2, { A, B }).T);
      return close(g.A, A, 1e-9) && close(g.B, B, 1e-9) ? true : JSON.stringify(g);
    })),
});

// ---- c02d2 ----------------------------------------------------------------------------------------------------------------
export const D2 = Object.freeze({
  'c02d2.thermometer': P('A Hebb-only trace capped at 1 reaches the cap and can never return to a lower target; gated steepest descent at the same rate reaches it: for 24 rates and targets, Hebb growth integrated by RK4 from 0 matches hebbBounded and jams at 1 by its stated time; then, told a lower target, it never falls (it stays at 1, off the target by more than 0.1) while gated steepest descent integrated by RK4 from 1 matches the closed form gsd and ends within 1e-4 of the target.', () => every(
    range(24, (i) => ({ rate: 0.1 + i * 0.05, target: 0.1 + (i % 6) * 0.1 })), ({ rate, target }) => {
      const h = hebbBounded({ rate, max: 1 }); const up = race(0, 1, rate, h.reachesMaxAt + 1 / rate);
      if (up.hebb !== 1 || !close(up.hebb, h.at(up.t), 1e-12)) return `Hebb ${up.hebb} not at its cap (${h.at(up.t)})`;
      const down = race(1, target, rate, 12 / rate);
      if (!down.hebbRises || down.hebbMin !== 1 || !(Math.abs(down.hebb - target) > 0.1)) return `Hebb fell to ${down.hebbMin}`;
      if (!close(down.gsd, gsd(1, target, rate, 1, down.t), 1e-8)) return `gsd RK4 ${down.gsd} vs closed form`;
      return Math.abs(down.gsd - target) < 1e-4 || `gsd ended at ${down.gsd}`;
    })),
  'c02d2.sieve': P('Gated steepest descent: the closed form h + (z0 - h)e^{-Mft} matches RK4 of the law, approaches h from below and above, and a shut gate keeps the trace', () => every(
    range(24, (i) => ({ z0: (i % 4) * 0.33, h: 0.2 + (i % 3) * 0.3, M: 0.5 + (i % 2), f: i % 6 === 0 ? 0 : 0.5 + (i % 5) * 0.2 })), ({ z0, h, M, f }) => {
      const num = rk4((t, y) => [M * f * (h - y[0])], [z0], 0, 3, 0.001)[0]; const cf = gsd(z0, h, M, f, 3);
      if (Math.abs(num - cf) > 1e-6) return `rk4 ${num} vs ${cf}`;
      if (f === 0) return cf === z0 ? true : 'shut gate moved';
      return Math.abs(cf - h) < Math.abs(z0 - h) || z0 === h ? true : 'did not approach';
    })),
  'c02d2.mould': P('With targets c(t)·θ (a common fluctuating factor), the traces learn the relative pattern: z_i/Σz = θ_i', () => every(
    range(20, (i) => { const r = rng(40 + i); const v = [r(), r(), r(), r()].map((q) => 0.05 + q); const s = v.reduce((a, b) => a + b, 0); return v.map((q) => q / s); }), (theta) => {
      const z = syncPattern({ theta }).z; const s = z.reduce((a, b) => a + b, 0);
      return z.every((v, i) => Math.abs(v / s - theta[i]) < 1e-9) ? true : 'ratios differ';
    })),
  'c02d2.tank': P('The Additive Model scales with its inputs: for 24 leaks and inflows, the cell integrated by RK4 (tankRun) settles at the closed form (B·exc − F·inh)/A, doubling every input doubles the settled level, and the film\'s tank (A = 1, inflow 1.2 → 2.4) goes 1.2 → 2.4, over its brim at 2; the Shunting Model under the same doubled inputs (C = E = 1) does not double, which the same check reports.', () => {
    const film = [1.2, 2.4].map((e) => settle('additive', { A: 1, B: 1, F: 1 }, e, 0));
    if (!close(film[0], 1.2, 1e-8) || !close(film[1], 2.4, 1e-8) || !(film[1] > 2)) return { ok: false, cases: 1, fault: `film tank ${film}` };
    const r = every(range(24, (i) => ({ A: 0.5 + (i % 4) * 0.5, exc: 0.5 + (i % 6) * 0.7, inh: (i % 3) * 0.2 })), ({ A, exc, inh }) => {
      const p = { A, B: 1, F: 1 }; const T = 40 / A; const x1 = settle('additive', p, exc, inh, T); const x2 = settle('additive', p, 2 * exc, 2 * inh, T);
      if (!close(x1, (exc - inh) / A, 1e-8)) return `settled ${x1}, closed form ${(exc - inh) / A}`;
      if (!close(x2, 2 * x1, 1e-8)) return 'did not double';
      const q = { ...p, C: 1, E: 1 }; const s1 = settle('shunting', q, exc, inh, T); const s2 = settle('shunting', q, 2 * exc, 2 * inh, T);
      return !close(s2, 2 * s1, 1e-3) || 'the shunting cell doubled too';
    });
    return r.ok ? { ok: true, cases: r.cases + 1 } : r;
  }),
  'c02d2.valve': P('The Shunting Model: at x = B/C the rate is never positive, at x = -F/E never negative, and driven by large pulses the cell stays in [-F/E, B/C]; with C = E = 0 it is the Additive Model', () => {
    const r = rng(11);
    return every(range(24, () => ({ A: 0.2 + r(), B: 0.5 + r(), C: 0.5 + r(), E: 0.5 + r(), F: 0.1 + r(), ex: 20 * r(), in: 20 * r() })), (p) => {
      if (shuntRate(p.B / p.C, p, p.ex, p.in) > 1e-12) return 'rises above B/C';
      if (shuntRate(-p.F / p.E, p, p.ex, p.in) < -1e-12) return 'falls below -F/E';
      const run = tankRun('shunting', p, (t) => (Math.sin(3 * t) > 0 ? p.ex * 5 : 0), (t) => (Math.cos(2 * t) > 0.3 ? p.in * 5 : 0), { T: 6 });
      if (run.max > p.B / p.C + 1e-9 || run.min < -p.F / p.E - 1e-9) return 'left its bounds';
      return close(shuntRate(0.3, { ...p, C: 0, E: 0 }, p.ex, p.in), additiveRate(0.3, p, p.ex, p.in)) ? true : 'not the additive case';
    });
  }),
  'c02d2.cistern': P('The transmitter law dy/dt = H(K - y) - L f y: RK4 settles to HK/(H + Lf) and matches the exact exponential; the gated signal f·y rises with f and stays below HK/L', () => every(
    range(24, (i) => ({ A: 0.5 + (i % 4) * 0.5, B: 0.5 + (i % 3) * 0.5, S0: 0.5 + (i % 2), S1: 2 + (i % 5) })), ({ A, B, S0, S1 }) => {
      const tr = trajectory([[0, S0], [5, S1]], { A, B, dt: 0.001, T: 8 });
      const exact = yAt(3, S1, steady(S0, { A, B }).y, { A, B });
      if (Math.abs(sampleAt(tr, 'y', 8) - exact) > 1e-6) return 'trajectory off';
      const t0 = steady(S0, { A, B }).T; const t1 = steady(S1, { A, B }).T;
      return t1 > t0 && t1 < A * B ? true : 'gated signal not rising and bounded';
    })),
});

// ---- c02d3 ----------------------------------------------------------------------------------------------------------------
const GRID = range(41, (i) => Math.round((-2 + i * 0.1) * 10) / 10);
const BITS = [[0, 0], [0, 1], [1, 0], [1, 1]];
export const D3 = Object.freeze({
  'c02d3.domino': P('McCulloch-Pitts units with weights (1, 1) compute AND at threshold 1.5 and OR at 0.5, and no line on a grid of 68 921 weight triples computes XOR', () => {
    let cases = 0;
    for (const [x1, x2] of BITS) {
      cases += 2;
      if (mp([1, 1], 1.5, [x1, x2]) !== (x1 && x2 ? 1 : -1)) return { ok: false, cases, fault: 'AND' };
      if (mp([1, 1], 0.5, [x1, x2]) !== (x1 || x2 ? 1 : -1)) return { ok: false, cases, fault: 'OR' };
    }
    const xor = separates(BITS, [0, 1, 1, 0], GRID); const and = separates(BITS, [0, 0, 0, 1], GRID);
    if (xor.found || !and.found) return { ok: false, cases, fault: 'separability' };
    return { ok: true, cases: cases + xor.tried };
  }, { cases: 8 + 68921, domain: 'the AND and OR truth tables (8 rows) and every (w1, w2, θ) in {-2.0, -1.9, ..., 2.0}³ against XOR' }),
  'c02d3.slate': P('Over 20 seeds of our two-task toy: the gradient learner, after task B, gets at most 20 percent of task A; the prototype categoriser keeps at least 85 percent of A and B', () => every(
    range(20, (i) => i + 1), (seed) => {
      const r = forgettingSeeds(seed);
      if (!(r.grad.aAfterA >= 95 && r.grad.bAfterB >= 95 && r.grad.aAfterB <= 20)) return `grad ${JSON.stringify(r.grad)}`;
      return r.proto.aAfterB >= 85 && r.proto.bAfterB >= 85 ? true : `proto ${JSON.stringify(r.proto)}`;
    })),
  'c02d3.crab': P('Hartline-Ratliff-Miller at steady state: n identical cells settle at e/(1 + (n - 1)B), each held below its uninhibited rate', () => every(
    range(24, (i) => ({ e: 0.5 + (i % 4) * 0.5, B: 0.05 + (i % 6) * 0.05, n: 2 + (i % 5) })), ({ e, B, n }) => {
      const h = hrm(e, B, n); return Math.abs(h.closed - h.iterated) < 1e-9 && h.closed < e ? true : JSON.stringify(h);
    })),
  'c02d3.ruler': P('A linear unit trained by the least-mean-square rule converges to the least-squares slope of its data', () => every(
    range(20, (i) => i + 1), (seed) => {
      const r = rng(100 + seed); const k = -2 + 4 * r(); const pts = range(30, () => { const x = -1 + 2 * r(); return [x, k * x + 0.1 * (r() - 0.5)]; });
      let w = 0; for (let e = 0; e < 400; e += 1) for (const [x, y] of pts) w += 0.05 * (y - w * x) * x;
      const ls = pts.reduce((s, [x, y]) => s + x * y, 0) / pts.reduce((s, [x]) => s + x * x, 0);
      return Math.abs(w - ls) < 0.02 ? true : `${w} vs ${ls}`;
    })),
});

// ---- c02d4 ----------------------------------------------------------------------------------------------------------------
export const D4 = Object.freeze({
  'c02d4.nautilus': P('Minimal anatomy: for 24 input patterns, each cell integrated by RK4 from rest (full, without the ceiling gain B − x_i, without the off-surround) settles where ablate\'s closed forms say; the full cell is bounded and keeps ratios; without its ceiling gain it breaks the bound, without its surround it loses the ratios', () => {
    const r = rng(5);
    const odes = { none: (I, x, i, tot) => -x + (1 - x) * I[i] - x * (tot - I[i]), ceiling: (I, x, i, tot) => -x + I[i] - x * (tot - I[i]), surround: (I, x, i) => -x + (1 - x) * I[i] };
    return every(range(24, () => [r(), r(), r()].map((v) => (0.2 + v) * 20)), (I) => {
      const tot = I.reduce((a, b) => a + b, 0); const dt = 0.5 / (1 + tot);
      for (const drop of ['none', 'ceiling', 'surround']) {
        const x = rk4((t, y) => y.map((v, i) => odes[drop](I, v, i, tot)), [0, 0, 0], 0, Math.ceil(40 / dt) * dt, dt);
        if (!x.every((v, i) => close(v, ablate(I, { A: 1, B: 1 }, drop)[i], 1e-8))) return `${drop}: RK4 ${x} vs closed form`;
      }
      const full = ablate(I, { A: 1, B: 1 }, 'none');
      if (!(full.reduce((a, b) => a + b, 0) < 1 && full.every((v, i) => close(v / full[0], I[i] / I[0])))) return 'full model failed';
      const noCeil = ablate(I, { A: 1, B: 1 }, 'ceiling'); const noSur = ablate(I, { A: 1, B: 1 }, 'surround');
      if (!(noCeil.reduce((a, b) => a + b, 0) > 1)) return 'no ceiling stayed bounded';
      return noSur.some((v, i) => !close(v / noSur[0], I[i] / I[0], 1e-6)) && tot > 0 ? true : 'no surround kept ratios';
    });
  }),
  'c02d4.pearl': P('Embedding: for 24 random cells, the Shunting Model integrated by RK4 with its gains shrunk (C = E = 0.1, 0.01, 0.001, 0.0001) settles ever closer to the Additive Model\'s closed form (B·exc − F·inh)/A, the gap shrinking at every step and below 5 percent of that level at 0.0001, and with C = E = 0 lands on it; and the hyperpolarising network integrated by RK4 settles on its closed form [(B + C)I/(A + I)](θ_i − C/(B + C)) for C = 0.3 and, with C = 0, on the silent-inhibition network B·I_i/(A + I).', () => {
    const r = rng(9);
    return every(range(24, () => ({ A: r() + 0.1, B: r() + 0.5, F: r(), ex: 5 * r(), in: 5 * r(), I: [r(), r(), r()] })), (c) => {
      const add = (c.B * c.ex - c.F * c.in) / c.A; const T = 40 / c.A;
      const gaps = [0.1, 0.01, 0.001, 1e-4, 0].map((g) => Math.abs(settle('shunting', { A: c.A, B: c.B, C: g, E: g, F: c.F }, c.ex, c.in, T) - add));
      if (!(gaps[4] < 1e-8)) return `C = E = 0 settles ${gaps[4]} from the additive cell`;
      if (!(gaps[1] < gaps[0] && gaps[2] < gaps[1] && gaps[3] < gaps[2] && gaps[3] < 0.05 * Math.max(1, Math.abs(add)))) return `gaps ${gaps} do not shrink`;
      const tot = c.I.reduce((a, b) => a + b, 0); const dt = 0.5 / (c.A + tot);
      for (const C of [0.3, 0]) {
        const x = rk4((t, y) => y.map((v, i) => -c.A * v + (c.B - v) * c.I[i] - (v + C) * (tot - c.I[i])), [0, 0, 0], 0, 200 * dt, dt);
        if (!x.every((v, i) => close(v, hyperpolarizing(c.I, { A: c.A, B: c.B, C }).x[i], 1e-8))) return `C = ${C}: RK4 off the closed form`;
        if (C === 0 && !x.every((v, i) => close(v, equilibrium(c.I, { A: c.A, B: c.B }).x[i], 1e-8))) return 'C = 0 is not the silent network';
      }
      return true;
    });
  }),
  'c02d4.bridge': P('Gated steepest descent is the steepest descent of an error held at the synapse; back propagation\'s hidden step depends on a weight held elsewhere', () => {
    const r = rng(13);
    return every(range(24, () => ({ z: r(), h: r(), M: 0.2 + r(), f: r(), x: 0.2 + r(), w1: r() - 0.5, w2: 0.2 + r(), target: r() })), (c) => {
      const g = gsdGradient(c.z, c.h, c.M, c.f); if (Math.abs(g.rate - g.grad) > 1e-6) return 'not a gradient';
      const a = backpropGrads(c); const b = backpropGrads({ ...c, w2: c.w2 * 2 });
      return !close(a.dw1, b.dw1, 1e-6) ? true : 'hidden step ignored the far weight';
    });
  }),
  'c02d4.balance': P('Two laws on one benchmark: when the world asks a capped trace for a lower value (24 rates and targets), gated steepest descent integrated by RK4 for 6/rate matches its closed form and comes within 5 percent (plus 0.01) of the target, while Hebb-only growth integrated by RK4 over the same time never falls from its cap and so fails that same 5 percent test (the benchmark rejects it).', () => every(
    range(24, (i) => ({ rate: 0.2 + (i % 6) * 0.15, target: 0.1 + Math.floor(i / 6) * 0.15 })), ({ rate, target }) => {
      const run = race(1, target, rate, 6 / rate); const pass = (z) => Math.abs(z - target) <= 0.05 * target + 0.01;
      if (!close(run.gsd, gsd(1, target, rate, 1, run.t), 1e-8)) return `gsd RK4 ${run.gsd} vs closed form`;
      if (!pass(run.gsd)) return `gsd ${run.gsd}`;
      return (run.hebbMin === 1 && !pass(run.hebb)) || `Hebb ${run.hebb} passed or fell`;
    })),
});
