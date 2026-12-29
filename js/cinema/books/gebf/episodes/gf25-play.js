/**
 * Film gf25 of the GEB foundations (book gebf), "Information, codes and description length": the screenplay (pure data), its index,
 * credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf25) and
 * coverage/s6.json; the narration is in our own words from phase3/ch25.md. Every number in a caption is computed (./gf25-values.js).
 *
 *   gates     a bit; 64 rooms halved by six gates: log₂ 64 = 6; 21 rooms: 4.392 bits, 5 questions; bits add               (A.1)
 *   codes     a code; prefix codes; {0, 01, 11}: not prefix, yet 0111 = B C only; {0, 01, 10}: 010 = A C = B A          (A.2)
 *   meaning   Shannon ignores meaning; 01000001 is A or 65; the record and the jukebox                                     (A.3)
 *   chute     a prefix code as a chute; sand halves at each fork; shares 2^(−ℓ); Kraft; the chute clogs                    (B.1)
 *   converse  any lengths with Σ ≤ 1 make a prefix code (greedy); McMillan (stated); Morse; country codes                  (B.1, B.3)
 *   huffman   tie the two lightest, repeat: lengths 2, 2, 2, 3, 3, average 2.2                                              (B.2)
 *   optimal   the exchange argument; our exhaustive search; ties change lengths, never the average                         (B.2)
 *   hold      the chute: the learner sets five lengths                                                                    (hold)
 *   floor     entropy 2.1219; the source coding theorem; ⌈−log₂ p⌉ lengths; redundancy                  [dive 1 here]       (C.1-C.3)
 *   errors    parity; Hamming distance; Hamming(7,4) and its three bells; 112 of 112                     [dive 2 here]       (D.1-D.2)
 *   press     Kolmogorov complexity; invariance; incompressibility; n = 20; K uncomputable                [dive 3 here]       (E.1-E.3)
 *   return    the genetic code; episode 26; GEB's episodes 2, 14 and 9                                                    (bridge)
 *
 * Staging (taking turns, as gf17-gf24): each caption shows the thing it speaks of, close, with the slate gone (o), or the whole set
 * with the slate (w). A phone frames the thing at a caption marked t, the slate at f; every phone frame is narrow enough that a
 * plaque's letters reach 12 px.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed, T6, T5, T4, T3, beats, UP, HIGH } from './gf24-play.js';
import { view, phoneFrames, shots } from './gf23-play.js';
import { phoned } from './gf17-play.js';
import * as V from './gf25-values.js';

export { fr, keyed, T6, T5, T4, T3, beats, UP, HIGH, view };
const r1 = (x) => Math.round(x * 100) / 100;
/** The whole set with the slate (this station's boards stand higher than gf23's sand, so the wide view looks higher). */
export const WIDE = Object.freeze(view([-0.05, -0.6, -0.3], 10.9, UP));
/** Desktop keys: close on o, the whole set on w; a change flies over 0.8 s (gf23's deskCam with this station's wide view). */
/** The board with the plaque raised beside it on its right (captions that read such a plaque). */
export const SIDEV = Object.freeze(view([-0.75, -0.45, -0.4], 9.2, UP));
export function deskCam(bs, dur, pat, look, w, dir, sides = []) {
  const v = (k) => (pat[k] !== 'o' ? WIDE : sides.includes(k) ? SIDEV : view(look, w, dir));
  const keys = [{ at: 0, ...v(0) }];
  for (let k = 1; k < bs.length; k += 1) if (JSON.stringify(v(k)) !== JSON.stringify(v(k - 1))) { const t = bs[k].at; keys.push({ at: r1(t - 0.3), ...v(k - 1) }, { at: r1(t + 0.5), ...v(k) }); }
  keys.push({ at: dur, ...v(bs.length - 1) });
  return keys;
}
export const staged = (o, pat, mark, [look, w, thing, dir = UP, sides = []]) => ({ ...o, camera: phoned(deskCam(o.beats, o.dur, pat, look, w, dir, sides), phoneFrames(o.beats, mark, thing)), shots: shots(o.beats.map((b) => b.at)) });
export const patOf = (mark) => mark.replace(/t/g, 'o').replace(/f/g, 'w');
/** What a phone shows at each caption: t the thing, f the slate (a line that is pure formula). */
export const MARK = Object.freeze({
  gates: 'tttttt', codes: 'tttttt', meaning: 'tttt', chute: 'tttttt', converse: 'fftttt', huffman: 'tttttf', optimal: 'fftt',
  hold: 'ttt', floor: 'ttttt', errors: 'tttttt', press: 'tttttf', return: 'tttt',
});
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, patOf(m)])));
/** Phone frames: every one at most 5.4 units across, so letters 0.17 high stand 12 px tall or more. */
export const PH = Object.freeze({
  maze: fr([-2.3, -1.4, -0.45], 4.6), board: fr([-2.45, -0.2, -0.3], 5.0), juke: fr([-2.85, -0.9, -0.3], 3.6), plq: fr([-0.6, -0.55, -0.6], 3.4),
  gauge: fr([1.15, -0.45, -0.5], 3.2), bells: fr([-2.45, 0.05, -0.3], 5.0), press: fr([-4.5, -0.75, -0.3], 4.2), forme: fr([-2.4, -0.75, -0.3], 4.6),
  side: fr([1.3, -0.65, -0.55], 3.6), holdb: fr([-2.55, -0.2, -0.3], 4.9), prog: fr([-1.6, -0.75, -0.3], 5.4),
});
const MAZE = [[-2.3, -1.17, 0.6], 7.2, PH.maze, HIGH]; const BOARD = [[-2.45, -0.5, -0.4], 6.6, PH.board, UP];
const WITHGAUGE = [[-1.35, -0.35, -0.45], 8.0, PH.board, UP];
export const THING = Object.freeze({
  gates: MAZE, codes: BOARD, meaning: [[-2.0, -0.95, -0.4], 6.0, [PH.juke, PH.plq, PH.juke, PH.juke], UP],
  chute: BOARD, converse: [BOARD[0], BOARD[1], [PH.board, PH.board, PH.board, PH.side, PH.side, PH.side], UP, [3, 4, 5]], huffman: BOARD,
  optimal: [BOARD[0], BOARD[1], [PH.board, PH.board, PH.side, PH.side], UP, [2, 3]],
  hold: [WITHGAUGE[0], WITHGAUGE[1], [PH.holdb, PH.holdb, PH.gauge], UP], floor: [WITHGAUGE[0], WITHGAUGE[1], [PH.gauge], UP],
  errors: [[-2.45, -0.1, -0.4], 7.4, [PH.bells, PH.bells, PH.bells, PH.bells, PH.bells, PH.side], UP, [5]],
  press: [[-2.45, -1.0, -0.4], 7.2, [PH.prog, PH.forme, PH.side, PH.forme, PH.forme, PH.forme], UP, [2]],
  return: [BOARD[0], BOARD[1], [PH.board, PH.side, PH.side, PH.board], UP, [1, 2]],
});
const scene = (o) => staged(o, PAT[o.id], MARK[o.id], THING[o.id]);

export const PLAY = Object.freeze(keyed({
  id: 'gf25',
  title: 'Information, codes and description length',
  scenes: [
    scene({
      id: 'gates', dur: 24, title: 'Sixty-four rooms, six gates',
      beats: beats(T6, [
        { say: 'A bit: the answer to one yes-or-no question, both answers equally likely.', concept: 'bit' },
        `${V.ROOMS} rooms: each gate's answer halves the rooms still possible.`,
        `After six answers one room is left: log₂ ${V.ROOMS} = ${V.BITS64} bits.`,
        `21 rooms: log₂ 21 ≈ ${V.BITS21} bits; the worst room needs ${V.Q21} questions.`,
        `Two independent choices: ${V.ROOMS} × 21 = ${V.BOTH} ways; bits add: ${V.BITS_BOTH}.`,
        'Bits measure the size of a choice, not what the room means.',
      ]),
    }),
    scene({
      id: 'codes', dur: 24, title: 'Cutting a stream of bits',
      beats: beats(T6, [
        { say: 'A code gives each symbol a word of bits; words join end to end.', concept: 'code' },
        { say: 'Prefix code: no word begins another, so a reader knows where each ends.', concept: 'prefix code' },
        'A=0, B=01, C=11 is not a prefix code: 0 begins 01.',
        `Yet no word ends another, so ${V.S1} reads one way only: B C.`,
        `A=0, B=01, C=10 fails: ${V.S2} reads as A C and as B A.`,
        `Our count, lengths 1 to ${V.AMB_N}: first code ${V.AMB1} two-way strings; second, ${V.AMB2}.`,
      ]),
    }),
    scene({
      id: 'meaning', dur: 16, title: 'The record and the jukebox',
      beats: beats(T4, [
        'Shannon\'s measure counts choices; it ignores what the choices mean.',
        `${V.BYTE} is ${V.BYTE_CHAR} to an ASCII reader, ${V.BYTE_NUM} to an adder.`,
        'A record picks out a song only on a player built to read it.',
        'So meaning is split between the message and its decoder.',
      ]),
      model: 'our picture of meaning: a record and a jukebox',
    }),
    scene({
      id: 'chute', dur: 24, title: 'Sand down a branching chute',
      beats: beats(T6, [
        'Draw a prefix code as a chute: 0 turns left, 1 turns right.',
        'Pour sand in at the top; every fork splits it in half.',
        'So a word of length ℓ catches 2^(−ℓ) of the sand.',
        { say: 'Kraft: no cup lies below another, so shares never overlap: Σ 2^(−ℓ) ≤ 1.', concept: 'Kraft inequality' },
        `Lengths ${V.LENGTHS.join(',')}: shares ¼+¼+¼+⅛+⅛ = ${V.KRAFT}, all the sand caught.`,
        'Cup 01 under cup 0 gets no sand: no prefix code; the chute clogs.',
      ]),
    }),
    scene({
      id: 'converse', dur: 24, title: 'Any lengths that fit',
      beats: beats(T6, [
        'Conversely, lengths with Σ 2^(−ℓ) ≤ 1 always make some prefix code.',
        'Sorted, word i is the first ℓᵢ binary digits of the earlier shares\' sum.',
        `Shares before: ${V.GREEDY.map((g) => V.startText(g.start)).join(', ')} give ${V.WORDS.join(', ')}.`,
        'Stated: McMillan (1956): every uniquely decodable code obeys the same sum.',
        'Morse is no prefix code: E\'s dot begins A\'s dot-dash; pauses separate letters.',
        'Stated: country calling codes form a prefix code; none begins another.',
      ]),
    }),
    scene({
      id: 'huffman', dur: 24, title: 'Tie the two lightest',
      beats: beats(T6, [
        { say: 'Huffman (1952): tie the two lightest weights together, then repeat.', concept: 'Huffman coding' },
        `The two ${V.P[3]} weights tie into ${V.fmt(V.STEPS.steps[0].p, 1)}.`,
        `Now three weigh ${V.P[1]}; two of them tie into ${V.fmt(V.STEPS.steps[1].p, 1)}.`,
        `Then the tied ${V.fmt(V.STEPS.steps[2].a.p, 1)} and the ${V.fmt(V.STEPS.steps[2].b.p, 1)} make ${V.fmt(V.STEPS.steps[2].p, 1)}.`,
        `Last, ${V.fmt(V.STEPS.steps[3].a.p, 1)} and ${V.fmt(V.STEPS.steps[3].b.p, 1)} make 1: each tie added a bit below it.`,
        `Average: each length times its weight, summed: ${V.AVG} bits a symbol.`,
      ]),
    }),
    scene({
      id: 'optimal', dur: 16, title: 'Why nothing beats it',
      beats: beats(T4, [
        'Some best tree has the two lightest deepest, side by side.',
        'Merging them takes their sum off every such tree: induction does the rest.',
        `Our search of every length list 1 to ${V.MAXLEN} obeying Kraft: none beats ${V.BEST}.`,
        `Ties can change the lengths, ${V.ALT.join(',')} or ${V.LENGTHS.join(',')}, never the ${V.AVG}.`,
      ]),
    }),
    {
      ...scene({
        id: 'hold', dur: 14, title: 'Set the chute yourself',
        beats: beats(T3, [
          'Your turn: give the five weights lengths; sand flows only if Σ ≤ 1.',
          `The film goes on when the average reaches the optimum, ${V.BEST} bits.`,
          `The entropy, ${V.HS}, is a floor no prefix code can cross.`,
        ]),
      }),
      hold: { at: 11.0, id: 'chute' },
    },
    scene({
      id: 'floor', dur: 20, title: 'The floor under every code',
      beats: beats(T5, [
        { say: `Entropy, the average surprise: H = −Σ p log₂ p, here ${V.HS} bits.`, concept: 'entropy' },
        { say: 'Source coding theorem: every prefix code averages at least H bits.', concept: 'source coding theorem' },
        `Lengths ⌈−log₂ p⌉ always fit and average under H + 1: here ${V.SHANNON_AVG}.`,
        `Huffman's ${V.AVG} sits ${V.GAP} bits above the floor.`,
        { say: 'Redundancy, bits above the floor: waste for storage, armour against noise.', concept: 'redundancy' },
      ]),
    }),
    scene({
      id: 'errors', dur: 24, title: 'Bells that ring on a flipped bit',
      beats: beats(T6, [
        { say: 'A parity bit makes the count of 1s even; one flipped bit shows.', concept: 'parity' },
        'Two flips cancel and hide, and parity never says where a flip was.',
        { say: 'Hamming distance: the number of places where two words differ.', concept: 'Hamming distance' },
        { say: 'Hamming(7,4): seven beads, three checks; failing checks name a single flipped bead.', concept: 'Hamming(7,4)' },
        `Bead ${V.FLIP} flips: checks ${V.RING1.join(' and ')} ring, and ${V.RING1.join(' + ')} = ${V.SYND1}.`,
        `Our exhaustive run: all ${V.SINGLES.total} single flips corrected; two flips mislead.`,
      ]),
    }),
    scene({
      id: 'press', dur: 24, title: 'The shortest forme',
      beats: beats(T6, [
        { say: 'Kolmogorov complexity K(x): the length of x\'s shortest program on a fixed machine.', concept: 'Kolmogorov complexity' },
        'A million 0s: a short loop; any x: at most |x| + c.',
        { say: 'Invariance: another universal machine changes K by at most a constant c.', concept: 'invariance theorem' },
        { say: 'Fewer than 2ⁿ programs are shorter than n, so some n-bit string is incompressible.', concept: 'incompressibility' },
        `n = 20: at most ${V.BOUND20.shorterPrograms} of ${V.BOUND20.strings.toLocaleString('en-US')} strings have programs under 10 bits.`,
        { say: 'Were K computable, a short program could print a string needing a long one.', concept: 'uncomputability of K' },
      ]),
    }),
    scene({
      id: 'return', dur: 16, title: 'Choices, cuts and checks',
      beats: beats(T4, [
        'Bits count a choice; prefix codes cut a stream; checks catch a flip.',
        'The genetic code reads fixed triplets of bases, so it needs no prefix rule.',
        'Its 64 codons carry 21 meanings: room to spare against errors.',
        'Next: episode 26, the genetic code. In GEB: episodes 2, 14 and 9.',
      ]),
    }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: bits as yes-or-no questions, codes and unique decodability, the Kraft inequality and its converse, Huffman coding, entropy and the source coding theorem, parity and Hamming codes, Kolmogorov complexity; read before the design: Princeton\'s Algorithms booksite (Sedgewick and Wayne), section 5.5 "Data Compression" (prefix-free codes as tries, Huffman\'s algorithm, no prefix-free code uses fewer bits, no compressor shrinks every file); Wikipedia, "Kraft–McMillan inequality" (Kraft 1949, McMillan 1956; the converse by giving each word the digits of the shares before it), "Huffman coding" (Huffman 1952, merging the two lightest; ties give different lengths with the same average), "Sardinas–Patterson algorithm" (1953, deciding unique decodability) and "Prefix code" (country calling codes; Morse code needs pauses); the Stanford Encyclopedia of Philosophy, "Information" (Shannon\'s measure leaves out what a message means; Kolmogorov complexity, invariance, uncomputability); on how the things shown are built: Wikipedia, "Riffle splitter" (inclined chutes that send equal halves of a granular sample each way; tiered splitters halve again) and "Galton board" (each peg sends a bead left or right)',
  href: 'https://algs4.cs.princeton.edu/55compression/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every number on screen is our own computation: the rooms left after each answer, the readings of each bit string, the count of two-way strings up to length 14, Kraft sums, Huffman\'s merges, the least average by exhaustive search over every length list from 1 to 6 bits, the entropies, every single and double error of Hamming(7,4), and the counting bound for strings of length 20. The theorems (Kraft and its converse, Huffman\'s optimality, the source coding bounds, incompressibility, the uncomputability of K) are proved on paper and in the dives; McMillan\'s theorem, the country codes and the record and jukebox picture are stated or our own picture.',
});

export const CAST = Object.freeze([
  part('bits', 'labyrinth', 'stone', 'gates',
    'each gate\'s yes or no rules out half of the rooms still lit; six gates leave one of sixty-four', 'a stone labyrinth of sixty-four rooms with a lamp in each and six gateways in front',
    'gf25.gates', 'Every room is equally likely here; real sources are not, and six bits choose a room without saying what it means.'),
  part('Kraft\'s inequality', 'sand', 'sand', 'chute',
    'a word of length ℓ catches 2^(−ℓ) of the sand; disjoint cups cannot catch more than all of it', 'sand poured down an iron chute that forks in two at every level into brass cups',
    'gf25.chute', 'Sand suggests that symbols have probabilities; Kraft speaks of lengths only, and any lengths with sum at most one will do.'),
  part('Huffman coding', 'scale', 'brass', 'huffman',
    'brass weights tied two by two, lightest first, until one tree holds them all', 'brass weights hung at the cups, joined by brass yokes into a tree',
    'gf25.huffman', 'Real weights tied together hang lower; here a tie only lengthens every word beneath it by one bit.'),
  part('meaning and decoder', 'jukebox', 'wood', 'meaning',
    'a record selects a song only on a player built to read its grooves', 'a wooden jukebox and a gramophone record on its stand',
    'gf25.meaning', 'A jukebox plays one fixed song per record; a decoder can read the same bits as a letter, a number or nothing.'),
  part('parity checks', 'bell', 'glass', 'errors',
    'a bell glows when its ring holds an odd number of gold beads', 'three glass bells hung over three overlapping rings of beads',
    'gf25.errors', 'Two flipped beads make the bells point at a third, wrong bead: the checks correct one error and mislead on two.'),
  part('description length', 'printing press', 'iron', 'press',
    'the forme is the program, the printed sheet its output; the shortest forme for a sheet is its complexity', 'an iron hand press, a forme on its stand and a printed sheet on a line',
    'gf25.press', 'No press can search for its own shortest forme: a lever that would compute it jams, as the Berry argument shows.'),
]);
