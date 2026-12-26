// c14 · The laminar cortex: its metaphor palette (docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (c14-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (the study's coverage map, docs/rebuild/cmrb-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('c14', 'One laminar circuit unifies development, learning, grouping and attention, because each layer satisfies one opposing constraint the others need.',
  'a loom whose frame is the same for every cloth', [
    G('Fibres', A('loom', 'one iron frame strung with different threads: one canonical circuit'), A('rope bridge', 'bipole grouping anchored from both banks')),
    G('Water and stone', A('aqueduct', 'locks that open only when the river below rises: top-down priming'), A('trough', 'water poured into a shared trough with spouts: shunting normalisation'), A('stepping stones', 'a path that lays its own mortar as it is walked')),
    G('Fire and wax', A('candle', 'candles on pedestals of melting wax: folded feedback'), A('wax', 'pedestals that sink under the weaker flames')),
    G('Light', A('lantern', 'a lamp with a switch and a dimmer: driving and modulating input'), A('frost', 'grouping that forms by itself on a window'), A('breath', 'attention that only warms the glass where it falls')),
    G('Architecture', A('staircase', 'the same six storeys repeated up a hierarchy'), A('window', 'the pane on which frost and breath meet')),
  ], [
    C('one canonical laminar circuit', 'loom', 'iron', 'c14:loom',
      ['one canonical laminar circuit', 'one cast-iron loom frame strung with different threads', 'c14.loom', 'A hand appears and re-strings a frame by itself as threads re-arrange without any weaver, with a caption that the cortex tunes its own wiring by learning, which no loom does.']),
    C('grouping versus attention', 'frost', 'ice', 'c14:frost-breath',
      ['grouping versus attention', 'frost on a window versus breath on a window', 'c14.frost-breath', 'A single frost seed is placed alone and the frost is stopped from spreading outward, captioned that grouping needs inducers on both sides, unlike real frost.']),
    C('bipole two-against-one', 'rope bridge', 'thread', 'c14:two-banks',
      ['bipole two-against-one', 'a rope bridge anchored from both banks', 'c14.two-banks', 'A third post off the line pulls at an angle and no bridge forms, and a caption notes that real bipole fields are graded and recurrent, with many overlapping spans rather than one rope.']),
    C('folded feedback choosing', 'candle', 'wax', 'c14:pedestals',
      ['folded feedback choosing', 'candles on pedestals of melting wax', 'c14.pedestals', 'Input changes and a softened pedestal re-forms, captioned that groupings are reversible, unlike melted wax; the winner\'s flame keeps a height that tracks its evidence rather than flaring to maximum.']),
    C('laminar attention paths', 'aqueduct', 'water', 'c14:aqueduct',
      ['laminar attention paths', 'a stepped aqueduct of locks that only open when the river below rises', 'c14.aqueduct', 'A caption marks that real priming effects weaken with distance in a way the author leaves open, shown by the water level dropping slightly at each step with a question mark.']),
  ]);
