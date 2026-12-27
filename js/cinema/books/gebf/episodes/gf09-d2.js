/**
 * Deep dive gf09d2 of the GEB foundations (book gebf), "Complete theories and incomplete ones" (plan section 4, gf09 dive 2;
 * coverage/s3.json scene `gears`): negation-complete (a theory) beside semantically complete (a logic); two gear trains, the
 * integers mod 3 (all 9 pairs commute) and the permutations of three objects (18 of 36 pairs do not), so the group axioms decide
 * neither; Cantor's back and forth matching the dyadic rationals with all rationals step by step, DLO complete (stated); a
 * complete theory with listable axioms is decidable; Presburger arithmetic (stated) and what multiplication adds.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, plaque, gear, gearFrame, triPlate, padlock } from './gf09-kit.js';
import { phoned, cuts, fr } from './gf09-play.js';
import * as V from './gf09-values.js';

export { PROOFS } from './gf09-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.6], [0.0, -0.1, 0], 11), at(d, [0.3, 0.8, 10.2], [0.1, -0.1, 0], 11)];
const Q = V.C.showQ;

const PH = Object.freeze({
  cards: fr([-2.5, -0.9, 0], 5.6), slate: fr([3.4, -0.3, 0], 4.6), gears: fr([-2.6, -0.6, 0], 4.8),
  line: fr([-2.6, -0.6, 0], 5.8),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf09d2',
  title: 'Complete theories and incomplete ones',
  scenes: [
    {
      id: 'senses', dur: 18, title: 'Two meanings of complete',
      beats: [
        { at: 0.4, say: 'A theory is negation-complete if it proves φ or ¬φ, for every sentence.' },
        { at: 4.4, say: 'A logic is semantically complete if every valid consequence is provable.' },
        { at: 8.4, say: 'First-order logic is complete; group theory and PA are not.' },
        { at: 12.6, say: 'Gödel\'s first theorem denies the first kind, for arithmetic.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.cards]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'gears', dur: 24, title: 'Two gear trains',
      model: 'our gear trains: turns of a wheel, turns of a plate',
      beats: [
        { at: 0.4, say: `Integers mod 3: turning a wheel by thirds. All ${V.Z3.total} pairs commute.` },
        { at: 4.4, say: `Permutations of three objects: ${V.S3.nonCommuting} of ${V.S3.total} ordered pairs do not commute.` },
        { at: 8.4, say: `Swap the first two, then the last two: ${V.AB}. The other order: ${V.BA}.` },
        { at: 12.6, say: 'Both are groups: so the axioms prove neither commuting nor its negation.' },
        { at: 17.0, say: 'For groups that is the point; for arithmetic it was a shock.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.gears], [13.3, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'dlo', dur: 24, title: 'Back and forth',
      model: 'our two lists: dyadic fractions, all fractions',
      beats: [
        { at: 0.4, say: 'Dense orders without endpoints: a complete theory. Its countable model is the rationals.' },
        { at: 4.4, say: 'Match two such orders step by step, keeping the order.' },
        { at: 8.4, say: `Forth: the next dyadic finds a partner in its gap; ${Q(V.BF[2].pair[0])} gets ${Q(V.BF[2].pair[1])}.` },
        { at: 12.6, say: `Back: the next fraction finds one too; ${Q(V.BF[3].pair[1])} gets ${Q(V.BF[3].pair[0])}.` },
        { at: 17.0, say: 'Density and no endpoints guarantee a partner. Every element is matched in the end.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [5.1, PH.line], [17.7, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'decide', dur: 18, title: 'Complete means decidable',
      beats: [
        { at: 0.4, say: 'Complete, with listable axioms: list every proof until φ or ¬φ appears.' },
        { at: 4.4, say: 'Presburger, 1929: arithmetic with addition alone is complete and decidable.' },
        { at: 8.6, say: 'Add multiplication and numbers can code proofs about themselves.' },
        { at: 12.8, say: 'That is the "enough arithmetic" Gödel needs.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.gears], [5.1, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: negation-completeness and semantic completeness, the incompleteness of group theory by two models, dense linear orders and Cantor\'s back-and-forth argument, completeness and decidability, Presburger arithmetic; read before the design: the Stanford Encyclopedia of Philosophy, "First-order Model Theory", and J. Zapletal\'s open notes on the real line (Florida; the back-and-forth proof); on Wikipedia, "Presburger arithmetic"; on how gears turn axes in different planes, Wikipedia, "Bevel gear" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/modeltheory-fo/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The commuting counts are js/core/gebf/models.js commutingPairs, the compositions its symmetricGroup, the matching js/core/gebf/gf09-cinema.js backAndForth; the completeness of dense orders and of Presburger arithmetic are stated with their sources.',
});

// ================================================ senses =================================================================
const senses = set('se', (l) => [
  floor('se-floor'),
  ...plaque('se-theory', -3.75, ['negation-complete', '(a theory):', 'T ⊢ φ or T ⊢ ¬φ', 'for every φ'], { z: 0.3, h: 0.15, inks: ['gold', 'chalk', 'chalk', 'chalk'] }),
  ...plaque('se-logic', -1.35, ['semantically complete', '(a logic):', 'Γ ⊨ φ implies Γ ⊢ φ'], { z: 0.3, h: 0.15, inks: ['gold', 'chalk', 'chalk'], from: 1 }),
  ...proof('se-pf', [3.4, -0.3, -0.2], ['first-order logic:', '  semantically complete', 'group theory, PA:', '  not negation-complete', 'Gödel I: arithmetic is', '  not negation-complete', 'Gödel\'s completeness:', '  the logic is complete'], { h: 0.15, froms: [2, 2, 2, 2, 3, 3, 3, 3], inks: inksFor(l, [8.4, 12.6], [0, 0, 0, 0, 1, 1, 1, 1]) }),
], (l, end) => [
  lab('two', 'complete logic, incomplete theory: no tension', [-2.5, GROUND + 1.6, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ gears ==================================================================
const FX = -2.6; const FY = -0.2;
const GEARS = ['Z₃: turn by thirds,', `  pairs commuting: ${V.Z3.total - V.Z3.nonCommuting} of ${V.Z3.total}`, 'S₃: permutations of 3,', `  not commuting: ${V.S3.nonCommuting} of ${V.S3.total}`, `swap 1-2, then 2-3: ${V.AB}`, `other order: ${V.BA}`, `∀x∀y xy = yx: Z₃ ${V.COMM_Z3 ? 'true' : 'false'}`, `  S₃ ${V.COMM_S3 ? 'true' : 'false'}: independent`];
const gearsSet = set('gr', (l) => {
  const turn = Math.floor(Math.max(0, l - 1.0) / 1.4) % 3; const th = (2 * Math.PI * turn) / 3;
  const flip = l >= 8.4 && Math.floor((l - 8.4) / 2) % 2 === 1;
  const T = triPlate('grplate', [FX + 1.05, FY - 0.1, 0.12], 0.42, l >= 4.4 ? th : 0, flip);
  return [
    floor('gr-floor'),
    ...gearFrame('grframe', FX, FY, 3.6, 2.0),
    ...gear('grwheelA', [FX - 1.05, FY + 0.35, -0.05], 0.45, 12, th),
    ...gear('grwheelB', [FX - 1.05 + 0.78, FY + 0.35, -0.05], 0.3, 8, -th * 1.5 + 0.2),
    ...gear('grwheelC', [FX + 1.05, FY - 0.1, -0.05], 0.36, 9, -th, { from: 1 }),
    ...T.pieces.map((p) => ({ ...p, from: 1 })),
    ...T.corners.map((c, k) => txt(`gr-c${k}`, String(k + 1), [c[0] + (c[0] - (FX + 1.05)) * 0.45, c[1] + (c[1] - (FY - 0.1)) * 0.45, 0.2], { h: 0.16, ink: 'gold', from: 1 })),
    ...proof('gr-pf', [3.4, -0.3, -0.2], GEARS, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 0, 1, 1, 2, 2, 3, 3]) }),
  ];
}, (l, end) => [
  lab('card', 'gears are one family of groups; the plate turns and flips', [FX, FY + 1.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ dlo ====================================================================
const LX0 = -4.9; const LX1 = -0.3; const xq = ([p, q]) => LX0 + (LX1 - LX0) * (p / q);
const YA = GROUND + 1.6; const YB = GROUND + 0.6;
const DLO = ['dense, no endpoints:', '  complete (Cantor; Vaught)', 'countable model: ℚ only', ...V.BF.map((s) => `${s.step} ${s.side}: ${Q(s.pair[0])} ↔ ${Q(s.pair[1])}`), 'gap: above, below, between'];
const dlo = set('dl', (l) => {
  const shown = l < 4.4 ? 0 : Math.min(V.BF.length, 1 + Math.floor((l - 4.4) / 2.0));
  return [
    floor('dl-floor'),
    ...[YA, YB].map((y, k) => ({ id: `dlrail${k}-bar`, kind: 'bar', material: 'wood', channel: 1, a: [LX0 - 0.1, y, 0], b: [LX1 + 0.1, y, 0], thick: 0.04, g: 30, float: 'a ruler hung on its stand' })),
    ...[LX0 - 0.3, LX1 + 0.3].map((x, k) => ({ id: `dlstand${k}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, -0.05], b: [x, YA + 0.15, -0.05], thick: 0.05, g: 20 })),
    ...[[YA, 'dyadic'], [YB, 'all fractions']].map(([y, w], k) => txt(`dl-name${k}`, w, [LX0 + 0.4, y + 0.22, 0.12], { h: 0.14, ink: 'chalk', align: 'left' })),
    ...V.BF.slice(0, shown).flatMap((s, k) => [
      { id: `dl-pin${k}-a`, kind: 'spheres', material: 'brass', channel: 1, points: [[xq(s.pair[0]), YA, 0.06]], radius: 0.06, g: 8, float: 'a brass pin on the ruler' },
      { id: `dl-pin${k}-b`, kind: 'spheres', material: 'brass', channel: 1, points: [[xq(s.pair[1]), YB, 0.06]], radius: 0.06, g: 8, float: 'a brass pin on the ruler' },
      { id: `dl-thread${k}`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e6c46a', paths: [[[xq(s.pair[0]), YA - 0.05, 0.06], [xq(s.pair[1]), YB + 0.05, 0.06]]], thick: 0.012, g: 20, float: 'a thread pairing two pins' },
    ]),
    ...proof('dl-pf', [3.4, -0.3, -0.2], DLO, { h: 0.14, froms: [0, 0, 0, 1, 1, 2, 3, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 17.0], [0, 0, 0, 1, 1, 2, 3, 3, 3, 4]) }),
  ];
}, (l, end) => [
  lab('order', 'no thread crosses another: the order is kept', [(LX0 + LX1) / 2, YA + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

// ================================================ decide =================================================================
const DEC = ['complete + listable axioms:', '  list all proofs; one', '  ends in φ or ¬φ: stop', 'Presburger 1929: + alone,', '  complete and decidable', 'with ·: numbers code proofs', '  undecidable (Church)', '"enough arithmetic"'];
const decide = set('dc', (l) => [
  floor('dc-floor'),
  ...gear('dcwheel', [-3.3, -0.35, -0.05], 0.55, 14, l * 0.3),
  ...gear('dcwheel2', [-2.36, -0.35, -0.05], 0.4, 10, -l * 0.42 + 0.15),
  ...gearFrame('dcframe', -2.8, -0.35, 2.2, 1.5),
  ...padlock('dclock', -0.9, 0.3, GROUND + 1.4, l >= 4.4 ? 1 : 0),
  ...proof('dc-pf', [3.4, -0.3, -0.2], DEC, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 0, 0, 1, 1, 2, 2, 3]) }),
], (l, end) => [
  lab('mill', 'a machine listing proofs, one by one', [-2.8, GROUND + 2.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

export const SETS = Object.freeze({ senses, gears: gearsSet, dlo, decide });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('a theory\'s axioms set down', 'stone', 'stone', 'senses',
    'the two stone plaques set down the two meanings of complete: a property of a theory, a property of a logic', 'two stone plaques standing side by side, one for a theory, one for a logic',
    'gf09d2.stone', 'Plaques stand still; a theory\'s completeness depends on its axioms, and adding one can change it.'),
  part('a sentence to decide', 'lock', 'iron', 'decide',
    'the iron padlock is a sentence; the gear train lists proofs until one opens it (φ) or seals it (¬φ)', 'an iron padlock on a post beside a turning gear train',
    'gf09d2.lock', 'A real lock is opened by force or luck; a complete theory\'s machine always finishes, but may take longer than any lifetime.'),
  part('an incomplete theory', 'clockwork', 'brass', 'gears',
    'the gear wheel turned by thirds is the integers mod 3, where order never matters; the brass plate turned and flipped is the permutations of three, where it does', 'brass gears on iron hubs in a wooden frame, a brass triangle plate with corners 1, 2, 3',
    'gf09d2.gears', 'Gears on parallel axles always commute; the non-commuting group needs a flip out of the plane, so gears are only one family of groups.'),
  part('matching two orders', 'ruler', 'brass', 'dlo',
    'two rulers hold the two lists; each brass pin pair tied by a thread is one matched pair, and no thread crosses another', 'two wooden rulers on posts with brass pins tied in pairs by gold thread',
    'gf09d2.ruler', 'A ruler shows a few pins; the matching goes on forever and is only finished as a whole, never on the rulers.'),
]);
