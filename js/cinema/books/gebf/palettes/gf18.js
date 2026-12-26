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
      ['the prime-power code', 'a knotted cord, one strand per prime', 'gf18.quipu', 'A strand left empty between knotted ones lights red with "no string has a gap": the cord can hang there, the number codes nothing.']),
    C('syntax as arithmetic', 'mill wheel', 'stone', 'gf18:mill',
      ['syntax as arithmetic', 'a mill wheel whose stamps are arithmetic tests', 'gf18.mill', 'The mill\'s wheel turns, but a caption says "a predicate is not a process in time: the stamp\'s answer is fixed", and the wheel is frozen mid-turn while results still appear.']),
    C('Prf versus Prov', 'lock', 'brass', 'gf18:lock',
      ['Prf versus Prov', 'a lock checked by a key in hand, against a key to be found', 'gf18.lock', 'A counter of tried keys keeps climbing with no bound shown, captioned "no number on the ring tells you when to stop" — unlike a real ring, which ends.']),
    C('the beta-function', 'gear', 'iron', 'gf18d1:wheels',
      ['the beta-function', 'remainder wheels turned together', 'gf18d1.wheels', 'Swap the 5-wheel for a 6-wheel (not coprime with 3): a slate lists readings that never appear, "coprime or some sequences cannot be stored".']),
    C('recoding invariance', 'map', 'ink', 'gf18d2:maps',
      ['recoding invariance', 'a map in two inks under tracing paper', 'gf18d2.maps', 'A third map drawn in an unreadable scrawl: the overlay cannot be computed, and a route drawn on it vanishes: "an unacceptable coding breaks the argument".']),
  ]);
