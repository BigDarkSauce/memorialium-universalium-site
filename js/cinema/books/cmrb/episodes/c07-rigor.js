/**
 * Film c07 (book cmrb): the proofs of its cast (docs/rebuild/cinema/02-MATTER.md, "the rigor of a metaphor"). Each proof
 * runs the same js/core/cmrb functions the film draws with (./c07-values.js, ./c07-sets.js) over twenty or more cases that
 * could fail: a second route to the same number (sampled lobes against a closed form, a bisection against a printed
 * threshold, a filling-in solve, an iterated loop against its closed form), or a property checked where it could break, and
 * one negative control each (a deliberately wrong model that the same check must refuse; it counts as a case).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as K from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';
import { permeability, steady } from '../../../../core/cmrb/filling.js';
import { NEON_GAP, AND_ONE, AND_TWO, LOOP, ALIGN } from './c07-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** The smallest x in [lo, hi] where the monotone predicate turns true, by bisection (a search, not the closed form). */
const bisect = (pred, lo, hi, iters = 80) => { for (let i = 0; i < iters; i++) { const m = (lo + hi) / 2; if (pred(m)) hi = m; else lo = m; } return hi; };

/** The one-flank and two-flank checks of the AND rule, run on any pole rule `and(L, R)`; returns true or a fault. */
function andChecks(and, L, R) {
  if ((L === 0 || R === 0) && and(L, R).fires) return 'one flank fired';
  if (L >= 0.8 && R >= 0.8 && !and(L, R).fires) return 'two strong flanks failed';
  if (Math.min(L, R) <= 0.5 && and(L, R).fires) return 'a flank of 0.5 or less was completed';
  if (and(L, R).fires && (!and(L + 0.5, R).fires || !and(L, R + 0.5).fires)) return 'more input broke a grouping';
  return true;
}

/** Light averaged over a simple cell's + lobe [0, W] and − lobe [−W, 0] across an edge at e (a on the left, b on the right), sampled at midpoints. */
function lobeInput(a, b, e, W = 0.5, nu = 1000) {
  let plus = 0; let minus = 0;
  for (let k = 0; k < nu; k++) { const u = ((k + 0.5) * W) / nu; plus += u < e ? a : b; minus += -u < e ? a : b; }
  return (plus - minus) / nu;
}

/** A red line (cells 0-9, feature source 1 each) meets the circle (cells 10-29, no source); the red boundary at link 9 blocks by w_red. */
function neonFill(wRed, D = 0.01) {
  const n = 30; const X = new Array(n).fill(0); for (let i = 0; i < 10; i++) X[i] = 1;
  const z = new Array(n).fill(0); z[9] = wRed;
  const S = steady(X, permeability(z, { delta: 1, epsilon: 1e9 }), D);
  const mean = (i0, i1) => { let s = 0; for (let i = i0; i < i1; i++) s += S[i]; return s / (i1 - i0); };
  return { cross: mean(0, 10), circle: mean(10, n) };
}

/** A row of bipole cells (positions 0..30) with inducers at `at`, strength s, poles reaching `range`: which cells fire. */
function bipoleRow(at, s, { range = 8, bound = 1 } = {}) {
  const fired = [];
  for (let x = 0; x <= 30; x++) {
    let L = 0; let R = 0;
    for (const p of at) { if (p < x && x - p <= range) L += s; if (p > x && p - x <= range) R += s; }
    if (!at.includes(x) && K.bipoleAnd(L, R, { bound }).fires) fired.push(x);
  }
  return fired;
}

/** The fraction of a midpoint grid of jitters in [−jitter, jitter] (M points per inducer, n = 1 or 2) inside ±band for every inducer: a count. */
function alignCount(jitter, band, n, M = 200) {
  const t = Array.from({ length: M }, (_, k) => -jitter + ((k + 0.5) * 2 * jitter) / M); const ok = (x) => Math.abs(x) <= band;
  let hit = 0;
  if (n === 1) { for (const x of t) if (ok(x)) hit += 1; return hit / M; }
  for (const x of t) for (const y of t) if (ok(x) && ok(y)) hit += 1;
  return hit / (M * M);
}

export const PROOFS = Object.freeze({
  'c07.facades': P('Cables only between two fronts, sandbags only between neighbours. For 8 × 8 flank inputs from 0 to 100 and three competition shares k (192 cases): the capped AND rule never fires on one flank however strong, always fires on two flanks of 0.8 or more, never completes a flank of 0.5 or less, and more input never breaks a grouping; short-range competition (typeTwoGap) always leaves the stronger boundary standing, and the weaker breaks from the strength found by bisecting on the computed w_weak alone, which equals the threshold the function reports (weak/k). Negative control: uncapped poles fire on one flank of 3, which the check catches.',
    () => control(every(grid([0, 0.3, 0.5, 0.7, 0.8, 1, 3, 100], [0, 0.3, 0.5, 0.7, 0.8, 1, 3, 100], [0.4, 0.5, 0.8]), ([L, R, k]) => {
      const a = andChecks((x, y) => K.bipoleAnd(x, y), L, R); if (a !== true) return a;
      const weak = Math.min(L, R); const strong = Math.max(L, R); if (weak === 0) return true;
      const g = K.typeTwoGap({ Jred: weak, Jblack: strong, k });
      if (strong > weak && !(g.black > 0)) return 'the stronger boundary fell';
      const found = bisect((b) => K.typeTwoGap({ Jred: weak, Jblack: b, k }).red === 0, 0, 10 * weak / k);
      if (!near(found, g.threshold, 1e-9 * (1 + g.threshold))) return `break found at ${found}, reported ${g.threshold}`;
      if (Math.abs(strong - found) > 1e-9 && g.gap !== (strong > found)) return 'the break disagrees with the bisected threshold';
      return true;
    }), () => andChecks((x, y) => K.bipoleAnd(x, y, { bound: Infinity }), 3, 0) !== true, 'uncapped poles fired on one flank')),
  'c07.double-filter': P('Two one-way valves into one tank, fed by a real edge: for five luminance pairs, five edge offsets and three thresholds Γ (75 cases), the lobe input s sampled at 1000 midpoints of each lobe equals the closed form (b − a)(1 − |e|/W); the edge and its reverse (luminances swapped, sampled afresh) never open both polarity valves; the tank (complex cell) reads the same for the edge and its reverse and equals [|b − a|(1 − |e|/W) − Γ]⁺; uniform light (a = b) leaves it empty. Negative control: a tank fed by one valve alone reads differently for an edge and its reverse, which the check catches.',
    () => {
      const tank = (s, G) => K.complex(s, G);
      const check = (cell, a, b, e, G) => {
        const W = 0.5; const s = lobeInput(a, b, e, W); const rev = lobeInput(b, a, e, W);
        if (!near(s, (b - a) * (1 - Math.abs(e) / W), 1e-9)) return `sampled s ${s}`;
        if (K.simple(s, G) > 0 && K.simple(rev, G) > 0) return 'both polarity valves opened';
        if (!near(cell(s, G), cell(rev, G), 1e-12)) return 'the tank told the edge from its reverse';
        if (!near(cell(s, G), Math.max(Math.abs(b - a) * (1 - Math.abs(e) / W) - G, 0), 1e-9)) return 'tank against the closed form';
        if (a === b && cell(s, G) !== 0) return 'uniform light filled the tank';
        return true;
      };
      return control(every(grid([[0.2, 0.7], [0.7, 0.2], [0.5, 0.5], [0.1, 0.9], [0.9, 0.4]], [-0.3, -0.1, 0, 0.15, 0.35], [0, 0.1, 0.2]), ([[a, b], e, G]) => check(tank, a, b, e, G)),
        () => check((s, G) => K.simple(s, G), 0.2, 0.7, 0, 0.1) !== true, 'one valve alone read an edge and its reverse alike');
    }),
  'c07.end-gaps': P('Timbers are the computed orientation field: on a lattice the horizontal cell centred on a line\'s end responds exactly [min(w, L)/L − Γ]⁺ (zero, a gap, for widths below Γ·L), while the vertical cell on the line\'s side responds [min(w, W)/W − Γ]⁺ all along it.',
    () => every(grid([0.25, 0.5, 0.75, 1, 1.25, 2, 4, 6], [[3, 0.2], [3, 0.1], [1.5, 0.25]]), ([w, [L, Gamma]]) => {
      const W = 0.5; const f = C.orientationField({ width: w, xs: [0, w / 2], ys: [0, 2], L, W, Gamma });
      const end = f.at(0, 0, 0).c; const side = f.at(1, 1, 4).c;
      if (!near(end, C.endResponse(w, { L, Gamma }), 1e-9)) return `end ${end} against ${C.endResponse(w, { L, Gamma })}`;
      if ((end === 0) !== (w <= C.gapWidth({ L, Gamma }) + 1e-12)) return 'gap and width disagree';
      if (!near(side, Math.max(Math.min(w, W) / W - Gamma, 0), 1e-9)) return `side ${side}`;
      return true;
    })),
  'c07.end-cuts': P('Seesaws past the line end: for three tonic levels, three inhibition strengths k up to half the gain (0.4, 0.8 and 1, where mid-line vertical drive just meets the tonic level) and three lines (27 cases) the two-stage line (endCutLine) gives no horizontal output on the line, its largest horizontal output at the first empty place past each end, equal to what the single-place seesaw (endCut) gives with one-sided inhibition there, falling off and gone beyond the range; mid-line vertical outputs are below the end cells\' (endstopping); and the seesaw at rest is level (both outputs 0). Negative control: without the second, perpendicular stage the horizontal seat stays up along the line, which the check catches.',
    () => {
      const check = (yhOf, T, k, n, from, to) => {
        const line = K.endCutLine({ n, from, to, tonic: T, k }); const yh = yhOf(line, T); const r = 3;
        for (let p = from; p <= to; p++) if (yh[p] !== 0) return 'horizontal output on the line';
        const top = Math.max(...yh); const one = K.endCut({ tonic: T, inhibition: k }).yh;
        for (const e of [from - 1, to + 1]) {
          if (e < 0 || e >= n) continue;
          if (!(yh[e] > 0) || !near(yh[e], top, 1e-12)) return `end cut at ${e} is not the largest`;
          if (!near(yh[e], one, 1e-12)) return 'the line and the single seesaw disagree';
        }
        for (let p = 0; p < n; p++) {
          const d = p < from ? from - p : p > to ? p - to : 0;
          if (d > r && yh[p] !== 0) return 'an end cut beyond the range';
          if (d >= 2 && d <= r + 1 && yh[p] > yh[p + (p < from ? 1 : -1)] + 1e-12) return 'not falling away from the end';
        }
        const mid = line.yv[Math.floor((from + to) / 2)];
        if (!(mid < line.yv[from] && mid < line.yv[to])) return 'no endstopping';
        const rest = K.endCut({ tonic: T, inhibition: 0 }); if (rest.yh !== 0 || rest.yv !== 0) return 'no balance at rest';
        return true;
      };
      return control(every(grid([0.5, 1, 2], [0.4, 0.8, 1], [[12, 2, 9], [14, 4, 10], [16, 3, 12]]), ([T, k, [n, from, to]]) => check((l) => l.yh, T, k, n, from, to)),
        () => check((l, T) => l.yh.map(() => T), 1, 0.8, 12, 2, 9) !== true, 'a one-stage seesaw kept no horizontal output on the line');
    }),
  'c07.neon-explained': P('The canal wall cracks exactly when the seawall is strong enough, and only then does red seep in. For three red strengths, three shares k and five black strengths around the threshold (45 cases): bisecting on J_black with only the computed w_red finds the crack at J_red/k as typeTwoGap reports (the film\'s 0.8 for 0.4 and 0.5), and a filling-in solve of a red line whose end is blocked in proportion to w_red puts more than a tenth of the line\'s level into the circle exactly when the crack is open (under a thousandth when sealed). Negative control: the rule "cracks from k·J_red" is refuted by a computed w_red > 0 between k·J_red and J_red/k.',
    () => control(every(grid([0.2, 0.4, 0.6], [0.4, 0.5, 0.8], [0.5, 0.9, 0.98, 1.02, 2]), ([r, k, f]) => {
      const thr = bisect((b) => K.typeTwoGap({ Jred: r, Jblack: b, k }).red === 0, 0, 10 * r / k);
      const g = K.typeTwoGap({ Jred: r, Jblack: f * thr, k });
      if (!near(thr, g.threshold, 1e-9)) return `crack found at ${thr}, reported ${g.threshold}`;
      if (g.gap !== (f > 1)) return 'the crack disagrees with the bisected threshold';
      const fill = neonFill(g.red); const seeps = fill.circle > 0.1 * fill.cross;
      if (seeps !== g.gap) return `circle ${fill.circle} against line ${fill.cross}`;
      if (!g.gap && !(fill.circle < 1e-3 * fill.cross)) return 'a sealed wall leaked';
      return near(NEON_GAP.threshold, 0.8, 1e-12) && NEON_GAP.red === 0 ? true : 'the film\'s worked gap';
    }), () => [[0.4, 0.5], [0.2, 0.8], [0.6, 0.4]].every(([r, k]) => K.typeTwoGap({ Jred: r, Jblack: (r * k + r / k) / 2, k }).red > 0), 'cracking from k·J_red')),
  'c07.bipoles': P('The bridge holds only with both anchors, and only between them. On a row of 31 bipole cells with poles reaching 8 places, for five inducer pairs and four strengths (0.8 to 100), the cells that fire are exactly those strictly between the inducers within reach of both, and with one inducer alone none fires (40 configurations); the film\'s one pole gives 1 < 1.5 and two poles 1.6; the chance that n jittered inducers (±10°) all land in the band, counted on a 200-point grid per inducer, equals (band/jitter)^n for bands 0, 2.5, 5 and 10 and n = 1, 2 (8 cases), 0.5 and 0 as the film prints. Negative control: with uncapped poles one strong inducer completes outward into space, which the check catches.',
    () => {
      const row = (pair, s, bound) => {
        const [a, b] = pair; const two = bipoleRow([a, b], s, { bound }); const one = bipoleRow([a], s, { bound });
        const want = []; for (let x = a + 1; x < b; x++) if (x - a <= 8 && b - x <= 8) want.push(x);
        if (JSON.stringify(two) !== JSON.stringify(want)) return `fired ${two} against ${want}`;
        return one.length === 0 ? true : 'one anchor held the bridge';
      };
      const r1 = every(grid([[5, 12], [5, 20], [10, 13], [3, 25], [8, 16]], [0.8, 1, 3, 100], [2, 1]), ([pair, s, kind]) => (kind === 2 ? row(pair, s, 1) : (bipoleRow([pair[0]], s).length === 0 ? true : 'one anchor held the bridge')));
      if (!r1.ok) return r1;
      const r2 = every(grid([0, 2.5, 5, 10], [1, 2]), ([band, n]) => (near(alignCount(10, band, n), K.alignment({ jitter: 10, band, inducers: n }), 1e-12) ? true : `band ${band}, n ${n}`));
      if (!r2.ok) return { ...r2, cases: r1.cases + r2.cases };
      const film = AND_ONE.sum === 1 && !AND_ONE.fires && near(AND_TWO.sum, 1.6) && AND_TWO.fires && near(ALIGN.one, 0.5) && ALIGN.sharp === 0;
      if (!film) return { ok: false, cases: r1.cases + r2.cases, fault: 'the film\'s printed values' };
      return control({ ok: true, cases: r1.cases + r2.cases }, () => row([5, 12], 3, Infinity) !== true, 'uncapped poles grew a bridge outward');
    }),
  'c07.cc-loop': P('The worn path is the loop\'s winner: for five starting share sets and one to four cycles (20 cases), the shares the loop iterates equal the closed form s_i^(2^n)/Σ s_j^(2^n) after every cycle, keep their ranking, and the leader\'s share rises every cycle, so after the last cycle the leader holds the largest share it ever had (the film\'s 0.40 becomes 0.732 in three). Negative control: a linear loop (no squaring) leaves the leader where it was, which the check catches.',
    () => {
      const check = (loop, s, n) => {
        const r = loop(s, n); const lead = s.indexOf(Math.max(...s)); const tot = s.reduce((a, b) => a + b, 0);
        for (let c = 1; c <= n; c++) {
          const p = 2 ** c; const z = s.reduce((a, x) => a + (x / tot) ** p, 0);
          for (let i = 0; i < s.length; i++) if (!near(r.cycles[c][i], (s[i] / tot) ** p / z, 1e-12)) return `cycle ${c} against the closed form`;
          for (let i = 0; i < s.length; i++) for (let j = 0; j < s.length; j++) if (s[i] > s[j] && !(r.cycles[c][i] > r.cycles[c][j])) return 'ranking lost';
          if (!(r.cycles[c][lead] > r.cycles[c - 1][lead])) return 'the leader did not gain';
        }
        return true;
      };
      const linear = (s, n) => { const t = s.reduce((a, b) => a + b, 0); const c0 = s.map((x) => x / t); return { cycles: Array.from({ length: n + 1 }, () => c0) }; };
      const r = every(grid([[0.4, 0.35, 0.25], [0.5, 0.3, 0.2], [0.34, 0.33, 0.33], [0.6, 0.4], [0.2, 0.3, 0.5]], [1, 2, 3, 4]), ([s, n]) => check(K.ccLoop, s, n));
      if (r.ok && !(near(LOOP.cycles[0][0], 0.4, 1e-12) && Math.abs(LOOP.cycles[3][0] - 0.732) < 5e-4)) return { ok: false, cases: r.cases, fault: 'the film\'s shares' };
      return control(r, () => check(linear, [0.4, 0.35, 0.25], 3) !== true, 'a linear loop let the leader gain');
    }),
});
