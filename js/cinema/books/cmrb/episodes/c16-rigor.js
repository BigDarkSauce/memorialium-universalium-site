/**
 * Film c16 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb functions the film draws with (motor, audio, c16-toys) over twenty or more cases, each of which
 * could fail.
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

export const PROOFS = Object.freeze({
  'c16.bow': P('The wire is the difference and the vanes vote true: D = T − P is zero exactly where T = P; for every movement direction, eight or six rectified cosine cells point their vote exactly along it, while three such cells can miss by up to 30°.',
    () => {
      const dirs = Array.from({ length: 24 }, (_, i) => i * 15 + 7.5);
      let worst3 = 0;
      const r = every(dirs, (m) => {
        for (const prefs of [P8, P6]) if (angErr(M.populationVector(M.cosineRates(m, prefs), prefs).angleDeg, m) > 1e-9) return `${prefs.length} cells missed`;
        worst3 = Math.max(worst3, angErr(M.populationVector(M.cosineRates(m, P3), P3).angleDeg, m));
        const T = [Math.cos(m), 0.5, m / 360]; const D = M.difference(T, T); if (D.some((d) => d !== 0)) return 'T = P gave a non-zero D';
        const D2 = M.difference(T, [T[0], 0.4, T[2]]); if (!(D2[1] > 0 && D2[0] === 0)) return 'D did not single out the moving coordinate';
        return true;
      });
      if (r.ok && !(worst3 > 10)) return { ok: false, cases: r.cases, fault: 'three cells voted true everywhere' };
      return r;
    }),
  'c16.yoke': P('One drum, one fraction: in the full VITE model (α = 30, G = g t) every joint has covered the same fraction of its distance at every moment, so the path is straight; in the toy, G → kG visits the same fractions at times shrunk by √k.',
    () => {
      const triples = [[1, 2, 3], [1, -0.5, 0.25], [0.3, 0.3, -2]]; const gains = [5, 20, 80]; const ts = [0.05, 0.1, 0.2, 0.4, 0.8];
      const cases = grid(triples, gains, ts);
      const r1 = every(cases, ([d, g, t]) => {
        const run = M.viteRun({ alpha: 30, g, T: d, P0: [0, 0, 0], dt: 1e-3, tEnd: 1 });
        const fr = M.viteAt(run, t).P.map((p, i) => p / d[i]);
        return fr.every((f) => near(f, fr[0], 1e-9)) ? true : `fractions ${fr}`;
      });
      if (!r1.ok) return r1;
      const r2 = every(grid([1, 4, 9], [2, 4], [0.1, 0.3, 0.6]), ([k, g, t]) => near(1 - Math.exp(-M.goIntegral({ g: k * g, p: 1 }, t / Math.sqrt(k))), 1 - Math.exp(-M.goIntegral({ g, p: 1 }, t)), 1e-12) ? true : 'kG changed the path');
      return r2.ok ? { ok: true, cases: r1.cases + r2.cases } : r2;
    }),
  'c16.continuity': P('The thread holds through noise only while the resonance does: a tone–gap–tone is heard continuous exactly when the gap is noise shorter than the noise hold (0.52) or silence shorter than the silence hold (0.13); noise alone never reaches threshold and silence never raises the resonance.',
    () => {
      const hn = T.holdWindow(T.RES.noise); const hs = T.holdWindow(T.RES.silence);
      if (!(T.steady(T.RES.noise) < T.RES.theta)) return { ok: false, cases: 0, fault: 'noise alone resonates' };
      return every(grid(['noise', 'silence'], [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.55, 0.6, 0.8, 1.0]), ([middle, mid]) => {
        const c = T.continuity({ middle, second: true, mid });
        const want = mid < (middle === 'noise' ? hn : hs);
        if (c.continuous !== want) return `continuous ${c.continuous}`;
        if (middle === 'silence') { const run = c.run; const a = Math.round(1 / run.dt); for (let j = a + 1; j <= a + Math.round(mid / run.dt); j += 1) if (run.r[j] > run.r[j - 1] + 1e-15) return 'silence raised r'; }
        return true;
      });
    }),
  'c16.harmonic-sieve': P('The sieve whose holes catch most wins, with or without the fundamental: for ten pitches from 110 to 330 Hz, harmonics 1–3 and harmonics 2–4 alone both give the pitch within 0.5 Hz, and a complex shifted by Δ follows (1100 + Δ)/11 within 0.3 Hz.',
    () => every([...grid([110, 130, 150, 175, 196, 220, 247, 262, 294, 330], [[1, 2, 3], [2, 3, 4]]), ...[10, 20, 30, 40].map((D) => ['shift', D])], ([f0, ns]) => {
      if (f0 === 'shift') { const p = Au.sieve(Au.shiftedComplex(100, ns, [10, 11, 12]), { lo: 60, hi: 200 }).pitch; return Math.abs(p - (1100 + ns) / 11) < 0.3 ? true : `shift ${p}`; }
      const p = Au.sieve(ns.map((n) => n * f0)).pitch; return Math.abs(p - f0) < 0.5 ? true : `got ${p}`;
    })),
  'c16.tug-of-war': P('The knot reads direction by balance: along azimuths from −90° to 90°, Woodworth\'s ITD and the opponent balance both rise, the balance has the sign of the side and is odd, and a weak left population pushes every reading to the right.',
    () => every(Array.from({ length: 21 }, (_, i) => -90 + 9 * i), (az) => {
      const itd = (a) => Au.woodworth(a * Math.PI / 180) * 1000; const bal = (a, o) => T.opponentITD(itd(a), { s: 0.15, ...o }).balance;
      if (!(itd(az) > itd(az - 9))) return 'ITD not rising';
      if (!(bal(az) > bal(az - 9))) return 'balance not rising';
      if (Math.sign(bal(az)) !== Math.sign(az)) return 'wrong side';
      if (!near(bal(az), -bal(-az), 1e-12)) return 'not odd';
      if (!(bal(az, { gainL: 0.5 }) > bal(az))) return 'no bias after the lesion';
      return true;
    })),
});
