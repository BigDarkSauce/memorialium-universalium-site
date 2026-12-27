/**
 * Episode 12, deep dive 2: "TNT about TNT" (a sublesson). It branches from the two readings and follows the chapter's
 * ladder of meta-statements: a sentence of TNT has a number; "that sentence is a theorem" is a claim about numbers
 * (some number forms a proof-pair with it); "TNT is consistent" says no number forms one with the number of ~0=0;
 * statements about those statements have numbers too. Built on episode 12's sets; every number is computed with our code
 * table (js/core/geb/godel.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep12-stand.js';
import { godel } from '../../core/geb/index.js';
import { makeEpisode as filmOver } from './ep12-film.js';
import { CAST as EP_CAST } from './ep12-play.js';
import { PROOFS as ALL } from './ep12-rigor.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
const g = (s) => String(godel.encode([...s], godel.TNT_CODES)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep12d2',
  title: 'TNT about TNT',
  scenes: [
    {
      id: 'type', dur: 14, title: 'A sentence',
      beats: [
        { at: 0.5, say: 'Take a sentence of TNT: 0=0.' },
        { at: 5.6, say: 'Seen from outside, it is a string of symbols.' },
      ],
      camera: [{ at: 0, pos: [0, 4.5, 14], look: [0, 0, 0], span: 10 }, { at: 14, ...FRONT(9.4, 0.9), span: 7 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'type:0=0', dur: 4.6, lift: 1.2, stagger: 0.6 }],
    },
    {
      id: 'crucible', dur: 14, title: 'Its number',
      beats: [
        { at: 0.4, say: `In our code its number is ${g('0=0')}.` },
        { at: 5.4, say: 'Every claim about the string can be told about 270.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.6, 0, -0.1), span: 7.5 }, { at: 14, ...FRONT(9.8, 1.2, -0.5, 0), span: 7.5 }],
      shots: [{ at: 0.4, key: 'crucible', dur: 4.0, lift: 1.4, stagger: 0.6 }],
    },
    {
      id: 'proof', dur: 16, title: 'Is it a theorem?',
      beats: [
        { at: 0.4, say: '"0=0 is a theorem" becomes: some number forms a proof-pair with 270.' },
        { at: 6.4, say: 'A statement about TNT, written in TNT. That is meta-TNT, mirrored inside.' },
      ],
      camera: [{ at: 3, pos: [-1.6, 4.4, 8.6], look: [-0.2, 0.2, 0], span: 9 }, { at: 16, pos: [-2.6, 3.6, 8.2], look: [0, 0.2, 0], span: 9 }],
      shots: [{ at: 0.4, key: 'key:right', dur: 3.6, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'producible', dur: 16, title: 'Consistency',
      beats: [
        { at: 0.4, say: `"TNT is consistent": nothing pairs with ~0=0, number ${g('~0=0')}.` },
        { at: 6.4, say: 'One sentence of arithmetic, about every proof TNT could make.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.2, 0, -0.4), span: 9 }, { at: 16, ...FRONT(10.4, 0.6, 0.5, -0.4), span: 9 }],
      shots: [{ at: 0.4, key: 'quipu', dur: 4.2, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'meta', dur: 16, title: 'Statements about statements',
      beats: [
        { at: 0.4, say: 'Statements about those statements have numbers too: meta-meta-TNT.' },
        { at: 6.0, say: 'The ladder goes up forever, and every rung is inside TNT.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.4, 0, -0.4), span: 9 }, { at: 16, ...FRONT(10.4, 0.8, -0.5, -0.4), span: 9 }],
      shots: [{ at: 0.4, key: 'quipu', dur: 1.2, lift: 0.3, stagger: 0.3 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 */
export const FRAMES = Object.freeze({
  type: [[0, [0.03, 1.25, -0.38], 9.54], [6.4, [0.06, -0.42, 0.08], 7.54]],
  crucible: [[0, [-0.04, 0.84, -0.17], 7.5], [6.3, [-0.01, -0.32, 0.04], 7.5]],
  proof: [[0, [-0.9, 1.0, -0.2], 6.4], [7.2, [-0.2, 0.4, 0], 6.4]],
  producible: [[0, [-0.01, 0.76, -0.07], 9], [7.2, [-0.05, -0.15, -0.05], 9]],
  meta: [[0, [0, 0.3, 0], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Metamathematics, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Metamathematics',
  note: 'A deep dive of episode 12. Captions are original; the Gödel numbers use our own code table and are computed.',
});
const PARTS = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze(EP_CAST.filter((c) => PARTS.has(c.scene)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
