// gf20 · The diagonal lemma and the first incompleteness theorem: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf20-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf20', 'The fixed point done in arithmetic: a claim about a code becomes a claim about itself.',
  'a photograph of a hand holding that photograph, built by inserting the print into a slot', [
    G('Light and glass', A('photograph', 'the diagonal construction: a sentence about its own code'), A('camera', 'the box that makes the print of itself'), A('lantern', 'the liar turned into Tarski\'s theorem')),
    G('Brass and stone', A('balance', 'the two halves of the first theorem'), A('running track', 'Rosser\'s race of proofs against refutations'), A('milestone', 'a numbered post on the track')),
    G('Building', A('ladder', 'a theory extended again and again, still incomplete'), A('table', 'a hypothesis the theorem stands on'), A('frame', 'the slot the print is inserted into')),
    G('Shadow', A('shadow', 'the true sentence the theory cannot reach'), A('mirror', 'a sentence that speaks of itself')),
    G('Fire', A('flame', 'a sentence that is true but cannot be lit by a proof')),
  ], [
    C('the diagonal lemma', 'photograph', 'light', 'gf20:photo',
      ['the diagonal lemma', 'a photograph of a hand holding that photograph', 'gf20.photo', 'A caption: "G is not its own code; it is provably equivalent to a claim about its code", with an "↔" glyph between photograph and frame.']),
    C('the two halves', 'balance', 'brass', 'gf20:balance',
      ['the two halves', 'a balance with two pans', 'gf20.balance', 'For the right pan a caption: "this side needs ω-consistency, not only balance".']),
    C('Rosser\'s trick', 'running track', 'stone', 'gf20d1:track',
      ['Rosser\'s trick', 'a running track with numbered posts', 'gf20d1.track', 'A caption: "posts are code sizes, not seconds".']),
    C('Tarski\'s theorem', 'lantern', 'fire', 'gf20d2:lantern',
      ['Tarski\'s theorem', 'a lantern that cannot light its own truth', 'gf20d2.lantern', 'A caption: "in natural language this flickers; in arithmetic it proves no sensor exists".']),
    C('essential incompleteness and the hypotheses', 'ladder', 'root', 'gf20:ladder',
      ['essential incompleteness and the hypotheses', 'a ladder whose top keeps a gap, and four tables each missing a leg', 'gf20.ladder', 'A caption: "the ladder is not climbed in time; the whole ω-ladder is still one theory with its own gap".']),
  ]);
