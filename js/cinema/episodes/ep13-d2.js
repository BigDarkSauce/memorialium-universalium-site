/**
 * Episode 13, deep dive 2: "Can arithmetic vouch for itself?" (a sublesson). It branches from the lock and follows the
 * chapter to Gödel's second theorem: "TNT is consistent" is a sentence of TNT (no proof of ~0=0); the first theorem, done
 * inside TNT, proves "if consistent, then G"; so a proof of consistency would give a proof of G, which has none; adding
 * consistency as an axiom only makes a stronger system with the same blind spot. The worlds are computed
 * (js/core/geb/incompleteness-cinema.js secondWorlds). Built on episode 13's sets.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep13-stand.js';
import { makeEpisode as filmOver } from './ep13-film.js';
import { CAST as EP_CAST } from './ep13-play.js';
import { PROOFS as ALL } from './ep13-rigor.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep13d2',
  title: 'Can arithmetic vouch for itself?',
  scenes: [
    {
      id: 'lock', dur: 16, title: 'A sentence about consistency',
      beats: [
        { at: 0.6, say: '"TNT is consistent" can be written in TNT: no proof of ~0=0.' },
        { at: 6.4, say: 'If TNT is consistent, it cannot prove that sentence.', concept: 'Gödel\'s second theorem' },
        { at: 11.4, say: 'This is Gödel\'s second theorem.' },
      ],
      camera: [{ at: 0, ...FRONT(12, 1.6, 0, -0.3), span: 8 }, { at: 16, ...FRONT(10, 1.0, -0.5, -0.3), span: 7 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'lock', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'iceberg', dur: 16, title: 'The first theorem, inside',
      beats: [
        { at: 0.4, say: 'TNT can retell the first theorem: if consistent, then G.' },
        { at: 6.0, say: 'A proof of consistency would hand over a proof of G.' },
        { at: 11.0, say: 'G has no proof, so consistency has none either.' },
      ],
      camera: [{ at: 3, pos: [0, 2.2, 11], look: [0, -0.9, 0], span: 8.5 }, { at: 16, pos: [1.4, 1.6, 10.6], look: [0, -1.0, 0], span: 8.5 }],
      shots: [{ at: 0.4, key: 'ice', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'well', dur: 14, title: 'True, and out of reach',
      beats: [
        { at: 0.4, say: 'Each proof can be checked: none proves ~0=0.' },
        { at: 6.0, say: 'Yet the sentence saying so lies below the reach of proof.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, -0.4), span: 7 }, { at: 14, ...FRONT(10.2, 1.4, 0.5, -0.6), span: 7 }],
      shots: [{ at: 0.4, key: 'well', dur: 3.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'patch', dur: 16, title: 'A stronger system',
      beats: [
        { at: 0.4, say: 'Add "TNT is consistent" as an axiom: a stronger system.' },
        { at: 5.8, say: 'It cannot vouch for itself either. Each patch needs another.' },
        { at: 11.2, say: 'No system of this kind certifies itself from inside.' },
      ],
      camera: [{ at: 3, ...FRONT(11.4, 0.2, 0, -0.7), span: 7.5 }, { at: 16, ...FRONT(11.0, 0.5, -0.4, -0.7), span: 7.5 }],
      shots: [{ at: 0.4, key: 'table:1', dur: 2.6, lift: 0.5, stagger: 0.4 }, { at: 8.4, key: 'table:2', dur: 2.6, lift: 0.5, stagger: 0.4 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  lock: [[0, [0.2, 0.5, -0.18], 7.85], [7.2, [1.2, -0.05, 0], 5.6]],
  iceberg: [[0, [-0.06, -0.07, -0.25], 8.5]],
  well: [[0, [0.07, 0.53, -0.06], 7], [6.8, [0.01, -0.5, 0.01], 7]],
  patch: [[0, [-0.04, 0.26, -0.09], 7.5]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems#Second_incompleteness_theorem',
  note: 'A deep dive of episode 13. Captions are original; the worlds of the argument are computed.',
});
const PARTS = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze(EP_CAST.filter((c) => PARTS.has(c.scene)).map((c) => (c.anchor === 'lock' ? Object.freeze({ ...c, stands: 'consistency, unprovable from inside', maps: Object.freeze([Object.freeze({ idea: 'a proof of "TNT is consistent" would unlock a proof of G, and no world allows it', thing: 'a lock no key on the ring opens' })]), proof: 'incompleteness.second' }) : c)));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
