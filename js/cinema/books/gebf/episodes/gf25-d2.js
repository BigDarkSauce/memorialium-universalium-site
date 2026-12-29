/**
 * Deep dive gf25d2 of the GEB foundations (book gebf), "Three bells that find an error" (plan section 4, gf25 dive 2; coverage/s6.json
 * scene `bells`): parity detects an odd number of flips and cannot say where; the distance theorem (detect d − 1, correct ⌊(d−1)/2⌋)
 * proved on the slate; Hamming(7,4) as three overlapping rings of beads with a glass bell for each; all 112 single flips corrected
 * and the code perfect (16 × 8 = 128); two flips mislead; ECC memory, proofreading and Shannon's noisy-channel theorem stated.
 * Every word, ring, bell and count is computed (./gf25-values.js, js/core/gebf/info.js, gf25-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, floor, GROUND, tapestry, write, rings, beads, bells, onBoard, BEAD_UV, cellU, CELL, range } from './gf25-kit.js';
import { keyed, T6, T5, T4, beats as B, fr, staged, UP } from './gf25-play.js';
import { shotAt, slateAt, side, rowBeads } from './gf25-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf25-values.js';
import { PROOFS as ALL } from './gf25-rigor.js';

export const MARK = Object.freeze({ parity: 'tttt', distance: 'ttffft', bells: 'ttttft', perfect: 'ttttt', two: 'tttttt' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ board: fr([-2.45, -0.2, -0.3], 5.0), bells: fr([-2.45, 0.05, -0.3], 5.0), side: fr([1.3, -0.65, -0.55], 3.6) });
const BOARD = [-2.45, -0.5, -0.4]; const VENN = [-2.45, -0.1, -0.4];
const S = (o, look, w, ph, sides) => staged(o, PAT[o.id], MARK[o.id], [look, w, ph, UP, sides]);
export const PLAY = Object.freeze(keyed({
  id: 'gf25d2',
  title: 'Three bells that find an error',
  scenes: [
    S({
      id: 'parity', dur: 16, title: 'One check for all',
      beats: B(T4, [
        'Parity: add one bit so that the count of 1s is even.',
        'One flip makes the count odd: the error shows.',
        'Three flips show too; two or four flips hide.',
        'An odd count looks the same whichever bead flipped: parity cannot say where.',
      ]),
    }, BOARD, 6.6, [PH.board]),
    S({
      id: 'distance', dur: 24, title: 'How far apart the words stand',
      beats: B(T6, [
        'Distance: the number of places where two words differ.',
        'A code\'s minimum distance d: the least distance between two of its words.',
        'Up to d − 1 flips cannot carry one code word onto another: detected.',
        'Decode to the nearest code word: up to ⌊(d−1)/2⌋ flips are corrected.',
        'If another word c′ were as near, d(c, c′) ≤ 2t < d: impossible.',
        'Triple repetition: d = 3, one flip corrected; parity: d = 2, none.',
      ]),
    }, BOARD, 6.6, [PH.board, PH.board, PH.board, PH.board, PH.board, PH.board]),
    S({
      id: 'bells', dur: 24, title: 'Three rings, three bells',
      beats: B(T6, [
        'Check 1 watches places 1,3,5,7; check 2: 2,3,6,7; check 4: 4,5,6,7.',
        `Data ${V.DATA.join('')} fills places 3,5,6,7; checks fill 1,2,4: word ${V.CODE.join('')}.`,
        'Each ring now holds an even count of gold beads: every bell is still.',
        `Flip bead ${V.FLIP}: it lies in rings ${V.RING1.join(' and ')}; those bells ring.`,
        'Place i lies in the rings its binary digits name: 5 = 4+1.',
        'So the ringing bells add up to the flipped place; flip it back.',
      ]),
    }, VENN, 7.4, [PH.bells, PH.side, PH.bells, PH.bells, PH.bells, PH.bells], [1]),
    S({
      id: 'perfect', dur: 20, title: 'Nothing left over',
      beats: B(T5, [
        `Our exhaustive run: 16 code words × 7 single flips = ${V.SINGLES.total}, all corrected.`,
        `Minimum distance ${V.DMIN}, computed over all 120 pairs of code words.`,
        'Each code word with its 7 one-flip neighbours: 8 words.',
        `16 × 8 = ${V.PERFECT} = 2⁷: every 7-bit word, each counted once.`,
        'So every received word lies within one flip of exactly one code word: perfect.',
      ]),
    }, BOARD, 6.6, [PH.board, PH.side, PH.board, PH.board, PH.board], [1]),
    S({
      id: 'two', dur: 24, title: 'Two flips mislead',
      beats: B(T6, [
        `Flip beads ${V.PAIR.join(' and ')}: bells ${V.RING2.join(', ')} ring, naming place ${V.SYND2}.`,
        `The decoder flips bead ${V.SYND2}: now three beads are wrong.`,
        `Our run: all ${V.DOUBLES.total} double flips land on a wrong code word.`,
        'Stated: ECC memory often uses extended Hamming codes: correct one flip, detect two.',
        'Stated: many DNA polymerases proofread, cutting out a wrong base and trying again.',
        'Stated: Shannon, 1948: below capacity, long codes make errors as rare as wished.',
      ]),
    }, VENN, 7.4, [PH.bells, PH.bells, PH.side, PH.side, PH.side, PH.side], [2, 3, 4, 5]),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: parity, Hamming distance and minimum distance, the detecting and correcting theorem, Hamming(7,4), perfect codes, and the noisy-channel theorem; read before the design: T. W. Judson, Abstract Algebra: Theory and Applications (open textbook, on LibreTexts), section 8.2 "Error-Detecting and Correcting Codes" (parity detects single errors and cannot correct; distance and minimum distance; a code of minimum distance 2n + 1 corrects n errors, by the triangle inequality; nearest-neighbour decoding); Wikipedia, "Hamming(7,4)" (Hamming at Bell Labs, 1950, after punched-card reader errors; parity bits at 1, 2, 4; the syndrome gives the flipped place; minimum distance 3; perfect; a two-bit error is corrected wrongly) and "Noisy-channel coding theorem" (Shannon, 1948: below capacity the error can be made arbitrarily small, above it not; the proof shows codes exist without building them), "ECC memory" (standard server memory designed for single-error-correcting, double-error-detecting Hamming codes, also Hsiao codes) and "Proofreading (biology)" (proofreading DNA polymerases, such as bacterial polymerases I, II and III and eukaryotic delta and epsilon, cut out a mismatched base with their 3′ to 5′ exonuclease and insert the right one); on how the thing shown is built: Wikipedia, "Bell" (a hollow cup whose sides resonate: crown, shoulder, waist, sound bow, lip; small bells cast or pressed in metal, ceramic or glass)',
  href: 'https://en.wikipedia.org/wiki/Hamming(7,4)',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every word, ring, bell and count is our own computation: all 16 code words with all 112 single flips and all 336 double flips, the 120 distances, and the capacity 0.531 of a channel that flips one bit in ten. The distance theorem is proved on the slate; ECC memory, proofreading and the noisy-channel theorem are stated with their sources.',
});
export const ANCHORS = Group('Workshop', Anchor('bead', 'a bit, gold for 1 and smoked for 0'), Anchor('compass', 'a measure of how far two words lie apart'));
export const CAST = Object.freeze([
  part('parity', 'bead', 'glass', 'parity',
    'a row of beads whose gold ones must come in an even number', 'glass beads in a row on a dark board, red rings round the flipped ones',
    'gf25d2.parity', 'A row of beads shows which bead changed; the parity check sees only that the count is odd.'),
  part('distance', 'compass', 'brass', 'distance',
    'brass frames round the places where two words differ: their number is the distance', 'two rows of beads with brass frames round the differing places',
    'gf25d2.distance', 'A compass measures in a continuous plane; Hamming distance counts whole places and has no in-between.'),
  part('Hamming(7,4)', 'bell', 'glass', 'bells',
    'a glass bell glows when its ring holds an odd count of gold beads; the glowing bells add up to the flipped place', 'three overlapping rings of beads on a board and three glass bells hung above',
    'gf25d2.bells', 'Bells glow by degrees; a check is only odd or even, and the code works mod 2.'),
  part('a perfect code', 'bead', 'stone', 'perfect',
    'sixteen columns of eight stone beads: each code word and its seven neighbours, filling all 128 words', 'sixteen columns of beads on a dark board, a gold one on top of each',
    'gf25d2.perfect', 'The columns stand apart on the board; in the space of words the neighbours of different code words are mixed together.'),
  part('two errors', 'bell', 'glass', 'two',
    'two flipped beads make all three bells ring for place 7: the correction adds a third error', 'the bells over the rings with beads 2 and 5 flipped, then bead 7',
    'gf25d2.two', 'A real bell rings louder for two faults; the checks add mod 2, so two faults can cancel into a wrong name.'),
]);
export const PROOFS = Object.freeze({ 'gf25d2.parity': ALL['gf25d2.parity'], 'gf25d2.distance': ALL['gf25d2.distance'], 'gf25d2.bells': ALL['gf25d2.bells'], 'gf25d2.perfect': ALL['gf25d2.perfect'], 'gf25d2.two': ALL['gf25d2.two'] });

// ================================================ parity ======================================================================
const ones = (w) => w.reduce((a, b) => a + b, 0);
const flips = [[], [2], [1, 2, 4], [3]];
const paritySet = set('pa', (l) => { const k = shotAt(l, T4); const fl = k === 2 ? (l < 10.4 ? [1, 2, 4] : [2, 4]) : flips[k]; const w = V.flipAt(V.PARITY_WORD, ...fl); const odd = ones(w) % 2;
  const out = [floor('pa-floor'), ...tapestry('pat'), write('pad', 'sent: 1 0 1 1 and parity 1', 0, 0.6, { h: 0.2, ink: 'chalk' }), ...rowBeads('pab', w, 0.05, { flipped: fl }),
    write('pac', `${fl.length} flipped: ${ones(w)} gold, ${odd ? 'odd: seen' : 'even: unseen'}`, 0, -0.5, { h: 0.2, ink: odd ? 'rust' : 'gold' })];
  if (k === 3) out.push(write('pae', 'any one bead flipped: odd,', 0, -0.82, { h: 0.18, ink: 'chalk' }), write('paf', 'the same sign for all five', 0, -1.0, { h: 0.18, ink: 'chalk' }));
  return out;
}, () => []);

// ================================================ distance ====================================================================
export const REP = Object.freeze({ zero: [0, 0, 0], one: [1, 1, 1], got: [0, 1, 0] });
const DIST_LINES = ['e ≤ d − 1 flips: d(c, w) = e < d', '  so w is no code word: seen', 't = ⌊(d−1)/2⌋, so 2t < d', 'd(w, c′) ≥ d(c, c′) − d(c, w)', '        ≥ d − t > t ≥ d(w, c)', 'c is the one nearest word'];
const distanceSet = set('ds', (l) => { const k = shotAt(l);
  const out = [floor('ds-floor'), ...tapestry('dst')];
  if (k === 0) out.push(...rowBeads('dsa', V.DIST_A, 0.3, { frames: V.DIFFER }), ...rowBeads('dsb', V.DIST_B, -0.3, { frames: V.DIFFER }), write('dsx', `${V.DIST_A.join('')} and ${V.DIST_B.join('')}: distance ${V.DIST}`, 0, -0.9, { h: 0.2, ink: 'gold' }));
  if (k === 1) out.push(write('dsy', 'code {000, 111}:', 0, 0.85, { h: 0.2, ink: 'chalk' }), ...rowBeads('dsc', REP.zero, 0.35, { frames: [0, 1, 2] }), ...rowBeads('dsd', REP.one, -0.25, { frames: [0, 1, 2] }), write('dsz', 'd = 3', 0, -0.85, { h: 0.22, ink: 'gold' }));
  if (k >= 2 && k <= 4) out.push(...rowBeads('dsc', REP.zero, 0.35), ...rowBeads('dsd', REP.one, -0.25));
  if (k === 5) out.push(write('dsw', 'received 010:', 0, 0.85, { h: 0.2, ink: 'chalk' }), ...rowBeads('dsg', REP.got, 0.35, { frames: [1] }), write('dsv', 'to 000: 1 flip; to 111: 2', 0, -0.25, { h: 0.2, ink: 'gold' }), write('dsu', 'nearest: 000', 0, -0.65, { h: 0.22, ink: 'gold' }));
  out.push(...slateAt('ds', DIST_LINES, l, T6, [2, 2, 3, 4, 4, 4], [2, 2, 3, 4, 4, 4]));
  return out;
}, () => []);

// ================================================ bells =======================================================================
const BIN_LINES = ['1 = 001: ring 1', '3 = 011: rings 1, 2', '5 = 101: rings 1, 4', '7 = 111: rings 1, 2, 4', 'flip at i rings exactly', '  the rings in i\'s digits'];
export const FLIP_AT = 12.9;
const bellsSet = set('bl', (l) => { const k = shotAt(l); const flipped = (k === 3 || k === 4) && l >= FLIP_AT; const w = flipped ? V.RECEIVED : V.CODE; const ring = flipped ? V.RING1 : [];
  const out = [floor('bl-floor'), ...tapestry('blt'), ...rings('blr', { lit: ring }), ...beads('blv', k === 0 ? [0, 0, 0, 0, 0, 0, 0] : w, { flipped: flipped ? [V.FLIP] : [] }), ...bells('blb', ring)];
  if (k === 1) out.push(...side('bld', [`data ${V.DATA.join('')}: places 3,5,6,7`, 'checks: places 1, 2, 4', `word ${V.CODE.join('')}`], ['chalk', 'chalk', 'gold']));
  out.push(...slateAt('bl', BIN_LINES, l, T6, [4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4, 4]));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('bs', 'every ring even: all still', onBoard(0, 1.0), { tone: 'gold', size: 'xs', alpha: k === 2 || k === 5 ? 1 : 0 }),
  lab('bk', `bells ${V.RING1.join(' + ')} = place ${V.SYND1}`, onBoard(0, 1.0), { tone: 'gold', size: 'xs', alpha: k === 3 && l >= FLIP_AT ? 1 : 0 }),
]; });

// ================================================ perfect =====================================================================
/** Each code word (top, gold) over its seven one-flip neighbours: 16 columns of 8. */
export const COLUMNS = Object.freeze(V.I.hamming74.codewords().map((w) => Object.freeze([w, ...range(7).map((i) => w.map((b, j) => (j === i ? 1 - b : b)))])));
const colAt = (c, r) => onBoard(-1.95 + c * 0.26, 0.85 - r * 0.24, 0.07);
const perfectSet = set('pf', (l) => { const k = shotAt(l, T5);
  const out = [floor('pf-floor'), ...tapestry('pft')];
  if (k >= 2) {
    const shown = k === 2 ? 1 : 16;
    out.push({ id: 'pfc-words', kind: 'spheres', material: 'stone', channel: 2, tint: '#e0c070', points: range(shown).map((c) => colAt(c, 0)), radius: 0.085, g: 60, float: 'beads set in the board' },
      { id: 'pfn-near', kind: 'spheres', material: 'stone', channel: 2, tint: '#cfc6b8', points: range(shown).flatMap((c) => range(7).map((r) => colAt(c, r + 1))), radius: 0.07, g: 120, float: 'beads set in the board' });
  }
  if (k === 0) out.push(write('pfa', '16 code words', 0, 0.6, { h: 0.22, ink: 'gold' }), write('pfb', '× 7 places to flip', 0, 0.2, { h: 0.22, ink: 'chalk' }), write('pfc', `= ${V.SINGLES.total} single flips`, 0, -0.2, { h: 0.22, ink: 'chalk' }), write('pfe', `corrected: ${V.SINGLES.corrected}`, 0, -0.6, { h: 0.22, ink: 'gold' }));
  if (k === 1) out.push(...side('pfd', ['all 120 pairs of words:', `least distance ${V.DMIN}`], ['chalk', 'gold']));
  return out;
}, (l) => { const k = shotAt(l, T5); return [
  lab('pw', k === 2 ? 'a code word and its 7 neighbours' : `16 columns × 8 = ${V.PERFECT} = 2⁷`, onBoard(0, -1.0), { tone: 'gold', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
]; });

// ================================================ two =========================================================================
export const WRONG_AT = 5.4;
const twoSet = set('tw', (l) => { const k = shotAt(l); const fixed = k >= 1 && l >= WRONG_AT;
  const w = fixed ? V.flipAt(V.RECEIVED2, V.SYND2) : V.RECEIVED2; const ring = fixed ? [] : V.RING2; const fl = fixed ? [...V.PAIR, V.SYND2] : V.PAIR;
  const out = [floor('tw-floor'), ...tapestry('twt'), ...rings('twr', { lit: ring }), ...beads('twv', k >= 2 ? V.CODE : w, { flipped: k >= 2 ? [] : fl }), ...bells('twb', k >= 2 ? [] : ring)];
  if (k === 2) out.push(...side('tws', [`double flips: ${V.DOUBLES.total}`, `miscorrected: ${V.DOUBLES.miscorrected}`], ['chalk', 'rust']));
  if (k === 3) out.push(...side('twe', ['Stated: ECC memory often', 'uses extended Hamming:', 'fix one flip, find two'], ['gold', 'chalk', 'chalk']));
  if (k === 4) out.push(...side('twd', ['Stated: many polymerases', 'cut out a wrong base', 'and insert the right one'], ['gold', 'chalk', 'chalk']));
  if (k === 5) out.push(...side('twc', ['Stated: Shannon, 1948', 'flip 1 bit in 10:', `capacity ${V.CAPACITY} bits`, '(our computation)'], ['gold', 'chalk', 'gold', 'chalk']));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('tn', `bells ${V.RING2.join(' + ')} = place ${V.SYND2}`, onBoard(0, 1.0), { tone: 'ember', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('brk', 'corrects one error, misleads on two', onBoard(0, 1.3), { tone: 'ember', size: 'xs', alpha: k === 1 && l >= WRONG_AT ? 1 : 0 }),
]; });

const SETS1 = { parity: paritySet, distance: distanceSet, bells: bellsSet, perfect: perfectSet, two: twoSet };
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { BEAD_UV, cellU, CELL, GROUND };
