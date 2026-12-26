// rf15 · Bayes' rule and signal detection: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf15-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf15', 'Belief is a share of a filtered pile; sensitivity is how far two heaps are apart, caution is where the wall stands.',
  'sand pours through an iron sieve; a glass wall slides through two salt heaps and a thread records its path', [
    G('Earth', A('sand', 'a population of cases'), A('salt', 'the noise heap and the signal heap'), A('gold', 'dust measuring the area under the curve')),
    G('Building', A('sieve', 'a test passing some of each kind'), A('jar', 'the evidence pile that is kept'), A('wall', 'the criterion slid between the heaps'), A('lens', 'attention magnifying the signal')),
    G('Tools', A('balance', 'priors and payoffs weighed together'), A('bell', 'one alarm with two possible causes'), A('rope', 'one of two ropes pulling the bell')),
    G('Fibre', A('thread', 'the ROC drawn as the wall moves'), A('quill', 'the pen recording each criterion')),
  ], [
    C('Bayes and base rates', 'sieve', 'iron', 'rf15:sieve',
      ['Bayes and base rates', 'pale and dark sand through an iron sieve', 'rf15.sieve', 'The second sieve is the same sieve again (correlated tests): grains that slipped once slip again, and the jar\'s share stops rising as the formula promised.']),
    C('the detection model', 'salt', 'salt', 'rf15:heaps',
      ['the detection model', 'two salt heaps and a glass wall', 'rf15.heaps', 'The tinted heap is spread twice as wide: computing d\' at two wall positions gives two different numbers, so the equal-variance d\' is no longer one property.']),
    C('the ROC', 'thread', 'thread', 'rf15:thread',
      ['the ROC', 'a thread drawn by the moving wall', 'rf15.thread', 'Two threads from two different detectors cross: neither is better at every criterion, so one area cannot rank them for every use.']),
    C('the ideal criterion', 'balance', 'brass', 'rf15d1:balance',
      ['the ideal criterion', 'a brass balance with a sliding fulcrum', 'rf15d1.balance', 'Evidence stones that do not add (two dependent cues) are put on one pan: the balance double-counts and tips too far.']),
    C('attention against bias', 'lens', 'glass', 'rf15d2:lens',
      ['attention against bias', 'a lens over the tinted heap', 'rf15d2.lens', 'The lens is shown magnifying the pale heap too, and d\' does not change: gain on everything is not attention.']),
  ]);
