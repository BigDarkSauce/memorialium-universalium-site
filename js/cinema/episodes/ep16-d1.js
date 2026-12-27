/**
 * Episode 16, deep dive 1: "Choosing at a fork" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the flame scene and asks what choosing would be for a machine. A marble runs down a tree of vines,
 * turning by the digits of root two: fixed, repeatable, no choice. Given symbols for itself, it predicts its own next
 * turn and acts against the prediction: every self-prediction fails (js/core/geb/strange-cinema.js contrarian, over all
 * predictors). A suggestion drawn into such a self-model comes out as a turn whose source it cannot trace; in the
 * book's view, that balance of self-knowledge and self-ignorance is where the feeling of will comes from.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep16-film.js';
import { RAW as EP } from './ep16-play.js';
import { phonedPlay } from './ep16-stand.js';
import { PROOFS as ALL } from './ep16-rigor.js';

const scene = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const TREE = (z = 11.4, y = 0.8, x = 0) => ({ pos: [x, y, z], look: [0, 0.6, 0], span: 9.6 });

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const FRAMES = Object.freeze({
  fork: [[0,[0.03,1.88,-0.05],9.6], [6.4,[0.06,0.37,-0.02],9.6]],
  mind: [[0,[-0.04,1.81,-0.02],9.6], [6.4,[-0.01,0.38,0.06],9.6]],
  vortex: [[0,[-0.01,-0.12,-1.28],8.5], [6.4,[-0.07,-1.29,-0.7],8.5]],
  self: [[0,[0.05,0.26,-0.2],6.31], [5.8,[0.05,-1.15,0.09],6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep16d1',
  title: 'Choosing at a fork',
  scenes: [
    {
      id: 'fork', dur: 22, title: 'Turning by digits',
      beats: [
        { at: 0.4, say: 'A marble rolls down through forks, turning by the digits of root two.' },
        { at: 5.6, say: 'Even digit, left; odd digit, right. Run it again: the same path.' },
        { at: 11.0, say: 'Does the marble choose? No: nothing in it models the choice.', concept: 'free will' },
        { at: 16.4, say: 'A chess program looks ahead, yet replays a game move for move.' },
      ],
      camera: [{ at: 3, ...TREE() }, { at: 22, ...TREE(11.0, 1.0, 0.6) }],
      shots: [{ at: 0.4, key: 'fork', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'mind', dur: 22, title: 'A marble with a self',
      beats: [
        { at: 0.4, say: 'Now give the marble symbols for itself: it predicts its own next turn.' },
        { at: 5.6, say: 'And it acts on the prediction: it turns the other way.' },
        { at: 11.0, say: 'Every predictor of its last two turns, all sixteen, is wrong every time.' },
        { at: 16.4, say: 'Knowing itself, yet unable to foresee itself: a taste of choosing.' },
      ],
      camera: [{ at: 3, ...TREE(11.0, 1.0, 0.6) }, { at: 22, ...TREE(11.4, 0.8, -0.4) }],
      shots: [{ at: 0.4, key: 'fork', dur: 0.1 }],
    },
    {
      id: 'vortex', dur: 20, title: 'The vortex',
      beats: [
        { at: 0.4, say: 'Suggest left to such a system. The suggestion is drawn in.' },
        { at: 5.6, say: 'It circles among symbols on many levels before a turn comes out.' },
        { at: 11.0, say: 'From inside, the system cannot trace where its choice came from.' },
        { at: 15.6, say: 'In this book, that balance of self-knowledge and blindness feels like will.' },
      ],
      camera: [{ at: 3, pos: [0, 4.8, 7.6], look: [0, -1.0, -0.6], span: 8.5 }, { at: 20, pos: [0.8, 4.2, 7.4], look: [0, -1.0, -0.6], span: 8.5 }],
      shots: [{ at: 0.4, key: 'vortex', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    scene('self', [
      { at: 0.4, say: 'The flame again: a pattern that lasts while its stuff is replaced.' },
      { at: 5.0, say: 'A self-symbol is such a pattern, in a brain or perhaps a machine.' },
      { at: 10.0, say: 'Will, here, is no magic: it is a loop that models itself.' },
      { at: 15.0, say: 'Fixed underneath, yet choosing on the level where we live.' },
      { at: 20.0, say: 'What stays is the loop, not the stuff.' },
    ]),
  ],
}, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Free will; Square root of 2, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Square_root_of_2',
  note: 'A deep dive of episode 16. Captions are original; every digit, turn and guess is computed.',
});

const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a path fixed in advance', 'vine', 'root', 'fork', 'each turn is decided by a digit, the same every run', 'a vine forks and forks, and its growth follows its own rule', 'loops.sqrt2',
    'a vine grows from the bottom up; the marble runs down, and nothing in it grows'),
  C('a self-model that cannot foresee itself', 'mirror tunnel', 'glass', 'mind', 'the system predicts its own next turn and acts against the prediction', 'a camera filming its own screen, always one frame behind itself', 'loops.mirror',
    'a mirror tunnel only repeats; this marble acts on what it sees of itself'),
  C('a suggestion drawn into the self', 'whirlpool', 'water', 'vortex', 'a suggestion enters the self-model and comes out as a turn it did not foresee', 'a boat drawn into a whirlpool comes out where no one can trace', 'loops.vortex',
    'a whirlpool only spins; the self-symbol models the very system it turns in'),
  C('the self', 'flame', 'fire', 'self', 'a pattern that persists while everything it is made of is replaced', 'a flame keeps its shape while every spark in it is new', 'loops.flame',
    'a flame models nothing; the self in the book is a symbol that models its own system'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
