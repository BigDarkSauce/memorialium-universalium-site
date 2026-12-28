// rf25 · Sound, the cochlea and pitch: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf25-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf25', 'Hearing analyses sound into frequencies by mechanics and finds pitch and place by matching.',
  'water waves, ringing strings and bells, pulses on rope', [
    G('Water', A('trough', 'a channel waves run along'), A('gauge', 'a level read on a log scale, in decibels'), A('echo chamber', 'reflections and the loss of level')),
    G('Fibre', A('harp', 'graded strings sorting frequencies'), A('drum skin', 'the eardrum taking the pressure'), A('rope bridge', 'a delay line where pulses meet')),
    G('Brass', A('bell', 'one harmonic ringing'), A('comb', 'a sieve of harmonic teeth'), A('tuning fork', 'a pure tone'), A('organ pipe', 'a fundamental with its harmonics'), A('ratchet', 'a wheel that turns one way only'), A('metronome', 'a beat that keeps the envelope\'s rate')),
    G('Stone', A('plate', 'a head cut in stone, seen from above'), A('ladder', 'rungs a factor of ten apart'), A('slate', 'chalk marks compared side by side')),
    G('Fire', A('lantern', 'a coincidence detector lit where pulses meet'), A('water', 'the medium the paddle sets moving')),
  ], [
    C('waves and levels', 'trough', 'water', 'rf25:trough',
      ['waves and levels', 'a long trough with a paddle and a log gauge', 'rf25.trough', 'A chalk note: real sound pushes air along the direction of travel; the trough\'s waves move up and down.']),
    C('the cochlea', 'harp', 'thread', 'rf25:harp',
      ['the cochlea', 'a harp of graded strings in a tapering channel', 'rf25.harp', 'The strings are shown merging into a single sheet: the real membrane is continuous and amplifies itself.']),
    C('pitch', 'comb', 'brass', 'rf25:comb',
      ['pitch', 'a brass comb sieve over bells', 'rf25.comb', 'A brass comb\'s teeth are sharp and equal; the sieve\'s are blurred by a tolerance, weighted by 1/√n, and spaced on a log scale.']),
    C('locating sound', 'rope bridge', 'thread', 'rf25d1:bridge',
      ['locating sound', 'a rope bridge with meeting pulses and lanterns', 'rf25d1.bridge', 'A chalk note: in mammals the evidence for such a ladder is disputed; the bridge is a model.']),
    C('streams', 'bell', 'brass', 'rf25d2:combs',
      ['streams', 'two combs over shared bells', 'rf25d2.combs', 'A chalk note: the real ear also groups by onset and location, which combs ignore.']),
  ]);
