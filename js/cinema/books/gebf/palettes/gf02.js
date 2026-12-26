// gf02 · Induction, recursion and well-founded descent: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf02-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf02', 'A property spreads from a first case along every step, or a descent must hit the floor.',
  'stones moved one by one, dominoes toppling, a walker forced to stop on a stone floor', [
    G('Earth', A('cairn', 'a numeral built from zero by adding one stone'), A('floor', 'the least element every descent must reach'), A('staircase', 'a descent that goes down one step at a time'), A('pebble', 'one successor step: one more stone')),
    G('Tools', A('domino', 'the step: each falling stone topples the next'), A('hourglass', 'a termination measure that can only run down'), A('counter', 'a recursion argument stepping towards zero')),
    G('Home', A('nesting dolls', 'structure built by rules, opened from the outside in'), A('onion', 'layers that peel down to a core')),
    G('Water', A('well', 'a bottomless shaft where descent never ends'), A('spring', 'a definition that calls itself and still flows')),
    G('Granular', A('sand', 'grains counted down by a measure that must stop')),
  ], [
    C('numerals and recursive addition', 'cairn', 'stone', 'gf02:cairns',
      ['numerals and recursive addition', 'two cairns, stones moved one by one', 'gf02.cairns', 'A third cairn of "minus one" stones is struck out: the naturals have no stones below the ground; a caption says the stones are a picture of numerals, not of all numbers in nature.']),
    C('induction', 'domino', 'stone', 'gf02:dominoes',
      ['induction', 'a domino row pushed at its first stone', 'gf02.dominoes', 'The row continues past the horizon in dotted outline: no domino needs to fall for P(n) to hold; a caption stresses induction is a proof, not a process.']),
    C('well-ordering and descent', 'staircase', 'stone', 'gf02d1:floor',
      ['well-ordering and descent', 'a staircase down to a stone floor beside a bottomless shaft', 'gf02d1.floor', 'A plaque over the shaft: "integers: no least element"; the floor exists only for naturals.']),
    C('structural induction', 'nesting dolls', 'wax', 'gf02:dolls',
      ['structural induction', 'nesting dolls opened and closed like brackets', 'gf02.dolls', 'A doll that must close before it opens shatters as glass shards: an unbalanced prefix; a caption notes real dolls differ in size while brackets are identical.']),
    C('termination', 'hourglass', 'sand', 'gf02d2:hourglass',
      ['termination', 'two hourglasses whose sand runs down', 'gf02d2.hourglass', 'Above Q a chalk "open" plaque: no measure is known; the glass is a picture of a measure, and for Q no one knows that one exists.']),
  ]);
