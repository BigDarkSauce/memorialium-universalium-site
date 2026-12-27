// gf05 · Sets, functions, relations and isomorphism: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf05-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf05', 'Everything later is built from collections and arrows between them; sameness of structure is a map that preserves every operation.',
  'things sorted into containers, threads drawn between pegs, shafts that turn two machines together', [
    G('Earth and glass', A('pebble', 'an element: a thing with no inner order'), A('jar', 'a subset: contents without order or repeats'), A('rack', 'the power set: one jar for every handful')),
    G('Fibres', A('thread', 'one ordered pair of a relation'), A('knot', 'an equivalence class tied into one bundle'), A('peg', 'an element a relation\'s threads are tied to')),
    G('Vessels', A('funnel', 'a function at one element: exactly one way out'), A('cup', 'a target element that receives beads'), A('bead', 'a source element dropped through its funnel')),
    G('Tools', A('dial', 'an isomorphism turning two structures together'), A('axle', 'the shaft that keeps two machines in step'), A('gear', 'an invariant that jams and refuses an isomorphism')),
    G('Wax and gold', A('signet ring', 'an interpretation pressing strings into meanings'), A('wax seal', 'the print: what the strings come to mean')),
  ], [
    C('a subset', 'jar', 'glass', 'gf05:jars',
      ['a subset', 'a rack of glass jars, one for every handful of pebbles', 'gf05.jars', 'A red tag on each jar copy of the same pebble reads "the same element, many subsets": the one-pebble-one-place rule of real jars is crossed out.']),
    C('a function', 'funnel', 'glass', 'gf05:funnels',
      ['a function', 'beads dropping through funnels into cups', 'gf05.funnels', 'An endless row of cups receiving beads at every second cup with no collision, captioned "with infinitely many cups, pigeonhole fails".']),
    C('an interpretation', 'signet ring', 'gold', 'gf05:seal',
      ['an interpretation', 'a signet ring pressed into wax', 'gf05.seal', 'On the parity wax two different rings leave the same print, captioned "a homomorphism forgets: different strings, one meaning".']),
    C('a relation', 'thread', 'thread', 'gf05d1:pegs',
      ['a relation', 'threads strung between brass pegs on a board', 'gf05d1.pegs', 'A chain x→y→z without its shortcut thread glows amber with the caption "transitivity is a rule about chains: the board does not enforce it".']),
    C('an equivalence', 'knot', 'thread', 'gf05d1:bundles',
      ['an equivalence', 'the same threads knotted into bundles', 'gf05d1.bundles', 'A knot could tie one thread into two bundles, but an element belongs to exactly one class: the bundles are fixed by the relation, not by how the threads happen to be tied.']),
    C('an isomorphism', 'dial', 'brass', 'gf05d2:gear',
      ['an isomorphism', 'a brass dial geared to a stone square', 'gf05d2.gear', 'A caption beside the shaft: "no physical link is needed: any bijection that preserves + is an isomorphism"; the shaft fades to a dotted thread.']),
    C('an invariant refusing an isomorphism', 'gear', 'brass', 'gf05d2:jam',
      ['an invariant refusing an isomorphism', 'the toggle machine jamming on the dial', 'gf05d2.jam', 'A jammed machine looks like a broken gear, but nothing could be fixed: no isomorphism exists, because the element orders 1, 2, 2, 2 and 1, 4, 2, 4 differ; the refusal is a theorem, not a fault.']),
  ]);
