// gf15 · Turing machines and the Church-Turing thesis: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf15-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf15', 'A finite table acting locally on an unbounded record.',
  'a head that reads one square, writes, moves', [
    G('Tools', A('clockwork', 'a reading head taking one local step at a time'), A('music box', 'fixed hardware whose behaviour comes from data'), A('punched card', 'a program held as data the machine reads'), A('typewriter', 'writing one symbol on one square')),
    G('Fibre', A('loom', 'workshops weaving one pattern at different speeds'), A('thread', 'a track of the tape')),
    G('Water', A('river', 'one route of evidence among several'), A('spring', 'an independent definition of computable'), A('sea', 'the one class every definition reaches')),
    G('Organic', A('dam', 'most work by a stopping machine of given size'), A('timber', 'the ones a busy beaver leaves on the tape')),
    G('Paper', A('scroll', 'the unbounded record the head reads'), A('film reel', 'a computation recorded frame by frame')),
  ], [
    C('a Turing machine', 'clockwork', 'brass', 'gf15:tape',
      ['a Turing machine', 'a paper tape through a clockwork reading head', 'gf15.tape', 'At the tape\'s ends mist: caption "the tape is never used up, but at every step only finitely much is written".']),
    C('the universal machine', 'music box', 'brass', 'gf15:musicbox',
      ['the universal machine', 'a music box reading punched cards', 'gf15.musicbox', 'Caption: "a music box does not compute; the card is a table, not a tune".']),
    C('the Church-Turing thesis', 'river', 'water', 'gf15:rivers',
      ['the Church-Turing thesis', 'rivers from five springs into one sea', 'gf15.rivers', 'The shoreline is drawn dashed with caption "effective calculability: an idea, not a model; the thesis is that the sea fills it".']),
    C('robustness of the class', 'loom', 'thread', 'gf15d1:looms',
      ['robustness of the class', 'looms in different workshops weaving one pattern', 'gf15d1.looms', 'Caption: "faster is not more"; a fifth workshop labelled "hypercomputer" is drawn in outline and greyed as hypothetical.']),
    C('the busy beaver', 'dam', 'root', 'gf15d2:beavers',
      ['the busy beaver', 'beavers building dams beside a tape', 'gf15d2.beavers', 'Caption: "beavers choose; machines only follow tables"; the beaver figures turn into plain brass heads as the counts appear.']),
  ]);
