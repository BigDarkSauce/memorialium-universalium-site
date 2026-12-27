// rf13 · Competition: shunting, normalisation and winner-take-all: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf13-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf13', 'A shared budget keeps ratios; the signal\'s shape decides what is stored.',
  'mercury columns on one tray, valves of three shapes, a chalk drain line', [
    G('Thick liquids', A('mercury', 'activity shared among cells'), A('jar', 'one cell with a finite brim'), A('tray', 'the shared surround'), A('valve', 'a signal function shaping self-feeding'), A('drain', 'the quenching line below which activity empties')),
    G('Building', A('theatre seats', 'finitely many sites to be filled'), A('door', 'excitation and inhibition entering')),
    G('Instruments', A('balance', 'a tie tipped by a single grain'), A('sand', 'the grain that tips a tie')),
    G('Market', A('market stall', 'a firm competing for buyers'), A('chalk board', 'the one price everyone reads'), A('chalk', 'the drain line drawn on the jars')),
    G('Fire', A('bonfire', 'competitors that feed on each other in a circle and never settle')),
  ], [
    C('the dilemma', 'jar', 'glass', 'rf13:brim',
      ['the dilemma', 'jars filling to the brim', 'rf13.brim', 'Additive values go negative and are drawn below the tray as impossible columns, crossed through.']),
    C('normalisation', 'tray', 'mercury', 'rf13:tray',
      ['normalisation', 'mercury jars on one tray', 'rf13.tray', 'The tray is shown as gravity\'s doing; a chalk note says the model\'s balance is multiplicative inhibition, not weight.']),
    C('the shunting derivation', 'theatre seats', 'stone', 'rf13:tray',
      ['the shunting derivation', 'theatre seats filled through two doors', 'rf13.tray-seats', 'People pick their seats and arrive in bunches, while the law\'s sites fill at a rate set only by how many are free: a note beside the door says so.']),
    C('the signal function decides', 'valve', 'brass', 'rf13:valves',
      ['the signal function decides', 'self-feeding jars with shaped valves', 'rf13.valves', 'With linear valves a speck of noise in a jar is stored as faithfully as the signal: marked in red chalk.']),
    C('the quenching threshold and ties', 'balance', 'sand', 'rf13:threshold',
      ['the quenching threshold and ties', 'jars with a drain line; a balance tipped by a grain', 'rf13.threshold', 'The balance shows the equal state as an unstable perch: a breath tips it, as rounding would in the model.']),
    C('competitive markets', 'market stall', 'chalk', 'rf13d1:stalls',
      ['competitive markets', 'market stalls under one chalk price board', 'rf13d1.stalls', 'A note: "costs and demand are our toy; real markets are not ABC systems in general".']),
  ]);
