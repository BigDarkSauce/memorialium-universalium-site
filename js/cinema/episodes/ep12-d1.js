/**
 * Episode 12, deep dive 1: "Lists and tests" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the lock of MU and goes where the chapter does: decoding a number always ends; the MIU-numbers can be listed by a
 * machine (a recursively enumerable set); for MIU there is also a test, a count of 1-digits; for TNT's theorems there is
 * only the list, so a missing number never announces itself. Built on episode 12's own sets (same scene ids, labels and
 * bodies); every count on screen is computed (js/core/geb/godelnum-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep12-stand.js';
import { miuNumbers } from '../../core/geb/godelnum-cinema.js';
import { makeEpisode as filmOver } from './ep12-film.js';
import { CAST as EP_CAST } from './ep12-play.js';
import { PROOFS as ALL } from './ep12-rigor.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
const SIZES = [1, 2, 3].map((d) => miuNumbers(d).size);

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep12d1',
  title: 'Lists and tests',
  scenes: [
    {
      id: 'assay', dur: 14, title: 'Decoding always ends',
      beats: [
        { at: 0.5, say: 'Any number can be decoded: factor it, and the work ends.' },
        { at: 6.0, say: 'Which string a number names is always answered.' },
      ],
      camera: [{ at: 0, ...FRONT(11, 1.2, -0.3, 0.4), span: 9.5 }, { at: 14, ...FRONT(10.2, 1.0, 0.3, 0.4), span: 9.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'assay:0=0', dur: 4.0, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'producible', dur: 16, title: 'A list that grows',
      beats: [
        { at: 0.4, say: 'Now list the MIU-numbers: start at 31, apply every rule.' },
        { at: 5.6, say: `After one step ${SIZES[0]} numbers, after two ${SIZES[1]}, after three ${SIZES[2]}.` },
        { at: 11.0, say: 'Every MIU-number turns up in this list, sooner or later.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.2, 0, -0.4), span: 9 }, { at: 16, ...FRONT(10.4, 0.6, 0.5, -0.4), span: 9 }],
      shots: [{ at: 0.4, key: 'quipu', dur: 4.2, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'rule', dur: 16, title: 'Listable, and testable',
      beats: [
        { at: 0.4, say: 'A set a machine can list is recursively enumerable.', concept: 'recursively enumerable set' },
        { at: 5.6, say: 'For MIU there is also a test: count the 1-digits modulo three.' },
        { at: 11.0, say: 'A set with a test that always ends is recursive.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.4, 0, -0.5), span: 7 }, { at: 16, ...FRONT(9.8, 0.7, -0.4, -0.5), span: 7 }],
      shots: [{ at: 0.4, key: 'card:MI', dur: 3.0, lift: 0.8, stagger: 0.4 }, { at: 6.0, key: 'card:MIU', dur: 2.6, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'proof', dur: 14, title: 'Only the list',
      beats: [
        { at: 0.4, say: 'For TNT\'s theorems there is only the list of proofs.' },
        { at: 6.0, say: 'A proof that turns up is checked at once.' },
      ],
      camera: [{ at: 3, pos: [-1.6, 4.4, 8.6], look: [-0.2, 0.2, 0], span: 9 }, { at: 14, pos: [-2.6, 3.6, 8.2], look: [0, 0.2, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'key:right', dur: 3.6, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'search', dur: 16, title: 'The silence of a missing number',
      beats: [
        { at: 0.4, say: 'A number that never turns up gives no sign while we wait.' },
        { at: 5.8, say: 'The non-theorems of TNT cannot be listed at all.' },
        { at: 11.0, say: 'That gap, between listing and testing, is where Gödel works.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.5, 0, -0.4), span: 8 }, { at: 16, ...FRONT(10, 0.9, -0.5, -0.4), span: 8 }],
      shots: [{ at: 0.4, key: 'search', dur: 3.6, lift: 0.8, stagger: 0.6 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 */
export const FRAMES = Object.freeze({
  assay: [[0, [0.03, 1.7, -0.12], 9.5], [6.8, [0.06, -0.07, 0.01], 9.5]],
  producible: [[0, [-0.05, 0.73, -0.07], 9], [6.4, [-0.04, -0.15, -0.02], 9]],
  rule: [[0, [0.05, 0.4, -0.06], 7], [11.8, [0.03, 1.15, -0.16], 7]],
  proof: [[0, [-0.9, 1.0, -0.2], 6.4], [6.8, [-0.2, 0.4, 0], 6.4]],
  search: [[0, [0.02, 0.59, -0.1], 8], [6.6, [0.06, -0.07, -0.03], 8]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Recursively enumerable set, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Recursively_enumerable_set',
  note: 'A deep dive of episode 12. Captions are original; every count and number is computed.',
});
const PARTS = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze(EP_CAST.filter((c) => PARTS.has(c.scene)).map((c) => (c.anchor === 'knot' ? Object.freeze({ ...c, stands: 'a listable set', maps: Object.freeze([Object.freeze({ idea: 'the list from 31 grows step by step and holds every MIU-number', thing: 'a cord knotted with each number as it is made' })]), proof: 'godelnum.re' }) : c)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
