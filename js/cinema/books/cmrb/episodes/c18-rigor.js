/**
 * Station c18 (book cmrb): the proofs of its casts, for the film and its five dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with (cogem, gate, dipole, learn, c18-feeling) over
 * twenty or more cases that could fail: a closed form against an independent integration or a hand-solved condition, or a
 * direction the film shows, checked at every point of a stated grid.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { pairing, blockingRun, blockingShares, outstar, outstarSampling, gedanken, avalanche, polyvalent, readTeach, readCycle, extinction, STREAM } from '../../../../core/cmrb/cogem.js';
import { steady as gSteady, step as gStep, outputAt, trajectory, sampleAt } from '../../../../core/cmrb/gate.js';
import { steady, offsetRebound, jump, noveltyRebound, arousalStep, arousalStepPrinted, invertedU, simulate, linear, thresholdSquare } from '../../../../core/cmrb/dipole.js';
import { rk4 } from '../../../../core/cmrb/signal.js';
import { blockingEquilibrium, isiRun, unblocking, saturation, hysteresis, reconsolidate } from '../../../../core/cmrb/c18-feeling.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const all = (fs) => every(fs, (f) => f());

export const PROOFS_FILM = Object.freeze({
  'c18.hearth-house': P('The door opens only when loaf and glow meet: for 0 to 6 pairings, drives D 0, 0.25, 0.5, 1 and thresholds 1.1 to 1.3 (84 cases), the table fires on the bell alone exactly when 1 + z·w·D ≥ θ, computed apart from the closed form w = 1 − e^(−0.5n) and the incentive law stepped by hand; a sated drive never fires it, and the unpaired cue never does.',
    () => every(grid([0, 1, 2, 3, 4, 5, 6], [0, 0.25, 0.5, 1], [1.1, 1.2, 1.3]), ([n, D, th]) => {
      const p = pairing({ trials: n, D, theta: th });
      const w = 1 - Math.exp(-0.5 * n);
      let z = 0.3; for (let k = 0; k < n; k += 1) { const ov = 1 + z >= th ? 1 : 0; z = ov + (z - ov) * Math.exp(-0.5); }
      if (!near(p.w[0], w, 1e-12) || !near(p.z[0], z, 1e-12)) return `weights ${p.w[0]}, ${p.z[0]} vs ${w}, ${z}`;
      const fires = 1 + z * w * D >= th;
      if (p.fires[0] !== fires) return `fires ${p.fires[0]} vs ${fires}`;
      if (D === 0 && p.fires[0]) return 'a sated drive fires the table';
      return p.fires[1] ? 'the unpaired cue fires' : true;
    })),
  'c18.two-bridges': P('Both paths wear in and the unused one fades: for 1 to 8 pairings at rates 0.25, 0.5 and 0.75 (24 cases) the conditioned reinforcer weight equals 1 − e^(−λn) exactly, the incentive to the paired table grows with every pairing, the incentive to the silent table shrinks as 0.3·e^(−λn), and after pairing the bell alone lights the hearth to exactly that weight.',
    () => every(grid([1, 2, 3, 4, 5, 6, 7, 8], [0.25, 0.5, 0.75]), ([n, lam]) => {
      const p = pairing({ trials: n, lambda: lam }); const q = pairing({ trials: n - 1, lambda: lam });
      if (!near(p.w[0], 1 - Math.exp(-lam * n), 1e-12)) return 'w';
      if (!near(p.z[1], 0.3 * Math.exp(-lam * n), 1e-12)) return 'unused z';
      if (!(p.z[0] > q.z[0])) return 'incentive did not grow';
      return near(p.after.v, p.w[0], 1e-12) ? true : 'recall';
    })),
  'c18.lantern-back': P('The lantern blocks the rival: for incentive gains c 0 to 8 and weights w 0.5 to 1.5 (24 cases) the RK4 rest point of the blocking loop agrees with the quadratic c·w·x₁² + (3 − c·w)x₁ − 1 = 0 and x₂ = 1/(3 + c·w·x₁) to 10⁻⁴, and the rival is blocked (under 0.25) exactly when c·w·x₁ > 1.',
    () => every(grid([0, 0.5, 1, 2, 3, 4, 6, 8], [0.5, 1, 1.5]), ([c, w]) => {
      const r = blockingRun({ c, w }); const e = blockingEquilibrium({ c, w });
      if (!near(r.final[0], e.x1, 1e-4) || !near(r.final[1], e.x2, 1e-4)) return `RK4 ${r.final} vs ${e.x1}, ${e.x2}`;
      if (near(c * w * e.x1, 1, 1e-9)) return true;
      return r.blocked === (c * w * e.x1 > 1) ? true : `blocked ${r.blocked}`;
    })),
  'c18.village-bell': P('Equal novelty, opposite sign: for tonic I 1 to 3, shock J 1 to 3 and changes ΔJ 0.5 to 1.5 within J (24 cases), net ON just after the change equals f(new)·y₁ − I·y₂ with the old gates computed apart; a rise always adds fear, and a fall rebounds into relief exactly when ΔJ > J·A/(A + I).',
    () => every(grid([1, 2, 3], [1, 2, 3], [0.5, 1, 1.5]).filter(([, J, d]) => d <= J), ([I, J, dJ]) => {
      const u = unblocking({ I, J, dJ }); const y1 = 1 / (1 + I + J); const y2 = 1 / (1 + I);
      if (!near(u.up, (I + J + dJ) * y1 - I * y2, 1e-12) || !near(u.down, (I + J - dJ) * y1 - I * y2, 1e-12)) return 'net';
      if (!(u.up > 0)) return 'a rise did not add fear';
      if (near(dJ, u.reliefIf, 1e-12)) return true;
      return (u.down < 0) === (dJ > u.reliefIf) ? true : `down ${u.down} at ΔJ ${dJ}, edge ${u.reliefIf}`;
    })),
  'c18.fear-relief': P('The relief pan springs up and settles: for tonic I 0.5 to 2, shock J 1 or 2 and times 0.25 to 2 after offset (24 cases), an RK4 integration of both gates (dipole.js simulate) gives the OFF output A·B·f(I)[f(I+J) − f(I)]/((A + f(I))(A + f(I+J)))·e^(−(A + f(I))t) to 10⁻⁴, and OFF/ON = f(I)/A.',
    () => every(grid([0.5, 1, 2], [1, 2], [0.25, 0.5, 1, 2]), ([I, J, t]) => {
      const p = { I, J, A: 1, B: 1 }; const run = simulate({ I: [[0, I]], J: [[0, J], [1, 0]] }, { A: 1, B: 1, dt: 0.005, T: 4 });
      const off = sampleAt(run, 'off', 1 + t);
      if (!near(off, offsetRebound(t, p), 1e-4)) return `RK4 ${off} vs ${offsetRebound(t, p)}`;
      const s = steady(p); return near(s.rebound / s.on, I, 1e-12) ? true : 'ratio';
    })),
  'c18.tonic-dial': P('The inverted U peaks at the threshold: for thresholds Γ 0.5 to 1.5, phasic J 0.5 to 2 and recovery rates A 0.5 to 2 (27 cases), a scan of tonic I in steps of 0.005 finds the ON maximum at I = Γ, the rising branch equals A·B·f(I+J)/(A + f(I+J)) there, and the falling branch A²B·J/((A + I − Γ)(A + I − Γ + J)) one step past it.',
    () => every(grid([0.5, 1, 1.5], [0.5, 1, 2], [0.5, 1, 2]), ([G, J, A]) => {
      const p = { J, G, A, B: 1 }; let best = -1; let at = -1;
      for (let i = 0; i <= 1200; i += 1) { const I = i * 0.005; const v = invertedU(p, I); if (v > best + 1e-15) { best = v; at = I; } }
      if (!near(at, G, 1e-9)) return `peak at ${at}`;
      if (!near(best, (A * J) / (A + J), 1e-12)) return 'rising branch';
      const I2 = G + 0.005; return near(invertedU(p, I2), (A * A * J) / ((A + I2 - G) * (A + I2 - G + J)), 1e-12) ? true : 'falling branch';
    })),
});

import { PROOFS_DIVES } from './c18-rigor2.js';

export const PROOFS = Object.freeze({ ...PROOFS_FILM, ...PROOFS_DIVES });
