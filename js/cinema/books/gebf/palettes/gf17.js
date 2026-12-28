// gf17 · Fixed points, quines and Kleene's recursion theorem: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf17-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf17', 'Self-reference is built, never assumed: one template used twice, as code and as quoted data.',
  'a press that prints its own stencil into its own gap', [
    G('Workshop', A('printing press', 'sets the template and stamps its quotation into the gap'), A('rubber stamp', 'the quotation of a template'), A('gear', 'a combinator block that passes, drops or copies a shaft'), A('loom', 'a pattern card that weaves itself')),
    G('Paper and ink', A('punched card', 'a program read by a machine'), A('ledger', 'a table whose diagonal is read and shifted'), A('ink', 'the diagonal stripe')),
    G('Glass and light', A('mirror tunnel', 'the naive regress of a copy inside a copy'), A('photograph', 'a picture of the press holding its own print')),
    G('Air', A('weathervane', 'the contrary program that turns against a prediction'), A('wind', 'the input that sets the vane turning')),
    G('Mechanisms', A('clockwork', 'the head that runs a program given its own code')),
  ], [
    C('the template used twice', 'printing press', 'brass', 'gf17:press',
      ['the template used twice', 'a press that prints its own stencil into its own gap', 'gf17.press', 'A caption over the stamp: "the press copies by force; the quine is equal only because quoting is exact" and one deliberately mis-escaped letter shown in red where a press would not care.']),
    C('the regress', 'mirror tunnel', 'glass', 'gf17:regress',
      ['the regress', 'two facing mirrors and the copies they make', 'gf17.regress', 'The opening image only: a mirror tunnel never ends, while the constructed fixed point is finite and is built in two steps.']),
    C('s-m-n and the fixed point', 'punched card', 'wax', 'gf17:kleene',
      ['s-m-n and the fixed point', 'program cards: s writes an input onto a card, and two cards light the same lamps', 'gf17.kleene', 'The two programs\' texts are shown differing in highlighted places while a lamp row shows equal outputs: "equal behaviour, not equal text".']),
    C('the diagonal skeleton', 'ledger', 'stone', 'gf17:skeleton',
      ['the diagonal skeleton', 'a ledger with six diagonal stripes', 'gf17.skeleton', 'Over the ledger a note: "Kleene\'s and Gödel\'s rows are programs and sentences, not digits"; their cells switch from digits to tiny tape and type.']),
    C('combinators and the fixed-point combinator', 'gear', 'brass', 'gf17d1:gears',
      ['combinators and the fixed-point combinator', 'gear blocks that pass, drop or copy a shaft', 'gf17d1.gears', 'A counter beside S shows "copied: +1 shaft" in red: real gears could not make matter; a caption says duplication is free in logic, not in brass.']),
    C('programs that use their own code', 'loom', 'thread', 'gf17d2:loom',
      ['programs that use their own code', 'a loom weaving its own pattern card', 'gf17d2.loom', 'A caption on the cloth: "the loom only copies; deciding needs a contrary step", the vane lit in red when the forecaster is wrong every time.']),
  ]);
