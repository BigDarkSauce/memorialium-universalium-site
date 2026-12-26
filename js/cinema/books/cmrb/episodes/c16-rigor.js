/**
 * Film c16 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb functions the film draws with (motor, audio, c16-toys) over twenty or more cases, each of which
 * could fail: an independent computation set against the module (an RK4 run written here against a closed form, a root found
 * by bisection or a quadrature against an integrated run, a brute-force geometric path against Woodworth's formula), or a
 * property checked where it could be violated, with a negative control that the same check must reject.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as M from '../../../../core/cmrb/motor.js';
import * as Au from '../../../../core/cmrb/audio.js';
import * as T from '../../../../core/cmrb/c16-toys.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const angErr = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const P8 = [0, 45, 90, 135, 180, 225, 270, 315]; const P6 = [0, 60, 120, 180, 240, 300]; const P3 = [0, 120, 240];

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};

/**
 * The instantaneous VITE toy dP_i/dt = G_i(t)·[sign_i (T_i − P_i)]+·sign_i (each coordinate on the channel its distance calls
 * for), G_i = gains[i]·t, from P = 0 to time t by RK4 written here (independent of motor.js). Returns P.
 */
function toyRun(Tg, gains, t, dt = 1e-4) {
  const sg = Tg.map((d) => (d < 0 ? -1 : 1));
  const f = (u, p) => p.map((v, i) => gains[i] * u * sg[i] * Math.max(sg[i] * (Tg[i] - v), 0));
  let p = Tg.map(() => 0); const n = Math.round(t / dt); const h = t / n;
  for (let k = 0; k < n; k += 1) {
    const u = k * h; const k1 = f(u, p); const k2 = f(u + h / 2, p.map((v, i) => v + (h / 2) * k1[i]));
    const k3 = f(u + h / 2, p.map((v, i) => v + (h / 2) * k2[i])); const k4 = f(u + h, p.map((v, i) => v + h * k3[i]));
    p = p.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return p;
}

/** The resonance drive of the continuity toy, f(r) = −A r + b(1 − r)(1 + F r²), written here from its printed law. */
const resDrive = (r, b) => -T.RES.A * r + b * (1 - r) * (1 + T.RES.F * r * r);
/** The stable rest reached from r = 0: the first zero of f above 0, by a scan and bisection (no time stepping). */
function restRoot(b) {
  let lo = 0; let hi = 0;
  for (let r = 1e-3; r <= 1; r += 1e-3) { if (resDrive(r, b) <= 0) { hi = r; break; } lo = r; }
  for (let k = 0; k < 80; k += 1) { const m = 0.5 * (lo + hi); if (resDrive(m, b) > 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}
/** Time for r to fall from `top` to theta under b: ∫ dr/(−f) by Simpson's rule (b = 0 has the closed form ln(top/θ)/A). */
function holdQuad(b, top, theta = T.RES.theta, n = 4000) {
  const g = (r) => -1 / resDrive(r, b); const h = (top - theta) / n; let s = g(theta) + g(top);
  for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * g(theta + i * h);
  return (s * h) / 3;
}

const HEAD = 0.0875; const SOUND = 343;
/**
 * Brute-force ITD for a far source at azimuth az (radians, positive right) on a spherical head: the wavefront reaches each lit
 * point q of the head's outline at −u·q/c; a shadowed ear is reached by the shortest lit point plus creeping arc. Minimized
 * over 7200 points of the circle. Returns t_left − t_right in ms (independent of Woodworth's formula).
 */
function itdGeometric(az, n = 7200) {
  const u = [Math.sin(az), Math.cos(az)];
  const arrive = (phiEar) => {
    let best = Infinity;
    for (let k = 0; k < n; k += 1) {
      const phi = (2 * Math.PI * k) / n; const q = [HEAD * Math.cos(phi), HEAD * Math.sin(phi)];
      if (Math.cos(phi) * u[0] + Math.sin(phi) * u[1] < -1e-12) continue;
      let d = Math.abs(phi - phiEar) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d;
      best = Math.min(best, -(u[0] * q[0] + u[1] * q[1]) + HEAD * d);
    }
    return best;
  };
  return ((arrive(Math.PI) - arrive(0)) / SOUND) * 1000;
}

export const PROOFS = Object.freeze({
  'c16.bow': P('The vanes vote true and the wire goes slack: for 24 movement directions, eight and six rectified cosine cells (motor.js) vote exactly along the movement; the wire D = T − P of an RK4 run of the toy dP/dt = G[D]+ (G = 5t, written apart from motor.js) toward a target 0.5 along that direction is still voted along it at t = 0.5, and has gone slack (|D| < 10⁻³) by t = 2. Negative control: three cells 120° apart, under the same vote check, miss some direction by more than 10°.',
    () => {
      const dirs = Array.from({ length: 24 }, (_, i) => i * 15 + 7.5);
      const r = every(dirs, (m) => {
        for (const prefs of [P8, P6]) if (angErr(M.populationVector(M.cosineRates(m, prefs), prefs).angleDeg, m) > 1e-9) return `${prefs.length} cells missed`;
        const a = (m * Math.PI) / 180; const Tg = [0.5 * Math.cos(a), 0.5 * Math.sin(a)];
        const Dmid = M.difference(Tg, toyRun(Tg, [5, 5], 0.5)); const Dend = M.difference(Tg, toyRun(Tg, [5, 5], 2));
        const dm = (Math.atan2(Dmid[1], Dmid[0]) * 180) / Math.PI;
        if (angErr(M.populationVector(M.cosineRates(dm, P8), P8).angleDeg, m) > 1e-6) return `the wire turned: voted ${dm}`;
        return Math.hypot(...Dend) < 1e-3 ? true : `wire still taut: ${Math.hypot(...Dend)}`;
      });
      return control(r, () => dirs.some((m) => angErr(M.populationVector(M.cosineRates(m, P3), P3).angleDeg, m) > 10), 'three cells voted true everywhere');
    }),
  'c16.yoke': P('One drum, one fraction: for three distance triples (signed, each joint on its own channel), drum gains g = 5, 20, 80 and four moments, an RK4 run of dP_i/dt = G(t)[T_i − P_i]+ with G = g t (written apart from motor.js) leaves every joint the fraction e^(−S) of its distance, S = g t²/2 (motor.js goIntegral and synchrony), to 10⁻⁶; and a separate run with the drum four times faster reaches the same fractions at t/2. Negative control: joints with their own drums (g, 2g, 3g) break the one fraction, which the check catches.',
    () => {
      const triples = [[1, 2, 3], [1, -0.5, 0.25], [0.3, 0.3, -2]];
      const fracs = (Tg, gains, t) => toyRun(Tg, gains, t).map((p, i) => 1 - p / Tg[i]);
      const oneFraction = (Tg, gains, t, g) => { const want = M.synchrony([1], M.goIntegral({ g, p: 1 }, t))[0]; return fracs(Tg, gains, t).every((f) => near(f, want, 1e-6)); };
      const r = every(grid(triples, [5, 20, 80], [0.05, 0.1, 0.2, 0.4]), ([Tg, g, t]) => {
        if (!oneFraction(Tg, [g, g, g], t, g)) return `fractions ${fracs(Tg, [g, g, g], t)} against e^-S`;
        const fast = fracs(Tg, [4 * g, 4 * g, 4 * g], t / 2); const slow = fracs(Tg, [g, g, g], t);
        return fast.every((f, i) => near(f, slow[i], 1e-6)) ? true : 'the faster drum changed the path';
      });
      return control(r, () => !oneFraction([1, 2, 3], [20, 40, 60], 0.2, 20), 'separate drums kept one fraction');
    }),
  'c16.continuity': P('The thread holds through noise only while the resonance does: the rests of dr/dt = −4r + b(1 − r)(1 + 30r²) found by bisection (tone 0.85, noise 0.13, below θ = 0.5) agree with c16-toys\' integrated runs to 10⁻⁶; the hold windows found by quadrature of ∫dr/(−f) from the tone\'s rest to θ (noise 0.52, silence ln(r/θ)/4 = 0.13) agree with its crossings to 2·10⁻³; and over twenty tone–gap–tone runs (noise or silence, gaps 0.05 to 1) the tone is heard continuous exactly when the gap is shorter than the quadrature window. Negative control: crediting silence with the noise window is rejected by the same runs.',
    () => {
      const top = restRoot(T.RES.tone); const restN = restRoot(T.RES.noise);
      const win = { noise: holdQuad(T.RES.noise, top), silence: Math.log(top / T.RES.theta) / T.RES.A };
      const pre = [
        () => (near(top, T.steady(T.RES.tone), 1e-6) || `tone rest ${top} vs ${T.steady(T.RES.tone)}`),
        () => ((near(restN, T.steady(T.RES.noise), 1e-6) && restN < T.RES.theta) || `noise rest ${restN}`),
        () => (near(win.noise, T.holdWindow(T.RES.noise), 2e-3) || `noise hold ${win.noise} vs ${T.holdWindow(T.RES.noise)}`),
        () => (near(win.silence, T.holdWindow(T.RES.silence), 2e-3) || `silence hold ${win.silence} vs ${T.holdWindow(T.RES.silence)}`),
      ];
      const gaps = grid(['noise', 'silence'], [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.55, 0.6, 0.8, 1.0]);
      const runs = gaps.map(([middle, mid]) => () => (T.continuity({ middle, second: true, mid }).continuous === (mid < win[middle]) || `${middle} ${mid}: continuous ${!(mid < win[middle])}`));
      const r = every([...pre, ...runs], (f) => f());
      return control(r, () => gaps.some(([middle, mid]) => middle === 'silence' && T.continuity({ middle, second: true, mid }).continuous !== (mid < win.noise)), 'silence given the noise window');
    }),
  'c16.harmonic-sieve': P('The sieve whose holes catch most wins, with or without the fundamental: for ten pitches from 110 to 330 Hz, harmonics 1–3 and harmonics 2–4 alone both give the pitch within 0.5 Hz, and a complex shifted by Δ follows (1100 + Δ)/11 within 0.3 Hz.',
    () => every([...grid([110, 130, 150, 175, 196, 220, 247, 262, 294, 330], [[1, 2, 3], [2, 3, 4]]), ...[10, 20, 30, 40].map((D) => ['shift', D])], ([f0, ns]) => {
      if (f0 === 'shift') { const p = Au.sieve(Au.shiftedComplex(100, ns, [10, 11, 12]), { lo: 60, hi: 200 }).pitch; return Math.abs(p - (1100 + ns) / 11) < 0.3 ? true : `shift ${p}`; }
      const p = Au.sieve(ns.map((n) => n * f0)).pitch; return Math.abs(p - f0) < 0.5 ? true : `got ${p}`;
    })),
  'c16.tug-of-war': P('The knot reads direction by balance: along 21 azimuths from −90° to 90°, Woodworth\'s ITD (audio.js) agrees within 10⁻⁴ ms with the shortest wavefront-plus-creeping path around a spherical head found by brute force over 7200 points, and rises with azimuth; the opponent balance (c16-toys) rises too, has the sign of the side, and a left population at half gain reads every source exactly as the healthy rope reads one s·ln 2 ms of ITD further right. Negative control: halving the right population instead moves readings left, which the rightward check rejects.',
    () => {
      const itd = (a) => Au.woodworth((a * Math.PI) / 180, HEAD, SOUND) * 1000; const bal = (x, o) => T.opponentITD(x, { s: 0.15, ...o }).balance;
      const r = every(Array.from({ length: 21 }, (_, i) => -90 + 9 * i), (az) => {
        const geo = itdGeometric((az * Math.PI) / 180); if (!near(geo, itd(az), 1e-4)) return `geometry ${geo} vs Woodworth ${itd(az)}`;
        if (!(itd(az) > itd(az - 9)) || !(bal(itd(az)) > bal(itd(az - 9)))) return 'not rising';
        if (Math.sign(bal(itd(az))) !== Math.sign(az)) return 'wrong side';
        const les = bal(itd(az), { gainL: 0.5 });
        return (les > bal(itd(az)) && near(les, bal(itd(az) + 0.15 * Math.LN2), 1e-12)) || `lesion reads ${les}`;
      });
      return control(r, () => bal(itd(20), { gainR: 0.5 }) < bal(itd(20)), 'a weak right population moved the reading right');
    }),
});
