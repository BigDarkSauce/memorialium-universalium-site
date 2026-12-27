/**
 * Episode 2, deep dive 1: "Deciding by counting" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the balance scene and goes one step further than the episode: since the beam is level exactly for
 * theorems, nobody needs to search for a derivation; counting decides. Built on episode 2's own sets (same scene ids,
 * same bodies and labels), so every picture and every proof is the episode's.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep02-pq.js';
import { PALETTES } from '../palettes.js';
import { PROOFS as ALL } from '../rigor.js';

/** What a phone shows (js/core/cinema/phone.js): the same frame on every key of the scene, so the view never eases away mid-caption. */
const ph = (look, span, keys) => keys.map((k) => ({ ...k, phone: { look, span } }));
const FRONT = (z = 9.6, y = 0.9, x = 0) => ({ pos: [x, y, z], look: [0, 0.4, 0] });

export const PLAY = Object.freeze({
  id: 'ep02d1',
  title: 'Deciding by counting',
  scenes: [
    {
      id: 'string', dur: 14, title: 'Without deriving',
      beats: [
        { at: 0.5, say: 'Can we tell a theorem without hunting for its derivation?' },
        { at: 5.2, say: 'Count the beads of each run: x, y and z.', concept: 'decision procedure' },
        { at: 9.6, say: 'Two, three and five: three numbers, nothing more.' },
      ],
      math: { at: 3.0, text: '--p---q-----' },
      camera: ph([0, 0.2, 0], 6.4, [{ at: 3, ...FRONT(10), span: 8 }, { at: 14, ...FRONT(9.6, 0.8, -0.4), span: 8 }]),
      shots: [{ at: 0.6, key: 'row:2,3,5', dur: 3.0, lift: 1.0, stagger: 0.5 }],
    },
    {
      id: 'scale', dur: 16, title: 'The scale answers',
      beats: [
        { at: 0.4, say: 'Hang x and y in one pan, z in the other.' },
        { at: 5.0, say: 'Level, for every theorem: the rule only ever adds to both sides.' },
        { at: 10.4, say: 'So a level beam is enough. No derivation needs finding.' },
      ],
      camera: ph([0, 0.1, 0], 8.4, [{ at: 4, pos: [0, 1.2, 11.5], look: [0, 0.2, 0], span: 9.5 }, { at: 16, pos: [-1.0, 1.5, 11], look: [0, 0.2, 0], span: 9.5 }]),
      shots: [{ at: 0.6, key: 'scale:2,3,5', dur: 4.0, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'tip', dur: 14, title: 'And when it tips',
      beats: [
        { at: 0.4, say: 'A tipped beam is just as final: no derivation exists.' },
        { at: 5.0, say: 'Searching would never end; weighing ends at once.' },
        { at: 9.4, say: 'A test that always ends, and is always right, is a decision procedure.' },
      ],
      camera: ph([0, 0.1, 0], 8.4, [{ at: 4, pos: [1.0, 1.4, 11], look: [0, 0.2, 0], span: 9.5 }, { at: 14, pos: [0.4, 1.2, 11.5], look: [0, 0.2, 0], span: 9.5 }]),
      shots: [{ at: 0.6, key: 'scale:2,2,5', dur: 3.4, stagger: 0.3 }],
    },
    {
      id: 'pool', dur: 18, title: 'Not every system has one',
      beats: [
        { at: 0.4, say: 'Here the theorems mirror the true sums, so counting decides.' },
        { at: 5.6, say: 'The MIU game needed a cleverer count, of I modulo three.' },
        { at: 11.0, say: 'Later we meet systems where no count, and no test, can ever decide.' },
      ],
      camera: ph([0.9, 1.7, 0], 6.2, [{ at: 4, pos: [0, 1.4, 11], look: [0, 1.0, 0], span: 8 }, { at: 18, pos: [0.4, 1.5, 11], look: [0, 1.0, 0], span: 8 }]),
      shots: [{ at: 0.4, key: 'shore', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 10.2, key: 'shore:false', dur: 2.2, stagger: 0.3 }],
    },
  ],
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Decidability (logic), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Decidability_(logic)',
  note: 'A deep dive of episode 2. Captions are original; every balance and sum is computed by the pq-system.',
});
const PARTS = new Set(['string', 'scale', 'tip', 'pool']);
export const CAST = Object.freeze(PALETTES.meaning.cast.filter((c) => PARTS.has(c.scene)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
