/**
 * Film gf24 of the GEB foundations (book gebf), "Cellular automata, levels and emergence": the screenplay (pure data), its index,
 * credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf24) and
 * coverage/s6.json; the narration is in our own words from phase3/ch24.md. Every number in a caption is computed (./gf24-values.js).
 *
 *   lanterns   cells, windows, 2⁸ = 256 rules, the rule number, rule 90 = XOR, rows by night, 88 classes up to two symmetries  (A.1)
 *   pascal     Sierpiński's triangle; counts 2^popcount; Pascal's rule by induction; Lucas; our run of 64 rows                     (A.2)
 *   rule30     rule 30's centre column; random-looking is not unpredictable; rule 184 conserves cars                               (A.3)
 *   garden     Life on a raised bed: B3/S23; the block; the blinker; the knife edge (B23/S23 swells, B3/S3 dies)                  (B.1)
 *   glider     five sprouts that walk: period 4, (1, 1), c/4; nothing faster than c; one square watched     [dive 1 here]        (B.2)
 *   hold       the garden: the learner sows five sprouts and must find a shape that walks                                       (hold)
 *   limits     the gun, universality, dying out undecidable, bounded patterns repeat, Gardens of Eden (stated)                     (B.3)
 *   levels     the glider's own laws; dunes beside the bed; HighLife's glider; multiple realisability          [dive 2 here]        (C.1, C.2)
 *   coarse     keep every other row and cell: rule 90 again (32 rows); why; errors 0.000 against 0.504                             (C.1, C.3)
 *   return     universality, weak and strong emergence; episode 25; GEB's episodes 9, 10 and 5                                   (bridge)
 *
 * Staging (taking turns, as gf17-gf23): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate (w). The bed is seen from higher up (BEDDIR); the lanterns and the board nearly level (UP). A phone frames the thing
 * at a caption marked t, the slate at f; every phone frame is narrow enough that a plaque's letters reach 12 px.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, T6, T5, T4, T3, beats, UP, HIGH, staged } from './gf23-play.js';
import * as V from './gf24-values.js';

export { fr, keyed, T6, T5, T4, T3, beats, UP, HIGH, staged };
/** A phone's letters from a scene's marks: the thing close (o) at t, the set with the slate (w) at f. */
export const patOf = (mark) => mark.replace(/t/g, 'o').replace(/f/g, 'w');
/** What a phone shows at each caption: t the thing, f the slate (a line that is pure formula). */
export const MARK = Object.freeze({
  lanterns: 'tttttf', pascal: 'ttftft', rule30: 'ttftt', garden: 'tttttt', glider: 'tttttt', hold: 'ttt', limits: 'ttttt',
  levels: 'tttttt', coarse: 'ttfttt', return: 'tttt',
});
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, patOf(m)])));
/** Phone frames: every one at most 5.4 units across, so letters 0.17 high on a plaque stand 12 px tall or more. */
export const PH = Object.freeze({
  rails: fr([-2.5, -0.15, 0], 4.8), board: fr([-2.45, -0.05, -0.3], 5.4), bed: fr([-2.4, -1.45, -0.4], 5.0), dune: fr([-3.2, -1.6, -1.4], 5.0), lect: fr([-1.7, -1.45, -0.6], 5.0),
});
/** The bed is seen from 47.7° above level, so a lectern tilted back as far faces the camera. */
export const BEDDIR = Object.freeze((() => { const d = [0, 1.1, 1.0]; const n = Math.hypot(...d); return d.map((x) => x / n); })());
const LANT = [-2.5, 0.0, -0.3]; const BOARD = [-2.45, 0.02, -0.5]; const BEDV = [-2.4, -1.7, 0.0];
export const THING = Object.freeze({
  lanterns: [LANT, 6.2, PH.rails, UP], pascal: [BOARD, 6.8, PH.board, UP], rule30: [BOARD, 6.8, PH.board, UP],
  garden: [BEDV, 7.6, PH.bed, BEDDIR], glider: [BEDV, 7.6, PH.bed, BEDDIR], hold: [BEDV, 7.6, PH.bed, BEDDIR], limits: [BEDV, 7.6, PH.bed, BEDDIR],
  levels: [[-2.4, -1.75, -0.3], 9.6, [PH.bed, PH.lect, PH.dune, PH.dune, PH.lect, PH.lect], BEDDIR], coarse: [BOARD, 6.8, PH.board, UP], return: [BEDV, 7.6, PH.bed, BEDDIR],
});
const scene = (o) => staged(o, PAT[o.id], MARK[o.id], THING[o.id]);
const T = V.TRAFFIC; const A = V.ANTS;

export const PLAY = Object.freeze(keyed({
  id: 'gf24',
  title: 'Cellular automata, levels and emergence',
  scenes: [
    scene({
      id: 'lanterns', dur: 24, title: 'Lanterns lit by their neighbours',
      beats: beats(T6, [
        { say: 'An elementary cellular automaton: a row of cells, each on or off.', concept: 'elementary cellular automaton' },
        'Each cell reads a window: itself and its two neighbours, 2³ = 8 kinds.',
        `A rule gives every window a new value: 2⁸ = ${V.RULES} rules.`,
        { say: 'Read the new values from 111 down to 000 in binary: the rule number.', concept: 'rule number' },
        `Rule 90 is ${V.BITS90}: each new cell is left XOR right.`,
        `Up to mirroring and swapping on with off, the ${V.RULES} fall into ${V.CLASS_COUNT} classes.`,
      ]),
    }),
    scene({
      id: 'pascal', dur: 24, title: 'A triangle of triangles',
      beats: beats(T6, [
        { say: 'Rule 90 from one lit cell, night under night: Sierpiński\'s triangle.', concept: 'rule 90 and Pascal mod 2' },
        `Lit per row: ${V.COUNTS.slice(0, 6).join(', ')}, ...: powers of two.`,
        'Pascal: C(n,j−1) + C(n,j) = C(n+1,j), and XOR is that sum mod 2.',
        'By induction, cell j of row n is lit exactly when C(n,j) is odd.',
        'Lucas: C(n, j) is odd exactly when j\'s binary 1s are among n\'s.',
        `So row n has 2^(1s in n) lit; our run agrees on rows 0–63.`,
      ]),
    }),
    scene({
      id: 'rule30', dur: 20, title: 'Random-looking, and cars that never vanish',
      beats: beats(T5, [
        { say: `Rule 30, ${V.BITS30}: from one cell, a ragged, random-looking triangle.`, concept: 'rule 30' },
        `Its centre column begins ${V.CENTRE30}; every rerun gives the same bits.`,
        'Random-looking means passing statistical tests, not being unpredictable to one who knows the rule.',
        { say: `Rule 184, ${V.BITS184}: a car moves right when the cell ahead is free.`, concept: 'rule 184' },
        `A car moves or waits, never vanishes; our rings keep ${T.map((x) => x.carsAfter).join(', ')} cars.`,
      ]),
    }),
    scene({
      id: 'garden', dur: 24, title: 'A garden bed of squares',
      beats: beats(T6, [
        { say: 'The Game of Life: a grid of squares, each with eight neighbours.', concept: 'Game of Life' },
        'B3/S23: born with exactly 3 live neighbours, surviving with 2 or 3.',
        'A block stands still: each sprout has 3 neighbours; no empty square has 3.',
        `A blinker turns upright and back: it repeats every ${V.BLINK_PERIOD} generations.`,
        `With birth on 2 too, the glider swells to ${V.B2_AT4} sprouts in 4 generations.`,
        `Drop survival on 2: the glider is gone by generation ${V.S3_DEAD}.`,
      ]),
    }),
    scene({
      id: 'glider', dur: 24, title: 'A walker made of plants',
      beats: beats(T6, [
        { say: 'The glider: five live squares that come back to their own shape.', concept: 'still life, oscillator, glider' },
        `${V.POPS[0]} sprouts each phase; after ${V.SHIP.period} generations, the shape stands one square diagonally on.`,
        'Speed c/4: one square diagonally per four generations; c is one per generation.',
        'Nothing outruns c: a square sees only its eight neighbours.',
        'Watch one ringed square: its sprout grows and dies right there.',
        'The glider moves; nothing in it does.',
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 14, title: 'Sow a walker yourself',
        beats: beats(T3, [
          'Your turn: sow five sprouts on the five-by-five patch.',
          'Find a shape that returns to itself, moved, within 8 generations.',
          'After a failed try, the glider is given as a hint.',
        ]),
      }),
      hold: { at: 11.0, id: 'garden' },
    },
    scene({
      id: 'limits', dur: 20, title: 'What the rules do not tell',
      beats: beats(T5, [
        'Stated: Gosper\'s gun (1970) sends out a new glider every 30 generations.',
        'Stated: glider streams make gates and memory, so Life can run any Turing machine.',
        'So no program can tell, for every start, whether a given pattern ever appears.',
        'Kept inside a box, a pattern has finitely many states, so it repeats eventually.',
        'Stated: Gardens of Eden, patterns with no predecessor, exist.',
      ]),
    }),
    scene({
      id: 'levels', dur: 24, title: 'Dunes beside the bed',
      beats: beats(T6, [
        { say: 'A glider has laws of its own: diagonal, c/4, shape kept.', concept: 'level of description' },
        'None of them is written in B3/S23; we found them by running the rule.',
        'A dune marches while its grains hop; a small dune outruns a big one.',
        'A dune sheds and gathers sand; a glider is exact: five squares, one shape.',
        `The same glider flies under B36/S23, HighLife: one high level, two low ones.`,
        'Philosophers call this multiple realisability (Putnam, 1967).',
      ]),
    }),
    scene({
      id: 'coarse', dur: 24, title: 'Every other row, every other cell',
      beats: beats(T6, [
        { say: 'Coarse-graining: keep every other row and every other cell.', concept: 'coarse-graining' },
        `For rule 90 the kept cells follow rule 90 again; our check: ${V.COARSE_OK} rows.`,
        'Why: mod 2, (a+b)² = a²+b², so row 2n halves to row n.',
        `A good level predicts itself: coarse rule 90 on a random ring errs ${V.ERR90}.`,
        `On rule 30's kept cells, rule 30 itself errs ${V.ERR30} of the time.`,
        `The best of all 256 rules still errs ${V.BEST30_ERR}: no level of this kind.`,
      ]),
    }),
    scene({
      id: 'return', dur: 16, title: 'Weak and strong',
      beats: beats(T4, [
        { say: 'Universality, stated: Life\'s collision gates compute anything a Turing machine can.', concept: 'universality' },
        { say: 'Weak emergence: surprising, yet derivable by running the rules, as gliders are.', concept: 'weak and strong emergence' },
        'Strong emergence, laws underivable even in principle, is a philosophical claim, not shown.',
        'Next: episode 25, information. In GEB: episodes 9, 10 and 5.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: elementary cellular automata and Wolfram\'s rule numbers, rule 90 as Pascal\'s triangle mod 2 with Lucas\'s theorem, rule 30, rule 184, Conway\'s Game of Life, coarse-graining and levels of description; read before the design: F. Berto and J. Tagliabue, "Cellular Automata", Stanford Encyclopedia of Philosophy (rule numbering, 2⁸ rules, Life\'s rules, the glider\'s four-step cycle, universality and the undecidability of dying out, Dennett\'s physical and design levels, Bedau\'s weak emergence); Wikipedia, "Rule 90" (XOR of the neighbours, Gould\'s sequence 2^k of live cells, Pascal\'s triangle mod 2, Sierpiński\'s triangle), "Elementary cellular automaton" (outputs for 111 down to 000; mirror, complement and both; 88 inequivalent rules) and "Glider (Conway\'s Game of Life)" (c/4 diagonally, found by Richard Guy in 1969, gates and memory built from gliders); on how the things shown are built: Wikipedia, "Lantern" (a metal frame with glass or horn panes, a hoop on top for hanging), "Raised-bed gardening" (a frame of lumber filled with enriched soil, compatible with square-foot gardening) and "Barchan" (crescent dunes migrate as sand moves from the windward side to the lee; smaller dunes move faster, and unlike a soliton the sand itself is displaced)',
  href: 'https://plato.stanford.edu/entries/cellular-automata/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every number on screen is our own computation: rule numbers, rows, counts, the 88 classes by brute force, the rule 184 rings, every Life generation and the coarse-graining errors. The triangle\'s counts are proved on paper (Pascal\'s rule by induction, Lucas\'s theorem); our run of rows 0 to 63 and our check of 32 coarse rows test finite cases. Gosper\'s gun, Life\'s universality, the Garden of Eden theorem and multiple realisability are stated with their sources; the dunes are our picture, not measured speeds.',
});

export const CAST = Object.freeze([
  part('cells and rules', 'lantern', 'fire', 'lanterns',
    'each lantern is one cell, lit or dark; each night it is lit from the window of three lanterns above it', 'a row of lanterns on an iron rail, and the nights after it on the rails below',
    'gf24.lanterns', 'A lantern glows, dims and flickers; a cell is only on or off, and the glow is just drawing.'),
  part('Pascal mod two', 'pebble', 'stone', 'pascal',
    'a gold pebble stands where a binomial coefficient is odd; the rows of pebbles are the nights of rule 90', 'gold pebbles set in a dark stone board, row under row',
    'gf24.pascal', 'A pebble is a single stone; the theorem is about every row at once, and no board can hold them all.'),
  part('the Game of Life', 'leaf', 'leaf', 'garden',
    'a sprout is a live square; it is born from three live neighbours and stays with two or three', 'sprouts in the squares of a raised garden bed strung with thread',
    'gf24.garden', 'A single sprout is tracked: it never leaves its square; the glider moves, nothing in it does.'),
  part('levels', 'sand dune', 'sand', 'levels',
    'a dune moves while its grains only hop, as a glider moves while its squares only switch', 'two crescent dunes creeping along a strip of sand behind the bed',
    'gf24.levels', 'A dune leaves grains behind and changes speed with size; a glider is exact: dunes lose matter, gliders do not.'),
]);
