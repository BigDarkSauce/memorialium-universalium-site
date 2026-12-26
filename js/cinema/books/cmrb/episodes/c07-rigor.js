/**
 * Film c07 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof
 * runs the same js/core/cmrb functions the film draws with (./c07-values.js, ./c07-sets.js) over twenty or more cases.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as K from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

export const PROOFS = Object.freeze({
  'c07.facades': P('Cables only between two fronts, sandbags only between neighbours: the bipole AND rule (min(L, 1) + min(R, 1) > 1.5) never fires on one flank however strong, and fires on two exactly when their capped sum passes 1.5; short-range competition (typeTwoGap) always leaves the stronger boundary and breaks the weaker one exactly when strong ≥ weak/k.',
    () => every(grid([0, 0.3, 0.7, 0.8, 1, 3], [0, 0.3, 0.7, 0.8, 1, 3], [0.4, 0.5, 0.8]), ([L, R, k]) => {
      const b = K.bipoleAnd(L, R);
      if ((L === 0 || R === 0) && b.fires) return 'one flank fired';
      if (b.fires !== (Math.min(L, 1) + Math.min(R, 1) > 1.5)) return 'AND rule';
      const weak = Math.min(L, R); const strong = Math.max(L, R); if (strong === 0) return true;
      const g = K.typeTwoGap({ Jred: weak, Jblack: strong, k });
      if (!(g.black > 0) && strong > k * weak) return 'the stronger boundary fell';
      if (g.gap !== (strong >= weak / k)) return `gap ${g.gap} at ${weak}, ${strong}`;
      return true;
    })),
  'c07.double-filter': P('Two one-way valves into one tank: each simple cell is silent until its own polarity passes Γ, f(s) = [s − Γ]⁺; the tank (complex cell) is their sum, f(s) + f(−s) = [|s| − Γ]⁺, the same for s and −s, and zero for uniform light.',
    () => every(grid([-0.8, -0.5, -0.12, -0.05, 0, 0.05, 0.1, 0.3, 0.5, 0.9], [0, 0.1, 0.2]), ([s, G]) => {
      const f = K.simple(s, G); const c = K.complex(s, G);
      if (!near(f, Math.max(s - G, 0))) return 'simple';
      if (s <= G && f !== 0) return 'a valve opened below threshold';
      if (!near(c, Math.max(Math.abs(s) - G, 0)) || !near(c, K.complex(-s, G))) return 'complex';
      if (!near(c, K.simple(s, G) + K.simple(-s, G))) return 'not the sum of the two valves';
      if (K.complex(0, G) !== 0) return 'uniform light drove the tank';
      return true;
    })),
  'c07.end-gaps': P('Timbers are the computed orientation field: on a lattice the horizontal cell centred on a line\'s end responds exactly [min(w, L)/L − Γ]⁺ (zero, a gap, for widths below Γ·L), while the vertical cell on the line\'s side responds [min(w, W)/W − Γ]⁺ all along it.',
    () => every(grid([0.25, 0.5, 0.75, 1, 1.25, 2, 4, 6], [[3, 0.2], [3, 0.1], [1.5, 0.25]]), ([w, [L, Gamma]]) => {
      const W = 0.5; const f = C.orientationField({ width: w, xs: [0, w / 2], ys: [0, 2], L, W, Gamma });
      const end = f.at(0, 0, 0).c; const side = f.at(1, 1, 4).c;
      if (!near(end, C.endResponse(w, { L, Gamma }), 1e-9)) return `end ${end} against ${C.endResponse(w, { L, Gamma })}`;
      if ((end === 0) !== (w <= C.gapWidth({ L, Gamma }) + 1e-12)) return 'gap and width disagree';
      if (!near(side, Math.max(Math.min(w, W) / W - Gamma, 0), 1e-9)) return `side ${side}`;
      return true;
    })),
  'c07.end-cuts': P('Seesaws: with no input both outputs are zero (tonic balance); spatial inhibition i lowers the vertical seat to [T − i]⁺ and releases the horizontal one to min(i, T); along a line (endCutLine) no horizontal output inside it, and the first empty place past each end carries the largest horizontal output, k.',
    () => every(grid([0.5, 1, 2], [0, 0.2, 0.5, 0.8, 1.5], [[12, 2, 7], [10, 0, 5], [14, 4, 9]]), ([T, i, [n, from, to]]) => {
      const e = K.endCut({ tonic: T, inhibition: i });
      if (!near(e.wv, Math.max(T - i, 0)) || !near(e.yh, Math.min(i, T)) || e.yv !== 0) return 'two stages';
      if (i === 0 && (e.yh !== 0 || e.yv !== 0)) return 'no balance at rest';
      const line = K.endCutLine({ n, from, to, tonic: T, k: 0.8 });
      for (let p = from; p <= to; p++) if (line.yh[p] !== 0) return 'horizontal inside the line';
      const after = line.yh[to + 1]; if (!near(after, Math.min(0.8, T)) || after < Math.max(...line.yh.slice(to + 2))) return `end cut ${after}`;
      return true;
    })),
  'c07.neon-explained': P('The canal wall cracks exactly when the seawall is strong enough: w_red = [J_red − k·J_black]⁺ is zero iff J_black ≥ J_red/k, and lowering J_black below that seals the gap.',
    () => every(grid([0.2, 0.4, 0.6], [0.3, 0.6, 0.8, 1, 1.5, 2], [0.4, 0.5, 0.8]), ([r, b, k]) => {
      const g = K.typeTwoGap({ Jred: r, Jblack: b, k });
      if (g.gap !== (b >= r / k - 1e-12)) return `gap ${g.gap}`;
      if (!near(g.red, Math.max(r - k * b, 0))) return 'w_red';
      return true;
    })),
  'c07.bipoles': P('The bridge holds only with both anchors: capped poles make one flank give at most 1 < 1.5 for any input up to 100, two flanks fire iff their capped sum passes 1.5, and the chance a jittered inducer lands in the band is (band/jitter)^n, 0 for a sharp band.',
    () => every(grid([0, 0.5, 0.8, 1, 100], [0, 0.5, 0.8, 1, 100], [1, 2]), ([L, R, n]) => {
      const b = K.bipoleAnd(L, R);
      if ((L === 0 || R === 0) && b.fires) return 'one anchor held the bridge';
      if (b.fires !== (Math.min(L, 1) + Math.min(R, 1) > 1.5)) return 'AND';
      if (!near(K.alignment({ jitter: 10, band: 5, inducers: n }), 0.5 ** n) || K.alignment({ jitter: 10, band: 0, inducers: n }) !== 0) return 'alignment';
      return true;
    })),
  'c07.cc-loop': P('The worn path is the loop\'s winner: each square-law cycle keeps the shares summing to 1, squares the ratio of any two, and raises the leader\'s share, so after three cycles the leader holds the largest share it ever had.',
    () => every(grid([[0.4, 0.35, 0.25], [0.5, 0.3, 0.2], [0.34, 0.33, 0.33], [0.6, 0.4], [0.2, 0.3, 0.5]], [1, 2, 3, 4]), ([s, n]) => {
      const r = K.ccLoop(s, n); const lead = s.indexOf(Math.max(...s));
      for (let c = 0; c < n; c++) {
        const a = r.cycles[c]; const b = r.cycles[c + 1];
        if (!near(b.reduce((x, y) => x + y, 0), 1, 1e-12)) return 'shares do not sum to 1';
        if (!near(b[0] / b[1], (a[0] / a[1]) ** 2, 1e-9)) return 'ratio not squared';
        if (!(b[lead] >= a[lead] - 1e-15)) return 'the leader lost ground';
      }
      return true;
    })),
});
