// gf08 · Predicate logic: languages, structures and truth: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf08-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf08', 'A first-order sentence is a route through a domain, checked house by house.',
  'brass type set on a stick, threads tied to pegs, a lantern walking a village', [
    G('Tools and type', A('type case', 'two drawers: names for things and claims about them'), A('composing stick', 'a formula growing symbol by symbol'), A('peg', 'a quantifier that variables are tied to')),
    G('Fibres', A('thread', 'a binding link from a quantifier to its variable'), A('net', 'a set of sentences cast over every structure'), A('knot', 'a captured variable tied to the wrong peg')),
    G('Fire and light', A('lantern', 'evaluating a sentence house by house'), A('window', 'a witness lit for an existential claim')),
    G('Building', A('wall', 'one element of the domain, a house of stone'), A('lock', 'a sentence whose quantifier order matters'), A('key', 'a choice of witness that depends on what came first'), A('corridor', 'the order in which quantifiers are walked')),
    G('Water', A('school of fish', 'a model the net catches or lets slip')),
  ], [
    C('terms and formulas', 'type case', 'brass', 'gf08:alphabet',
      ['terms and formulas', 'a type case with two drawers, names and claims', 'gf08.alphabet', 'A counter beside the case shows "terms: 1, 2, 3, ... no end" ticking past the case\'s 20 compartments, with the caption "the case is finite; the language is not".']),
    C('binding', 'thread', 'thread', 'gf08:capture',
      ['binding', 'threads tied from pegs to the variables they bind', 'gf08.capture', 'A small sign "names, not threads": the same formula rewritten with all bound names changed, threads unchanged, value unchanged, showing only the pattern of links matters.']),
    C('truth in a structure', 'lantern', 'fire', 'gf08:village',
      ['truth in a structure', 'a lantern walking a village house by house', 'gf08.village', 'At the road the walk is shown speeding up and never arriving, with the caption "truth here is defined, not walked: no finite check decides it".']),
    C('quantifier order', 'lock', 'iron', 'gf08:corridor',
      ['quantifier order', 'a corridor of locks and keys chosen in order', 'gf08.corridor', 'A plaque: "the corridor is any relation"; the locks fade to bare dots and arrows while the verdicts stay the same.']),
    C('the limits of expression', 'net', 'thread', 'gf08d1:net',
      ['the limits of expression', 'a net that cannot catch only the finite structures', 'gf08d1.net', 'A card beside the net: "why the shoal gets in is proved later in the palace, by compactness"; the net freezes until then.']),
  ]);
