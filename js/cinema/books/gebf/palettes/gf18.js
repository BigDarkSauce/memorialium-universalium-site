// gf18 · Arithmetization: Gödel numbering: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf18-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf18', 'A code turns syntax into arithmetic without losing anything.',
  'knots on strands, one strand per prime', [
    G('Fibre', A('knotted cord', 'prime-power codes, one strand per position'), A('thread', 'the link between a letter and its knots')),
    G('Workshop', A('movable type', 'the code table: one number per symbol'), A('mill wheel', 'a rule checked as an arithmetic test'), A('gear', 'remainder wheels of the Chinese remainder theorem'), A('slide rule', 'string rules done as arithmetic')),
    G('Building', A('lock', 'a proof pair checked in bounded time'), A('key', 'a proof that must be searched for')),
    G('Maps', A('map', 'one country drawn in two codes'), A('tracing paper', 'a recoding laid over the first code'), A('ink', 'the second colour a recoding is drawn in')),
    G('Numbers', A('abacus', 'computing a code by multiplication'), A('bead', 'one exponent counted out')),
  ], [
    C('the prime-power code', 'knotted cord', 'thread', 'gf18:quipu',
      ['the prime-power code', 'a knotted cord, one strand per prime', 'gf18.quipu', 'The cord shows its places side by side while the number mixes them in one product; a strand left empty between knotted ones is dyed red with "no string has a gap": the cord can hang there, the number 10 codes nothing.']),
    C('the code table', 'movable type', 'brass', 'gf18:quipu',
      ['the code table', 'a type case with one brass sort per symbol', 'gf18.table', 'A printer can cast a sort for any new letter at will; the table must be fixed before any coding starts, or one number could name two strings.']),
    C('syntax as arithmetic', 'mill wheel', 'wood', 'gf18:mill',
      ['syntax as arithmetic', 'a mill wheel whose stamps are arithmetic tests', 'gf18.mill', 'A mill acts in time, but a primitive recursive test is a fixed function: the wheel stops mid-turn and the answers stand all the same.']),
    C('Prf versus Prov', 'lock', 'brass', 'gf18:lock',
      ['Prf versus Prov', 'a lock checked by a key in hand, against a key to be found', 'gf18.lock', 'A counter of tried keys keeps climbing (6, 27, 407, 29746 for MU), captioned "no number on the ring tells you when to stop": a real ring ends, the ring of proofs never does.']),
    C('the beta-function', 'gear', 'brass', 'gf18d1:wheels',
      ['the beta-function', 'remainder wheels turned together', 'gf18d1.wheels', 'Swap the 5-wheel for a 6-wheel, not coprime with 3: only 42 of its 126 readings ever appear, "coprime, or some lists cannot be stored"; and the wheels turn in time while the lemma needs only that c exists.']),
    C('recoding invariance', 'map', 'wax', 'gf18d2:maps',
      ['recoding invariance', 'a map in two inks under tracing paper', 'gf18d2.maps', 'A third map drawn in an unreadable scrawl: no route can be traced onto it, "an unacceptable coding breaks the argument"; and a real map loses detail while a coding loses none.']),
  ]);
