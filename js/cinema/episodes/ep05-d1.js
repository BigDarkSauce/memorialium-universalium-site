/**
 * Episode 5, deep dive 1: "Looking ahead" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the scene "pebble" and shows the chapter's game-playing recursion: the best move is the one that leaves the other
 * side worst off, so the procedure calls itself for the other side, one level down, until the game ends or a depth
 * parameter reaches 0 and a guess stands in for the rest. The position and every value are computed (ep05-rigor.js
 * lookahead; proofs recursion.minimax and recursion.lookahead). The scene id stack reuses episode 5's.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep05-film.js';
import { RAW as EP, CAST as EP_CAST, phoned } from './ep05-play.js';
import { PROOFS as ALL } from './ep05-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const TREECAM = (x = -0.4, z = 11.2, y = 0.6, lx = -0.6, span = 11) => ({ pos: [x, y, z], look: [lx, 0.4, 0], span });

export const PLAY = Object.freeze(phoned({
  id: 'ep05d1',
  title: 'Looking ahead',
  scenes: [
    {
      id: 'tree', dur: 20, title: 'Every reply',
      beats: [
        { at: 0.4, say: 'Noughts and crosses, X to move, three squares left.' },
        { at: 5.6, say: 'Each move branches into the replies, and those into theirs.' },
        { at: 11.0, say: 'To judge a move, judge the board from the other side: recursion.' },
        { at: 16.0, say: 'The branches end where the game ends.' },
      ],
      camera: [{ at: 0, ...TREECAM(0, 12, 1.0) }, { at: 20, ...TREECAM() }],
      phone: [[0, [-0.9, 0.5, 0], 9.0]],
      shots: [{ at: 0.4, key: 'ttt:tree', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'values', dur: 22, title: 'Values climb back',
      beats: [
        { at: 0.4, say: 'At the ends, the board is decided: a win, a loss or a draw.' },
        { at: 5.8, say: 'Each level up takes the best for whoever moves there.' },
        { at: 11.4, say: 'The value climbs back to the top, like a return up the stack.' },
        { at: 17.0, say: 'X plays the square that leaves O nothing: a win.' },
      ],
      camera: [{ at: 4, ...TREECAM(-0.2, 11.4, 0.6) }, { at: 22, ...TREECAM(0.2, 11.2, 0.8) }],
      phone: [[0, [-0.9, 0.4, 0], 9.0]],
      shots: [{ at: 0, key: 'ttt:tree', dur: 0.01 }],
    },
    {
      id: 'depth', dur: 20, title: 'A floor by depth',
      beats: [
        { at: 0.4, say: 'Chess trees are far too deep to search to the end.' },
        { at: 5.4, say: 'So each call passes on a depth one smaller; at 0 it stops.' },
        { at: 10.8, say: 'At that floor a guess stands in: open rows for X against O.' },
        { at: 15.6, say: 'Here one step down is enough to find the winning square.' },
      ],
      camera: [{ at: 4, ...TREECAM(0.2, 9.6, 0.8, 0.0, 8) }, { at: 20, ...TREECAM(0.6, 9.4, 0.8, 0.0, 8) }],
      phone: [[0, [0.15, 0.7, 0], 7.4]],
      shots: [{ at: 0.4, key: 'ttt:cut', dur: 3.0, stagger: 0.5, lift: 0.6 }],
    },
    from('stack', [
      { at: 0.4, say: 'Underneath, the same bowls: each call waits on the stack.' },
      { at: 4.8, say: 'Push a call to look one move deeper; pop when its value comes back.' },
      { at: 10.6, say: 'Every return carries an answer up to the move that asked.' },
      { at: 15.6, say: 'Recursion with a floor, whether brackets or games.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Minimax and Game tree, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Minimax',
  note: 'A deep dive of episode 5. Captions are original; the position, the tree and every value are computed.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('the tree of moves and replies', 'fern frond', 'leaf', 'tree',
    'the value of a position is defined through the values of the positions one move on', 'each leaflet of a fern is a smaller frond',
    'recursion.minimax', 'a fern\'s leaflets look alike; positions one move on can look nothing like the board they came from'),
  part('the decided ends', 'pebble', 'stone', 'values',
    'a finished game, or depth 0, gives a value without calling further', 'a solid pebble at the tip of each branch',
    'recursion.lookahead', 'a pebble is the same everywhere; a guess at depth 0 can be wrong, an ended game cannot'),
  part('the depth that runs down', 'staircase', 'stone', 'depth',
    'each call looks one level less deep, until 0', 'every step down a staircase is one lower than the last',
    'recursion.lookahead', 'a staircase has a fixed number of steps; the depth is set fresh for every search'),
  EP_CAST.find((c) => c.scene === 'stack' && c.anchor === 'bowl'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
