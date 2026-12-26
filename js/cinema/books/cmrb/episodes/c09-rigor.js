/**
 * Film c09 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof runs
 * the same js/core/cmrb functions the film draws with over twenty or more cases.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as A from '../../../../core/cmrb/art.js';
import * as L from '../../../../core/cmrb/learn.js';
import * as Sh from '../../../../core/cmrb/shunting.js';
import * as D from '../../../../core/cmrb/dipole.js';
import * as G from '../../../../core/cmrb/gate.js';
import { LETTERS } from './c09-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const between = (x, a, b) => x >= Math.min(a, b) - 1e-12 && x <= Math.max(a, b) + 1e-12;

export const PROOFS = Object.freeze({
  'c09.seals': P('Wax creeps only under a lit candle: with the gate open the instar trace moves from z0 toward h and stays between them, closing the share 1 − e^(−ft) of the gap; with the gate shut (f = 0) it does not move at all, whatever the signal, while passive decay with the category idle falls toward zero.',
    () => every(grid([0, 0.2, 0.9], [0, 0.5, 1], [0, 0.5, 1, 2], [0.5, 3]), ([z0, h, f, t]) => {
      const z = L.gsd(z0, h, 1, f, t);
      if (f === 0 && z !== z0) return 'a shut gate moved the wax';
      if (!between(z, z0, h)) return 'overshoot';
      if (f > 0 && Math.abs(h - z0) > 0 && !near((z - z0) / (h - z0), 1 - Math.exp(-f * t))) return 'share of the gap';
      const idle = L.passiveDecay([z0], 0, [h], 1, t)[0];
      if (z0 > 0 && !(idle < z0)) return 'idle passive decay did not forget';
      return true;
    })),
  'c09.dot-product': P('The vane that faces the wind most squarely catches most: for unit weight vectors T_j = S·z_j = |S| cos θ_j, the winner has the smallest angle, and each tuning step z ← z + r(S − z) raises the winner\'s cosine toward 1.',
    () => every(grid([[0.8, 0.6, 0], [0.6, 0, 0.8], [0, 1, 0], [0.48, 0.6, 0.64]], [0.25, 0.5, 0.75], [1, 2]), ([S, r, k]) => {
      const Z = [[0.6, 0.8, 0], [0, 0.6, 0.8], [0.8, 0, 0.6]];
      const { T, winner } = A.choice(S, Z); const cos = Z.map((z) => A.cosine(S, z));
      if (T.some((t, j) => !near(t, Math.hypot(...S) * cos[j]))) return 'T is not |S| cos θ';
      if (cos[winner] < Math.max(...cos) - 1e-12) return 'the winner is not the most parallel';
      const run = A.tune(S, Z[winner], r, k);
      for (let i = 1; i < run.length; i++) if (run[i].cos < run[i - 1].cos - 1e-12) return 'tuning turned the vane away';
      return true;
    })),
  'c09.mercury-cups': P('A fixed measure shared among cups: the feedforward shunting equilibrium keeps every ratio I_i/I exactly, its total B I/(A + I) stays below B and grows with the input, whatever the input pattern and scale.',
    () => every(grid([[1, 2, 3, 4], [5, 1, 1, 1], [0.1, 0.2, 0.3], [2, 2]], [0.1, 1, 10, 100], [0.5, 1]), ([I0, s, A0]) => {
      const I = I0.map((v) => v * s); const r = Sh.equilibrium(I, { A: A0, B: 1 }); const tot = I.reduce((a, b) => a + b, 0);
      if (r.x.some((x, i) => !near(x / r.total, I[i] / tot, 1e-12))) return 'a ratio changed';
      if (!(r.total < 1)) return 'the total reached B';
      const more = Sh.equilibrium(I.map((v) => v * 2), { A: A0, B: 1 });
      if (!(more.total > r.total)) return 'more input did not raise the total';
      return true;
    })),
  'c09.reseal': P('The ring keeps only what both share: X* = I ∧ w is a subset of the input and of the prototype, the match |X*|/|I| lies in [0, 1], and the learned prototype I ∧ w never gains a feature, so pressing it again on the same input matches fully.',
    () => every(grid(LETTERS, LETTERS), ([a, b]) => {
      const X = A.and(a.v, b.v);
      if (X.some((x, i) => x && !(a.v[i] && b.v[i]))) return 'X* has a feature outside I or w';
      const m = A.size(X) / A.size(a.v); if (m < 0 || m > 1) return 'match out of range';
      if (A.size(A.and(a.v, X)) !== A.size(X)) return 'the new prototype does not match its input fully';
      return true;
    })),
  'c09.cycle': P('Keys are tried in order of choice and refused exactly when they fail vigilance: in every ART 1 presentation of our letters, each reset category had a match below ρ, the categories were tried in non-increasing choice value, and the accepted one (or a new one) passes ρ.',
    () => every(grid([0.3, 0.5, 0.65, 0.8, 0.9], [0, 1, 2, 3]), ([rho, order]) => {
      const list = order === 0 ? LETTERS : order === 1 ? [...LETTERS].reverse() : [...LETTERS.slice(order * 2), ...LETTERS.slice(0, order * 2)];
      const r = A.art1(list, { rho });
      for (const s of r.trace) {
        for (const x of s.resets) if (!(x.match < rho)) return `${s.id}: a reset at match ${x.match} ≥ ρ`;
        for (let i = 1; i < s.resets.length; i++) if (s.resets[i].T > s.resets[i - 1].T + 1e-12) return 'tried out of order';
        if (!(s.match >= rho - 1e-12)) return `${s.id}: accepted below ρ`;
      }
      return r.trace.length === LETTERS.length ? true : 'a letter was not presented';
    })),
  'c09.crier': P('The bell reaches every office alike, yet only the busy ones answer: an arousal step ΔI leaves an idle dipole (J = 0) at OFF = 0 for every I and ΔI, and gives an active one (J > 0, linear signal) the rebound ABJ(ΔI − A)/((A + I)(A + I + J)), positive once ΔI > A; habituation is why: the busier channel holds less transmitter, y = AB/(A + S).',
    () => every(grid([0.5, 1, 2], [0, 0.5, 1, 2], [0.5, 2, 3], [1]), ([I, J, dI, Ar]) => {
      const off = D.arousalStep({ I, J, dI, A: Ar, B: 1 });
      if (J === 0 && Math.abs(off) > 1e-12) return 'an idle dipole rebounded';
      if (J > 0 && !near(off, (Ar * J * (dI - Ar)) / ((Ar + I) * (Ar + I + J)))) return 'rebound formula';
      if (J > 0 && dI > Ar && !(off > 0)) return 'no rebound at the active dipole';
      if (!(G.steady(I + J + 1e-9, { A: Ar, B: 1 }).y < G.steady(I, { A: Ar, B: 1 }).y) && J > 0) return 'the busier gate is not more habituated';
      return true;
    })),
  'c09.vigilance': P('The balance tips toward search exactly when ρ exceeds the match ratio: ρ|I| − |X*| > 0 ⇔ ρ > |X*|/|I| for all sizes, the boundary counts as resonance, and with no feedback (X* = I, ρ ≤ 1) the net is never positive.',
    () => every(grid([0.3, 0.65, 0.7, 0.75, 0.818, 0.85, 1], [10, 11, 14], [0, 7, 9, 10]), ([rho, nI, nX0]) => {
      const nX = Math.min(nX0, nI); const v = A.vigilance(rho, nI, nX);
      if (!near(v.net, rho * nI - nX)) return 'net';
      if ((v.net > 1e-12) !== (rho > nX / nI + 1e-12)) return 'search and the ratio disagree';
      if (A.vigilance(rho, nI, nI).net > 1e-12) return 'bottom-up mode alarmed';
      if (Math.abs(v.net) < 1e-12 && !v.resonance) return 'the boundary reset';
      return true;
    })),
});
