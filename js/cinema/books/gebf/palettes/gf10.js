// gf10 · First-order proof: completeness, compactness and strange models: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf10-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf10', 'Completeness turns syntax into a model; compactness turns the finiteness of proofs into a law about models.',
  'wax moulds and casts, a house built from its blueprint, a rope tied to finitely many hooks, a bead beyond the ruler', [
    G('Wax and iron', A('mould', 'a universal claim and the instances cast from it'), A('cast', 'one instance taken out of the mould'), A('ruler', 'the numerals marked one by one')),
    G('Earth', A('brick', 'a term of the model built from the words themselves'), A('chalk', 'the blueprint: the consistent set of sentences')),
    G('Fibres', A('rope', 'a derivation of a contradiction uses finitely many hooks'), A('net', 'the net of sentences cast again over models'), A('nail', 'one sentence of the set the rope is tied to')),
    G('Water and stone', A('water wheel', 'the mill that lists every validity in turn'), A('millstone', 'a step of the listing that never says no')),
    G('Gold', A('bead', 'a new constant beyond every numeral'), A('gold', 'the witness added for each existential claim')),
  ], [
    C('generalization', 'mould', 'wax', 'gf10:mould',
      ['generalization', 'a wax mould and the casts it gives', 'gf10.mould', 'The checker\'s verdict lamp beside the bench names the illegal line, captioned "the mark lives in the proof, not in the wax".']),
    C('the Henkin model', 'brick', 'stone', 'gf10:paper-house',
      ['the Henkin model', 'a house built of bricks named by its own blueprint', 'gf10.paper-house', 'A plaque counts the names "a, c, c′, ... (countably many)" and notes that names proved equal are one brick: the house is names glued by proof, not a pile of stones.']),
    C('compactness', 'rope', 'thread', 'gf10:compact',
      ['compactness', 'a rope tied to finitely many hooks', 'gf10.compact', 'A caption: "compactness can be proved without proofs (ultraproducts); the rope is one route, not the only one".']),
    C('a nonstandard number', 'bead', 'gold', 'gf10:ruler',
      ['a nonstandard number', 'a gold bead beyond every mark of an iron ruler', 'gf10.ruler', 'A bridge into the hold: the ruler is finite and drawn, while the numerals go on for ever and the bead sits past all of them.']),
    C('the enumeration of validities', 'water wheel', 'water', 'gf10d2:mill',
      ['the enumeration of validities', 'a mill printing every valid sentence onto a tape', 'gf10d2.mill', 'A three-row slate at the end (validity, PA, truth) with ticks and crosses, and "proved later in the palace" written under the "not decidable" crosses.']),
  ]);
