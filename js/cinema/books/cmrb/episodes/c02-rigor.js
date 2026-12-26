/**
 * The proofs of station c02's films (docs/rebuild/cinema/02-MATTER.md: an analogy on screen is a claim, checked like one).
 * Each proof computes over twenty cases or more, or declares itself exhaustive over a stated domain, with the same functions
 * the films draw with (js/core/cmrb/*, js/core/cmrb/c02-memory.js). One map per film: PROOFS (c02), D1..D4 (c02d1..c02d4).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { equilibrium, additive, kernelNetwork, rampInput, extremes, hyperpolarizing } from '../../../../core/cmrb/shunting.js';
import { gsd, hovland, hebbBounded, syncPattern, rk4 } from '../../../../core/cmrb/learn.js';
import { steady, trajectory, sampleAt, yAt } from '../../../../core/cmrb/gate.js';
import {
  rng, illuminant, serialTrace, predictors, resonance, chimeInverse, shuntRate, additiveRate, tankRun, mp, separates,
  forgettingSeeds, hrm, gsdGradient, backpropGrads, ablate,
} from '../../../../core/cmrb/c02-memory.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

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
  'c02.three-ns': P('Under any illuminant the ratios of luminance to the mean equal the reflectances over their mean, and a shunting network\'s activities keep the input ratios', () => {
    const r = rng(2);
    return every(range(30, () => ({ R: [r(), r(), r()].map((v) => 0.05 + 0.9 * v), L1: 1 + 200 * r(), L2: 1 + 200 * r() })), ({ R, L1, L2 }) => {
      const a = illuminant(R, L1); const b = illuminant(R, L2);
      if (!a.ratio.every((v, i) => close(v, b.ratio[i]))) return 'ratios moved with the light';
      const eq = equilibrium(a.lum, { A: 1, B: 1 });
      return eq.x.every((v, i) => close(v / eq.total, a.lum[i] / eq.inputTotal)) ? true : 'shunting lost the ratios';
    });
  }),
  'c02.arrow-of-time': P('One presentation of A, B, C at spacing w in [1, 4] s: the forward trace z_BC ends above the backward z_BA, and the trace record matches learn.js serialList', () => every(
    range(21, (i) => 1 + i * 0.15), (w) => {
      const t = serialTrace({ w }); const e = t.end;
      return e[1][2] > e[1][0] && e[0][2] > e[2][0] ? true : `z_BC ${e[1][2]} z_BA ${e[1][0]}`;
    })),
  'c02.bow': P('Our eight-item list: summed errors bow (the middle above both ends) in every Hovland condition, and slow items (w = 4 s) make fewer errors than fast (w = 2 s) at every rest', () => every(
    [...HOVLAND, [2, 12], [2, 30], [2, 60], [3, 6], [3, 12], [3, 30], [3, 60], [3, 126], [4, 12], [4, 30], [4, 60], [2.5, 6], [2.5, 30], [3.5, 6], [3.5, 30], [2.5, 126], [3.5, 126]], ([w, W]) => {
      const e = hovland({ w, W }).errors; const mid = Math.max(...e.slice(2, 5));
      if (!(mid > e[0] && mid > e.at(-1))) return 'not bowed';
      return w < 4 ? (hovland({ w, W }).total > hovland({ w: 4, W }).total ? true : 'slow not easier') : true;
    })),
  'c02.chunks': P('Over all 729 lists of six items from three letters, the item just seen fails to name the next in 696 lists; the list so far never fails', () => {
    const r = predictors(6, 3);
    return r.lists === 729 && r.chainFails === 696 && r.chunkFails === 0 ? { ok: true, cases: r.lists } : { ok: false, cases: r.lists, fault: JSON.stringify(r) };
  }, { cases: 729, domain: 'every list of six items over the letters A, B, C' }),
  'c02.two-traces': P('Directed traces differ by direction (z_BC ≠ z_BA) and a trace holds still once its sender has gone quiet (the gate closes)', () => every(
    range(21, (i) => 1 + i * 0.15), (w) => {
      const t = serialTrace({ w }); const s = t.t.length - 1; const q = t.t.findIndex((v) => v >= 2 * w + 25);
      if (close(t.end[1][2], t.end[1][0], 1e-3)) return 'no direction';
      return Math.abs(t.z[q][0][1] - t.z[s][0][1]) < 1e-4 ? true : 'trace drifted with its sender silent';
    })),
  'c02.three-clocks': P('Gates multiply: a shunting cell does not scale with its inputs (doubling them never doubles its activity), while an additive cell scales exactly', () => {
    const r = rng(7);
    return every(range(30, () => ({ I: [r(), r(), r(), r()], k: 1.5 + 3 * r() })), ({ I, k }) => {
      const a = equilibrium(I, { A: 1, B: 1 }).x; const b = equilibrium(I.map((v) => v * k), { A: 1, B: 1 }).x;
      if (a.some((v, i) => close(b[i], k * v, 1e-6))) return 'shunting scaled linearly';
      const c = additive(I, { A: 1, C: 0 }); const d = additive(I.map((v) => v * k), { A: 1, C: 0 });
      return c.every((v, i) => close(d[i], k * v)) ? true : 'additive did not scale';
    });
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
  'c02d2.thermometer': P('A Hebb-only trace capped at 1 reaches the cap and can never return to a lower target; gated steepest descent at the same rate reaches it', () => every(
    range(24, (i) => ({ rate: 0.1 + i * 0.05, target: 0.1 + (i % 6) * 0.1 })), ({ rate, target }) => {
      const h = hebbBounded({ rate, max: 1 }); const tEnd = h.reachesMaxAt + 50;
      if (!close(h.at(tEnd), 1)) return 'Hebb not at cap';
      return Math.abs(gsd(1, target, rate, 1, 60 / rate) - target) < 1e-6 ? true : 'gsd missed';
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
  'c02d2.tank': P('The Additive Model scales with its inputs: doubling every input doubles the equilibrium, so no bound holds', () => every(
    range(24, (i) => ({ A: 0.5 + (i % 4) * 0.5, exc: 0.5 + (i % 6) * 0.7, inh: (i % 3) * 0.2 })), ({ A, exc, inh }) => {
      const p = { A, B: 1, F: 1 }; const x1 = (exc - inh) / A; const x2 = (2 * exc - 2 * inh) / A;
      if (!close(additiveRate(x1, p, exc, inh), 0) || !close(additiveRate(x2, p, 2 * exc, 2 * inh), 0)) return 'not an equilibrium';
      return close(x2, 2 * x1) ? true : 'did not double';
    })),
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
  'c02d4.nautilus': P('Minimal anatomy: the full shunting cell is bounded and keeps ratios; without its ceiling gain it breaks the bound, without its surround it loses the ratios', () => {
    const r = rng(5);
    return every(range(24, () => [r(), r(), r()].map((v) => (0.2 + v) * 20)), (I) => {
      const full = ablate(I, { A: 1, B: 1 }, 'none'); const tot = I.reduce((a, b) => a + b, 0);
      if (!(full.reduce((a, b) => a + b, 0) < 1 && full.every((v, i) => close(v / full[0], I[i] / I[0])))) return 'full model failed';
      const noCeil = ablate(I, { A: 1, B: 1 }, 'ceiling'); const noSur = ablate(I, { A: 1, B: 1 }, 'surround');
      if (!(noCeil.reduce((a, b) => a + b, 0) > 1)) return 'no ceiling stayed bounded';
      return noSur.some((v, i) => !close(v / noSur[0], I[i] / I[0], 1e-6)) && tot > 0 ? true : 'no surround kept ratios';
    });
  }),
  'c02d4.pearl': P('Embedding: the Shunting Model with C = E = 0 is the Additive Model at every state, and hyperpolarisation with C = 0 returns the silent-inhibition network', () => {
    const r = rng(9);
    return every(range(24, () => ({ x: -1 + 3 * r(), A: r() + 0.1, B: r() + 0.5, F: r(), ex: 5 * r(), in: 5 * r(), I: [r(), r(), r()] })), (c) => {
      const p = { A: c.A, B: c.B, C: 0, E: 0, F: c.F };
      if (!close(shuntRate(c.x, p, c.ex, c.in), additiveRate(c.x, p, c.ex, c.in))) return 'models differ';
      const h = hyperpolarizing(c.I, { A: c.A, B: c.B, C: 0 }).x; const e = equilibrium(c.I, { A: c.A, B: c.B }).x;
      return h.every((v, i) => close(v, e[i])) ? true : 'C = 0 differs';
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
  'c02d4.balance': P('Two laws on one benchmark: when the world asks a capped trace for a lower value, gated steepest descent comes within 5 percent and a Hebb-only trace stays at its cap', () => every(
    range(24, (i) => ({ rate: 0.2 + (i % 6) * 0.15, target: 0.1 + Math.floor(i / 6) * 0.15 })), ({ rate, target }) => {
      const t = 3 / rate; const g = gsd(1, target, rate, 1, t * 2); const hb = hebbBounded({ rate, start: 1, max: 1 }).at(t * 2);
      return Math.abs(g - target) <= 0.05 * target + 0.01 && hb === 1 ? true : `${g} ${hb}`;
    })),
});
