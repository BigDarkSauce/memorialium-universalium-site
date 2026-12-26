/**
 * Film c06 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each runs the
 * same js/core/cmrb functions the film draws with (filling, shunting, c06-surface, through ./c06-values.js and the sets) over
 * twenty or more cases.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { mill, permeability, steady, rate, compartmentMean, coceToy, borderRatio, koffkaBenussi, kanizsaMinguzzi } from '../../../../core/cmrb/filling.js';
import { equilibrium, uncoupled, reflectanceShare } from '../../../../core/cmrb/shunting.js';
import { yarbus, balanceReading } from '../../../../core/cmrb/c06-surface.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const PROOFS = Object.freeze({
  'c06.dikes': P('When the square dikes sink (the rectangles\' boundaries fade), the ponds keep exactly the levels they had, the one once in black above the one once in white, and everything outside the rims becomes one level: contrast was fixed before filling-in.',
    () => every(grid([0.3, 0.5, 0.6], [0.05, 0.1, 0.2], [0.8, 0.9], [4, 6]), ([red, black, white, reach]) => {
      const y = yarbus({ red, black, white, reach });
      if (!near(y.before.diskBlack, y.after.diskBlack, 1e-9) || !near(y.before.diskWhite, y.after.diskWhite, 1e-9)) return 'a pond changed when the dikes sank';
      if (!(y.after.diskBlack > y.after.diskWhite)) return 'the disk once in black is not the lighter';
      const outside = y.profileAfter.filter((_, i) => !y.region[i].startsWith('disk'));
      if (Math.max(...outside) - Math.min(...outside) > 1e-12) return 'outside the rims is not one level';
      return true;
    })),
  'c06.coce': P('A sealed tank evens out to its total input over its size: on any walled line the steady state of the filling-in law has compartment means ΣX/(D·N), the framed cusp fills its raised half above its dipped half, and with the central wall removed one region remains.',
    () => every(grid([0.05, 0.1, 0.15], [4, 6, 10], [0.01, 0.05, 0.1]), ([amp, tau, D]) => {
      const stim = Array.from({ length: 120 }, (_, i) => (i < 60 ? 0.5 - amp * Math.exp(-(59 - i) / tau) : 0.5 + amp * Math.exp(-(i - 60) / tau)));
      const m = mill(stim, { D });
      for (const c of m.compartments) if (!near(c.mean, compartmentMean(m.feature.slice(c.from, c.to + 1), D), 1e-6 * (1 + Math.abs(c.mean)))) return `compartment ${c.from}-${c.to}`;
      if (!(m.compartments.length === 2 && m.compartments[1].mean > m.compartments[0].mean)) return 'framed halves not ordered';
      if (mill(stim, { D, openCentre: true }).compartments.length !== 1) return 'open variant not one region';
      const t = coceToy({ f: amp * 50, a: tau, D, joinedWidth: 100 });
      if (!near(t.closed.raised, -t.closed.dipped, 1e-12) || t.joined !== 0) return 'toy';
      const S = steady(m.feature, permeability(new Array(120).fill(0), { delta: 1, epsilon: 0, walls: m.walls }), D);
      if (Math.max(...rate(S, permeability(new Array(120).fill(0), { delta: 1, epsilon: 0, walls: m.walls }), m.feature, D).map(Math.abs)) > 1e-9) return 'not a steady state';
      return true;
    })),
  'c06.illuminant': P('The lantern is divided out where neighbours are compared across a border: wherever it hangs, a balance across the border reads within 0.02 of (R1 − R2)/(R1 + R2), one within a tray reads the light\'s own slope eps/I, and lighting disk and ring together leaves the disk\'s share unchanged while lighting the disk alone raises it.',
    () => every(grid([-4, -2, 0, 2, 4], [[0.8, 0.3], [0.6, 0.2], [0.9, 0.5], [0.4, 0.1]]), ([xl, [R1, R2]]) => {
      const L = { h: 3, P: 30 };
      const a = balanceReading({ x1: -0.06, x2: 0.06, R1, R2, xl, ...L });
      if (!near(a.reading, (R1 - R2) / (R1 + R2), 0.02)) return `across ${a.reading}`;
      const w = balanceReading({ x1: -2.6, x2: -1.4, R1, R2: R1, xl, ...L });
      if (!near(w.reading, w.eps / w.I, 1e-12)) return 'within is not eps/I';
      const s = reflectanceShare({ Rd: R1, Ra: R2 });
      if (!near(reflectanceShare({ Rd: R1, Ra: R2, Ld: 100, La: 100 }), s, 1e-12)) return 'share moved with the whole light';
      if (!(reflectanceShare({ Rd: R1, Ra: R2, Ld: 2 }) > s)) return 'disk light did not raise the share';
      return true;
    })),
  'c06.ratios-across': P('The scale across the fence reads the difference over sum [A(I+ε) − B(I−ε)]/[A(I+ε) + B(I−ε)], which equals the expanded [(A−B)I + (A+B)ε]/[(A+B)I + (A−B)ε], depends only on ε/I, nears (A − B)/(A + B) as ε/I shrinks, and within one field (A = B) is exactly ε/I.',
    () => every(grid([[0.8, 0.2], [0.5, 0.4], [0.3, 0.9]], [10, 100, 1000], [0.001, 0.01, 0.05]), ([[A, B], I, q]) => {
      const eps = q * I; const r = borderRatio({ A, B, I, eps });
      const expanded = ((A - B) * I + (A + B) * eps) / ((A + B) * I + (A - B) * eps);
      if (!near(r.exact, expanded, 1e-12)) return 'expansion';
      if (!near(borderRatio({ A, B, I: I * 7, eps: eps * 7 }).exact, r.exact, 1e-12)) return 'not a function of eps/I';
      if (!(Math.abs(borderRatio({ A, B, I, eps: eps / 10 }).exact - r.limit) < Math.abs(r.exact - r.limit))) return 'does not near the limit';
      if (!near(borderRatio({ A, B: A, I, eps }).exact, q, 1e-12)) return 'within is not eps/I';
      return true;
    })),
  'c06.mill': P('The four rooms turn in order and keep reflectance: for two bars under any even light or any gentle slope of light, the mill forms the same boundaries and fills the bars to within 1% of the even-light levels, the bars above the background.',
    () => every(grid([0.5, 1, 2, 5], [0, 0.5, 1, 1.5, 2]), ([k, g]) => {
      const bar = (i) => (i >= 30 && i < 45) || (i >= 75 && i < 90);
      const R = (i) => (bar(i) ? 0.8 : 0.4);
      const even = mill(Array.from({ length: 120 }, (_, i) => R(i) * k));
      const slope = mill(Array.from({ length: 120 }, (_, i) => R(i) * k * (1 - g / 4 + (g / 2) * (i / 119))));
      if (JSON.stringify(even.walls) !== JSON.stringify(slope.walls)) return `walls ${slope.walls}`;
      for (const c of [1, 3]) if (Math.abs(slope.compartments[c].mean - even.compartments[c].mean) > 0.01 * Math.abs(even.compartments[c].mean)) return `bar ${c}`;
      if (!(even.compartments[1].mean > even.compartments[2].mean)) return 'bars not above background';
      return true;
    })),
  'c06.good-competition': P('Sand under one lid keeps its proportions: x_i = B·I_i/(A + I) is a rest point of the shunting law, keeps the ratios θ_i at every intensity, and its total stays below B; without the lid (no off-surround) every active vessel tends to B.',
    () => every(grid([[1, 2, 1], [3, 1, 1], [1, 1, 5, 2]], [0.1, 1, 100, 1e4], [[1, 1], [2, 0.5]]), ([I0, k, [A, B]]) => {
      const I = I0.map((v) => v * k); const e = equilibrium(I, { A, B }); const T = I.reduce((a, b) => a + b, 0);
      for (let i = 0; i < I.length; i += 1) {
        const others = T - I[i]; const d = -A * e.x[i] + (B - e.x[i]) * I[i] - e.x[i] * others;
        if (Math.abs(d) > 1e-9 * (1 + T)) return `not at rest: ${d}`;
        if (!near(e.x[i] / e.total, I[i] / T, 1e-12)) return 'ratio lost';
      }
      if (!(e.total < B)) return 'total reached B';
      const bare = uncoupled(I0.map((v) => v * 1e6), { A, B });
      if (bare.some((x) => x < 0.99 * B)) return 'bare vessels do not reach the brim';
      return true;
    })),
  'c06.rings': P('A sector\'s level is its feature contour spread over its area: on rings of cells, two lines releasing F/2 to each side give sectors whose totals are both F, so levels in the ratio of the areas; the Koffka-Benussi halves, once split, fill to their own contrast over D.',
    () => every(grid([24, 40, 60], [0.25, 1 / 3], [0.5, 1, 2], [0.02, 0.05]), ([n, frac, F, D]) => {
      const small = Math.round(n * frac); const k = kanizsaMinguzzi({ n, small, F, D });
      if (!near(k.smallMean * small * D, F, 1e-6) || !near(k.largeMean * (n - small) * D, F, 1e-6)) return 'totals';
      if (!near(k.smallMean / k.largeMean, (n - small) / small, 1e-6)) return 'not the ratio of areas';
      const kb = koffkaBenussi({ n, ring: 0.5, left: 0.8, right: 0.2, D, delta: 100, split: true });
      if (!near(kb.leftMean, (0.5 - 0.8) / 1.3 / D, 1e-5) || !near(kb.rightMean, 0.3 / 0.7 / D, 1e-5)) return 'Koffka-Benussi halves';
      if (!(mean(Array.from(kb.S.subarray(0, n / 2))) < 0)) return 'left half not darker';
      return true;
    })),
});
