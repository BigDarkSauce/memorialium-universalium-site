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
import { floor, slate, FLOOR_Y, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, bell, gauge, txt } from './c09-kit.js';
import { cistern, wheel } from './c04-parts.js';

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
      camera: [cam(0, [0.0, 1.4, 9.6], [0.0, 0.0, 0], 9), cam(26, [0.6, 1.6, 9.2], [0.2, 0.0, 0], 9)],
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
      camera: [cam(0, [0.0, 1.2, 9.4], [0.0, 0.1, 0], 9), cam(24, [-0.6, 1.4, 9.0], [-0.2, 0.1, 0], 9)],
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
      camera: [cam(0, [0.0, 1.6, 9.8], [0.0, 0.3, 0], 9.5), cam(28.4, [0.4, 1.6, 9.6], [0.2, 0.3, 0], 9.5)],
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
      camera: [cam(0, [0.0, 1.0, 9.2], [0.0, -0.3, 0], 9), cam(26, [0.6, 1.3, 9.0], [0.2, -0.3, 0], 9)],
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
      camera: [cam(0, [0.0, 1.6, 10.0], [0.0, 0.0, 0], 9.5), cam(15, [-0.6, 2.0, 9.6], [-0.2, 0.0, 0], 9.5), cam(30, [0.4, 1.6, 10.0], [0.0, 0.0, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.4, stagger: 0.3 }, { at: 22.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our gates A = B = 1, tonic 1, input 1; field A = 0.4', up: 0.86 },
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
  part('the gated dipole field', 'seesaw', 'root', 'thought-experiment-4',
    'an arousal step rebounds only habituated active dipoles; held-off categories release their share to the rest', 'a row of seesaws: only those already pressed down flip when the ground is shaken',
    'c09d1.seesaw', 'Seesaws flip by weight; dipoles rebound by depleted transmitter, and the field is recurrent and normalised.'),
  part('medium-term memory', 'millrace', 'water', 'medium-term',
    'a gate y = AB/(A + S): the busier channel holds less transmitter; when input stops the OFF channel wins by y₂ − y₁', 'paired millraces with reservoirs that drain with use and refill slowly',
    'c09d1.millrace', 'Water conserves volume and races compete by overflow; dipoles compete by inhibition and conserve nothing.'),
]);

const letters2 = grid(V.LETTERS, V.LETTERS);
export const PROOFS = Object.freeze({
  'c09d1.stamp': P('The stamp cannot tell its letters apart: for a prototype w = J ∧ K and any input I containing w, the ART 1 choice |I ∧ w|/(α + |w|) equals |w|/(α + |w|), the same for every such input.',
    () => every(letters2, ([a, b]) => {
      const w = V.A.and(a.v, b.v); const nw = V.A.size(w); if (!nw) return true;
      const T = (I) => V.A.size(V.A.and(I, w)) / (0.5 + nw);
      if (Math.abs(T(a.v) - nw / (0.5 + nw)) > 1e-12 || Math.abs(T(b.v) - T(a.v)) > 1e-12) return 'two supersets gave different choices';
      return true;
    })),
  'c09d1.signet-ring': P('Reading the prototype back separates them: for I containing w the match |I ∧ w|/|I| = |w|/|I| is 1 exactly when I = w and below 1 otherwise, so a vigilance between them tells the letters apart.',
    () => every(letters2, ([a, b]) => {
      const w = V.A.and(a.v, b.v); const m = V.A.size(V.A.and(a.v, w)) / V.A.size(a.v); const same = a.v.every((x, i) => x === w[i]);
      if (same !== (Math.abs(m - 1) < 1e-12)) return 'match 1 without equality';
      return true;
    })),
  'c09d1.rope': P('Only the mail pulls the rope: exogenous arousal ρ|I| − |X*| is zero with no input and never positive when F1 holds its whole input (ρ ≤ 1), while an endogenous source e > 0 fires whenever F1 is silent.',
    () => every(grid([0.3, 0.5, 0.8, 1], [0, 5, 11, 14], [0.5, 1, 2]), ([rho, I, e]) => {
      const none = V.C.arousalNet({ mode: 'exogenous', rho, I: 0, X: 0 }); const full = V.C.arousalNet({ mode: 'exogenous', rho, I, X: I });
      if (none.fires || full.fires) return 'exogenous arousal fired without a mismatch';
      if (!V.C.arousalNet({ mode: 'endogenous', I: 0, X: 0, e }).fires) return 'an endogenous source stayed quiet on silence';
      return true;
    })),
  'c09d1.seesaw': P('Shaking the ground flips only pressed seesaws, and the freed share goes to the rest: an arousal step gives OFF > 0 at active dipoles (J > 0, ΔI > A) and 0 at idle ones; holding the leader off raises every other normalised activity.',
    () => every(grid([0.5, 1, 2], [0, 1, 2], [2, 3], [[0.96, 0.36, 0.64], [0.5, 0.4, 0.1], [0.3, 0.3, 0.3]]), ([I, J, dI, T]) => {
      const off = V.D.arousalStep({ I, J, dI, A: 1, B: 1 });
      if (J === 0 ? Math.abs(off) > 1e-12 : !(off > 0)) return 'rebound not selective';
      const lead = T.indexOf(Math.max(...T)); const r = V.C.reallocate(T, [lead]);
      for (let j = 0; j < T.length; j++) if (j !== lead && T[j] > 0 && !(r.after[j] > r.before[j])) return 'a remaining category did not gain';
      return true;
    })),
  'c09d1.millrace': P('The busier race drains its reservoir: y = AB/(A + S) falls as S rises while the gated flow S·y still rises; when the input stops both races carry the tonic flow and the OFF race wins by y_OFF − y_ON > 0.',
    () => every(grid([0.5, 1, 2], [0.5, 1, 2], [0.5, 1, 2]), ([Ar, I, J]) => {
      const on = V.G.steady(I + J, { A: Ar, B: 1 }); const off = V.G.steady(I, { A: Ar, B: 1 });
      if (!(on.y < off.y)) return 'the busier reservoir is fuller';
      if (!(on.T > off.T)) return 'more signal gave less flow';
      if (!(I * (off.y - on.y) > 0)) return 'no rebound';
      return true;
    })),
});

// =============================================== shared: the post office table ============================================
const TABLE_Y = -0.85;
const table = (id) => [floor(`${id}-floor`, { size: [12, 0.06, 5] }), { id: `${id}-table`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b4f3a', pos: [0, TABLE_Y, 0], size: [8.4, 0.14, 2.6], g: 160, k: 0.5 }];
const letterOn = (id, v, pos, o = {}) => [{ id: `${id}-paper`, kind: 'slab', material: 'chalk', channel: 1, pos: [pos[0], pos[1], pos[2] - 0.06], size: [0.85, 1.15, 0.04], g: 40, ...(o.from !== undefined ? { from: o.from } : {}) }, beads(`${id}-b`, v, [pos[0], pos[1], pos[2]], { cols: 3, cell: 0.19, mat: o.mat ?? 'stone', tint: o.tint ?? '#2d2a28', from: o.from })];

const te1 = set('t1', (l) => [
  ...table('t1'),
  ...letterOn('t1-F', V.EF.F, [-2.4, 0.2, 0]), ...letterOn('t1-E', V.EF.E, [-0.6, 0.2, 0]),
  { id: 't1-stamp', kind: 'disc', material: 'wax', channel: 2, tint: '#b8322c', pos: [1.6, 0.55, 0.1], radius: 0.42, thick: 0.12, g: 90 },
  txt('t1-Y', 'Y', [1.6, 0.47, 0.25], { h: 0.32, ink: 'chalk' }),
  { id: 't1-th', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-2.4, 0.85, 0], [1.6, 0.98, 0.1]], [[-0.6, 0.85, 0], [1.6, 0.98, 0.1]]], thick: 0.014, g: 60, from: 1 },
  ...slate('t1-slate', [1.9, 2.05, -0.5], [
    { text: 'X(t) = (x_1(t), …, x_n(t)) at F1 → Y at F2', from: 0 },
    { text: `X(1) = F → Y: T = ${nF}/(0.5 + ${nF}) = ${f3(V.T_F)}`, from: 1 },
    { text: `X(2) = E → Y: T = ${nEF}/(0.5 + ${nF}) = ${f3(V.T_E)}`, from: 1 },
  ], { h: 0.18 }),
], (l, end) => [
  lab('F', 'X(1) = F', [-2.4, -0.55, 0.4], { tone: 'light', size: 'sm', alpha: end(1.0) }),
  lab('E', 'X(2) = E', [-0.6, -0.55, 0.4], { tone: 'light', size: 'sm', alpha: end(1.2) }),
  lab('new', `a new category would get only ${f3(V.FRESH_E)}`, [1.6, -0.25, 0.5], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
  lab('brk', 'the post office is our picture; the five forced steps are the argument', [0, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 12.6, 13.0) }),
]);

const te2 = set('t2', (l) => {
  const slide = clamp01((l - 13.6) / 1.6);
  return [
    ...table('t2'),
    ...letterOn('t2-E', V.EF.E, [0.6, 0.2, 0]),
    { id: 't2-ring', kind: 'disc', material: 'gold', channel: 1, pos: [mix(-2.4, -0.6, slide), 0.25, -0.1], radius: 0.62, thick: 0.1, g: 110 },
    beads('t2-F', V.EF.F, [mix(-2.4, -0.6, slide), 0.25, 0.0], { cols: 3, cell: 0.19, mat: 'brass' }),
    beads('t2-X', V.A.and(V.EF.E, V.EF.F), [2.4, 0.2, 0.02], { cols: 3, cell: 0.19, from: 1 }),
    beads('t2-miss', V.EF.E.map((x, i) => (x && !V.EF.F[i] ? 1 : 0)), [2.4, 0.2, 0.02], { cols: 3, cell: 0.19, mat: 'stone', tint: '#8a3020', from: 1 }),
    board('t2-Xb', [2.4, 0.2, 0], { cols: 3, rows: 5, cell: 0.19, from: 1 }),
    ...slate('t2-slate', [0.2, 2.1, -0.5], [
      { text: 'step 1: T(X(1)) = T(X(2)): F2 sees no error', from: 0 },
      { text: 'step 2: Y → X(1) top-down, learned with Y', from: 1 },
      { text: `match = |E ∧ F| / |E| = ${nEF}/${nE} = ${f3(V.EF_MATCH)}`, from: 1 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('ring', 'Y reads out the F it learned', [-1.5, -0.6, 0.4], { tone: 'gold', size: 'sm', alpha: end(13.8) }),
  lab('miss', `${nE - nEF} features of E unconfirmed`, [2.4, -0.6, 0.4], { tone: 'ember', size: 'sm', alpha: end(15.0) }),
  lab('sym', 'a symbol stands for its contents, it does not hold them', [0, 2.95, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
]);

const RINGS = [-2.4, -1.2, 0, 1.2];
const te3 = set('t3', (l) => {
  const ring = l > 9.0 && l < 13.0 ? 0.35 * Math.sin((l - 9.0) * 6) : 0; const pull = l > 9.0 && l < 13 ? 0.15 : 0;
  return [
    ...table('t3'),
    ...letterOn('t3-E', V.EF.E, [-3.2, 0.1, 0]),
    { id: 't3-frame', kind: 'bar', material: 'root', channel: 1, a: [2.9, TABLE_Y, -0.6], b: [2.9, 2.5, -0.6], thick: 0.06, g: 40 },
    bell('t3-bell', [2.9, 2.35, -0.3], ring, { radius: 0.3, depth: 0.34 }),
    { id: 't3-rope', kind: 'tubes', material: 'thread', channel: 2, paths: [[[2.9, 2.0, -0.3], [2.9, 0.4 - pull, -0.2], [2.2, -0.6 - pull, 0.3]]], thick: 0.03, g: 120 },
    ...RINGS.map((x, i) => ({ id: `t3-r${i}`, kind: 'disc', material: 'gold', channel: 1, pos: [x, 1.25 + 0.06 * Math.sin(l * 9 + i) * (ring ? 1 : 0), -0.5], radius: 0.24, thick: 0.06, g: 40 })),
    ...slate('t3-slate', [-0.6, 2.35, -0.6], [
      { text: 'endogenous: e − |X*|   ·   exogenous: ρ|I| − |X*|', from: 1 },
      { text: `I = 0:  ${f2(1)} − 0 = ${sg(V.ENDO.net)} (flood)   ·   ρ·0 − 0 = ${f2(V.EXO.net)}`, from: 1 },
      { text: `input matched: ρ|I| − |I| = ${f2(V.EXO_IN.net)} ≤ 0, quiet`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('rings', 'every ring hears the bell alike', [-0.6, 1.75, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.0) }),
  lab('nonsp', 'F1 cannot say which symbol erred, so the signal is nonspecific', [-0.6, 0.55, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('mm', 'Moruzzi and Magoun, 1949; Hebb, 1955: each cue also arouses', [-0.6, 0.55, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 18.0, 18.6, 21.2, 21.6) }),
  lab('brk', 'no rope is pulled: input excites the arousal node, F1 inhibits it', [-0.6, 0.55, 0.4], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

const SX = [-3.0, -1.5, 0, 1.5]; const ACT = 1;
const te4 = set('t4', (l) => {
  const burst = clamp01((l - 17.4) / 1.0); const tilt = (i) => (i === ACT ? mix(0.25, -0.3, burst) : 0);
  const realloc = clamp01((l - 21.6) / 1.4);
  return [
    floor('t4-floor', { size: [12, 0.06, 5] }),
    ...SX.flatMap((x, i) => [
      { id: `t4-w${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#a0927f', pos: [x, FY + 0.3, 0], rot: [0, 0, Math.PI / 4], size: [0.45, 0.45, 0.45], g: 30 },
      { id: `t4-s${i}`, kind: 'bar', material: 'root', channel: 2, a: [x - 0.62 * Math.cos(tilt(i)), FY + 0.66 - 0.62 * Math.sin(tilt(i)), 0], b: [x + 0.62 * Math.cos(tilt(i)), FY + 0.66 + 0.62 * Math.sin(tilt(i)), 0], thick: 0.09, g: 50 },
      { id: `t4-seat${i}`, kind: 'bar', material: 'root', channel: 2, a: [x - 0.55 * Math.cos(tilt(i)), FY + 0.7 - 0.55 * Math.sin(tilt(i)), 0], b: [x - 0.55 * Math.cos(tilt(i)), FY + 0.95 - 0.55 * Math.sin(tilt(i)), 0], thick: 0.06, g: 20 },
    ]),
    ...V.REALLOC.before.map((x, j) => gauge(`t4-g${j}`, [2.8 + j * 0.45, FY, 0.2], mix(x, V.REALLOC.after[j], realloc), { scale: 2.6, from: 1 })),
    ...slate('t4-slate', [-0.6, 1.75, -0.5], [
      { text: 'ON cells: recurrent on-centre off-surround', from: 1 },
      { text: 'each ON cell gated to its OFF partner', from: 1 },
      { text: `OFF rebound: active ${f3(V.REBOUND_ACTIVE)}, idle ${f3(V.REBOUND_IDLE)}`, from: 1 },
      { text: 'x_j = B T_j / (A + Σ T)', from: 1 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('q', 'three questions: selectivity, persistence, reallocation', [-0.6, 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('act', 'the active dipole', [SX[ACT], FY + 1.45, 0.2], { tone: 'gold', size: 'xs', alpha: end(1.4) }),
  lab('g', `field ${vec(l < 22.4 ? V.REALLOC.before : V.REALLOC.after)}`, [3.25, FY + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.8) }),
  lab('brk', 'seesaws flip by weight; dipoles by spent transmitter', [-0.6, 0.35, 0.3], { tone: 'dim', size: 'xs', alpha: end(13.4) }),
]);

const mt = set('mt', (l) => {
  const off = clamp01((l - 9.2) / 1.2); const realloc = clamp01((l - 14.0) / 1.4);
  return [
    floor('mt-floor', { size: [12, 0.06, 5] }),
    ...cistern('mt-on', [-3.1, FY, 0], V.GATE_ON.y, { w: 1.1, h: 1.3 }),
    ...cistern('mt-off', [-1.7, FY, 0], V.GATE_OFF.y, { w: 1.1, h: 1.3 }),
    wheel('mt-wOn', [-3.1, FY + 1.85, 0], l * (1.2 - 0.8 * off)), wheel('mt-wOff', [-1.7, FY + 1.85, 0], l * (0.6 + 0.6 * off)),
    ...V.REALLOC.before.map((x, j) => gauge(`mt-g${j}`, [0.2 + j * 0.45, FY, 0.2], mix(x, V.REALLOC.after[j], realloc), { scale: 2.6, from: 1 })),
    ...V.PASSES.map((p, k) => gauge(`mt-p${k}`, [2.4 + k * 0.45, FY, 0.2], p.searched, { scale: 0.35, mat: 'rust', from: 2 })),
    ...slate('mt-slate', [0.4, 2.15, -0.5], [
      { text: 'dy/dt = A(B − y) − S y   ⇒   y = AB/(A + S)', from: 0 },
      { text: 'x_j = B T_j / (A + Σ T)', from: 1 },
      { text: 'searched per pass: ' + V.PASSES.map((p) => p.searched).join(' · '), from: 2 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('on', `ON: S = 2, y = ${f3(V.GATE_ON.y)}`, [-3.1, FY - 0.25, 0.7], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('off', `OFF: S = 1, y = ${f3(V.GATE_OFF.y)}`, [-1.7, FY - 0.25, 0.7], { tone: 'gold', size: 'xs', alpha: end(5.2) }),
  lab('g', `field ${vec(l < 14.6 ? V.REALLOC.before : V.REALLOC.after)}`, [0.65, FY + 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(14.0) }),
  lab('p', `passes 1-4 at ρ 0.8: ${V.PASSES.map((p) => p.categories).join(', ')} categories`, [3.1, FY + 1.6, 0.3], { tone: 'light', size: 'xs', alpha: end(22.8) }),
  lab('dep', 'depressing synapses: Abbott and colleagues, 1997', [-2.4, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 8.6, 9.0) }),
  lab('brk', 'water conserves volume; dipoles compete by inhibition', [-2.4, 2.9, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 9.6, 10.2, 13.0, 13.4) }),
]);

const SETS = Object.freeze({ 'thought-experiment-1': te1, 'thought-experiment-2': te2, 'thought-experiment-3': te3, 'thought-experiment-4': te4, 'medium-term': mt });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
