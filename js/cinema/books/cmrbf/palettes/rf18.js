// rf18 · The membrane: ions, potentials and the membrane equation: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf18-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf18', 'The voltage is the level of a leaky tank, pulled by every open channel toward that channel\'s own level.',
  'water rising in stone cisterns, marbles stopping on a tilting tray, a bar hung on springs', [
    G('Water', A('cistern', 'a leaky tank of charge'), A('tap', 'the injected current flowing in'), A('drain', 'a shunting leak whose pipe ends at rest'), A('reservoir', 'a source held at one ion\'s reversal level'), A('cork', 'a stopper closing one channel')),
    G('Earth', A('marble', 'an ion crossing a gate'), A('tray', 'the tilting balance of the ions'), A('salt', 'ions on each side of the sheet')),
    G('Workshop', A('spring', 'the pull toward one reversal potential'), A('battery', 'a fixed driving potential for one ion'), A('ruler', 'the scale in millivolts')),
    G('Mercury', A('mercury', 'activities of the shunting network'), A('jar', 'one cell bounded by floor and ceiling')),
  ], [
    C('the RC membrane', 'cistern', 'water', 'rf18:cistern',
      ['the RC membrane', 'a cistern with a tap and a leak hole', 'rf18.cistern', 'A sheet of glass slides between the two salt heaps: the charge sits on two faces of a thin sheet, not in the bulk, a dotted outline marks what the cistern cannot show.']),
    C('the Nernst balance', 'tray', 'glass', 'rf18:tray',
      ['the Nernst balance', 'a tray of glass marbles tilting as they cross a gate', 'rf18.tray', 'A counter beside the tray shows how few marbles crossed compared with those left: a chalk note says real crossings are about one in a hundred thousand, far fewer than drawn.']),
    C('the resting compromise', 'spring', 'brass', 'rf18d1:springs',
      ['the resting compromise', 'a brass bar on iron springs', 'rf18d1.springs', 'Beside the bar a small curve shows GHK and the linear average differing by a few millivolts: the springs average linearly, the real law inside a logarithm.']),
    C('shunting against hyperpolarising inhibition', 'drain', 'stone', 'rf18:drain',
      ['shunting against hyperpolarising inhibition', 'a cistern with a drain at rest level', 'rf18.drain', 'A dotted outline of a far-away drain on a long trough shows that real shunting depends on where the synapse sits on the dendrite, which one cistern cannot show.']),
    C('the shunting network', 'mercury', 'mercury', 'rf18:columns',
      ['the shunting network', 'mercury jars on one tray', 'rf18.columns', 'A chalk note under the tray: the total is not conserved like a fluid; it grows toward B as the input grows, shown by a thin rising line.']),
  ]);
