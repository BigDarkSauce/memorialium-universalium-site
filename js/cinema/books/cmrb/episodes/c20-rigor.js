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

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ISIS = [0.25, 0.4, 0.8, 1.6, 3];
let sites = null;
/** The 60 site runs, held here so that timing.js's small cache cannot evict them mid-proof. */
const SITES = () => (sites ??= rates().map((r) => site(r)));
/** Runs a list of checks, naming the failing one by index. */
const checks = (fns) => every(fns.map((f, i) => i), (i) => fns[i]());
const MORE = [0.3, 0.5, 0.6, 1.0, 1.2, 2.0, 2.5];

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
  'c20.watchdog': P('The leash holds exactly in the protected window: for ISIs 0.4, 0.6 and 0.8 s at eight moments each, the toy orienting system resets iff the moment lies outside the window found by interpolating where R crosses the needed level; each window contains the peak and the ISI, and windows widen with the ISI.',
    () => {
      const ws = [0.4, 0.6, 0.8].map((isi) => ({ isi, w: startWindow({ isi }) }));
      const pts = ws.flatMap(({ isi, w }) => [0.1, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.4].map((f) => [isi, w, f * isi]));
      const r = every(pts, ([isi, w, t]) => {
        const inside = t > w.start + 1e-3 && t < w.end - 1e-3; const outside = t < w.start - 1e-3 || t > w.end + 1e-3;
        if (!inside && !outside) return true; // on the edge itself: no claim
        const reset = w.at(t).reset;
        if (inside === reset) return `ISI ${isi}, t ${t}: reset ${reset} inside ${inside}`;
        return (w.start < w.peak && w.peak < w.end && w.start < isi && isi < w.end) || `window ${w.start}..${w.end} misses peak or ISI`;
      });
      if (!r.ok) return r;
      const widths = ws.map(({ w }) => w.end - w.start);
      return widths[0] < widths[1] && widths[1] < widths[2] ? r : { ok: false, cases: r.cases, fault: `widths ${widths}` };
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
  'c20d1.derivation-gated-2': P('The response is the sum of doubly gated signals: for ISIs 0.4 and 1.6 s at twelve moments each, the trained R equals Σ f(x_i) y_i z_i recomputed from each site\'s own run and its learned weight (24 cases, to 1e-9).',
    () => every(grid([0.4, 1.6], Array.from({ length: 12 }, (_, k) => 0.15 * (k + 1))), ([isi, t]) => {
      const run = train({ isis: [isi] }); const sum = SITES().reduce((acc, s, i) => acc + valueAt(s, 'g', t) * run.z[i], 0);
      return near(valueAt(run, 'R', t), sum, 1e-9) || `ISI ${isi}, t ${t}: ${valueAt(run, 'R', t)} vs ${sum}`;
    })),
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
  'c20d2.nstart-memory': P('The scaffold must stay until the mortar sets: our consolidation toy\'s closed form w(t) equals dw/dt = λ b h(t)(1 − w) integrated (RK4) at six times for four BDNF levels (24, to 1e-6); and a hippocampal lesion at any of 20 times spares the response iff it comes after the critical time.',
    () => {
      const a = grid([6, 12, 24, 48, 96, 336], [0.5, 1, 1.5, 2]).map(([t, b]) => () => {
        const lam = 0.02; const tau = 24; const w0 = 0.2;
        const h = (s) => (s / tau) * Math.exp(1 - s / tau);
        const steps = Math.round(t / 0.05); let w = w0; let s = 0; const dt = t / steps;
        for (let k = 0; k < steps; k++) { const g = (ss, ww) => lam * b * h(ss) * (1 - ww); const k1 = g(s, w); const k2 = g(s + dt / 2, w + (dt / 2) * k1); const k3 = g(s + dt / 2, w + (dt / 2) * k2); const k4 = g(s + dt, w + dt * k3); w += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); s += dt; }
        return near(consolidation({ t, b }).w, w, 1e-6) || `t ${t}, b ${b}: ${consolidation({ t, b }).w} vs ${w}`;
      });
      const crit = consolidation({ t: 0 }).critical;
      const les = Array.from({ length: 20 }, (_, k) => 4 * (k + 1)).map((tl) => () => (consolidation({ t: tl }).survivesLesion === (tl >= crit)) || `lesion at ${tl} h`);
      return checks([...a, ...les]);
    }),
  'c20d2.bdnf-endogenous': P('More BDNF, faster and stronger consolidation, and too little none: for 20 BDNF levels (0.3 to 2.2) the final weight rises with the level, the critical lesion time falls (or is never, when the final weight stays under threshold), and consolidation succeeds iff the final weight exceeds 0.6.',
    () => {
      const bs = Array.from({ length: 20 }, (_, k) => 0.3 + 0.1 * k); const c = bs.map((b) => consolidation({ t: 0, b }));
      return every(bs.map((b, k) => k), (k) => {
        if ((c[k].wFinal > 0.6) !== Number.isFinite(c[k].critical)) return `b ${bs[k]}: final ${c[k].wFinal}, critical ${c[k].critical}`;
        if (k === 0) return true;
        if (!(c[k].wFinal > c[k - 1].wFinal)) return `final weight falls at ${bs[k]}`;
        return !(Number.isFinite(c[k - 1].critical) && c[k].critical >= c[k - 1].critical) || `critical time rises at ${bs[k]}`;
      });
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
  'c20d3.ancient-calcium': P('Recruiting more units grades the signal: for 1 to 20 calcium units the summed peak grows with every unit added, never exceeds the number of units, and equals the units\' pulses summed directly at its own time.',
    () => every(Array.from({ length: 20 }, (_, k) => k + 1), (m) => {
      const c = calciumWave({ m }); const direct = Array.from({ length: m }, (_, j) => c.unit(c.at - j * 0.1)).reduce((a, b) => a + b, 0);
      if (!near(direct, c.peak, 1e-9)) return `m ${m}: ${direct} vs ${c.peak}`;
      if (c.peak > m + 1e-12) return `m ${m}: peak ${c.peak}`;
      return m === 1 || c.peak > calciumWave({ m: m - 1 }).peak || `m ${m}: no gain`;
    })),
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
  'c20d4.tonic-go': P('Arousal makes the pacemaker cycle and sets its pace: for ten arousal levels from 0.12 to 0.6 our gated pacemaker cycles, each period shorter than the last (19 checks); with no arousal, with gates that recover too fast (ε = 0.1) or with strong light on ON (L = 0.2) it does not cycle (3 controls).',
    () => {
      const Is = Array.from({ length: 10 }, (_, k) => 0.12 + (0.48 * k) / 9); const per = Is.map((I) => pacemaker({ I }).period);
      const cyc = Is.map((I, k) => () => (Number.isFinite(per[k]) && (k === 0 || per[k] < per[k - 1])) || `I ${I}: period ${per[k]}`);
      const ctl = [{ I: 0 }, { eps: 0.1 }, { L: 0.2 }].map((o) => () => !Number.isFinite(pacemaker(o).period) || `${JSON.stringify(o)} cycles`);
      const exist = Is.slice(1).map((I, k) => () => per[k + 1] > 0 || `I ${I}`);
      return checks([...cyc, ...exist, ...ctl]);
    }),
  'c20d4.gate-levers': P('GO lifts, STOP drops, an enlarged accumbens jams: over every combination of direct activity (0, 0.5, 1), indirect activity (0, 1), D1 and D2 boosts (0, 0.5) and accumbens inhibition (0, 0.8), 48 in all, more GO or more D1 never closes an open gate, adding STOP never opens a closed one, and extra accumbens inhibition never closes an open one.',
    () => {
      let cases = 0;
      for (const [d, i, d1, d2, a] of grid([0, 0.5, 1], [0, 1], [0, 0.5], [0, 0.5], [0, 0.8])) {
        cases += 1; const o = pathways({ d, i, d1, d2, a }).open;
        if (o && d < 1 && !pathways({ d: d + 0.5, i, d1, d2, a }).open) return { ok: false, cases, fault: `more GO closed ${[d, i, d1, d2, a]}` };
        if (o && !pathways({ d, i, d1: d1 + 0.5, d2, a }).open) return { ok: false, cases, fault: `more D1 closed ${[d, i, d1, d2, a]}` };
        if (!o && i === 0 && pathways({ d, i: 1, d1, d2, a }).open) return { ok: false, cases, fault: `STOP opened ${[d, i, d1, d2, a]}` };
        if (o && a === 0 && !pathways({ d, i, d1, d2, a: 0.8 }).open) return { ok: false, cases, fault: `accumbens closed ${[d, i, d1, d2, a]}` };
      }
      return { ok: true, cases };
    }, { cases: 48, domain: 'direct 0, 0.5, 1 × indirect 0, 1 × D1 0, 0.5 × D2 0, 0.5 × accumbens 0, 0.8' }),
  'c20d4.imitation-learning': P('Joint attention arrives on a predictable trial: for 24 learning rates and thresholds the CRIB toy\'s first look-ahead trial equals the least k with (1 − ε)^k < 1 − θ, from the closed form z_k = 1 − (1 − ε)^k.',
    () => every(grid([0.05, 0.1, 0.2, 0.3, 0.5, 0.7], [0.5, 0.7, 0.8, 0.95]), ([eps, theta]) => {
      let k = 1; while ((1 - eps) ** k >= 1 - theta) k++;
      return crib({ eps, theta }).trials === k || `eps ${eps}, θ ${theta}: ${crib({ eps, theta }).trials} vs ${k}`;
    })),
});
void PARAMS;
