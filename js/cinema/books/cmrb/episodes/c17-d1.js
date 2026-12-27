/**
 * Film c17, deep dive 1: "Where numbers come from: the number line, place value and Zeno" (plan: coverage/s5.json c17d1,
 * clusters ch12.R, ch12.S). It branches from the scene "candles".
 *   numbers-come  scoops of sand on a sloping trough: SpaN's number line and the Weber law (ch12.R.1-R.3)
 *   place-value   terraces of stone trays where two lamps cross: ESpaN place value; bases of history (ch12.S.1, S.2)
 *   zeno          stepping stones halving the way: Zeno's dichotomy and two codes for number (ch12.S.3)
 * Every number is computed by js/core/cmrb/audio.js (numberDiscrimination, espan, zeno); our parameters are labelled.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, cloud, boardUp as board, cam, phonedPlay, clamp01, stoneStep, FT } from './c17-kit.js';
import * as V from './c17-values.js';
import { PROOFS as ALL } from './c17-rigor.js';
import { shots } from './c17-play.js';

const { f3, f5, f6, list } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects, 's' the slate, each whole; slate letters at least 9 px. */
const PHONE = {
  'numbers-come': { O: [[-1.9, -0.6, 0], 6.4], S: [[3.6, 0.7, -0.4], 4.5], plan: ['o', 'o', 'o', 'o', 's', 'o'] },
  'place-value': { O: [[-1.45, -0.4, 0], 6.8], S: [[3.8, 1.4, -0.6], 4.0], plan: ['o', 'o', 's', 's', 's', 'o'] },
  zeno: { O: [[-0.75, 0.0, 0], 7.1], S: [[-0.75, 0.0, 0], 7.1], plan: ['o', 'o', 'o', 'o', 'o', 'o'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c17d1',
  title: 'Where numbers come from',
  scenes: [
    {
      id: 'numbers-come', dur: 28, title: 'Sand on a sloping trough',
      beats: [
        { at: 0.4, say: 'Many animals estimate number: more fruit, more eggs, more food.' },
        { at: 4.6, say: `Chimps chose piles of 5 and 6 over 1 and 8: ${V.CHIMP.sumL} beats ${V.CHIMP.sumR}.` },
        { at: 8.8, say: 'SpaN: transient cells feed an accumulator; its total slides a peak along a line.' },
        { at: 13.0, say: 'Larger numbers make broader, overlapping heaps: a Weber law.', concept: 'number and place value' },
        { at: 17.2, say: `(2,3): ${f3(V.PAIRS[0].pc)} correct; (8,9): ${f3(V.PAIRS[1].pc)}; (2,9): ${f3(V.PAIRS[2].pc)}.` },
        { at: 21.4, say: 'Size and distance effects follow; Nieder and Miller recorded such number cells.' },
      ],
      camera: [cam(0, [0.0, 1.2, 9.6], [0, 0.0, 0], 10), cam(14, [0.3, 1.4, 9.2], [0.2, 0.0, 0], 10), cam(28, [0.0, 1.4, 9.8], [0, 0.0, 0], 10.5)],
      shots: shots(6),
      model: { text: 'our toy: n coded on ln n with standard deviation 0.2; z = ln(b/a)/(0.2·√2), correct Φ(z)', up: 0.86 },
    },
    {
      id: 'place-value', dur: 26, title: 'Two lamps cross on seventy',
      beats: [
        { at: 0.4, say: 'ESpaN: the animal number line becomes one edge of a strip map.' },
        { at: 4.6, say: 'Number words are categories learned in the What stream.' },
        { at: 8.8, say: `“Seven” lights a strip, “ty” a stream; only their crossing codes ${V.SEVENTY.value}.` },
        { at: 13.0, say: `Sumerians counted in sixties: ${V.SUMER} seconds still make one hour.` },
        { at: 17.2, say: `French quatre-vingts is four twenties, ${V.QUATRE}: a base-20 trace.` },
        { at: 21.4, say: 'Place value: a few words name positions, so numbers grow without end.' },
      ],
      camera: [cam(1.6, [0.0, 1.0, 10.0], [0, 0.2, 0], 10.5), cam(13, [0.3, 1.0, 9.6], [0.2, 0.2, 0], 10.5), cam(26, [0.0, 1.0, 10.2], [0, 0.2, 0], 10.5)],
      shots: shots(6),
    },
    {
      id: 'zeno', dur: 25, title: 'Halving the way forever',
      beats: [
        { at: 0.4, say: 'Zeno: before the end, the halfway point; before that, the quarter.' },
        { at: 4.6, say: `Halves add up: ${list(V.ZENO.slice(0, 3))} after one, two, three steps.` },
        { at: 8.8, say: `After ten: ${f5(V.ZENO[3])}; after twenty: ${f6(V.ZENO[4])}. The limit is 1.` },
        { at: 13.0, say: 'A finite distance, a finite time; yet infinitely many acts.' },
        { at: 17.2, say: 'The parietal line blurs fine steps; formal numbers never blur.' },
        { at: 21.2, say: 'The paradox lives in the mismatch of two codes.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.4], [0, -0.2, 0], 10), cam(13, [0.6, 1.2, 8.6], [0.6, -0.4, 0], 9.5), cam(25, [0.0, 1.4, 9.6], [0, -0.2, 0], 10)],
      shots: shots(6),
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, number sense in animals, sexagesimal and Zeno\'s paradoxes (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Zeno%27s_paradoxes',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb/audio.js; the Weber code is our toy.',
});

export const ANCHORS = G('Terraces', A('stair', 'steps of trays climbing from the animal line to tens, hundreds, thousands'), A('lantern', 'a lamp whose beam picks out one row or one column'));

export const CAST = Object.freeze([
  part('the parietal number line', 'trough', 'sand', 'numbers-come', 'each counted item adding to an accumulator whose total slides a broadening activity peak along a spatial number map', 'scoops of sand poured onto a sloping trough, the heap sliding further and spreading as scoops accumulate',
    'c17d1.numbers-come', 'Sand stays where it falls and widens by physics; the neural profile is recomputed all the time and widens by its coding law.'),
  part('place value as What-to-Where fusion', 'stair', 'stone', 'place-value', 'a digit word selecting its strip and a place word its stream, their intersection coding the number', 'a stair of trays on which two lamp beams cross on a single tray',
    'c17d1.place-value', 'Lamps and stairs are fixed, while ESpaN learns its associations; and a stair, like any map, has a top step.'),
  part('two converging learned signals', 'lantern', 'gold', 'place-value', 'the learned signals from a digit word and a place word converging on one position of the strip map', 'two lamp beams, one along a column and one along a row, crossing on a single tray',
    'c17d1.place-value', 'Beams are fixed light; the signals are learned associations that ART category learning built and can change.'),
  part('Zeno and two codes for number', 'stepping stones', 'stone', 'zeno', 'the finite sum of infinitely many halvings against the limited resolution of the parietal line', 'stepping stones laid at each halfway point, the gaps shrinking until the eye cannot tell them apart',
    'c17d1.zeno', 'Stones are discrete and finite in number; the sum has infinitely many terms and only the limit reaches 1.'),
]);
export const PROOFS = ALL;

// ---- numbers-come ----------------------------------------------------------------------------------------------------------
const NX = (n) => -4.2 + n * 0.5; const TROUGH_Y = -1.2;
/** The upper face of the trough's bed at x: it falls 0.05 per unit to the right (the old slab's tilt). */
const bedTop = (x) => TROUGH_Y - 0.14 - Math.tan(0.05) * (x + 1.6);
const heap = (id, n, { from, to } = {}) => ({ id, ...cloud('sand', [NX(n), TROUGH_Y + 0.25 - 0.02 * n, 0], [0.1 * n, 0.16, 0.28], { g: 180, from, to, seed: n }) });
const numbers = set('nc', (l) => {
  const out = [floor('nc-floor'),
    // the sloping trough: a stone bed (cut along its slope) with a back wall, on two stone piers
    { id: 'nc-trough-bed', kind: 'extrude', material: 'stone', channel: 1, tint: '#7a7064', pos: [0, 0, 0], outline: [[-4.8, bedTop(-4.8) - 0.12], [1.0, bedTop(1.0) - 0.12], [1.0, bedTop(1.0)], [-4.8, bedTop(-4.8)]], depth: 0.9, bevel: 0.01, g: 160, k: 0.45 },
    { id: 'nc-trough-wall', kind: 'extrude', material: 'stone', channel: 1, tint: '#6a6156', pos: [0, 0, -0.49], outline: [[-4.8, bedTop(-4.8) - 0.12], [1.0, bedTop(1.0) - 0.12], [1.0, bedTop(1.0) + 0.4], [-4.8, bedTop(-4.8) + 0.4]], depth: 0.08, bevel: 0.01, g: 80, k: 0.45 },
    ...[-4.2, 0.6].map((x, i) => { const top = bedTop(x + 0.2) - 0.12 + 0.004; return { id: `nc-pier-${'LR'[i]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [x, (top + FT) / 2, 0], size: [0.4, top - FT, 0.7], g: 40, k: 0.45 }; }),
  ];
  // the chimps' piles first
  if (l < 9.0) {
    [[5, -3.9], [6, -3.3], [1, -1.6], [8, -1.0]].forEach(([k, x], i) => out.push({ id: `nc-p${i}`, ...cloud('sand', [x, FLOOR_Y + 0.12 + 0.02 * k, 1.2], [0.08 + 0.025 * k, 0.05 + 0.03 * k, 0.15], { g: 30 + 18 * k, seed: 40 + i, from: 1 }) }));
    out.push({ id: 'nc-pl', ...txt(`${V.CHIMP.sumL}`, [-3.6, FLOOR_Y + 0.6, 1.4], { h: 0.22, ink: 'gold', from: 1, to: 2 }) });
    out.push({ id: 'nc-pr', ...txt(`${V.CHIMP.sumR}`, [-1.3, FLOOR_Y + 0.6, 1.4], { h: 0.22, ink: 'chalk', from: 1, to: 2 }) });
  }
  [2, 3, 8, 9].forEach((n) => { out.push(heap(`nc-h${n}`, n, { from: 2 })); out.push({ id: `nc-n${n}`, ...txt(String(n), [NX(n), TROUGH_Y + 0.85, 0.1], { h: 0.22, ink: 'gold', from: 2 }) }); });
  out.push(...board('nc-pr', [3.6, 0.7, -0.4], [
    'pair   ratio   z      correct',
    ...V.PAIRS.map((p) => `(${p.a},${p.b})  ${V.f2(p.ratio).padEnd(6)}  ${V.f2(p.dprime).padEnd(5)}  ${f3(p.pc)}`),
    'one apart, yet (8,9) is the hardest',
  ], { h: 0.16, from: 4 }));
  return out;
}, (l, end) => [
  lab('acc', 'each scoop: one transient event, added to the heap', [-1.6, 1.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('ov', '8 and 9 overlap; 2 and 3 barely', [-1.6, 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.6, 17.2) }),
  lab('brk', 'sand stays where it falls; the activity profile is recomputed all the time', [-1.6, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- place-value -------------------------------------------------------------------------------------------------------------
const TX = (d) => -4.3 + (d - 1) * 0.6; const TY = (p) => -1.5 + p * 0.75;
const PLACE = ['ones', 'ty', 'hundred', 'thousand'];
const place = set('pv', (l) => {
  const a = l < 13.2 ? { strip: V.SEVENTY.strip, stream: V.SEVENTY.stream, value: V.SEVENTY.value } : V.PLACES[2];
  const beam = win(l, 9.2, 10.4);
  const out = [floor('pv-floor')];
  for (let d = 1; d <= 9; d += 1) for (let p = 0; p < 4; p += 1) {
    const hit = d === a.strip && p === a.stream;
    out.push({ id: `pv-t${d}${p}`, kind: 'slab', material: hit && beam > 0.5 ? 'gold' : 'stone', channel: 1, ...(hit && beam > 0.5 ? {} : { tint: '#7d746a' }), pos: [TX(d), TY(p), -0.2 * p], size: [0.48, 0.12, 0.5], g: 22, k: 0.45 });
  }
  for (let p = 0; p < 4; p += 1) out.push({ id: `pv-stair-step${p}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [(TX(1) + TX(9)) / 2, (TY(p) - 0.06 + FT) / 2, -0.2 * p - 0.15], size: [TX(9) - TX(1) + 0.6, TY(p) - 0.06 - FT, 0.2], g: 60, k: 0.45 });
  for (let d = 1; d <= 9; d += 1) out.push({ id: `pv-d${d}`, ...txt(String(d), [TX(d), FLOOR_Y + 0.18, 0.8], { h: 0.18, ink: 'chalk' }) });
  PLACE.forEach((w, p) => out.push({ id: `pv-w${p}`, ...txt(w, [TX(9) + 0.75, TY(p) + 0.05, 0.3 - 0.2 * p], { h: 0.16, ink: 'chalk', from: 1 }) }));
  out.push({ id: 'pv-bs', kind: 'bar', material: 'gold', channel: 2, a: [TX(a.strip), TY(0) - 0.2, 0.6], b: [TX(a.strip), TY(3) + 0.3, -0.2], thick: 0.035, g: 40, from: 2, alpha: beam, float: 'a beam of lamplight' });
  out.push({ id: 'pv-bp', kind: 'bar', material: 'gold', channel: 2, a: [TX(1) - 0.4, TY(a.stream) + 0.12, 0.25 - 0.2 * a.stream], b: [TX(9) + 0.4, TY(a.stream) + 0.12, 0.25 - 0.2 * a.stream], thick: 0.035, g: 40, from: 2, alpha: beam, float: 'a beam of lamplight' });
  out.push({ id: 'pv-v', ...txt(String(a.value), [TX(a.strip), TY(a.stream) + 0.4, 0.4 - 0.2 * a.stream], { h: 0.26, ink: 'gold', from: 2 }) });
  out.push(...board('pv-bs2', [3.8, 1.4, -0.6], [
    `seven + ty = ${V.SEVENTY.value}`,
    `three + hundred = ${V.PLACES[2].value}`,
    `60 × 60 = ${V.SUMER} (Sumer)`,
    `4 × 20 = ${V.QUATRE} (quatre-vingts)`,
  ], { h: 0.17, froms: [2, 3, 3, 4], from: 2 }));
  return out;
}, (l, end) => [
  lab('edge', 'bottom row: the animal number line, no words needed', [-1.9, -2.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('cats', 'number words: categories of the What stream', [-1.9, 1.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('brk', 'lamps and trays are fixed; ESpaN learns its links, and its map has a top step', [-1.9, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- zeno -----------------------------------------------------------------------------------------------------------------------
const ZX = (k) => -4.0 + 6.4 * (1 - 2 ** -k); const ZZ = -0.3; const WIRE_Y = FLOOR_Y + 0.45;
const zenoScene = set('zn', (l) => {
  const n = clamp01((l - 1.0) / 8) * 9; const out = [floor('zn-floor'),
    { id: 'zn-end-post', kind: 'bar', material: 'gold', channel: 1, a: [ZX(60), FT, ZZ], b: [ZX(60), FLOOR_Y + 1.2, ZZ], thick: 0.04, g: 30 },
    { id: 'zn-start-post', kind: 'bar', material: 'stone', channel: 1, a: [-4.0, FT, ZZ], b: [-4.0, FLOOR_Y + 0.6, ZZ], thick: 0.04, g: 20 },
    { id: 'zn-wire-bar', kind: 'bar', material: 'iron', channel: 1, a: [-4.0, WIRE_Y, ZZ], b: [ZX(60), WIRE_Y, ZZ], thick: 0.015, g: 30 },
  ];
  for (let k = 1; k <= 9; k += 1) out.push(...stoneStep(`zn-s${k}`, ZX(k), 0.16, { cap: k <= n ? 1 : 0, tint: '#8f867b' }).map((p) => (p.kind === 'slab' ? { ...p, size: [Math.max(0.004, 0.5 * 2 ** -(k - 1)), 0.16, 0.5] } : { ...p, radius: Math.max(0.03, 0.2 * 2 ** -(k - 1)) })));
  [1, 2, 3].forEach((k, i) => out.push({ id: `zn-v${k}`, ...txt(f3(V.ZENO[i]), [ZX(k), FLOOR_Y + 0.55 + 0.35 * i, 0.3], { h: 0.18, ink: 'gold', from: 1 }) }));
  out.push({ id: 'zn-walker-bead', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [[ZX(Math.max(0.01, n)), WIRE_Y + 0.015 + 0.12, ZZ]], g: 20 });
  out.push(...board('zn-sum', [0.0, 1.6, -0.6], [
    '1/2 + 1/4 + … + 1/2ⁿ = 1 − 2⁻ⁿ',
    `n = 10: ${f5(V.ZENO[3])}     n = 20: ${f6(V.ZENO[4])}`,
  ], { h: 0.18, froms: [1, 2], from: 1, to: 4 }));
  out.push(...board('zn-two', [0.0, 1.6, -0.6], [
    'Where: an analog line, limited resolution',
    'What: formal numbers, unlimited resolution',
  ], { h: 0.18, from: 4 }));
  return out;
}, (l, end) => [
  lab('pp', 'the stones crowd until the eye cannot part them', [1.6, -0.5, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('brk', 'stones are finite in number; the series is not, and only its limit is 1', [0.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'numbers-come': numbers, 'place-value': place, zeno: zenoScene }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
