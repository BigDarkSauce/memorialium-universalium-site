// gf12 · Automata, grammars and the stack: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf12-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf12', 'Memory decides power.',
  'a disc that can only stand at a notch, plates that can only be lifted from the top', [
    G('Tools', A('turntable', 'a single position as the whole memory'), A('plate', 'only the top of the stack is reachable'), A('spring', 'the stack pushing its top plate up')),
    G('Building', A('floor', 'a room whose revisit forces a loop'), A('chalk', 'a mark showing a room was visited twice'), A('staircase', 'a ladder of kinds of memory'), A('doorway', 'a transition between two states')),
    G('Organic', A('root', 'a tree of rule applications ending in a row of words'), A('seed', 'the start symbol a parse grows from'), A('branch', 'one rule application splitting a symbol')),
    G('Paper', A('punched card', 'an input read once, left to right'), A('ribbon', 'two stacks together standing for an unbounded tape')),
  ], [
    C('a state', 'turntable', 'brass', 'gf12:turntable',
      ['a state', 'a brass turntable with three stops', 'gf12.turntable', 'A second, longer chute appears with a thousand pebbles: the disc still has only three notches, and a caption says the case cannot hold the pebbles, only where the disc stopped; then a subset-board shows three of eight sets lit for the NFA.']),
    C('a repeated state', 'chalk', 'chalk', 'gf12:house',
      ['a repeated state', 'a house of p rooms with chalked floors', 'gf12.house', 'A caption box beside the walker: "the walker remembers, the machine does not"; the walker\'s face turns to a blank stone mask each time a room is entered.']),
    C('a parse tree', 'root', 'root', 'gf12d1:roots',
      ['a parse tree', 'roots from a seed into a row of type', 'gf12d1.roots', 'A label on the roots: "a grammar has a finite list of splits"; a root that grows a split not on the list is struck through.']),
    C('a stack', 'plate', 'stone', 'gf12:plates',
      ['a stack', 'stone plates on a spring stack', 'gf12.plates', 'A second column tries to read the plate under the top: a glass lid prevents it, with a caption "a stack sees only its top: a^n b^n c^n is out of reach".']),
    C('the ladder of machines', 'staircase', 'stone', 'gf12d2:ladder',
      ['the ladder of machines', 'a staircase of four workshops', 'gf12d2.ladder', 'A caption at the third landing: "bounded tape: shown, not proved here"; the context-sensitive rung is drawn in outline only.']),
  ]);
