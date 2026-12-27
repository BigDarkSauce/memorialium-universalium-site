/**
 * Episode 16 of the GEB cinema, "Strange loops", the finale of the course: the screenplay (pure data) and its cast. A
 * stone staircase climbs round a court until, from one place, its top lands on its foot (a strange loop); three thread
 * levels are plaited so none stays on top (a tangled hierarchy); a stone bridge carries a phrase down to itself (a
 * level-crossing); a twisted ribbon holds two cards that speak of each other; a candle flame stays while every spark in
 * it is replaced (the self); and the palace's own staircase closes, its last flight leading down to the first.
 * Words are original; every count, height, crossing and label is computed (js/core/geb/strange-cinema.js, quine.js;
 * tests/cinema-ep16.test.mjs).
 *
 * Shot keys (ep16-forms.js): sand, stair, stair:marble, stair:seam, ladder, levels, braid, game, bridge, ribbon, flame:k, palace.
 */
import { build } from '../../core/cinema/timeline.js';
import { stair } from '../../core/geb/strange-cinema.js';
import { phonedPlay } from './ep15-stand.js';

/** The staircase of the first scenes; EYE is the one place from which its top hides its foot. */
export const STAIR = stair({ steps: 16, rise: 0.2, half: 1.6, shear: 3.6, base: -1.3 });
export const STAIR_LOOK = Object.freeze([0, 0.2, 1.4]);
export const EYE = Object.freeze(STAIR.eye(9.5));
export const HOP0 = 1.8; export const HOP = 0.6; // the marble's first hop, and one hop's time

const FRONT = (z = 11, y = 1.0, x = 0, span = 9.5) => ({ pos: [x, y, z], look: [0, 0.3, 0], span });
const AT_STAIR = (pos, span = 8.5) => ({ pos, look: [...STAIR_LOOK], span });

/** The screenplay before phone frames (deep dives 1 and 2 reuse its scenes and frame them for their own captions). */
export const RAW = Object.freeze({
  id: 'ep16',
  title: 'Strange loops',
  scenes: [
    {
      id: 'climb', dur: 16, title: 'A staircase',
      beats: [
        { at: 0.6, say: 'Sand gathers into a staircase of stone around a square court.' },
        { at: 5.8, say: 'Four flights, sixteen steps. Each stands one rise above the last.' },
        { at: 11.2, say: 'Climb it, and you only ever go up.' },
      ],
      camera: [{ at: 0, pos: [0, 5.5, 15], look: [0, -0.6, 1], span: 10 }, { at: 9, ...AT_STAIR([10.5, 4.8, 4.0], 9) }, { at: 16, ...AT_STAIR([9.0, 5.2, 8.5], 9) }],
      shots: [{ at: 0, key: 'sand', dur: 0 }, { at: 3.6, key: 'stair', dur: 3.2, stagger: 0.8, lift: 1.0, size: 6 }],
    },
    {
      id: 'round', dur: 20, title: 'Round and up',
      beats: [
        { at: 0.4, say: 'Send a marble up, one step at a time, all the way round.' },
        { at: 6.4, say: 'Sixteen rises. Each hop lands higher than the one before.' },
        { at: 12.4, say: 'And from here it stands exactly where it began.' },
        { at: 16.0, say: 'A strange loop: moving only upward, you come back to the start.', concept: 'strange loop' },
      ],
      camera: [{ at: 3, ...AT_STAIR([6.5, 5.6, 10.6], 9) }, { at: 7.5, ...AT_STAIR([1.6, 7.0, 12.0], 9) }, { at: 11.6, ...AT_STAIR([...EYE], 9) }, { at: 20, ...AT_STAIR([...EYE], 9) }],
      shots: [{ at: 0.3, key: 'stair:marble', dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'seam', dur: 16, title: 'The seam',
      beats: [
        { at: 0.4, say: 'Step aside, and the seam shows: the marble hangs high above step zero.' },
        { at: 6.4, say: 'No heights of stone can rise all the way round and close.' },
        { at: 11.2, say: 'Only a point of view closes it. Remember that.' },
      ],
      camera: [{ at: 2, ...AT_STAIR([...EYE], 9) }, { at: 9, ...AT_STAIR([6.2, 3.6, 10.2], 9) }, { at: 16, ...AT_STAIR([7.0, 2.4, 8.4], 9) }],
      shots: [{ at: 0.6, key: 'stair:seam', dur: 2.0, stagger: 0.3 }],
    },
    {
      id: 'canon', dur: 22, title: 'A rising canon',
      beats: [
        { at: 0.4, say: 'Bach wrote a canon that rises a whole tone on every round.' },
        { at: 4.8, say: 'Shepard tones close that loop: each note sounds in six octaves at once.' },
        { at: 9.6, say: 'As the top octave fades out, a new one enters at the bottom.' },
        { at: 14.4, say: 'Twelve semitones up, the sound is exactly where it began.' },
        { at: 18.6, say: 'Up and up, and never any higher.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 0.6, 0, 7) }, { at: 22, ...FRONT(10.2, 0.9, -0.8, 7) }],
      shots: [{ at: 0.4, key: 'ladder', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'levels', dur: 16, title: 'Levels',
      beats: [
        { at: 0.4, say: 'Now a hierarchy: rules on top, moves below, pieces at the bottom.' },
        { at: 5.8, say: 'Each level acts only on the level beneath it.' },
        { at: 11.0, say: 'Nothing below ever reaches up to touch the rules.' },
      ],
      camera: [{ at: 4, ...FRONT(11, 0.9) }, { at: 16, ...FRONT(10.6, 1.1, 0.5) }],
      shots: [{ at: 0.4, key: 'levels', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'tangle', dur: 20, title: 'The plait',
      beats: [
        { at: 0.4, say: 'Plait the three levels: each passes over one, under the other.' },
        { at: 6.0, say: 'Count the crossings: every strand lies on top exactly half the time.' },
        { at: 12.0, say: 'A tangled hierarchy: no level stays on top for good.', concept: 'tangled hierarchy' },
        { at: 16.4, say: 'Here a lower level can rewrite a higher one.' },
      ],
      camera: [{ at: 4, ...FRONT(10.8, 1.2) }, { at: 20, ...FRONT(10.2, 2.0, -1.0) }],
      shots: [{ at: 0.4, key: 'braid', dur: 3.6, stagger: 0.5, lift: 0.4 }],
    },
    {
      id: 'game', dur: 24, title: 'A game that changes its rules',
      beats: [
        { at: 0.4, say: 'A game where a turn moves the piece or changes how it moves.' },
        { at: 6.0, say: 'Moves change the rules; the rules decide the moves. A tangle.' },
        { at: 11.6, say: 'Yet something no move can reach: the board, the turns, how rules are read.' },
        { at: 16.8, say: 'Under every tangle lies a level it cannot touch. In a brain: neurons.' },
      ],
      camera: [{ at: 4, ...FRONT(10.6, 1.4, 0, 8) }, { at: 24, ...FRONT(10.2, 2.2, 0.8, 8) }],
      shots: [{ at: 0.4, key: 'game', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'cross', dur: 20, title: 'A bridge',
      beats: [
        { at: 0.4, say: 'Below, a phrase. Above, its name: the same phrase in quotation marks.' },
        { at: 6.0, say: 'Put the name in front of the phrase, and the sentence speaks of itself.' },
        { at: 12.0, say: 'A bridge from talk down to the thing talked about: a level-crossing.', concept: 'level-crossing' },
        { at: 16.6, say: 'The sentence steps from its own level into the one below.' },
      ],
      camera: [{ at: 4, ...FRONT(11.2, 0.8) }, { at: 20, ...FRONT(10.8, 1.4, 0.6) }],
      shots: [{ at: 0.4, key: 'bridge', dur: 3.4, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'twist', dur: 20, title: 'Two cards',
      beats: [
        { at: 0.4, say: 'Two cards. A says: B is true. B says: A is false.' },
        { at: 6.0, say: 'Follow the claims around once, and true has turned to false.' },
        { at: 12.0, say: 'One half-twist: walk once round and you are on the other side.' },
        { at: 16.4, say: 'No labels fit. An odd number of falses never closes.' },
      ],
      camera: [{ at: 4, pos: [0, 4.2, 9.6], look: [0, 0, 0], span: 5.8 }, { at: 20, pos: [-1.2, 3.6, 9.4], look: [0, 0, 0], span: 5.8 }],
      shots: [{ at: 0.4, key: 'ribbon', dur: 3.4, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'self', dur: 24, title: 'A flame',
      beats: [
        { at: 0.4, say: 'A candle flame keeps one shape for an hour.' },
        { at: 5.0, say: 'Yet no spark stays in it: in two breaths, all are new.' },
        { at: 10.0, say: 'In this book, the self is such a pattern: symbols that model themselves.', concept: 'the self' },
        { at: 15.0, say: 'It arises when a system can mirror itself: a level reaching back down.' },
        { at: 20.0, say: 'What stays is the loop, not the stuff.' },
      ],
      camera: [{ at: 4, pos: [0, 0.2, 8.8], look: [0, -0.45, 0], span: 6 }, { at: 24, pos: [0.6, 0.4, 8.2], look: [0, -0.35, 0], span: 6 }],
      shots: [{ at: 0.4, key: 'flame:0', dur: 2.4, stagger: 0.6, lift: 0.8 }, ...[1, 2, 3, 4, 5].map((k) => ({ at: 1.6 + k * 3.4, key: `flame:${k}`, dur: 1.6, stagger: 0.5, lift: 0.4 }))],
    },
    {
      id: 'palace', dur: 24, title: 'The palace',
      beats: [
        { at: 0.4, say: 'Look back: sixteen stations, climbed from sand to self.' },
        { at: 6.0, say: 'Each one stood a level above the one before.' },
        { at: 11.4, say: 'Yet the top of the last flight leads down to the first.' },
        { at: 17.4, say: 'This whole course has been a strange loop.' },
      ],
      camera: [{ at: 3, pos: [0, 3.6, 13.5], look: [0, 0.4, 0], span: 8.5 }, { at: 13, pos: [9.0, 2.8, 9.5], look: [0, 0.4, 0], span: 8.5 }, { at: 24, pos: [0, 8.0, 12.5], look: [0, 0.1, 0], span: 8.5 }],
      shots: [{ at: 0.4, key: 'palace', dur: 4.0, stagger: 0.8, lift: 1.4 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'We climbed all the way up, and here is the sand again.' },
        { at: 4.8, who: 'Ground', say: 'Then the climbing was the point. Shall we go round once more?' },
        { at: 9.6, say: 'Next: the MIU game, where the loop began.' },
      ],
      camera: [{ at: 3, ...AT_STAIR([5.2, 4.6, 11.4], 10) }, { at: 14, pos: [0, 5.5, 15], look: [0, -0.6, 1], span: 10 }],
      shots: [{ at: 0.4, key: 'stair', dur: 3.0, stagger: 0.6, lift: 1.0 }, { at: 8.0, key: 'sand', dur: 5.0, stagger: 0.7, lift: 0.6 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  climb: [[0,[-0.15,0.78,0.54],9.64], [7.7,[0.27,-0.3,1.42],9]],
  round: [[0,[0.17,-0.69,1.78],9], [7.2,[-0.01,-0.95,2.19],9]],
  seam: [[0,[0.15,-0.88,2.13],9], [7.2,[0.16,-0.6,1.61],9]],
  canon: [[0,[-0.06,1.21,0.14],7.3], [5.6,[0.02,0.24,-0.17],7]],
  levels: [[0,[-0.05,1.55,-0.05],9.4], [6.6,[-0.03,-0.35,0.07],9.5]],
  tangle: [[0,[0.06,1.51,-0.1],9.5], [6.8,[0.03,-0.33,0.04],9.5]],
  game: [[0,[-0.07,1.37,-0.12],8.04], [6.8,[0.01,0.5,-0.01],8]],
  cross: [[0,[-0.05,1.5,-0.04],9.46], [6.8,[-0.04,-0.06,0],9.5]],
  twist: [[0,[0.04,0.74,-0.32],5.89], [6.8,[0.01,-0.3,0.13],5.8]],
  self: [[0,[-0.01,0.36,-0.06],5.98], [5.8,[0.01,-1.15,0.05],6]],
  palace: [[0,[-0.04,1.49,-0.29],8.5], [6.8,[-0.07,0.74,-0.07],8.5], [18.2,[0.01,0.35,-0.24],8.5]],
  coda: [[0,[-0.21,1.44,1.01],10], [5.6,[-0.19,1.05,0.91],10], [10.4,[-0.06,0.65,0.54],10]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Strange loop; Self-reference; Quine (computing), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Strange_loop',
  note: 'Captions and dialogue are original; every step, crossing, sentence and label on screen is computed.',
});

const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

/** The cast: anchors from the station's palette (js/cinema/palettes.js, loops), each part proved in ep16-rigor.js. */
export const CAST = Object.freeze([
  C('a strange loop', 'staircase', 'stone', 'round', 'moving only upward through levels, you arrive back where you started', 'every step climbs, and from one place the top lands on the foot', 'loops.stair',
    'real stone cannot close the loop; the closure holds from one point of view only'),
  C('a tangled hierarchy', 'braid', 'thread', 'tangle', 'no level stays on top: each acts on, and is acted on by, the others', 'in a plait every strand lies over exactly as often as under', 'loops.braid',
    'a plait still runs one way along its length; a tangled hierarchy may have no direction at all'),
  C('a level-crossing', 'bridge', 'stone', 'cross', 'a phrase preceded by its own quotation talks about that very sentence', 'a bridge carries you from the terrace of names down to the terrace of things', 'loops.quine',
    'a bridge joins two separate places; the sentence and what it talks about are one string'),
  C('two sentences that speak of each other', 'ribbon', 'thread', 'twist', 'a ring of claims fits true and false labels exactly when its falses are even', 'a band is two-sided exactly when its half-twists are even', 'loops.twist',
    'a ribbon can be cut and flattened; a paradox cannot be untwisted by any relabelling'),
  C('a loop in music', 'ladder', 'brass', 'canon', 'a tone raised by twelve semitones, each a step up, is the same tone', 'every rung climbs one step, the top one fades and a new one enters at the foot', 'loops.shepard',
    'a real ladder keeps its rungs still; here the rungs themselves climb and fade'),
  C('the self', 'flame', 'fire', 'self', 'a pattern that persists while everything it is made of is replaced', 'a flame keeps its shape while every spark in it is new', 'loops.flame',
    'a flame models nothing; the self in the book is a symbol that models its own system'),
]);
