/**
 * Film gf19 of the GEB foundations (book gebf), "Representability": the screenplay (pure data), its index, credit and cast, and
 * the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf19) and coverage/s5.json; the
 * narration is in our own words from phase3/ch19.md. Every number in a caption is computed (./gf19-values.js).
 *
 *   stairs    Robinson's Q: its seven axioms one by one; Open Logic's Q8; PA = Q + induction                (ch19.A.1)  [staircase]
 *   derive    2+2 = 4 in Q in three axiom steps; 2·2 = 4; 2+2 ≠ 5 by Q2 and Q1; without Q5, stuck           (A.2)
 *   landings  the countermodel ℕ + α, β: 1679 instances, 0+α = β; soundness; PA's induction              (A.3)
 *   drawers   Δ0 formulas: bounded search; Prime(9) found at pair 31, Prime(7) after 49 pairs           (B.1)       [drawer]
 *   corridor  Σ1-completeness, proved in three steps; ∃y (y·y = 49) at door 7; the dark lamp of Π1      (B.2, B.3)  [corridor]
 *   ring      representability: both directions stamped; Prime(7̄), ¬Prime(9̄); defines; weak; inconsistent (C.1, C.3) [signet ring]
 *   graph     a function represented: y = x·x+1 on 100 pairs; 2³ through β (c 8831, d 4); minimization    (C.2)
 *   hold      stamp the tablets: five formulas for "x is even"                                            (hold)      [wax tablet]
 *   talk      Prf, sub, diag represented; weak provability; truth not definable: the two dives           (bridge)
 *   return    Figure and Ground; gf20; GEB's ep12 and ep13                                                (bridge)
 *
 * Staging (taking turns, as gf17 and gf18): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole
 * set with the slate while a slate line is spoken (w). Scene openings settle in 1.4 s with a stagger of 0.3.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, stage, T6, beats, SLATEP } from './gf18-play.js';
import * as V from './gf19-values.js';

export { fr, keyed, stage, T6, beats, SLATEP };
export const PAT = Object.freeze({
  stairs: 'owwwwo', derive: 'oowwwo', landings: 'oooowo', drawers: 'oowoo', corridor: 'oowwwo', ring: 'oooowo', graph: 'oowwwo',
  hold: 'ooo', talk: 'ooo', return: 'ow',
});
const STAIRP = fr([-2.7, -0.75, 0], 4.6); const LANDP = fr([0.5, -0.55, 0], 2.8); const BENCHP = fr([-2.3, -0.75, 0], 5.6);
export const THING = Object.freeze({
  stairs: [[-2.5, -1.25, 0], 7.0, STAIRP],
  derive: [[-2.5, -1.25, 0], 7.0, STAIRP],
  landings: [[-1.8, -1.15, 0], 7.8, [STAIRP, LANDP, LANDP, LANDP, LANDP, LANDP]],
  drawers: [[-2.55, -1.1, 0], 6.2, fr([-2.55, -0.95, 0], 5.2)],
  corridor: [[-2.1, -1.05, 0], 7.0, fr([-2.05, -0.75, 0], 6.0)],
  ring: [[-2.3, -1.15, 0], 6.8, [BENCHP, BENCHP, BENCHP, BENCHP, BENCHP, BENCHP]],
  graph: [[-2.3, -0.95, 0], 7.8, fr([-2.2, -0.35, 0], 7.0)],
  hold: [[-1.7, -0.8, 0], 9.0, fr([-1.65, -0.85, 0], 7.7)],
  talk: [[-2.3, -1.15, 0], 6.8, BENCHP],
  return: [[-1.8, -1.15, 0], 7.8, LANDP],
});
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({
  stairs: 'tfffft', derive: 'ttffft', landings: 'ttttft', drawers: 'ttftt', corridor: 'ttffft', ring: 'ttttft', graph: 'ttftft',
  hold: 'ttt', talk: 'ttt', return: 'tf',
});
const scene = (o) => stage(o, PAT[o.id], THING[o.id], MARK[o.id]);
const T5 = T6.slice(0, 5);
const yes = (b) => (b ? 'true' : 'false');

export const PLAY = Object.freeze(keyed({
  id: 'gf19',
  title: 'Representability',
  scenes: [
    scene({
      id: 'stairs', dur: 24, title: 'Robinson\'s Q: seven axioms',
      beats: beats(T6, [
        { say: 'Robinson\'s Q (Raphael Robinson, 1950): arithmetic with seven axioms and no induction.', concept: 'Robinson\'s Q' },
        'Q1: 0 is no successor. Q2: S is one-to-one.',
        'Q3: every number other than 0 is a successor.',
        'Q4, Q5 define + by recursion; Q6, Q7 define · the same way.',
        'Open Logic adds Q8, defining x < y as ∃z (Sz+x = y).',
        'Peano arithmetic is Q plus the induction scheme, one axiom per formula.',
      ]),
    }),
    scene({
      id: 'derive', dur: 24, title: 'Q proves 2 + 2 = 4',
      beats: beats(T6, [
        'Q proves 2+2 = 4 without induction: three axiom steps up the stairs.',
        'SS0+SS0 = S(SS0+S0) by Q5, then SS0+S0 = S(SS0+0) by Q5.',
        'SS0+0 = SS0 by Q4; the equality rules put both S\'s back. ∎',
        `2·2 = 4: Q7 ${V.MUL.uses.Q7} times, Q6 ${V.MUL.uses.Q6}, Q5 ${V.MUL.uses.Q5}, Q4 ${V.MUL.uses.Q4}.`,
        `2+2 ≠ 5: Q2 ${V.NE.uses.Q2} times leaves 0 = S0, which Q1 forbids.`,
        `Leave Q5 out and our prover is ${V.NO_Q5.verdict}: nothing moves SS0+SS0.`,
      ]),
      model: 'our toy prover: Q\'s axioms used as rewriting rules',
    }),
    scene({
      id: 'landings', dur: 24, title: 'A staircase with stray landings',
      beats: beats(T6, [
        'Q proves 0+n = n for every numeral n, one equation at a time.',
        'Not ∀a (0+a = a): add two landings α, β, each its own successor.',
        `Addition puts x+α = β, so 0+α = ${V.ZERO_ALPHA}, not α.`,
        `Seven axioms hold here, by cases; tested: ${V.MODEL.cases} instances, no fault.`,
        'Proofs are sound, so Q cannot prove what fails in this model.',
        'PA proves it by induction: the base is Q4, the step Q5.',
      ]),
      model: 'the landings model of episode 11',
    }),
    scene({
      id: 'drawers', dur: 20, title: 'Bounded search: a cabinet of drawers',
      beats: beats(T5, [
        { say: 'A Δ0 formula bounds every quantifier: ∀y<t or ∃y<t, never open-ended.', concept: 'Δ0 formulas' },
        'Each bounded search is a cabinet: open every drawer and you know.',
        'Prime(x) is Δ0: both its quantifiers stop below x.',
        `x = 9: drawers 0 to 3 open; pair ${V.SEARCH9.pairs} is 3·3.`,
        `x = 7: all ${V.SEARCH7.pairs} pairs tried, no factor; Prime(7) is ${yes(V.PRIME7)}.`,
      ]),
    }),
    scene({
      id: 'corridor', dur: 24, title: 'Unbounded search: a corridor of doors',
      beats: beats(T6, [
        { say: 'Σ1: ∃y δ(y) with δ bounded. Q proves every true Σ1 sentence.', concept: 'Σ1-completeness' },
        `∃y (y·y = 49): door ${V.SQ49.y} opens and the lamp lights.`,
        'Step 1: Q proves that below n̄ lie only 0̄, …, (n−1)‾.',
        'Step 2: so Q proves each true Δ0 sentence and refutes each false one.',
        'Step 3: a true δ(n̄) is proved, so Q ⊢ ∃y δ(y) follows. ∎',
        '"e halts" is Σ1. For ∀y (y·y ≠ 50) no door opens: lamp dark.',
      ]),
    }),
    scene({
      id: 'ring', dur: 24, title: 'A ring that stamps both ways',
      beats: beats(T6, [
        { say: 'φ represents R in T when T stamps each number rightly, in or out.', concept: 'representability' },
        'n in R: T proves φ(n̄). n not in R: T proves ¬φ(n̄).',
        'Prime is represented in Q: Q ⊢ Prime(7̄) and Q ⊢ ¬Prime(9̄).',
        'Defining R only asks φ(n̄) to be true in ℕ exactly on R.',
        'Weak representation: n in R iff T ⊢ φ(n̄); no refutations promised.',
        'An inconsistent theory proves everything: every tablet gets both seals.',
      ]),
    }),
    scene({
      id: 'graph', dur: 24, title: 'Representing a function',
      beats: beats(T6, [
        'f is represented when Q proves φ(n̄, f(n)) and that no other value fits.',
        `y = x·x+1 on ${V.GRID.cases} pairs: ${V.GRID_PROVED} proved, ${V.GRID.cases - V.GRID_PROVED} refuted, exactly as f says.`,
        'Recursion needs the list of earlier values: β stores it in two numbers.',
        `β(${V.EXP.c}, ${V.EXP.d}, i) reads ${V.EXP.back.join(', ')}: the values up to 2³.`,
        `Without ∀z<y ¬ every y ≥ ${V.MIN7.least[0]} fits 7 ≤ y·y, not just ${V.MIN7.least[0]}.`,
        'Every recursive function is representable in Q, proved on paper clause by clause.',
      ]),
      model: 'our toy prover and our list of pairs',
    }),
    {
      ...scene({
        id: 'hold', dur: 16, title: 'Stamp the tablets',
        beats: beats([0.4, 4.4, 8.4], [
          'Your turn: choose a formula for "x is even" and stamp the tablets.',
          'Win when Q stamps every tablet from 0 to 19 the right way.',
          'Five formulas: two bounded and right, one bounded and wrong, two unbounded.',
        ]),
      }),
      hold: { at: 9.4, id: 'stamp' },
    },
    scene({
      id: 'talk', dur: 14, title: 'Two ways deeper',
      beats: beats([0.4, 4.4, 8.4], [
        { say: 'Prf, sub and diag are primitive recursive, so Q represents them too.', concept: 'Prf, sub and diag represented' },
        { say: 'Provability is only weakly represented: Q proves Prov(⌜A⌝) for provable A.', concept: 'weak representation of provability' },
        { say: 'Truth is not even definable in arithmetic: the second dive shows why.', concept: 'truth not definable' },
      ]),
    }),
    scene({
      id: 'return', dur: 12, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: numbers stamp facts about proofs? Ground: each check of a given proof.',
        'Next: episode 20, the diagonal lemma. In GEB: episodes 12 and 13.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Robinson arithmetic, Δ0 and Σ1 formulas, Σ1-completeness, representability of sets and functions, the β-function in primitive recursion; read before the design: the Open Logic Project, "Representability in Q" (Q\'s axioms Q1 to Q8, Definition req.1 of a representable function, Definition req.28 of a representable relation, Lemmas inp.34 to inp.37 on closed terms, bounded quantifiers and Δ0-completeness; open textbook, CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems", section 2.2 (strong and weak representability and definability; exactly the decidable sets are strongly representable); Wikipedia, "Robinson arithmetic" (Raphael M. Robinson, 1950; the seven axioms; a model with two added elements); on how the things shown are built: Wikipedia, "Stairs" (treads, risers, landings) and "Seal (emblem)" (a signet ring is the matrix, its intaglio leaves a relief in the wax)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/representability-in-q/representability-in-q.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count and verdict on screen is our own computation. Σ1-completeness and the representability of every recursive function are proved on paper (the proof steps are on screen); our runs (the toy prover on 100 pairs, 1679 model instances, the searches) test them on samples and prove nothing beyond those cases. The toy prover and the landings model are our own models.',
});

export const CAST = Object.freeze([
  part('Q and its countermodel', 'staircase', 'stone', 'stairs',
    'each step is a numeral, one riser above the last; Q\'s axioms say how to climb; two landings reached by no step are the extra elements α and β of a model of Q', 'a flight of six stone steps with a kerb of numerals, two iron landings on stone columns to the side',
    'gf19.stairs', 'Landings look like places one could walk to; α and β are nothing but rows of an addition table, and no step from 0 reaches them.'),
  part('bounded search', 'drawer', 'wood', 'drawers',
    'a bounded quantifier is a cabinet with finitely many drawers: open each and the answer is known; the token found is the witness', 'a wooden cabinet of nine drawers in one row, a gold token in the drawer the search ends at',
    'gf19.drawers', 'A cabinet takes time to search drawer by drawer, while the truth of a bounded formula is fixed before anyone opens a drawer.'),
  part('unbounded search', 'corridor', 'stone', 'corridor',
    'an unbounded ∃ is a corridor of doors with no end: a lamp lights when a door opens on a witness; Q proves the sentence from that witness', 'a stone wall with eight wooden doors and a lamp in a brass cup at its end',
    'gf19.corridor', 'For a true ∀ no door ever opens and the lamp stays dark for ever; and a proof is not a walk down any corridor.'),
  part('representability', 'signet ring', 'gold', 'ring',
    'the ring stamps each tablet: a red seal where the theory proves φ(n̄), a blue one where it proves ¬φ(n̄)', 'a gold signet ring hanging from a carriage on a wooden rail over wax tablets on a stone bench',
    'gf19.ring', 'A ring stamps by force; the theory must derive each case, and an inconsistent theory stamps both seals on every tablet.'),
  part('one number\'s verdict', 'wax tablet', 'wax', 'hold',
    'each tablet is one number n; the seal pressed into it is the theorem Q proves about n', 'twenty wax tablets in a row on the bench, numbered on the kerb',
    'gf19.tablets', 'A tablet is stamped once and kept; a theorem is never used up, and the same proof stamps every copy.'),
]);
