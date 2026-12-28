/**
 * Film c17, deep dive 5: "Phonemic restoration and list chunks, first look" (plan: coverage/s5.json c17d5, clusters ch01.R,
 * ch01.S). It branches from the scene "candles".
 *   conscious-present  a marble block carved only once the last blow lands: the lag of awareness and restoration (ch01.R)
 *   item-chunks        keys of every length and the lock that waits for the longest: xy against xyz (ch01.S.1, S.3)
 *   three-levels       three shelves of spice racks: IOR working memories store "dog eats dog" (ch01.S.2)
 * Every number is computed by js/core/cmrb (art.matchCell through c17-wm.heard, wm.maskingInputs, maskingField, rankStore).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, boardUp as board, cam, phonedPlay, clamp01, cloud, rod, FT } from './c17-kit.js';
import { plinth, shelf } from './c09-kit.js';
import * as V from './c17-values.js';
import { PROOFS as ALL } from './c17-rigor.js';
import { shots } from './c17-play.js';

const { f3 } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects, 's' the slate, each whole; slate letters at least 9 px. */
const PHONE = {
  'conscious-present': { O: [[-1.2, -0.3, 0], 6.3], S: [[2.3, 0.0, 0], 5.8], plan: ['o', 'o', 'o', 's', 's', 's'] },
  'item-chunks': { O: [[-1.33, -0.2, 0], 5.6], S: [[3.5, 0.4, -0.4], 3.6], plan: ['o', 'o', 'o', 'o', 's', 'o'] },
  'three-levels': { O: [[-1.8, -0.2, 0], 5.7], S: [[3.2, 0.4, -0.4], 4.1], plan: ['o', 's', 'o', 'o', 'o', 'o'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c17d5',
  title: 'Restoration and list chunks, first look',
  scenes: [
    {
      id: 'conscious-present', dur: 28, title: 'Carved once the last blow lands',
      beats: [
        { at: 0.4, say: 'We are conscious of sounds about 100 to 200 ms after they happen.' },
        { at: 4.6, say: 'Noise for a sound, then "eel was on the" ... wagon, shoe, orange.' },
        { at: 8.8, say: 'Wheel, heel or peel: the last word decides what was heard earlier.' },
        { at: 13.0, say: `/s/ expected on bands 4-8; full noise yields ${V.HEARD_NOISE.join(', ')}.` },
        { at: 17.2, say: `Noise on bands 1 to 6 only: ${V.SPECTRUM_THIN.join(', ')}, a distorted sound (Samuel).` },
        { at: 21.4, say: 'Silence gives nothing to select: "eel is on the shoe", literally.' },
      ],
      camera: [cam(0, [0.0, 0.8, 9.4], [0, 0.2, 0], 10), cam(14, [0.3, 0.8, 9.0], [0.2, 0.2, 0], 10), cam(28, [0.0, 0.9, 9.6], [0, 0.2, 0], 10)],
      shots: shots(6),
      model: { text: 'our sketch: ten bands, /s/ on 4 to 8; the ART Matching Rule counts inputs', up: 0.86 },
    },
    {
      id: 'item-chunks', dur: 26, title: 'Keys and the longest lock',
      beats: [
        { at: 0.4, say: 'Items x, y, z are stored; list chunks listen for whole sequences.' },
        { at: 4.6, say: `x, y stored: xy gets ${f3(V.XY.xy)} of its input, xyz ${f3(V.XY.xyz)}.` },
        { at: 8.8, say: `Settled: xy ${f3(V.MF_XY[0])} leads xyz ${f3(V.MF_XY[1])}; xy primes x and y.` },
        { at: 13.0, say: `z arrives: xyz ${f3(V.MF_XYZ[1])} now beats xy ${f3(V.MF_XYZ[0])}.` },
        { at: 17.2, say: 'xyz inhibits its subsets and resonates with x, y and z.' },
        { at: 21.4, say: 'The most predictive chunk wins: it accounts for the most items.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 9.4], [0, 0.1, 0], 10), cam(13, [0.3, 0.8, 9.0], [0.2, 0.1, 0], 10), cam(26, [0.0, 0.9, 9.6], [0, 0.1, 0], 10)],
      shots: shots(6),
      model: { text: 'our toy: inputs 1/n per item, a masking field with sizes 2 and 3', up: 0.86 },
    },
    {
      id: 'three-levels', dur: 24, title: 'Three shelves for a sentence',
      beats: [
        { at: 0.4, say: 'Behaviour repeats items: mama, dog eats dog, a repeated turn.' },
        { at: 4.6, say: 'Item-Order-Rank memory gives each repeat its own rank.' },
        { at: 8.8, say: `"Dog eats dog": DOG at ranks ${V.DOG.filter((e) => e.item === 'DOG').map((e) => e.rank).join(' and ')}, EATS at rank ${V.DOG[1].rank}.` },
        { at: 13.0, say: 'Level one stores items, level two words, level three sequences of words.' },
        { at: 17.2, say: 'One design, three jobs: each level just gets different inputs.' },
        { at: 21.0, say: 'ART in Time: fast sequence learning without catastrophic forgetting.' },
      ],
      camera: [cam(1.6, [0.0, 0.9, 9.6], [0, 0.2, 0], 10), cam(12, [0.3, 0.9, 9.2], [0.2, 0.2, 0], 10), cam(24, [0.0, 1.0, 9.8], [0, 0.2, 0], 10)],
      shots: shots(6),
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 1; on Wikipedia, phonemic restoration effect and chunking (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Phonemic_restoration_effect',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The band sketch and the chunk toy are ours, computed by js/core/cmrb (art, wm, c17-wm).',
});

export const ANCHORS = G('Carving and keys', A('marble', 'a block whose figure is cut only once the last blow is struck'), A('key', 'keys of different lengths, each fitting the lock of its own length'));

export const CAST = Object.freeze([
  part('the lag of conscious hearing', 'marble', 'stone', 'conscious-present', 'later context shaping how an earlier sound is heard, the percept committed only after the expectation has selected from the noise', 'a sculptor who carves the figure from a marble block only once the last blow decides what it is',
    'c17d5.conscious-present', 'A sculptor removes stone for good; the brain selects from noise that is present and can never carve from silence.'),
  part('the noise that covers the missing sound', 'dust', 'ash', 'conscious-present', 'broadband noise holding energy at the frequencies the expectation selects, the rest suppressed', 'dust drifting over the bands the expected sound does not use',
    'c17d5.conscious-present', 'Dust is matter lying on glass; noise is energy the cells receive, and suppressed bands are inhibited, not blown away.'),
  part('item chunks and list chunks', 'key', 'brass', 'item-chunks', 'list chunks of different lengths receiving the fraction of their items stored, the longest fully matched one winning by size-scaled inhibition', 'keys of every length tried in one lock that opens only for the longest key that fits all its pins',
    'c17d5.item-chunks', 'A lock is one fixed mechanism; list chunks compete, and the winning one also amplifies the items that called it.'),
  part('three IOR levels', 'spice rack', 'brass', 'three-levels', 'three stacked Item-Order-Rank memories, items, words and sequences of words, each repeat in a new rank', 'three shelves of spice racks with numbered drawers, a repeated word in its second drawer',
    'c17d5.three-levels', 'Shelves are fixed boxes; each level learns its chunks and reads expectations down to the level below.'),
]);
export const PROOFS = ALL;

// ---- conscious-present --------------------------------------------------------------------------------------------------------
const BX = (b) => -0.2 + (b - 1) * 0.36;
const present = set('cp', (l) => {
  const carve = ease((l - 9.0) / 2.0); const ph = l < 13.0 ? 'none' : l < 17.2 ? 'full' : l < 21.4 ? 'thin' : 'silent';
  const noise = { none: [], full: V.ALL_BANDS, thin: [1, 2, 3, 4, 5, 6], silent: [] }[ph];
  const hrd = { none: [], full: V.HEARD_NOISE, thin: V.SPECTRUM_THIN, silent: [] }[ph];
  const out = [floor('cp-floor'),
    { id: 'cp-blk', kind: 'slab', material: 'stone', channel: 1, tint: '#d8d2c6', pos: [-3.0, -0.8, 0], size: [1.6 - 0.4 * carve, 2.2, 1.2], g: 220, k: 0.6 },
    // the chisel leans on the block's right face
    { id: 'cp-chisel-bar', kind: 'bar', material: 'iron', channel: 2, a: [-3.0 + (1.6 - 0.4 * carve) / 2 + 0.05, 0.1 - 0.2 * carve, 0.4], b: [-3.0 + (1.6 - 0.4 * carve) / 2 + 0.55, 0.8, 0.4], thick: 0.05, g: 30 },
  ];
  out.push({ id: 'cp-wd', ...txt(l < 9.0 ? '#eel was on the …' : 'heel  (… shoe)', [-3.0, 1.0, 0.6], { h: 0.24, ink: 'gold', font: 'serif' }) });
  if (l >= 4.6 && l < 13.0) ['wagon → wheel', 'shoe → heel', 'orange → peel'].forEach((w, i) => out.push({ id: `cp-o${i}`, ...txt(w, [0.9, 1.3 - 0.45 * i, 0.3], { h: 0.2, ink: i === 1 ? 'gold' : 'chalk', from: 1, to: 3 }) }));
  for (let b = 1; b <= 10; b += 1) {
    const on = hrd.includes(b);
    out.push({ id: `cp-b${b}`, kind: 'bar', material: on ? 'gold' : 'chalk', channel: 2, a: [BX(b), FLOOR_Y + 0.1, 0.3], b: [BX(b), FLOOR_Y + 0.1 + (on ? 1.6 : 0.3), 0.3], thick: on ? 0.08 : 0.015, g: 24, from: 3 });
    out.push({ id: `cp-n${b}`, ...txt(String(b), [BX(b), FLOOR_Y + 0.12, 0.6], { h: 0.14, ink: 'chalk', from: 3 }) });
    if (noise.includes(b) && !on) out.push({ id: `cp-d${b}`, ...cloud('ash', [BX(b), FLOOR_Y + 0.8, 0.3], [0.1, 0.6, 0.05], { g: 60, from: 3, seed: b }) });
  }
  out.push(...board('cp-rl', [3.3, 1.5, -0.6], [
    'select and amplify:',
    'yes, from noise',
    'create from silence: never',
  ], { h: 0.17, from: 3 }));
  return out;
}, (l, end) => [
  lab('lag', 'the percept waits for later context', [-3.0, 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('brk', 'a sculptor removes stone for good; the brain can only select from what is there', [1.2, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- item-chunks ---------------------------------------------------------------------------------------------------------------
const itemChunks = set('ic', (l) => {
  const z = l >= 13.0; const act = z ? V.MF_XYZ : l >= 8.8 ? V.MF_XY : [V.XY.xy, V.XY.xyz];
  const out = [floor('ic-floor')];
  ['x', 'y', 'z'].forEach((c, i) => {
    const stored = i < 2 || z;
    out.push({ id: `ic-item${i}-ball`, kind: 'spheres', material: stored ? 'gold' : 'glass', channel: 3, radius: 0.18, points: [[-3.8 + i * 0.8, -1.2, 0.45]], g: 30 });
    out.push(...plinth(`ic-item${i}-stand`, -3.8 + i * 0.8, 0.45, -1.38, { radius: 0.08, floorY: FT }));
    out.push({ id: `ic-l${i}`, ...txt(c, [-3.8 + i * 0.8 + 0.2, -1.7, 0.75], { h: 0.24, ink: stored ? 'gold' : 'chalk', align: 'left' }) });
  });
  [['xy', 2, -2.6], ['xyz', 3, 0.0]].forEach(([nm, len, x], j) => {
    const bitLen = 0.45 * len;
    out.push(...rod(`ic-key${j}-rack`, [x - 0.6, 0.6 - 0.06, 0]));
    out.push({ id: `ic-key${j}-shaft`, kind: 'bar', material: 'brass', channel: 1, a: [x - 0.9, 0.6, 0], b: [x - 0.9 + bitLen + 0.6, 0.6, 0], thick: 0.06, g: 40 });
    out.push({ id: `ic-key${j}-bow`, kind: 'disc', material: 'brass', channel: 1, pos: [x - 1.1, 0.6, 0], radius: 0.25, thick: 0.06, g: 40 });
    for (let p = 0; p < len; p += 1) out.push({ id: `ic-key${j}-bit${p}`, kind: 'bar', material: 'brass', channel: 1, a: [x - 0.3 + 0.45 * p, 0.6, 0], b: [x - 0.3 + 0.45 * p, 0.35, 0], thick: 0.04, g: 12 });
    const ar = 0.06 + 0.35 * act[j];
    out.push({ id: `ic-act${j}-ball`, kind: 'spheres', material: 'gold', channel: 3, radius: ar, points: [[x, 1.5, -0.2]], g: 30, from: 1 });
    out.push(...rod(`ic-act${j}`, [x, 1.5 - ar, -0.2], { from: 1 }));
    out.push({ id: `ic-v${j}`, ...txt(`${nm}  ${f3(act[j])}`, [x + 0.12, 1.0, 0.3], { h: 0.2, ink: 'gold', align: 'left', from: 1 }) });
  });
  out.push(...board('ic-ex', [3.5, 0.4, -0.4], [
    'longer chunk: more input',
    'when full, more inhibition',
    'of the others',
    'partial: the shorter leads',
    'full: the longer wins',
  ], { h: 0.16, from: 2 }));
  return out;
}, (l, end) => [
  lab('pr', 'xy reads its expectation down: x and y amplified', [-3.0, -0.55, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('brk', 'a lock is one mechanism; chunks compete and amplify the items that called them', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- three-levels ------------------------------------------------------------------------------------------------------------
const LV = [{ name: 'items: d · o · g · e · a · t · s', y: -1.45 }, { name: 'words: DOG, EATS', y: -0.15 }, { name: 'sequences of words', y: 1.15 }]; // y: the ledge's upper face
const three = set('tl', (l) => {
  const out = [floor('tl-floor'), ...shelf('tl-shelf', { x: [-4.3, 0.7], ys: LV.map((lv) => lv.y), z: -0.3, d: 0.8, top: 1.5, floorY: FT }).map((p) => ({ ...p, material: 'brass', tint: '#8a6a3c' }))]; // the spice rack, in brass
  // each level's name under the front of its ledge
  LV.forEach((lv, i) => out.push({ id: `tl-n${i}`, ...txt(lv.name, [-1.8, lv.y - 0.2, 0.3], { h: 0.18, ink: 'chalk', from: i === 0 ? 0 : 3 }) }));
  V.DOG.forEach((e, k) => {
    const x = -3.6 + k * 1.3;
    out.push({ id: `tl-d${k}`, kind: 'slab', material: 'stone', tint: '#5a524a', channel: 2, pos: [x, LV[1].y + 0.15, 0.1], size: [1.1, 0.3, 0.3], g: 30, from: 2 });
    out.push({ id: `tl-t${k}`, ...txt(`${e.item} ${e.rank}`, [x, LV[1].y + 0.15, 0.4], { h: 0.18, ink: 'gold', from: 2 }) });
  });
  out.push({ id: 'tl-seq-bar', kind: 'bar', material: 'gold', channel: 2, a: [-3.6, LV[2].y + 0.06, 0.1], b: [-1.0, LV[2].y + 0.06, 0.1], thick: 0.06, g: 30, from: 3 });
  out.push({ id: 'tl-st', ...txt('DOG EATS DOG', [-2.3, LV[2].y + 0.35, 0.2], { h: 0.22, ink: 'gold', from: 3 }) });
  out.push(...board('tl-rk', [3.2, 0.4, -0.4], [
    `ABACBD: ${V.ABACBD.map((e) => `${e.item}${e.rank}`).join(' ')}`,
    'each level: adaptive filter up,',
    'expectations down',
  ], { h: 0.16, from: 1 }));
  return out;
}, (l, end) => [
  lab('brk', 'shelves are fixed boxes; each level learns its chunks and reads expectations down', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(20.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'conscious-present': present, 'item-chunks': itemChunks, 'three-levels': three }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
