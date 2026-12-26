// c11 · Seeing a changing world: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c11-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c11', 'A boundary that sustains itself must also be erasable: gated dipoles across orientations rebound at offset and cut the old grouping.',
  'twin millraces set crosswise, the rested one surging when the other stops', [
    G('Water', A('millrace', 'a channel whose push habituates while it runs'), A('cistern', 'the store behind each channel, drained by use')),
    G('Fire', A('ember', 'a comet tail of embers behind a moving torch: persistence'), A('candle', 'its afterglow dimmed by a neighbour\'s lamp'), A('torch', 'a moving light whose trail is the question')),
    G('Fibres and blades', A('rope bridge', 'the grouping that must be cut when the world moves'), A('blade', 'a crosswise blade that springs up at offset')),
    G('Time', A('hourglass', 'eight hourglasses: eight measured properties of persistence'), A('metronome', 'a flash rate that sets how long the trail stays')),
    G('Mechanisms', A('seesaw', 'crosswise orientations opposed: one down, the other up'), A('ratchet', 'once released, the rested side clicks forward'), A('spring', 'stored push released the moment the load lifts')),
  ], [
    C('boundary reset by rebound', 'millrace', 'water', 'c11:crosswise',
      ['boundary reset by rebound', 'twin millraces with draining reservoirs, set crosswise', 'c11.crosswise', 'Caption: transmitters gate signals multiplicatively in synapses, and the orientation channels inhibit each other; the hydraulic push is a picture of that competition.']),
    C('perpendicular rebound cuts a grouping', 'blade', 'iron', 'c11:reset-blade',
      ['perpendicular rebound cuts a grouping', 'a rope bridge cut by a crosswise blade that springs up', 'c11.reset-blade', 'Caption: the boundary re-forms whenever input returns; cut ropes are only a picture of inhibition.']),
    C('persistence', 'ember', 'ember', 'c11:comet-tail',
      ['persistence', 'a comet tail of embers behind a moving torch', 'c11.comet-tail', 'Caption: neurons do not cool like embers; their boundaries persist by mutual excitation and are reset by active inhibition (clusters C and D).']),
    C('the eight properties', 'hourglass', 'sand', 'c11:eight-hourglasses',
      ['the eight properties', 'a gallery of eight hourglasses', 'c11.eight-hourglasses', 'Caption: the hourglasses are a catalogue; the mechanism is the reset circuit of clusters C and D.']),
  ]);
