// gf01 · Formal systems: strings, rules and derivations: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf01-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf01', 'A formal system is a finite stock of letters and a few exact rules; everything else follows mechanically.',
  'brass sorts set in a stick and pressed line by line by a water mill', [
    G('Workshop', A('type case', 'the finite alphabet in a few compartments'), A('composing stick', 'a string held as one row of sorts'), A('stencil', 'a rule pattern with a slot for any string'), A('stamp', 'one application of one rule')),
    G('Water', A('millrace', 'the steady push that keeps rules applying'), A('water wheel', 'the mechanical engine of derivation, blind to meaning'), A('wax tablet', 'the derivation kept as a record, line under line')),
    G('Earth', A('cup', 'one of the three residues of the count mod 3'), A('pebble', 'the count of I moving between residues')),
    G('Fire', A('lantern', 'a yes answer arriving in finite time'), A('door', 'a question about one string, opened or never opened')),
    G('Optics', A('tracing paper', 'an interpretation laid over the strings mark by mark'), A('map', 'the domain an interpretation reads the strings into')),
  ], [
    C('the alphabet and its strings', 'type case', 'brass', 'gf01:sorts',
      ['the alphabet and its strings', 'a brass type case of three compartments and a composing stick', 'gf01.sorts', 'A second stencil tries to "read" the word and a crossed chalk mark appears: rules see shape only; a sort for the empty string is drawn as a dotted outline, since a real case has no such piece.']),
    C('a derivation', 'wax tablet', 'wax', 'gf01:mill',
      ['a derivation', 'a wax tablet pressed line by line by the mill', 'gf01.mill', 'Two strips from different paths end in the same line; a caption notes that the mill has no clock in logic: a theorem is any strip that could exist, not one pressed so far.']),
    C('the invariant', 'pebble', 'stone', 'gf01:cups',
      ['the invariant', 'a pebble moving between three stone cups', 'gf01.cups', 'A side panel adds a fifth rule "remove one I": the pebble now drops into cup 0 and MU appears, showing the invariant belongs to these rules only.']),
    C('listable versus decidable', 'lantern', 'fire', 'gf01d1:doors',
      ['listable versus decidable', 'two lanterns at two doors, one for yes and one for no', 'gf01d1.doors', 'A third hall shows only one door lit and the other door bricked with a "?" plaque: a set whose complement may not be listable (figure station).']),
    C('an interpretation', 'tracing paper', 'light', 'gf01d2:tracing',
      ['an interpretation', 'tracing paper laid over two maps', 'gf01d2.tracing', 'A caption marks that the tracing\'s marks never resembled the stones: correctness is alignment of rules with operations, not likeness.']),
  ]);
