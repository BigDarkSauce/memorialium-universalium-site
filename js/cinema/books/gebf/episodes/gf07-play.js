/**
 * Film gf07 of the GEB foundations (book gebf), "Diagonals, paradoxes and levels": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf07) and coverage/s2.json; the narration is in
 * our own words from phase3/ch07.md. Every number in a caption is computed (./gf07-values.js).
 *
 *   loom        table, diagonal, flip; the shuttle weaves the flipped diagonal                         (ch07.A.1)  [loom]
 *   proof       the scheme proved in four lines: the new thread is no row                              (ch07.A.1)  [loom]
 *   functions   g = n, n², 2ⁿ, n + 7: diagonal 0, 1, 4, 10, new 1, 2, 5, 11; BlooP and FlooP          (ch07.A.2)  [loom]
 *   fails       too few columns; decimals for ℚ; grey that the flip keeps: the new thread is a row     (ch07.A.3)  [loom]
 *   jars        Russell's R, the membership table, all 530 tables on 1-3 jars                         (ch07.B.1)  [jars]
 *   separation  R_A ∉ A, no set of all sets, Zermelo's other axioms                                    (ch07.B.2)  [jars]
 *   levels      jars on shelves by level; a jar holding itself has none; the five-words jar refused   (ch07.B.3)  [jars]
 *   press       Quine's operation set in type: the sentence that calls itself false                    (ch07.E.1)  [press]
 *   harmless    five words true, six words false, truth-teller 2, liar 0; the regress stopped          (ch07.E.2)  [press]
 *   six         the wall of six results                                                                (ch07.E.3)  [six]
 *   berry-index an index of short phrases, one burning                                                 (bridge)    [berry-index]
 *   doors       the dives' concepts; coda: Figure and Ground, gf08 and the GEB stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf07-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const L = (xs) => xs.join(', ');

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  loom: fr([-2.2, 0.35, 0], 4.6), loomBoard: fr([3.25, 0.1, 0], 4.2),
  fnLoom: fr([-3.4, 0.35, 0], 4.6), fnBoard: fr([0.7, -0.1, 0], 4.0), fnPart: fr([4.1, -0.9, 0], 3.4),
  tall: fr([-4.2, 0.35, 0], 4.2), grey: fr([-0.85, 0.35, 0], 4.6), failBoard: fr([3.75, 0.0, 0], 4.2),
  jars: fr([-3.0, -0.4, 0], 4.6), jarTable: fr([2.75, -0.25, 0], 5.8), tally: fr([4.4, -1.1, 0], 3.4),
  sepJars: fr([-3.2, -0.5, 0], 4.8), sepBoard: fr([2.2, 0.1, 0], 4.4), axioms: fr([4.6, -1.2, 0], 3.4),
  rack: fr([-3.4, -0.1, 0], 4.8), five: fr([-1.75, -0.8, 0], 5.5), lvBoard: fr([3.4, 0.0, 0], 4.2),
  stick: fr([-3.6, -0.6, 0], 4.2), press: fr([0.4, -0.2, 0], 4.4), sheet: fr([3.9, -0.1, 0], 4.2),
  wall: fr([-1.2, -0.4, 0], 4.6), regress: fr([4.2, -0.7, 0], 3.4),
  six: fr([1.6, -0.3, 0], 4.6), sixLoom: fr([-3.8, 0.3, 0], 4.4),
  tags: fr([-1.3, 0.9, 0], 5.6), berryPlate: fr([3.1, -0.1, 0], 4.8),
  d1: fr([-2.6, 0.0, 0], 4.4), d2: fr([2.6, 0.0, 0], 4.4),
  coda: fr([2.6, 0.0, 0], 4.4),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf07',
  title: 'Diagonals, paradoxes and levels',
  scenes: [
    {
      id: 'loom', dur: 23, title: 'A loom that weaves what no row holds',
      beats: [
        { at: 0.4, say: 'Every diagonal argument has three parts: a table, its diagonal, a flip.', concept: 'diagonal pattern' },
        { at: 4.4, say: 'The table: rows and columns indexed by the same things.' },
        { at: 8.2, say: 'The diagonal: row n read at column n.' },
        { at: 12.0, say: 'The flip: red becomes blue, blue becomes red. No colour stays.', concept: 'flip without a fixed point' },
        { at: 15.8, say: 'The shuttle weaves the flipped diagonal into a new thread.' },
        { at: 19.4, say: 'It differs from row n at crossing n: it is no row.' },
      ],
      camera: phoned(wide(23), cuts([[0, PH.loom]])),
      shots: [{ at: 0.4, ...first }, step(8.2), step(15.8)],
    },
    {
      id: 'proof', dur: 17, title: 'Why the new thread is no row',
      beats: [
        { at: 0.4, say: 'Proof. Suppose the new thread d were row i.' },
        { at: 4.4, say: 'Read both at column i: d(i) = T(i, i).' },
        { at: 8.4, say: 'But d(i) = t(T(i, i)), by how d was woven.' },
        { at: 12.6, say: 'So t leaves T(i, i) unchanged. A flip never does. ∎' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.loomBoard]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.6)],
    },
    {
      id: 'functions', dur: 22, title: 'A list of functions',
      beats: [
        { at: 0.4, say: `Rows are functions: ${L(V.FN_NAMES)}. Each number weaves its colour.` },
        { at: 4.4, say: `Diagonal: g₀(0), g₁(1), g₂(2), g₃(3) = ${L(V.FN.diagonal)}.` },
        { at: 8.6, say: `Flip by adding one: f(n) = gₙ(n) + 1 gives ${L(V.FN.row)}.` },
        { at: 12.8, say: 'A program lists every BlooP function; f is computable, yet missing.' },
        { at: 17.0, say: 'In FlooP some gₙ(n) never halts: ⊥ + 1 is still ⊥.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.fnLoom], [5.1, PH.fnBoard], [17.7, PH.fnPart]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(17.0)],
    },
    {
      id: 'fails', dur: 23, title: 'Where the pattern fails',
      beats: [
        { at: 0.4, say: `Five rows, three columns: the flipped diagonal ${V.TALL_ESC.row.join('')} is row ${V.TALL_ESC.equals}.` },
        { at: 4.6, say: 'List rationals as decimals: the new number is real, not rational.' },
        { at: 8.8, say: 'Now add grey, and let the flip leave grey as grey.' },
        { at: 12.8, say: `The diagonal starts on grey: the new thread is row ${V.GREY_MATCH}.` },
        { at: 17.0, say: 'A flip with a fixed point: the argument fails.' },
      ],
      camera: phoned(wide(23), cuts([[0, PH.tall], [5.3, PH.failBoard], [9.5, PH.grey]])),
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8), step(12.8)],
    },
    {
      id: 'jars', dur: 22, title: 'Jars that hold their own labels',
      beats: [
        { at: 0.4, say: 'Russell: let R hold every jar that does not hold itself.', concept: 'Russell\'s paradox' },
        { at: 4.4, say: 'If R holds itself, it breaks its rule. If not, it must.' },
        { at: 8.6, say: `Here R would hold ${V.showSlips(V.R_ROW)}: no jar holds exactly that.` },
        { at: 12.8, say: `All ${V.RUSSELL.tables} tables on one to three jars: ${V.RUSSELL.fits} jars are R.` },
        { at: 17.0, say: 'Cantor\'s move among all sets: now a paradox, not a theorem.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.jars], [9.3, PH.jarTable], [17.7, PH.jars]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'separation', dur: 17, title: 'A jar set beside the shelf',
      beats: [
        { at: 0.4, say: 'Zermelo: cut a set only out of a set A already given.', concept: 'separation' },
        { at: 4.4, say: 'Rₐ = {x ∈ A : x ∉ x} is a set by separation.' },
        { at: 8.4, say: 'The same two cases show that Rₐ is not in A.' },
        { at: 12.4, say: 'So no set holds every set. Pairing, union, power set rebuild the rest.' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.sepJars], [5.1, PH.sepBoard], [13.1, PH.axioms]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4)],
    },
    {
      id: 'levels', dur: 24, title: 'Shelves on levels',
      beats: [
        { at: 0.4, say: 'Russell\'s other cure, types: a jar holds only jars from lower shelves.', concept: 'types and levels' },
        { at: 4.4, say: `a holds b, b holds c: levels ${L(V.CHAIN_LEVELS)}.` },
        { at: 8.6, say: 'A jar holding itself has no level: x ∈ x cannot even be said.' },
        { at: 12.8, say: '"This sentence has five words" speaks of itself: refused.' },
        { at: 17.0, say: `Yet it has ${V.FIVE.words} words: true. Levels forbid harmless self-reference too.` },
        { at: 20.8, say: 'GEB doubts that minds keep to levels: the loops station.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.rack], [9.3, PH.lvBoard], [13.5, PH.five]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'press', dur: 24, title: 'Type set twice',
      beats: [
        { at: 0.4, say: 'Quotation: a phrase set as type, to be shown, not used.', concept: 'quotation' },
        { at: 4.4, say: `Set the template: "${V.TEMPLATE}".` },
        { at: 8.6, say: 'Quine\'s operation: print its quotation, then the phrase itself.', concept: 'Quine\'s operation' },
        { at: 12.8, say: 'The printed sentence says that very sentence is false: a liar.' },
        { at: 17.0, say: 'No infinite sentence: one template, once quoted, once plain.' },
        { at: 20.8, say: 'Quines (gf17) and diag (gf18, gf19) are this same trick.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.stick], [9.3, PH.press], [13.5, PH.sheet]])),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'harmless', dur: 20, title: 'Harmless self-reference',
      beats: [
        { at: 0.4, say: `"This sentence has five words": ${V.FIVE.words} words, true. One labelling.`, concept: 'self-reference without paradox' },
        { at: 4.4, say: `"…six words": also ${V.SIX.words} words, so false. Again one labelling.` },
        { at: 8.6, say: `The truth-teller fits both values: ${V.LABELLINGS.teller} labellings. The liar: ${V.LABELLINGS.liar}.` },
        { at: 12.8, say: 'Labellings are fixed points: constant 1, identity 2, negation none.' },
        { at: 16.6, say: 'A photo of a photo never ends. Quotation stops at once.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.wall], [17.3, PH.regress]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'six', dur: 20, title: 'One move, six results',
      beats: [
        { at: 0.4, say: 'One move, six results. Cantor, Russell, the liar: flip by negation.' },
        { at: 4.4, say: 'Halting: the flip is "loop if told it halts". A limit.' },
        { at: 8.6, say: 'Gödel: "unprovable" for "false". In a consistent system: true, yet unprovable.' },
        { at: 12.8, say: 'Kleene: no flip at all, so a fixed point is built.' },
        { at: 16.6, say: 'Stated here, proved there: gf16, gf20, gf17.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.six]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'berry-index', dur: 13, title: 'An index of short phrases',
      beats: [
        { at: 0.4, say: 'Each phrase under sixty characters names at most one number.' },
        { at: 4.4, say: 'Finitely many phrases, so some least number has none.' },
        { at: 8.4, say: 'Yet one short phrase names it. The second dive follows the fire.' },
      ],
      camera: phoned(wide(13, [0, 0.3, 0]), cuts([[0, PH.tags], [9.1, PH.berryPlate]])),
      shots: [{ at: 0.4, ...first }, step(8.4)],
    },
    {
      id: 'doors', dur: 17, title: 'Two ways down',
      beats: [
        { at: 0.4, say: 'Lawvere\'s fixed-point theorem: an onto map makes every flip settle.', concept: 'Lawvere\'s fixed-point theorem' },
        { at: 3.0, say: 'The liar, "this sentence is false", has no consistent value.', concept: 'liar' },
        { at: 5.6, say: '"Heterological" fits itself exactly when it does not.', concept: 'heterological' },
        { at: 8.2, say: 'Berry\'s paradox: the least number no short phrase names.', concept: 'Berry\'s paradox' },
        { at: 10.8, say: 'Richard\'s paradox: the flipped diagonal of every definable real.', concept: 'Richard\'s paradox' },
        { at: 13.4, say: 'Two dives: the valve of fixed points, and the lantern ring.' },
      ],
      camera: phoned(wide(17), cuts([[0, PH.d1], [3.7, PH.d2]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 13, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so self-reference is the culprit?' },
        { at: 4.4, say: 'Ground: only with a flip that has no fixed point.' },
        { at: 8.6, say: 'Next: gf08, predicate logic. GEB: ep16, ep13, ep11, ep15.' },
      ],
      camera: phoned(wide(13), cuts([[0, PH.loom], [9.3, PH.coda]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the diagonal scheme, Russell\'s paradox and separation, types, the liar, Grelling, Berry, Richard, Lawvere\'s fixed-point theorem and Quine\'s operation; on Wikipedia, Cantor\'s diagonal argument, Russell\'s paradox, Lawvere\'s fixed-point theorem, Berry paradox and Quine\'s paradox (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Russell%27s_paradox',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every row, count and sentence on screen is computed by js/core/gebf/diagonal-pattern.js, gf07-cinema.js and the GEB cores paradox-cinema.js and quine.js; the colour rows, the jars\' slips and the example grids are our examples, labelled on screen.',
});

export const CAST = Object.freeze([
  part('the diagonal pattern', 'loom', 'thread', 'loom',
    'a warp row is a listed row, crossing n of row n is the diagonal, the new weft is the flipped diagonal', 'a frame loom with four coloured rows and a fifth thread woven below',
    'gf07.loom', 'A real loom is finite and can always take one more row; the argument needs every row of an endless square at once.'),
  part('the flip', 'shuttle', 'brass', 'fails',
    'the shuttle lays the opposite colour at each diagonal crossing; a colour it keeps lets the new thread copy a row', 'a brass shuttle running the diagonal of the loom',
    'gf07.shuttle', 'A shuttle carries one colour through a whole row, while the flip acts on one crossing of each row only.'),
  part('Russell\'s set', 'jar', 'glass', 'jars',
    'a jar is a set, its slips name its members, R is meant to hold exactly the jars that hold no slip for themselves', 'glass jars on a shelf with slips, and the jar R beside them',
    'gf07.jars', 'Real jars cannot hold themselves, so slips stand in for self-membership; the picture is about naming, the mathematics about membership.'),
  part('a level', 'frame', 'wood', 'levels',
    'each shelf is a level; a jar may hold only jars from shelves below it, so no jar can hold itself', 'a rack of three wooden shelves with a jar on each',
    'gf07.levels', 'Shelves are places in space, while a type is a grammar rule: x ∈ x is not false there but cannot be written.'),
  part('quotation', 'movable type', 'brass', 'press',
    'type in the composing stick is a phrase shown, not used; the press sets its quotation in front of it', 'brass type held in a composing stick on a stone bench',
    'gf07.press', 'Printing copies ink, while quotation is a function on strings; truth and falsehood are no property of any ink.'),
  part('quotation applied to itself', 'printing press', 'iron', 'press',
    'the press prints the template\'s quotation followed by the template: the sentence that speaks of itself', 'an iron screw press printing one sheet',
    'gf07.press', 'A press needs a second impression for every copy, while the sentence refers to itself once, with no regress.'),
]);
