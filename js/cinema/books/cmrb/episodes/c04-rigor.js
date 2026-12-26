/**
 * Film c04 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof
 * runs the same js/core/cmrb functions the film draws with (./c04-values.js, ./c04-sets.js) over twenty or more cases.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as gate from '../../../../core/cmrb/gate.js';
import * as dipole from '../../../../core/cmrb/dipole.js';
import { surprise, dining, blocking, choose } from '../../../../core/cmrb/c04-learning.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;

export const PROOFS = Object.freeze({
  'c04.twin-cisterns': P('The cistern level is the transmitter: run from full under a constant signal S, the exact RK4 run settles at y* = AB/(A + S); y* falls as S grows while the wheel\'s output T* = S·y* rises.',
    () => every(grid([0, 0.5, 1, 2, 3, 5], [[1, 1], [0.5, 2], [2, 0.7], [1, 3]]), ([S, [A, B]]) => {
      const T = Math.ceil(16 / (A + S)); const run = gate.trajectory([[0, S]], { A, B, dt: 0.002, T, y0: B });
      const end = run.y[run.y.length - 1]; const st = gate.steady(S, { A, B });
      if (!near(end, st.y, 1e-5)) return `run ends at ${end}, steady ${st.y}`;
      const more = gate.steady(S + 0.5, { A, B });
      if (!(more.y < st.y && more.T > st.T)) return 'y* must fall and T* rise with S';
      return true;
    })),
  'c04.twin-cisterns-opponent': P('Two gated channels pushing one beam: simulated, the net output just before J ends is ON = A²B·J/((A+I)(A+I+J)), just after it is minus the rebound AB·I·J/((A+I)(A+I+J)), and rebound/ON = I/A.',
    () => every(grid([0.25, 0.5, 1, 2], [0.5, 1, 2], [1, 2]), ([I, J, A]) => {
      const B = 1; const off = Math.ceil(30 / A); const dt = 0.002;
      const run = dipole.simulate({ I: [[0, I]], J: [[0, J], [off, 0]] }, { A, B, dt, T: off + 1 });
      const k = Math.round(off / dt);
      const on = (A * A * B * J) / ((A + I) * (A + I + J)); const reb = (A * B * I * J) / ((A + I) * (A + I + J));
      if (!near(run.net[k - 1], on, 1e-6)) return `ON ${run.net[k - 1]} against ${on}`;
      if (!near(run.net[k], -reb, 1e-9)) return `rebound ${-run.net[k]} against ${reb}`;
      const st = dipole.steady({ I, J, A, B });
      if (!near(st.rebound / st.on, I / A, 1e-12)) return 'ratio is not I/A';
      return true;
    })),
  'c04.relief': P('The balance tips by the dipole\'s net output: run by RK4 (shock J switched on after rest, held, then off), the net output is positive while the shock lasts and equals the closed form ON; just after offset it swings past level to the relief AB·I·J/((A + I)(A + I + J)) only if the tonic arousal I > 0 (with I = 0 it stays exactly level); the relief follows e^{−(A + I)t} at t = 1/(A + I) and is under 1% of itself, still positive, after 5/(A + I).',
    () => every(grid([0, 0.25, 0.5, 1, 2], [0.5, 1, 2], [[1, 1], [2, 0.5]]), ([I, J, [A, B]]) => {
      const dt = 0.002; const off = Math.ceil(30 / A) + 1; const t1 = Math.round(1 / (A + I) / dt); const t5 = Math.round(5 / (A + I) / dt);
      const run = dipole.simulate({ I: [[0, I]], J: [[0, 0], [1, J], [off, 0]] }, { A, B, dt, T: off + (t5 + 2) * dt });
      const k = Math.round(off / dt); const den = (A + I) * (A + I + J);
      if (!(run.net[k - 1] > 0) || !near(run.net[k - 1], (A * A * B * J) / den, 1e-6)) return `fear ${run.net[k - 1]} while the shock lasts`;
      const relief = -run.net[k];
      if (I === 0) return Math.abs(relief) < 1e-12 && Math.abs(run.net[k + t5]) < 1e-12 ? true : `a rebound without arousal: ${relief}`;
      if (!(relief > 0) || !near(relief, (A * B * I * J) / den, 1e-6)) return `relief ${relief}`;
      if (!near(-run.net[k + t1], relief * Math.exp(-(A + I) * t1 * dt), 1e-6)) return 'relief does not decay at A + I';
      const later = -run.net[k + t5];
      return (later < 0.01 * relief && later > 0) || `relief does not fade: ${later}`;
    })),
  'c04.blocking': P('Lantern brightness is the learned weight of our surprise rule: after a buzzer has learned a shock, a light added before the same shock stays dark (|w| < 0.01); a larger shock lights it (fear, w > 0), a smaller one gives it a relief weight (w < 0).',
    () => every(grid([1, 2], [0.2, 0.5, 1, 1.5, 2, 3], [0.3, 0.5]), ([first, ratio, rate]) => {
      const second = first * ratio; const b = blocking({ first, second, rate, n1: 40, n2: 40 });
      if (ratio === 1) return Math.abs(b.light) < 0.01 ? true : `not blocked: ${b.light}`;
      if (Math.sign(b.light) !== Math.sign(second - first)) return `wrong sign: ${b.light}`;
      if (!near(b.light, (second - first) / 2, 0.01)) return `light ${b.light}, expected half the change`;
      return true;
    })),
  'c04.bell-meal': P('The rod from bell to table is the learned weight: on the dining schedule (bell and wallpaper at each meal, wallpaper alone between meals) the bell ends above 0.9 and the wallpaper below 0.05, because only the bell predicts the meal.',
    () => every(grid([25, 40], [1, 2, 3], [0.2, 0.4, 0.6], [1, 0.5]), ([meals, empties, rate, outcome]) => {
      const trials = dining(meals, empties).map((t) => ({ ...t, outcome: t.outcome * outcome }));
      const w = surprise(trials, { rate }).weights;
      if (!(w.bell > 0.9 * outcome)) return `bell ${w.bell}`;
      if (!(Math.abs(w.wallpaper) < 0.05 * outcome)) return `wallpaper ${w.wallpaper}`;
      return true;
    })),
  'c04.inverted-u': P('With the threshold inside each channel, f(w) = [w − Γ]⁺, the response to a fixed key force peaks at I = Γ (searched on a 0.005 grid), the key needs J > [Γ − I]⁺ before any sound, and the slope just above it is A²B/(A + f(I))².',
    () => every(grid([0.25, 0.5, 1], [0.25, 0.5, 1], [[1, 1], [2, 0.5], [0.5, 2]]), ([G, J, [A, B]]) => {
      const p = { G, J, A, B }; let best = 0; let arg = 0;
      for (let I = 0; I <= 4 * G + 1e-9; I += 0.005) { const v = dipole.invertedU(p, I); if (v > best + 1e-12) { best = v; arg = I; } }
      if (!near(arg, G, 0.006)) return `peak at ${arg}, not at Γ = ${G}`;
      const f = dipole.threshold(G);
      for (const I of [0.5 * G, G, 2 * G]) {
        const th = dipole.invertedUThreshold(p, I); const on = (j) => dipole.steady({ I, J: j, f, A, B }).on;
        if (th > 0 && !(on(th * 0.98) === 0 && on(th * 1.02) > 0)) return `threshold ${th} at I = ${I}`;
        const h = 1e-6; const slope = (on(th + 2 * h) - on(th + h)) / h;
        if (!near(slope, dipole.invertedUSlope(p, I), 1e-3)) return `slope ${slope} at I = ${I}`;
      }
      return true;
    })),
  'c04.canals': P('The canal that passes the lock is the released behaviour: in the heterarchy the largest drive-plus-cue sum wins; in the hierarchy a stronger rival drive silences eating whatever the food cue; a channel with no cue releases nothing; multiplied, a zero drive scores zero.',
    () => every(grid([0, 0.2, 0.4, 0.8], [0, 0.5, 0.9], [0.3, 0.7], [0, 0.6]), ([ed, ec, md, mc]) => {
      const ch = [{ name: 'eat', drive: ed, cue: ec }, { name: 'mate', drive: md, cue: mc }];
      const het = choose(ch, { order: 'heterarchy' }); const hi = choose(ch, { order: 'hierarchy' });
      const sums = [ed + ec, md + mc]; const top = sums[0] >= sums[1] ? 'eat' : 'mate';
      if (het.winner !== top) return `heterarchy picks ${het.winner}`;
      if (md > ed && hi.released === 'eat') return 'hierarchy let eating through a stronger rival drive';
      for (const r of [het, hi]) if (r.released && ch.find((c) => c.name === r.released).cue === 0) return 'released with no cue';
      const mul = choose([{ name: 'eat', drive: 0, cue: ec }, ch[1]], { order: 'heterarchy', combine: 'multiply' });
      if (mul.scores[0] !== 0) return 'a zero drive scored when multiplied';
      return true;
    })),
});
