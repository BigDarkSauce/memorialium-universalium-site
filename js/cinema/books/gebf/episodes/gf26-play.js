/**
 * Film gf26 of the GEB foundations (book gebf), "The genetic code: life as a formal system": the screenplay (pure data), its index,
 * credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf26) and
 * coverage/s6.json; the narration is in our own words from phase3/ch26.md. Every number in a caption is computed (./gf26-values.js).
 *
 *   zipper   strands as words; pairing; the reverse complement; done twice it returns; 2 bits a base              (ch26.A.1, A.3)
 *   copy     the zipper unzips and each half takes new teeth; our model's bands; Meselson–Stahl and synthetic pairs, stated (A.2, A.3)
 *   loom     transcription; the card loom reads from the first AUG in threes; stop; the cloth does not fold   [dive 2 here] (B.1)
 *   frames   three frames, six in all; a frameshift; Crick and Brenner, stated                                          (B.2)
 *   dogma    the central dogma as a rule about which maps exist; back from protein is no map; prions, stated             (B.3)
 *   rack     4² = 16 < 21 ≤ 64; the rack of 64 jars; degeneracy, counted; stops; blocks of four             [dive 1 here] (C.1)
 *   hold     the rack: the learner knocks a jar into its nine neighbours                                                (hold)
 *   knocks   all 549 knocks: 134, 23, 392; by position 8, 0, 126 of 183; wobble, stated                                 (C.2)
 *   random   our seeded shuffles against the real table; the frozen accident and error minimisation, stated              (C.3)
 *   return   von Neumann and typogenetics (the dives); Figure and Ground; GEB's episodes 14, 2 and 9                       (bridge)
 *
 * Staging (taking turns, as gf17-gf25): each caption shows the thing it speaks of, close, with the slate gone (t), or the whole set with
 * the slate (f). A phone frames the thing at a caption marked t, the slate at f; every phone frame is narrow enough that a plaque's
 * letters reach 12 px. Plaques stand raised over the board or the rack, so one tall phone frame holds the thing and its plaque.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, T6, T5, T4, T3, beats, UP, view, WIDE, patOf } from './gf25-play.js';
import { phoneFrames, shots } from './gf23-play.js';
import { phoned } from './gf17-play.js';
import * as V from './gf26-values.js';

export { fr, keyed, T6, T5, T4, T3, beats, UP, view, WIDE, patOf };
const r1 = (x) => Math.round(x * 100) / 100;
/** Desktop keys: close on t, the whole set with the slate on f; a change flies over 0.8 s. */
export function deskCam(bs, dur, mark, look, w, dir = UP) {
  const v = (k) => (mark[k] === 'f' ? WIDE : view(look, w, dir));
  const keys = [{ at: 0, ...v(0) }];
  for (let k = 1; k < bs.length; k += 1) if (mark[k] !== mark[k - 1]) { const t = bs[k].at; keys.push({ at: r1(t - 0.3), ...v(k - 1) }, { at: r1(t + 0.5), ...v(k) }); }
  keys.push({ at: dur, ...v(bs.length - 1) });
  return keys;
}
export const staged = (o, mark, [look, w, thing, dir = UP]) => ({ ...o, camera: phoned(deskCam(o.beats, o.dur, mark, look, w, dir), phoneFrames(o.beats, mark, thing)), shots: shots(o.beats.map((b) => b.at)) });
/** What a phone shows at each caption: t the thing, f the slate (a line that is pure formula). */
export const MARK = Object.freeze({
  zipper: 'ttttft', copy: 'tttttt', loom: 'tttttt', frames: 'tttttt', dogma: 'tttt', rack: 'fttftt', hold: 'ttt', knocks: 'tttttt', random: 'ttttt', return: 'tttt',
});
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, patOf(m)])));
/** Phone frames: at most 5.4 units across, so letters 0.17 high stand 12 px tall or more; tall enough for a plaque over the thing. */
export const PH = Object.freeze({ board: fr([-2.45, 0.05, -0.3], 5.0), rack: fr([-2.45, -0.2, -0.3], 5.4) });
/** Desktop: the board or rack with its plaque raised over it. */
export const BOARD = Object.freeze([-2.45, -0.1, -0.4]); export const RACKV = Object.freeze([-2.45, -0.35, -0.3]);
export const THING = Object.freeze({
  zipper: [BOARD, 8.0, PH.board], copy: [BOARD, 8.0, PH.board], loom: [BOARD, 8.0, PH.board], frames: [BOARD, 8.0, PH.board], dogma: [BOARD, 8.0, PH.board],
  rack: [RACKV, 8.6, PH.rack], hold: [RACKV, 8.6, PH.rack], knocks: [RACKV, 8.6, PH.rack], random: [BOARD, 8.0, PH.board], return: [RACKV, 8.6, PH.rack],
});
const scene = (o) => staged(o, MARK[o.id], THING[o.id]);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const PLAY = Object.freeze(keyed({
  id: 'gf26',
  title: 'The genetic code: life as a formal system',
  scenes: [
    scene({
      id: 'zipper', dur: 24, title: 'A zipper of four teeth',
      beats: beats(T6, [
        { say: 'A DNA strand: a word in A, C, G, T, read 5′ to 3′.', concept: 'DNA and RNA alphabets' },
        { say: 'In the double helix A pairs with T, and C with G.', concept: 'base pairing' },
        { say: 'The partner strand runs the other way: complement each base, then reverse.', concept: 'reverse complement' },
        `${V.STRAND}: complement ${V.COMP}; reversed, the partner reads ${V.RC}.`,
        'Done twice it returns every strand: reversing and complementing each undo themselves.',
        `Four letters: at most log₂ 4 = ${V.BITS} bits a base; partners add none.`,
      ]),
    }),
    scene({
      id: 'copy', dur: 24, title: 'Each half a template',
      beats: beats(T6, [
        { say: 'Unzip, and each half takes new partner teeth, one by one.', concept: 'semi-conservative replication' },
        'Two zippers result, each with one old half and one new.',
        `Our model, generation 2: semi-conservative ${V.frac(V.MS2.semi.hybrid)} hybrid, ${V.frac(V.MS2.semi.light)} light; conservative ${V.frac(V.MS2.conservative.heavy)} heavy.`,
        'Stated: Meselson and Stahl, 1958: one hybrid band after one generation.',
        'Enzymes unzip and copy; the clamp is drawn in outline, not explained.',
        'Stated: laboratories have added synthetic base pairs; four letters are not forced.',
      ]),
    }),
    scene({
      id: 'loom', dur: 24, title: 'A loom that reads in threes',
      beats: beats(T6, [
        { say: `Transcription: the template ${V.TEMPLATE} (3′ to 5′) gives the message ${V.MRNA}.`, concept: 'transcription' },
        `U stands for T: the message is the coding strand ${V.STRAND}, retyped.`,
        { say: 'In our string model, translation reads in threes from the first AUG.', concept: 'translation' },
        `${V.READ.codons.slice(0, 3).join(' ')}: ${V.READ.aminos.join(', ')}; one thread joins the cloth per codon.`,
        `${V.READ.stop} is a stop: the head lifts; the last ${V.MESSAGE.slice(V.READ.start + 3 * V.READ.codons.length)} is never read.`,
        'A cloth is a flat line; a real protein folds; the loom shows none.',
      ]),
    }),
    scene({
      id: 'frames', dur: 24, title: 'Three ways to cut a message',
      beats: beats(T6, [
        { say: 'Read in threes, a message has three reading frames: starts 0, 1, 2.', concept: 'reading frame' },
        `Frame 0: ${V.FRAMES[0].filter((x) => x.amino !== 'Stop').map((x) => x.amino).join(' ')}, then the stop ${V.FRAMES[0].find((x) => x.amino === 'Stop').codon}.`,
        `Frame 1 meets the stop ${V.FRAMES[1][V.STOP1 - 1].codon} at its codon number ${V.STOP1}.`,
        `The other strand adds three frames more: ${V.SIX} in all.`,
        `Insert ${V.INS} after letter ${V.INS_AT}: every later codon is cut one letter off.`,
        'Stated, 1961 (Crick, Brenner): one or two shifts broke genes; three often restored them.',
      ]),
    }),
    scene({
      id: 'dogma', dur: 16, title: 'Which maps exist',
      beats: beats(T4, [
        { say: 'Stated: Crick, 1958: sequence information, once in protein, cannot get out again.', concept: 'central dogma' },
        'Nucleic acid to nucleic acid, reverse transcription included, and RNA to protein: allowed.',
        `Back from protein is no single map: ${V.READ.aminos.join(' ')} has ${V.SYNONYMS.length} messages.`,
        'Stated: prions pass on a shape, epigenetic marks a state; neither a sequence.',
      ]),
    }),
    scene({
      id: 'rack', dur: 24, title: 'Sixty-four jars',
      beats: beats(T6, [
        `Two-letter codons: 4² = ${V.LEN.pairs}, too few for ${V.LEN.meanings} meanings; three letters: ${V.LEN.triples}.`,
        { say: `The table as a rack: ${V.LEN.triples} jars; ${V.SENSE} hold 20 spices, ${V.STOPS.length} hold stops.`, concept: 'codon table' },
        { say: `${V.BY[6].join(', ').replace(/, (\w+)$/, ' and $1')} fill 6 jars each; ${V.BY[1].join(' and ')} fill 1.`, concept: 'degeneracy' },
        `Check: ${V.SUM_TEXT} sense codons.`,
        `The stops ${V.STOPS.join(', ').replace(/, (\w+)$/, ' and $1')} end a chain: ${V.SENSE} + ${V.STOPS.length} = ${V.LEN.triples}.`,
        `${V.FAMILIES.one.length} of 20 amino acids keep all their jars in one block of four.`,
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 14, title: 'Knock a jar',
        beats: beats(T3, [
          'Your turn: pick a jar and knock it into each of its nine neighbours.',
          'Green keeps the spice, amber changes it, red makes a stop.',
          'Go on with a jar no knock turns red, knocked at its best position.',
        ]),
      }),
      hold: { at: 11.0, id: 'rack' },
    },
    scene({
      id: 'knocks', dur: 24, title: 'Five hundred and forty-nine knocks',
      beats: beats(T6, [
        { say: `Each sense codon has 9 neighbours: ${V.SENSE} × 9 = ${V.TALLY.all} single-base substitutions.`, concept: 'synonymous and nonsense substitutions' },
        `In the standard code ${V.TALLY.synonymous} keep the amino acid: a share of ${V.SHARE}.`,
        `${V.TALLY.nonsense} make a stop, nonsense; the other ${V.TALLY.missense} change the amino acid.`,
        `Of ${V.POS[0].total} knocks at each position: first letter ${V.POS[0].synonymous} keep it, second ${V.POS[1].synonymous}.`,
        `At the third letter ${V.POS[2].synonymous} of ${V.POS[2].total}: a knock there stays in its block.`,
        { say: 'Stated: wobble, Crick 1966: some tRNAs read several codons differing in the third letter.', concept: 'wobble' },
      ]),
    }),
    scene({
      id: 'random', dur: 20, title: 'A shuffled rack',
      beats: beats(T5, [
        'Our model: deal the 64 meanings out again, each as often as before.',
        `Over ${V.TABLES} seeded shuffles the synonymous share averages ${V.MEAN}.`,
        `None of the ${V.TABLES} reached the real ${V.TALLY.synonymous} of ${V.TALLY.all}; the highest, ${V.RMAX}.`,
        'Stated: Crick, 1968, frozen accident: changing a codon alters every protein using it.',
        'Stated: Freeland, Hurst 1998: by their measure one random table per million did better.',
      ]),
    }),
    scene({
      id: 'return', dur: 16, title: 'A text read by what it encodes',
      beats: beats(T4, [
        { say: 'Stated: von Neumann\'s self-reproducing automaton reads its description once and copies it once.', concept: 'self-reproducing automaton' },
        { say: 'Typogenetics: strands read as tools that rewrite strands; a game, not a cell.', concept: 'typogenetics' },
        'Figure: so DNA is a program? Ground: a text, read by machines it encodes.',
        'Next: in GEB, episodes 14, 2 and 9: replication, meaning and levels.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Biology stated with its sources, mathematics in our own words: strands as words over four letters, pairing and the reverse complement, semi-conservative copying, transcription and translation as string maps, reading frames, the codon table and its degeneracy, every single-base substitution counted, and our seeded comparison; read before the design: OpenStax, Biology 2e, section 15.1 "The Genetic Code" (open textbook: the central dogma; 4² = 16 too few, 4³ = 64 enough; degeneracy; Crick and Brenner\'s insertions; AUG and the three stops) and section 14.6 "DNA Repair" (silent, missense and nonsense mutations); Wikipedia, "Genetic code" (degeneracy, Crick\'s frozen accident of 1968, Freeland\'s finding that, with the blocks of synonymous codons kept, about one random assignment in a million is more robust, variant codes, synthetic base pairs), "DNA and RNA codon tables" (the standard table read by first, second and third letter; six codons for Leu, Ser and Arg), "Meselson–Stahl experiment" (1958: one intermediate band after one generation), "Crick, Brenner et al. experiment" (1961), "Central dogma of molecular biology" (Crick 1958 and 1970; reverse transcription allowed; prions debated) and "Wobble base pair" (Crick 1966); the abstract of S. J. Freeland and L. D. Hurst, "The genetic code is one in a million" (Journal of Molecular Evolution, 1998, on PubMed: weighting transitions against transversions and the known biases of mistranslation, about one random code in a million does better); on how the things shown are built: Wikipedia, "Zipper" (two rows of teeth on cloth tapes, each tooth fitting its neighbour\'s recess, a slider joining them one by one), "Jacquard machine" (punched cards laced in a chain, one card a row, hooks lifting the warp threads) and "Mason jar" (a moulded glass body with a screwed metal lid)',
  href: 'https://openstax.org/books/biology-2e/pages/15-1-the-genetic-code',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every string and count on screen is our own computation over the standard code: complements and reverse complements, transcription and translation, the three and six frames, the frameshift, the eight messages behind Met Phe Gly, the codons per amino acid, all 549 single-base substitutions of the 61 sense codons by kind and by position, and our model of 1000 seeded shuffles of the table and of the band shares by generation. The experiments, the central dogma, wobble, prions, synthetic base pairs, the frozen accident and Freeland and Hurst\'s result are stated with their sources (their random codes keep the blocks of the real code and reassign the amino acids among them, by the Wikipedia account; the open sources read do not give their measure of harm in full: the abstract names only the weighting of transitions, transversions and mistranslation biases); the zipper, the loom and the rack are our pictures.',
});

export const CAST = Object.freeze([
  part('pairing and replication', 'zipper', 'brass', 'zipper',
    'each tooth fits only its partner, so one half fixes the other; unzipped, each half takes new teeth', 'a brass zipper on two cloth tapes laid on the board, long teeth for A and G, short for T and C',
    'gf26.zipper', 'A zipper does not unzip or copy itself: in the cell enzymes do both, and the clamp drawn in outline explains nothing.'),
  part('semi-conservative copying', 'zipper', 'brass', 'copy',
    'two zippers after copying, each with one dark old half and one bright new half', 'two brass zippers on the board, old teeth dark and new teeth bright',
    'gf26.copy', 'Real strands are not cut in two zippers at once: copying runs along forks, and the new teeth come from free bases in the cell.'),
  part('translation', 'loom', 'thread', 'loom',
    'a head reads three cards at a time from the first AUG and hangs one coloured thread per codon', 'a chain of iron cards on the board, a brass reading head, and threads hung from a warp bar',
    'gf26.loom', 'A cloth is a flat line of threads; a real protein folds into a shape, and the loom shows no folding.'),
  part('degeneracy', 'spice rack', 'glass', 'rack',
    'sixty-four jars on four shelves; jars of one spice share a tint, most of them inside one block of four', 'a wooden rack of four shelves holding sixty-four round glass jars with brass lids',
    'gf26.rack', 'A shaken jar does not fall into a neighbour slot; a substitution is a change of one letter, and the rack only shows where it lands.'),
  part('single-base substitutions', 'jar', 'glass', 'knocks',
    'a jar knocked into its nine neighbours: green keeps the spice, amber changes it, red is a stop', 'the rack with one jar ringed and its nine neighbours tinted by what the knock does',
    'gf26.knocks', 'Real mutations are not equally likely at every letter or to every base; our count gives each of the nine knocks the same weight.'),
]);
export { cap };
