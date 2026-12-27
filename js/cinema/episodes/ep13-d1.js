/**
 * Episode 13, deep dive 1: "The uncle, step by step" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives").
 * It branches from the uncle and builds G slowly, as the chapter does: the liar's shape with "unprovable"; Quine's
 * sentence in words; arithmoquining, a formula given its own number (computed for a=S0); the uncle, its number u, and G
 * made by arithmoquining the uncle; G's number is the arithmoquinification of u, so G speaks of itself; why a consistent
 * system leaves it open. Built on episode 13's sets (same scene ids, labels and bodies).
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep13-stand.js';
import { makeEpisode as filmOver } from './ep13-film.js';
import { CAST as EP_CAST } from './ep13-play.js';
import { PROOFS as ALL } from './ep13-rigor.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
const flicker = (from, to, every) => { const out = []; for (let t = from, k = 0; t < to; t += every, k += 1) out.push({ at: t, key: k % 2 ? 'liar:off' : 'liar:on', dur: 0.5, stagger: 0.1 }); return out; };

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep13d1',
  title: 'The uncle, step by step',
  scenes: [
    {
      id: 'liar', dur: 14, title: 'The shape we want',
      beats: [
        { at: 0.6, say: 'Keep the liar\'s shape, with "unprovable" in place of "false".' },
        { at: 6.4, say: 'The hard part is a sentence that names itself exactly.' },
      ],
      camera: [{ at: 0, pos: [2.5, 3.5, 13], look: [0, -0.4, -0.6], span: 8 }, { at: 14, pos: [3.0, 1.0, 9.6], look: [0, -0.4, -0.6], span: 7.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'liar:on', dur: 4.0, lift: 1.2, stagger: 0.6 }, ...flicker(6.0, 13.4, 1.4)],
    },
    {
      id: 'quote', dur: 16, title: 'In words',
      beats: [
        { at: 0.4, say: 'In words, Quine\'s way: a phrase written after its own quotation.' },
        { at: 6.0, say: 'The quoted part names the phrase; the whole sentence speaks of itself.' },
        { at: 11.4, say: 'Arithmetic has no quotation marks. It has numbers.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.4, -0.4, -1.0), span: 9.5 }, { at: 11.0, ...FRONT(10.4, 0.6, 0.2, -1.0), span: 9.5 }, { at: 14.0, pos: [1.0, 0.4, 6.6], look: [1.0, 0.1, 0], span: 5.2 }, { at: 16, pos: [1.1, 0.5, 6.4], look: [1.0, 0.1, 0], span: 5.2 }],
      shots: [{ at: 0.4, key: 'stamp:0', dur: 4.0, lift: 1.0, stagger: 0.6 }, { at: 5.0, key: 'stamp:h', dur: 0.2, stagger: 0 }, { at: 9.6, key: 'stamp:1', dur: 0.8, stagger: 0.2 }, { at: 12.0, key: 'stamp:2', dur: 0.8, stagger: 0.2 }],
    },
    {
      id: 'subst', dur: 18, title: 'A formula and its own number',
      beats: [
        { at: 0.4, say: 'Take a formula with a free variable: a=S0. Its number is 1 209 600.' },
        { at: 6.0, say: 'Put that number\'s numeral in for a: arithmoquining.' },
        { at: 11.8, say: 'This is plain arithmetic, so TNT can say it: AQ(a″, a′).' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.2, 0.6, 0.6), span: 8 }, { at: 18, pos: [2.6, 1.8, 9.6], look: [-0.6, 0.8, -2], span: 8.5 }],
      shots: [{ at: 0.4, key: 'subst:0', dur: 4.0, lift: 1.0, stagger: 0.6 }, { at: 6.4, key: 'subst:1', dur: 3.0, lift: 0.8, stagger: 0.4 }],
    },
    {
      id: 'mirror', dur: 20, title: 'The uncle',
      beats: [
        { at: 0.4, say: 'The uncle: no a forms a proof-pair with AQ of a″.' },
        { at: 5.6, say: 'Its number is u. Arithmoquine the uncle with u itself: that is G.' },
        { at: 11.4, say: 'AQ of u is G\'s own number. So G says: G has no proof.' },
        { at: 16.4, say: 'The uncle is to G what the phrase is to Quine\'s sentence.' },
      ],
      camera: [{ at: 3, pos: [-2.4, 1.0, 9.6], look: [0, 0.2, -0.6], span: 7.5 }, { at: 20, pos: [2.4, 1.4, 9.4], look: [0, 0.2, -0.6], span: 7.5 }],
      shots: [{ at: 0.4, key: 'mirror', dur: 4.2, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'lock', dur: 14, title: 'Why it stays open',
      beats: [
        { at: 0.4, say: 'If G had a proof, that proof would make G false.' },
        { at: 5.6, say: 'A consistent TNT proves neither G nor its negation.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, -0.3), span: 7 }, { at: 14, ...FRONT(10, 1.0, -0.5, -0.3), span: 7 }],
      shots: [{ at: 0.4, key: 'lock', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  liar: [[0, [-0.03, 0.65, -0.91], 7.9], [7.2, [0.05, -0.07, -0.74], 7.57]],
  quote: [[0, [-0.5, 0.17, -0.14], 9.5], [6.8, [-0.3, -0.4, -0.06], 9.5], [12.2, [0.99, -0.4, 0.04], 5.2]],
  subst: [[0, [-0.01, 1.66, -0.11], 8], [6.8, [-0.39, 1.88, -1.01], 6.6], [12.6, [-0.57, 0.61, -1.8], 6.6]],
  mirror: [[0, [-0.04, 1.16, -0.67], 7.5], [6.4, [0.05, 0.01, -0.48], 7.5]],
  lock: [[0, [0.2, 0.4, -0.05], 7], [6.4, [1.2, -0.05, 0], 5.6]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Diagonal lemma, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Diagonal_lemma',
  note: 'A deep dive of episode 13. Captions are original; the quined sentence and the Gödel number of a=S0 are computed with our code table.',
});
const PARTS = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze(EP_CAST.filter((c) => PARTS.has(c.scene)).map((c) => (c.anchor === 'mirror' ? Object.freeze({ ...c, stands: 'G, made from its uncle', maps: Object.freeze([Object.freeze({ idea: 'the uncle put after its own name speaks of exactly itself', thing: 'a mirror holds an image of what stands before it' })]), proof: 'incompleteness.uncle' }) : c)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
