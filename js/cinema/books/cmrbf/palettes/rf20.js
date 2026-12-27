// rf20 · Synapses, transmitters, habituation and the gated dipole: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf20-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf20', 'A signal is multiplied by a store it uses up.',
  'seeds dropping from pods, a cistern turning a wheel and sinking, two cisterns turning one axle', [
    G('Plants', A('seed pod', 'a quantum released by chance'), A('branch', 'the terminal holding many pods'), A('wind', 'gusts that make release random')),
    G('Water', A('cistern', 'a transmitter store refilled slowly'), A('spring', 'the slow refill'), A('water wheel', 'a signal multiplied by the store'), A('yoke', 'two cisterns joined in opposition'), A('weir', 'the threshold for output'), A('tap', 'a second tap that changes nothing'), A('dam', 'the tonic arousal level held behind')),
    G('Air', A('bell', 'a response weakening with use'), A('hammer', 'the tiring repeated input')),
    G('House', A('pail', 'a store drawn down by each use'), A('valve', 'a slow common control turned by hand'), A('dial', 'a needle reading the net push')),
    G('Board', A('chalk', 'marks where a picture and the mathematics part')),
  ], [
    C('release', 'seed pod', 'leaf', 'rf20:pods',
      ['release', 'seed pods on a branch shaken by gusts', 'rf20.pods', 'A chalk note: real sites interact and refill on their own clock, so the binomial is a first model, not the whole story.']),
    C('the transmitter gate', 'water wheel', 'water', 'rf20:wheel',
      ['the transmitter gate', 'a cistern turning a water wheel', 'rf20.wheel', 'A chalk curve beside the cistern shows real outflow growing with the square root of depth: the law y S is a model of use in proportion to supply, not of hydraulics.']),
    C('habituation as a computation', 'tap', 'iron', 'rf20d1:bursts',
      ['habituation as a computation', 'the wheel with a second, useless tap', 'rf20d1.bursts', 'The output trace is overlaid with the true derivative of the input; they disagree on the slow ramp: a chalk cross marks where the gate is not a derivative.']),
    C('the gated dipole', 'yoke', 'wood', 'rf20:twins',
      ['the gated dipole', 'twin cisterns on one axle', 'rf20.twins', 'With the cisterns replaced by open pipes (no store) the axle never swings back; and a chalk note says real opponent cells compete by inhibition, not by a shared axle.']),
    C('novelty and the Inverted U', 'weir', 'stone', 'rf20:flood',
      ['novelty and the Inverted U', 'a flood on the common pipe and stone weirs', 'rf20.flood', 'A chalk note beside the dial: arousal in the brain is carried by modulators acting on gains, not by more water of the same kind.']),
  ]);
