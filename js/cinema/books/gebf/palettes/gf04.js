// gf04 · Propositional logic II: proof, soundness and completeness: its metaphor palette (docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (gf04-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/gebf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('gf04', 'A mechanical proof system matched exactly to truth.',
  'a mill pressing lines from three templates while a diving bell carries an assumption down and back', [
    G('Workshop', A('mill wheel', 'the press that turns two lines into a third'), A('stencil', 'an axiom template with slots for any formula'), A('wax tablet', 'a proof written line under line')),
    G('Water and glass', A('diving bell', 'an assumption carried down and discharged on the way up'), A('funnel', 'truth poured in stays truth: soundness'), A('water', 'clear truth passing through every rule')),
    G('Brass', A('switchboard', 'valuations folded in pairs by Kalmar\'s lemma'), A('switch', 'a three-position table proving an axiom independent'), A('key ring', 'three different meanings of complete on one ring')),
    G('Iron', A('chain', 'finitely many links carry every proof: compactness'), A('pulley', 'a finite subset lifting the whole conclusion')),
    G('Paper', A('tally stick', 'counting the steps of a derivation')),
  ], [
    C('the Hilbert system', 'mill wheel', 'iron', 'gf04:templates',
      ['the Hilbert system', 'a mill with three brass templates and a two-strip press', 'gf04.templates', 'A hesitating hand hovers over line 1 choosing the substitution: the mill checks, but someone had to choose; a caption marks the difference between checking and finding.']),
    C('the deduction theorem', 'diving bell', 'glass', 'gf04:bell',
      ['the deduction theorem', 'a diving bell carrying an assumption down', 'gf04.bell', 'A line that tries to leave the bell without "A ->" is held back by the glass: you may not carry a fantasy\'s result out unqualified; a caption notes the bell is one place while the proof rewrites every line.']),
    C('soundness', 'funnel', 'water', 'gf04:funnel',
      ['soundness', 'a funnel of clear water: truth in, truth out', 'gf04.funnel', 'A caption: the water stands for truth under every valuation together; truth is a relation, not a substance.']),
    C('completeness', 'switchboard', 'brass', 'gf04:fold',
      ['completeness', 'a wall of switchboards folding in pairs', 'gf04.fold', 'A jar fills drop by drop with formulas beside the wall (the other proof); a caption notes folding hides how long the real proof gets (2^n).']),
    C('compactness and independence', 'chain', 'iron', 'gf04d1:chain',
      ['compactness and independence', 'a chain over a pulley, held by finitely many links', 'gf04d1.chain', 'A caption: a break in a real chain is local, but the finite unsatisfiable subset may be scattered far apart along it.']),
    C('meanings of completeness', 'key ring', 'gold', 'gf04d2:keys',
      ['meanings of completeness', 'a key ring with three keys all called complete', 'gf04d2.keys', 'A plaque: the keys share a word, not a mechanism; a fourth unmarked key (complete reals, NP-complete) hangs apart with "unrelated".']),
  ]);
