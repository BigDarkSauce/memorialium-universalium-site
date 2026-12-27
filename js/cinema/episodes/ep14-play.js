/**
 * Episode 14 of the GEB cinema, "Self-reference and self-replication": the screenplay (pure data), its index, credit
 * and cast.
 *
 * The argument, in order:
 *   1. A seed holds the recipe for what makes more seeds. How can anything carry a description of itself?
 *   2. A quine: a program of two parts, an instruction and that instruction quoted; run, it prints itself (a brass press
 *      printing the sheet it was set from).
 *   3. In a cell: DNA, two strands paired A–T, C–G, weakly bonded so they part easily, ten pairs to a turn.
 *      Transcription copies a gene into messenger RNA (T read as U); ribosomes read it in codons into a protein
 *      (the genetic code); the protein folds, and its fold is its job (some proteins copy DNA).
 *   4. Typogenetics: strands read in pairs into enzymes; each enzyme folds, and its fold picks the letter it binds to; bound,
 *      it walks the strand, copying in copy mode onto an upside-down partner, searching, inserting, cutting; when it runs
 *      off the strand the two strands part. Our strand ACTCTCTATAGAGAGT codes the enzyme that copies it into two of itself,
 *      and the copies do the same (self-replication). The learner builds an enzyme for ACGT (the hold).
 *   5. Strands are both the data and the program: that two-way street is the Central Dogma, and it maps onto Gödel's
 *      construction (DNA onto strings of TNT, the genetic code onto the Gödel code, self-copying onto self-reference).
 * Words are original; every strand, codon, amino acid, enzyme, fold and copy is computed (js/core/geb/genetic.js,
 * quine.js, typogenetics-cinema.js; tests/cinema-ep14.test.mjs).
 *
 * Shot keys (ep14-forms.js): dust, seed, press:0|1, helix, rna, gene, fold, typo:strand|fold, run:k, part, split:g, dogmap, mirror.
 */
import { build } from '../../core/cinema/timeline.js';
import { precede } from '../../core/geb/quine.js';
import { phonedPlay } from './ep14-stand.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
/** The program the press runs and prints (js/core/geb/quine.js precede). */
export const PROGRAM = precede('print this twice, first in quotes');
/** The hold: build an enzyme that copies ACGT whole. */
export const HOLD = Object.freeze({ id: 'enzyme', start: '', strand: 'ACGT', palette: Object.freeze(['cop', 'mvr', 'rpy', 'rpu', 'off']), maxLen: 6 });

const RAW = Object.freeze({
  id: 'ep14',
  title: 'Self-reference and self-replication',
  scenes: [
    {
      id: 'seed', dur: 14, title: 'A seed',
      beats: [
        { at: 0.8, say: 'A seed grows into a plant that bears more seeds.' },
        { at: 6.0, say: 'How can a thing carry a recipe that includes itself?' },
      ],
      camera: [{ at: 0, pos: [0, 3.5, 13.5], look: [0, -0.2, 0], span: 8 }, { at: 14, ...FRONT(9.8, 0.6, 0.6, -0.2), span: 6.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'seed', dur: 5.2, lift: 1.2, stagger: 0.8, size: 6 }],
    },
    {
      id: 'press', dur: 20, title: 'The press',
      beats: [
        { at: 0.4, say: 'A program that prints its own text is called a quine.', concept: 'quine' },
        { at: 5.6, say: 'Two parts: an instruction, and the same instruction in quotes.' },
        { at: 10.6, say: 'Run it: print the quoted part in quotes, then bare.' },
        { at: 15.4, say: 'Out comes the whole program, letter for letter.' },
      ],
      math: { at: 15.0, text: PROGRAM },
      camera: [{ at: 3, ...FRONT(10.6, 0.8, 0.4, -0.3), span: 9 }, { at: 12.6, ...FRONT(10.4, 1.0, 0.7, -0.3), span: 9 }, { at: 16.0, pos: [2.0, 0.2, 6.2], look: [2.0, 0.0, 0], span: 4.4 }, { at: 20, pos: [2.1, 0.3, 6.0], look: [2.0, 0.0, 0], span: 4.4 }],
      shots: [{ at: 0.4, key: 'press:0', dur: 4.6, lift: 0.8, stagger: 0.6 }, { at: 11.2, key: 'press:1', dur: 2.4, stagger: 0.4, lift: 0.3 }],
    },
    {
      id: 'strand', dur: 16, title: 'The braid',
      beats: [
        { at: 0.4, say: 'In a cell the text is DNA: two strands of four bases.' },
        { at: 5.4, say: 'A pairs with T, C with G, by weak bonds that part easily.' },
        { at: 10.6, say: 'Each strand is the key to the other. Ten pairs make a turn.' },
      ],
      camera: [{ at: 3, pos: [0.5, 1.8, 10], look: [0, 0.3, 0], span: 7.5 }, { at: 16, pos: [-1.5, 1.2, 9.8], look: [0, 0.3, 0], span: 7.5 }],
      shots: [{ at: 0.4, key: 'helix', dur: 4.6, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'transcribe', dur: 16, title: 'Transcription',
      beats: [
        { at: 0.4, say: 'A gene is copied into messenger RNA, with U in place of T.' },
        { at: 6.0, say: 'The messenger leaves the DNA, which stays safe, and travels.' },
        { at: 11.0, say: 'DNA makes RNA; RNA makes protein. The Central Dogma.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, 0.1), span: 7.5 }, { at: 16, ...FRONT(10.0, 0.9, -0.4, 0.1), span: 7.5 }],
      shots: [{ at: 0.4, key: 'rna', dur: 4.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'code', dur: 18, title: 'Reading in threes',
      beats: [
        { at: 0.4, say: 'A ribosome reads the messenger three bases at a time.' },
        { at: 5.4, say: 'AUG starts with Met. Each codon adds an amino acid. UGA stops.' },
        { at: 11.4, say: 'This table, shared by nearly all life, is the genetic code.', concept: 'the genetic code' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, 0.1), span: 7.8 }, { at: 18, ...FRONT(10.2, 0.9, -0.4, 0.1), span: 7.8 }],
      shots: [{ at: 0.4, key: 'gene', dur: 4.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'enzyme', dur: 16, title: 'The fold',
      beats: [
        { at: 0.4, say: 'The chain folds up. Its shape decides what it does.' },
        { at: 5.6, say: 'Some proteins grip DNA and copy it.' },
        { at: 10.6, say: 'So the text builds the machine that copies the text.' },
      ],
      camera: [{ at: 3, pos: [2.2, 1.6, 9.4], look: [0, 0.4, 0], span: 7.5 }, { at: 16, pos: [-1.8, 1.2, 9.6], look: [0, 0.4, 0], span: 7.5 }],
      shots: [{ at: 0.4, key: 'fold', dur: 3.6, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'typo', dur: 22, title: 'Typogenetics',
      beats: [
        { at: 0.4, say: 'The same loop in letters alone: typogenetics.', concept: 'typogenetics' },
        { at: 5.0, say: 'Read a strand in pairs. Each pair names a command.' },
        { at: 10.2, say: 'The commands fold into an enzyme. Its fold picks the letter it binds.' },
        { at: 16.4, say: 'This enzyme: copy, find purines, find pyrimidines. It binds to A.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 0.5, 0, 0.0), span: 7 }, { at: 22, ...FRONT(9.8, 0.8, 0.3, 0.0), span: 7 }],
      shots: [{ at: 0.4, key: 'typo:strand', dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 10.4, key: 'typo:fold', dur: 3.0, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'run', dur: 20, title: 'Copy mode',
      beats: [
        { at: 0.4, say: 'Bound to the first A, it turns on copy mode.' },
        { at: 5.2, say: 'Every base it passes gets its partner, written upside down above.' },
        { at: 11.4, say: 'It runs off the end of the strand, and lets go.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.6, 0, 0.2), span: 7 }, { at: 20, ...FRONT(9.4, 0.8, 0.4, 0.2), span: 7 }],
      shots: [{ at: 0.4, key: 'run:0', dur: 3.0, lift: 0.6, stagger: 0.4 }, { at: 5.2, key: 'run:1', dur: 0.8, stagger: 0.1 }, { at: 7.0, key: 'run:2', dur: 1.2, stagger: 0.1 }, { at: 8.8, key: 'run:3', dur: 0.8, stagger: 0.1 }, { at: 10.2, key: 'run:4', dur: 1.2, stagger: 0.1 }, { at: 12.0, key: 'run:5', dur: 0.8, stagger: 0.1 }],
    },
    {
      id: 'part', dur: 16, title: 'Two of itself',
      beats: [
        { at: 0.4, say: 'The two strands part. The upper one turns the right way up.' },
        { at: 5.8, say: 'Read it: ACTCTCTATAGAGAGT. The strand has copied itself.' },
        { at: 11.0, say: 'The strand was both the program and the data.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 0.4, 0, 0.2), span: 7 }, { at: 16, ...FRONT(9.4, 0.7, -0.3, 0.2), span: 7 }],
      shots: [{ at: 0.4, key: 'part', dur: 3.4, lift: 1.0, stagger: 0.3 }],
    },
    {
      id: 'split', dur: 18, title: 'Two, four, eight',
      beats: [
        { at: 0.4, say: 'Each copy codes the same enzyme, so each copies itself again.' },
        { at: 6.4, say: 'One strand, two, four, eight.' },
        { at: 10.8, say: 'A pattern that makes copies of itself: self-replication.', concept: 'self-replication' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 0.4, 0, 0.1), span: 7.6 }, { at: 18, ...FRONT(10.0, 0.7, 0.3, 0.1), span: 7.6 }],
      shots: [{ at: 0.4, key: 'split:0', dur: 2.6, lift: 0.6, stagger: 0.4 }, { at: 3.6, key: 'split:1', dur: 1.6, stagger: 0.3 }, { at: 6.2, key: 'split:2', dur: 1.6, stagger: 0.3 }, { at: 8.8, key: 'split:3', dur: 1.6, stagger: 0.3 }],
      hold: { at: 16.4, id: 'enzyme' },
    },
    {
      id: 'dogmap', dur: 20, title: 'Two dogmas',
      beats: [
        { at: 0.4, say: 'DNA to RNA to protein, and proteins acting back on DNA.' },
        { at: 5.6, say: 'TNT strings to numbers to statements about TNT, acting back.' },
        { at: 11.0, say: 'The genetic code mirrors the Gödel code; copying mirrors speaking of itself.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.5, 0, 0.1), span: 8 }, { at: 20, ...FRONT(10.0, 0.8, 0.3, 0.1), span: 8 }],
      shots: [{ at: 0.4, key: 'dogmap', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'mirror', dur: 16, title: 'The mirror',
      beats: [
        { at: 0.4, say: 'Each strand pictures its partner; the quoted part pictures the program.' },
        { at: 6.0, say: 'A thing that carries a picture of itself: self-reference.', concept: 'self-reference' },
        { at: 11.0, say: 'In a sentence, a program or a cell, the same loop.' },
      ],
      camera: [{ at: 3, pos: [-2.2, 1.2, 9.6], look: [0, 0.2, -0.6], span: 7 }, { at: 16, pos: [2.2, 1.4, 9.4], look: [0, 0.2, -0.6], span: 7 }],
      shots: [{ at: 0.4, key: 'mirror', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So a cell is a quine made of chemistry?' },
        { at: 4.6, who: 'Ground', say: 'Instructions, and a copy of them. The very same trick.' },
        { at: 9.4, say: 'Next: a machine asked whether it will ever stop.' },
      ],
      camera: [{ at: 3, ...FRONT(10, 0.6, 0, -0.2), span: 7 }, { at: 14, pos: [0, 3.5, 13.5], look: [0, 0, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'seed', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 8.6, key: 'dust', dur: 4.6, stagger: 0.7, lift: 1.0 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  seed: [[0, [0.03, 0.81, -0.27], 7.73], [6.8, [0.06, -0.36, 0], 6.74]],
  press: [[0, [-0.05, 0.85, -0.13], 9], [6.4, [-0.25, 0.06, -0.04], 9], [11.4, [0.29, 0.07, -0.02], 8.32], [16.2, [2.3, 0.06, 0.03], 4.4]],
  strand: [[0, [0.02, 1.29, -0.12], 7.5], [6.2, [-0.22, -0.5, 0.13], 7.5]],
  transcribe: [[0, [-0.07, 1.06, -0.07], 7.5], [6.8, [0.01, -0.64, 0.01], 7.5]],
  code: [[0, [0.06, 1.11, -0.04], 7.8], [6.2, [-0.06, -0.71, 0.06], 7.43]],
  enzyme: [[0, [-0.07, 1.38, -0.1], 7.5], [11.4, [0.06, 1.11, -0.08], 7.5]],
  typo: [[0, [0.01, 0.88, -0.07], 7], [5.8, [-0.02, -0.93, 0.02], 7], [11, [-0.07, 0.88, -0.08], 7], [17.2, [0.01, 0.1, 0], 7]],
  run: [[0, [0.03, 1.11, -0.01], 7], [6, [0.06, 0.1, 0.03], 7]],
  part: [[0, [-0.05, 1.12, -0.04], 7], [6.6, [0.01, 0.2, -0.03], 7]],
  split: [[0, [0.02, 1.62, -0.06], 7.6], [7.8, [-0.01, 0.4, -0.01], 8.8], [11.6, [-0.07, 0, 0.03], 8.8]],
  dogmap: [[0, [0, 0.1, 0], 5]],
  mirror: [[0, [-0.02, 1.11, -0.74], 7], [6.8, [-0.05, -0.3, -0.69], 7]],
  coda: [[0, [0.06, 0.69, -0.07], 7], [5.4, [0.03, -0.34, 0.12], 8.07], [10.2, [0.02, 1.24, -0.27], 9.77]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Self-replication, Genetic code and Central dogma of molecular biology, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Central_dogma_of_molecular_biology',
  note: 'Captions and dialogue are original; the typogenetics code table, kinks and binding rule are our own; every strand, codon, amino acid, enzyme and copy on screen is computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('self-replication', 'seed', 'root', 'seed', 'a strand whose copies copy again, round after round', 'a seed grows a plant that bears seeds', 'replication.seed',
    'a plant only resembles its parent; our strands are copied exactly, letter for letter'),
  part('a quine', 'printing press', 'brass', 'press', 'a program whose run prints its own text', 'a press that prints the sheet it was set from', 'replication.press',
    'a real press needs a typesetter; a quine needs nothing but its own text'),
  part('the genetic code', 'braid', 'thread', 'strand', 'each strand fixes its partner, A with T and C with G', 'two threads braided, each the key to the other', 'replication.braid',
    'a braid of thread can be undone any way; bases pair by chemistry, in one way only'),
  part('typogenetics', 'bead', 'glass', 'typo', 'a strand is both the text and, read in pairs, the machine', 'beads strung on a cord, read two at a time', 'replication.bead',
    'real enzymes fold in three dimensions and bind by chemistry; ours fold on a grid by a table of our own'),
  part('self-reference', 'mirror', 'glass', 'mirror', 'a strand and its partner, a program and its quoted part', 'a mirror holds an image of what stands before it', 'replication.mirror',
    'a mirror image is the same shape reversed; a partner strand is different letters'),
]);
