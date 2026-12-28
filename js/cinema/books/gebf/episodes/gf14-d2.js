/**
 * Deep dive gf14d2 of the GEB foundations (book gebf), "One search suffices" (plan section 4, gf14 dive 2; coverage/s4.json scene
 * `filmstrip`): Kleene's normal form φₑ(x) = U(μy T(e, x, y)) on a light box: our unary adder's run of 3 + 2 as nine frames of
 * film, T checking eight neighbouring pairs by one rule each, U reading five ones; twenty spoiled strips all rejected; halting
 * (∃y T) and provability (∃y Prf) share one Σ₁ shape.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, plaque, kerb, range, tray, lightBox, filmFrame, frameAt, magnifier, LBOX, clamp01 } from './gf14-kit.js';
import { balance } from '../../../../core/cinema/props.js';
import { phoned, cuts, fr, keyed, wide, shots } from './gf14-play.js';
import * as V from './gf14-values.js';

export { PROOFS } from './gf14-rigor.js';

const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const PH = Object.freeze({ box: fr([-2.2, -0.4, 0], 5.0), slate: fr([2.95, -0.3, 0], 4.6), tray: fr([-2.15, -0.9, 0], 5.2), scale: fr([-2.6, -0.5, 0], 5.0) });

export const ANCHORS = G('Weighing and sorting', A('balance', 'weighs two things and shows they are alike'), A('tray', 'holds the rejected strips where they can be counted'), A('ruler', 'measures how much there is to check'));

export const CHECK_T0 = 4.6; export const CHECK_DT = 0.9;
export const REJECT_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.0]);
export const PLAY = Object.freeze(keyed({
  id: 'gf14d2',
  title: 'One search suffices',
  scenes: [
    {
      id: 'strip', dur: 22, title: 'A run as a strip of film', model: 'our machine: a unary adder of five rules',
      beats: [
        { at: T[0], say: 'Kleene: φₑ(x) = U(μy T(e, x, y)), one search, placed outermost.' },
        { at: T[1], say: 'y codes a whole halting run of program e on input x.' },
        { at: T[2], say: 'Our machine adds in unary: the tape 111011 is 3 and 2.' },
        { at: T[3], say: `Its run: ${V.NF.configs} configurations, one frame each, cut into three strips.` },
        { at: T[4], say: `U reads the last frame: ${V.NF.output} ones, so 3 + 2 = ${V.NF.output}.` },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [13.1, PH.box], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'check', dur: 22, title: 'Checked frame by frame',
      beats: [
        { at: T[0], say: 'T checks the first frame is the start: state A, head at the left.' },
        { at: T[1], say: 'Each next frame must follow by one rule of the table.' },
        { at: T[2], say: `${V.NF.checks} neighbouring pairs, ${V.NF.checks} lookups; the last frame halts.` },
        { at: T[3], say: 'Every check is bounded by the strip\'s size: T is primitive recursive.' },
        { at: T[4], say: 'Checking a strip is bounded work; finding the strip is the search.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.box], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'reject', dur: 20, title: 'Spoiled strips',
      beats: [
        { at: REJECT_SHOTS[0], say: 'Spoil a strip in one place: a wrong state, a flipped square.' },
        { at: REJECT_SHOTS[1], say: 'Or drop a frame, swap two, or cut the ending.' },
        { at: REJECT_SHOTS[2], say: `${V.BAD.length} spoiled strips: T rejects all ${V.BAD_REJECTED}.` },
        { at: REJECT_SHOTS[3], say: 'A strip for another input fails at its first frame.' },
        { at: REJECT_SHOTS[4], say: 'If no strip exists, the search never ends: φₑ(x) is undefined.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.tray], [13.1, PH.slate]])),
      shots: shots([...REJECT_SHOTS]),
    },
    {
      id: 'sigma', dur: 20, title: 'One shape for halting and proving',
      beats: [
        { at: T[0], say: 'e halts on x exactly when some y has T(e, x, y): Σ₁.' },
        { at: T[1], say: 'x is provable when some y codes a proof: the same shape, gf18.' },
        { at: T[2], say: 'A decidable check, wrapped in one unbounded "there is".' },
        { at: T[3], say: 'Checking is easy; deciding whether a strip exists is not: gf16.' },
        { at: T[4], say: 'So programs and μ-recursion compute the same functions: gf15.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.scale], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Kleene\'s normal form, the T predicate and U, and the shape Σ₁; read before the design: R. Zach and the Open Logic Project, "Recursive Functions", the normal form theorem (open textbook, CC BY), the Stanford Encyclopedia of Philosophy, "Recursive Functions" (the normal form) and "Turing Machines" (configurations); on how a light table is built, Wikipedia, "Light table"',
  href: 'https://builds.openlogicproject.org/content/computability/recursive-functions/recursive-functions.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The machine is our unary adder (js/core/gebf/turing.js); its run, the checks, the output and the twenty spoiled strips are computed by js/core/gebf/mu.js (normalForm, checkStrip, corruptions). The normal form theorem itself is stated; that T is primitive recursive is argued in outline, not built as a term.',
});

// ================================================ strip ==================================================================
const SLL = ['φₑ(x) = U(μy T(e, x, y))', 'T(e, x, y): y is a halting run', '  of program e on input x', `rules: ${V.RULES.slice(0, 2).join(', ')},`, `  ${V.RULES.slice(2, 4).join(', ')},`, `  ${V.RULES[4]}`, `tape 111011: ${V.NF.configs} frames`, `U: last frame, ${V.NF.output} ones`];
export const stripFrames = (pre, o = {}) => V.FRAMES.flatMap((t, i) => filmFrame(`${pre}${i}`, Math.floor(i / 3), i % 3, t, { ink: (o.inks ?? [])[i] ?? 'chalk', ...(o.from !== undefined ? { from: o.from } : {}) }));
const strip = set('st', (l) => [
  floor('st-floor'),
  ...lightBox('stl'),
  ...stripFrames('stf', { from: 3, inks: V.FRAMES.map((_, i) => (l >= 16.4 && i === V.FRAMES.length - 1 ? 'gold' : 'chalk')) }),
  ...kerb('stk', -4.4, -0.8, 1.0, [[-3.75, 'frames 1 to 3'], [-2.6, '4 to 6'], [-1.45, '7 to 9']], { h: 0.13, from: 3 }),
  ...proof('st-pf', SLATE, SLL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 3, 4], inks: inksFor(l, T, [0, 1, 1, 2, 2, 2, 3, 4]) }),
], (l) => [
  lab('box', 'frosted glass lit from behind', [-2.6, GROUND + 2.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.0, 16.4) }),
]);

// ================================================ check ==================================================================
/** The pair being checked at time l (-1: the first frame; 0 .. 7: frames i and i + 1; 8: the halting frame). */
export const pairAt = (l) => (l < 4.4 ? -1 : Math.min(V.NF.checks, Math.floor(Math.max(0, l - CHECK_T0) / CHECK_DT)));
const CKL = ['frame 1 = start: A, head left', 'frame i → i+1: one rule', '  read state and square', '  check write, move, state', `${V.NF.checks} pairs, ${V.NF.checks} lookups`, 'last frame: state H, halted', 'bounded by the strip: p.r.'];
const check = set('ck', (l) => {
  const p = pairAt(l); const lit = p < 0 ? [0] : p >= V.NF.checks ? [V.NF.checks] : [p, p + 1];
  const mx = p < 0 ? frameAt(0, 0)[0] : p >= V.NF.checks ? frameAt(2, 2)[0] : (frameAt(Math.floor(p / 3), p % 3)[0] + frameAt(Math.floor((p + 1) / 3), (p + 1) % 3)[0]) / 2;
  const rule = p >= 0 && p < V.NF.checks ? V.RULES[V.STEP_RULES[p]] : p < 0 ? 'the start' : 'halted';
  return [
    floor('ck-floor'),
    ...lightBox('ckl'),
    ...stripFrames('ckf', { inks: V.FRAMES.map((_, i) => (lit.includes(i) ? 'gold' : 'chalk')) }),
    ...magnifier('ckm', mx, GROUND + 0.3, 0.55),
    ...plaque('ck-pl', -0.55, [p < 0 ? 'frame 1' : p >= V.NF.checks ? `frame ${V.NF.configs}` : `frames ${p + 1}, ${p + 2}`, rule], { z: 0.9, h: 0.14, inks: ['gold', 'chalk'] }),
    ...kerb('ckk', -4.5, -1.3, 1.0, [[-2.9, `checked ${Math.max(0, Math.min(p, V.NF.checks))} of ${V.NF.checks}`, 'gold']], { h: 0.14 }),
    ...proof('ck-pf', SLATE, CKL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3], inks: inksFor(l, T, [0, 1, 1, 1, 2, 2, 3]) }),
  ];
}, (l) => [
  lab('glass', 'the glass moves pair by pair', [-2.6, GROUND + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ reject =================================================================
const RT = { x: -3.05, z: 0.75, w: 2.4 };
export const rejectedAt = (l) => [0, 0, V.BAD_REJECTED, V.BAD_REJECTED, V.BAD_REJECTED][Math.max(0, REJECT_SHOTS.filter((t) => l >= t).length - 1)];
export const stripSlots = (n) => range(n).map((k) => [RT.x - 0.92 + 0.46 * (k % 5), GROUND + 0.08, RT.z - 0.2 + 0.13 * Math.floor(k / 5)]);
const RJL = ['spoil one place:', '  8 wrong states', '  8 flipped squares', '  2 dropped frames, 1 swap', '  1 cut ending', `T rejects ${V.BAD_REJECTED} of ${V.BAD.length}`, 'another input: frame 1 fails', 'no strip: no value'];
const reject = set('rj', (l) => {
  const n = rejectedAt(l); const bad = V.BAD_SHOWN; const shown = V.M.checkStrip(V.ADDER, [...V.TAPE], bad);
  return [
    floor('rj-floor'),
    ...lightBox('rjl'),
    ...bad.flatMap((c, i) => filmFrame(`rjf${i}`, Math.floor(i / 3), i % 3, V.C.configText(c, V.ADDER.blank), { ink: i === V.BAD_AT ? 'rust' : 'chalk' })),
    ...tray('rjt', RT.x, RT.z, RT.w),
    ...stripSlots(n).map(([x, y, z], k) => ({ id: `rjs${k}-strip`, kind: 'slab', material: 'stone', channel: 2, tint: '#7a7d84', pos: [x, y + 0.1, z], size: [0.38, 0.24, 0.03], g: 24 })),
    ...plaque('rj-pl', -0.6, [`frame ${V.BAD_AT + 1}: wrong state`, shown ? 'accepted' : 'T: rejected', `rejected ${n}`], { z: 1.2, h: 0.13, inks: ['rust', 'chalk', 'gold'] }),
    ...proof('rj-pf', SLATE, RJL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3, 4], inks: inksFor(l, REJECT_SHOTS, [0, 0, 0, 1, 1, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('pile', 'each strip in the tray: rejected', [-3.05, GROUND + 0.55, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ sigma ==================================================================
const SGL = ['halts(e, x) ⇔ ∃y T(e, x, y)', 'provable(x) ⇔ ∃y Prf(y, x)', 'T, Prf: bounded checks', '∃y: one unbounded search', 'halting: undecidable', 'μ-recursive = computable'];
const sigma = set('sg', (l) => {
  const b = balance('sgb', { pivot: [-2.6, GROUND + 1.55, 0.2], arm: 1.2, tilt: 0, floorY: GROUND - 0.03, drop: 0.55, pan: 0.32 });
  return [
    floor('sg-floor'),
    ...b.pieces,
    ...plaque('sg-p1', -3.8, ['∃y T(e, x, y)', 'halting'], { z: 1.0, h: 0.14, inks: ['gold', 'chalk'] }),
    ...plaque('sg-p2', -1.4, ['∃y Prf(y, x)', 'provable'], { z: 1.0, h: 0.14, inks: ['gold', 'chalk'] }),
    ...proof('sg-pf', SLATE, SGL, { h: 0.15, froms: [0, 1, 2, 2, 3, 4], inks: inksFor(l, T, [0, 1, 2, 2, 3, 4]) }),
  ];
}, (l) => [
  lab('even', 'the beam level: one shape', [-2.6, GROUND + 2.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.2) }),
]);

export const SETS = Object.freeze({ strip, check, reject, sigma });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the normal form', 'film strip', 'light', 'strip',
    'each frame of film is one configuration of the run: tape, head and state; the strip, frame after frame, is the number y the search looks for', 'nine dark frames of film cut into three strips, clipped to a frosted pane lit from behind',
    'gf14d2.filmstrip', 'A film is a physical object you can hold; the strip is a single number coding all the frames, and the search for it runs through the numbers in order, not through boxes of film.'),
  part('checking one step', 'magnifying glass', 'glass', 'check',
    'the magnifying glass stands under two neighbouring frames; one rule of the table must turn the left frame into the right one', 'a brass-ringed lens on a stand moved along under the frames',
    'gf14d2.check', 'A glass enlarges what it looks at; the check enlarges nothing, it compares two finite frames symbol by symbol, a bounded piece of work.'),
  part('rejecting a strip', 'light table', 'wood', 'reject',
    'the light box shows a spoiled strip; every strip T rejects goes into the tray, one slip each, so the tray counts the rejections', 'an upright wooden light box on legs and a wooden tray of rejected film slips',
    'gf14d2.reject', 'A light table shows every strip laid on it; T sees only the strip it is given, and the strips nobody lays down, the runs that do not exist, leave the search waiting forever.'),
  part('one shape', 'balance', 'brass', 'sigma',
    'the two pans hold halting, some y with T(e, x, y), and provability, some y with Prf(y, x); the beam stays level because both are a bounded check under one unbounded search', 'a brass balance with two pans and a level beam on its pillar',
    'gf14d2.sigma', 'A balance compares weights; the two statements weigh nothing, and what is level is only their logical form: halting and proving are different questions.'),
]);
