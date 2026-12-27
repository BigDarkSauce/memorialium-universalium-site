/**
 * Episode 3, deep dive 1: "The diagonal" (a sublesson; docs/rebuild/cinema/03-BUILDER.md, "Deep dives"). It branches
 * from the scene "both", where the episode only says that some listable sets have a ground no machine can list, and
 * shows the trick behind that claim: list every sieve in a table, flip the table's diagonal, and the flipped set is in no
 * row. Built on episode 3's own sets (scene ids sieve and list reuse its shots, labels and bodies), with two new scenes.
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep03-film.js';
import { RAW as EP, CAST as EP_CAST, phoned } from './ep03-play.js';
import { PROOFS as ALL } from './ep03-rigor.js';

const from = (id, beats) => ({ ...EP.scenes.find((s) => s.id === id), beats });
const TABLE = (x = 0.2, z = 10.4, y = 0.4) => ({ pos: [x, y, z], look: [-0.4, 0.3, 0], span: 9.5 });

// phone: the table whole, with its row names on the left and the flipped row below
const PH_TABLE = [[-0.8, 0.4, 0], 7.2];

export const PLAY = Object.freeze(phoned({
  id: 'ep03d1',
  title: 'The diagonal',
  scenes: [
    from('sieve', [
      { at: 0.4, say: 'A sieve answers yes or no for every string.' },
      { at: 4.0, say: 'So the set a sieve decides has a ground that is a figure too.' },
      { at: 8.2, say: 'Could one list of sieves catch every set a machine can list?' },
      { at: 12.6, say: 'Here is why no list of sieves can ever be complete.' },
    ]),
    {
      id: 'table', dur: 18, title: 'A table of sieves',
      beats: [
        { at: 0.4, say: 'Write the sieves in rows, the numbers in columns.' },
        { at: 5.2, say: 'A light in a cell: that row\'s sieve lets that number through.' },
        { at: 10.6, say: 'Every sieve on the list is one row of this table.', concept: 'diagonal argument' },
      ],
      camera: [{ at: 5, ...TABLE(0.6, 11, 0.6) }, { at: 18, ...TABLE(0.2, 10.4, 0.4) }],
      shots: [{ at: 0.4, key: 'diag:table', dur: 3.2, stagger: 0.6, lift: 0.8 }],
      phone: [[0, ...PH_TABLE]],
    },
    {
      id: 'flip', dur: 22, title: 'Flip the diagonal',
      beats: [
        { at: 0.4, say: 'Walk down the diagonal: row 0 at 0, row 1 at 1, onward.' },
        { at: 5.6, say: 'Flip each cell you pass, and write the flips as one new row.' },
        { at: 11.0, say: 'The new row differs from row n at number n, for every n.' },
        { at: 16.4, say: 'So it is no row at all: no list of sieves is complete.' },
      ],
      camera: [{ at: 4, ...TABLE(0, 10.8, 0.2) }, { at: 22, ...TABLE(0.4, 10.6, 0.1) }],
      shots: [{ at: 0.4, key: 'diag:flip', dur: 3.0, stagger: 0.4, lift: 0.4 }],
      phone: [[0, ...PH_TABLE]],
    },
    from('list', [
      { at: 0.4, say: 'Turn the trick on machines that list, and ask: does machine n list n?' },
      { at: 6.0, say: 'The yes answers can be listed: run every machine a little at a time.' },
      { at: 11.0, say: 'The flipped set, the no answers, can be listed by no machine.' },
      { at: 15.6, say: 'A listable set whose ground has no list: not recursive.' },
    ]),
  ],
}));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Cantor\'s diagonal argument and Halting problem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument',
  note: 'A deep dive of episode 3. Captions are original; the table, its diagonal and the flipped set are computed.',
});
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  EP_CAST.find((c) => c.scene === 'sieve'),
  EP_CAST.find((c) => c.scene === 'list'),
  part('a list of every sieve', 'net', 'thread', 'table',
    'each row of the table is one set, each cell one yes or no', 'a net of thread, each mesh holding a light or not',
    'figure.diagonal', 'a real net is finished; the list of sieves goes on without end, and only eight rows are drawn'),
  part('the diagonal, flipped', 'negative', 'light', 'flip',
    'flipping the diagonal makes a set that differs from every row at its own number', 'a negative turns each lit cell dark and each dark cell lit',
    'figure.diagonal', 'a negative flips every cell; the argument flips only the diagonal ones'),
]);
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))));
export const makeEpisode = ({ glyph, n } = {}) => filmOver({ glyph, n, play: PLAY, index: INDEX, credit: CREDIT });
