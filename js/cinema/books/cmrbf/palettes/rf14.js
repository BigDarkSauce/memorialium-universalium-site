// rf14 · Probability, distributions, the Gaussian and surprise: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf14-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf14', 'Probability is counting shares of a known space; sums of many independent effects pile into a bell; information is how many yes/no doors an outcome needs.',
  'salt streams through brass nails and settles into a bell', [
    G('Earth', A('die', 'one outcome of a roll'), A('tray', 'the sample space of all outcomes'), A('salt', 'trials falling at random'), A('corridor', 'a run of yes/no doors counting bits'), A('door', 'one yes-or-no question')),
    G('Building', A('picket fence', 'an event fencing off some outcomes'), A('funnel', 'the source of the trials'), A('chute', 'a channel the trials fall down')),
    G('Tools', A('balance', 'expectation as the balance point'), A('pegboard', 'independent left-or-right bounces')),
    G('Fire and air', A('lantern', 'a signal seen through noise'), A('fog', 'noise that averaging thins out'), A('wind', 'correlated noise averaging cannot remove')),
  ], [
    C('the sample space and events', 'tray', 'stone', 'rf14:tray',
      ['the sample space and events', 'a stone tray of dice fenced with wax', 'rf14.tray', 'A pair is shown loaded (one face heavier) and the grid redrawn with unequal sizes: the axioms still hold but counting pieces no longer gives probabilities.']),
    C('expectation and variance', 'balance', 'brass', 'rf14:beam',
      ['expectation and variance', 'a brass balance beam with stone weights', 'rf14.beam', 'Two weights are tied together by a thread (dependence) and the beams no longer add their swings: variance additivity fails; for the Cauchy beam the fulcrum never stops sliding.']),
    C('the central limit theorem', 'pegboard', 'salt', 'rf14:pegboard',
      ['the central limit theorem', 'salt through a pegboard of nails', 'rf14.pegboard', 'One row of nails is replaced by a trapdoor that sometimes drops grains far to one side (a heavy tail): the heap no longer converges to the outline.']),
    C('averaging away noise', 'lantern', 'fire', 'rf14d1:lanterns',
      ['averaging away noise', 'lanterns seen through fog', 'rf14d1.lanterns', 'The gust dims every lantern together and the blur does not shrink: correlated noise; a painted smear on the glass stays whatever the count (bias).']),
    C('surprise and entropy', 'corridor', 'stone', 'rf14d2:doors',
      ['surprise and entropy', 'a corridor of yes/no doors', 'rf14d2.doors', 'A room holding a message of great value is reached in one door because it is common: meaning and value are not measured by bits.']),
  ]);
