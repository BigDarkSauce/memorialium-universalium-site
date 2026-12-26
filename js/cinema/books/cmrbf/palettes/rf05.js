// rf05 · Simulating change: Euler, Runge-Kutta and the stable step: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf05-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf05', 'A solution is built from steps, and each step can drift or overcorrect.',
  'stones laid by compass on a sand slope, a worker overcorrecting a cistern, a canal basin with a giant sluice, a surveyor\'s three instruments', [
    G('Earth', A('stepping stones', 'one Euler stride along the slope'), A('sand dune', 'the slope the strides follow')),
    G('Tools', A('compass', 'samples the slope at one point'), A('plumb line', 'an independent check of the vertical'), A('spirit level', 'a check that nothing drifts'), A('measuring chain', 'step halving measured against the answer'), A('scoop', 'a fixed-size step taken at once')),
    G('Water', A('cistern', 'a level the worker keeps overcorrecting'), A('bucket', 'a correction too large for the step'), A('canal', 'a slow basin beside a fast gate'), A('sluice gate', 'the stiff fast part of the system')),
    G('Fire', A('fuse cord', 'a burn too quick to follow stride by stride'), A('lantern', 'the light that marks the true path')),
  ], [
    C('Euler', 'stepping stones', 'stone', 'rf05:stones',
      ['Euler', 'stones laid by compass on a sand slope', 'rf05.stones', 'The walker glances ahead to the next stone and is stopped: Euler looks only at the last stone.']),
    C('RK4', 'compass', 'brass', 'rf05:compasses',
      ['RK4', 'four brass compasses on one stride', 'rf05.compasses', 'The ghost stones are drawn dotted: the walker never stands there; and a caption notes the 16 holds only once the step is small enough.']),
    C('step stability', 'bucket', 'water', 'rf05:bucket',
      ['step stability', 'a cistern overcorrected bucket by bucket', 'rf05.bucket', 'The true decay is drawn as a smooth chalk curve that never oscillates: the swings are the method\'s, not the law\'s.']),
    C('stiffness', 'sluice gate', 'iron', 'rf05d2:basin',
      ['stiffness', 'a canal basin with a giant iron sluice', 'rf05d2.basin', 'A caption: the implicit step is stable but not automatically accurate; with large steps it still smears fast transients.']),
    C('trust', 'plumb line', 'brass', 'rf05d3:instruments',
      ['trust', 'a surveyor\'s plumb line, spirit level and chain', 'rf05d3.instruments', 'A caption: agreement among checks shows the code solves the model; it says nothing about whether the model is the brain.']),
  ]);
