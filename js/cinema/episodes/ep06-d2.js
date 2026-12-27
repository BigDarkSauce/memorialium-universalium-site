/**
 * Episode 6, deep dive 2: "Copies that lose nothing" (a sublesson). It branches from the summary of twists and goes one
 * step further than the episode: every twist can be undone, and twists can be combined in any order, so a follower always
 * carries all of its theme (the book calls such information-preserving copies isomorphisms). Built on episode 6's scenes;
 * the undoing and the order are computed by js/core/geb/canon.js and checked in tests/cinema-ep06.test.mjs.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep06-film.js';
import { sceneOf, castOf, phoned } from './ep06-play.js';
import { PROOFS as ALL } from './ep06-rigor.js';

export const PLAY = Object.freeze(phoned({
  id: 'ep06d2',
  title: 'Copies that lose nothing',
  scenes: [
    sceneOf('twist', [
      { at: 0.4, say: 'Every twist on this page can be taken back.' },
      { at: 6.0, say: 'And twists can be stacked, in either order.' },
      { at: 11.4, say: 'So a follower still carries its whole theme.' },
      { at: 16.8, say: 'A copy that keeps everything is an isomorphism.', concept: 'information-preserving copy' },
    ]),
    sceneOf('canon', [
      { at: 0.5, say: 'Undo a delay: start the follower two bars sooner.' },
      { at: 6.5, say: 'Undo the octave: raise every note twelve semitones.' },
      { at: 12.0, say: 'What is left is the leader, note for note.' },
      { at: 17.0, say: 'Nothing was added, and nothing was lost.' },
    ]),
    sceneOf('inversion', [
      { at: 0.4, say: 'Undo an inversion with the same mirror, once more.' },
      { at: 5.6, say: 'Twice upside down is right side up.' },
      { at: 11.0, say: 'Mirror then reverse, or reverse then mirror: the same copy.' },
      { at: 15.8, say: 'The order of these two twists does not matter.' },
    ]),
    sceneOf('augment', [
      { at: 0.4, say: 'Undo augmentation with diminution: halve every length.' },
      { at: 5.4, say: 'The big wheel driving the small one turns twice as fast.' },
      { at: 10.4, say: 'Stretch and turn over, or turn over and stretch: the same.' },
      { at: 15.0, say: 'Bach combined exactly these two in one canon.' },
    ]),
    sceneOf('pane', [
      { at: 0.4, say: 'Undo a retrograde by turning the pane once more.' },
      { at: 5.0, say: 'Half a turn and half a turn: where you began.' },
      { at: 10.8, say: 'Each twist has its undoing; together they never lose a note.' },
      { at: 16.2, say: 'Back to the episode: now to the fugue.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Canon (music), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Canon_(music)',
  note: 'A deep dive of episode 6. Captions are original; every copy, undoing and order of twists is computed from Bach\'s theme (public domain).',
});
export const CAST = Object.freeze(castOf('canon', 'inversion', 'augment', 'pane'));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
