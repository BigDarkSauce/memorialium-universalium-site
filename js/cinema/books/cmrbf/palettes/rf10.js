// rf10 · Bifurcations, thresholds and hysteresis: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf10-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf10', 'A slowly changing parameter reshapes the landscape a state slides on; qualitative change happens at computed points.',
  'a marble in honey on sand that the wind reshapes; a switch that snaps', [
    G('Earth', A('sand', 'the landscape a dial reshapes'), A('marble', 'the state on the line'), A('hourglass', 'a narrow neck where time stalls'), A('sand dune', 'a crest and a hollow that meet and vanish')),
    G('Thick liquids', A('honey', 'drag that forbids overshoot'), A('mercury', 'populations above or below a threshold')),
    G('Machines', A('light switch', 'a bistable snap that remembers'), A('spring', 'the force holding either position'), A('lamp', 'the state x, on or off'), A('dial', 'the slowly turned parameter')),
    G('Chalk and wire', A('chalk', 'unstable branches drawn dashed'), A('wire', 'the stable branches bent in metal'), A('wind', 'the slow change that reshapes the dunes')),
  ], [
    C('a flow on a line', 'marble', 'glass', 'rf10:trough',
      ['a flow on a line', 'a marble in honey in a sand trough', 'rf10.trough', 'A marble without honey overshoots the hollow and is struck through: first-order systems never overshoot.']),
    C('the three bifurcations', 'sand dune', 'sand', 'rf10:dunes',
      ['the three bifurcations', 'sand dunes reshaped by wind', 'rf10.dunes', 'A lopsided trough splits unevenly and one branch detaches: the imperfect pitchfork, shown as a crack in the symmetry.']),
    C('bistability and hysteresis', 'light switch', 'brass', 'rf10:switch',
      ['bistability and hysteresis', 'a spring-loaded light switch', 'rf10.switch', 'Below w = 4 the switch has no snap and the lamp dims smoothly: shown as a spring removed.']),
    C('a bottleneck', 'hourglass', 'glass', 'rf10d1:hourglass',
      ['a bottleneck', 'an hourglass with a narrowing neck', 'rf10d1.hourglass', 'A neck shut completely stops the sand forever, while the equation with r < 0 holds the state at a new fixed point: shown as two pebbles appearing in the neck.']),
    C('the quenching threshold', 'mercury', 'mercury', 'rf10d2:jars',
      ['the quenching threshold', 'mercury jars with a chalk drain line', 'rf10d2.jars', 'The chalk line is shown as drawn on the glass, not a property of mercury; the sand heaps are labelled "our toy profile" where the G-wave weights are a toy.']),
  ]);
