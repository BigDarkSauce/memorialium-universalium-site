// c02 · The birth of brain theory and the equations of memory: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c02-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c02', 'Memory lives on three time scales, each a law: activities that flicker (STM), transmitters that tire (MTM) and weights that learn only when a gate opens (LTM).',
  'footprints that fade, cisterns that drain and refill, sand that settles only through an open sieve', [
    G('Water', A('delta', 'physics and psychology splitting from one source'), A('cistern', 'a transmitter store that drains with use and slowly refills'), A('tide', 'a world that changes while you learn'), A('tank', 'inflow valves that close as it fills: the shunting ceiling')),
    G('Granular', A('sand', 'a long-term trace shaped into a pile'), A('sieve', 'the gate: sand passes only while the sampling cell is active'), A('footprints', 'short-term traces that fade where they were pressed')),
    G('Acoustics', A('bell', 'items struck in order, then a long silence'), A('echo', 'a list heard again lingers and interferes')),
    G('Mechanisms', A('clockwork', 'a mechanism reconstructed from its chimes: the method'), A('domino', 'chains against blocks: what the functional stimulus is')),
    G('Fibres', A('loom', 'three threads, nonlinear, nonlocal, nonstationary, woven at once'), A('knot', 'an association tied in one direction, not the other')),
    G('Time', A('hourglass', 'three time scales: milliseconds, seconds, a lifetime')),
  ], [
    C('serial order and its global arrow of time', 'footprints', 'sand', 'c02:arrow-of-time',
      ['serial order and its global arrow of time', 'footprints in wet sand that fade', 'c02.arrow-of-time', 'A caption: STM traces also compete; the prints shrink slightly when a new one appears, marking competition.']),
    C('the bowed serial position curve', 'bell', 'brass', 'c02:bow',
      ['the bowed serial position curve', 'a row of bells struck in sequence with a long silence after', 'c02.bow', 'A caption: interference is learned confusion of associations, not acoustic beating; halos turn into tangled threads between bells.']),
    C('gated steepest descent learning', 'sieve', 'sand', 'c02d2:units-stm-2',
      ['gated steepest descent learning', 'a row of sand piles shaped through a sieve that opens on a signal', 'c02d2.sieve', 'A caption: targets are bounded by the cell\'s activity range; the moulds have a fixed ceiling line drawn across them.']),
    C('the MTM habituation law', 'cistern', 'water', 'c02d2:additive-shunting-3',
      ['the MTM habituation law', 'a stone cistern that refills slowly and is drained by the wheel it turns', 'c02d2.cistern', 'A cistern drains by volume; a transmitter is spent in proportion to signal times what is left.']),
    C('the three N\'s', 'loom', 'thread', 'c02:three-ns',
      ['the three N\'s', 'three tests at a dye-works', 'c02.three-ns', 'A caption: the brain does not compute an explicit average and divide; the meters are labels for what shunting networks achieve (later, ch02.P), with an arrow to that scene.']),
  ]);
