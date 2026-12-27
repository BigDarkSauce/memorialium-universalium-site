/**
 * Episode 3, deep dive 2: "Primes, written out" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It
 * branches from the scene "primes", where the episode tells the P-system in one sentence, and writes the system out: the
 * DND axiom and rule, the DF ladder that only ever climbs, and the derivation of P----- line by line, every line a
 * theorem (js/core/geb/figure-cinema.js derivePrime, checked by figure.df). Scene ids net and primes reuse episode 3.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep03-film.js';
import { RAW as EP, CAST as EP_CAST, phoned } from './ep03-play.js';
import { PROOFS as ALL } from './ep03-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const WRITE = (x = 0.2, z = 10.6, y = 0.6) => ({ pos: [x, y, z], look: [0, 0.6, 0], span: 10.5 });

export const PLAY = Object.freeze(phoned({
  id: 'ep03d2',
  title: 'Primes, written out',
  scenes: [
    from('net', [
      { at: 0.4, say: 'The C-system catches the composites in its net.' },
      { at: 4.2, say: 'Its theorems come from products: three times four makes twelve.' },
      { at: 7.8, say: 'A prime is what the net never catches.' },
      { at: 12.6, say: 'Now build the primes positively, from rules of their own.' },
      { at: 17.4, say: 'Start with a new idea: does not divide.' },
    ]),
    {
      id: 'dnd', dur: 18, title: 'Does not divide',
      beats: [
        { at: 0.4, say: 'Axiom: x y DND x. Two hyphens do not divide one.' },
        { at: 5.6, say: 'Rule: if x DND y, then x DND x y. Add x to y.' },
        { at: 11.0, say: 'From --DND- the rule climbs to --DND-----: two does not divide five.' },
      ],
      camera: [{ at: 4, ...WRITE() }, { at: 18, ...WRITE(1.2, 10.8, 0.5) }],
      shots: [{ at: 0.4, key: 'deriv:dnd', dur: 3.0, stagger: 0.5, lift: 0.6 }],
      phone: [[0, [0.7, 2.0, 0], 6.8]],
    },
    {
      id: 'climb', dur: 22, title: 'The ladder',
      beats: [
        { at: 0.4, say: 'z DF x: no number from two up to x divides z.' },
        { at: 5.8, say: 'Each rung needs one more DND theorem: 3 does not divide 5, then 4.' },
        { at: 11.6, say: 'At z less one the ladder ends, and P----- is a theorem.' },
        { at: 16.6, say: 'Only upward, never back: that is why primes can be listed.' },
      ],
      camera: [{ at: 4, ...WRITE(1.0, 11.2, 0.4) }, { at: 22, ...WRITE(0.6, 11.0, 0.4) }],
      shots: [{ at: 0.4, key: 'deriv:climb', dur: 3.0, stagger: 0.5, lift: 0.6 }],
      phone: [[0, [0.7, 1.3, 0], 6.8]],
    },
    from('primes', [
      { at: 0.4, say: 'The same climb, made visible: seven beads in rows.' },
      { at: 5.6, say: 'Two, three, four, five, six: each leaves a bead over.' },
      { at: 11.8, say: 'So seven is divisor-free up to six: P-------.' },
      { at: 17.6, say: 'Every prime gets its theorem: a figure, not just a hole.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Formal system and Prime number, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Formal_system',
  note: 'A deep dive of episode 3. Captions are original; every DND, DF and P theorem on screen is derived by the rules.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  EP_CAST.find((c) => c.scene === 'net'),
  EP_CAST.find((c) => c.scene === 'primes'),
  part('does not divide, written positively', 'stencil', 'shadow', 'dnd',
    'the DND theorems are exactly the pairs where x does not divide y', 'a stencil makes the cut-away part into the picture',
    'figure.dnd', 'a stencil is cut once; the DND theorems are made one rule at a time and never end'),
  part('the climb that never turns back', 'sand', 'sand', 'climb',
    'z DF x holds exactly when no number from 2 to x divides z, found by climbing upward', 'footprints in sand, set down one after another, always forward',
    'figure.df', 'footprints can wander back; the DF rules only ever add one to x'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
