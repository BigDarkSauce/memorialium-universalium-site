/**
 * Episode 8, deep dive 1: "Addition commutes" (a sublesson). It branches from the induction scene and follows the chapter
 * into a longer piece of work: to prove ∀c:∀d:(c+d)=(d+c) in TNT takes a lemma first (S slips across a sum), each by
 * induction, and like a piece of music the work has a halfway resolution before its end. The base and step of each
 * induction are computed over stated ranges (ep08-rigor.js tnt.lemma, tnt.comm); the dominoes fall by the same law.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep08-film.js';
import { sceneOf, castOf, FRAMES } from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { PROOFS as ALL } from './ep08-rigor.js';

const cam = (x = 0) => [{ at: 3, pos: [-7.0 + x, 2.0, 9.2], look: [0.8, -0.6, 0], span: 10 }, { at: 22, pos: [-6.2 + x, 2.4, 9.6], look: [1.0, -0.6, 0], span: 10 }];

// what a phone shows at each caption: the episode's frames for its scenes, and these for the dive's own
const PHONE = Object.freeze({ ...FRAMES, lemma: [[0, [-0.4, -0.3, 0], 10.5]], comm: [[0, [-0.4, -0.3, 0], 10.5]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d1',
  title: 'Addition commutes',
  scenes: [
    sceneOf('successor', [
      { at: 0.4, say: 'Every proof here rests on one move: S, the next number.' },
      { at: 5.0, say: 'Induction climbs it: 0, then each number to the next.' },
      { at: 10.0, say: 'Here is how far that one move can carry a proof.' },
    ]),
    sceneOf('induction', [
      { at: 0.4, say: 'Induction proved ∀a:(0+a)=a, one domino row.' },
      { at: 5.4, say: 'Harder: c plus d is d plus c, for all c and d.' },
      { at: 10.8, say: 'No single row reaches it. First, a stepping claim.' },
      { at: 16.6, say: 'Mathematicians call such a halfway claim a lemma.' },
    ]),
    {
      id: 'lemma', dur: 22, title: 'The lemma',
      beats: [
        { at: 0.4, say: 'Lemma: an S can slip across a sum, (d+Sc)=(Sd+c).' },
        { at: 5.6, say: 'True when c is 0; and true for Sc whenever true for c.' },
        { at: 11.0, say: 'The row falls: the lemma holds for every c.', concept: 'lemma' },
        { at: 16.4, say: 'Like a cadence halfway through a piece: a first resolution.' },
      ],
      camera: cam(0),
      shots: [{ at: 0.4, key: 'dominoes', dur: 3.0, stagger: 0.5, lift: 0.7 }],
    },
    {
      id: 'comm', dur: 22, title: 'The theorem',
      beats: [
        { at: 0.4, say: 'Now the claim itself: (c+d)=(d+c).' },
        { at: 5.6, say: 'Base, d = 0; the step from d to Sd leans on the lemma.' },
        { at: 11.0, say: 'The second row falls: addition commutes, for all numbers.' },
        { at: 16.4, say: 'Tension built line by line, resolved at the last.' },
      ],
      camera: cam(0.4),
      shots: [{ at: 0.4, key: 'dominoes', dur: 0 }],
    },
    sceneOf('quantifier', [
      { at: 0.4, say: 'Two quantifiers now: ∀c:∀d:, a net over every pair.' },
      { at: 5.6, say: 'Every pair of numbers lies under it, and none is left out.' },
      { at: 11.2, say: 'TNT can prove what number theory books prove, in principle.' },
      { at: 15.4, say: 'Back to the episode.' },
    ]),
  ],
}, PHONE));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Peano axioms, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Peano_axioms',
  note: 'A deep dive of episode 8. Captions are original; each base and step is computed over a stated range of numbers, not derived in TNT on screen.',
});
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...castOf('successor', 'induction', 'quantifier'),
  C('the lemma, by induction', 'domino', 'stone', 'lemma', '(d+Sc)=(Sd+c) for c = 0, and from c to Sc', 'the first domino knocked, and each knocking the next', 'tnt.lemma',
    'the row is twelve dominoes; the lemma reaches every number, and here it is checked over a range'),
  C('commutativity, by induction on the lemma', 'domino', 'stone', 'comm', '(c+d)=(d+c) for d = 0, and from d to Sd', 'a second row set up so the first row\'s fall makes it fall', 'tnt.comm',
    'real rows could be knocked out of line; the step holds for every number without exception'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
