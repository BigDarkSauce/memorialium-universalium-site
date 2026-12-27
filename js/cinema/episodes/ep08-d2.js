/**
 * Episode 8, deep dive 2: "Why the rules have fences" (a sublesson). It branches from the stamps and shows why two of TNT's
 * rules carry restrictions: drop the restriction on generalization, and ten correct-looking lines end in S0=0. A checker
 * with the restrictions (ep08-rigor.js checkTNT2) refuses the bad line; without them it accepts every line, and the end is
 * false (tnt.restrict). The book shows such a derivation; this one is built anew and checked.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep08-film.js';
import { sceneOf, castOf, FRAMES } from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { PROOFS as ALL } from './ep08-rigor.js';

const FRONT = (z = 9.2, y = 1.0, x = 0, look = 0.6) => ({ pos: [x, y, z], look: [0, look, 0] });

// what a phone shows at each caption: the episode's frames for its scenes, and these for the dive's own
const PHONE = Object.freeze({ ...FRAMES, disaster: [[0, [-0.3, 0.6, 0], 6.2]], clash: [[0, [0, 0.3, 0], 5.6]], guard: [[0, [-0.3, 0.6, 0], 6.2]] });
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d2',
  title: 'Why the rules have fences',
  scenes: [
    sceneOf('derive', [
      { at: 0.4, say: 'Specification takes a ∀ off; generalization puts one back on.' },
      { at: 5.4, say: 'Both look harmless. Each carries a restriction.' },
      { at: 10.2, say: 'Watch what happens if one is ignored.' },
      { at: 14.6, say: 'Ten lines, each looking like a proper move.' },
      { at: 19.6, say: 'Suppose a=0, inside a fantasy.' },
      { at: 24.0, say: 'Then put ∀ on that a, though the fantasy fixed it.' },
    ]),
    {
      id: 'disaster', dur: 22, title: 'The disaster',
      beats: [
        { at: 0.4, say: 'From ∀a:a=0, specify Sa=0; step out: <a=0⊃Sa=0>.' },
        { at: 6.0, say: 'Generalize, put 0 for a, and detach with 0=0.' },
        { at: 11.4, say: 'The last line reads S0=0: one equals zero.' },
        { at: 16.6, say: 'A system that proves this proves anything.' },
      ],
      camera: [{ at: 3, ...FRONT(9.2, 1.0, 0, 0.6), span: 8.2 }, { at: 22, ...FRONT(8.8, 1.2, 0.3, 0.6), span: 8.2 }],
      shots: [{ at: 0.4, key: 'stamp', dur: 0 }],
    },
    {
      id: 'clash', dur: 16, title: 'One notch is not none',
      beats: [
        { at: 0.4, say: 'S0 is a stick with one notch; 0, a stick with none.' },
        { at: 5.4, say: 'Axiom 1 says no successor is 0: ~S0=0.' },
        { at: 10.4, say: 'Both S0=0 and its denial: a contradiction.' },
      ],
      camera: [{ at: 3, ...FRONT(8.6, 1.2, 0, 0.4), span: 7 }, { at: 16, ...FRONT(8.2, 1.1, 0.3, 0.4), span: 7 }],
      shots: [{ at: 0.4, key: 'clash', dur: 3.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'guard', dur: 20, title: 'The fence on the rule',
      beats: [
        { at: 0.4, say: 'Now check the same lines with the restriction in force.' },
        { at: 5.6, say: 'Line 3 is refused: no ∀ on a variable a fantasy holds fixed.' },
        { at: 11.0, say: 'A second fence guards specification the same way.' },
        { at: 15.6, say: 'Follow the rules exactly, not what the symbols seem to mean.' },
      ],
      camera: [{ at: 3, ...FRONT(9.2, 1.0, 0, 0.6), span: 8.2 }, { at: 20, ...FRONT(8.8, 1.2, -0.3, 0.6), span: 8.2 }],
      shots: [{ at: 0.4, key: 'stamp', dur: 0 }],
    },
    sceneOf('quantifier', [
      { at: 0.4, say: 'A net may be thrown over every number at once.' },
      { at: 5.6, say: 'But not over a number a supposition is holding still.' },
      { at: 11.2, say: 'That is all the restriction says.' },
      { at: 15.4, say: 'Back to the episode.' },
    ]),
  ],
}, PHONE));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions are original; the bad derivations are checked line by line, with and without the restrictions.',
});
const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...castOf('derive', 'quantifier'),
  C('S0=0 against axiom 1', 'tally stick', 'wood', 'clash', 'S0 names one, 0 names zero; S0=0 contradicts ~S0=0', 'a stick with one notch is not a stick with none', 'tnt.restrict',
    'sticks can be compared by eye; TNT only sees two strings, one of them derived by a bent rule'),
  C('a rule with its restriction', 'rubber stamp', 'brass', 'guard', 'generalization may not be pressed on a variable a fantasy holds fixed', 'a stamp kept from pressing where the paper is held down', 'tnt.restrict',
    'a stamp could still be pressed there by hand; a checked derivation simply refuses the line'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
