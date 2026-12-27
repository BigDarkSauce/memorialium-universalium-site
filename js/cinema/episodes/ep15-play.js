/**
 * Episode 15 of the GEB cinema, "Church, Turing and halting": the screenplay (pure data) and its cast. A wax ribbon of
 * squares and a brass clockwork head play Turing's machine; two thread looms weave the same cloth by two methods (the
 * thesis); a glass-bead abacus stops with its answer (computability); two brass tops spin while their machines run
 * (the halting question); a table of glass beads and stones, its diagonal flipped into a row of embers, and a thread
 * knot pulled through itself carry Turing's argument. Words are original; every machine, step, mark, table and sum on
 * screen is computed (js/core/geb/machine.js, loops.js, js/core/geb/halting-cinema.js; tests/cinema-ep15.test.mjs).
 *
 * Shot keys (ep15-forms.js): dust, tape:blank, tape:two:k (the lesson's two-state machine after k steps), loom,
 * abacus:m,n,k (k beads slid), tablets, glasses, whirl, tops, table, table:diag, table:flip, table:try:k, knot.
 */
import { build } from '../../core/cinema/timeline.js';
import { ruleText, TWO } from '../../core/geb/halting-cinema.js';
import { phonedPlay } from './ep15-stand.js';

const FRONT = (z = 10.4, y = 1.0, x = 0, span = 11) => ({ pos: [x, y, z], look: [0, 0.2, 0], span });
const RUN_AT = (k) => 2.0 + (k - 1) * 2.4;

/** The screenplay before phone frames (deep dives 1 and 2 reuse its scenes and frame them for their own captions). */
export const RAW = Object.freeze({
  id: 'ep15',
  title: 'Church, Turing and halting',
  scenes: [
    {
      id: 'clerk', dur: 14, title: 'Work by rule',
      beats: [
        { at: 0.6, say: 'Some work needs no insight: only rules, followed step by step.' },
        { at: 5.6, say: 'Long division. Sorting cards. Checking a proof line by line.' },
        { at: 10.0, say: 'Could a machine do all such work?' },
      ],
      camera: [{ at: 0, pos: [0, 4.6, 13], look: [0, -0.8, 0], span: 13 }, { at: 14, ...FRONT(10.8, 1.1) }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 5.8, key: 'tape:blank', dur: 2.6, stagger: 0.6, lift: 1.2, size: 6 }],
    },
    {
      id: 'tape', dur: 16, title: 'The machine',
      beats: [
        { at: 0.4, say: 'Turing\'s answer, a Turing machine: a ribbon of squares, blank or marked.', concept: 'Turing machine' },
        { at: 5.4, say: 'A head reads one square, writes, and steps left or right.' },
        { at: 10.6, say: 'Its whole mind is one state and a table of four rules.' },
      ],
      math: { at: 10.6, text: ruleText(TWO) },
      camera: [{ at: 3, ...FRONT(10.4, 1.2) }, { at: 16, ...FRONT(10.0, 1.3, 0.5) }],
      shots: [{ at: 0.5, key: 'tape:two:0', dur: 2.4, stagger: 0.4, lift: 0.9 }],
    },
    {
      id: 'run', dur: 24, title: 'A run', hold: { at: 0.3, id: 'head' },
      beats: [
        { at: 0.4, say: 'Your turn first: be the head, and follow the table.' },
        { at: 5.6, say: 'Each tick the gear turns one tooth: only the next step.' },
        { at: 10.8, say: 'No step looks ahead. Nothing in it understands the task.' },
        { at: 15.6, say: 'Six steps, four marks, then the halt state. It stops.' },
      ],
      camera: [{ at: 2, ...FRONT(10.0, 1.2, 0.2) }, { at: 24, ...FRONT(10.4, 1.0, -0.6) }],
      shots: [1, 2, 3, 4, 5, 6].map((k) => ({ at: RUN_AT(k), key: `tape:two:${k}`, dur: 1.0, stagger: 0.1, lift: 0.3 })),
    },
    {
      id: 'thesis', dur: 20, title: 'Two looms',
      beats: [
        { at: 0.4, say: 'Church described such work with functions; Turing, with tapes.' },
        { at: 5.4, say: 'Two looms, two methods. Both weave exactly the same cloth.' },
        { at: 10.4, say: 'The Church–Turing thesis: whatever rules can compute, a Turing machine can.', concept: 'Church–Turing thesis' },
        { at: 15.4, say: 'A thesis, not a theorem: no one can prove it.' },
      ],
      camera: [{ at: 3, ...FRONT(11.2, 1.0, 0, 9.6) }, { at: 20, ...FRONT(10.8, 1.4, 0.6, 9.6) }],
      shots: [{ at: 0.5, key: 'loom', dur: 3.6, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'versions', dur: 22, title: 'Weak and bold',
      beats: [
        { at: 0.4, say: 'The thesis can be stated weakly, or more and more boldly.' },
        { at: 4.6, say: 'Weakest: any method that can be taught in words can be programmed.' },
        { at: 9.0, say: 'Standard: any sure way of sorting numbers can be programmed.' },
        { at: 13.4, say: 'Bolder: a head and a program take matching steps, on some level.' },
        { at: 17.8, say: 'Boldest: every cell can be simulated, so every process of a mind can.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, 8.4) }, { at: 22, ...FRONT(10.2, 0.9, 0.5, 8.4) }],
      shots: [{ at: 0.4, key: 'tablets', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'steps', dur: 20, title: 'Hourglasses',
      beats: [
        { at: 0.4, say: 'Multiply in your head or on a chip: bigger numbers take longer.' },
        { at: 5.6, say: 'Digit by digit: twice the digits, four times the steps.' },
        { at: 10.6, say: 'Time that grows with the digits is the mark of steps, not of insight.' },
        { at: 15.0, say: 'The bold thesis: head and machine match step for step, digit by digit.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.8, 0, 10) }, { at: 20, ...FRONT(10.4, 1.1, -0.6, 10) }],
      shots: [{ at: 0.4, key: 'glasses', dur: 3.0, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'computable', dur: 18, title: 'An abacus',
      beats: [
        { at: 0.4, say: 'An abacus adds 3 and 4, one bead slid per pass.' },
        { at: 6.0, say: 'Four slides, then it stops, with 7 on the wire.' },
        { at: 11.6, say: 'Computable means this: some machine always stops with the right answer.', concept: 'computability' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 0.9) }, { at: 18, ...FRONT(10.0, 1.2, -0.5) }],
      shots: [{ at: 0.4, key: 'abacus:3,4,0', dur: 2.8, stagger: 0.5, lift: 0.8 },
        ...[1, 2, 3, 4].map((k) => ({ at: 6.0 + (k - 1) * 1.6, key: `abacus:3,4,${k}`, dur: 1.0, stagger: 0.1 }))],
    },
    {
      id: 'tops', dur: 20, title: 'Two tops',
      beats: [
        { at: 0.4, say: 'Two machines, two spinning tops. A top falls when its machine halts.' },
        { at: 6.0, say: 'This one halts at step six. That one has not stopped.' },
        { at: 11.0, say: 'The halting problem: will a program, on an input, ever stop?', concept: 'the halting problem' },
        { at: 15.6, say: 'Watching longer cannot tell you. A slow top may still fall.' },
      ],
      camera: [{ at: 3, pos: [0, 1.6, 10.2], look: [0, -0.8, 0], span: 10.5 }, { at: 20, pos: [-0.8, 1.3, 9.8], look: [0, -0.8, 0], span: 10.5 }],
      shots: [{ at: 0.4, key: 'tops', dur: 2.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'decider', dur: 16, title: 'A decider',
      beats: [
        { at: 0.4, say: 'Suppose a decider D could answer it, for every program and input.' },
        { at: 5.4, say: 'Lay out D\'s answers: program by input, halts or runs forever.' },
        { at: 10.8, say: 'Glass beads for halts. Stones for runs forever.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, 9) }, { at: 16, ...FRONT(10.2, 0.8, 0.5, 9) }],
      shots: [{ at: 0.4, key: 'table', dur: 3.0, stagger: 0.5, lift: 1.0 }],
    },
    {
      id: 'contrary', dur: 22, title: 'The contrary',
      beats: [
        { at: 0.4, say: 'Read down the diagonal: each program, fed its own number.' },
        { at: 5.4, say: 'Build C to do the opposite, square by square: embers.' },
        { at: 10.4, say: 'Lay C over each row in turn. The diagonal always disagrees.' },
        { at: 17.4, say: 'So C is no row of the table. Yet C is a program.' },
      ],
      camera: [{ at: 3, ...FRONT(10.8, 0.4, 0, 9.5) }, { at: 22, ...FRONT(10.6, 0.3, -0.4, 9.5) }],
      shots: [{ at: 0.4, key: 'table:diag', dur: 1.6, stagger: 0.3 }, { at: 5.6, key: 'table:flip', dur: 2.2, stagger: 0.4, lift: 0.6 },
        ...[0, 1, 2, 3, 4].map((k) => ({ at: 10.4 + k * 1.4, key: `table:try:${k}`, dur: 0.7, stagger: 0.1, lift: 0.2 }))],
    },
    {
      id: 'knot', dur: 18, title: 'The knot',
      beats: [
        { at: 0.4, say: 'Now feed C its own number. Does C halt?' },
        { at: 4.8, say: 'If D says it halts, C runs forever. If forever, C halts.' },
        { at: 10.0, say: 'Asked about itself, D is wrong. No such decider can exist.' },
        { at: 14.4, say: 'So the thesis has a limit: some questions no machine answers.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.8, 0, 9) }, { at: 18, ...FRONT(9.8, 1.4, 0.7, 9) }],
      shots: [{ at: 0.4, key: 'knot', dur: 3.4, stagger: 0.6, lift: 1.0 }],
    },
    {
      id: 'church', dur: 20, title: 'The whirlpool',
      beats: [
        { at: 0.4, say: 'Some questions end in a fixed number of looks: is this string well formed?' },
        { at: 5.6, say: 'Others need a search with no bound: is this string a theorem?' },
        { at: 10.8, say: 'Church, 1936: no method sorts all theorems of arithmetic from nontheorems.' },
        { at: 15.6, say: 'And Tarski: truth in arithmetic cannot even be defined inside arithmetic.' },
      ],
      camera: [{ at: 3, pos: [0, 6.6, 9.6], look: [0, -1.0, -0.4], span: 9.5 }, { at: 20, pos: [1.0, 5.8, 9.4], look: [0, -1.0, -0.4], span: 9.5 }],
      shots: [{ at: 0.4, key: 'whirl', dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'coda', dur: 13, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So a machine can do anything I can do by rule?' },
        { at: 4.6, who: 'Ground', say: 'Anything, except answer every question about machines.' },
        { at: 8.8, say: 'Next: strange loops, where climbing brings you back.' },
      ],
      camera: [{ at: 3, ...FRONT(11, 1.1) }, { at: 13, pos: [0, 4.6, 13], look: [0, -0.8, 0], span: 13 }],
      shots: [{ at: 0.4, key: 'tape:blank', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 7.0, key: 'dust', dur: 5.0, stagger: 0.7, lift: 0.6 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  clerk: [[0, [0.03, 0.89, -0.62], 12.68], [6.4, [0.05, 1.22, -0.42], 11.74], [10.8, [0.05, -0.73, 0.08], 11.07]],
  tape: [[0, [-0.05, -0.73, 0.08], 11], [6.2, [-0.04, -0.15, 0.04], 11]],
  run: [[0, [0.05, -0.15, 0.06], 11]],
  thesis: [[0, [-0.02, 1.42, -0.11], 9.6], [6.2, [0.03, -0.17, 0.01], 9.6]],
  versions: [[0, [-0.04, 1.32, -0.02], 8.4], [5.4, [-0.04, 0.17, 0.03], 8.4]],
  steps: [[0, [0.03, 1.46, -0.09], 10], [6.4, [0.01, 0.17, -0.03], 10]],
  computable: [[0, [0.01, 1.66, -0.09], 11], [6.8, [0.03, -0.29, 0.06], 11]],
  tops: [[0, [-0.05, -0.96, 0.04], 10.5]],
  decider: [[0, [0.05, 1.41, -0.07], 9], [6.2, [0.02, 0.41, -0.01], 9]],
  contrary: [[0, [-0.07, 0.41, 0.02], 9.5]],
  knot: [[0, [-0.03, 1.39, -0.09], 9], [5.6, [-0.04, -0.12, 0.01], 9]],
  church: [[0, [0.05, -0.07, -1.16], 9.5], [6.4, [0.03, -0.55, -1.4], 8.6]],
  coda: [[0, [-0.06, 1.64, -0.11], 11], [5.4, [0, 1.34, -0.25], 11.74], [9.6, [0.01, 0.81, -0.61], 12.85]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Halting problem; Church–Turing thesis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Halting_problem',
  note: 'Captions and dialogue are original; every machine, step, mark, table and sum on screen is computed.',
});

const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

/** The cast: anchors from the station's palette (js/cinema/palettes.js, halting), each part proved in ep15-rigor.js. */
export const CAST = Object.freeze([
  C('a Turing machine\'s tape', 'ribbon', 'wax', 'tape', 'the tape holds squares that are read and rewritten one at a time', 'a ribbon of wax squares, each pressed with a mark or left smooth', 'halting.tape',
    'a real ribbon ends and wax wears out; a Turing tape is endless in both directions'),
  C('the head that does only the next step', 'clockwork', 'brass', 'run', 'one rule per tick, chosen by state and square read', 'a gear that turns one tooth per tick and nothing more', 'halting.step',
    'a clockwork gear turns the same way every time; the head may step left or right'),
  C('the halting question', 'spinning top', 'brass', 'tops', 'will the run ever stop', 'will the top ever fall; watching longer never tells', 'halting.watch',
    'a real top always falls in the end; some machines truly run forever'),
  C('the Church–Turing thesis', 'loom', 'thread', 'thesis', 'different methods of computing reach the same functions', 'two looms built differently weave the same cloth', 'halting.thesis',
    'the check covers one function on small inputs; the thesis itself cannot be proved by any computation'),
  C('computability', 'abacus', 'glass', 'computable', 'a function is computable when a fixed procedure always stops with its value', 'beads slid by fixed moves until the answer stands on the wire', 'halting.computable',
    'an abacus has few beads; a computable function must stop on every one of infinitely many inputs'),
  C('steps that take time', 'hourglass', 'sand', 'steps', 'more digits need more one-digit steps, so the work takes longer', 'more sand takes longer through the same neck', 'halting.slows',
    'sand falls by gravity alone; the steps of a calculation follow rules and could be taken in other orders'),
  C('a search with no bound', 'whirlpool', 'water', 'church', 'a search for an answer with no bound fixed in advance may never come back', 'a whirlpool may hold what falls in for ever', 'halting.search',
    'a whirlpool can be watched holding things; an endless search looks just like a slow one'),
  C('the decider fed to itself', 'knot', 'thread', 'knot', 'C asks the decider about C itself, then does the opposite', 'a rope passed back through its own loop and pulled tight', 'halting.self',
    'a knot holds fast when pulled; the self-question leaves no consistent answer at all'),
]);
