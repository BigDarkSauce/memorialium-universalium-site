/**
 * Episode 11, deep dive 2: "The diagonal, worked through" (a sublesson). It branches from the loom scene and goes step by
 * step: every BlooP program is built from earlier ones, so all of them can be numbered and listed; the new row, row n's
 * value at n plus one, is computable and halts for every n; were it some row k, at place k it would have to be two
 * numbers at once; so BlooP does not reach every function that is computable and always halts (Ackermann's is another).
 * Built on episode 11's own sets; every value is computed (js/core/geb/bloop-cinema.js, loops.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { makeEpisode as filmOver } from './ep11-film.js';
import { CAST as ALL, FRAMES } from './ep11-play.js';
import { phonedPlay } from './ep11-stand.js';
import { PROOFS as RIGOR } from './ep11-rigor.js';
import { borrow } from './ep11-d1.js';

// phone frames: [arrives at, look, span]; borrowed scenes take the episode's (the supposed row, the loom's), on this film's camera path
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep11d2',
  title: 'The diagonal, worked through',
  scenes: [
    borrow('ladder', [
      { at: 0.4, say: 'Every BlooP program is a finite text, built from earlier ones.' },
      { at: 5.6, say: 'So they can all be numbered: shortest first, then alphabetically.' },
      { at: 10.6, say: 'Keep those with one input: Blue program 0, 1, 2, and so on.' },
      { at: 16.2, say: 'Each one halts on every input. Each fills one row.', concept: 'Blue programs' },
    ]),
    borrow('loom', [
      { at: 0.4, say: 'Row n lists Blue program n on inputs 0, 1, 2…' },
      { at: 5.8, say: 'Walk the diagonal: program n, at input n.' },
      { at: 11.0, say: 'Add one to each value. That is the new row.' },
      { at: 16.4, say: 'It always halts: find program n, run it, add one.' },
    ]),
    borrow('loom', [
      { at: 0.4, say: 'Suppose the new row were in the list, as some row k.' },
      { at: 5.8, say: 'At place k it would equal row k\'s value there.' },
      { at: 11.0, say: 'But it was made as that value plus one.' },
      { at: 16.4, say: 'No number is itself plus one. So it is no row.' },
    ], { id: 'self', as: 'loom', variant: 'self', title: 'Suppose it were a row' }),
    borrow('stairs', [
      { at: 0.4, say: 'So some computable function, always halting, escapes all BlooP programs.' },
      { at: 5.8, say: 'Bluediag is one. The Ackermann function is another.' },
      { at: 11.0, say: 'Halting on every input is not enough to be primitive recursive.' },
    ]),
    borrow('avalanche', [
      { at: 0.4, say: 'Ackermann\'s function outruns every staircase of bounded loops.' },
      { at: 5.6, say: 'A free loop computes it, keeping its own stack of tasks.' },
      { at: 10.6, say: 'Every value it is asked for, it reaches in the end.' },
      { at: 16.0, say: 'FlooP reaches further than BlooP, at the price of loops that may not end.' },
    ]),
  ],
}, { ...FRAMES, self: FRAMES.loom }));

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'BlooP and FlooP; Cantor\'s diagonal argument, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/w/index.php?title=BlooP_and_FlooP&oldid=1381736146',
  note: 'A deep dive of episode 11. Captions are original; every row and value is computed (js/core/geb/bloop-cinema.js).',
});
const SCENES = new Set(PLAY.scenes.map((s) => s.id));
export const CAST = Object.freeze([...ALL.filter((c) => SCENES.has(c.scene)),
  ...ALL.filter((c) => c.scene === 'loom').map((c) => Object.freeze({ ...c, scene: 'self', stands: 'the diagonal, supposed to be a row' }))].filter((c, i, a) => a.findIndex((d) => d.anchor === c.anchor) === i));
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(RIGOR).filter(([id]) => CAST.some((c) => c.proof === id))));

export const makeEpisode = ({ n } = {}) => filmOver({ n, play: PLAY, index: INDEX, credit: CREDIT });
