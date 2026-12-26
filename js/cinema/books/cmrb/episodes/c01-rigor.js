/**
 * Station c01 (book cmrb): the proofs of its casts, for the overture and its three dives (docs/rebuild/cinema/02-MATTER.md,
 * "the rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with over twenty or more cases that could
 * fail, or over a declared exhaustive domain, and checks what the film shows (often the very function the set draws with).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { equilibrium, singleCell } from '../../../../core/cmrb/shunting.js';
import { steady as dipoleSteady, offsetRebound, invertedU } from '../../../../core/cmrb/dipole.js';
import { gsd, forgetting } from '../../../../core/cmrb/learn.js';
import { matchCell } from '../../../../core/cmrb/art.js';
import { bipoleAnd, bipole } from '../../../../core/cmrb/boundary.js';
import { row } from '../../../../core/cmrb/c08-matching.js';
import { difference } from '../../../../core/cmrb/motor.js';
import { recurrent, power } from '../../../../core/cmrb/signal.js';
import { switches, lightRead, beadThread, edgeReadings, recoverEdge, clayRun, junction, leak } from '../../../../core/cmrb/c01-overture.js';
import { glowOf } from './c01-sets.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const P0 = { A: 0.5, B: 1, C: 1 };
const bits = (k, n) => Array.from({ length: n }, (_, i) => (k >> i) & 1);
const ORDERS = ['ABCDEFGH', 'HGFEDCBA', 'BADCFEHG', 'CDEFGHAB'];

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c01 -------------------------------------------------
  'c01.gap': P('One equation read in two inks: for six reflectance patterns under four lights (1 to 1000), the shunting cells keep every ratio of the pattern (the seen greys) and keep their total below B; and at the brightest light the all-or-none switches read every patch as 1, losing the pattern the cells keep.',
    () => {
      const pats = [[0.2, 0.4, 0.8], [0.1, 0.5, 0.9], [0.3, 0.3, 0.6], [0.05, 0.2, 0.7], [0.6, 0.7, 0.8], [0.25, 0.5, 1]];
      return every(grid(pats.map((_, i) => i), [1, 10, 100, 1000]), ([i, L]) => {
        const R = pats[i]; const r = lightRead(R, L, { A: 1, B: 1 }); const top = Math.max(...R);
        if (!R.every((v, k) => near(r.ratios[k], v / top))) return `pattern ${i} at ${L}: ratios ${r.ratios}`;
        if (!(r.total < 1)) return `total ${r.total}`;
        if (L === 1000 && !switches(R.map((v) => v * L), 0.5).every((s) => s === 1)) return 'the switches kept the pattern';
        if (L === 1000 && new Set(r.x.map((v) => v.toFixed(9))).size !== new Set(R).size) return 'the cells lost the pattern';
        return true;
      });
    }),
  'c01.illusion': P('The thread the film draws is the bipoles\' boundary: over every column of eight rows with or without a line end (256) and every bipole cell along it and one beyond each end (9), a cell lies on a drawn span exactly when the AND rule fires (a line end on the row just above and the row just below).',
    () => every(grid(Array.from({ length: 256 }, (_, k) => k), Array.from({ length: 9 }, (_, k) => k - 1)), ([cfg, k]) => {
      const ends = bits(cfg, 8); const t = beadThread(ends, 1);
      const drawn = t.spans.some(([a, b]) => k >= a && k < b);
      const L = k >= 0 && ends[k] ? 1 : 0; const R = k + 1 < 8 && ends[k + 1] ? 1 : 0;
      const fires = bipoleAnd(L, R).fires;
      return drawn === fires || `config ${cfg}, cell ${k}: drawn ${drawn}, bipole ${fires}`;
    }), { cases: 2304, domain: 'all 256 columns of eight rows × 9 bipole cells (one beyond each end)' }),
  'c01.clay': P('Pressed only where it matches: for four orders of our letters and five vigilances (20 runs of four epochs), the matching rule never adds a feature to a prototype, keeps the first letter\'s tablet, and changes nothing in the fourth epoch; replacing the winner by the input (no matching) overwrites a prototype with features it lacked in every run.',
    () => every(grid(ORDERS, [0.5, 0.6, 0.7, 0.8, 0.9]), ([o, rho]) => {
      const m = clayRun(o, rho, 'match', 4); const r = clayRun(o, rho, 'replace', 4);
      if (m.gained || !m.firstKept) return `${o} ρ ${rho}: the matching rule overwrote`;
      if (m.perEpoch[3].fresh || m.perEpoch[3].changed) return `${o} ρ ${rho}: still changing in epoch 4`;
      if (!r.gained || r.firstKept) return `${o} ρ ${rho}: replacing did not overwrite`;
      return true;
    })),
  'c01.lanterns': P('A lantern lights exactly where both flames meet: over every beam position (4), with expectation on or off and input on or off, at all eight cells (128 cases), the cell\'s x equals (B E − C N)/(A + E + N) computed afresh, the lantern is lit iff the cell has both input and expectation, and a prime alone never fires.',
    () => every(grid([0, 1, 2, 3], [0, 1], [0, 1], [0, 1, 2, 3, 4, 5, 6, 7]), ([shift, ex, inp, i]) => {
      const c = row({ shift, expect: !!ex, input: !!inp }).cells[i];
      const x = (P0.B * c.E - P0.C * c.N) / (P0.A + c.E + c.N);
      if (!near(c.x, x)) return `x ${c.x} vs ${x}`;
      if ((glowOf(c) === 'lit') !== (c.b === 1 && c.t === 1)) return `shift ${shift} cell ${i}: lit ${glowOf(c)} with b ${c.b} t ${c.t}`;
      if (c.kind === 'prime' && c.fires) return 'a prime fired';
      return true;
    }), { cases: 128, domain: 'beam positions 0-3 × expectation on/off × input on/off × eight cells' }),
  'c01.surveyors': P('Neither surveyor alone, both together: for twelve signed contrasts and two thresholds (24 edges), the boundary reading is the same for an edge and its reverse, its two polarity cells are never both on, and the edge is rebuilt exactly from the boundary\'s strength and the surface\'s lighter side, while the boundary with the wrong side gives the reverse edge.',
    () => every(grid([0.15, 0.3, 0.45, 0.6, 0.75, 0.9, -0.15, -0.3, -0.45, -0.6, -0.75, -0.9], [0.05, 0.1]), ([s, G]) => {
      const a = edgeReadings(s, G); const b = edgeReadings(-s, G);
      if (!near(a.boundary, b.boundary)) return `boundary ${a.boundary} vs ${b.boundary}`;
      if (a.on > 0 && a.off > 0) return 'both polarities on';
      if (!near(recoverEdge(a.boundary, a.lighter, G), s)) return `rebuilt ${recoverEdge(a.boundary, a.lighter, G)} not ${s}`;
      if (!near(recoverEdge(a.boundary, -a.lighter, G), -s)) return 'the wrong side did not reverse';
      return true;
    })),
  'c01.bells': P('Match by excitation can resonate, match by subtraction cannot: for six decay rates and four target vectors (24 cases), a matched feature cell under the counting rule stays active (x > 0) and a mismatched one is silenced (x ≤ 0), while the motor map\'s difference vector T − P is exactly zero at the match and nonzero off it.',
    () => {
      const Ts = [[0.4, 0.7], [1, 0], [0.2, 0.2], [0.9, 0.3]];
      return every(grid([0.1, 0.25, 0.5, 1, 2, 4], [0, 1, 2, 3]), ([A, k]) => {
        const T = Ts[k]; const m = matchCell({ A, B: 1, C: 1, E: 2, N: 1 }); const mm = matchCell({ A, B: 1, C: 1, E: 1, N: 1 });
        if (!(m > 0) || mm > 0) return `A ${A}: match ${m}, mismatch ${mm}`;
        if (!difference(T, T).every((v) => v === 0)) return 'T − P not zero at the match';
        if (difference(T, T.map((v) => v + 0.1)).every((v) => v === 0)) return 'T − P zero off the match';
        return true;
      });
    }),
  'c01.laws': P('Three laws as the motifs show them: for six input patterns at four scales (24 cases), STM keeps the ratios with a total below B and growing with the input; for the same 24 tonic and phasic pairs the MTM dipole\'s rebound equals its ON output times f(I)/A and decays at A + f(I); and an LTM trace moves toward its target only while its gate is open.',
    () => {
      const pats = [[2, 4, 8], [1, 1, 2], [3, 5, 7], [0.5, 1, 4], [6, 6, 6], [1, 2, 9]];
      return every(grid([0, 1, 2, 3, 4, 5], [0.5, 1, 10, 100]), ([i, s]) => {
        const I = pats[i].map((v) => v * s); const e = equilibrium(I, { A: 1, B: 1 }); const e0 = equilibrium(pats[i], { A: 1, B: 1 });
        if (!I.every((v, k) => near(e.x[k] / e.x[2], v / I[2]))) return 'STM ratios';
        if (!(e.total < 1) || (s > 1 && !(e.total > e0.total))) return `STM total ${e.total}`;
        const Iton = 0.25 + 0.25 * i; const J = s / 10; const d = dipoleSteady({ I: Iton, J, A: 1, B: 1 });
        if (!near(d.rebound, (d.on * Iton) / 1)) return `rebound ${d.rebound} vs ${d.on * Iton}`;
        if (!near(offsetRebound(1, { I: Iton, J, A: 1, B: 1 }), d.rebound * Math.exp(-(1 + Iton)))) return 'rebound decay';
        if (gsd(0.2, 1, 1, 0, s) !== 0.2 || !(gsd(0.2, 1, 1, 1, s) > 0.2)) return 'LTM gate';
        return true;
      });
    }),

  // ------------------------------------------------------------- dive c01d1 -----------------------------------------------
  'c01d1.bag-tricks': P('One knot in two garments: the same shunting module keeps ratios whether it holds three lights or two category choices; for 24 cases (twelve patterns of three, twelve pairs) its activities sum below B and stand in the inputs\' proportions, and the pair\'s share x_A/(x_A + x_B) equals T_A/(T_A + T_B) for every decay.',
    () => {
      const tri = grid([0.5, 2, 8], [1, 3], [0.2, 5]).slice(0, 12);
      const pairs = grid([0.3, 1, 4], [0.5, 2], [0.1, 3]).slice(0, 12);
      return every([...tri.map((t) => ['tri', t]), ...pairs.map((p) => ['pair', p])], ([k, v]) => {
        if (k === 'tri') { const e = equilibrium(v, { A: 1, B: 1 }); return (e.total < 1 && v.every((x, j) => near(e.x[j] / e.x[0], x / v[0]))) || `tri ${v}`; }
        const [TA, TB, a] = v; const e = equilibrium([TA, TB], { A: a, B: 1 });
        return near(e.x[0] / (e.x[0] + e.x[1]), TA / (TA + TB)) || `pair ${v}`;
      });
    }),
  'c01d1.mobile': P('A mobile tips both ways: for two phasic inputs and thirteen arousal levels around the threshold Γ = 0.5 (26 cases), the dipole\'s ON response is largest at I = Γ, rises toward it from below and falls away above it (the Inverted U, threshold in the signal function, ch01.O corrected).',
    () => {
      const Is = Array.from({ length: 13 }, (_, k) => 0.2 + 0.05 * k);
      return every(grid([0.5, 1], Is), ([J, I]) => {
        const p = { J, G: 0.5, A: 1, B: 1 }; const v = invertedU(p, I); const peak = invertedU(p, 0.5);
        if (I !== 0.5 && !(v < peak)) return `J ${J}, I ${I}: ${v} not below the peak ${peak}`;
        const nxt = invertedU(p, I + 0.05);
        if (I < 0.5 - 1e-9 && !(nxt > v)) return `not rising at ${I}`;
        if (I > 0.5 + 1e-9 && !(nxt < v)) return `not falling at ${I}`;
        return true;
      });
    }),
  'c01d1.mosaic': P('The sculpture slumps, the mosaic grows: in our two-task run back propagation\'s accuracy on task A falls below half after task B while the ART-like categoriser keeps 100 % on both; and on 20 letter runs ART 1 under the matching rule never overwrites a prototype with new features.',
    () => {
      const f = forgetting();
      if (!(f.backprop.afterA.A === 100 && f.backprop.afterB.A < 50)) return { ok: false, cases: 1, fault: `back propagation ${f.backprop.afterB.A}` };
      if (!(f.art.afterB.A === 100 && f.art.afterB.B === 100)) return { ok: false, cases: 1, fault: 'ART forgot' };
      const r = every(grid(ORDERS, [0.5, 0.6, 0.7, 0.8, 0.9]), ([o, rho]) => !clayRun(o, rho, 'match').gained || `${o} ${rho}`);
      return r.ok ? { ok: true, cases: r.cases + 1 } : r;
    }),
  'c01d1.river': P('The surface hides its currents until a stone falls: for 24 tonic and phasic pairs, at steady state with the input on the dipole shows ON only (its OFF output is beaten), and when the input stops the hidden OFF channel appears as a rebound f(I)(y2 − y1) that then decays at A + f(I).',
    () => every(grid([0.25, 0.5, 0.75, 1, 1.5, 2], [0.25, 0.5, 1, 2]), ([I, J]) => {
      const d = dipoleSteady({ I, J, A: 1, B: 1 });
      if (!(d.T1 > d.T2) || !(d.on > 0)) return `I ${I} J ${J}: no ON at steady state`;
      const reb = I * (d.y2 - d.y1);
      if (!near(d.rebound, reb) || !(reb > 0)) return `rebound ${d.rebound} vs ${reb}`;
      if (!near(offsetRebound(0.5, { I, J, A: 1, B: 1 }), reb * Math.exp(-0.5 * (1 + I)))) return 'decay';
      return true;
    })),

  // ------------------------------------------------------------- dive c01d2 -----------------------------------------------
  'c01d2.occluded': P('The bar behind is completed only from both ends: over every pair of flank strengths 0, 0.1, ..., 1 (121 cases), the bipole (w = v = 1, a = 0.1, threshold 0.3) never fires on one flank, and fires on two exactly when u = (L + R) − (L + R)/(0.1 + L + R) exceeds 0.3.',
    () => {
      const vals = Array.from({ length: 11 }, (_, k) => k / 10);
      return every(grid(vals, vals), ([L, R]) => {
        const b = bipole(L, R, { w: 1, v: 1, a: 0.1, theta: 0.3 });
        if ((L === 0 || R === 0) && b.fires) return `one flank fired: ${L}, ${R}`;
        const S = L + R; const u = S - (S > 0 ? S / (0.1 + S) : 0);
        if (L > 0 && R > 0 && b.fires !== (u > 0.3)) return `two flanks ${L}, ${R}: ${b.fires} vs u ${u}`;
        return true;
      });
    }, { cases: 121, domain: 'flank strengths 0 to 1 in steps of 0.1, both flanks' }),
  'c01d2.transparency': P('Same geometry, three readings, decided by the greys alone: over every assignment of five grey levels to background, P, Q and their overlap (625), swapping the two squares keeps a bistable or opaque reading and moves the front layer from one square to the other.',
    () => {
      const g = [0.1, 0.3, 0.5, 0.7, 0.9];
      return every(grid(g, g, g, g), ([bg, p, q, pq]) => {
        const a = junction({ bg, p, q, pq }); const b = junction({ bg, p: q, q: p, pq });
        if (a.kind !== b.kind) return `swap changed ${a.kind} to ${b.kind}`;
        if (a.kind === 'front' && a.front === b.front) return 'the front did not move with its square';
        return true;
      });
    }, { cases: 625, domain: 'five greys for each of background, P, Q and overlap' }),
  'c01d2.ink': P('Outlines decide where colour goes: for twenty sources inside a walled region (four widths × five decay rates), filled-in colour stays exactly zero outside closed walls and spreads out through a gap, while the region inside is brighter with the walls closed.',
    () => every(grid([1, 2, 3, 4], [0.02, 0.05, 0.1, 0.2, 0.4]), ([w, D]) => {
      const src = Array.from({ length: w }, (_, k) => 9 + k); const lo = 7; const hi = 9 + w + 1;
      const shut = leak(24, src, [lo, hi], D); const open = leak(24, src, [lo], D);
      if (shut[hi + 2] !== 0 || shut[lo - 1] !== 0) return `w ${w} D ${D}: colour crossed a wall`;
      if (!(open[hi + 2] > 0)) return 'nothing leaked through the gap';
      if (!(shut[src[0]] > open[src[0]])) return 'closed walls did not hold more';
      return true;
    })),
  'c01d2.cake': P('Layer 4 is primed, not fired, from above: for 24 balanced top-down pairs (six on-centre strengths × four off-surround balances with B·E_t = C·J_t), a layer 4 cell with no bottom-up input stays at 0, and the same cell with bottom-up input fires.',
    () => every(grid([0.25, 0.5, 1, 2, 3, 4], [0.5, 1, 1.5, 2]), ([Et, C]) => {
      const B = C; const Jt = (B * Et) / C;
      const alone = singleCell({ A: 1, B, C, E: Et, J: Jt }); const driven = singleCell({ A: 1, B, C, E: Et + 1, J: Jt });
      if (!near(alone, 0)) return `primed cell fired: ${alone}`;
      return driven > 0 || 'a driven cell did not fire';
    })),

  // ------------------------------------------------------------- dive c01d3 -----------------------------------------------
  'c01d3.lens': P('Ground stage by stage until clear: for 24 rough patterns of five cells, a recurrent shunting network with a faster-than-linear signal (f = w²) sharpens each one, the share of its largest cell rising from the start to the end of the run, while a linear signal keeps the start\'s proportions.',
    () => {
      const base = grid([0.2, 0.3], [0.25, 0.35], [0.3], [0.15, 0.32], [0.1, 0.2, 0.28]).slice(0, 24);
      return every(base, (x0) => {
        const sq = recurrent(x0, power(2), { A: 0.1, B: 1, dt: 0.01, T: 8, sampleDt: 8 });
        const ln = recurrent(x0, power(1), { A: 0.1, B: 1, dt: 0.01, T: 8, sampleDt: 8 });
        const share = (x) => Math.max(...x) / x.reduce((a, b) => a + b, 0);
        const end = sq.x; const endL = ln.x;
        if (!(share(end) > share(x0) + 0.01)) return `not sharpened: ${share(x0)} -> ${share(end)}`;
        if (!x0.every((v, i) => near(endL[i] / endL[0], v / x0[0], 1e-3))) return 'linear changed the proportions';
        return true;
      });
    }),
  'c01d3.lantern': P('Only a resonant pattern is mounted to steer: for every input and every expectation on five features (1024 cases), the cells that fire under the matching rule are exactly the features both present and expected; nothing is added, nothing invented.',
    () => every(grid(Array.from({ length: 32 }, (_, k) => k), Array.from({ length: 32 }, (_, k) => k)), ([a, b]) => {
      const I = bits(a, 5); const W = bits(b, 5);
      const r = row({ I, V: W, shift: 0, expect: true, input: true });
      return r.cells.every((c, i) => c.fires === (I[i] === 1 && W[i] === 1)) || `input ${I} expectation ${W}`;
    }), { cases: 1024, domain: 'all inputs × all expectations on five binary features' }),
  'c01d3.fork': P('A fork sings the feature it is struck with: for 24 graded cases (six feature strengths × four expectation strengths), a matched cell\'s activity rises with the feature\'s own strength and an unmatched cell under the same expectation stays silent, so the resonance carries the feature\'s parameter.',
    () => every(grid([0.5, 1, 1.5, 2, 3, 4], [1, 1.5, 2, 3]), ([s, t]) => {
      const m = matchCell({ A: 0.5, B: 1, C: 1, E: s + t, N: t }); const m2 = matchCell({ A: 0.5, B: 1, C: 1, E: s * 1.1 + t, N: t });
      const off = matchCell({ A: 0.5, B: 1, C: 1, E: t, N: t });
      if (!(m2 > m)) return `s ${s} t ${t}: not rising`;
      if (off > 1e-12) return `unmatched fired ${off}`;
      return true;
    })),
  'c01d3.canyon': P('The canyon deepens and novelty fades: for four letter orders and five vigilances (20 runs), ART 1 under the matching rule creates fewer new categories in the second epoch than in the first and none in the fourth, so what is learned is buffered and the same input surprises less.',
    () => every(grid(ORDERS, [0.5, 0.6, 0.7, 0.8, 0.9]), ([o, rho]) => {
      const m = clayRun(o, rho, 'match', 4); const [e1, e2, , e4] = m.perEpoch;
      if (!(e2.fresh < e1.fresh) || e4.fresh !== 0) return `${o} ρ ${rho}: ${e1.fresh}, ${e2.fresh}, ${e4.fresh}`;
      return true;
    })),
});
