/**
 * Station c01 (book cmrb): the proofs of its casts, for the overture and its three dives (docs/rebuild/cinema/02-MATTER.md,
 * "the rigor of a metaphor"). Each runs the js/core/cmrb functions the films draw with over twenty or more cases that could
 * fail, or over a declared exhaustive domain, and checks what the film shows (often the very function the set draws with).
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { equilibrium, singleCell } from '../../../../core/cmrb/shunting.js';
import { steady as dipoleSteady, invertedU, simulate } from '../../../../core/cmrb/dipole.js';
import { gsd, forgetting, rk4 } from '../../../../core/cmrb/learn.js';
import { matchCell, art1 } from '../../../../core/cmrb/art.js';
import { bipoleAnd, bipole } from '../../../../core/cmrb/boundary.js';
import { row, ROW, placed } from '../../../../core/cmrb/c08-matching.js';
import { difference } from '../../../../core/cmrb/motor.js';
import { recurrent, power } from '../../../../core/cmrb/signal.js';
import { switches, lightRead, beadThread, edgeReadings, recoverEdge, clayRun, junction, leak, LETTER_INPUTS } from '../../../../core/cmrb/c01-overture.js';
import { glowOf } from './c01-sets.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const P0 = { A: 0.5, B: 1, C: 1 };
const bits = (k, n) => Array.from({ length: n }, (_, i) => (k >> i) & 1);
const ORDERS = ['ABCDEFGH', 'HGFEDCBA', 'BADCFEHG', 'CDEFGHAB'];
const size = (v) => v.reduce((a, b) => a + b, 0);

/** One shunting cell dx/dt = −A x + (B − x)E − (C + x)N integrated by RK4 from x0: an independent route to its resting value. */
const cellRK4 = ({ A, B, C, E, N }, x0 = 0, T = 40, dt = 0.01) => rk4((t, [x]) => [-A * x + (B - x) * E - (C + x) * N], [x0], 0, T, dt)[0];
/** The feedforward shunting rows dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k, integrated by RK4 from rest to their rest. */
const rowsRK4 = (I, { A, B }) => {
  const tot = I.reduce((a, b) => a + b, 0); const dt = 0.5 / (A + tot);
  return rk4((t, x) => x.map((v, i) => -A * v + (B - v) * I[i] - v * (tot - I[i])), I.map(() => 0), 0, 200 * dt, dt);
};
/**
 * The dipole run by RK4 (dipole.simulate): J switched on at t = 1 after rest at tonic I, held until `off`, then removed.
 * Returns the net output just before and just after offset, and `tau` after it.
 */
const dipoleRun = (I, J, off, tau, A = 1, B = 1) => {
  const dt = 0.002; const run = simulate({ I: [[0, I]], J: [[0, 0], [1, J], [off, 0]] }, { A, B, dt, T: off + tau + 0.01 });
  const k = Math.round(off / dt);
  const m = Math.round(tau / dt);
  return { before: run.net[k - 1], after: run.net[k], later: run.net[k + m], tau: m * dt, offBefore: run.off[k - 1] };
};
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** Re-presents each letter to the prototypes ART 1 ended with: does it resonate, unchanged, with the category it last chose? */
function recall(order, rho, rule) {
  const by = new Map(LETTER_INPUTS.map((x) => [x.id, x])); const one = [...order].map((id) => by.get(id));
  const { categories, trace } = art1([...one, ...one, ...one, ...one], { rho, rule });
  const W = categories.map((c) => c.w); const home = new Map(trace.map((s) => [s.id, s.chosen]));
  let kept = 0;
  for (const { id, v } of one) {
    const j = home.get(id); const w = W[j]; const and = (u) => u.map((x, k) => x & v[k]);
    const ranked = W.map((u, i) => [size(and(u)) / (0.5 + size(u)), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const first = ranked.find(([, i]) => size(and(W[i])) / size(v) >= rho - 1e-12);
    if (w.every((x, k) => !x || v[k]) && first && first[1] === j) kept += 1;
  }
  return kept;
}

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
  'c01.lanterns': P('A lantern lights exactly where both flames meet: over every beam position (4), expectation on or off and input on or off, at all eight cells (128 cases), the cell\'s rest found by integrating dx/dt = −A x + (B − x)E − (C + x)N with RK4 from rest (inputs read from the row and prototype, not from the drawn cell) agrees with the drawn value; while the expectation is on, the cell is active only where input and expectation meet (with it off, input alone suffices); the lantern is lit exactly where the cell is active under its expectation, and a prime alone settles at zero. Negative control: with the off-surround halved a prime alone fires, which the check catches.',
    () => control(every(grid([0, 1, 2, 3], [0, 1], [0, 1], [0, 1, 2, 3, 4, 5, 6, 7]), ([shift, ex, inp, i]) => {
      const c = row({ shift, expect: !!ex, input: !!inp }).cells[i];
      const b = inp ? ROW.I[i] : 0; const t = ex ? placed(ROW.V, shift, 8)[i] : 0;
      const x = cellRK4({ ...P0, E: b + t, N: ex ? 1 : 0 }); const active = x > 1e-6;
      if (!near(c.x, x, 1e-6)) return `drawn x ${c.x}, integrated ${x}`;
      if (active !== (b === 1 && (t === 1 || !ex))) return `shift ${shift} cell ${i}: active ${active} with b ${b} t ${t}`;
      if ((glowOf(c) === 'lit') !== (active && t === 1)) return `lantern ${glowOf(c)}, cell active ${active}, t ${t}`;
      if (t === 1 && b === 0 && Math.abs(x) > 1e-6) return `a prime alone settled at ${x}`;
      return true;
    }), () => { const c = row({ shift: 0, expect: true, input: false, s: 0.5 }).cells[0]; return c.kind === 'prime' && cellRK4({ ...P0, E: 1, N: 0.5 }) > 1e-3 && c.fires; },
    'a prime under a halved off-surround stayed dark'), { cases: 129, domain: 'beam positions 0-3 × expectation on/off × input on/off × eight cells (128), plus one negative control' }),
  'c01.surveyors': P('Neither surveyor alone, both together: for twelve signed contrasts and two thresholds (24 edges), the boundary reading equals |s| − Γ computed independently and is identical for an edge and its reverse (the boundary alone cannot tell them apart), its two polarity cells are never both on, no other edge of the set gives the same pair of readings (boundary, lighter side), and the edge is rebuilt exactly from that pair. Negative control: a boundary cell that saturates at 0.3 makes two edges share both readings, which the uniqueness check catches.',
    () => {
      const S = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, -0.15, -0.3, -0.45, -0.6, -0.75, -0.9];
      const collides = (read, G) => S.some((s) => S.some((u) => u !== s && near(read(s, G).boundary, read(u, G).boundary, 1e-12) && read(s, G).lighter === read(u, G).lighter));
      return control(every(grid(S, [0.05, 0.1]), ([s, G]) => {
        const a = edgeReadings(s, G); const b = edgeReadings(-s, G);
        if (!near(a.boundary, Math.max(Math.abs(s) - G, 0), 1e-12)) return `boundary ${a.boundary}, not |s| − Γ`;
        if (!near(a.boundary, b.boundary, 1e-12)) return `boundary ${a.boundary} vs ${b.boundary}: it knows the side`;
        if (a.on > 0 && a.off > 0) return 'both polarities on';
        const twin = S.find((u) => u !== s && near(edgeReadings(u, G).boundary, a.boundary, 1e-12) && edgeReadings(u, G).lighter === a.lighter);
        if (twin !== undefined) return `edge ${twin} gives the same readings as ${s}`;
        return near(recoverEdge(a.boundary, a.lighter, G), s, 1e-12) || `rebuilt ${recoverEdge(a.boundary, a.lighter, G)} not ${s}`;
      }), () => collides((s, G) => ({ boundary: Math.min(Math.max(Math.abs(s) - G, 0), 0.3), lighter: Math.sign(s) }), 0.05), 'a saturating boundary kept every edge distinct');
    }),
  'c01.bells': P('Match by excitation can resonate, match by subtraction cannot: for six decay rates and four target vectors (24 cases), the counting-rule cell integrated by RK4 settles at the closed form, active (x > 0) for a match and at zero for a mismatch; a present position driven by the motor map\'s difference vector (dP/dt = A·(T − P)) follows the exact T(1 − e^{−At}) and, at the match, the difference it was driven by has fallen to zero, so nothing is left to resonate.',
    () => {
      const Ts = [[0.4, 0.7], [1, 0], [0.2, 0.2], [0.9, 0.3]];
      return every(grid([0.1, 0.25, 0.5, 1, 2, 4], [0, 1, 2, 3]), ([A, k]) => {
        const T = Ts[k]; const p = { A, B: 1, C: 1 }; const T0 = 40 / (A + 1); const dt = T0 / 4000;
        const m = cellRK4({ ...p, E: 2, N: 1 }, 0, T0, dt); const mm = cellRK4({ ...p, E: 1, N: 1 }, 0.3, T0, dt);
        if (!near(m, matchCell({ ...p, E: 2, N: 1 }), 1e-6) || !(m > 0)) return `match ${m}`;
        if (Math.abs(mm) > 1e-6 || !near(mm, matchCell({ ...p, E: 1, N: 1 }), 1e-6)) return `mismatch ${mm}`;
        const drive = (t, P) => difference(T, P).map((v) => A * v);
        const mid = rk4(drive, [0, 0], 0, 1 / A, 0.01 / A); const end = rk4(drive, [0, 0], 0, 30 / A, 0.01 / A);
        if (!mid.every((v, i) => near(v, T[i] * (1 - Math.exp(-1)), 1e-8))) return `position ${mid} off the exact course`;
        return difference(T, end).every((v) => Math.abs(v) < 1e-9) || `difference ${difference(T, end)} not silent at the match`;
      });
    }),
  'c01.laws': P('Three laws as the motifs show them: for six input patterns at four scales (24 cases), STM rows integrated by RK4 settle at B·I_i/(A + I), keep the input ratios, and hold a total below B that grows with the input; the MTM dipole run by RK4 (J on, then off) shows ON = A²B·J/((A + I)(A + I + J)) before offset, a rebound AB·I·J/((A + I)(A + I + J)) just after, decayed by e^{−(A + I)t} about 1/(A + I) later; and an LTM trace integrated by RK4 moves toward its target as gsd says while its gate is open and holds while it is shut.',
    () => {
      const pats = [[2, 4, 8], [1, 1, 2], [3, 5, 7], [0.5, 1, 4], [6, 6, 6], [1, 2, 9]];
      return every(grid([0, 1, 2, 3, 4, 5], [0.5, 1, 10, 100]), ([i, s]) => {
        const I = pats[i].map((v) => v * s); const x = rowsRK4(I, { A: 1, B: 1 }); const x0 = rowsRK4(pats[i], { A: 1, B: 1 });
        const tot = size(I); const X = size(x);
        if (!x.every((v, k) => near(v, I[k] / (1 + tot), 1e-9))) return 'STM rest is not B·I_i/(A + I)';
        if (!I.every((v, k) => near(x[k] / x[2], v / I[2], 1e-9))) return 'STM ratios';
        if (!(X < 1) || (s > 1 && !(X > size(x0)))) return `STM total ${X}`;
        const Iton = 0.25 + 0.25 * i; const J = s / 10; const tau = 1 / (1 + Iton); const r = dipoleRun(Iton, J, 30, tau);
        const den = (1 + Iton) * (1 + Iton + J);
        if (!near(r.before, J / den, 1e-6)) return `ON ${r.before} vs ${J / den}`;
        if (!near(-r.after, (Iton * J) / den, 1e-6)) return `rebound ${-r.after} vs ${(Iton * J) / den}`;
        if (!near(-r.later, ((Iton * J) / den) * Math.exp(-(1 + Iton) * r.tau), 1e-6)) return 'rebound decay';
        const zOpen = rk4((t, [z]) => [1 * (1 - z)], [0.2], 0, s / 20, s / 20000)[0];
        const zShut = rk4((t, [z]) => [0 * (1 - z)], [zOpen], 0, 5, 0.01)[0];
        if (!near(zOpen, gsd(0.2, 1, 1, 1, s / 20), 1e-9) || !(zOpen > 0.2)) return `LTM open ${zOpen}`;
        return zShut === zOpen || 'LTM moved with its gate shut';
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
  'c01d1.mosaic': P('The sculpture slumps, the mosaic grows: in our two-task run back propagation\'s accuracy on task A falls below half after task B while the ART-like categoriser keeps 100 % on both; and on 20 letter runs (four orders × five vigilances, four epochs) every letter re-presented to the prototypes ART 1 ended with resonates, unchanged, with the category it last chose under the matching rule, while with prototypes replaced by the input (no matching) at most one of the eight letters still does.',
    () => {
      const f = forgetting();
      if (!(f.backprop.afterA.A === 100 && f.backprop.afterB.A < 50)) return { ok: false, cases: 1, fault: `back propagation ${f.backprop.afterB.A}` };
      if (!(f.art.afterB.A === 100 && f.art.afterB.B === 100)) return { ok: false, cases: 1, fault: 'ART forgot' };
      const r = every(grid(ORDERS, [0.5, 0.6, 0.7, 0.8, 0.9]), ([o, rho]) => {
        const m = recall(o, rho, 'match'); const x = recall(o, rho, 'replace');
        if (m !== 8) return `${o} ρ ${rho}: only ${m} letters recalled under the matching rule`;
        return x <= 1 || `${o} ρ ${rho}: replacing kept ${x} letters`;
      });
      return r.ok ? { ok: true, cases: r.cases + 1 } : r;
    }),
  'c01d1.river': P('The surface hides its currents until a stone falls: for 24 tonic and phasic pairs, the dipole run by RK4 (J on for 29 time units, then off) shows ON only while the input is on (OFF output zero, net equal to the closed form A²B·J/((A + I)(A + I + J))), and when the input stops the hidden OFF channel appears as the rebound AB·I·J/((A + I)(A + I + J)), decayed by e^{−(A + I)t} half a time unit later.',
    () => every(grid([0.25, 0.5, 0.75, 1, 1.5, 2], [0.25, 0.5, 1, 2]), ([I, J]) => {
      const r = dipoleRun(I, J, 30, 0.5); const den = (1 + I) * (1 + I + J);
      if (!(r.before > 0) || r.offBefore !== 0 || !near(r.before, J / den, 1e-6)) return `I ${I} J ${J}: ON ${r.before}, OFF ${r.offBefore}`;
      const reb = (I * J) / den;
      if (!(-r.after > 0) || !near(-r.after, reb, 1e-6)) return `rebound ${-r.after} vs ${reb}`;
      return near(-r.later, reb * Math.exp(-r.tau * (1 + I)), 1e-6) || `decay ${-r.later}`;
    })),

  // ------------------------------------------------------------- dive c01d2 -----------------------------------------------
  'c01d2.occluded': P('The bar behind is completed only from both ends: over every pair of flank strengths 0, 0.1, ..., 1 (121 cases), the bipole with a shared normalised pool (w = v = 1, a = 0.1, threshold 0.3) never fires on one flank, even at full strength; firing is symmetric in its flanks and monotone (a firing pair still fires with either flank strengthened), so two weak flanks stay silent and two strong ones complete the bar; and the same flanks with separate pools (shared = false) never fire at all.',
    () => {
      const vals = Array.from({ length: 11 }, (_, k) => k / 10); const p = { w: 1, v: 1, a: 0.1, theta: 0.3 };
      const fires = (L, R) => bipole(L, R, p).fires;
      if (fires(0.1, 0.1) || !fires(1, 1)) return { ok: false, cases: 1, fault: 'no transition from weak to strong flanks' };
      return every(grid(vals, vals), ([L, R]) => {
        const f = fires(L, R);
        if ((L === 0 || R === 0) && f) return `one flank fired: ${L}, ${R}`;
        if (f !== fires(R, L)) return 'not symmetric';
        if (f && ((L < 1 && !fires(Math.min(1, L + 0.1), R)) || (R < 1 && !fires(L, Math.min(1, R + 0.1))))) return `stronger flanks stopped firing at ${L}, ${R}`;
        return !bipole(L, R, { ...p, shared: false }).fires || `separate pools fired at ${L}, ${R}`;
      });
    }, { cases: 121, domain: 'flank strengths 0 to 1 in steps of 0.1, both flanks' }),
  'c01d2.transparency': P('Three readings, decided by the greys alone: over every assignment of five grey levels to background, P, Q and their overlap (625), the junction rule\'s reading agrees with an independent test by Metelli\'s overlay ratios: bistable exactly when both squares could be a transparent overlay (α = (p − pq)/(bg − q) > 0 for P, (q − pq)/(bg − p) > 0 for Q, a zero denominator ruling the overlay out), one layer in front when exactly one could (and the rule names that one), opaque when neither; and swapping the squares keeps the reading\'s kind.',
    () => {
      const g = [0.1, 0.3, 0.5, 0.7, 0.9];
      return every(grid(g, g, g, g), ([bg, p, q, pq]) => {
        const a = junction({ bg, p, q, pq }); const b = junction({ bg, p: q, q: p, pq });
        const overlay = (num, den) => den !== 0 && num / den > 0; const oP = overlay(p - pq, bg - q); const oQ = overlay(q - pq, bg - p);
        const want = oP && oQ ? 'bistable' : oP || oQ ? 'front' : 'opaque';
        if (a.kind !== want) return `rule reads ${a.kind}, overlay ratios say ${want}`;
        if (want === 'front' && a.front !== (oP ? 'P' : 'Q')) return `rule puts ${a.front} in front; only ${oP ? 'P' : 'Q'} works as a filter`;
        return a.kind === b.kind || `swap changed ${a.kind} to ${b.kind}`;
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
  'c01d2.cake': P('Layer 4 is primed, not fired, from above: for 24 balanced top-down pairs (six on-centre strengths × four off-surround balances with B·E_t = C·J_t), the cell integrated by RK4 from a leftover activity of 0.4 decays to 0 with no bottom-up input, and with one unit of bottom-up input settles at the closed form B/(A + E_t + 1 + J_t) > 0. Negative control: with the off-surround halved the top-down input alone fires the cell, which the check catches.',
    () => control(every(grid([0.25, 0.5, 1, 2, 3, 4], [0.5, 1, 1.5, 2]), ([Et, C]) => {
      const B = 1; const Jt = (B * Et) / C;
      const alone = cellRK4({ A: 1, B, C, E: Et, N: Jt }, 0.4, 40, 0.005); const driven = cellRK4({ A: 1, B, C, E: Et + 1, N: Jt }, 0, 40, 0.005);
      if (Math.abs(alone) > 1e-6) return `primed cell settled at ${alone}`;
      const want = B / (1 + Et + 1 + Jt);
      return (driven > 0 && near(driven, want, 1e-6) && near(driven, singleCell({ A: 1, B, C, E: Et + 1, J: Jt }), 1e-6)) || `driven ${driven} vs ${want}`;
    }), () => cellRK4({ A: 1, B: 1, C: 1, E: 1, N: 0.5 }, 0, 40, 0.005) > 1e-3, 'an unbalanced prime stayed silent')),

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
