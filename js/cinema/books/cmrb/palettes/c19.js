// c19 · How prefrontal cortex works: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c19-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c19', 'Choosing well needs three numbers kept apart: how much an outcome is wanted now, how likely it is, and which earlier act earned it.',
  'a lock that opens only with two keys, in a hall of lotteries', [
    G('Tools', A('lock', 'opens only with two keys: object input and incentive'), A('railway', 'one map with three liveries: the prefrontal macrocircuit'), A('seesaw', 'two seesaws: two ways a mismatch can tip')),
    G('Organic', A('orchard', 'two foods, one sated: selective satiation'), A('leaf', 'the fruit left on the branch once appetite fades')),
    G('Water', A('sluice gate', 'gated working memory: stores only what is let in'), A('well', 'three wells and a tally of pebbles: availability'), A('sieve', 'what passes the gate is sifted before it is kept')),
    G('Glass and light', A('bead', 'bead strings on a jeweller\'s board: list chunks as plans'), A('lighthouse', 'a keeper with a description and a wall of windows: search'), A('lantern', 'the target lit once the search finds it')),
    G('Instruments', A('tally stick', 'notches counting how often a choice paid'), A('pebble', 'one pebble per win dropped in a well\'s tally')),
  ], [
    C('object-value choice', 'lock', 'brass', 'c19:lottery-lock',
      ['object-value choice', 'a two-key safe deposit lock in a lottery hall', 'c19.lottery-lock', 'Overlay of the numbers: product versus sum, and a note that real activities are continuous, not keys.']),
    C('two mismatch mechanisms', 'seesaw', 'wood', 'c19:two-seesaws',
      ['two mismatch mechanisms', 'two seesaws with leaking water pails', 'c19.two-seesaws', 'Chip with the computed outputs; seesaws and gravity are only an image of competing rates.']),
    C('list chunks become plans', 'bead', 'glass', 'c19:bead-strings',
      ['list chunks become plans', 'bead strings on a jeweller\'s board', 'c19.bead-strings', 'Chip: combs here are fixed shapes for clarity; real chunks are learned weights.']),
    C('gated DLPFC storage', 'sluice gate', 'water', 'c19:sluice-sieve',
      ['gated DLPFC storage', 'a sluice gate and a sieve at a reservoir', 'c19.sluice-sieve', 'Chip: order is kept by activity gradients (ch12), not by slots.']),
  ]);
