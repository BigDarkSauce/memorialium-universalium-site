/**
 * Episode 6, deep dive 1: "The crab canon in full" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the crab scene and follows Bach's two violins all the way: a delay becomes a reversal, the line meets
 * itself in the middle, every chord it makes there has a twin, and the whole canon folds onto itself at beat 36. Built on
 * episode 6's own scenes (same ids, bodies and labels); the fold is new and proved by canons.fold.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep06-film.js';
import { sceneOf, castOf, phoned } from './ep06-play.js';
import { PROOFS as ALL } from './ep06-rigor.js';

export const PLAY = Object.freeze(phoned({
  id: 'ep06d1',
  title: 'The crab canon in full',
  scenes: [
    sceneOf('canon', [
      { at: 0.5, say: 'A plain canon plays the line again, later.' },
      { at: 6.5, say: 'Same notes, same order, shifted in time.' },
      { at: 12.0, say: 'A crab canon keeps the notes but turns the order round.' },
      { at: 17.0, say: 'Bach wrote one for two violins, on a single page.' },
    ]),
    sceneOf('crab', [
      { at: 0.4, say: 'Seventy-two beats of one line, read from both ends at once.' },
      { at: 5.6, say: 'Violin 1 starts at the first note; violin 2 at the last.' },
      { at: 11.0, say: 'At beat 36 each is exactly where the other will be.' },
      { at: 16.4, say: 'Then each plays the part the other just played.', concept: 'crab canon' },
    ]),
    sceneOf('harmony', [
      { at: 0.4, say: 'Where they meet, each note is also a chord.' },
      { at: 5.4, say: 'The line had to be written to sound against its own reverse.' },
      { at: 10.4, say: '88 of 132 meetings are consonant, in brass.' },
      { at: 15.2, say: 'Count from the other violin: the same 88.' },
    ]),
    {
      id: 'fold', dur: 20, title: 'The fold',
      beats: [
        { at: 0.4, say: 'Stand a mirror upright at the middle, beat 36.' },
        { at: 5.6, say: 'The chord at beat 12 faces its twin at beat 60.' },
        { at: 11.0, say: 'At every moment t, the chord at 72 minus t is the same.' },
        { at: 15.6, say: 'Notes, chords, the whole piece: a palindrome.' },
      ],
      camera: [{ at: 3, pos: [0, 1.3, 10.4], look: [0, 0.8, 0], span: 9.6 }, { at: 20, pos: [1.6, 2.2, 9.6], look: [0, 0.8, 0], span: 9.6 }],
      phone: [[0, [0, 0.8, 0], 9.4]],
      shots: [{ at: 0.2, key: 'harmony', dur: 0 }],
    },
    sceneOf('pane', [
      { at: 0.4, say: 'All of it from one trick: a line, and the same line turned round.' },
      { at: 5.0, say: 'Turn the pane, and the tune runs back.' },
      { at: 10.8, say: 'Play both sides together and the music closes on itself.' },
      { at: 16.2, say: 'Back to the episode: more twists than this one.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Crab canon, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Crab_canon',
  note: 'A deep dive of episode 6. Captions are original; the music is Bach\'s (public domain); every chord and fold is computed.',
});
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...castOf('canon', 'pane'),
  C('the chords the line makes with itself', 'tuning fork', 'brass', 'harmony', 'a meeting of the two violins at a consonant interval', 'two forks that make each other ring', 'canons.consonance',
    'forks ring only at their own pitch; the violins meet at many intervals, some of them harsh'),
  C('the canon folded at its middle', 'mirror', 'glass', 'fold', 'the chord at beat t equals the chord at 72 - t', 'a mirror upright at the middle shows each rod opposite its twin', 'canons.fold',
    'a mirror reverses each rod\'s place, not its sound; the fold is about chords in time'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
