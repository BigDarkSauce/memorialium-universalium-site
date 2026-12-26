/**
 * Station c20 (book cmrb): the proofs of its casts, for the film and its four dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with (timing, c20-gates) over twenty or more
 * cases that could fail, or over a declared exhaustive domain: a closed form against a step-by-step RK4 run, a sum recomputed
 * from its parts, or a direction the film shows checked at every point of a stated grid, with a negative control where a
 * property could hold trivially.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import {
  rates, site, spectrum, train, valueAt, heldStep, gateSteady, zAfterPulse, peakCondition, startWindow, sncFilter,
  consolidation, pacemaker, PARAMS,
} from '../../../../core/cmrb/timing.js';
import { cerebellum, staircase, pathways, calciumWave, crib, heldStepRK4, gateRK4, zRK4 } from '../../../../core/cmrb/c20-gates.js';
import { rk4 } from '../../../../core/cmrb/signal.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ISIS = [0.25, 0.4, 0.8, 1.6, 3];
let sites = null;
/** The 60 site runs, held here so that timing.js's small cache cannot evict them mid-proof. */
const SITES = () => (sites ??= rates().map((r) => site(r)));
/** Runs a list of checks, naming the failing one by index. */
const checks = (fns) => every(fns.map((f, i) => i), (i) => fns[i]());
const MORE = [0.3, 0.5, 0.6, 1.0, 1.2, 2.0, 2.5];
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The consolidation law dw/dt = λ b h(t)(1 − w), h(t) = (t/τ)e^{1 − t/τ}, integrated by RK4 (step 0.05 h) from w0 = 0.2 to t. */
function wConsolPath(t, b, { lam = 0.02, tau = 24, w0 = 0.2 } = {}) {
  const steps = Math.max(1, Math.round(t / 0.05)); const dt = t / steps; const w = new Float64Array(steps + 1); w[0] = w0;
  const g = (s, x) => lam * b * (s / tau) * Math.exp(1 - s / tau) * (1 - x); let v = w0; let s = 0;
  for (let k = 0; k < steps; k++) { const k1 = g(s, v); const k2 = g(s + dt / 2, v + (dt / 2) * k1); const k3 = g(s + dt / 2, v + (dt / 2) * k2); const k4 = g(s + dt, v + dt * k3); v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); s += dt; w[k + 1] = v; }
  return { w, dt };
}
const wConsol = (t, b) => wConsolPath(t, b).w.at(-1);

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c20 -------------------------------------------------
  'c20.ripples': P('The population bridges what no member can: at each of 30 moments from 0.1 to 3.0 s after the cue, at least one of the 60 sites carries a gated signal f(x)·y above a quarter of its own peak; and (a control that could fail the other way) a single site, rate 1 per s, does so at fewer than a third of those moments.',
    () => {
      const sp = SITES(); const one = site(1);
      const ts = Array.from({ length: 30 }, (_, k) => 0.1 * (k + 1));
      const r = every(ts, (t) => sp.some((s) => valueAt(s, 'g', t) > 0.25 * s.amp) || `no site active at ${t}`);
      if (!r.ok) return r;
      const lone = ts.filter((t) => valueAt(one, 'g', t) > 0.25 * one.amp).length;
      return lone < 10 ? r : { ok: false, cases: r.cases, fault: `one site covers ${lone} moments` };
    }),
  'c20.missing-plank': P('The timed bridge spans the gap: for five ISIs (0.25 to 3 s) at five moments from half the ISI to 0.9 of it, the trained response R stays above 8 % of its peak and rises from one moment to the next, so the US finds the resonance still carried.',
    () => every(grid(ISIS, [0.5, 0.6, 0.7, 0.8, 0.9]), ([isi, fr]) => {
      const run = train({ isis: [isi] }); const v = valueAt(run, 'R', fr * isi);
      if (!(v > 0.08 * run.amp)) return `R(${fr}·ISI) = ${v} below 8 % of ${run.amp}`;
      return fr === 0.5 || v > valueAt(run, 'R', (fr - 0.1) * isi) || `R falls before ${fr}·ISI`;
    })),
  'c20.graded-hourglasses': P('Slower is later, wider and lower, site by site, and the trained sum keeps time: over all 59 adjacent pairs of the 60-site spectrum the slower site peaks later, with a wider and lower gated signal; and for five ISIs (0.25 to 3 s) the trained sum peaks within 10 % of the ISI with widths growing with the ISI.',
    () => {
      const sp = spectrum();
      const pairs = Array.from({ length: 59 }, (_, i) => () => {
        const a = sp[i]; const b = sp[i + 1];
        return (a.peak > b.peak && a.fwhm > b.fwhm && a.amp < b.amp) || `sites ${i}, ${i + 1}: ${a.peak}/${b.peak}, ${a.fwhm}/${b.fwhm}, ${a.amp}/${b.amp}`;
      });
      const web = ISIS.map((isi, k) => () => {
        const t = train({ isis: [isi] });
        if (Math.abs(t.peak - isi) > 0.1 * isi) return `ISI ${isi}: peak ${t.peak}`;
        return k === 0 || t.fwhm > train({ isis: [ISIS[k - 1]] }).fwhm || `width does not grow at ${isi}`;
      });
      return checks([...pairs, ...web]);
    }),
  'c20.watchdog': P('The leash holds exactly in the protected window: for seven ISIs from 0.25 to 0.8 s (the film\'s is 0.8), the toy orienting system (timing.js startWindow) never resets at any of 200 moments inside the window found by interpolating where R crosses the needed level, and does reset 10 ms before it (where it starts after 10 ms) and 10 ms after it (7 cases); each window contains the ISI and the peak (7); and each is wider than the one for the ISI before (6). (From an ISI of 0.9 s the fast sites\' early bump adds a second, short window before the main one; timing.js reports it apart, and those ISIs are left to its own test.) Negative control: the 0.4 s window does not contain an ISI of 0.8 s, which the containment check catches.',
    () => {
      const xs = [0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]; const ws = xs.map((isi) => startWindow({ isi }));
      const holds = (w) => Array.from({ length: 200 }, (_, k) => w.start + ((w.end - w.start) * (k + 0.5)) / 200).every((t) => !w.at(t).reset)
        && (w.start < 0.01 || w.at(w.start - 0.01).reset) && w.at(w.end + 0.01).reset;
      const contains = (w, isi) => w.start < isi && isi < w.end && w.start < w.peak && w.peak < w.end;
      const cs = [
        ...xs.map((isi, k) => () => holds(ws[k]) || `ISI ${isi}: the leash slips inside ${ws[k].start}..${ws[k].end} or holds outside it`),
        ...xs.map((isi, k) => () => contains(ws[k], isi) || `ISI ${isi}: window ${ws[k].start}..${ws[k].end} misses the ISI or the peak`),
        ...xs.slice(1).map((isi, k) => () => ws[k + 1].end - ws[k + 1].start > ws[k].end - ws[k].start || `the window narrows at ${isi}`),
      ];
      return control(checks(cs), () => !contains(ws[2], 0.8), 'a short window passed for a long ISI');
    }),
  'c20.tide-gate': P('One signal there all along and largest at the end: for five ISIs the trained R rises at each of ten moments from half the ISI to its peak and falls at each of ten moments from the peak to twice the ISI (100 checks).',
    () => every(grid(ISIS, Array.from({ length: 10 }, (_, k) => k + 1), [0, 1]), ([isi, k, side]) => {
      const run = train({ isis: [isi] }); const a = side === 0 ? 0.5 * isi : run.peak; const b = side === 0 ? run.peak : 2 * isi;
      const t1 = a + ((b - a) * (k - 1)) / 10; const t2 = a + ((b - a) * k) / 10;
      const d = valueAt(run, 'R', t2) - valueAt(run, 'R', t1);
      return (side === 0 ? d > 0 : d < 0) || `ISI ${isi}: R ${side ? 'rises' : 'falls'} between ${t1} and ${t2}`;
    })),
  'c20.archer': P('Read-out is timed downstream: for twelve ISIs (0.25 to 3 s) the toy cerebellar gate releases the nuclei near the ISI (peak within 15 %, onset after 60 % of the ISI), and with the cerebellar cortex removed the same nuclei respond within 0.05 s of the cue (24 checks).',
    () => every(grid([...ISIS, ...MORE], [0, 1]), ([isi, abl]) => {
      if (abl) { const c = cerebellum({ isi, ablated: true }); return c.onset < 0.05 || `ablated onset ${c.onset} at ${isi}`; }
      const c = cerebellum({ isi });
      return (Math.abs(c.peak - isi) <= 0.15 * isi && c.onset > 0.6 * isi) || `ISI ${isi}: onset ${c.onset}, peak ${c.peak}`;
    })),
  'c20.sluice-blocks': P('The teaching stream wears the blocks swollen at the US: for twelve ISIs (36 checks) the most depressed site (largest learned weight) has its own gated peak within a factor 1.6 of the ISI, and the weights fall away on both sides of it (ten sites below and ten above, each smaller than its neighbour nearer the best).',
    () => every(grid([...ISIS, ...MORE], ['peak', 'below', 'above']), ([isi, part]) => {
      const t = train({ isis: [isi] }); const z = t.z; let b = 0; z.forEach((v, i) => { if (v > z[b]) b = i; });
      if (part === 'peak') { const pk = site(t.rates[b]).peak; return (pk < 1.6 * isi && pk > isi / 1.6) || `best site peaks at ${pk} for ISI ${isi}`; }
      for (let k = 1; k <= 10; k++) {
        if (part === 'below' && b - k >= 0 && !(z[b - k] < z[b - k + 1])) return `weights rise again below the best at ${isi}`;
        if (part === 'above' && b + k < z.length && !(z[b + k] < z[b + k - 1])) return `weights rise again above the best at ${isi}`;
      }
      return true;
    })),

  // ------------------------------------------------------------- dive c20d1 ------------------------------------------------
  'c20d1.derivation-step-1': P('The held-step solution x(t) = I/(A + BI)·(1 − e^{−r(A + BI)t}) equals the activation law integrated step by step (RK4) for five rates and five times (25 cases, to 1e-8), for A = B = I = 1 and for A = 2, B = 0.5, I = 1.5.',
    () => every(grid([0.08, 0.3, 1, 3, 6], [0.1, 0.25, 0.5, 1, 2]), ([r, t]) => {
      for (const p of [{ A: 1, B: 1, I: 1 }, { A: 2, B: 0.5, I: 1.5 }]) {
        const a = heldStep(t, r, p).x; const b = heldStepRK4(t, r, p);
        if (!near(a, b, 1e-8)) return `r ${r}, t ${t}: ${a} vs ${b}`;
      }
      return true;
    })),
  'c20d1.derivation-step-2': P('The gate settles where accumulation meets depletion: y* = C/(C + D f) equals the gate law integrated to rest (RK4) for five signals and four pairs (C, D), 20 cases; a larger signal always settles lower.',
    () => every(grid([0.01, 0.05, 0.2, 0.5, 0.9], [[0.01, 40], [0.05, 4], [0.1, 10], [0.02, 20]]), ([f, [C, D]]) => {
      const y = gateSteady(f, C, D).y; const z = gateRK4(f, { C, D, T: 400, dt: 0.01 });
      if (!near(y, z, 1e-6)) return `f ${f}, C ${C}, D ${D}: ${y} vs ${z}`;
      return gateSteady(f * 1.5, C, D).y < y || 'a larger signal did not settle lower';
    })),
  'c20d1.derivation-step-3': P('The peak of a gated signal comes where f′ = D f²: for 20 sites (every third rate) at the simulated peak of f·y the exact derivative d(fy)/dt is under 2 % of f′y and f′ is within 6 % of D f²; at half the peak time (a control) f′ exceeds D f² severalfold.',
    () => every(Array.from({ length: 20 }, (_, k) => rates()[3 * k]), (r) => {
      const s = site(r); const pc = peakCondition(r, s.peak); const y = valueAt(s, 'y', s.peak);
      if (!(Math.abs(pc.dfy) < 0.02 * pc.fPrime * y)) return `r ${r}: d(fy)/dt ${pc.dfy} vs f'y ${pc.fPrime * y}`;
      if (!(Math.abs(pc.fPrime - pc.Df2) < 0.06 * pc.fPrime)) return `r ${r}: f' ${pc.fPrime} vs Df² ${pc.Df2}`;
      const h = peakCondition(r, s.peak / 2); return h.fPrime > 3 * h.Df2 || `r ${r}: at half time f' ${h.fPrime}, Df² ${h.Df2}`;
    })),
  'c20d1.derivation-gated-1': P('Gated steepest descent over one US pulse: the exact z = I_US + (z0 − I_US)e^{−E g dur} equals the law integrated (RK4) for five sampling signals, five durations (25 cases, to 1e-8); and with habituation removed (D = 0, a control) the trained response is nil.',
    () => {
      const r = every(grid([0.02, 0.1, 0.2, 0.5, 1], [0.01, 0.05, 0.1, 0.2, 0.5]), ([g, d]) => near(zAfterPulse(g, d), zRK4(g, d), 1e-8) || `g ${g}, dur ${d}`);
      if (!r.ok) return r;
      return train({ isis: [0.8], D: 0 }).amp < 1e-6 ? r : { ok: false, cases: r.cases, fault: 'D = 0 still learned' };
    }),
  'c20d1.derivation-gated-2': P('The response is the sum of doubly gated signals: for ISIs 0.4 and 1.6 s at twelve moments each (24 cases), the trained R equals Σ f(x_i) y_i z_i rebuilt from each site\'s gated signal with the weights z_i learned by a separate integration of dz/dt = E·g·(U − z) over the five training trials (RK4 with g interpolated linearly inside each step, not the stage values train uses), to 2·10⁻⁴ of the peak. Negative control: weights learned over four trials instead of five give another R, which the check catches.',
    () => {
      const zOwn = (isi, trials) => SITES().map((s) => {
        const g = s.g; const dt = PARAMS.dt; const k0 = Math.round(isi / dt); const k1 = k0 + Math.round(PARAMS.usDur / dt);
        const U = (m) => (m >= 2 * k0 && m < 2 * k1 ? PARAMS.Ius : 0); const f = (gg, u, z) => PARAMS.E * gg * (u - z); let z = 0;
        for (let tr = 0; tr < trials; tr++) for (let k = 0; k < g.length - 1; k++) {
          const ga = g[k]; const gb = g[k + 1]; const gm = (ga + gb) / 2;
          const a1 = f(ga, U(2 * k), z); const a2 = f(gm, U(2 * k + 1), z + (dt / 2) * a1); const a3 = f(gm, U(2 * k + 1), z + (dt / 2) * a2); const a4 = f(gb, U(2 * k + 2), z + dt * a3);
          z += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
        }
        return z;
      });
      const Z = { 0.4: zOwn(0.4, PARAMS.trials), 1.6: zOwn(1.6, PARAMS.trials) };
      const R = (isi, t, z) => SITES().reduce((acc, s, i) => acc + valueAt(s, 'g', t) * z[i], 0);
      const r = every(grid([0.4, 1.6], Array.from({ length: 12 }, (_, k) => 0.15 * (k + 1))), ([isi, t]) => {
        const run = train({ isis: [isi] }); const mine = R(isi, t, Z[isi]);
        return near(valueAt(run, 'R', t), mine, 2e-4 * run.amp) || `ISI ${isi}, t ${t}: ${valueAt(run, 'R', t)} vs ${mine}`;
      });
      return control(r, () => { const run = train({ isis: [0.4] }); const z4 = zOwn(0.4, PARAMS.trials - 1); return !near(valueAt(run, 'R', 0.4), R(0.4, 0.4, z4), 2e-4 * run.amp); }, 'four trials matched five');
    }),
  'c20d1.derivation-gated-3': P('Amplitude is an inverted U and the lip sets the range: over eight ISIs (0.05 to 3 s) the learned height rises to one maximum then falls (7 comparisons); for six ISIs from 0.8 s a steep lip (n = 8) peaks within 10 % of the ISI while a shallow one (n = 1) never does (12); n = 2 moves its peak past half of 0.8 s but collapses before 0.2 s at 1.6 s (2).',
    () => {
      const xs = [0.05, 0.1, 0.15, 0.25, 0.4, 0.8, 1.6, 3]; const amp = xs.map((isi) => train({ isis: [isi] }).amp);
      const top = amp.indexOf(Math.max(...amp));
      const shape = xs.slice(1).map((_, k) => () => ((k + 1 <= top ? amp[k + 1] > amp[k] : amp[k + 1] < amp[k]) || `height order at ${xs[k + 1]}`));
      const lips = grid([0.8, 1.0, 1.2, 1.6, 2.0, 3], [8, 1]).map(([isi, n]) => () => {
        const t = train({ isis: [isi], n }); const ok = Math.abs(t.peak - isi) <= 0.1 * isi;
        return ok === (n === 8) || `n ${n}, ISI ${isi}: peak ${t.peak}`;
      });
      const two = [() => train({ isis: [0.8], n: 2 }).peak > 0.4 || 'n 2 collapses at 0.8', () => train({ isis: [1.6], n: 2 }).peak < 0.2 || 'n 2 still times 1.6'];
      return checks([...shape, ...lips, ...two]);
    }),

  // ------------------------------------------------------------- dive c20d2 ------------------------------------------------
  'c20d2.episodic-memory': P('Graded marks, like hour marks or chain links: over all 59 adjacent pairs of the spectrum the slower site\'s peak comes later, and its peak time times its rate (the mark in its own units) stays between 0.25 and 0.5.',
    () => { const sp = spectrum(); return every(Array.from({ length: 59 }, (_, i) => i), (i) => (sp[i].peak > sp[i + 1].peak && sp[i].peak * sp[i].r > 0.25 && sp[i].peak * sp[i].r < 0.5) || `site ${i}`); }),
  'c20d2.nstart-memory': P('The scaffold must stay until the mortar sets: our consolidation toy\'s closed form w(t) equals dw/dt = λ b h(t)(1 − w) integrated (RK4) at six times for four BDNF levels (24, to 1e-6); and for a hippocampal lesion at any of 20 times, the response survives in the toy exactly when the integrated weight at the lesion has reached θ = 0.6, which is exactly when the lesion comes after the critical time (20).',
    () => {
      const a = grid([6, 12, 24, 48, 96, 336], [0.5, 1, 1.5, 2]).map(([t, b]) => () => near(consolidation({ t, b }).w, wConsol(t, b), 1e-6) || `t ${t}, b ${b}: ${consolidation({ t, b }).w} vs ${wConsol(t, b)}`);
      const crit = consolidation({ t: 0 }).critical;
      const les = Array.from({ length: 20 }, (_, k) => 4 * (k + 1)).map((tl) => () => {
        const lives = wConsol(tl, 1) >= 0.6;
        return (consolidation({ t: tl }).survivesLesion === lives && lives === (tl >= crit)) || `lesion at ${tl} h: integrated w ${wConsol(tl, 1)}, critical ${crit}`;
      });
      return checks([...a, ...les]);
    }),
  'c20d2.bdnf-endogenous': P('More BDNF, faster and stronger consolidation, and too little none: for 20 BDNF levels (0.3 to 2.2), the consolidation law integrated by RK4 over 20 days gives the toy\'s final weight to 10⁻⁶ and its critical lesion time (where the integrated weight first reaches 0.6) to 0.01 h, or none when it never does; on the integrated runs the final weight rises with the level, the critical time falls, and consolidation succeeds exactly when the final weight exceeds 0.6. Negative control: a run stopped at 48 h is not the final weight, which the check catches.',
    () => {
      const bs = Array.from({ length: 20 }, (_, k) => 0.3 + 0.1 * k);
      const runs = bs.map((b) => { const path = wConsolPath(480, b); let tc = Infinity; for (let k = 1; k < path.w.length; k++) if (path.w[k] >= 0.6) { tc = (k - 1 + (0.6 - path.w[k - 1]) / (path.w[k] - path.w[k - 1])) * path.dt; break; } return { wf: path.w.at(-1), tc }; });
      const r = every(bs.map((b, k) => k), (k) => {
        const c = consolidation({ t: 0, b: bs[k] }); const m = runs[k];
        if (!near(c.wFinal, m.wf, 1e-6)) return `b ${bs[k]}: final ${c.wFinal} vs RK4 ${m.wf}`;
        if (Number.isFinite(c.critical) !== Number.isFinite(m.tc) || (Number.isFinite(m.tc) && !near(c.critical, m.tc, 0.01))) return `b ${bs[k]}: critical ${c.critical} vs RK4 ${m.tc}`;
        if ((m.wf > 0.6) !== Number.isFinite(m.tc)) return `b ${bs[k]}: success does not follow the final weight`;
        if (k === 0) return true;
        if (!(m.wf > runs[k - 1].wf)) return `final weight falls at ${bs[k]}`;
        return !(Number.isFinite(runs[k - 1].tc) && m.tc >= runs[k - 1].tc) || `critical time rises at ${bs[k]}`;
      });
      return control(r, () => !near(consolidation({ t: 0, b: 1 }).wFinal, wConsol(48, 1), 1e-6), 'a 48 h run passed as final');
    }),

  // ------------------------------------------------------------- dive c20d3 ------------------------------------------------
  'c20d3.snc-reward-1': P('A burst teaches its own cancellation: in our SNc toy over 40 pairings the net excitation around the reward shrinks on every trial (39 comparisons) yet stays positive.',
    () => { const r = sncFilter([{ trials: 40, mag: 1 }])[0]; return every(r.slice(1).map((x, k) => [r[k].net, x.net]), ([a, b]) => (b < a && b > 0) || `${a} -> ${b}`); }),
  'c20d3.snc-reward-2': P('Bigger than expected bursts, smaller dips: after 40 pairings at magnitude 1, probes at 20 magnitudes from 0 to 2 (skipping 1) give a net deviation that increases with the magnitude, of the sign of (magnitude − 1) wherever the two differ by 0.2 or more (near 1 the residue of unfinished learning, about +0.005, decides).',
    () => {
      const mags = Array.from({ length: 21 }, (_, k) => 0.1 * k).filter((m) => Math.abs(m - 1) > 1e-9);
      const res = sncFilter([{ trials: 40, mag: 1 }, ...mags.map((m) => ({ trials: 1, mag: m, learn: false }))]).slice(1).map((b) => b[0].net);
      return every(mags.map((m, k) => [m, k]), ([m, k]) => ((Math.abs(m - 1) < 0.2 - 1e-9 || Math.sign(res[k]) === Math.sign(m - 1)) && (k === 0 || res[k] > res[k - 1])) || `magnitude ${m}: net ${res[k]}`);
    }),
  'c20d3.ancient-calcium': P('Recruiting more units grades the signal: for 1 to 20 calcium units, the sampled peak of the summed wave is the true maximum of the continuous sum, found by bisection on its exact derivative Σ u′(t − j·s) within one sample of the sampled peak time, above it by no more than the curvature bound |S″|·dt²/8 (with margin 1.5) that sampling at dt = 1 ms allows; it grows with every unit added and stays under the bound 1 + τe/s that a unimodal unit of area τe allows. Negative control: a peak time 50 ms off has no root of the derivative within a sample, which the check catches.',
    () => {
      const tau = 0.15; const sp = 0.1; const dt = 0.001;
      const du = (x) => (x <= 0 ? 0 : (1 / tau) * Math.exp(1 - x / tau) * (1 - x / tau));
      const top = (m, at) => { // root of the exact derivative within one sample of `at`, or null
        const d = (t) => { let s = 0; for (let j = 0; j < m; j++) s += du(t - j * sp); return s; };
        let lo = at - dt; let hi = at + dt; if (!(d(lo) > 0 && d(hi) < 0)) return null;
        for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (d(mid) > 0) lo = mid; else hi = mid; }
        return (lo + hi) / 2;
      };
      const r = every(Array.from({ length: 20 }, (_, k) => k + 1), (m) => {
        const c = calciumWave({ m }); const t = top(m, c.at);
        if (t === null) return `m ${m}: no maximum of the continuous sum near ${c.at}`;
        const cont = Array.from({ length: m }, (_, j) => c.unit(t - j * sp)).reduce((a, b) => a + b, 0);
        let curv = 0; for (let j = 0; j < m; j++) { const x = t - j * sp; if (x > 0) curv += (1 / tau ** 2) * Math.exp(1 - x / tau) * (x / tau - 2); }
        if (!(cont >= c.peak - 1e-12 && cont - c.peak <= 1.5 * Math.abs(curv) * dt * dt / 8 + 1e-12)) return `m ${m}: sampled ${c.peak} vs continuous ${cont}`;
        if (!(c.peak < 1 + (tau * Math.E) / sp)) return `m ${m}: peak ${c.peak} above the bound`;
        return m === 1 || c.peak > calciumWave({ m: m - 1 }).peak || `m ${m}: no gain`;
      });
      return control(r, () => top(6, calciumWave({ m: 6 }).at + 0.05) === null, 'a misplaced peak passed');
    }),
  'c20d3.basal-ganglia': P('An open gate repeats the saccade: for 24 held inputs the tipping-bucket count from the closed form t* = −ln(1 − kθ/u)/k equals the count from stepping the charge law, none below u = kθ, and the count never falls as the input grows.',
    () => {
      const us = Array.from({ length: 24 }, (_, k) => 0.6 + 0.25 * k);
      return every(us.map((u, k) => [u, k]), ([u, k]) => {
        const s = staircase({ u, T: 1.2 });
        if (s.count !== s.countStep) return `u ${u}: ${s.count} vs ${s.countStep}`;
        if (u <= 1 && s.count !== 0) return `u ${u}: a saccade below threshold`;
        return k === 0 || s.count >= staircase({ u: us[k - 1], T: 1.2 }).count || `count falls at ${u}`;
      });
    }),

  // ------------------------------------------------------------- dive c20d4 ------------------------------------------------
  'c20d4.autism-fragile': P('Without the timed gate the response comes at once and stops tracking the interval: for twelve ISIs the ablated toy responds within 0.05 s whatever the ISI, while the intact one starts after 60 % of each ISI and later for every longer ISI (24 checks).',
    () => {
      const xs = [...ISIS, ...MORE].sort((a, b) => a - b);
      return every(grid(xs, [0, 1]), ([isi, abl]) => {
        if (abl) return cerebellum({ isi, ablated: true }).onset < 0.05 || `ablated at ${isi}`;
        const k = xs.indexOf(isi); const on = cerebellum({ isi }).onset;
        return (on > 0.6 * isi && (k === 0 || on > cerebellum({ isi: xs[k - 1] }).onset)) || `intact onset ${on} at ${isi}`;
      });
    }),
  'c20d4.tonic-go': P('Arousal makes the pacemaker cycle and sets its pace: for ten arousal levels from 0.12 to 0.6 our gated pacemaker cycles, each period shorter than the last (10 checks), and the period measured from the OFF cell taking over (x₂ rising through x₁) agrees with the one measured from ON onsets to 1 %, so it is one clean cycle (10); with no arousal, with gates that recover too fast (ε = 0.1) or with strong light on ON (L = 0.2) it does not cycle (3 controls).',
    () => {
      const Is = Array.from({ length: 10 }, (_, k) => 0.12 + (0.48 * k) / 9); const runs = Is.map((I) => pacemaker({ I })); const per = runs.map((p) => p.period);
      const offPeriod = (p) => { const c = []; for (let k = 1; k < p.x1.length; k++) if (p.x2[k - 1] <= p.x1[k - 1] && p.x2[k] > p.x1[k]) c.push(k * p.dt); const late = c.slice(2); return late.length >= 2 ? (late.at(-1) - late[0]) / (late.length - 1) : NaN; };
      const cyc = Is.map((I, k) => () => (Number.isFinite(per[k]) && (k === 0 || per[k] < per[k - 1])) || `I ${I}: period ${per[k]}`);
      const both = Is.map((I, k) => () => Math.abs(offPeriod(runs[k]) - per[k]) <= 0.01 * per[k] || `I ${I}: OFF period ${offPeriod(runs[k])} vs ON ${per[k]}`);
      const ctl = [{ I: 0 }, { eps: 0.1 }, { L: 0.2 }].map((o) => () => !Number.isFinite(pacemaker(o).period) || `${JSON.stringify(o)} cycles`);
      return checks([...cyc, ...both, ...ctl]);
    }),
  'c20d4.gate-levers': P('GO lifts, STOP drops, an enlarged accumbens jams: over every combination of direct activity (0, 0.5, 1), indirect activity (0, 1), D1 and D2 boosts (0, 0.5) and accumbens inhibition (0, 0.8), 48 in all, the pallidal and thalamic levels of the rate chain τ dv/dt = −v + [input]⁺ integrated by RK4 to rest equal c20-gates.js pathways to 10⁻⁹ and give the same gate; on them more GO or more D1 never closes an open gate, adding STOP never opens a closed one, and extra accumbens inhibition never closes an open one; and some combination that STOP shuts is held open by the enlarged accumbens (1). Negative control: a chain stopped after one time constant is not at rest, which the check catches.',
    () => {
      const chain = ({ d, i, d1 = 0, d2 = 0, a = 0 }, T = 40) => rk4((v, o) => {
        o[0] = -v[0] + Math.max(0, 1 - i * (1 - d2)); o[1] = -v[1] + Math.max(0, 1 - d * (1 + d1) + (1 - v[0]) - a); o[2] = -v[2] + Math.max(0, 1 - v[1]);
      }, [0, 0, 0], T / 4000, 4000);
      const open = (o) => { const th = chain(o)[2]; return Math.abs(th - 0.5) < 1e-9 ? pathways(o).open : th > 0.5; }; // on the edge itself, pathways decides
      const combos = grid([0, 0.5, 1], [0, 1], [0, 0.5], [0, 0.5], [0, 0.8]);
      const r = every(combos, ([d, i, d1, d2, a]) => {
        const o = { d, i, d1, d2, a }; const v = chain(o); const p = pathways(o);
        if (!near(v[0], p.GPe, 1e-9) || !near(v[1], p.GPi, 1e-9) || !near(v[2], p.thalamus, 1e-9)) return `chain ${v} vs ${p.GPe}, ${p.GPi}, ${p.thalamus}`;
        const op = open(o); if (op !== p.open) return 'gate';
        if (op && d < 1 && !open({ ...o, d: d + 0.5 })) return 'more GO closed it';
        if (op && !open({ ...o, d1: d1 + 0.5 })) return 'more D1 closed it';
        if (!op && i === 0 && open({ ...o, i: 1 })) return 'STOP opened it';
        return !(op && a === 0 && !open({ ...o, a: 0.8 })) || 'the accumbens closed it';
      });
      const jam = combos.some(([d, , d1, d2]) => !open({ d, i: 1, d1, d2, a: 0 }) && open({ d, i: 1, d1, d2, a: 0.8 }));
      const r2 = r.ok ? (jam ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: 'no accumbens jam' }) : r;
      return control(r2, () => !near(chain({ d: 1, i: 1 }, 1)[2], pathways({ d: 1, i: 1 }).thalamus, 1e-9), 'an unrested chain passed');
    }, { cases: 50, domain: 'direct 0, 0.5, 1 × indirect 0, 1 × D1 0, 0.5 × D2 0, 0.5 × accumbens 0, 0.8 (48), the accumbens jam, one negative control' }),
  'c20d4.imitation-learning': P('Joint attention arrives on a predictable trial: for 24 learning rates and thresholds the CRIB toy\'s first look-ahead trial equals the least k with (1 − ε)^k < 1 − θ, from the closed form z_k = 1 − (1 − ε)^k.',
    () => every(grid([0.05, 0.1, 0.2, 0.3, 0.5, 0.7], [0.5, 0.7, 0.8, 0.95]), ([eps, theta]) => {
      let k = 1; while ((1 - eps) ** k >= 1 - theta) k++;
      return crib({ eps, theta }).trials === k || `eps ${eps}, θ ${theta}: ${crib({ eps, theta }).trials} vs ${k}`;
    })),
});
void PARAMS;
