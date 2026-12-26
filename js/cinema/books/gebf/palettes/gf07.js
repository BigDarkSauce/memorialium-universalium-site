// gf07 · Diagonals, paradoxes and levels: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf07-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf07', 'One move, a table indexed twice, its diagonal and a flip, yields a contradiction, a limit theorem or a fixed point.',
  'a shuttle crossing a loom, jars sorting onto shelves, lanterns that answer one another, type set twice', [
    G('Fibres', A('loom', 'the table: rows and columns indexed by the same things'), A('shuttle', 'the diagonal pass that reads row n at column n'), A('thread', 'one row of the table')),
    G('Glass and ink', A('jar', 'a set: what it holds is its membership'), A('scroll', 'a label slip naming a jar'), A('frame', 'a shelf level: a set holds only lower levels')),
    G('Fire', A('lantern', 'a sentence whose truth depends on another\'s'), A('flicker', 'a ring of sentences with no consistent value')),
    G('Mercury and brass', A('valve', 'the flip at the diagonal, the fixed-point form'), A('pipe', 'a glass channel carrying the flipped value'), A('quicksilver', 'a value that flows round a loop and settles or not')),
    G('Workshop', A('movable type', 'quotation: a phrase set as letters, not read'), A('composing stick', 'a phrase held up to be quoted'), A('printing press', 'quotation applied to itself')),
  ], [
    C('the diagonal pattern', 'loom', 'thread', 'gf07:loom',
      ['the diagonal pattern', 'a loom whose shuttle crosses the diagonal and flips every thread', 'gf07.loom', 'The grey colour that maps to itself is circled in red, captioned "a flip with a fixed point: the argument fails".']),
    C('Russell\'s set', 'jar', 'glass', 'gf07:jars',
      ['Russell\'s set', 'a jar asked whether it holds its own label', 'gf07.jars', 'A jar labelled "this sentence has five words" placed on the levels is refused although it is harmless, captioned "the cure by levels forbids harmless self-reference too".']),
    C('quotation', 'movable type', 'brass', 'gf07:press',
      ['quotation', 'movable type set twice in a composing stick', 'gf07.press', 'Beside the press, a photograph-in-photograph regress is attempted and stopped at three levels with "regress: what quotation avoids".']),
    C('the liar ring', 'lantern', 'fire', 'gf07d2:lanterns',
      ['the liar ring', 'lanterns that answer one another in a ring', 'gf07d2.lanterns', 'A caption "flicker stands for: no consistent labelling exists; nothing happens in time" sits beside the odd ring.']),
    C('the fixed-point form', 'valve', 'mercury', 'gf07d1:valve',
      ['the fixed-point form', 'glass channels of mercury and a brass valve', 'gf07d1.valve', 'A cup being stirred is shown and struck through: "not Brouwer: no continuity is used".']),
  ]);
