/**
 * Deep dive gf21d2 of the GEB foundations (book gebf), "Hilbert's programme, Gentzen, and what remains" (plan section 4, gf21
 * dive 2; coverage/s5.json scenes `tower` and `rigor`): Hilbert's aim and why the second theorem blocks it; relative
 * consistency and reverse mathematics; Gentzen 1936 in three steps; ε0 as PA's proof-theoretic ordinal; Goodstein's
 * sequences (seeds 1, 2, 3 and 4), their falling ordinals, Kirby and Paris 1982; Paris and Harrington 1977; what is open.
 * Every value is computed by js/core/gebf/peano.js and gf21-cinema.js (./gf21-values.js). The tower stands on a deck carried
 * by iron piles down to a deeper foundation: underpinning, the load taken down to a firmer stratum.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { postedPlaque, set, lab, win, floor, GROUND, plaque, kerb, lamps, clamp01, tower, TOW, descent, descX, descTop, DESC, GOLD_LAMP, range } from './gf21-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { shotAt } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf21-values.js';
import { showHereditary, bump } from '../../../../core/gebf/peano.js';
import { PROOFS as ALL } from './gf21-rigor.js';

const T4 = T6.slice(0, 4);
export const PAT = Object.freeze({ tower: 'oooooo', gentzen: 'oooooo', goodstein: 'oooooo', open: 'oooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ tower: 'tttttt', gentzen: 'tttttt', goodstein: 'tttttt', open: 'tttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const TOWP = fr([-3.4, -0.2, 0], 4.2); const STP = fr([-3.25, -0.2, 0], 4.6); const PLP = fr([0.0, -0.2, 0], 2.9);
const G4 = V.G4;
/** The phone's frame for Goodstein: the steps and the plaque beside them, together (step numbers and plaque letters both 0.17 high). */
const GSP = fr([-1.95, -0.2, 0], 6.9);
/** Gentzen's opening captions: the marble on its stairs and the plaque the caption quotes, together (as GSP). */
const GZP = fr([-2.05, -0.2, 0], 6.3);
export const PLAY = Object.freeze(keyed({
  id: 'gf21d2',
  title: 'Hilbert\'s programme, Gentzen, and what remains',
  scenes: [
    stage({
      id: 'tower', dur: 24, title: 'A tower that cannot prop itself',
      beats: B(T6, [
        { say: 'Hilbert\'s aim: formalise mathematics, then prove it consistent by finitary means.', concept: 'Hilbert\'s programme' },
        'Usually held: PA covers finitary reasoning. If consistent, PA cannot prove Con(PA).',
        'Then no finitary proof shows PA consistent, nor any stronger theory.',
        'What survives: relative proofs, like Con(ZF) → Con(ZFC) by Gödel\'s constructible sets.',
        'Reverse mathematics: which axioms each theorem needs; much needs only weak systems.',
        'Trust is transferred, not created: the deeper foundation needs one too.',
      ]),
    }, PAT.tower, [[-2.2, -0.25, 0], 6.8, [PLP, PLP, PLP, PLP, PLP, TOWP]]),
    stage({
      id: 'gentzen', dur: 24, title: 'A staircase that must end',
      beats: B(T6, [
        { say: 'Gentzen 1936: PA is consistent, assuming induction up to the ordinal ε0.', concept: 'Gentzen and ε0' },
        'Step 1: give each PA proof an ordinal below ε0.',
        'Step 2: a proof of 0=1 reduces to one with a smaller ordinal.',
        'Step 3: then the ordinals descend forever, impossible below ε0. ∎',
        'No clash with Gödel: PA does not prove that induction up to ε0.',
        'ε0 is the limit of ω, ω^ω, ω^ω^ω, …: PA\'s proof-theoretic ordinal.',
      ]),
    }, PAT.gentzen, [[-2.4, -0.25, 0], 6.8, [GZP, GZP, STP, STP, PLP, PLP]]),
    stage({
      id: 'goodstein', dur: 24, title: 'Numbers that climb, ordinals that fall',
      beats: B(T6, [
        'Goodstein: write n in hereditary base 2, change each 2 to 3, subtract 1.',
        `Then base 3 to 4, and so on. From 3: ${V.SEEDS[2].join(',')}.`,
        `From 1: ${V.SEEDS[0].join(',')}; from 2: ${V.SEEDS[1].join(',')}. Steps to 0: ${V.STEPS.join(', ')}.`,
        `From 4: ${G4.slice(0, 4).map((r) => r.value).join(', ')}, …; it ends at base ${V.G4_END_TEXT}.`,
        `The numbers climb, but each ordinal falls: ${G4[0].ordinal}, then ${G4[1].ordinal}.`,
        'Kirby and Paris 1982: true, yet unprovable in PA.',
      ]),
    }, PAT.goodstein, [[-2.05, -0.25, 0], 7.4, GSP]),
    stage({
      id: 'open', dur: 16, title: 'What remains open',
      beats: B(T4, [
        'Paris and Harrington 1977: a finite Ramsey statement, true, unprovable in PA.',
        'Kirby and Paris proved Goodstein unprovable in PA, using countable nonstandard models.',
        'Open: is some everyday problem of number theory independent of PA?',
        'No such independence is known for, say, Goldbach\'s conjecture.',
      ]),
    }, PAT.open, [[-2.2, -0.25, 0], 6.8, PLP]),
    stage({
      id: 'rigor', dur: 12, title: 'Twenty falls, counted',
      beats: B([0.4, 5.6], [
        `From 4, each of the first ${V.G4_FALLS} steps lowers the ordinal: each checked.`,
        `Seeds 1, 2, 3: ${V.STEPS.join(', ')} steps. These runs test, not prove.`,
      ]),
    }, PAT.rigor, [[-2.9, -0.3, 0], 6.4, fr([-2.9, -0.2, 0], 5.4)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Stanford Encyclopedia of Philosophy, "Hilbert\'s Program" by Richard Zach (Hilbert\'s aim of finitary consistency proofs; the second theorem as the obstacle; Gentzen 1936 by transfinite induction up to ε0; the relativized programme and reverse mathematics); Wikipedia, "Gentzen\'s consistency proof" (an ordinal below ε0 for each proof, a reduction to a proof with a smaller ordinal, so a proof of a contradiction would give an infinite descent; ε0 is PA\'s proof-theoretic ordinal) and "Goodstein\'s theorem" (the hereditary base step; Kirby and Paris 1982 proved it unprovable in PA using countable nonstandard models of PA; G(3) = 3, 3, 3, 2, 1, 0; G(4) starts 4, 26, 41, 60, 83, 109 and reaches 0 at base 3·2^402653211 − 1; the falling ordinals); on how the thing shown is built: Wikipedia, "Underpinning" (a foundation extended in depth, by mass concrete or piles, so the load rests on a firmer stratum)',
  href: 'https://plato.stanford.edu/entries/hilbert-program/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The Goodstein values, steps, end base and ordinals are our own computation, checked again independently; Goodstein\'s theorem, Gentzen\'s proof and the independence results are stated, not proved here, and our runs test only the steps shown.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): a thing of a staircase. */
export const ANCHORS = Group('Staircase', Anchor('marble', 'rolls down one step at a time and must come to rest'));
export const CAST = Object.freeze([
  part('Hilbert and Gentzen', 'tower', 'iron', 'tower',
    'the tower is a theory; it cannot be propped from inside; the iron piles carry it down to a deeper foundation, a stronger theory', 'a stone tower on a stone deck, iron piles under the deck down to a dark foundation slab',
    'gf21d2.tower', 'Trust is transferred, not created: the deeper foundation is itself unproved, and a real pile can be tested by loading it.'),
  part('relative consistency', 'foundation', 'stone', 'tower',
    'the dark slab under the piles is the stronger theory a consistency proof rests on, as ZF under PA', 'a dark stone foundation slab on the floor, the iron piles standing on it',
    'gf21d2.tower', 'A slab can be inspected from outside; a stronger theory\'s consistency is itself only assumed, never shown from below.'),
  part('Gentzen\'s descent and Goodstein', 'staircase', 'stone', 'goodstein',
    'each step down is a smaller ordinal; the values on the steps climb while the ball goes down, and the descent must reach the floor', 'a flight of stone steps descending to the floor, a gold ball going down, the sequence from 4 carved on the steps',
    'gf21d2.descent', 'A staircase has a few steps; the descents below ε0 are unbounded in length, though each one is finite.'),
  part('Gentzen\'s reductions', 'marble', 'gold', 'gentzen',
    'the gold marble steps down once for each reduction of a proof of 0=1; it must come to rest', 'a gold marble going down the stone steps one at a time',
    'gf21d2.descent', 'A marble stops because the stairs are few; the reductions stop because ε0 is well-ordered, however long the descent.'),
]);
export const PROOFS = Object.freeze({ 'gf21d2.tower': ALL['gf21d2.tower'], 'gf21d2.descent': ALL['gf21d2.descent'] });

// ================================================ sets ===================================================================
const PLAQ = (id, k, words) => postedPlaque(`${id}${k}`, -0.25, words, { z: -0.2, y: GROUND + 1.5, h: 0.15, inks: ['gold', 'chalk', 'chalk'] });
const TOWER_WORDS = [['Hilbert: formalise,', 'prove consistent', 'by finitary means'], ['usually held: PA', 'covers finitary', 'reasoning'], ['then no finitary', 'proof of Con(PA)'], ['Con(ZF) → Con(ZFC)', 'Gödel, 1938'], ['reverse mathematics:', 'the axioms each', 'theorem needs'], ['trust moves down', 'to the foundation']];
const towerSet = set('tw', (l) => { const k = shotAt(l); return [
  floor('tw-floor'), ...tower('twt', 1, 0), ...(k === 5 ? [] : PLAQ('twp', k, TOWER_WORDS[k])),
]; }, (l) => [
  lab('piles', 'iron piles, deeper foundation', [TOW.x - 0.9, TOW.deck - 0.05, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 12.9, 13.5) }),
  lab('brk', 'trust is transferred, not created', [TOW.x, TOW.deck + 2.75, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

const N = 8;
const ball = (id, k) => ({ id: `${id}-ball`, kind: 'spheres', material: 'gold', channel: 2, tint: GOLD_LAMP, points: [[descX(k), descTop(k) + 0.14, DESC.z]], radius: 0.13, g: 60 });
/** Where the ball stands at local time l: one step down a second from `from`, never past the last step. */
const stepAt = (l, from) => Math.max(0, Math.min(N - 1, Math.floor(l - from)));
const GENTZEN_WORDS = [['induction up to ε0', '(not provable in PA)'], ['each proof:', 'an ordinal below ε0'], ['a proof of 0=1', 'reduces to a lower one'], ['no endless descent', 'below ε0'], ['PA ⊬ induction', 'up to ε0'], ['ε0 = limit of omega,', 'omega^omega, ...']];
const gentzen = set('gz', (l) => { const k = shotAt(l); return [
  floor('gz-floor'), ...descent('gzs', N), ball('gzb', k >= 2 ? stepAt(l, 8.9) : 0), ...(k === 2 || k === 3 ? [] : PLAQ('gzp', k, GENTZEN_WORDS[k])),
]; }, (l) => [
  lab('brk', 'each descent is finite, but no bound fits them all', [descX(3), DESC.top + 0.9, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 12.9, 13.5, 16.0, 16.4) }),
]);

const GS_WORDS = [
  [`4 = ${showHereditary(4, 2)} in base 2`, `bump: ${bump(4, 2)}, minus 1: ${bump(4, 2) - 1n}`],
  ['from 3:', V.SEEDS[2].join(' ')],
  [`from 1: ${V.SEEDS[0].join(' ')}`, `from 2: ${V.SEEDS[1].join(' ')}`],
  ['from 4: ends at base', V.G4_END_TEXT],
  ['value up, ordinal down:', V.spelled(G4[1].ordinal)],
  ['Kirby, Paris 1982:', 'PA ⊬ Goodstein'],
];
const goodstein = set('gs', (l) => { const k = shotAt(l); return [
  floor('gs-floor'), ...descent('gss', N, { marks: range(N).map((i) => String(G4[i].value)) }), ball('gsb', k >= 3 ? stepAt(l, 12.9) : 0),
  ...(k === 1 ? [] : postedPlaque(`gsp${k}`, 0.02, GS_WORDS[k], { z: -0.2, y: GROUND + 1.5, h: 0.17, inks: ['gold', 'chalk', 'chalk'] })),
]; }, (l) => [
  lab('brk', 'a step: the ordinal\'s order, not its size', [descX(3), DESC.top + 0.6, 0.3], { tone: 'ember', size: 'xs', phone: false, alpha: win(l, 0.8, 1.4) }),
  lab('ords', `ordinals: ${V.spelled(G4[0].ordinal)}, then ${V.spelled(G4[1].ordinal)}, …`, [descX(3), DESC.top + 0.95, 0.3], { tone: 'gold', size: 'xs', phone: false, alpha: win(l, 0.8, 1.4) }),
  lab('vals', 'the sequence from 4, base 2, 3, 4, …', [descX(5), DESC.top + 0.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 12.9, 13.5) }),
]);

const OPEN_WORDS = [['Paris, Harrington 1977:', 'true, PA ⊬ it'], ['Kirby, Paris 1982:', 'nonstandard models'], ['open: a natural', 'independent problem?'], ['Goldbach:', 'independence unknown']];
const open = set('op', (l) => { const k = shotAt(l, T4); return [floor('op-floor'), ...tower('opt', 1, 0), ...PLAQ('opp', k, OPEN_WORDS[k])]; });

const rigorSet = set('rq', () => [
  floor('rq-floor'),
  ...lamps('rq', -4.9, 0.2, GROUND + 1.5, -0.1, V.G4_FALLS, (i) => G4[i + 1].falls),
  ...postedPlaque('rqp', -3.0, [`${V.G4_FALLS} of ${V.G4_FALLS} steps:`, 'the ordinal falls'], { z: 0.3, y: GROUND + 0.75, h: 0.16, inks: ['gold', 'chalk'] }),
], () => [lab('rows', 'one lamp per step from 4', [-3.0, GROUND + 2.0, -0.1], { tone: 'light', size: 'xs' })]);

export const SETS = turnSets(PLAY, { tower: towerSet, gentzen, goodstein, open, rigor: rigorSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
