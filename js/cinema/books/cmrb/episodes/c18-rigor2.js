/**
 * Station c18 (book cmrb): the proofs of its five dives (see ./c18-rigor.js for the film's). Each runs the js/core/cmrb
 * functions the dives draw with over twenty or more cases that could fail, or over a declared exhaustive domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { pairing, blockingRun, blockingShares, outstar, outstarSampling, gedanken, avalanche, polyvalent, readTeach, readCycle, extinction, STREAM } from '../../../../core/cmrb/cogem.js';
import { steady as gSteady, yAt, trajectory, sampleAt } from '../../../../core/cmrb/gate.js';
import { steady, arousalStep, arousalStepPrinted, noveltyRebound, linear } from '../../../../core/cmrb/dipole.js';
import { rk4 } from '../../../../core/cmrb/signal.js';
import { blockingEquilibrium, isiRun, saturation, hysteresis, reconsolidate } from '../../../../core/cmrb/c18-feeling.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const all = (fs) => every(fs, (f) => f());

const D2 = {
  'c18d2.deriving-habituative-1': P('The cistern law is sound: for recovery A 0.5 to 2, ceilings B 0.5 or 1, signals S 0.5 to 3 and a start at the ceiling or empty (24 cases), an RK4 integration of dy/dt = A(B − y) − S·y agrees with the exact y* + (y0 − y*)e^(−(A+S)t) to 10⁻⁶ at t = 1, and the store stays between 0 and B.',
    () => every(grid([0.5, 1, 2], [0.5, 1], [0.5, 3], [0, 1]), ([A, B, S, full]) => {
      const y0 = full ? B : 0; const tr = trajectory([[0, S]], { A, B, dt: 0.01, T: 1, y0 });
      const exact = yAt(1, S, y0, { A, B }); const num = sampleAt(tr, 'y', 1);
      if (!near(num, exact, 1e-6)) return `RK4 ${num} vs ${exact}`;
      return [...tr.y].every((y) => y >= -1e-12 && y <= B + 1e-12) ? true : 'the store left [0, B]';
    })),
  'c18d2.deriving-habituative-2': P('The store falls, the output rises: for A 0.5 to 2, B 0.5 or 1 and S 0.1 to 3 (24 cases), y* solves (A + S)y = AB exactly, T* = S·y* rises when S grows by 0.1 while y* falls, the slope (T*(S + h) − T*(S))/h matches A²B/(A + S)² to 10⁻⁴, and T* stays under AB.',
    () => every(grid([0.5, 1, 2], [0.5, 1], [0.1, 0.5, 1, 3]), ([A, B, S]) => {
      const a = gSteady(S, { A, B }); const b = gSteady(S + 0.1, { A, B }); const h = 1e-6; const c = gSteady(S + h, { A, B });
      if (!near((A + S) * a.y, A * B, 1e-12)) return 'not the rest point';
      if (!(b.T > a.T && b.y < a.y)) return 'directions';
      if (!near((c.T - a.T) / h, (A * A * B) / (A + S) ** 2, 1e-4)) return 'slope';
      return a.T < A * B ? true : 'above AB';
    })),
  'c18d2.gated-dipole': P('The dipole algebra holds: for tonic I 0.5 to 3, phasic J 1 to 3 and linear signals of slope 1 or 2 (24 cases), ON computed from the two gates directly (f(I+J)y₁ − f(I)y₂) equals A²B[f(I+J) − f(I)]/((A + f(I))(A + f(I+J))), the rebound f(I)(y₂ − y₁) equals ABf(I)[f(I+J) − f(I)]/(same), and their ratio is f(I)/A.',
    () => every(grid([0.5, 1, 2, 3], [1, 2, 3], [1, 2]), ([I, J, C]) => {
      const f = linear(C); const A = 1; const B = 1; const s = steady({ I, J, f, A, B });
      const y1 = (A * B) / (A + f(I + J)); const y2 = (A * B) / (A + f(I)); const den = (A + f(I)) * (A + f(I + J));
      if (!near(s.on, f(I + J) * y1 - f(I) * y2, 1e-12) || !near(s.on, (A * A * B * (f(I + J) - f(I))) / den, 1e-12)) return 'ON';
      if (!near(s.rebound, f(I) * (y2 - y1), 1e-12) || !near(s.rebound, (A * B * f(I) * (f(I + J) - f(I))) / den, 1e-12)) return 'OFF';
      return near(s.rebound / s.on, f(I) / A, 1e-12) ? true : 'ratio';
    })),
  'c18d2.rebounds-arousal': P('A flood flips the rested side only past the recovery rate: for A 0.5 to 2, slopes C 1 or 2, J 1 or 4 and jumps ΔI 0.25 to 2 (48 cases), the rebound computed from the unmoved gates equals ABCJ(CΔI − A)/((A + CI)(A + C(I+J))) and is positive exactly when CΔI > A; and wherever a rebound exists the printed Fig 13.33 numerator gives a negative value, the slip.',
    () => every(grid([0.5, 1, 2], [1, 2], [1, 4], [0.25, 0.5, 1, 2]), ([A, C, J, dI]) => {
      const I = 1; const B = 1; const r = arousalStep({ I, J, dI, f: linear(C), A, B });
      if (!near(r, noveltyRebound({ I, J, dI, A, B, C }), 1e-12)) return `${r} vs closed form`;
      if (near(C * dI, A, 1e-12)) return true;
      if ((r > 0) !== (C * dI > A)) return `sign at CΔI ${C * dI}, A ${A}`;
      return r > 0 && !(arousalStepPrinted({ I, J, dI, f: linear(C), A, B }) < 0) ? 'the printed form is not negative' : true;
    })),
};


const D1 = {
  'c18d1.gedanken-experiment-1': P('The shutter gates learning and forgetting: for starting traces 0, 0.5, 1, sampled activities 0.2 or 0.8 and shutter signals 0 to 2 (24 cases), the closed form z = x + (z₀ − x)e^(−S₀t) at t = 1.5 agrees with an RK4 integration of dz/dt = S₀(x − z) to 10⁻⁸, a shut shutter leaves the trace exactly where it was, and an open one moves it toward x without overshooting.',
    () => every(grid([0, 0.5, 1], [0.2, 0.8], [0, 0.5, 1, 2]), ([z0, x, S0]) => {
      const z = outstar(z0, x, S0, 1.5); const num = rk4((v, o) => { o[0] = S0 * (x - v[0]); }, [z0], 0.01, 150)[0];
      if (!near(z, num, 1e-8)) return `closed ${z} vs RK4 ${num}`;
      if (S0 === 0) return z === z0 ? true : 'a shut shutter changed the trace';
      if (z0 === x) return near(z, x, 1e-12) ? true : 'moved off x';
      return Math.abs(z - x) < Math.abs(z0 - x) && Math.sign(z - x) === Math.sign(z0 - x) ? true : 'not toward x';
    })),
  'c18d1.gedanken-experiment-2': P('Only a US-timed sampler learns the US: for sampling delays 1, 2, 3 and eight sequences of cue-to-US lags (24 cases), the fixed-delay outstar ends within 10⁻⁶ of the US pattern exactly when every lag equals its delay, while the sampler opened by the US itself always does.',
    () => {
      const lagSets = [[2, 2, 2], [1, 2, 3, 2, 1, 3], [1, 1, 1], [3, 3, 3], [1, 3], [2, 3], [2, 1, 2], [3, 2, 1]];
      return every(grid([1, 2, 3], lagSets), ([delay, lags]) => {
        const r = outstarSampling({ lags, delay, trials: 24 }); const exact = lags.every((g) => g === delay);
        if (!(r.errTimed < 1e-6)) return 'the timed sampler missed';
        return (r.errFixed < 1e-6) === exact ? true : `fixed error ${r.errFixed} at delay ${delay}, lags ${lags}`;
      });
    }),
  'c18d1.gedanken-experimentx-2': P('Which circuits recall, over every circuit and protocol (exhaustive: 5 circuits × 2 protocols): after delay conditioning only (c) and (d) recall from the cue alone; after trace conditioning only (d) learns and recalls; (e) stores the cue with no conditioning; and every circuit that recalls has learned.',
    () => every(grid(['a', 'b', 'c', 'd', 'e'], ['delay', 'trace']), ([k, proto]) => {
      const r = gedanken(k, proto);
      const want = k === 'e' ? false : proto === 'delay' ? (k === 'c' || k === 'd') : k === 'd';
      if (r.recall !== want) return `recall ${r.recall}`;
      if (k === 'e' && (r.learned || !r.stored)) return '(e)';
      return !r.recall || r.learned ? true : 'recall without learning';
    }), { cases: 10, domain: 'circuits (a)-(e) of Fig. 13.18 as we read them, under delay and trace protocols' }),
  'c18d1.avalanches-smallest': P('Arousal sets GO, STOP and speed: for arousal 0 to 2, thresholds 1.2 to 1.8 and a stop at 2 or never (30 cases), each link fires when a bisection of x(t) = (s + a)(1 − e^(−t)) crosses θ (to 10⁻⁶), more arousal never slows the chain, no arousal fires nothing, and no link fires after the stop.',
    () => every(grid([0, 0.25, 0.5, 1, 2], [1.2, 1.5, 1.8], [2, Infinity]), ([a, th, stop]) => {
      const r = avalanche({ arousal: a, theta: th, stopAt: stop }); const d = 1 + a;
      let tau = Infinity;
      if (d > th) { let lo = 0; let hi = 50; for (let i = 0; i < 80; i += 1) { const m = (lo + hi) / 2; if (d * (1 - Math.exp(-m)) < th) lo = m; else hi = m; } tau = hi; }
      if (Number.isFinite(tau) !== Number.isFinite(r.tau) || (Number.isFinite(tau) && !near(tau, r.tau, 1e-6))) return `τ ${r.tau} vs ${tau}`;
      if (a === 0 && r.fired) return 'fired without arousal';
      if (r.times.some((t) => t > stop)) return 'fired after the stop';
      const more = avalanche({ arousal: a + 0.5, theta: th }); return more.tau <= r.tau ? true : 'more arousal slowed it';
    })),
};

const D3 = {
  'c18d3.classical-conditioning': P('The ISI curve is an inverted U across our toy\'s parameters: for US drive gains 3 to 5, competition gains 12 to 20 and sampling thresholds 0.15 to 0.25 (27 cases), learning at interval 1 beats both interval 0 (the US blocks the cue) and interval 6 (the cue has faded).',
    () => every(grid([3, 4, 5], [12, 16, 20], [0.15, 0.2, 0.25]), ([c, g, G]) => {
      const a = isiRun(0, { c, g, G }).learn; const b = isiRun(1, { c, g, G }).learn; const d = isiRun(6, { c, g, G }).learn;
      return a < b && d < b ? true : `0: ${a}, 1: ${b}, 6: ${d}`;
    })),
  'c18d3.secondary-conditioning': P('A fixed capacity shared by salience: for salience pairs from 0.5 to 3 and a tenfold brighter scene (32 cases), the shares sum to 1, keep the ratio of the inputs exactly, ignore the overall brightness, and give the more salient cue the larger share.',
    () => every(grid([0.5, 1, 2, 3], [0.5, 1, 2, 3], [1, 10]), ([a, b, k]) => {
      const s = blockingShares([a * k, b * k]); const t = blockingShares([a, b]);
      if (!near(s[0] + s[1], 1, 1e-12)) return 'sum';
      if (!near(s[0] * b, s[1] * a, 1e-12)) return 'ratio';
      if (!near(s[0], t[0], 1e-12)) return 'brightness';
      return a === b || (s[0] > s[1]) === (a > b) ? true : 'larger share';
    })),
  'c18d3.cogem-produces': P('Equal growth first, then the split: for incentive gains 2 to 8 and early times 0.05 to 0.2 (20 cases) the two cue cells of the RK4 blocking loop stay within 0.01 of each other, the gap only widens, and by t = 40 the conditioned cue leads by more than 0.1.',
    () => every(grid([2, 3, 4, 6, 8], [0.05, 0.1, 0.15, 0.2]), ([c, t]) => {
      const r = blockingRun({ c }); const k = Math.round(t / r.dt); const k2 = Math.round((t + 0.05) / r.dt);
      const gap = r.x1[k] - r.x2[k];
      if (!(Math.abs(gap) < 0.01)) return `gap ${gap} at ${t}`;
      if (!(r.x1[k2] - r.x2[k2] >= gap)) return 'the gap narrowed';
      return r.final[0] - r.final[1] > 0.1 ? true : 'no split';
    })),
  'c18d3.polyvalent-orbitofrontal': P('The lock needs both keys: for 1 to 6 pairings, thresholds 1.1 to 1.3 and drives 0.5 or 1 (36 cases), the object key alone (1) and the incentive key alone (z·w·D) each stay under the threshold, and both together fire exactly when 1 + z·w·D ≥ θ.',
    () => every(grid([1, 2, 3, 4, 5, 6], [1.1, 1.2, 1.3], [0.5, 1]), ([n, th, D]) => {
      const p = pairing({ trials: n, theta: th, D }); const inc = p.z[0] * p.after.v;
      if (!(1 < th)) return 'object alone fires';
      if (!(inc < th)) return `incentive alone ${inc}`;
      if (!near(p.after.ov[0], 1 + inc, 1e-12)) return 'convergence';
      return p.fires[0] === (1 + inc >= th) ? true : 'fires';
    })),
};

const D4 = {
  'c18d4.synchronization-persistence': P('The loop blocks the incompatible cue past a gain solved by hand: for incentive gains 0 to 4 and sampling thresholds 0.2 to 0.3 (24 cases), the rival sits below the threshold θ exactly when the gain exceeds (1/θ − 3)/(1 − 2θ), the gain at which x₂ = θ and x₁ = 1 − 2θ.',
    () => every(grid([0, 0.5, 1, 1.5, 2.5, 3, 3.5, 4], [0.2, 0.25, 0.3]), ([c, th]) => {
      const e = blockingEquilibrium({ c }); const cs = (1 / th - 3) / (1 - 2 * th);
      if (near(c, cs, 1e-9)) return true;
      return (e.x2 < th) === (c > cs) ? true : `x₂ ${e.x2} at c ${c}, edge ${cs}`;
    })),
  'c18d4.cross-conditioning': P('Without the loop both cues sample everything: for weights 0.5 to 2 and gains 0 to 6 (24 cases), an RK4 run of the blocking loop leaves the two cues equal to 10⁻⁹ exactly when c·w = 0, at 1/3 each, above the sampling threshold; otherwise the conditioned cue ends ahead, at the closed-form rest point.',
    () => every(grid([0.5, 1, 1.5, 2], [0, 1, 2, 3, 4, 6]), ([w, c]) => {
      const r = blockingRun({ c, w }); const e = blockingEquilibrium({ c, w });
      if (c * w === 0) return near(r.final[0], r.final[1], 1e-9) && near(r.final[0], 1 / 3, 1e-6) && r.final[1] > 0.25 ? true : 'unequal without the loop';
      return r.final[0] > r.final[1] && near(r.final[0], e.x1, 1e-4) ? true : 'no lead';
    })),
  'c18d4.read-circuit': P('A stored state with hysteresis: for self-excitation 3 or 4, cross-inhibition 8 to 12 and distractions 0.1 to 3 (24 cases), the ON state stores itself (above 0.5, OFF below 0.05) after its input ends, a distraction of 0.25 or less never topples it, one of 2 or more always does, and the new state mirrors the old within 10⁻³.',
    () => every(grid([3, 4], [8, 10, 12], [0.1, 0.25, 2, 3]), ([h, k, d]) => {
      const r = hysteresis({ delta: d, h, k });
      if (!(r.stored[0] > 0.5 && r.stored[1] < 0.05)) return 'not stored';
      if (d <= 0.25) return !r.toppled && near(r.final[0], r.stored[0], 1e-3) ? true : 'a small distraction toppled it';
      return r.toppled && near(r.final[1], r.stored[0], 1e-3) && near(r.final[0], r.stored[1], 1e-3) ? true : 'a large distraction failed';
    })),
  'c18d4.lifelong-affective': P('READ keeps the net and only the net: for every pair of starting traces from 0 to 1 (25 cases), each recall trial keeps their difference exactly, the smaller trace decays toward zero, equal traces both decay toward zero, and after 40 trials the pair is (difference, 0) to 10⁻⁹.',
    () => every(grid([0, 0.2, 0.5, 0.8, 1], [0, 0.2, 0.5, 0.8, 1]), ([a, b]) => {
      const run = readCycle({ wOn: a, wOff: b, trials: 40 });
      for (let i = 1; i < run.length; i += 1) if (!near(run[i].on - run[i].off, a - b, 1e-12)) return `difference changed at ${i}`;
      const end = run.at(-1); const want = a >= b ? [a - b, 0] : [0, b - a];
      return near(end.on, want[0], 1e-9) && near(end.off, want[1], 1e-9) ? true : `end ${end.on}, ${end.off}`;
    })),
};

const D5 = {
  'c18d5.reconsolidation-post': P('Only an opened seal inside the window changes: for events at 0 to 8 hours, opened or not, with extinction, the drug or nothing (42 cases), the trace changes exactly when it was reactivated, the event came before the 4-hour window shut and something arrived; the drug then erases fear, extinction moves it toward relief.',
    () => every(grid([0, 1, 2, 3, 5, 6, 8], [true, false], ['none', 'extinction', 'anisomycin']), ([at, re, ev]) => {
      const r = reconsolidate({ w: [1, 0], reactivated: re, at, event: ev });
      const want = re && at < 4 && ev !== 'none';
      if (r.changed !== want) return `changed ${r.changed}`;
      if (!want) return true;
      if (ev === 'anisomycin') return r.after[0] < 0.05 && r.after[1] === 0 ? true : 'the drug did not erase';
      return r.after[0] < 0.05 && r.after[1] > 0.5 ? true : 'extinction did not move it to relief';
    })),
  'c18d5.reconsolidation-window': P('Recall rewrites the same net pattern: for net traces (a, 0) and (0, b) from 0.1 to 1 and 1 to 12 recall cycles with nothing new (24 cases), the trace after recall is exactly the trace before; and an open window with extinction lowers fear at every cycle.',
    () => every(grid([[0.1, 0], [0.5, 0], [1, 0], [0, 0.4]], [1, 2, 4, 6, 9, 12]), ([w, cycles]) => {
      const r = reconsolidate({ w, at: 1, event: 'none', cycles });
      if (r.after[0] !== w[0] || r.after[1] !== w[1]) return `recall moved it: ${r.after}`;
      const x = reconsolidate({ w: [w[0] || 0.6, 0], at: 1, event: 'extinction', cycles });
      for (let i = 1; i < x.history.length; i += 1) if (!(x.history[i][0] < x.history[i - 1][0])) return `fear did not fall at cycle ${i}`;
      return true;
    })),
  'c18d5.conditioned-excitors': P('Excitors fade, inhibitors persist: for rebound gains 8 to 14, read-in rates 0.3 or 0.5 and expectation decay 0.2 to 0.4 (24 cases), the excitor\'s fear never rises from trial to trial and ends below where it began, while the inhibitor\'s relief stays exactly 1 with no rebound on any trial.',
    () => every(grid([8, 10, 12, 14], [0.3, 0.5], [0.2, 0.3, 0.4]), ([rho, eta, beta]) => {
      const ex = extinction({ kind: 'excitor', rho, eta, beta }); const inh = extinction({ kind: 'inhibitor', rho, eta, beta });
      for (let i = 1; i < ex.length; i += 1) if (ex[i].fear > ex[i - 1].fear + 1e-15) return `fear rose at ${i}`;
      if (!(ex.at(-1).fear < ex[0].fear)) return 'no extinction';
      return inh.every((r) => r.relief === 1 && r.rebound === 0) ? true : 'the inhibitor changed';
    })),
  'c18d5.extinction-arousal': P('The gong sounds only for a failed forecast: for disconfirmed expectations of size 0 to 1 against recovery rates 0.05 to 0.5 (24 cases), the novelty rebound of the bell\'s dipole (I = 0.5, J = 1) is positive exactly when the arousal burst exceeds the recovery rate, and a confirmed forecast (no burst) never rebounds.',
    () => every(grid([0, 0.04, 0.1, 0.3, 0.6, 1], [0.05, 0.1, 0.25, 0.5]), ([e, A]) => {
      const r = noveltyRebound({ I: 0.5, J: 1, dI: e, A, B: 1 });
      if (e === 0 && r > 0) return 'a confirmed forecast rebounded';
      if (near(e, A, 1e-12)) return true;
      return (r > 0) === (e > A) ? true : `rebound ${r} at burst ${e}, A ${A}`;
    })),
};

export const PROOFS_DIVES = Object.freeze({ ...D1, ...D2, ...D3, ...D4, ...D5 });
