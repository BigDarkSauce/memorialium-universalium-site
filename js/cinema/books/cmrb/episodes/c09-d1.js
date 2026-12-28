/**
 * Film c09, deep dive 1: "Deriving ART from the Principle of Sufficient Reason" (plan: coverage/s3.json c09d1, clusters
 * ch05.R, S). It branches from the scene "crier".
 *   thought-experiment-1  one wax stamp seals two letters: X(1) = F learned the code Y, X(2) = E now reaches it too
 *   thought-experiment-2  steps 1-2: F2 cannot see the error; Y must read X(1) back down, so top-down learning is forced
 *   thought-experiment-3  steps 3-6: a nonspecific, exogenous arousal pulled by the mail itself and held still by F1
 *   thought-experiment-4  step 7: the gated dipole field answers the three questions of a working search
 *   medium-term           millraces with draining reservoirs: rebound at spent gates, normalisation, direct access
 * Every number is computed (js/core/cmrb/art, gate, dipole, shunting, c09-art) and rounded half up; letters and rates are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c09-values.js';
import { RIG } from './c09-rigor.js';
import { floor, slate, FLOOR_Y, FLOOR_TOP, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, gauge, txt, easel, standing, plinth } from './c09-kit.js';
import { bell as castBell } from '../../../../core/cinema/props.js';
import { cistern, wheel } from './c04-parts.js';
import { phoned, cuts, fr } from './c09-play.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROPE = 'a hanging rope sags';

const { f2, f3, sg, vec } = V;
const FY = FLOOR_Y + 0.04;
const nE = V.A.size(V.EF.E); const nF = V.A.size(V.EF.F); const nEF = V.A.size(V.A.and(V.EF.E, V.EF.F));

export const PLAY = Object.freeze({
  id: 'c09d1',
  title: 'Deriving ART from the Principle of Sufficient Reason',
  scenes: [
    {
      id: 'thought-experiment-1', dur: 26, title: 'One seal, two letters',
      beats: [
        { at: 0.4, say: 'How can an error be fixed when no cell knows it occurred?' },
        { at: 4.6, say: 'Stray features slip into codes; friends grow beards; often nobody corrects us.' },
        { at: 8.8, say: 'Assume only learning and competition: pattern X(t) at F1, code Y at F2.' },
        { at: 13.0, say: 'X(1) learned to activate Y. Now X(2) activates Y too, wrongly.' },
        { at: 17.4, say: `Our X(1) is F, X(2) is E: both give Y the choice ${f3(V.T_F)}.` },
        { at: 21.6, say: 'One seal on two letters: the envelope cannot say which is inside.' },
      ],
      camera: phoned([cam(0, [0.0, 1.4, 9.6], [0.0, 0.0, 0], 9), cam(26, [0.6, 1.6, 9.2], [0.2, 0.0, 0], 9)], cuts([[0, fr([0.75, 0.9, 0], 7.5)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our E and F on 5 × 3; ART 1 choice, α = 0.5', up: 0.86 },
    },
    {
      id: 'thought-experiment-2', dur: 24, title: 'The signet keeps the first letter',
      beats: [
        { at: 0.4, say: 'Step 1: F2 cannot see the error; both patterns drive the same Y.' },
        { at: 4.6, say: 'Whatever error means, a symbol stands for its contents without holding them.' },
        { at: 8.8, say: 'Step 2: X(1) and Y were active together only while learning.' },
        { at: 13.0, say: 'So Y must read X(1) back down to F1: top-down learning.' },
        { at: 17.2, say: `Laid beside E, the read-out F matches ${nEF} of ${nE}: ${f3(V.EF_MATCH)}.` },
        { at: 21.0, say: 'Correcting errors forces learned expectations.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 9.4], [0.0, 0.1, 0], 9), cam(24, [-0.6, 1.4, 9.0], [-0.2, 0.1, 0], 9)], cuts([[0, fr([-0.1, 0.9, 0], 6.4)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our E and F on 5 × 3', up: 0.86 },
    },
    {
      id: 'thought-experiment-3', dur: 28.4, title: 'A bell rope pulled by the mail',
      beats: [
        { at: 0.4, say: 'Step 3: the mismatch must quickly silence X(2) and shut Y off.' },
        { at: 4.6, say: 'Step 4: F1 knows a mismatch happened, not which symbol caused it.' },
        { at: 8.8, say: 'So the signal to F2 is nonspecific: arousal, as in the N200.' },
        { at: 13.0, say: 'Step 5: an endogenous source would fire whenever F1 is merely silent.' },
        { at: 17.2, say: `No input: endogenous net ${sg(V.ENDO.net)}, a flood; exogenous ρ|I| − |X*| = ${f2(V.EXO.net)}.` },
        { at: 21.6, say: 'Step 6: F1 activity inhibits the arousal node; mismatch disinhibits it.' },
        { at: 25.8, say: 'That node is the orienting system: the ART cycle follows.' },
      ],
      camera: phoned([cam(0, [0.0, 1.6, 9.8], [0.0, 0.3, 0], 9.5), cam(28.4, [0.4, 1.6, 9.6], [0.2, 0.3, 0], 9.5)], cuts([[0, fr([-0.2, 0.9, 0], 7.4)], [13.7, fr([-0.2, 0.9, 0], 6.9)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our endogenous source e = 1, ρ = 0.8', up: 0.86 },
    },
    {
      id: 'thought-experiment-4', dur: 26, title: 'Seesaws that rebound',
      beats: [
        { at: 0.4, say: 'Step 7: how can an excitatory burst inhibit only the active categories?' },
        { at: 4.6, say: 'How can the inhibition outlast the search, so Y is not chosen again?' },
        { at: 8.8, say: 'How can later categories, with smaller inputs, still win?' },
        { at: 13.0, say: 'One structure answers all three: the gated dipole field, at hand since 1974.' },
        { at: 17.2, say: `Rebounds where transmitter is spent: active OFF ${f2(V.REBOUND_ACTIVE)}, idle ${f2(V.REBOUND_IDLE)}.` },
        { at: 21.4, say: 'Slow recovery holds the reset; normalisation lifts the rest.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.2], [0.0, -0.3, 0], 9), cam(26, [0.6, 1.3, 9.0], [0.2, -0.3, 0], 9)], cuts([[0, fr([0.05, 0.3, 0], 7.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our dipoles: I = 1, J = 1, arousal +2, A = B = 1', up: 0.86 },
    },
    {
      id: 'medium-term', dur: 30, title: 'Millraces and reservoirs',
      beats: [
        { at: 0.4, say: 'Transmitter gates recover more slowly than a search: a medium-term memory.' },
        { at: 4.6, say: `Steady gate y = AB/(A + S): ON reservoir ${f3(V.GATE_ON.y)}, OFF reservoir ${f3(V.GATE_OFF.y)}.` },
        { at: 9.0, say: `Input gone, both carry the same flow: OFF beats ON by ${f3(V.GATE_OFF.y - V.GATE_ON.y)}.` },
        { at: 13.4, say: `Hold node 1 off and node 3 climbs from ${f2(V.REALLOC.before[2])} to ${f2(V.REALLOC.after[2])}.` },
        { at: 17.8, say: 'It inherits freed activity, though its own input did not change.' },
        { at: 22.2, say: `Direct access: our letters searched ${V.PASSES.map((p) => p.searched).join(', ')} times in four passes.` },
        { at: 26.6, say: 'Familiar inputs then reach their best category with no search at all.' },
      ],
      camera: phoned([cam(0, [0.0, 1.6, 10.0], [0.0, 0.0, 0], 9.5), cam(15, [-0.6, 2.0, 9.6], [-0.2, 0.0, 0], 9.5), cam(30, [0.4, 1.6, 10.0], [0.0, 0.0, 0], 9.5)], cuts([[0, fr([0.0, 0.35, 0], 7.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.4, stagger: 0.3 }, { at: 22.4, dur: 1.4, stagger: 0.3 }],
      model: { text: [[0, 'our gates A = B = 1, tonic 1, input 1'], [9, 'our field A = 0.4']], up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5, and his 1980 thought experiment; on Wikipedia, Adaptive resonance theory (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'Our own words and drawings of the argument\'s steps; the post office and millraces are our pictures. Every number is computed by js/core/cmrb (art, gate, dipole, shunting, c09-art).',
});

export const ANCHORS = Object.freeze({
  domain: 'Post office and mill',
  anchors: Object.freeze([
    Object.freeze({ noun: 'stamp', shares: 'one impression pressed on many different letters' }),
    Object.freeze({ noun: 'rope', shares: 'pulled from below, it rings a bell for everyone' }),
    Object.freeze({ noun: 'seesaw', shares: 'two seats in opposition; one drops as the other rises' }),
    Object.freeze({ noun: 'millrace', shares: 'a channel whose reservoir drains with use and refills slowly' }),
  ]),
});

export const CAST = Object.freeze([
  part('a code that cannot see its error', 'stamp', 'wax', 'thought-experiment-1',
    'every input I that contains a prototype w gives it the same choice value |w|/(α + |w|)', 'one wax stamp sealing two different letters, telling nothing of what is inside',
    'c09d1.stamp', 'A stamp is pressed by a hand; a category is chosen by competition, and only some inputs reach the same value.'),
  part('a top-down expectation', 'signet ring', 'gold', 'thought-experiment-2',
    'the prototype read back at F1 gives the match |I ∧ w|/|I|, which separates inputs the choice value could not', 'a signet ring that keeps the first letter\'s impression, laid beside the second',
    'c09d1.signet-ring', 'A ring keeps an exact copy; a prototype is learned and pruned, and the comparison is a matching network.'),
  part('exogenous arousal', 'rope', 'thread', 'thought-experiment-3',
    'net input to the arousal node ρ|I| − |X*|: zero with no input, never positive when X* = I; an endogenous e − |X*| fires when F1 is silent', 'a bell rope pulled by the incoming mail, held still by the weight of letters on the table',
    'c09d1.rope', 'No rope is pulled: the input excites the arousal node directly, and F1 activity inhibits it.'),
  part('the gated dipole field', 'seesaw', 'wood', 'thought-experiment-4',
    'an arousal step rebounds only habituated active dipoles; held-off categories release their share to the rest', 'a row of seesaws: only those already pressed down flip when the ground is shaken',
    'c09d1.seesaw', 'Seesaws flip by weight; dipoles rebound by depleted transmitter, and the field is recurrent and normalised.'),
  part('medium-term memory', 'millrace', 'water', 'medium-term',
    'a gate y = AB/(A + S): the busier channel holds less transmitter; when input stops the OFF channel wins by y₂ − y₁', 'paired millraces with reservoirs that drain with use and refill slowly',
    'c09d1.millrace', 'Water conserves volume and races compete by overflow; dipoles compete by inhibition and conserve nothing.'),
]);

const letters2 = grid(V.LETTERS, V.LETTERS);
const { near, count, meet, inside, control, rowsRK4, crierRun, ALPHA } = RIG;
/** Ordered pairs of our letters whose second, presented after the first at ρ = 0, joins the first's category (one stamp). */
const STAMPED = letters2.filter(([a, b]) => a !== b && V.A.art1([a, b], { rho: 0 }).trace[1].chosen === 0);
/** The choice values art1 reports for category 0 when x and then y are pressed on the stamp learned from a then b. */
const stampT = (a, b, x, y) => { const t = V.A.art1([a, b, x, y], { rho: 0 }).trace; return [t[2].T[0], t[3].T[0]]; };
export const PROOFS = Object.freeze({
  'c09d1.stamp': P('The stamp cannot tell its letters apart: for every ordered pair of our letters that ART 1 (ρ = 0) seals with one stamp (54 pairs), the stamp it learns is J ∧ K (counted here), and pressing J and then K on it, art1 reports the same choice value for both, |w|/(α + |w|) with |w| counted here; the film\'s F and E (F inside E) give the same value too. Negative control: a letter that does not contain the stamp gets a different value, which the same check rejects.',
    () => {
      const same = (Ts, nw) => Ts.every((t) => near(t, nw / (ALPHA + nw), 1e-12));
      const r = every(STAMPED, ([a, b]) => {
        const w = V.A.art1([a, b], { rho: 0 }).trace[1].w; const want = meet(a.v, b.v);
        if (w.some((x, i) => x !== want[i])) return 'the stamp is not J ∧ K';
        if (!same(stampT(a, b, a, b), count(w))) return 'two letters containing the stamp got different choices';
        return near(V.T_F, V.T_E, 1e-12) && inside(V.EF.F, V.EF.E) ? true : 'F and E got different choices';
      });
      return control(r, () => {
        const [a, b] = STAMPED[0]; const w = meet(a.v, b.v); const c = V.LETTERS.find((x) => !inside(w, x.v));
        return !same(stampT(a, b, a, c), count(w));
      }, 'a letter outside the stamp matched its choice');
    }),
  'c09d1.signet-ring': P('Reading the prototype back separates them: for 53 ordered letter pairs, with the stamp w = J ∧ K learned first and the letter J pressed next, ART 1 refuses J into the stamp\'s category at a vigilance halfway between |w|/|J| (counted here, below 1) and 1, yet takes the stamp itself back at match 1 at that same vigilance. Negative control: with vigilance 0 (no reading back) J joins the stamp\'s category, which the separation check rejects.',
    () => {
      const pairs = letters2.filter(([a, b]) => a !== b && count(meet(a.v, b.v)) > 0 && count(meet(a.v, b.v)) < count(a.v));
      const separates = (a, w, rho) => {
        const stamp = { id: 'w', v: w }; const j = V.A.art1([stamp, a], { rho }).trace[1]; const again = V.A.art1([stamp, stamp], { rho }).trace[1];
        return j.chosen !== 0 && again.chosen === 0 && near(again.match, 1, 1e-12);
      };
      const r = every(pairs, ([a, b]) => { const w = meet(a.v, b.v); const m = count(w) / count(a.v); return separates(a, w, (m + 1) / 2) ? true : `${a.id}: the ring did not separate`; });
      return control(r, () => { const [a, b] = pairs[0]; return !separates(a, meet(a.v, b.v), 0); }, 'vigilance 0 still separated');
    }),
  'c09d1.rope': P('Only the mail pulls the rope: for every ordered letter pair whose prototype is tried first and three vigilances (162 cases), exogenous arousal ρ|I| − |X*| (c09-art.arousalNet, with |I| and |X*| counted here) fires exactly when ART 1 resets that category; with no mail it is quiet while an endogenous source floods. Negative control: an endogenous source e = 1, quiet whenever F1 is active, disagrees with ART 1\'s resets, which the check rejects.',
    () => {
      const pairs = letters2.filter(([a, b]) => a !== b && count(meet(a.v, b.v)) / (ALPHA + count(a.v)) > count(b.v) / (ALPHA + b.v.length));
      const agree = (net) => pairs.every(([a, b]) => [0.5, 0.8, 0.9].every((rho) => {
        const reset = V.A.art1([a, b], { rho }).trace[1].resets.some((x) => x.j === 0);
        return net(rho, count(b.v), count(meet(a.v, b.v))).fires === reset;
      }));
      if (V.C.arousalNet({ mode: 'exogenous', rho: 0.8, I: 0, X: 0 }).fires || !V.C.arousalNet({ mode: 'endogenous', I: 0, X: 0, e: 1 }).fires) return { ok: false, cases: 0, fault: 'silence' };
      const r = every(RIG.grid(pairs, [0.5, 0.8, 0.9]), ([[a, b], rho]) => {
        const reset = V.A.art1([a, b], { rho }).trace[1].resets.some((x) => x.j === 0);
        return V.C.arousalNet({ mode: 'exogenous', rho, I: count(b.v), X: count(meet(a.v, b.v)) }).fires === reset ? true : `${a.id} then ${b.id} at ρ ${rho}`;
      });
      return control(r, () => !agree((rho, I, X) => V.C.arousalNet({ mode: 'endogenous', I, X, e: 1 })), 'endogenous arousal agreed with every reset');
    }),
  'c09d1.seesaw': P('Shaking the ground flips only pressed seesaws, and the freed share goes to the rest: for 18 dipoles run by RK4 from rested gates, an arousal step ΔI > A gives OFF > 0 at active dipoles (J > 0) and 0 at idle ones; for six choice patterns, the shunting field (A = 0.4) integrated by RK4 with the leader held off agrees with c09-art.reallocate and every other active category gains. Negative control: a field with no off-surround (shunting.uncoupled) gives the others nothing, which the gain check rejects.',
    () => {
      const gains = (before, after, T, lead) => T.every((t, j) => j === lead || t === 0 || after[j] > before[j] + 1e-9);
      const TSETS = [[0.96, 0.36, 0.64], [0.5, 0.4, 0.1], [0.3, 0.3, 0.3], [0.9, 0.05, 0.3, 0.2], [0.2, 1, 0.6], [0.7, 0.7, 0.1, 0.4]];
      const cases = [...RIG.grid([0.5, 1, 2], [0, 1, 2], [2, 3]).map((c) => ['dipole', ...c]), ...TSETS.map((T) => ['field', T])];
      const r = every(cases, ([kind, ...c]) => {
        if (kind === 'dipole') { const [I, J, dI] = c; const { off } = crierRun(I, J, dI, 1); return (J === 0 ? Math.abs(off) <= 1e-9 : off > 0) ? true : 'rebound not selective'; }
        const [T] = c; const lead = T.indexOf(Math.max(...T)); const ref = V.C.reallocate(T, [lead]);
        const before = rowsRK4(T, { A: 0.4, B: 1 }); const after = rowsRK4(T.map((t, j) => (j === lead ? 0 : t)), { A: 0.4, B: 1 });
        if (after.some((x, j) => !near(x, ref.after[j], 1e-6)) || before.some((x, j) => !near(x, ref.before[j], 1e-6))) return 'RK4 and reallocate disagree';
        return gains(before, after, T, lead) ? true : 'a remaining category did not gain';
      });
      return control(r, () => { const T = TSETS[0]; return !gains(V.Sh.uncoupled(T, { A: 0.4, B: 1 }), V.Sh.uncoupled(T.map((t, j) => (j === 0 ? 0 : t)), { A: 0.4, B: 1 }), T, 0); }, 'a field without off-surround reallocated');
    }),
  'c09d1.millrace': P('The busier race drains its reservoir: for 27 dipoles (A, tonic I, phasic J) run by RK4 (dipole.simulate) from rested gates, the integrated reservoirs settle at gate.steady\'s y = AB/(A + S), the busier one lower while its gated flow S·y is higher; when the input stops both races carry the tonic flow and the OFF race wins by I(y_OFF − y_ON) > 0, read from the run. Negative control: races without reservoirs (y fixed) tie at offset, which the OFF-wins check rejects.',
    () => {
      const offWins = (net, want) => net < -1e-9 && near(-net, want, 1e-6);
      const r = every(RIG.grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2]), ([Ar, I, J]) => {
        const dt = 0.01; const t1 = 30; const run = V.D.simulate({ I: [[0, I]], J: [[0, 0], [0.5, J], [t1, 0]] }, { A: Ar, B: 1, dt, T: t1 + 0.1 });
        const k = Math.round(t1 / dt); const y1 = run.y1[k - 1]; const y2 = run.y2[k - 1];
        const on = V.G.steady(I + J, { A: Ar, B: 1 }); const off = V.G.steady(I, { A: Ar, B: 1 });
        if (!near(y1, on.y, 1e-6) || !near(y2, off.y, 1e-6)) return 'the reservoirs did not settle at AB/(A + S)';
        if (!(y1 < y2) || !((I + J) * y1 > I * y2)) return 'the busier race is fuller or carries less';
        return offWins(run.net[k], I * (y2 - y1)) ? true : `offset net ${run.net[k]}`;
      });
      return control(r, () => !offWins(1 * 1 - 1 * 1, 0.1), 'races without reservoirs gave an OFF win');
    }),
});

// =============================================== shared: the post office table ============================================
const TABLE_Y = -0.85;
const TABLE_TOP = TABLE_Y + 0.07;
// a sorting table: a thick top on four turned-square legs
const table = (id) => [floor(`${id}-floor`, { size: [12, 0.06, 5] }), { id: `${id}-table`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b4f3a', pos: [0, TABLE_Y, 0], size: [8.4, 0.14, 2.6], g: 160, k: 0.5 },
  ...[[-3.9, -1.05], [3.9, -1.05], [-3.9, 1.05], [3.9, 1.05]].map(([x, z], i) => ({ id: `${id}-tleg${i}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (FLOOR_TOP + TABLE_Y) / 2, z], size: [0.16, TABLE_Y - FLOOR_TOP, 0.16], g: 30 }))];
/** A letter: a sheet of paper standing on a small stand on the table, its pattern in beads. */
const letterOn = (id, v, pos, o = {}) => [{ id: `${id}-paper`, kind: 'slab', material: 'chalk', channel: 1, pos: [pos[0], pos[1], pos[2] - 0.06], size: [0.85, 1.15, 0.04], g: 40, ...(o.from !== undefined ? { from: o.from } : {}) }, beads(`${id}-b`, v, [pos[0], pos[1], pos[2]], { cols: 3, cell: 0.19, mat: o.mat ?? 'stone', tint: o.tint ?? '#2d2a28', from: o.from }),
  ...easel(`${id}-ez`, { x: [pos[0] - 0.425, pos[0] + 0.425], y: [pos[1] - 0.575, pos[1] + 0.575], z: pos[2] - 0.06, d: 0.04, floorY: TABLE_TOP, from: o.from })];

const te1 = set('t1', (l) => [
  ...table('t1'),
  ...letterOn('t1-F', V.EF.F, [-2.4, 0.2, 0]), ...letterOn('t1-E', V.EF.E, [-0.6, 0.2, 0]),
  { id: 't1-stamp', kind: 'disc', material: 'wax', channel: 2, tint: '#b8322c', pos: [1.6, 0.55, 0.1], radius: 0.42, thick: 0.12, g: 90 },
  ...plinth('t1-stamp-pl', 1.6, 0.1, 0.55 - 0.42, { radius: 0.12, floorY: TABLE_TOP }),
  txt('t1-Y', 'Y', [1.6, 0.47, 0.25], { h: 0.32, ink: 'chalk' }),
  { id: 't1-th', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-2.4, 0.85, 0], [1.6, 0.98, 0.1]], [[-0.6, 0.85, 0], [1.6, 0.98, 0.1]]], thick: 0.014, g: 60, from: 1 },
  ...slate('t1-slate', [1.9, 2.05, -0.5], [
    { text: 'X(t) = (x₁(t), …, xₙ(t)) at F1 → Y at F2', from: 0 },
    { text: `X(1) = F → Y: T = ${nF}/(0.5 + ${nF}) = ${f3(V.T_F)}`, from: 1 },
    { text: `X(2) = E → Y: T = ${nEF}/(0.5 + ${nF}) = ${f3(V.T_E)}`, from: 1 },
  ], { h: 0.18 }),
], (l, end) => [
  lab('F', 'X(1) = F', [-2.4, -0.55, 0.4], { tone: 'light', size: 'sm', alpha: end(1.0) }),
  lab('E', 'X(2) = E', [-0.6, -0.55, 0.4], { tone: 'light', size: 'sm', alpha: end(1.2) }),
  lab('new', `a new category would get only ${f3(V.FRESH_E)}`, [1.6, -1.25, 0.5], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
  lab('brk', 'our picture; the five forced steps argue it', [0, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 12.6, 13.0) }),
]);

const te2 = set('t2', (l) => {
  const slide = clamp01((l - 13.6) / 1.6);
  return [
    ...table('t2'),
    ...letterOn('t2-E', V.EF.E, [0.6, 0.2, 0]),
    { id: 't2-ring', kind: 'disc', material: 'gold', channel: 1, pos: [mix(-2.4, -0.6, slide), 0.25, -0.1], radius: 0.62, thick: 0.1, g: 110 },
    ...plinth('t2-ring-pl', mix(-2.4, -0.6, slide), -0.1, 0.25 - 0.62, { radius: 0.14, floorY: TABLE_TOP }),
    beads('t2-F', V.EF.F, [mix(-2.4, -0.6, slide), 0.25, 0.0], { cols: 3, cell: 0.19, mat: 'brass' }),
    beads('t2-X', V.A.and(V.EF.E, V.EF.F), [2.4, 0.2, 0.02], { cols: 3, cell: 0.19, from: 1 }),
    beads('t2-miss', V.EF.E.map((x, i) => (x && !V.EF.F[i] ? 1 : 0)), [2.4, 0.2, 0.02], { cols: 3, cell: 0.19, mat: 'stone', tint: '#8a3020', from: 1 }),
    ...standing('t2-Xb', [2.4, 0.2, 0], { cols: 3, rows: 5, cell: 0.19, floorY: TABLE_TOP, from: 1 }),
    ...slate('t2-slate', [0.2, 2.1, -0.5], [
      { text: 'step 1: T(X(1)) = T(X(2)): F2 sees no error', from: 0 },
      { text: 'step 2: Y → X(1) top-down, learned with Y', from: 1 },
      { text: `match = |E ∧ F| / |E| = ${nEF}/${nE} = ${f3(V.EF_MATCH)}`, from: 1 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('ring', 'Y reads out the F it learned', [-1.5, -0.6, 0.4], { tone: 'gold', size: 'sm', alpha: end(13.8) }),
  lab('miss', `${nE - nEF} features of E unconfirmed`, [2.4, -0.6, 0.4], { tone: 'ember', size: 'sm', alpha: end(15.0) }),
  lab('sym', 'a symbol stands for what it does not hold', [0, 2.95, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
]);

const RINGS = [-2.4, -1.2, 0, 1.2];
const te3 = set('t3', (l) => {
  const ring = l > 9.0 && l < 13.0 ? 0.35 * Math.sin((l - 9.0) * 6) : 0; const pull = l > 9.0 && l < 13 ? 0.15 : 0;
  return [
    ...table('t3'),
    ...letterOn('t3-E', V.EF.E, [-3.2, 0.1, 0]),
    { id: 't3-frame', kind: 'bar', material: 'wood', channel: 1, a: [2.9, TABLE_Y, -0.6], b: [2.9, 2.5, -0.6], thick: 0.06, g: 40 },
    { id: 't3-arm', kind: 'bar', material: 'wood', channel: 1, a: [2.9, 2.5, -0.6], b: [2.9, 2.5, -0.3], thick: 0.06, g: 12 },
    ...castBell('t3-bell', { top: [2.9, 2.45, -0.3], height: 0.5, frame: false, swing: ring }).pieces,
    // the rope hangs from the swinging bell's lip
    { id: 't3-rope', kind: 'tubes', smooth: SMOOTH_ROPE, material: 'thread', channel: 2, paths: [[[2.9 + 0.59 * Math.sin(ring), 2.45 - 0.59 * Math.cos(ring), -0.3], [2.9, 0.4 - pull, -0.2], [2.2, -0.6 - pull, 0.3]]], thick: 0.03, g: 120 },
    // every listener: a small gong on a rod standing on the table, all shivering with the same ring
    ...RINGS.flatMap((x, i) => { const y = 1.25 + 0.06 * Math.sin(l * 9 + i) * (ring ? 1 : 0); return [
      { id: `t3-r${i}`, kind: 'disc', material: 'gold', channel: 1, pos: [x, y, -0.5], radius: 0.24, thick: 0.06, g: 40 },
      { id: `t3-rod${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, TABLE_TOP, -0.5], b: [x, y - 0.23, -0.5], thick: 0.025, g: 12 },
    ]; }),
    ...slate('t3-slate', [-0.6, 2.35, -0.6], [
      { text: 'endogenous: e − |X*|   ·   exogenous: ρ|I| − |X*|', from: 1 },
      { text: `I = 0:  ${f2(1)} − 0 = ${sg(V.ENDO.net)} (flood)   ·   ρ·0 − 0 = ${f2(V.EXO.net)}`, from: 1 },
      { text: `input matched: ρ|I| − |I| = ${f2(V.EXO_IN.net)} ≤ 0, quiet`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('rings', 'every ring hears the bell alike', [-0.6, 1.75, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.0) }),
  lab('nonsp', 'F1 cannot say which symbol erred: nonspecific', [-0.6, 0.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('mm', 'Moruzzi & Magoun 1949; Hebb 1955: cues arouse', [-0.6, 0.55, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 18.0, 18.6, 21.2, 21.6) }),
  lab('brk', 'no rope: input excites arousal, F1 inhibits it', [-0.6, 0.55, 0.4], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

const SX = [-3.0, -1.5, 0, 1.5]; const ACT = 1;
const te4 = set('t4', (l) => {
  const burst = clamp01((l - 17.4) / 1.0); const tilt = (i) => (i === ACT ? mix(0.25, -0.3, burst) : 0);
  const realloc = clamp01((l - 21.6) / 1.4);
  return [
    floor('t4-floor', { size: [12, 0.06, 5] }),
    ...SX.flatMap((x, i) => [
      { id: `t4-w${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#a0927f', pos: [x, FY + 0.3, 0], rot: [0, 0, Math.PI / 4], size: [0.45, 0.45, 0.45], g: 30 },
      { id: `t4-s${i}`, kind: 'bar', material: 'wood', channel: 2, a: [x - 0.62 * Math.cos(tilt(i)), FY + 0.66 - 0.62 * Math.sin(tilt(i)), 0], b: [x + 0.62 * Math.cos(tilt(i)), FY + 0.66 + 0.62 * Math.sin(tilt(i)), 0], thick: 0.09, g: 50 },
      { id: `t4-seat${i}`, kind: 'bar', material: 'wood', channel: 2, a: [x - 0.55 * Math.cos(tilt(i)), FY + 0.7 - 0.55 * Math.sin(tilt(i)), 0], b: [x - 0.55 * Math.cos(tilt(i)), FY + 0.95 - 0.55 * Math.sin(tilt(i)), 0], thick: 0.06, g: 20 },
    ]),
    ...V.REALLOC.before.map((x, j) => gauge(`t4-g${j}`, [2.8 + j * 0.45, FY, 0.2], mix(x, V.REALLOC.after[j], realloc), { scale: 2.6, from: 1 })),
    ...slate('t4-slate', [-0.6, 1.75, -0.5], [
      { text: 'ON cells: recurrent on-centre off-surround', from: 1 },
      { text: 'each ON cell gated to its OFF partner', from: 1 },
      { text: `OFF rebound: active ${f3(V.REBOUND_ACTIVE)}, idle ${f3(V.REBOUND_IDLE)}`, from: 1 },
      { text: 'xⱼ = B Tⱼ / (A + Σ T)', from: 1 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('q', 'three: selectivity, persistence, reallocation', [-0.6, 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('act', 'the active dipole', [SX[ACT], FY + 1.45, 0.2], { tone: 'gold', size: 'xs', alpha: end(1.4) }),
  lab('g', `field ${vec(l < 22.4 ? V.REALLOC.before : V.REALLOC.after)}`, [3.25, FY + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.8) }),
  lab('brk', 'seesaws tip by weight, dipoles by transmitter', [-0.6, 0.35, 0.3], { tone: 'dim', size: 'xs', alpha: end(13.4) }),
]);

const mt = set('mt', (l) => {
  const off = clamp01((l - 9.2) / 1.2); const realloc = clamp01((l - 14.0) / 1.4);
  return [
    floor('mt-floor', { size: [12, 0.06, 5] }),
    ...cistern('mt-on', [-3.1, FY, 0], V.GATE_ON.y, { w: 1.1, h: 1.3 }),
    ...cistern('mt-off', [-1.7, FY, 0], V.GATE_OFF.y, { w: 1.1, h: 1.3 }),
    wheel('mt-wOn', [-3.1, FY + 1.85, 0], l * (1.2 - 0.8 * off)), wheel('mt-wOff', [-1.7, FY + 1.85, 0], l * (0.6 + 0.6 * off)),
    // each wheel turns on an axle carried by a post standing on its reservoir's back wall
    ...[-3.1, -1.7].flatMap((x, i) => [
      { id: `mt-wh${i}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, FY + 1.3, -0.5], b: [x, FY + 1.9, -0.5], thick: 0.07, g: 14 },
      { id: `mt-wh${i}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, FY + 1.85, -0.5], b: [x, FY + 1.85, 0.16], thick: 0.04, g: 10 },
    ]),
    ...V.REALLOC.before.map((x, j) => gauge(`mt-g${j}`, [0.2 + j * 0.45, FY, 0.2], mix(x, V.REALLOC.after[j], realloc), { scale: 2.6, from: 1 })),
    ...V.PASSES.map((p, k) => gauge(`mt-p${k}`, [2.4 + k * 0.45, FY, 0.2], p.searched, { scale: 0.35, mat: 'rust', from: 2 })),
    ...slate('mt-slate', [0.4, 2.15, -0.5], [
      { text: 'dy/dt = A(B − y) − S y   ⇒   y = AB/(A + S)', from: 0 },
      { text: 'xⱼ = B Tⱼ / (A + Σ T)', from: 1 },
      { text: 'searched per pass: ' + V.PASSES.map((p) => p.searched).join(' · '), from: 2 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('on', `ON: S = 2, y = ${f3(V.GATE_ON.y)}`, [-3.1, FY - 0.25, 0.7], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('off', `OFF: S = 1, y = ${f3(V.GATE_OFF.y)}`, [-1.7, FY - 0.78, 0.7], { tone: 'gold', size: 'xs', alpha: end(5.2) }),
  lab('g', `field ${vec(l < 14.6 ? V.REALLOC.before : V.REALLOC.after)}`, [0.65, FY + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(14.0) }),
  lab('p', `passes 1-4 at ρ 0.8: ${V.PASSES.map((p) => p.categories).join(', ')} categories`, [3.1, FY + 2.05, 0.3], { tone: 'light', size: 'xs', alpha: end(22.8) }),
  lab('dep', 'depressing synapses: Abbott and colleagues, 1997', [-2.4, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 8.6, 9.0) }),
  lab('brk', 'water keeps volume; dipoles inhibit each other', [-2.4, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 9.6, 10.2, 13.0, 13.4) }),
]);

const SETS = Object.freeze({ 'thought-experiment-1': te1, 'thought-experiment-2': te2, 'thought-experiment-3': te3, 'thought-experiment-4': te4, 'medium-term': mt });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
