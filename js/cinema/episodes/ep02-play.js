/**
 * Episode 2 of the GEB cinema, "Meaning and isomorphism": the screenplay (pure data). The pq-system is played with
 * glass beads and two brass marks; a brass balance, a wax seal, a still pool and two meshed gears act out where meaning
 * comes from (the station's palette, js/cinema/palettes.js). Words are original; every pq string and number on screen
 * is computed by js/core/geb/pq.js (tests/cinema-ep02.test.mjs checks it). Times inside a scene are local seconds.
 *
 * Shot keys (js/cinema/episodes/ep02-forms.js): pool, scatter, row:x,y,z, scale:x,y,z, seal:x,y,z:sum|diff,
 * shore, shore:false, gear:k.  A scene: { id, dur, title, beats, math?, camera, shots, derives? }.
 * Once the grains have gathered, the things they built solidify (ep02-pq.js bodiesAt): the pool is water, the beads glass,
 * the balance and the gears brass, the seal wax; the balance swings and settles, the gears turn, the water ripples.
 */
import { build } from '../../core/cinema/timeline.js';

/** What a phone shows (js/core/cinema/phone.js): the same frame on every key of the scene, so the view never eases away mid-caption. */
const ph = (look, span, keys) => keys.map((k) => ({ ...k, phone: { look, span } }));
const FRONT = (z = 9.4, y = 0.9, x = 0) => ({ pos: [x, y, z], look: [0, 0.4, 0] });

export const PLAY = Object.freeze({
  id: 'ep02',
  title: 'Meaning and isomorphism',
  scenes: [
    {
      id: 'beads', dur: 14, title: 'Beads',
      beats: [
        { at: 0.8, say: 'A still pool at night, and a handful of glass beads.' },
        { at: 5.8, say: 'With them fall two brass marks, shaped p and q.' },
        { at: 10.0, say: 'Three kinds of piece. None of them means anything yet.' },
      ],
      camera: ph([0, -1.9, -1], 11.6, [{ at: 0, pos: [0, 7.5, 13], look: [0, -1.6, 0], span: 14 }, { at: 14, pos: [0.6, 2.4, 11.5], look: [0, -1.4, 0], span: 12 }]),
      shots: [{ at: 0, key: 'pool', dur: 0 }, { at: 0.4, key: 'scatter', dur: 8, stagger: 0.8, lift: 1.4, size: 6 }],
    },
    {
      id: 'string', dur: 12, title: 'A string',
      beats: [
        { at: 0.5, say: 'This is the pq-system: beads, p, beads, q, beads.', concept: 'the pq-system' },
        { at: 5.0, say: 'On paper the beads are hyphens. Only their number counts.' },
        { at: 9.0, say: 'Count them, never read them.' },
      ],
      math: { at: 3.0, text: '--p---q-----' },
      camera: ph([0, 0.2, 0], 6.4, [{ at: 3, ...FRONT(10), span: 8 }, { at: 12, ...FRONT(9.6, 0.8, -0.4), span: 8 }]),
      shots: [{ at: 0.6, key: 'row:2,3,5', dur: 3.2, lift: 1.2, stagger: 0.5 }],
    },
    {
      id: 'axioms', dur: 15, title: 'Axioms',
      beats: [
        { at: 0.4, say: 'Every axiom has one shape: beads, p, one bead, q.' },
        { at: 5.4, say: 'After q come the first beads again, and one more.' },
        { at: 10.4, say: 'One bead before p, or two, or three: all axioms.' },
      ],
      math: { at: 2.2, text: 'xp-qx-' },
      derives: ['-p-q--', '--p-q---', '---p-q----'],
      camera: ph([0, 0.2, 0], 5.8, [{ at: 4, ...FRONT(9.4), span: 7.5 }, { at: 15, ...FRONT(9.8, 0.9, 0.3), span: 8 }]),
      shots: [{ at: 0.4, key: 'row:1,1,2', dur: 2.4, stagger: 0.4 }, { at: 5.6, key: 'row:2,1,3', dur: 2.2, stagger: 0.4, lift: 0.6 }, { at: 10.6, key: 'row:3,1,4', dur: 2.2, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'rule', dur: 15, title: 'The rule',
      beats: [
        { at: 0.4, say: 'One rule: add a bead after p, and one at the end.' },
        { at: 5.6, say: '--p-q--- grows into --p--q----.' },
        { at: 10.2, say: 'Again: --p---q-----. Whatever the rule makes is a theorem.' },
      ],
      math: { at: 2.4, text: 'xpyqz  →  xpy-qz-' },
      derives: ['--p-q---', '--p--q----', '--p---q-----'],
      camera: ph([0, 0.2, 0], 6.4, [{ at: 4, ...FRONT(9.6), span: 8 }, { at: 15, ...FRONT(10.2, 1.0, -0.3), span: 8.5 }]),
      shots: [{ at: 0.4, key: 'row:2,1,3', dur: 2.2, stagger: 0.4 }, { at: 5.8, key: 'row:2,2,4', dur: 2.0, lift: 1.4, stagger: 0.3 }, { at: 10.4, key: 'row:2,3,5', dur: 2.0, lift: 1.4, stagger: 0.3 }],
    },
    {
      id: 'scale', dur: 18, title: 'The balance',
      beats: [
        { at: 0.4, say: 'Hang the beads before q in one pan of a balance.' },
        { at: 4.8, say: 'Hang the beads after q in the other. q is the pivot.' },
        { at: 9.6, say: '2 and 3 against 5: the beam rests level.' },
        { at: 13.6, say: 'Every theorem balances. That is no accident.' },
      ],
      camera: ph([0, 0.1, 0], 8.4, [{ at: 4, pos: [0, 1.2, 11.5], look: [0, 0.2, 0], span: 9.5 }, { at: 18, pos: [-1.2, 1.6, 11], look: [0, 0.2, 0], span: 9.5 }]),
      shots: [{ at: 0.6, key: 'scale:2,3,5', dur: 4.0, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'tip', dur: 13, title: 'Tipping',
      beats: [
        { at: 0.4, say: 'Now a string no rule can make: --p--q-----.' },
        { at: 5.0, say: '2 and 2 against 5. The beam tips.' },
        { at: 9.0, say: 'Not a theorem. Counting decides it, every time.' },
      ],
      camera: ph([0, 0.1, 0], 8.4, [{ at: 4, pos: [1.0, 1.4, 11], look: [0, 0.2, 0], span: 9.5 }, { at: 13, pos: [0.4, 1.2, 11.5], look: [0, 0.2, 0], span: 9.5 }]),
      shots: [{ at: 0.6, key: 'scale:2,2,5', dur: 3.4, stagger: 0.3 }],
    },
    {
      id: 'seal', dur: 18, title: 'The seal',
      beats: [
        { at: 0.4, say: 'Press the string into warm wax, as a signet ring.' },
        { at: 5.0, say: 'p leaves the word plus. q leaves the word equals.' },
        { at: 9.8, say: 'The wax reads: 2 plus 3 equals 5.' },
        { at: 13.8, say: 'Giving symbols words like these is an interpretation.', concept: 'interpretation' },
      ],
      math: { at: 8.6, text: '--p---q-----   ⟶   2 + 3 = 5' },
      camera: ph([0, 0.5, 0], 6, [{ at: 4, ...FRONT(10.4, 0.6), span: 8 }, { at: 18, ...FRONT(10.0, 0.4, 0.4), span: 8 }]),
      shots: [{ at: 0.4, key: 'seal:2,3,5:sum', dur: 4.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'pool', dur: 20, title: 'The pool',
      beats: [
        { at: 0.4, say: 'Lay theorems along the shore of a still pool.' },
        { at: 5.2, say: 'Below, each one is reflected as a true sum.' },
        { at: 10.0, say: 'Add a string that is no theorem: its reflection breaks.' },
        { at: 15.0, say: 'Theorems and true sums mirror each other, bead for number.' },
      ],
      camera: ph([0.9, 1.7, 0], 6.2, [{ at: 4, pos: [0, 1.4, 11], look: [0, 1.0, 0], span: 8 }, { at: 12, pos: [1.2, 1.2, 10.6], look: [0, 1.0, 0], span: 8 }, { at: 20, pos: [0.4, 1.5, 11], look: [0, 1.0, 0], span: 8 }]),
      shots: [{ at: 0.4, key: 'shore', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 10.2, key: 'shore:false', dur: 2.2, stagger: 0.3 }],
    },
    {
      id: 'gears', dur: 20, title: 'Two gears',
      beats: [
        { at: 0.4, say: 'Two meshed gears: the rule on one, adding on the other.' },
        { at: 5.4, say: 'A bead added is a one added. Tooth meets tooth.' },
        { at: 10.4, say: 'Every part and every move has its partner across.' },
        { at: 15.0, say: 'A match like that is called an isomorphism.', concept: 'isomorphism' },
      ],
      camera: ph([0, 0.4, 0], 7.4, [{ at: 4, pos: [0, 1.0, 11], look: [0, 0.5, 0], span: 8.5 }, { at: 20, pos: [-0.8, 1.6, 10.6], look: [0, 0.5, 0], span: 8.5 }]),
      shots: [{ at: 0.6, key: 'gear:0', dur: 3.0, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'other', dur: 18, title: 'Another reading',
      beats: [
        { at: 0.4, say: 'But the wax can take another impression.' },
        { at: 4.8, say: 'Read p as equals, and q as taken from.' },
        { at: 9.4, say: 'Now the string says: 2 equals 3 taken from 5.' },
        { at: 13.8, say: 'Also true. One system can carry more than one meaning.' },
      ],
      math: { at: 9.0, text: '2 = 5 − 3' },
      camera: ph([0, 0.5, 0], 6, [{ at: 4, ...FRONT(10.4, 0.6), span: 8 }, { at: 18, ...FRONT(10.2, 0.5, -0.4), span: 8 }]),
      shots: [{ at: 0.4, key: 'seal:2,3,5:sum', dur: 2.4, stagger: 0.4 }, { at: 5.2, key: 'seal:2,3,5:diff', dur: 3.2, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'passive', dur: 16, title: 'Passive meaning',
      beats: [
        { at: 0.4, say: 'The rule never once used the words plus or equals.' },
        { at: 5.2, say: 'We may read meaning in, but we may not derive by it.' },
        { at: 10.2, say: 'In a formal system meaning stays passive: only rules make theorems.', concept: 'active and passive meaning' },
      ],
      camera: ph([0, 0.2, 0], 6.4, [{ at: 4, ...FRONT(10), span: 8 }, { at: 16, ...FRONT(10.6, 1.2, 0.3), span: 8.5 }]),
      shots: [{ at: 0.4, key: 'row:2,3,5', dur: 3.0, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'coda', dur: 13, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So the meaning was in the beads all along?' },
        { at: 4.6, who: 'Ground', say: 'It was in the match between the beads and the numbers.' },
        { at: 8.8, say: 'Next: a shape, and the space around it.' },
      ],
      camera: ph([0, -1.9, -1], 9, [{ at: 4, ...FRONT(11), span: 10 }, { at: 13, pos: [0, 6.5, 13], look: [0, -1.6, 0], span: 14 }]),
      shots: [{ at: 0.4, key: 'scatter', dur: 4.0, stagger: 0.5, lift: 0.8 }, { at: 7.0, key: 'pool', dur: 5.0, stagger: 0.7, lift: -0.4 }],
    },
  ],
});

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Isomorphism, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Isomorphism',
  note: 'Captions and dialogue are original; every pq string, sum and balance on screen is computed by the pq-system.',
});
