/**
 * Episode 7, deep dive 1: "The Tortoise's regress" (a sublesson). It branches from the detachment scene and works through
 * the puzzle of Lewis Carroll's dialogue (as retold, originally, between Figure and Ground): a rule of inference written
 * down as one more string only asks for one more rule. The strings are computed (ep07-rigor.js regress): each is a
 * tautology, each longer, and separation alone never reaches R; only the move of detachment does.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep07-film.js';
import { sceneOf, castOf } from './ep07-play.js';
import { phoned } from './ep06-play.js';
import { PROOFS as ALL } from './ep07-rigor.js';

const FRONT = (z = 9.6, y = 1.6, x = 0, look = 0.4) => ({ pos: [x, y, z], look: [0, look, 0] });

export const PLAY = Object.freeze(phoned({
  id: 'ep07d1',
  title: 'The Tortoise\'s regress',
  scenes: [
    sceneOf('detach', [
      { at: 0.4, say: 'We have <P∧Q>, and we have <<P∧Q>⊃R>.' },
      { at: 5.0, say: 'Detachment moves the water down: write R.' },
      { at: 9.8, say: 'But Ground refuses to move without a written reason.' },
      { at: 13.8, say: '"Write the rule down too," says Ground, "then I will."' },
    ]),
    {
      id: 'regress', dur: 26, title: 'One more tablet',
      beats: [
        { at: 0.4, say: 'Figure carves the rule itself into stone, as a string.' },
        { at: 5.6, say: 'Now Ground needs a rule to use that string, and the one before.' },
        { at: 11.4, say: 'Carve that too: a longer tablet. And again.' },
        { at: 17.0, say: '9, 21, 45, 93, 189 symbols: the tablets never end.' },
        { at: 21.6, say: 'No pile of tablets ever gives R by itself.', concept: 'regress of rules' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 1.6, 0, 0.0), span: 9.6 }, { at: 26, ...FRONT(10.0, 2.0, 0.6, 0.0), span: 9.6 }],
      phone: [[0, [0, -0.2, 0], 8.8]],
      shots: [{ at: 0.4, key: 'regress', dur: 4.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'weighreg', dur: 18, title: 'True, and idle',
      beats: [
        { at: 0.4, say: 'Weigh a tablet: true in all eight rows of P, Q and R.' },
        { at: 5.6, say: 'Truth on a tablet is still not a move.' },
        { at: 11.0, say: 'Rules of inference are not strings: they are what we do to strings.' },
      ],
      camera: [{ at: 3, pos: [0, 1.4, 10.0], look: [0, 0.2, 0], span: 8 }, { at: 18, pos: [-0.8, 1.6, 9.6], look: [0, 0.2, 0], span: 8 }],
      phone: [[0, [0, 0.6, 0], 7.0]],
      shots: [{ at: 0.4, key: 'weigh:J', dur: 4.0, stagger: 0.5, lift: 0.7 }],
    },
    sceneOf('fantasy', [
      { at: 0.4, say: 'The fantasy rule does turn a step into a string: <x⊃y>.' },
      { at: 6.0, say: 'But to go from x to y again, we still must detach.' },
      { at: 12.0, say: 'Somewhere, every system has to act, not only say.' },
      { at: 17.0, say: 'Back to the episode: the contrapositive.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'What the Tortoise Said to Achilles, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/What_the_Tortoise_Said_to_Achilles',
  note: 'A deep dive of episode 7. Captions are original (the dialogue is Carroll\'s idea, retold); every tablet is computed and checked.',
});
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...castOf('detach', 'fantasy'),
  C('a rule written down as a string', 'domino', 'stone', 'regress', 'a string that says "from these, R" yields nothing until a rule is used on it', 'a row of dominoes stands forever until something outside knocks the first', 'propcalc.regress',
    'dominoes fall once knocked; written rules never act, however many are added'),
  C('a regress string weighs true', 'balance', 'brass', 'weighreg', 'each added string is true in every row of its atoms', 'the true pan weighs as much as the pan of all cases', 'propcalc.balance',
    'a level beam shows the string is true; it does not show the string can be used'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
