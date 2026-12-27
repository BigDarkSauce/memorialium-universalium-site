/**
 * Episode 14, deep dive 2: "From letters to life" (a sublesson). It branches from the genetic code and climbs the levels
 * the chapter lists: bases pair in the double strand; messenger RNA is read in codons, each matched by a transfer RNA whose
 * anticodon pairs with it and which carries the codon's amino acid (computed, js/core/geb/replication-cinema.js anticodon);
 * the chain folds, and its fold is its work; above that, traits are far from any single letter; and the whole loop
 * describes itself. Built on episode 14's sets (shot keys helix, rna, gene, fold, seed, mirror).
 */
import { build } from '../../core/cinema/timeline.js';
import { genetic } from '../../core/geb/index.js';
import { anticodon } from '../../core/geb/replication-cinema.js';
import { makeEpisode as filmOver } from './ep14-film.js';
import { CAST as EP_CAST } from './ep14-play.js';
import { PROOFS as ALL } from './ep14-rigor.js';
import { GENE } from './ep14-forms.js';
import { phonedPlay } from './ep14-stand.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
const FIRST = genetic.translate(genetic.mrnaOf(GENE)).codons[0];

export const RAW = Object.freeze({
  id: 'ep14d2',
  title: 'From letters to life',
  scenes: [
    {
      id: 'bases', dur: 14, title: 'Bases',
      beats: [
        { at: 0.6, say: 'The lowest level: bases, paired across two strands.' },
        { at: 6.0, say: 'At this level a gene is only a sequence of letters.' },
      ],
      camera: [{ at: 0, pos: [0.5, 2.6, 12], look: [0, 0.3, 0], span: 7.5 }, { at: 14, pos: [-1.5, 1.2, 9.8], look: [0, 0.3, 0], span: 7.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'helix', dur: 4.0, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'codons', dur: 20, title: 'Codons and their adapters',
      beats: [
        { at: 0.4, say: 'The messenger is read in codons, three bases each.' },
        { at: 5.6, say: `Each codon meets a transfer RNA: ${FIRST} pairs with its anticodon ${anticodon(FIRST)}.` },
        { at: 11.4, say: 'The tRNA carries the right amino acid. It is the code\'s adapter.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, 0.1), span: 7.8 }, { at: 20, ...FRONT(10.2, 0.9, -0.4, 0.1), span: 7.8 }],
      shots: [{ at: 0.4, key: 'rna', dur: 3.2, lift: 0.8, stagger: 0.6 }, { at: 9.2, key: 'gene', dur: 3.0, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'fold', dur: 14, title: 'Shape',
      beats: [
        { at: 0.4, say: 'The chain of amino acids folds. Its shape is a higher level.' },
        { at: 6.0, say: 'The same letters, read at this level, mean grip and cut.' },
      ],
      camera: [{ at: 3, pos: [2.2, 1.6, 9.4], look: [0, 0.4, 0], span: 7.5 }, { at: 14, pos: [-1.8, 1.2, 9.6], look: [0, 0.4, 0], span: 7.5 }],
      shots: [{ at: 0.4, key: 'fold', dur: 3.6, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'seed', dur: 14, title: 'Traits',
      beats: [
        { at: 0.4, say: 'Higher still: cells, tissues, a plant that bears seeds.' },
        { at: 6.0, say: 'No single letter there means "leaf". Meaning lives in levels.' },
      ],
      camera: [{ at: 3, ...FRONT(9.8, 0.6, 0.6, -0.2), span: 6.5 }, { at: 14, ...FRONT(10.4, 0.8, -0.4, -0.2), span: 7 }],
      shots: [{ at: 0.4, key: 'seed', dur: 4.0, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'mirror', dur: 14, title: 'The loop',
      beats: [
        { at: 0.4, say: 'And the top level builds the machines that copy the bottom.' },
        { at: 6.0, say: 'Levels that loop back: the shape of self-reference.' },
      ],
      camera: [{ at: 3, pos: [-2.2, 1.2, 9.6], look: [0, 0.2, -0.6], span: 7 }, { at: 14, pos: [2.2, 1.4, 9.4], look: [0, 0.2, -0.6], span: 7 }],
      shots: [{ at: 0.4, key: 'mirror', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  bases: [[0, [0.03, 1.3, -0.2], 7.5], [6.8, [0.05, -0.5, 0.09], 7.5]],
  codons: [[0, [-0.05, 1.09, -0.06], 7.8], [12.9, [-0.02, -0.71, 0.07], 7.24]],
  fold: [[0, [0.03, 1.4, -0.1], 7.5]],
  seed: [[0, [-0.07, 0.62, -0.09], 6.5], [6.8, [0, -0.35, 0.05], 6.88]],
  mirror: [[0, [0.05, 1.1, -0.72], 7], [6.8, [0.05, -0.28, -0.56], 7]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Transfer RNA and Genetic code, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Transfer_RNA',
  note: 'A deep dive of episode 14. Captions are original; codons and anticodons are computed from the standard genetic code.',
});
const byScene = { strand: 'bases', mirror: 'mirror', seed: 'seed' };
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  ...EP_CAST.filter((c) => byScene[c.scene]).map((c) => Object.freeze({ ...c, scene: byScene[c.scene] })),
  part('a codon and its tRNA', 'thread', 'thread', 'codons', 'each codon is matched by the anticodon that pairs with it, read the other way', 'a thread read one stitch at a time, each stitch with its partner', 'replication.trna', 'a thread has no adapters; a cell needs a tRNA for each amino acid to bridge the levels'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
