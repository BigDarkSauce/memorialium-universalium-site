/**
 * Foundations of Gödel, Escher, Bach (gebf): our own programme, registered as a book of the palace
 * (docs/rebuild/cinema/04-BOOKS.md) so it gets boards, stations, films, notes and lessons by the same machinery as geb and cmrb.
 * Six boards and twenty-six stations climbing from formal systems to incompleteness, symmetry, emergence and the genetic code,
 * from the palace plan (docs/rebuild/gebf-study/01-PALACE-PLAN.md sections 2 and 4). Each station is a film gfNN (deep dives
 * gfNNdK) and a lesson unit uN; its palette is ./gebf/palettes/gfNN.js. Each station registers its own film in ./gebf/reg/gfNN.js
 * (one file per builder, so parallel builders never share a file): REG is null until the film is made, then
 * { episode, load, told }; a made station names its episode and shows its film. A station's `key` is its word in the plan
 * (formal, induction, ...), the name the plan's prerequisites and GEB's foundations links use.
 */
import { makeBook } from './kit.js';
import { PALACE as SHAPE } from '../../core/cinema/palaces/tree.js';
import { PALETTES as PAL } from './gebf/palettes.js';
import { REG as Rgf01 } from './gebf/reg/gf01.js';
import { REG as Rgf02 } from './gebf/reg/gf02.js';
import { REG as Rgf03 } from './gebf/reg/gf03.js';
import { REG as Rgf04 } from './gebf/reg/gf04.js';
import { REG as Rgf05 } from './gebf/reg/gf05.js';
import { REG as Rgf06 } from './gebf/reg/gf06.js';
import { REG as Rgf07 } from './gebf/reg/gf07.js';
import { REG as Rgf08 } from './gebf/reg/gf08.js';
import { REG as Rgf09 } from './gebf/reg/gf09.js';
import { REG as Rgf10 } from './gebf/reg/gf10.js';
import { REG as Rgf11 } from './gebf/reg/gf11.js';
import { REG as Rgf12 } from './gebf/reg/gf12.js';
import { REG as Rgf13 } from './gebf/reg/gf13.js';
import { REG as Rgf14 } from './gebf/reg/gf14.js';
import { REG as Rgf15 } from './gebf/reg/gf15.js';
import { REG as Rgf16 } from './gebf/reg/gf16.js';
import { REG as Rgf17 } from './gebf/reg/gf17.js';
import { REG as Rgf18 } from './gebf/reg/gf18.js';
import { REG as Rgf19 } from './gebf/reg/gf19.js';
import { REG as Rgf20 } from './gebf/reg/gf20.js';
import { REG as Rgf21 } from './gebf/reg/gf21.js';
import { REG as Rgf22 } from './gebf/reg/gf22.js';
import { REG as Rgf23 } from './gebf/reg/gf23.js';
import { REG as Rgf24 } from './gebf/reg/gf24.js';
import { REG as Rgf25 } from './gebf/reg/gf25.js';
import { REG as Rgf26 } from './gebf/reg/gf26.js';

const lesson = (id, title) => Object.freeze({ href: `./lesson.html?course=gebf&unit=u${Number(id.slice(2))}`, title });
const S = (id, board, key, title, blurb, concepts) => ({ id, board, key, title, blurb, lesson: lesson(id, title), concepts });

const BOARD_DEFS = [
  { id: 'strings', title: 'Strings and truth', short: 'Strings', tone: 'gold' },
  { id: 'infinite', title: 'Sets and the infinite', short: 'Infinite', tone: 'light' },
  { id: 'models', title: 'Quantifiers, models and numbers', short: 'Models', tone: 'gold' },
  { id: 'machines', title: 'Machines', short: 'Machines', tone: 'light' },
  { id: 'self', title: 'Self-reference', short: 'Self-reference', tone: 'gold' },
  { id: 'pattern', title: 'Pattern, symmetry and life', short: 'Pattern', tone: 'light' },
];

const STATION_DEFS = [
  S('gf01', 'strings', 'formal', 'Formal systems: strings, rules and derivations', 'Letters obey rules without knowing what they mean, and the only way to prove a string can never appear is to step outside the game.', ['alphabet', 'string', 'rule schema', 'axiom', 'derivation', 'theorem', 'invariant', 'decision procedure', 'enumerable set', 'interpretation', 'soundness']),
  S('gf02', 'strings', 'induction', 'Induction, recursion and well-founded descent', 'Two finite proofs settle infinitely many cases, as long as every domino can reach the next.', ['successor', 'recursive definition', 'base case', 'induction step', 'strong induction', 'well-ordering', 'infinite descent', 'structural induction', 'unique readability', 'termination measure']),
  S('gf03', 'strings', 'truth', 'Propositional logic I: syntax and truth', 'Switches for the atoms light lamps for every part of a formula, and some formulas light on every setting.', ['well-formed formula', 'precedence', 'valuation', 'truth table', 'material implication', 'tautology', 'satisfiable', 'semantic consequence', 'normal form', 'functional completeness', 'monotone function', 'DPLL', 'resolution']),
  S('gf04', 'strings', 'proof', 'Propositional logic II: proof, soundness and completeness', 'Three axiom templates and one press prove exactly the formulas that light every lamp, no more and no less.', ['axiom schema', 'modus ponens', 'derivation', 'deduction theorem', 'fantasy rule', 'soundness', 'completeness', 'Kalmar\'s lemma', 'maximal consistent set', 'consistency', 'compactness', 'independence', 'negation-completeness']),
  S('gf05', 'infinite', 'sets', 'Sets, functions, relations and isomorphism', 'Pebbles go into jars, threads tie pegs, beads fall through funnels, and a geared dial proves that two different machines are secretly the same.', ['set', 'extensionality', 'power set', 'ordered pair', 'relation', 'equivalence relation and partition', 'partial order', 'function', 'injective, surjective, bijective', 'pigeonhole principle', 'structure', 'isomorphism', 'invariant', 'homomorphism', 'interpretation']),
  S('gf06', 'infinite', 'cantor', 'Counting the infinite', 'An endless theatre seats one more guest, a path of stones numbers every pair, an ink stripe down a ledger escapes every list, and a sky of starlight holds only countably many names.', ['bijection as size', 'Galileo\'s paradox', 'Hilbert\'s hotel', 'countable', 'Cantor pairing', 'enumeration of ℚ', 'shortlex', 'diagonal argument', 'uncountable', 'Cantor\'s theorem', 'Schröder-Bernstein', 'ladder of infinities', 'describable', 'continuum hypothesis']),
  S('gf07', 'infinite', 'diagonal', 'Diagonals, paradoxes and levels', 'A loom weaves the thread no row contains, jars refuse to hold their own labels, lanterns flicker in odd rings, and a press sets a sentence that speaks of itself without containing itself.', ['diagonal pattern', 'flip without a fixed point', 'Russell\'s paradox', 'separation', 'types and levels', 'liar', 'heterological', 'Berry\'s paradox', 'Richard\'s paradox', 'Lawvere\'s fixed-point theorem', 'quotation', 'Quine\'s operation', 'self-reference without paradox']),
  S('gf08', 'models', 'predicate', 'Predicate logic: languages, structures and truth', 'Sentences get insides: names for things, claims about them, and two stamps that sweep a whole domain.', ['term', 'predicate', 'quantifier', 'signature', 'free and bound variable', 'substitution and capture', 'structure', 'Tarski\'s truth definition', 'validity', 'quantifier order', 'prenex form']),
  S('gf09', 'models', 'axioms', 'Axioms and models: consistency, independence, geometry', 'Axioms with blank pieces, a key that opens every lock, and two geometries in which the fifth postulate fails in opposite ways.', ['axiomatic theory', 'undefined term', 'model', 'consistency (relative)', 'independence', 'parallel postulate', 'elliptic and hyperbolic geometry', 'Poincaré disk', 'negation-complete theory']),
  S('gf10', 'models', 'complete', 'First-order proof: completeness, compactness and strange models', 'Proofs with quantifiers, a model built out of the proof\'s own words, and a ruler with a far end no mark reaches.', ['specification', 'generalization and its restriction', 'soundness', 'Gödel\'s completeness theorem', 'Henkin witnesses', 'term model', 'compactness', 'nonstandard model', 'Löwenheim-Skolem', 'Skolem\'s paradox', 'semi-decidability']),
  S('gf11', 'models', 'peano', 'Peano arithmetic: numbers as a formal system', 'Numbers become dominoes in a rope, obvious facts become 68-line proofs, and a sequence that grows past imagining is proved to stop by a method PA cannot use.', ['Peano axioms', 'categoricity', 'induction schema', 'recursion axioms', 'ω-incompleteness', 'ω-consistency', 'ω-rule', 'nonstandard model', 'Robinson\'s Q', 'Goodstein\'s theorem', 'ε0']),
  S('gf12', 'machines', 'grammars', 'Automata, grammars and the stack', 'A machine that remembers only where it is can count remainders but not brackets; give it a stack and phrases can nest.', ['finite automaton', 'subset construction', 'pumping lemma', 'context-free grammar', 'ambiguity', 'pushdown automaton', 'the Chomsky ladder']),
  S('gf13', 'machines', 'primrec', 'Primitive recursive functions: computation with bounded loops', 'From zero and "add one", two ways of building make all of everyday arithmetic, every function always finishing, and one diagonal still escapes.', ['base functions', 'composition', 'primitive recursion', 'monus', 'bounded quantifier', 'bounded μ', 'Cantor pairing', 'prime-power code', 'BlooP', 'totality', 'diagonal escape']),
  S('gf14', 'machines', 'mu', 'Ackermann, unbounded search and partial functions', 'A function built from simple rules outgrows every bounded loop, and a search without a fence may never come home.', ['Ackermann\'s function', 'lexicographic termination', 'domination', 'μ-operator', 'partial function', 'Collatz', 'Goldbach search', 'Kleene normal form']),
  S('gf15', 'machines', 'turing', 'Turing machines and the Church-Turing thesis', 'A paper tape, a brass head and a short table compute everything that can be computed, and one table can run them all.', ['Turing machine', 'configuration', 'simulation', 'universal machine', 'Church-Turing thesis', 'busy beaver']),
  S('gf16', 'machines', 'halting', 'The halting problem and the shape of the undecidable', 'No program can tell for every program whether it stops, and from that one fact undecidable properties, unpaintable grounds and unprovable truths all follow.', ['halting problem', 'reduction', 'Rice\'s theorem', 'recursively enumerable', 'dovetailing', 'figure and ground', 'Entscheidungsproblem', 'incompleteness from undecidability']),
  S('gf17', 'self', 'fixpoint', 'Fixed points, quines and Kleene\'s recursion theorem', 'A program prints itself, a term rebuilds itself one step ahead, and every computable rewrite of programs leaves some program\'s behaviour unchanged.', ['quine', 'template and quotation', 'combinators S, K, I', 'fixed-point combinator Θ', 's-m-n theorem', 'Kleene\'s second recursion theorem', 'the diagonal skeleton']),
  S('gf18', 'self', 'arith', 'Arithmetization: Gödel numbering', 'Every string becomes one number, every rule an arithmetic test, and proving becomes a question about numbers.', ['Gödel numbering', 'fundamental theorem of arithmetic', 'primitive recursive syntax', 'substitution and diag', 'Prf and Prov', 'Gödel\'s β-function', 'Chinese remainder theorem', 'recoding invariance']),
  S('gf19', 'self', 'represent', 'Representability', 'A finite theory without induction already proves every true halting fact, and that is enough for arithmetic to speak about its own proofs.', ['Robinson\'s Q', 'Δ0 formulas', 'Σ1-completeness', 'representability', 'Prf, sub and diag represented', 'truth not definable', 'weak representation of provability']),
  S('gf20', 'self', 'godel1', 'The diagonal lemma and the first incompleteness theorem', 'A sentence provably says of itself that it has no proof, so a consistent theory cannot prove it, and it is true.', ['diagonal lemma', 'Gödel sentence', 'consistency and ω-consistency', 'Rosser\'s sentence', 'Tarski\'s undefinability', 'essential incompleteness', 'the hypotheses']),
  S('gf21', 'self', 'godel2', 'The second incompleteness theorem, Löb, and provability logic', 'A consistent theory cannot prove its own consistency, and trusts itself on a sentence only when it already proves it.', ['Con(T)', 'derivability conditions D1-D3', 'second incompleteness theorem', 'Löb\'s theorem', 'Henkin\'s sentence', 'provability logic GL', 'Kripke frames', 'fixed points', 'Hilbert\'s programme', 'Gentzen and ε0']),
  S('gf22', 'pattern', 'groups', 'Symmetry and groups', 'The eight ways a square tile drops back into its socket compose like a small arithmetic, and the same arithmetic turns a melody upside down and backwards.', ['symmetry', 'group axioms', 'Cayley table', 'abelian and non-abelian', 'subgroup', 'coset', 'Lagrange\'s theorem', 'group action', 'orbit-stabiliser', 'Burnside\'s lemma', 'Klein four-group', 'canon operations']),
  S('gf23', 'pattern', 'wallpaper', 'Isometries, tilings and the seventeen wallpaper groups', 'Mirrors on sand build every rigid motion, a turning plate of pins allows only five kinds of turn, and a budget of two gold coins buys exactly seventeen kinds of wallpaper.', ['isometry', 'glide reflection', 'lattice', 'crystallographic restriction', 'orbifold', 'Conway notation', 'the magic theorem', 'seventeen wallpaper groups', 'frieze groups', 'colour-reversing symmetry', 'aperiodic tiling']),
  S('gf24', 'pattern', 'emergence', 'Cellular automata, levels and emergence', 'Lanterns lit by their neighbours draw a fractal, a garden grows a walker made of plants that never move, and a marble run of gates can compute anything.', ['elementary cellular automaton', 'rule number', 'rule 90 and Pascal mod 2', 'rule 30', 'rule 184', 'Game of Life', 'still life, oscillator, glider', 'level of description', 'coarse-graining', 'universality', 'weak and strong emergence']),
  S('gf25', 'pattern', 'information', 'Information, codes and description length', 'Six gates find one room in sixty-four, sand poured down a branching chute proves the law of prefix codes, three glass bells catch any single error, and no press can find its own shortest forme.', ['bit', 'code', 'prefix code', 'Kraft inequality', 'Huffman coding', 'entropy', 'source coding theorem', 'redundancy', 'parity', 'Hamming distance', 'Hamming(7,4)', 'Kolmogorov complexity', 'invariance theorem', 'incompressibility', 'uncomputability of K']),
  S('gf26', 'pattern', 'genetic', 'The genetic code: life as a formal system', 'A brass zipper copies itself half by half, a loom reads a tape three holes at a time, a spice rack of sixty-four jars shrugs off most knocks, and a loom weaves the card that builds the next loom.', ['DNA and RNA alphabets', 'base pairing', 'reverse complement', 'semi-conservative replication', 'transcription', 'translation', 'reading frame', 'codon table', 'degeneracy', 'synonymous and nonsense substitutions', 'wobble', 'central dogma', 'self-reproducing automaton', 'typogenetics']),
];

const REGS = { gf01: Rgf01, gf02: Rgf02, gf03: Rgf03, gf04: Rgf04, gf05: Rgf05, gf06: Rgf06, gf07: Rgf07, gf08: Rgf08, gf09: Rgf09, gf10: Rgf10, gf11: Rgf11, gf12: Rgf12, gf13: Rgf13, gf14: Rgf14, gf15: Rgf15, gf16: Rgf16, gf17: Rgf17, gf18: Rgf18, gf19: Rgf19, gf20: Rgf20, gf21: Rgf21, gf22: Rgf22, gf23: Rgf23, gf24: Rgf24, gf25: Rgf25, gf26: Rgf26 };
const made = Object.entries(REGS).filter(([, r]) => r);
const stations = STATION_DEFS.map((s) => (REGS[s.id] ? { ...s, episode: REGS[s.id].episode } : s));
const told = Object.fromEntries(made.map(([id, r]) => [id, r.told ?? []]));
// A film is numbered by its station (gf04 is episode 4), whichever films are made so far.
const episodes = Object.fromEntries(made.map(([id, r]) => [r.episode, { station: id, load: r.load, number: Number(id.slice(2)) }]));

const book = makeBook({ boards: BOARD_DEFS, stations, told, episodes, casts: {}, palace: SHAPE, palettes: PAL });
export const { BOARDS, STATIONS, EPISODES, PALETTES, PALACE, stationById, conceptIndex, episodeIdOf, castOf, paletteOf } = book;
/** Said on a board where no station's film stands yet. */
export const BUILDING = Object.freeze({
  lead: 'This palace is being built.',
  note: 'Every station is planned from the foundations study, climbing from formal systems to incompleteness; its film and its lesson are in production.',
});
