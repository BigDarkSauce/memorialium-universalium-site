/**
 * Film c17, deep dive 3: "Gray chip, great ship: resonant transfer and speech gain" (plan: coverage/s5.json c17d3, clusters
 * ch12.AA, ch12.AE, ch12.AF). It branches from the scene "stencil".
 *   gray-chip            two bonfires racing for the same logs: ARTWORD's habituation race (ch12.AA)
 *   sustained-transient  a water wheel whose sluice the gusts widen: PHONET's transient-to-sustained gain (ch12.AE)
 *   artphone-rate        a spinning top kept going by the right tap: fusion, reset and habituative collapse (ch12.AF)
 * Every number is computed by js/core/cmrb/wm.js (artwordRace, artwordWindow, phonet, habituation); our toys are labelled.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, boardUp as board, cam, phonedPlay, clamp01, flame, cloud, trail, jarHollow as jar, rod } from './c17-kit.js';
import * as V from './c17-values.js';
import { PROOFS as ALL } from './c17-rigor.js';
import { shots } from './c17-play.js';

const { f3, f0, list } = V;
const R = V.RACE;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects, 's' the slate, each whole; slate letters at least 9 px. */
const PHONE = {
  'gray-chip': { O: [[-2.0, 0.0, 0], 5.2], S: [[3.1, 0.6, -0.4], 4.6], plan: ['o', 'o', 'o', 's', 's', 's', 'o'] },
  'sustained-transient': { O: [[-2.1, 0.0, 0], 4.8], S: [[3.2, 0.6, -0.4], 5.4], plan: ['o', 'o', 'o', 's', 's', 'o'] },
  'artphone-rate': { O: [[-2.0, -0.4, 0], 4.4], S: [[3.9, 1.6, -0.6], 3.6], O2: [[-0.5, -0.6, 0], 5.0], plan: ['o', 'o', 'o', 's', 'O2', 'O2', 'O2'] },
};

export const PLAY = phonedPlay(PHONE, {
  id: 'c17d3',
  title: 'Gray chip, great ship',
  scenes: [
    {
      id: 'gray-chip', dur: 30, title: 'Two bonfires, one stack of logs',
      beats: [
        { at: 0.4, say: '"Did anyone see the gray ship?" with a longer silence before ship.' },
        { at: 4.6, say: 'More silence: gray chip, then great chip. A /t/ that is not there.' },
        { at: 8.8, say: 'ARTWORD: the GRAY resonance habituates; GREAT\'s pathways to the same items are fresh.' },
        { at: 13.0, say: `0 ms: GRAY ${f3(R[0].gray)} beats GREAT ${f3(R[0].great)}. 40 ms: GREAT ${f3(R[1].great)} beats ${f3(R[1].gray)}.` },
        { at: 17.2, say: `100 ms: ${f3(R[2].great)} against ${f3(R[2].gray)}. 250 ms: the items have decayed, ${f3(R[3].m)}.` },
        { at: 21.4, say: `GREAT wins between ${f0(V.WINDOW[0])} and ${f0(V.WINDOW[1])} ms: an inverted U.` },
        { at: 25.6, say: 'Without habituating gates, every resonance would perseverate forever.' },
      ],
      camera: [cam(0, [0.0, 1.0, 9.6], [0, 0.0, 0], 10), cam(15, [0.3, 1.0, 9.2], [0.2, 0.0, 0], 10), cam(30, [0.0, 1.1, 9.8], [0, 0.0, 0], 10.5)],
      shots: shots(7),
      model: { text: 'our toy: items exp(−s/300), GRAY gates 0.4 + 0.6·exp(−s/150), GREAT 0.75m + 0.15 while m > 0.5', up: 0.86 },
    },
    {
      id: 'sustained-transient', dur: 26, title: 'A water wheel and the gusts',
      beats: [
        { at: 0.4, say: 'Sustained cells hold steady formants; transient cells mark fast sweeps.' },
        { at: 4.6, say: 'Faster speech: stronger transients, less time for sustained cells to integrate.' },
        { at: 8.8, say: 'PHONET: transients raise the sustained store\'s gain. s = g·I·d, g = k/d.' },
        { at: 13.0, say: `So s = k·I: ${list(V.PH.map((p) => p.s))} at 50, 100, 200 ms.` },
        { at: 17.2, say: `A fixed gain gives ${list(V.PH_FIXED.map((p) => p.s), V.f2)}; T/S swings from ${f0(V.PH_FIXED[0].ratio)} to ${f0(V.PH_FIXED[2].ratio)}.` },
        { at: 21.4, say: 'PHONET fitted 99.3 percent of /b/-/w/ boundary variance with one set.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 9.4], [0, 0.0, 0], 10), cam(13, [0.3, 0.8, 9.0], [0.2, 0.0, 0], 10), cam(26, [0.0, 0.9, 9.6], [0, 0.0, 0], 10)],
      shots: shots(6),
      model: { text: 'our symbols: k = 2, I = 0.5; the book states the principle in words', up: 0.86 },
    },
    {
      id: 'artphone-rate', dur: 28, title: 'A spinning top and two kinds of stop',
      beats: [
        { at: 0.4, say: 'Repp 1980: [ib]-[ba] fuses across about 125 ms more silence than [ib]-[ga].' },
        { at: 4.6, say: 'A /g/ mismatches the /b/ resonance and resets it at once.' },
        { at: 8.8, say: 'A second /b/ keeps the first resonance going: resonant fusion.' },
        { at: 13.0, say: 'Gate law: dy/dt = A(B−y) − S·y; at rest y = AB/(A+S).' },
        { at: 17.2, say: `Gate ${list(V.HAB.map((h) => h.y))}; output ${list(V.HAB.map((h) => h.T))}.` },
        { at: 21.4, say: 'Two ways to end a resonance: fast mismatch reset, slow habituative collapse.' },
        { at: 25.0, say: 'ARTPHONE\'s gain tracks the mean rate; boundaries move with it.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 9.6], [0, 0.1, 0], 10), cam(14, [0.3, 0.8, 9.2], [0.2, 0.1, 0], 10), cam(28, [0.0, 0.9, 9.8], [0, 0.1, 0], 10)],
      shots: shots(7),
      model: { text: 'A = B = 1 in the gate law (the book\'s law, our values)', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, speech perception and neural adaptation (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Speech_perception',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The race and the PHONET symbols are our toys; the gate law is the book\'s; every number is computed by js/core/cmrb/wm.js.',
});

export const ANCHORS = G('Wheels and tops', A('water wheel', 'a wheel that fills a bucket faster when gusts widen its sluice'), A('spinning top', 'a top kept spinning by matching taps and toppled by a wrong one'));

export const CAST = Object.freeze([
  part('resonant transfer from GRAY to GREAT', 'bonfire', 'fire', 'gray-chip', 'two list chunks competing for the same stored items, the winner\'s habituating gates letting the rival take over while the items are still warm', 'two bonfires burning on one stack of logs, the first dying down while the logs still glow',
    'c17d3.gray-chip', 'Fires do not inhibit each other, so the competition is drawn in; real logs are consumed, stored items are not.'),
  part('transient-to-sustained gain control', 'water wheel', 'iron', 'sustained-transient', 'the transient stream raising the integration rate of the sustained store so that faster speech fills it to the same level', 'a water wheel filling a bucket through a sluice the gusts push wider',
    'c17d3.sustained-transient', 'Wind and water are separate physics; in the brain the gain multiplies the integration rate, and the gusts are part of the code.'),
  part('a sustained store filled to one level', 'jar', 'glass', 'sustained-transient', 'the sustained working memory reaching the same activity at every speaking rate', 'three glass jars filled to one level although the pour lasts 50, 100 or 200 ms',
    'c17d3.sustained-transient', 'A jar holds what is poured for good; a stored activity decays and is reset by the next syllable.'),
  part('fusion, reset and habituative collapse', 'spinning top', 'brass', 'artphone-rate', 'a resonance sustained across silence by a matching cue, reset by a mismatching one, and collapsing as its gates habituate', 'a spinning top kept going by a matching tap, knocked over by a wrong one, and slowly wobbling down',
    'c17d3.artphone-rate', 'A top spins by inertia; a resonance is kept up by feedback through transmitters that run down.'),
]);
export const PROOFS = ALL;

// ---- gray-chip ----------------------------------------------------------------------------------------------------------------
const FIRE = [{ k: 'GRAY', x: -3.3 }, { k: 'GREAT', x: -0.7 }];
const stage = (l) => (l < 13.0 ? 0 : l < 15.1 ? 0 : l < 17.2 ? 1 : l < 19.3 ? 2 : 3);
const grayChip = set('gc', (l) => {
  const r = R[stage(l)]; const show = l >= 13.0 ? 1 : 0;
  const sup = [show ? r.gray : 1, show ? (r.great ?? 0) : 0.9];
  const out = [floor('gc-floor')];
  // the shared logs: three stored items g, r, ay (root logs), glowing with m
  [-0.35, 0, 0.35].forEach((dz, i) => out.push({ id: `gc-log${i}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2f', a: [-4.3, FLOOR_Y + 0.12 + (i === 1 ? 0 : 0.12 * i), dz], b: [0.3, FLOOR_Y + 0.12 + (i === 1 ? 0 : 0.12 * (2 - i)), dz], thick: 0.09, g: 60 }));
  out.push({ id: 'gc-emb', ...cloud('ember', [-2.0, FLOOR_Y + 0.35, 0], [2.0, 0.12, 0.4], { g: Math.round(60 + 160 * (show ? r.m : 1)), seed: 3 }) });
  FIRE.forEach((fr, i) => {
    out.push({ id: `gc-f${i}`, ...flame([fr.x, FLOOR_Y + 0.6 + 0.6 * sup[i], 0], { g: Math.round(80 + 380 * sup[i]), h: 0.3 + 1.0 * sup[i], w: 0.15 + 0.3 * sup[i] }) });
    out.push({ id: `gc-n${i}`, ...txt(fr.k, [fr.x, FLOOR_Y + 0.62, 0.75], { h: 0.24, ink: 'gold' }) });
    out.push({ id: `gc-v${i}`, ...txt(f3(sup[i]), [fr.x, 1.55, 0.2], { h: 0.2, ink: 'gold', from: 3 }) });
  });
  if (l >= 13.0) out.push({ id: 'gc-s', ...txt(`silence ${r.s} ms`, [-2.0, 2.1, 0.0], { h: 0.2, ink: 'chalk', from: 3 }) });
  out.push(...board('gc-ph', [3.1, 0.6, -0.4], [
    'gray ship → gray chip → great chip',
    'longer fricative: great ship',
  ], { h: 0.17, from: 1, to: 3 }));
  out.push(...board('gc-tb', [3.1, 0.6, -0.4], [
    'silence   GRAY    GREAT   winner',
    ...R.map((x) => `${String(x.s).padEnd(8)}  ${f3(x.gray)}   ${x.great === null ? '  —  ' : f3(x.great)}   ${x.winner}`),
    `GREAT wins: ${f0(V.WINDOW[0])} to ${f0(V.WINDOW[1])} ms`,
  ], { h: 0.15, froms: [3, 3, 3, 4, 4, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('t', 'a /t/ the signal never contained', [-0.7, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('hab', 'GRAY\'s embers die down; GREAT\'s path is fresh', [-2.0, 2.5, 0.0], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('brk', 'fires do not inhibit each other, and real logs are consumed; stored items are not', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.0) }),
]);

// ---- sustained-transient ------------------------------------------------------------------------------------------------------
const DXS = [-3.6, -2.1, -0.6];
const sustained = set('st', (l) => {
  const fixed = l >= 17.2; const out = [floor('st-floor')];
  out.push({ id: 'st-wheel-gear', kind: 'gear', material: 'iron', channel: 2, pos: [-2.1, 1.3, -0.3], radius: 0.7, teeth: 12, angle: l * 1.4, thick: 0.25, g: 220 });
  // the wheel turns on an axle carried by an iron post behind it
  out.push({ id: 'st-wheel-axle', kind: 'bar', material: 'iron', channel: 1, a: [-2.1, 1.3, -0.6], b: [-2.1, 1.3, -0.3], thick: 0.04, g: 10 });
  out.push(...rod('st-wheel-post', [-2.1, 1.3, -0.6], { thick: 0.04 }));
  V.PH.forEach((p, i) => {
    const s = fixed ? V.PH_FIXED[i].s : p.s; const fill = clamp01(ease((l - 13.0 - 0.3 * i) / 1.6)) * s;
    out.push(...jar(`st-b${i}`, DXS[i], FLOOR_Y + 0.02, fill, { H: 1.4, w: 0.7, from: 1 }));
    out.push({ id: `st-d${i}`, ...txt(`${p.d} ms`, [DXS[i], FLOOR_Y + 0.25, 0.5], { h: 0.17, ink: 'chalk', from: 1 }) });
    out.push({ id: `st-g${i}`, ...txt(`g ${V.f2(fixed ? 0.01 : p.gain)}`, [DXS[i], -0.15, 0.5], { h: 0.16, ink: 'brass', from: 2 }) });
    out.push({ id: `st-s${i}`, ...txt(`s ${f3(s)}`, [DXS[i], 0.15, 0.5], { h: 0.18, ink: 'gold', from: 3 }) });
    out.push({ id: `st-w${i}`, ...trail('water', [[-2.1 + 0.4 * (i - 1), 0.6, 0], [DXS[i], FLOOR_Y + 1.2, 0]], { g: Math.round(30 + 80 * (fixed ? 0.01 : p.gain) / 0.04), jitter: 0.04, from: 2 }) });
  });
  out.push({ id: 'st-gust', ...cloud('smoke', [-2.1 + 0.6 * Math.sin(l * 2), 2.3, 0.2], [1.2, 0.25, 0.3], { g: 120, seed: 9, from: 1 }) });
  out.push(...board('st-dv', [3.2, 0.6, -0.4], [
    's = g · I · d   (gain, input, duration)',
    'g = k / d       (transients per unit time)',
    's = (k/d) · I · d = k · I',
  ], { h: 0.17, froms: [2, 2, 3], from: 2, to: 4 }));
  out.push(...board('st-fx', [3.2, 0.6, -0.4], [
    'fixed gain 0.01:',
    `s = ${list(V.PH_FIXED.map((p) => p.s), V.f2)}`,
    `T/S = ${list(V.PH_FIXED.map((p) => p.ratio), f0)}`,
    'T modulates S, never the reverse',
  ], { h: 0.17, from: 4 }));
  return out;
}, (l, end) => [
  lab('gust', 'gusts: transient sweeps widen the sluice', [-2.1, 2.75, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.6, 13.2) }),
  lab('brk', 'wind and water are separate physics; the gain multiplies the integration rate itself', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- artphone-rate ------------------------------------------------------------------------------------------------------------
const TOP = [-2.0, -0.6, 0];
const artphone = set('ap', (l) => {
  const knocked = l >= 4.8 && l < 9.0; const tilt = knocked ? 1.2 * ease((l - 5.0) / 0.6) : 0.12 * Math.sin(l * 3) * (l > 21.4 ? ease((l - 21.4) / 4) * 4 : 1);
  const out = [floor('ap-floor'),
    { id: 'ap-top-disc', kind: 'gear', material: 'brass', channel: 2, pos: [TOP[0], TOP[1] + (knocked ? -0.6 * ease((l - 5.0) / 0.6) : 0), TOP[2]], radius: 0.8, teeth: 16, angle: knocked ? 0 : l * 6, thick: 0.3, g: 260 },
    { id: 'ap-top-spindle', kind: 'bar', material: 'brass', channel: 1, a: [TOP[0] + Math.sin(tilt) * 1.1, TOP[1] - 0.05, 0], b: [TOP[0], FLOOR_Y + 0.05, 0], thick: 0.05, g: 30 },
  ];
  out.push({ id: 'ap-tap', ...txt(l < 4.8 ? '[ib]' : l < 9.0 ? '/g/ : reset' : '/b/ : fused', [TOP[0], 1.2, 0.2], { h: 0.24, ink: l < 9.0 && l >= 4.8 ? 'brass' : 'gold' }) });
  V.HAB.forEach((h, i) => {
    const x = -0.1 + i * 0.55; const on = l >= 17.2 ? 1 : 0.2;
    out.push({ id: `ap-y${i}`, kind: 'bar', material: 'gold', channel: 3, a: [x, FLOOR_Y + 0.05, 0.3], b: [x, FLOOR_Y + 0.05 + 1.6 * h.y, 0.3], thick: 0.09, g: 30, from: 4, alpha: on });
    out.push({ id: `ap-t${i}`, kind: 'bar', material: 'brass', channel: 3, a: [x + 0.2, FLOOR_Y + 0.05, 0.3], b: [x + 0.2, FLOOR_Y + 0.05 + 1.6 * Math.max(0.02, h.T), 0.3], thick: 0.06, g: 24, from: 4, alpha: on });
    out.push({ id: `ap-s${i}`, ...txt(`S ${h.S}`, [x + 0.1, FLOOR_Y + 0.2, 0.7], { h: 0.15, ink: 'chalk', from: 4 }) });
  });
  out.push(...board('ap-eq', [3.9, 1.6, -0.6], [
    'dy/dt = A(B − y) − S·y',
    'rest: (A + S) y = AB,',
    '  y = AB/(A + S)',
    'output S·y = ABS/(A + S):',
    '  rises as y falls',
  ], { h: 0.16, froms: [3, 3, 3, 4, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('g', 'mismatch: knocked over at once', [TOP[0], 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('hab', 'gold: the gate y; brass: its output S·y', [0.9, -0.4, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2) }),
  lab('brk', 'a top spins by inertia; a resonance by feedback through transmitters that run down', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 22.0, 22.6) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'gray-chip': grayChip, 'sustained-transient': sustained, 'artphone-rate': artphone }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
