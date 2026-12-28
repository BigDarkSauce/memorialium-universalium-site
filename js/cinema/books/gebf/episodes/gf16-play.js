/**
 * Film gf16 of the GEB foundations (book gebf), "The halting problem and the shape of the undecidable": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf16) and coverage/s4.json; the
 * narration is in our own words from phase3/ch16.md. Every number in a caption is computed (./gf16-values.js).
 *
 *   question   the halting problem; decider and recogniser; a machine that walks right for ever     (ch16.A.1)  [ledger]
 *   ledger     the ledger of six programs on inputs 0..5; the diagonal; D differs on 6 of 6          (A.2)       [ledger]
 *   proof      Turing's theorem step by step: suppose h, build D, run D on d, both cases fail          (A.2)       [ledger]
 *   refute     twenty rules of thumb tried as h, each defeated by its own D                           (A.2)       [ledger]
 *   bounded    decidable cases: bounded loops; two cells repeat at step 2; 3 · 10 · 2¹⁰; one program  (A.3)       [ledger]
 *   lock       reduction and its direction; halting to blank tape on the adder; the one-way break     (B.1)       [lock]
 *   rice       Rice's theorem and its proof; g(e, x) on our toys; syntactic and time limits decidable  (B.2, B.3)  [lock]
 *   painters   r.e. three ways; dovetailing; the figure painter finds 24 of 36; the sheet re-laid     (C.1)       [painters]
 *   ground     decidable iff set and complement r.e.; the complement of halting not r.e.; GEB's figure (C.2, C.3)  [painters]
 *   hold       defeat the decider                                                                      (hold)
 *   fork       the two dives: Hilbert's decision problem; from undecidable to unprovable              (bridge)
 *   coda       Figure and Ground; gf17; GEB's ep15 halting, ep03 figure, ep13 incompleteness
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr, keyed, shots, W } from './gf15-play.js';
import * as V from './gf16-values.js';

export { phoned, cuts, fr, keyed, shots, W };
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
export const T6 = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const r2 = (x) => Math.round(x * 100) / 100;

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  slate: fr([2.95, -0.3, 0], 4.6), rig: fr([-2.35, -0.55, 0], 5.4), ledger: fr([-2.45, -0.15, 0], 4.7), tray: fr([-2.6, -1.05, 0], 4.9),
  lock: fr([-2.45, -0.95, 0], 5.6), board: fr([-2.35, 0.25, 0], 4.8), easel: fr([-2.1, -0.05, 0], 5.0), line: fr([-2.6, -1.3, 0], 5.0),
  hold: fr([-2.35, 0.1, 0], 5.0), fork: fr([-2.3, -0.6, 0], 5.8), coda: fr([-2.45, -0.15, 0], 4.7), next: fr([2.8, -0.3, 0], 4.4),
});

const W16 = (d) => W(d, [-0.3, -0.45, 0], 10.4, 1.45, 8.7);
/** Closer, lower: for the low tray and the lock, so the subject fills the frame and the slate stays whole. */
const LOW = (d) => W(d, [-0.5, -0.85, 0], 10.4, 1.25, 8.3);
/** The ledger's shots: empty frame, cells, the diagonal, D. */
export const LEDGER_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4]);
/** The proof's clash rings: one per diagonal cell, after the two cases are stated. */
export const PROOF_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.4, 20.4]);
/** Tokens stamped by each shot of 'refute': 0, then 1 ("always halts"), then 7 (to "halts within 5 steps"), then up to all. */
export const REFUTE_DONE = Object.freeze([0, 1, 7, 10, 13, 16, 18, V.TRIES.length]);
export const REFUTE_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 13.4, 14.4, 15.4, 16.4]);
export const BOUND_SHOTS = Object.freeze([0.4, 4.4, 5.6, 6.8, 8.4, 12.4]);
/** The lock: boat and gates at each shot. */
export const LOCK_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.4, 20.4]);
/** The painters: dovetailing rounds shown at each shot (the sheet is re-laid in a line at the last). */
export const PAINT_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4, 13.4, 14.4, 15.4, 16.4, 20.4]);
export const PAINT_AT = Object.freeze([0, 3, 10, 20, 34, 48, 60, V.LAST_ROUND, V.LAST_ROUND]);
export const GROUND_SHOTS = Object.freeze([0.4, 2.0, 3.4, 4.4, 8.4, 12.4, 16.4]);
export const GROUND_AT = Object.freeze([0, 6, 12, V.EVEN_ROUNDS, V.EVEN_ROUNDS, V.EVEN_ROUNDS, V.EVEN_ROUNDS]);
const stepShots = (ts) => [{ at: ts[0], dur: 3.0, stagger: 0.6, lift: 0.8 }, ...ts.slice(1).map((t) => ({ at: t, dur: 0.6, stagger: 0.1 }))];

const tr = (name) => V.TRIES.find((t) => t.name === name);
const W5 = tr('halts within 5 steps'); const AH = tr('always halts');

export const PLAY = Object.freeze(keyed({
  id: 'gf16',
  title: 'The halting problem and the shape of the undecidable',
  scenes: [
    {
      id: 'question', dur: 16, title: 'One program for every program',
      beats: beats(T6, [
        { say: 'Halting problem: one program answering "does e halt on x?" for every e, x.', concept: 'halting problem' },
        'It must always halt itself, with yes or no: a decider.',
        'This machine walks right for ever; watching cannot tell no from not yet.',
        'Run e on x, halt if it halts: that recognises halting, not decides.',
      ]),
      camera: phoned(W16(16), cuts([[0, PH.rig], [13.1, PH.slate]])),
      shots: stepShots([0.4, 4.4, 6.4, 8.4, 10.4, 12.4]),
    },
    {
      id: 'ledger', dur: 24, title: 'The endless ledger', model: 'our sample: six programs, inputs 0 to 5',
      beats: beats(T6, [
        'Row e, column x: 1 if program e halts on x, else 0.',
        `Our ${V.ROWS.length} programs on inputs 0 to ${V.ROWS[0].length - 1}: a corner of an endless ledger.`,
        `The diagonal, each program on its own number: ${V.DIAG.join('')}.`,
        `Flip it: D reads ${V.DROW.join('')}, unlike row e at column e.`,
        `${V.DIFFERS} of ${V.ROWS.length} here: a sample pictures it; the proof covers every row.`,
        'If a program h computed this ledger, D would be a program too.',
      ]),
      camera: phoned(W16(24), cuts([[0, PH.ledger], [21.1, PH.slate]])),
      shots: shots(LEDGER_SHOTS),
    },
    {
      id: 'proof', dur: 24, title: 'The diagonal proof, step by step',
      beats: beats(T6, [
        'Theorem, Turing 1936: no program decides halting. Suppose h does.',
        'Build D: on e, ask h(e, e); if 1, loop for ever; else halt.',
        'Run D on its own number d. Either it halts or it does not.',
        'If D halts on d, h says 1, so D loops. Contradiction.',
        'If D loops on d, h says 0, so D halts. Contradiction.',
        'Both cases fail, so no such h exists.',
      ]),
      camera: phoned(W16(24), cuts([[0, PH.slate], [1.4, PH.ledger], [5.1, PH.slate], [9.1, PH.ledger], [13.1, PH.slate], [17.1, PH.ledger], [21.1, PH.slate]])),
      shots: shots(PROOF_SHOTS),
    },
    {
      id: 'refute', dur: 20, title: 'Every rule of thumb fails', model: 'our deciders: twenty rules of thumb',
      beats: beats(T6.slice(0, 4), [
        'Try real rules of thumb as h, and build each one\'s D.',
        `"${AH.name}" ${V.saysText(AH.says).replace(':', '')}; but D then loops for ever.`,
        `"${W5.name}" says D loops; D halts after ${V.plural(W5.steps, 'step')}.`,
        `All ${V.TRIES.length} rules tried, each wrong about its own D: ${V.REFUTED} of ${V.TRIES.length}.`,
      ]),
      camera: phoned(LOW(20), cuts([[0, PH.tray], [17.1, PH.slate]])),
      shots: stepShots(REFUTE_SHOTS),
    },
    {
      id: 'bounded', dur: 18, title: 'Where halting can be decided',
      beats: beats(T6.slice(0, 4), [
        'Some halting questions are decidable: bounded loops always halt.',
        `Kept in 2 cells, a machine repeats (A, cell 0) at step ${V.BOUND.repeatAt}.`,
        `${V.CONF.states} states, ${V.CONF.cells} cells, 2 symbols: at most ${V.comma(V.CONF.bound)} configurations, then a repeat.`,
        'Any one program is answered by yes or by no; no method serves all.',
      ]),
      camera: phoned(W16(18), cuts([[0, PH.rig], [13.1, PH.slate]])),
      shots: stepShots(BOUND_SHOTS),
    },
    {
      id: 'lock', dur: 24, title: 'A lock between two canals',
      beats: beats(T6, [
        { say: 'A reduces to B: computable f, x in A exactly when f(x) in B.', concept: 'reduction' },
        'Then a decider for B decides A: A undecidable makes B undecidable.',
        'Direction: reduce the known hard problem to the new one.',
        'Halting to blank tape: eₓ writes x, walks back, then runs e.',
        `Adder on ${V.RED_X.join('')}: ${V.RED.direct.steps} steps; eₓ on a blank tape: ${V.RED.blank.steps}, same tape ${V.RED.out}.`,
        'A boat from B back to A finds the gates shut: one way.',
      ]),
      camera: phoned(LOW(24), cuts([[0, PH.lock], [17.1, PH.slate], [21.1, PH.lock]])),
      shots: shots(LOCK_SHOTS),
    },
    {
      id: 'rice', dur: 24, title: 'Rice\'s theorem', model: 'our toys at x = 2; P: halts on input 0',
      beats: beats(T6, [
        { say: 'Rice\'s theorem: every nontrivial property of the function computed is undecidable.', concept: 'Rice\'s theorem' },
        'Proof: say the never-halting program lacks P, and program a has P.',
        'Build g: on y, run e on x; once that halts, run a.',
        'If e halts on x, g acts as a: P. Else g never halts.',
        `g has P exactly when e halts on x: ${V.RICE_ALL} of 36 toy pairs.`,
        'Text and step limits stay decidable: "under 100 states" is read, not run.',
      ]),
      camera: phoned(W16(24), cuts([[0, PH.board], [9.1, PH.slate], [13.1, PH.board], [21.1, PH.slate]])),
      shots: shots(T6),
    },
    {
      id: 'painters', dur: 24, title: 'The painter of the figure', model: 'our list: program e acts as toy e mod 6',
      beats: beats(T6, [
        { say: 'Recursively enumerable: some program lists the set, or halts on exactly its members.', concept: 'recursively enumerable' },
        { say: 'Dovetailing: in round r, each input c < r gets step r − c.', concept: 'dovetailing' },
        `After round r, r(r + 1)/2 steps: ${V.DOVE_STEPS.find((d) => d.r === 10).n} after 10 rounds.`,
        `The painter inks each program that halts on itself: ${V.K_TRUE.length} by round ${V.LAST_ROUND}.`,
        `${V.BARE} cells stay bare: no painter lists the ground of halting.`,
        'Numbers have no shape: the sheet was only our layout.',
      ]),
      camera: phoned(W16(24), cuts([[0, PH.easel], [5.1, PH.slate], [13.1, PH.easel], [20.9, PH.line]])),
      shots: stepShots(PAINT_SHOTS),
    },
    {
      id: 'ground', dur: 20, title: 'Figure and ground',
      beats: beats(T6.slice(0, 5), [
        'The even numbers: one painter lists them, another the odd ones.',
        'Theorem: a set is decidable exactly when it and its complement are listable.',
        'Proof: run both listers a step each; exactly one finds x.',
        'So the ground of halting cannot be listed, or halting would be decidable.',
        { say: 'GEB\'s figure and ground: a listable figure whose ground is not.', concept: 'figure and ground' },
      ]),
      camera: phoned(W16(20), cuts([[0, PH.easel], [9.1, PH.slate], [17.1, PH.easel]])),
      shots: stepShots(GROUND_SHOTS),
    },
    {
      id: 'hold', dur: 14, title: 'Defeat the decider',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: choose three rules of thumb to play h.',
        'For each, D is built from it and run on its own number.',
        'Every one is wrong about its own D.',
      ]),
      hold: { at: 9.4, id: 'decider' },
      camera: phoned(W16(14), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 14, title: 'Two ways deeper',
      beats: beats(T6.slice(0, 3), [
        { say: 'Hilbert\'s Entscheidungsproblem asked for a validity decider; halting says none exists.', concept: 'Entscheidungsproblem' },
        { say: 'Incompleteness from undecidability: a sound, listed theory of arithmetic misses true sentences.', concept: 'incompleteness from undecidability' },
        'Both dives start from scenes you have seen.',
      ]),
      camera: phoned(W16(14), cuts([[0, PH.fork]])),
      shots: shots(T6.slice(0, 3)),
    },
    {
      id: 'coda', dur: 12, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: can halting be listed? Ground: yes, but never its complement.',
        'Next: episode 17, fixed points. In GEB: episodes 15, 3 and 13.',
      ]),
      camera: phoned(W16(12), cuts([[0, PH.coda], [6.0, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the halting problem, reductions, Rice\'s theorem, recursively enumerable sets and figure and ground; read before the design: R. Zach and the Open Logic Project, "Computability Theory" (halting, c.e. sets, Theorem: computable iff c.e. and co-c.e., many-one reduction, Rice\'s theorem; open textbook, CC BY) and "Undecidability" (the halting problem, the decision problem), the Stanford Encyclopedia of Philosophy, "Computability and Complexity"; on how a canal lock is built: Wikipedia, "Lock (water navigation)"',
  href: 'https://builds.openlogicproject.org/content/computability/computability-theory/computability-theory.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every row, verdict, step count and round on screen is computed by js/core/gebf/halting.js and gf16-cinema.js (with turing.js underneath): the six programs and twenty deciders are our models, their behaviour known by construction. The theorems are proved on screen; the samples only picture them.',
});

export const CAST = Object.freeze([
  part('the diagonal argument', 'ledger', 'ink', 'ledger',
    'row e of the ledger is program e, column x its input, 1 where it halts; the ink stripe runs down the diagonal; the gold row D flips each striped cell and so differs from every row', 'a dark ledger page on a wooden cover on legs, an ink stripe down its diagonal, an inkwell beside it',
    'gf16.ledger', 'A ledger of six rows looks finished; the argument is about every row of an endless list, and our six rows are only a sample of it.'),
  part('a refuted decider', 'stamp', 'wax', 'refute',
    'each wax token is one rule of thumb tried as h; it is stamped red when the D built from it, run on its own number, does the opposite of what the rule said', 'a wooden tray of twenty wax tokens, the refuted ones stamped red, a plaque naming the rule in hand',
    'gf16.refute', 'A stamp marks a token for good; the refutation is a computation that must be redone for each new rule, and twenty tokens do not stand for every rule.'),
  part('reduction', 'canal', 'water', 'lock',
    'the boat of problem A enters the lock, the chamber falls, and it leaves into canal B changed: (e, x) becomes eₓ; if B could be navigated, so could A', 'a stone lock cut open along its length, three reaches of water stepping down, two wooden gates with balance beams, a boat',
    'gf16.lock', 'A lock moves boats both ways; a reduction carries answers one way only, so a boat sent back from B to A finds the gates shut.'),
  part('figure and ground', 'easel', 'ink', 'painters',
    'each cell of the sheet is a program\'s number; the figure painter inks a cell when dovetailing sees that program halt on itself; for halting no ground painter exists, and bare cells stay bare', 'an easel with a dark sheet of numbered cells and a brass arm carrying a brush, an empty stand beside it',
    'gf16.painters', 'Numbers have no shape; the square sheet is our layout, so the cells are re-laid in a line and nothing about the set changes.'),
]);
export const STEP_SHOTS = stepShots; export const R2 = r2;
