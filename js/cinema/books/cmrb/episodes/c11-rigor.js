/**
 * Station c11 (book cmrb): the proofs of its cast, for the film and its dive (docs/rebuild/cinema/02-MATTER.md, "the rigor of
 * a metaphor"). Each runs the same js/core/cmrb functions the films draw with (dipole, persistence, c11-reset, boundary) over
 * twenty or more cases that could fail: directions, equalities of two independent computations, or a stated whole domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as dipole from '../../../../core/cmrb/dipole.js';
import { STUDY, COVERAGE, flashRebound, ablation, resetTime, persistence, flankCurve, maskCurve, adaptation, reboundFromGates, inwardErosion, resetSites, reboundCurve, luminanceCurve } from '../../../../core/cmrb/persistence.js';
import { contour, gatesAt, boundaryAt, passiveDecay, RESET } from '../../../../core/cmrb/c11-reset.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const falls = (xs) => xs.every((x, k) => k === 0 || x < xs[k - 1]);
const rises = (xs) => xs.every((x, k) => k === 0 || x > xs[k - 1]);
const HYST = resetTime(0, { strength: 1 });
const DURS = [10, 25, 50, 100, 200]; const LUMS = [0.5, 1, 2, 4];
const GRID = Array.from({ length: 39 }, (_, i) => 10 + 5 * i);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * The boundary after offset integrated by RK4 (step 0.05 ms) instead of read from its closed form: db/dt = -λ b - κ φ R(s),
 * with R(s) the rectified rebound the gates themselves give s ms after offset (gatesAt), from b(0) = the contour's strength;
 * returns the time b first falls to θ (linear interpolation inside the step). `rebound` scales R (0 freezes it).
 */
function boundaryCrossing(c, { rebound = 1 } = {}) {
  const { lam, kap, theta } = RESET; const h = 0.05;
  const db = (s, b) => -lam * b - kap * c.sites * rebound * gatesAt(c, c.duration + Math.max(s, 1e-9)).rebound; // just past offset, gatesAt's offset phase
  let s = 0; let b = c.strength;
  while (s < 5000) {
    const k1 = db(s, b); const k2 = db(s + h / 2, b + (h / 2) * k1); const k3 = db(s + h / 2, b + (h / 2) * k2); const k4 = db(s + h, b + h * k3);
    const nb = b + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    if (nb <= theta) return s + (h * (b - theta)) / (b - nb);
    s += h; b = nb;
  }
  return Infinity;
}
export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c11 -------------------------------------------------
  'c11.comet-tail': P('The tail is cut only behind the mover: for every flash (10 to 200 ms, J 0.5 to 4), halfway through it the ON channel\'s gated output (I + J)·y_ON exceeds the OFF channel\'s I·y_OFF, so the opponent stays silent; once the input is off the OFF channel wins (a rebound); the boundary integrated by RK4 under that decaying rebound falls to θ at the persistence the film prints (to 0.01 ms), sooner than the hysteresis time ln(s/θ)/λ; and with the gates frozen (rate 0) the rebound is 0, the RK4 boundary reaches θ only at that hysteresis time, and the bisection agrees. Negative control: a boundary that ignores the rebound crosses at the hysteresis time, which the persistence check rejects.',
    () => control(every(grid(DURS, LUMS), ([D, J]) => {
      const c = contour({ duration: D, J }); const g = gatesAt(c, 0.5 * D);
      if (!((STUDY.I + J) * g.yOn > STUDY.I * g.yOff)) return 'the opponent won while the input was on';
      if (!(gatesAt(c, D + 1).rebound > 0)) return 'no rebound after offset';
      if (Math.abs(boundaryCrossing(c) - c.T) > 0.01) return `RK4 crossing ${boundaryCrossing(c)} against ${c.T}`;
      if (!(c.T < HYST)) return `not shorter than the hysteresis time: ${c.T}`;
      const frozen = flashRebound({ ...STUDY, rate: 0, J, duration: D }).rebound; const lnHyst = Math.log(1 / RESET.theta) / RESET.lam;
      if (frozen !== 0 || Math.abs(boundaryCrossing(c, { rebound: 0 }) - lnHyst) > 0.01 || !near(resetTime(frozen, { strength: 1 }), lnHyst, 1e-6)) return 'frozen gates still reset';
      return true;
    }), () => { const c = contour({ duration: 50, J: 1 }); return Math.abs(boundaryCrossing(c, { rebound: 0 }) - c.T) > 0.01; }, 'a boundary with no rebound'),
  ),
  'c11.crosswise': P('The millraces are a gated dipole: simulated (dipole.simulate, A = B = 1) for tonic I from 0.25 to 2 and input J from 0.5 to 8, the net output at rest is 0, just before J stops it equals the closed-form ON response A²B·J/((A+I)(A+I+J)), just after it is minus the closed-form rebound AB·I·J/((A+I)(A+I+J)), and the rebound over the ON response is I/A.',
    () => every(grid([0.25, 0.5, 1, 2], [0.5, 1, 2, 4, 8]), ([I, J]) => {
      const run = dipole.simulate({ I: [[0, I]], J: [[0, 0], [1, J], [13, 0]] }, { A: 1, B: 1, dt: 0.005, T: 13.5 });
      const d = dipole.steady({ I, J, A: 1, B: 1 }); const k = (t) => Math.round(t / run.dt);
      if (!near(run.net[k(0.5)], 0, 1e-9)) return 'rest is not balanced';
      const on = (J * 1 * 1) / ((1 + I) * (1 + I + J)); const reb = (I * J) / ((1 + I) * (1 + I + J));
      if (!near(run.net[k(13) - 1], on, 2e-3) || !near(d.on, on, 1e-12)) return `ON ${run.net[k(13) - 1]} vs ${on}`;
      if (!near(run.net[k(13)], -reb, 2e-3 * Math.max(1, reb)) || !near(d.rebound, reb, 1e-12)) return `rebound ${-run.net[k(13)]} vs ${reb}`;
      return near(d.rebound / d.on, I, 1e-12) ? true : 'ratio';
    })),
  'c11.reset-blade': P('Every key is needed and the rebound cuts: for flashes of 0.25 to 4 gate units at J 0.5 to 4 (COVERAGE: A = B = I = 1, gate rate 1), the gated dipole integrated by RK4 (dipole.simulate) reaches offset with the gate levels persistence.js computes in closed form (to 1e-9), the rebound it then shows equals ablation\'s intact rebound (to 1e-9) and is positive, while ablation gives exactly 0 with frozen gates or no arousal; during the input the unrectified OFF − ON output of the simulated gates is negative (rectification keeps the vertical channel silent); and in our millisecond model (STUDY, same J, flash 10 to 200 ms by the same index) the boundary integrated by RK4 under the rebound reaches θ at the printed persistence (to 0.01 ms), before the hysteresis time. Negative control: after a one-unit flash at J = 1 the simulated rebound is compared with the equilibrium value (ON gate fully depleted to 1/3), which the same comparison rejects.',
    () => control(every(grid([0.25, 0.5, 1, 2, 4], LUMS), ([D, J]) => {
      const a = ablation({ ...COVERAGE, J, duration: D });
      if (!(a.intact > 0) || a.noGates !== 0 || a.noArousal !== 0) return `ablation ${JSON.stringify(a)}`;
      const run = dipole.simulate({ I: [[0, COVERAGE.I]], J: [[0, 0], [1, J], [1 + D, 0]] }, { A: 1, B: 1, dt: 0.001, T: 1 + D + 0.01 });
      const k = Math.round((1 + D) / run.dt); const fr = flashRebound({ ...COVERAGE, J, duration: D });
      if (!near(run.y1[k], fr.yOn, 1e-9) || !near(run.y2[k], fr.yOff, 1e-9)) return `gates at offset ${run.y1[k]}, ${run.y2[k]} against ${fr.yOn}, ${fr.yOff}`;
      if (!near(-run.net[k], a.intact, 1e-9)) return `simulated rebound ${-run.net[k]} against ${a.intact}`;
      const m = Math.round((1 + D / 2) / run.dt);
      if (!(run.T2[m] - run.T1[m] < 0)) return 'unrectified OFF not negative during the input';
      const c = contour({ duration: DURS[[0.25, 0.5, 1, 2, 4].indexOf(D)], J });
      return Math.abs(boundaryCrossing(c) - c.T) <= 0.01 && c.T < HYST ? true : `RK4 crossing ${boundaryCrossing(c)} against ${c.T}`;
    }), () => { const run = dipole.simulate({ I: [[0, 1]], J: [[0, 0], [1, 1], [2, 0]] }, { A: 1, B: 1, dt: 0.001, T: 2.01 }); const rest = 0.5; return !near(-run.net[2000], 1 * (rest - 1 / 3), 1e-9); }, 'the equilibrium rebound after a brief flash'),
  ),
  'c11.eight-hourglasses': P('The eight properties point the data\'s way in our model, each checked at several settings: (1) persistence falls with duration at J 0.5, 1, 2, 4; (2) falls with J at 25, 50, 100, 200 ms; (3, 4) same adapter < none < perpendicular at 25, 50, 100 ms and J 1, 2; (5) rises with flank distance and (6) never falls with the mask interval, at 25, 50, 100 ms; (7) illusory > real at 25 to 200 ms; (8) illusory rises then falls over 10 to 200 ms at J 0.5, 1, 2; and the passive-decay account rises with duration and with J, the wrong way.',
    () => {
      const cases = [
        ...LUMS.map((J) => () => falls(DURS.map((D) => persistence({ duration: D, J }))) || `1 at J ${J}`),
        ...[25, 50, 100, 200].map((D) => () => falls(LUMS.map((J) => persistence({ duration: D, J }))) || `2 at ${D}`),
        ...grid([25, 50, 100], [1, 2]).map(([D, J]) => () => { const b = persistence({ duration: D, J }); return (persistence({ duration: D, J, adapter: 'same' }) < b && b < persistence({ duration: D, J, adapter: 'perpendicular' })) || `3-4 at ${D}, ${J}`; }),
        ...[25, 50, 100].map((D) => () => rises(flankCurve([0.5, 1, 2, 3], { duration: D }).map((r) => r.persistence)) || `5 at ${D}`),
        ...[25, 50, 100].map((D) => () => { const m = maskCurve([0, 50, 100, 200], { duration: D }).map((r) => r.persistence); return (m.every((x, k) => k === 0 || x >= m[k - 1]) && m[3] > m[0]) || `6 at ${D}`; }),
        ...[25, 50, 100, 200].map((D) => () => contour({ duration: D, J: 1, kind: 'illusory' }).T > persistence({ duration: D, J: 1 }) || `7 at ${D}`),
        ...[0.5, 1, 2].map((J) => () => { const v = GRID.map((D) => contour({ duration: D, J, kind: 'illusory' }).T); const p = v.indexOf(Math.max(...v)); return (p > 0 && p < v.length - 1 && rises(v.slice(0, p + 1)) && falls(v.slice(p))) || `8 at J ${J}`; }),
        () => rises(DURS.map((D) => passiveDecay({ duration: D, J: 1 }))) || 'decay with duration',
        () => rises(LUMS.map((J) => passiveDecay({ duration: 50, J }))) || 'decay with J',
      ];
      return every(cases, (f) => f() === true || f());
    }),
  // ------------------------------------------------------------- dive c11d1 -----------------------------------------------
  'c11d1.real-contours': P('Longer and brighter flashes drain the ON gate further, rebound more and reset sooner: for tonic I 0.5 and 1 and gate rates of the STUDY and COVERAGE sets, the ON gate at offset falls and the rebound rises with duration (five durations) and with J (four), and in our ms model persistence falls along both.',
    () => every(grid([0.5, 1], [STUDY.rate, COVERAGE.rate], [1, 2, 3, 4, 5]), ([I, rate, k]) => {
      const p = { ...STUDY, I, rate }; const durs = rate === STUDY.rate ? DURS : [0.25, 0.5, 1, 2, 4];
      const D = durs[k - 1]; const r = reboundCurve(durs, p); const lum = luminanceCurve(LUMS, { ...p, duration: D });
      if (!falls(r.map((x) => x.yOn)) || !rises(r.map((x) => x.rebound))) return 'duration';
      if (!rises(lum.map((x) => x.rebound))) return 'luminance';
      return falls(LUMS.map((J) => persistence({ duration: DURS[k - 1], J }))) ? true : 'persistence with J';
    })),
  'c11d1.illusory-contours': P('An illusory contour unravels from its two ends inward: for every length from 5 to 26 positions (boundary.js bipoles, persistence.js inwardErosion), each step loses exactly the outermost surviving position at each end (one in the middle at the last step), never an inner one, until none is left; and it has fewer reset sites than a real contour of the same length.',
    () => every(Array.from({ length: 22 }, (_, i) => i + 5), (n) => {
      const { steps, lost } = inwardErosion(n);
      for (let s = 1; s < steps.length; s += 1) {
        const alive = steps[s - 1].map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
        const want = alive.length > 1 ? [alive[0], alive.at(-1)] : alive;
        if (JSON.stringify(lost[s]) !== JSON.stringify(want)) return `step ${s}: lost ${lost[s]} not ${want}`;
      }
      const sites = resetSites(n, { inducerSites: 2 });
      return steps.at(-1).every((v) => v === 0) && sites.illusory < sites.real ? true : 'not erased';
    }), { cases: 22, domain: 'contour lengths 5 to 26 positions' }),
  'c11d1.persistence-after': P('Pre-adaptation sets the rebound and so the persistence: for test flashes of 25 to 200 ms at J 0.5 to 3 (STUDY, adapter 500 ms, blank 30 ms), a same-orientation adapter gives a larger rebound and a shorter persistence than none, a perpendicular adapter a smaller rebound and a longer one; and with z_ON fixed, a lower z_OFF always gives a smaller rebound.',
    () => every(grid([25, 50, 100, 200], [0.5, 1, 1.5, 2, 3]), ([D, J]) => {
      const a = (relation) => adaptation({ ...STUDY, J, adapt: 500, blank: 30, test: D, relation }).rebound;
      if (!(a('same') > a('none') && a('none') > a('perpendicular'))) return 'rebound order';
      const T = (adapter) => persistence({ duration: D, J, ...(adapter ? { adapter } : {}) });
      if (!(T('same') < T(null) && T(null) < T('perpendicular'))) return 'persistence order';
      const zOn = 1 / (2 + J); return reboundFromGates({ fI: 1, zOn, zOff: 0.5 }) > reboundFromGates({ fI: 1, zOn, zOff: 0.45 }) ? true : 'z_OFF';
    })),
  'c11d1.persistence-spatial': P('Spatial competition, not the dipole, carries the flank effect: for test flashes of 25 to 200 ms and competition 0.3 to 0.9, persistence rises as the trailing flank moves from 0.5 to 3 widths away; with competition switched off it is the same at every distance and equals the persistence with no flank.',
    () => every(grid([25, 50, 100, 200], [0.3, 0.45, 0.6, 0.75, 0.9]), ([D, k]) => {
      if (!rises(flankCurve([0.5, 1, 2, 3], { duration: D, competition: k }).map((r) => r.persistence))) return 'not rising';
      const off = flankCurve([0.5, 1, 2, 3], { duration: D, competition: 0 }).map((r) => r.persistence); const none = persistence({ duration: D, J: 1 });
      return off.every((x) => near(x, none, 1e-6)) ? true : 'switched off still depends on distance';
    })),
});
