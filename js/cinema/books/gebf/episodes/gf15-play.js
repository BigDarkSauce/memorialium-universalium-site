/**
 * Film gf15 of the GEB foundations (book gebf), "Turing machines and the Church-Turing thesis": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf15) and coverage/s4.json; the narration
 * is in our own words from phase3/ch15.md. Every number in a caption is computed (./gf15-values.js).
 *
 *   parts      states, alphabet, table; a configuration is finite though the tape is unbounded      (ch15.A.1)  [tape]
 *   tape       the unary adder run step by step: 111011 → 11111 in 8 steps; the invariant            (A.2)       [tape]
 *   increment  binary increment: 1011 → 1100 in 3 steps, 1111 → 10000 in 5; the invariant             (A.2)       [tape]
 *   copier     marks: a single head commutes; 6, 15, 45, 153, 561 steps                              (A.2)       [tape]
 *   decide     conventions; halted, stuck, still running; partial functions; decide and recognise    (A.3)       [tape]
 *   card       the adder's table as a card: 5 rules × 5 fields in unary; machines can be listed      (C.1)       [musicbox]
 *   musicbox   the universal machine runs the card: the same 9 configurations, its own 1480 steps  (C.2)       [musicbox]
 *   levels     program as data, self-application, two levels of one run                             (C.3)       [musicbox]
 *   rivers     the thesis: an informal idea on one side; a thesis, not a theorem; what would refute it (D.1)     [rivers]
 *   springs    the evidence: equivalences as theorems; four models agree on 25 of 25 sums           (D.2)       [rivers]
 *   versions   kinds of claim: mathematics, physics, philosophy                                       (D.3)       [rivers]
 *   hold       busy beaver, 2 states                                                                   (hold)
 *   fork       the two dives: many machines, one class; the busy beaver                               (bridge)
 *   coda       Figure and Ground; gf16; GEB's ep09 levels, ep10 minds, ep15 halting
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr, keyed, wide, shots } from './gf14-play.js';
import * as V from './gf15-values.js';

export { phoned, cuts, fr, keyed, wide, shots };
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const r1 = (x) => Math.round(x * 100) / 100;
const at = (t, pos, look, span) => ({ at: t, pos, look, span });
/** The station's wide shot: the whole bench and the slate, the eye a little above the work. lift raises the eye (for the sea). */
export const W = (d, look = [-0.3, -0.55, 0], span = 10.4, lift = 1.45, dist = 8.7) => [at(0, [look[0], look[1] + lift, dist], look, span), at(d, [look[0] + 0.25, look[1] + lift + 0.05, dist - 0.3], [look[0] + 0.1, look[1], 0], span)];

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  slate: fr([2.95, -0.3, 0], 4.6), rig: fr([-2.35, -0.55, 0], 5.4), board: fr([-2.35, 0.3, 0], 4.6), box: fr([-2.6, -0.5, 0], 5.0), card: fr([-2.8, -0.2, 0], 4.4),
  sea: fr([-2.35, -0.9, 0], 5.2), sea2: fr([-2.15, -0.8, 0], 5.75), lv: fr([-2.2, -0.85, 0], 5.4), versions: fr([-2.3, 0.35, 0], 5.6), hold: fr([-2.2, -0.2, 0], 5.6), fork: fr([-2.2, -0.6, 0], 5.8), coda: fr([-2.4, -0.4, 0], 5.4), next: fr([2.8, -0.3, 0], 4.4),
});

/** Levels: close on the box and its two cards for the whole scene (they are its subject; the phone turns to the slate). */
const LEVELS_CAM = [at(0, [-2.15, -0.15, 6.7], [-2.15, -1.15, 0], 6.4), at(16, [-1.95, -0.1, 6.4], [-1.95, -1.15, 0], 6.4)];
/** Which channels are lit while each caption of 'springs' holds: exactly the models that caption names (0 Turing, 1 μ, 2 λ, 3 registers, 4 Post's worker of 1936). */
export const SPRING_LIT = Object.freeze([[0.4, [0, 1]], [4.4, [0, 2, 3, 4]], [8.4, [0, 1, 2, 3]], [12.4, [0]], [16.4, []]].map(([t, s]) => Object.freeze([t, Object.freeze(s)])));
export const MODEL_WORDS = Object.freeze(['Turing', 'μ', 'λ', 'egister', 'Post']);
/** The adder's run: the start, then one shot per step. */
export const ADD_SHOTS = Object.freeze([0.4, ...Array.from({ length: V.ADD.steps }, (_, k) => r1(4.0 + 1.5 * k))]);
/** Increment: 1011 from 0.4 (three steps), then 1111 from 9.4 (five steps). */
export const INC_SHOTS = Object.freeze([0.4, ...Array.from({ length: V.INC_A.steps }, (_, k) => r1(4.0 + 1.4 * k)), 9.4, ...Array.from({ length: V.INC_B.steps }, (_, k) => r1(11.0 + 1.4 * k))]);
export const COPY_SHOTS = Object.freeze([0.4, 4.4, 6.4, 8.4, 12.4]);
/** The universal machine: the start, then one shot per simulated step. */
export const MB_SHOTS = Object.freeze([0.4, ...Array.from({ length: V.UNIV.steps }, (_, k) => r1(5.0 + 1.6 * k))]);
const STEP = (t) => ({ at: t, dur: 0.6, stagger: 0.1 });
const runShots = (ts) => [{ at: ts[0], dur: 3.0, stagger: 0.6, lift: 0.8 }, ...ts.slice(1).map(STEP)];

export const PLAY = Object.freeze(keyed({
  id: 'gf15',
  title: 'Turing machines and the Church-Turing thesis',
  scenes: [
    {
      id: 'parts', dur: 18, title: 'Tape, head and table',
      beats: beats(T, [
        { say: 'A Turing machine: finitely many states, a finite alphabet, a table of rules.', concept: 'Turing machine' },
        'The tape runs on both ways; all but finitely many cells are blank.',
        'One step: read the cell, write, move one cell, change state.',
        { say: 'A configuration is state, head position and the written cells: finite.', concept: 'configuration' },
      ]),
      camera: phoned(W(18), cuts([[0, PH.rig], [5.1, PH.board], [9.1, PH.rig], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'tape', dur: 24, title: 'Adding by hand', model: 'our machine: a unary adder of five rules',
      beats: beats(T, [
        'Our adder: 3 and 2 in unary, 111 0 11, head at the left.',
        'In A it runs over the first ones, keeping them.',
        'At the gap: write 1, move right, go to B.',
        'B runs to the blank, steps back to C; C erases one 1.',
        `${V.ADD.steps} steps leave ${V.ADD_OUT}; all ${V.ADD_ALL} sums up to 4 + 4 check.`,
        'Invariant: the ones number a + 1 + b until C erases one.',
      ]),
      camera: phoned(W(24), cuts([[0, PH.rig], [21.1, PH.slate]])),
      shots: runShots(ADD_SHOTS),
    },
    {
      id: 'increment', dur: 20, title: 'Carrying in binary', model: 'our machine: a binary counter of three rules',
      beats: beats([0.4, 4.4, 9.4, 13.4, 16.6], [
        'Binary increment: start on the rightmost bit, in state C, the carry.',
        `On 1 write 0 and move left; on 0 write 1 and halt: ${V.INC_OUT[0]}.`,
        'On 1111 the carry runs off the left end into a blank.',
        `${V.INC_B.steps} steps give ${V.INC_OUT[1]}. Checked on all ${V.INC_ALL} numbers from 0 to 63.`,
        'Invariant: tape value plus the carry at the head never changes.',
      ]),
      camera: phoned(W(20), cuts([[0, PH.rig], [17.3, PH.slate]])),
      shots: runShots(INC_SHOTS),
    },
    {
      id: 'copier', dur: 18, title: 'A head that must commute', model: 'our machine: a copier of five states',
      beats: beats(T.slice(0, 4), [
        'To copy 111, the head marks the one it is copying: X.',
        'It walks past the gap, writes a 1, walks back, restores the mark.',
        `${V.COPY_N} ones take ${V.COPY.steps} steps: ${V.COPY_OUT}.`,
        `Copying ${L(V.COPY_STEPS.map((c) => c.n))} ones takes ${L(V.COPY_STEPS.map((c) => c.steps))} steps.`,
      ]),
      camera: phoned(W(18), cuts([[0, PH.rig], [13.1, PH.slate]])),
      shots: runShots(COPY_SHOTS),
    },
    {
      id: 'decide', dur: 18, title: 'Halting, sticking, running on',
      beats: beats(T.slice(0, 4), [
        'Fixed conventions: input written on a blank tape, output read when it halts.',
        `Three outcomes: halts; stuck with no rule; still running after ${V.LOOP_CUT} steps.`,
        'No halt, no output: machines compute partial functions, as μ-search did.',
        'Decide: always halt with yes or no. Recognise: halt on yes alone.',
      ]),
      camera: phoned(W(18), cuts([[0, PH.rig], [5.1, PH.board], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'card', dur: 18, title: 'A table becomes a card',
      beats: beats(T.slice(0, 4), [
        'Number the states and symbols; write each rule as five unary fields.',
        `The adder: ${V.CARD_ROWS.length} rules of 5 fields, ${V.CARD.length} symbols of 0 and 1.`,
        'A hole for each 1: one row of holes per rule.',
        'Every table is a finite string, so the machines can be listed.',
      ]),
      camera: phoned(W(18), cuts([[0, PH.card], [9.1, PH.box], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'musicbox', dur: 24, title: 'One box plays every card',
      beats: beats([0.4, 4.4, 9.4, 13.4, 17.4, 20.8], [
        { say: 'The universal machine: one fixed table that runs any card it is given.', concept: 'universal machine' },
        'Its tape holds the card, the state, and the simulated tape with a mark.',
        { say: 'Each step: find the rule that matches, write, move the mark.', concept: 'simulation' },
        `It passes through the adder's ${V.ADD.configs.length} configurations, in order.`,
        `It takes ${V.UNIV.uSteps} steps of its own for the adder's ${V.UNIV.steps}.`,
        'Halting with the same tape: by induction on the steps.',
      ]),
      camera: phoned(W(24), cuts([[0, PH.box], [21.5, PH.slate]])),
      shots: runShots(MB_SHOTS),
    },
    {
      id: 'levels', dur: 16, title: 'A program is data',
      beats: beats(T.slice(0, 4), [
        'The box never changes; the card makes it every machine.',
        `One adder step, about ${V.U_PER} box steps: one run, two levels of description.`,
        'Feed a machine its own card: self-application, next station\'s seed.',
        'A music box does not compute; the card is a table, not a tune.',
      ]),
      camera: phoned(LEVELS_CAM, cuts([[0, PH.lv]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'rivers', dur: 18, title: 'Five springs, one sea',
      beats: beats(T.slice(0, 4), [
        { say: 'Church-Turing thesis: whatever is effectively calculable, a Turing machine computes.', concept: 'Church-Turing thesis' },
        'Effective: exact finite rules, followed by rote, with paper and time.',
        'A thesis, not a theorem: one side is an informal idea.',
        'Refuted by a rote method everyone accepts that no machine follows.',
      ]),
      camera: phoned(W(18, [-0.2, -1.0, 0], 10.4, 3.6, 8.7), cuts([[0, PH.sea], [5.1, PH.slate], [9.1, PH.sea]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'springs', dur: 20, title: 'Where the rivers meet',
      beats: beats(T, [
        'Each confluence a theorem: Turing machines equal μ-recursive functions, by the normal form.',
        'Register machines, λ-calculus and Post\'s worker equal Turing machines too.',
        `Recomputed: Turing, μ, registers, λ agree on a + b, ${V.AGREE} of 25.`,
        'Turing\'s analysis: finitely many states of mind, bounded attention, symbols.',
        'Evidence, not proof: the shore stays dashed.',
      ]),
      camera: phoned(W(20, [-0.2, -1.0, 0], 10.4, 3.6, 8.7), cuts([[0, PH.sea], [9.1, PH.sea2], [13.1, PH.slate], [17.1, PH.sea2]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'versions', dur: 16, title: 'Three kinds of claim',
      beats: beats(T.slice(0, 4), [
        'GEB lists versions of the thesis, in our own words here.',
        'Rote calculation by a person: a claim about mathematics.',
        'Brain parts simulable, physics computable: claims about nature.',
        'Mind as isomorphic program, or beyond physics: claims of philosophy.',
      ]),
      camera: phoned(W(16, [-0.3, -0.8, 0], 10.4, 2.6, 8.4), cuts([[0, PH.versions], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'hold', dur: 14, title: 'Busy beaver, two states',
      beats: beats([0.4, 4.4, 8.6], [
        { say: 'Your turn: fill a two-state table, started on a blank tape.', concept: 'busy beaver' },
        'It must halt; count the ones it leaves.',
        `Leave ${V.BB2.ones} ones, the most two states can.`,
      ]),
      hold: { at: 9.4, id: 'beaver2' },
      camera: phoned(W(14), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 14, title: 'Two ways deeper',
      beats: beats(T.slice(0, 3), [
        'More tapes, folded tapes, counters: the class never changes.',
        'Busy beavers: a well-defined number no machine computes.',
        'Both dives start from scenes you have seen.',
      ]),
      camera: phoned(W(14), cuts([[0, PH.fork]])),
      shots: shots(T.slice(0, 3)),
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: one box runs every card? Ground: and cannot always say which halt.',
        'Next: gf16, halting. GEB: ep09 levels, ep10 minds, ep15 halting.',
      ]),
      camera: phoned(W(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Turing machines, the universal machine and the Church-Turing thesis; read before the design: the Stanford Encyclopedia of Philosophy, "Turing Machines" (definition, the universal machine, variants) and "The Church-Turing Thesis" (statement, evidence, what would refute it, physical versions), and Wikipedia, "Universal Turing machine"; on how the shown things are built: Wikipedia, "Music box" and "Book music"',
  href: 'https://plato.stanford.edu/entries/church-turing/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every run, tape, step count and verdict on screen is computed by js/core/gebf/turing.js (the adder, the counter, the copier, encode, decode, universal) and gf15-cinema.js (register machines, Church numerals, the four sums). The thesis is stated as a thesis; the equivalences named are theorems of the literature, and only the four sums are recomputed here.',
});

export const CAST = Object.freeze([
  part('a Turing machine', 'clockwork', 'brass', 'tape',
    'the brass head over the tape is the machine\'s single point of attention: it reads the cell under its pointer, writes, moves one cell and turns its gear one tooth; the board above holds the table, its lit row the rule in use', 'a paper tape between two rolls, a brass head hanging from a rail over it, a board of rules above',
    'gf15.tape', 'Paper runs out and a roll has an end; the tape is never used up, but at every step only finitely much is written, so mist hides the rolls\' far side.'),
  part('a table as data', 'punched card', 'wax', 'card',
    'each row of holes is one rule of the table, its five fields written in unary, a hole for each 1 and a gap between fields', 'a wax card standing in the slot of a brass music box, rows of punched holes',
    'gf15.card', 'A card is read by levers that rise through holes; the code is a string of symbols that a machine reads one square at a time, and the holes carry no tune.'),
  part('the universal machine', 'music box', 'brass', 'musicbox',
    'the brass box never changes; fed the adder\'s card it passes through the adder\'s configurations in order, its own steps counted beside the adder\'s', 'a brass music box with a comb and an open lid, a card in its slot, a tape beside it',
    'gf15.musicbox', 'A music box does not compute; the card is a table, not a tune, and the box reads its own simulated tape at every step.'),
  part('the Church-Turing thesis', 'river', 'water', 'rivers',
    'each spring is one definition of computable, each river its class of functions, the sea the one class they all reach; the dashed shore is effective calculability, an idea that is not a model', 'five stone hills with springs, rivers in glass channels, one sea with a dashed chalk shore',
    'gf15.rivers', 'Rivers meet because water runs downhill; the models meet because of proofs of equivalence, and the shore stays dashed: no proof can show the sea fills an informal idea.'),
]);
