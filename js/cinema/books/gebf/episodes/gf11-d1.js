/**
 * Deep dive gf11d1 of the GEB foundations (book gebf), "The railway yard: standard and nonstandard numbers" (plan section 4, gf11
 * dive 1; coverage/s3.json scene `yard`): the toy α, β model of TNT's axioms (240 checks), 0 + α = β, the failing induction
 * instance; the shape of a real countable nonstandard model (ℕ, then copies of ℤ ordered like ℚ: c, 2c, 3c/2, c/2), ℕ not
 * definable; theorems of PA as truths of every model, G and GEB's fork, Tennenbaum stated.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, GROUND, ease, lerp, plaque, domino, kerb, floorRope, track, turntable, wagon } from './gf11-kit.js';
import { phoned, cuts, fr } from './gf11-play.js';
import * as V from './gf11-values.js';

export { PROOFS } from './gf11-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const wide = (d) => [at(0, [0.0, 2.3, 10.2], [0.0, -0.5, 0], 11), at(d, [0.3, 2.4, 9.9], [0.1, -0.5, 0], 11)];
const SLATE = [3.3, -0.3, -0.2];
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];

const PH = Object.freeze({
  yard: fr([-2.6, -1.1, 0], 5.2), slate: fr([3.3, -0.3, 0], 4.6), blocks: fr([-2.5, -1.2, 0], 5.2), fork: fr([-2.5, -1.1, 0], 5.0),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf11d1',
  title: 'The railway yard: standard and nonstandard numbers',
  scenes: [
    {
      id: 'yard', dur: 24, title: 'A toy yard with two turntables',
      model: 'our toy yard: the numbers and α, β',
      beats: [
        { at: T[0], say: 'A toy yard: the main line of numbers, and two turntables, α and β.' },
        { at: T[1], say: `Each turntable leads back to itself: Sα = ${V.S_ALPHA}, and Sβ = β.` },
        { at: T[2], say: `Adding: x+α=β and x+β=α. So 0+α=${V.ZERO_ALPHA}.` },
        { at: T[3], say: `Five axioms, S one-to-one: all ${V.MODEL.cases} checks hold on 0 to ${V.MODEL_K}, α, β.` },
        { at: T[4], say: `Yet 0+α≠α, while 0+3=${V.ZERO_THREE}: no numeral names the failure.` },
        { at: T[5], say: 'Its induction instance fails: base and step true, conclusion false at α, β.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.yard], [13.1, PH.slate], [17.1, PH.yard]])),
      shots: shots(T),
    },
    {
      id: 'blocks', dur: 24, title: 'Lines without ends',
      beats: [
        { at: T[0], say: 'A real nonstandard model of PA begins with ℕ: every numeral, in order.' },
        { at: T[1], say: 'Past them an element c brings c−1 and c+1: a copy of ℤ.' },
        { at: T[2], say: 'For even c: between the blocks of c and 2c lies that of 3c/2.' },
        { at: T[3], say: 'No first block: c/2 lies below c\'s. No last: 2c lies above.' },
        { at: T[4], say: 'In a countable model: ℕ, then copies of ℤ, ordered like the fractions.' },
        { at: T[5], say: 'ℕ has no definition inside: induction would make every element standard.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.blocks], [21.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'fork', dur: 22, title: 'The fork',
      beats: [
        { at: T[0], say: 'PA proves exactly what is true in all its models (gf10).' },
        { at: T[1], say: 'Gödel\'s G, if PA is consistent: true in ℕ, false in a nonstandard model.' },
        { at: T[2], say: 'GEB\'s fork: TNT+G has ℕ; every model of TNT+¬G is nonstandard.' },
        { at: T[3], say: 'Tennenbaum: no countable nonstandard model of PA has a computable + or ·.' },
        { at: T[4], say: 'So no program runs such a model; compactness shows that one exists.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [9.1, PH.fork]])),
      shots: shots(T.slice(0, 5)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: a toy model of TNT\'s axioms in which induction fails, the order of a countable nonstandard model of PA, the standard part not definable, Tennenbaum\'s theorem; read before the design: nLab, "nonstandard model of arithmetic", and V. Gitman, "Introduction to nonstandard models of arithmetic" (open seminar slides, 2015); on Wikipedia, "Non-standard model of arithmetic"; on how a turntable is built, Wikipedia, "Railway turntable" (CC BY-SA 4.0)',
  href: 'https://ncatlab.org/nlab/show/nonstandard+model+of+arithmetic',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The toy yard is js/core/geb/tnt-model.js, its 240 checks tnt-model axiomsHold and our own count, the failing induction instance peano.inductionCountermodel; the order of a real nonstandard model, Tennenbaum\'s theorem and G\'s independence are stated with their sources, not proved here.',
});

// ================================================ yard ===================================================================
const SX = (k) => -4.6 + 0.62 * k; const TA = [-3.7, -0.95]; const TB = [-1.7, -0.95];
const YARDL = ['domain: 0, 1, 2, …, α, β', 'Sα = α, Sβ = β', 'x + α = β, x + β = α', `checked: ${V.MODEL.cases} cases,`, `  0..${V.MODEL_K}, α, β: all hold`, `0 + α = ${V.ZERO_ALPHA},  0 + 3 = ${V.ZERO_THREE}`, 'φ(a): 0 + a = a', `  base ${V.IND.base ? 'true' : 'false'}, step ${V.IND.step ? 'true' : 'false'}`, `  ∀a φ(a) ${V.IND.conclusion ? 'true' : 'false'}: fails at ${V.IND.failsAt.join(', ')}`];
const yard = set('yd', (l) => {
  const run = ease((l - 1.0) / 2.6); const spin = l * 0.35; const hop = ease((l - 9.0) / 1.4);
  const A = turntable('yda', TA[0], TA[1], 0.42, spin); const B = turntable('ydb', TB[0], TB[1], 0.42, -spin * 0.8);
  const wy = GROUND + 0.07; const hy = (u) => GROUND + 0.07 + 0.06 * (1 - ease((u - 0.31) / 0.05) + ease((u - 0.64) / 0.05));
  const onA = A.at(0); const sit = [onA[0], GROUND + 0.13, onA[2]];
  return [
    floor('yd-floor'),
    ...track('ydm', [-4.95, 0.45], [-1.1, 0.45]),
    ...track('ydl', [TA[0] + 0.55, TA[1]], [TB[0] - 0.55, TB[1]], { from: 2 }),
    ...[0, 1, 2, 3, 4, 5].map((k) => domino(`yds${k}`, SX(k), 0.05, 0, { s: 0.36 })),
    ...kerb('ydk', -4.95, -1.1, 1.05, [0, 1, 2, 3, 4, 5].map((k) => [SX(k), String(k)]), { h: 0.14, H: 0.3 }),
    ...A.pieces, ...B.pieces,
    ...kerb('ydt', -4.2, -1.2, -1.75, [[TA[0], 'α'], [TB[0], 'β']], { h: 0.18, H: 0.55, ink: 'gold' }),
    wagon('ydw0', [lerp(SX(0), SX(2), run), wy, 0.45]),
    wagon('ydw1', l < 9.0 ? sit : [lerp(TA[0], TB[0], hop), hy(hop), TA[1]], l < 9.0 ? spin : 0, { tint: '#b08a3a', material: 'brass' }),
    floorRope('yd', -4.95, -1.05, 0.15, 0.78, { from: 5 }),
    ...plaque('yd-pv', -0.56, ['step at α, β:', 'vacuous'], { z: 0.2, h: 0.135, ink: 'gold', from: 5 }),
    ...proof('yd-pf', SLATE, YARDL, { h: 0.15, froms: [0, 1, 2, 3, 3, 4, 5, 5, 5], inks: inksFor(l, T, [0, 1, 2, 3, 3, 4, 5, 5, 5]) }),
  ];
}, (l) => [
  lab('toy', 'real nonstandard models keep induction', [-2.6, GROUND + 2.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 21.0, 21.6) }),
]);

// ================================================ blocks =================================================================
const BL = [['c/2', -3.0, 3], ['c', -2.1, 1], ['3c/2', -1.2, 2], ['2c', -0.3, 2]];
const BLOCKSL = ['ℕ: 0, 1, 2, … (an initial part)', 'c, c ± 1, c ± 2, …: a ℤ', 'c even: c < 3c/2 < 2c,', '  each gap past every n', 'below: c/2; above: 2c', 'countable: ℕ, then ℤ-blocks', '  ordered like ℚ', 'ℕ not definable inside'];
const blocks = set('bk', (l) => [
  floor('bk-floor'),
  ...track('bkn', [-4.95, 0], [-3.6, 0]),
  ...BL.flatMap(([, x, s], i) => track(`bkb${i}`, [x - 0.33, 0], [x + 0.33, 0], { from: s })),
  wagon('bkw', [-2.1, GROUND + 0.1, 0], 0, { from: 1 }),
  ...kerb('bkkn', -4.95, -3.6, 0.6, [[-4.3, 'ℕ: 0, 1, 2, …']], { h: 0.13, H: 0.3 }),
  ...BL.flatMap(([w, x, s], i) => kerb(`bkk${i}`, x - 0.38, x + 0.38, 0.6, [[x, w]], { h: 0.14, H: 0.3, ink: 'gold', from: s })),
  ...proof('bk-pf', SLATE, BLOCKSL, { h: 0.15, froms: [0, 1, 2, 2, 3, 4, 4, 4], inks: inksFor(l, T, [0, 1, 2, 2, 3, 4, 4, 5]) }),
], (l) => [
  lab('ends', 'each block: a line with no first or last car', [-2.0, GROUND + 1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ fork ===================================================================
const FORKL = ['PA ⊢ σ  ⇔  σ true in', '  every model of PA', 'G (PA consistent):', '  true in ℕ, false in some other', 'TNT + G: ℕ is a model', 'TNT + ¬G: none standard', 'Tennenbaum: no computable', '  + or · (countable,', '  nonstandard)'];
const forkSet = set('fd', (l) => [
  floor('fd-floor'),
  ...track('fdm', [-4.9, 0.0], [-3.0, 0.0]),
  ...track('fda', [-3.0, 0.0], [-0.6, -0.9]),
  ...track('fdb', [-3.0, 0.0], [-0.6, 0.8]),
  ...plaque('fd-pa', -1.3, ['TNT + G', 'ℕ is a model'], { z: -1.6, h: 0.14, ink: 'gold', from: 2 }),
  ...plaque('fd-pb', -1.3, ['TNT + ¬G', 'nonstandard only'], { z: 1.45, h: 0.14, ink: 'rust', from: 2 }),
  ...plaque('fd-pt', -3.9, ['no program adds', 'in a strange model'], { z: 0.9, h: 0.13, from: 3 }),
  ...proof('fd-pf', SLATE, FORKL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 3, 3, 3], inks: inksFor(l, T, [0, 0, 1, 1, 2, 2, 3, 3, 3]) }),
]);

export const SETS = Object.freeze({ yard, blocks, fork: forkSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('a toy nonstandard model', 'turntable', 'brass', 'yard',
    'each turntable is an extra element, α or β, whose successor is itself; a wagon sent with + from α lands on β', 'two brass turntables in stone pits beside the main line, a wagon hopping between them',
    'gf11d1.yard', 'The toy (α, β) breaks induction; real nonstandard models keep every axiom and look like the far lines.'),
  part('an induction instance', 'rope', 'thread', 'yard',
    'the rope laid round the main line is the set where 0 + a = a holds; it passes every station to the next, yet leaves the turntables out', 'a hemp rope on the floor round the main line, not round the turntables',
    'gf11d1.induction', 'A rope is laid by hand; in the yard the base and the step are both true, and only the missing law shows the rope was short.'),
  part('the standard numbers', 'domino', 'stone', 'yard',
    'each stone at the main line is a numeral; 0 + n = n holds at every one of them', 'stone markers standing behind the main line, numbered on a kerb',
    'gf11d1.numerals', 'Stones are few and drawn; the numerals never end, and no stone marks where the standard part stops.'),
  part('a ℤ-block', 'railway', 'iron', 'blocks',
    'each short line is a block c ± n of nonstandard numbers; the blocks lie in order, and between any two another can be laid', 'short iron tracks on sleepers in a row after the main line',
    'gf11d1.blocks', 'A drawn track stops at both ends; a block has no first or last car, and the blocks are ordered like fractions, not spaced in a row.'),
]);
