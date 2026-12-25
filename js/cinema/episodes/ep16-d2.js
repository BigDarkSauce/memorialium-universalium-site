/**
 * Episode 16, deep dive 2: "Strange loop or plain feedback?" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep
 * dives"). It branches from the plait and draws the line the book draws: two vines holding each other up on one level
 * are feedback, a loop with no surprise; a loop is strange when it violates the levels it seems to climb. Computed:
 * a cycle of links can be given levels exactly when its ups and downs cancel (js/core/geb/strange-cinema.js levelable).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep16-film.js';
import { PLAY as EP } from './ep16-play.js';
import { PROOFS as ALL } from './ep16-rigor.js';

const scene = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });

export const PLAY = Object.freeze({
  id: 'ep16d2',
  title: 'Strange loop or plain feedback?',
  scenes: [
    {
      id: 'twine', dur: 22, title: 'Two vines',
      beats: [
        { at: 0.4, say: 'Two vines twine, each holding the other up. A loop, but is it strange?' },
        { at: 5.6, say: 'No: both stand on one level. Nothing above reaches down.' },
        { at: 11.0, say: 'That is feedback: give each a height, and every link fits.', concept: 'feedback' },
        { at: 16.4, say: 'Two hands washing each other: a loop with no surprise in it.' },
      ],
      camera: [{ at: 3, pos: [0, 1.6, 10.6], look: [0, 0.2, 0], span: 8.2 }, { at: 22, pos: [-1.0, 2.2, 10.2], look: [0, 0.2, 0], span: 8.2 }],
      shots: [{ at: 0.4, key: 'twine', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    scene('levels', [
      { at: 0.4, say: 'A strange loop needs levels first, and a sense of up.' },
      { at: 5.8, say: 'Here the rules sit above the moves, the moves above the pieces.' },
      { at: 11.0, say: 'A loop through these levels is strange only if it keeps climbing.' },
    ]),
    scene('seam', [
      { at: 0.4, say: 'Sixteen steps up and back at the start: a cycle that only climbs.' },
      { at: 6.4, say: 'No heights can fit it, because its rises never cancel. Feedback always fits.' },
      { at: 11.2, say: 'Strange means the levels themselves say the loop cannot close.' },
    ]),
    scene('tangle', [
      { at: 0.4, say: 'A tangle is where up and down stop being clear.' },
      { at: 6.0, say: 'Feedback tangles nothing. A strange loop violates the levels it assumes.' },
      { at: 12.0, say: 'The surprise is the point: that is why such loops are called strange.' },
      { at: 16.4, say: 'In the plait, no strand stays on top for good.' },
    ]),
  ],
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Strange loop; Feedback, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Strange_loop',
  note: 'A deep dive of episode 16. Captions are original; every level, step and crossing is computed.',
});

const C = (stands, anchor, material, sc, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene: sc, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('plain feedback', 'vine', 'root', 'twine', 'a loop whose links stay on one level can be given levels that fit', 'two vines twining along one stone, each holding the other up', 'loops.feedback',
    'vines really climb each other; feedback links need not hold anything up'),
  C('levels in order', 'ladder', 'thread', 'levels', 'each level stands one step above the one below it', 'rungs one above the next, as the three cords hang', 'loops.feedback',
    'a ladder\'s rungs are alike; the levels of a hierarchy differ in kind'),
  C('a loop that only climbs', 'staircase', 'stone', 'seam', 'moving only upward through levels, you arrive back where you started', 'every step climbs, and from one place the top lands on the foot', 'loops.stair',
    'real stone cannot close the loop; the closure holds from one point of view only'),
  C('a tangled hierarchy', 'braid', 'thread', 'tangle', 'no level stays on top: each acts on, and is acted on by, the others', 'in a plait every strand lies over exactly as often as under', 'loops.braid',
    'a plait still runs one way along its length; a tangled hierarchy may have no direction at all'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
