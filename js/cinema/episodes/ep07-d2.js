/**
 * Episode 7, deep dive 2: "Derived rules" (a sublesson). It branches from the stepping stones and shows what the chapter
 * calls shortcuts: a derivation done once with x left open is a mould for every string put in for x, and a chain of two
 * if-thens gives a third. Such facts about the system are proved outside it (metatheorems); every instance shown is
 * checked line by line by ep07-rigor.js checkGEB.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep07-film.js';
import { sceneOf, castOf } from './ep07-play.js';
import { phoned } from './ep06-play.js';
import { PROOFS as ALL } from './ep07-rigor.js';

export const PLAY = Object.freeze(phoned({
  id: 'ep07d2',
  title: 'Derived rules',
  scenes: [
    sceneOf('contra', [
      { at: 0.4, say: 'Two dominoes: if the first falls, the second falls.' },
      { at: 5.6, say: 'Every rule so far moves one string to the next.' },
      { at: 10.4, say: 'Some patterns of moves come up again and again.' },
      { at: 15.2, say: 'Proved once, a pattern can be used as a shortcut.' },
    ]),
    {
      id: 'syllogism', dur: 22, title: 'Three dominoes',
      beats: [
        { at: 0.4, say: 'Take <P⊃Q> and <Q⊃R>: three dominoes in a row.' },
        { at: 5.6, say: 'Tip P. Q falls, and Q fells R.' },
        { at: 10.8, say: 'In three fantasies with detachment: <P⊃R> follows from the two.' },
        { at: 16.4, say: 'Any three strings would do: the same moves, every time.', concept: 'derived rule' },
      ],
      camera: [{ at: 3, pos: [4.6, 2.0, 7.0], look: [-0.1, 0.0, 0], span: 7 }, { at: 22, pos: [4.0, 2.4, 7.4], look: [-0.1, 0.0, 0], span: 7 }],
      phone: [[0, [-0.1, 0.4, 0], 6.4]],
      shots: [{ at: 0.4, key: 'contra3', dur: 1.6, stagger: 0.3, lift: 0.5 }],
    },
    sceneOf('fantasy', [
      { at: 0.4, say: 'The proof of such a pattern is not a derivation in the system.' },
      { at: 6.0, say: 'It is reasoning about derivations, from outside.' },
      { at: 12.0, say: 'A theorem about theorems: a metatheorem.' },
      { at: 17.0, say: 'Use it, and you have stepped outside the formal rules.' },
    ]),
    {
      id: 'schema', dur: 20, title: 'A mould for theorems',
      beats: [
        { at: 0.4, say: 'The stepping stones to <P∨~P> never used what P is.' },
        { at: 5.4, say: 'Put Q for P, or <P∧Q>, or ~R: the same stones.' },
        { at: 10.4, say: 'So <x∨~x> is a theorem for every string x.' },
        { at: 15.2, say: 'One derivation, a whole family: a theorem schema.' },
      ],
      camera: [{ at: 3, pos: [0, 1.6, 9.4], look: [0, -1.2, 0], span: 9.2 }, { at: 20, pos: [0.6, 2.0, 9.0], look: [0, -1.2, 0], span: 9.2 }],
      phone: [[0, [0, -1.7, 0], 8.6]],
      shots: [{ at: 0.2, key: 'chain', dur: 3.0, stagger: 0.4, lift: 0.5 }],
    },
    sceneOf('weigh', [
      { at: 0.4, say: 'Why trust a shortcut? Because every rule keeps tautologies.' },
      { at: 5.0, say: 'Weigh what it gives: level, every time.' },
      { at: 9.0, say: 'A shortcut never makes a new theorem, only a quicker one.' },
      { at: 13.6, say: 'Its proof lives one level up, about the system.' },
      { at: 18.8, say: 'And that level, too, could be written down as a system.' },
      { at: 22.6, say: 'Back to the episode.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Propositional calculus, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Propositional_calculus',
  note: 'A deep dive of episode 7. Captions are original; every instance of each derived rule shown is checked rule by rule.',
});
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...castOf('contra', 'fantasy', 'weigh'),
  C('the chain rule, derived', 'domino', 'stone', 'syllogism', 'from <x⊃y> and <y⊃z>, <x⊃z>', 'the first domino fells the second, the second fells the third, so the first fells the third', 'propcalc.syllogism',
    'dominoes take time to fall in turn; the derived rule holds at once and for any strings'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
