// rf12 · Diffusion, filling-in and Turing patterns: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf12-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf12', 'Many random steps make a smooth law that erases detail, unless walls contain it or a fast inhibitor turns it into pattern.',
  'salt hopping on a board, ink in wet paper held by wax, ripples smoothing, campfires spacing themselves', [
    G('Earth', A('salt', 'grains hopping at random'), A('tile', 'one square a walker hops between'), A('sand ripples', 'modes that smooth at their own rates'), A('stepping stones', 'the fixed spacing a pattern keeps')),
    G('Water and ink', A('blotting paper', 'a wet medium in which ink spreads'), A('cup', 'one cell of the discrete equation'), A('pipe', 'a connection carrying flow between cups'), A('dike', 'a wax line holding ink in its compartment'), A('sprinkler', 'drops spreading outward from one point')),
    G('Fire', A('campfire', 'an activator that grows where it is'), A('smoke', 'a fast inhibitor spreading wider'), A('meadow', 'the field on which the fires space themselves')),
    G('Workshop', A('wax tablet', 'the boundary wax the ink cannot cross')),
  ], [
    C('random walkers', 'salt', 'salt', 'rf12:salt',
      ['random walkers', 'salt grains on a board of squares', 'rf12.salt', 'One grain marked in ink hops a crooked path: a single walk is not the smooth law; the law is about many.']),
    C('the diffusion equation', 'blotting paper', 'ink', 'rf12:ink',
      ['the diffusion equation', 'ink in wet blotting paper', 'rf12.ink', 'At r = 0.6 the alternating levels grow every step: the method, not the ink, is unstable.']),
    C('filling-in', 'dike', 'wax', 'rf12:wax',
      ['filling-in', 'ink held by wax lines', 'rf12.wax', 'Ink in paper dries and stops; the model\'s leak only balances sources: shown as a drip refilling the drops.']),
    C('modes and decay', 'sand ripples', 'sand', 'rf12d1:ripples',
      ['modes and decay', 'sand ripples smoothing under water', 'rf12d1.ripples', 'A plucked string swings back and forth while the ripples only shrink: diffusion has no overshoot.']),
    C('Turing spacing', 'campfire', 'fire', 'rf12d2:campfires',
      ['Turing spacing', 'campfires and smoke on a meadow', 'rf12d2.campfires', 'A chalk note: "the counts 3, 5, 12 are our run with a seeded scatter; another seed may shift a peak".']),
  ]);
