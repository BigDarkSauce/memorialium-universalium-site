/**
 * Episode 11, deep dive 1: "Tests, bounded and free" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the ratchet scene: a BlooP test answers yes or no after a count fixed in advance, and nests other tests
 * inside it (PRIME? inside GOLDBACH?); run on every even number up to 40 it always answers. Asking it of every even
 * number at once turns it into a free loop hunting a counterexample, like the wondrous numbers: no bound is known.
 * Built on episode 11's own sets (scene.as borrows a scene's forms, labels and bodies); every value is computed.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep11-film.js';
import { RAW as EPISODE, FRAMES, CAST as ALL } from './ep11-play.js';
import { PROOFS as RIGOR } from './ep11-rigor.js';
import { phonedPlay } from './ep11-stand.js';

/** A scene of the episode, borrowed with its set, timing and camera, told with new words (its phone frames: ep11-play.js FRAMES). */
export const borrow = (id, beats, extra = {}) => {
  const s = EPISODE.scenes.find((x) => x.id === id);
  return Object.freeze({ ...s, beats, hold: undefined, ...extra });
};

// phone frames: [arrives at, look, span]; borrowed scenes take the episode's, on this film's own camera path
const PHONE = Object.freeze({ ...FRAMES, evens: [[0, [0.02, 2.02, -0.01], 10.5], [6.8, [0, 0.65, 0.02], 10.5]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d1',
  title: 'Tests, bounded and free',
  scenes: [
    borrow('door', [
      { at: 0.4, say: 'A BlooP test is a procedure whose output is YES or NO.' },
      { at: 5.4, say: 'Its loops are bounded, so the answer always comes.', concept: 'bounded test' },
      { at: 10.4, say: 'Tests nest: a test may call any test defined before it.' },
    ]),
    borrow('tests', [
      { at: 0.4, say: 'GOLDBACH?[28] tries p = 1 to 14, at most.' },
      { at: 5.8, say: 'Inside each try, PRIME?[p] runs its own bounded loop over divisors.' },
      { at: 11.4, say: 'At p = 5 both PRIME? tests say yes. QUIT, with YES.' },
      { at: 16.6, say: 'The bound n / 2 was known before the first turn.' },
    ]),
    { id: 'evens', dur: 18, title: 'Every even number, one by one',
      beats: [
        { at: 0.4, say: 'Run the same test on 4, 6, 8, and on up to 40.' },
        { at: 6.0, say: 'Each time it halts with YES and a pair of primes.' },
        { at: 12.0, say: 'Each answer is certain. Each concerns one number only.' },
      ],
      camera: [{ at: 3, pos: [0, 0.8, 10.6], look: [0, 0.6, 0], span: 10.5 }, { at: 18, pos: [0.4, 0.9, 10.4], look: [0, 0.6, 0], span: 10.5 }],
      shots: [{ at: 0.4, key: 'evens', dur: 3.2, stagger: 0.5, lift: 0.6 }] },
    borrow('free', [
      { at: 0.4, say: 'Now ask: is there an even number that is no such sum?' },
      { at: 5.6, say: 'Hunting one means trying 4, 6, 8… with no end fixed.' },
      { at: 12.0, say: 'If none exists, this free loop turns for ever.' },
    ], { variant: 'goldbach' }),
    borrow('wondrous', [
      { at: 0.4, say: 'The wondrous numbers raise the same kind of question.' },
      { at: 5.6, say: 'For 27 it ends after 111 steps: no bound said so first.' },
      { at: 11.0, say: 'Every number up to 10,000 reaches 1 here; that proves nothing beyond.' },
      { at: 16.4, say: 'A question whose test has no known bound needs FlooP, not BlooP.' },
    ]),
  ],
}, PHONE));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'BlooP and FlooP, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=BlooP_and_FlooP&oldid=1381736146',
  note: 'A deep dive of episode 11. Captions are original; every test, pair and step is computed (js/core/geb/bloop-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
/** The episode's parts shown here, with the hourglass told as the bound of a test. */
export const CAST = Object.freeze(ALL.filter((c) => SCENES.has(c.scene) || c.scene === 'mul').map((c) => (c.scene === 'mul' ? Object.freeze({ ...c, scene: 'door' }) : c)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ n } = {}) => filmOver({ n, play: PLAY, index: INDEX, credit: CREDIT });
