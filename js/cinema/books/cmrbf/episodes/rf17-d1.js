/**
 * Deep dive rf17d1 of the CMRB foundations (book cmrbf), "The discrete Fourier transform" (plan section 4, rf17 dive 1;
 * coverage/s4.json ch17.C.1 to C.3), branching from rf17's scene `pipes`. Eight cast bells hung dead from a beam, one bell
 * per bin: the transform defined and struck with the plan's pulse (bells); the mirror of a real spectrum, Parseval and the
 * bin spacing (mirror); a tone that fits the window against one that does not, and a tapered window (leak); the cost of the
 * definition against the fast transform, and banks of resonators (fast). Every value is computed by fourier.js from the
 * signal the scene strikes; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, beam, bellAt, bellX, mallet, BL } from './rf17-kit.js';
import { slate } from './rf07-sets.js';
import { G, A } from '../palettes/kit.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf17-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say } from './rf17-sets.js';
import * as V from './rf17-values.js';

export { PROOFS } from './rf17-rigor.js';
const DF = V.DFT; const LK = V.LEAK; const FT = V.FFT;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const BELLS = fr([-3.8, -0.75, 0.2], 4.3); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ bells: { o: BELLS, p: BOARD }, mirror: { o: BELLS, p: BOARD }, leak: { o: BELLS, p: BOARD }, fast: { o: BELLS, p: BOARD } });
export const PAT = Object.freeze({ bells: 'soopps', mirror: 'ppsos', leak: 'ooppop', fast: 'sspoo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(keyed({
  id: 'rf17d1',
  title: 'The discrete Fourier transform',
  scenes: [
    sc({ id: 'bells', title: 'Eight bells under one blow', model: 'our example pulse: 1, 1, 1, 1, 0, 0, 0, 0', beats: [
      B('The discrete Fourier transform: Xₖ adds N samples, sample n turned by −2πkn/N.', 'discrete Fourier transform'),
      B('Bell k is tuned to k cycles per window: it hears only its share.'),
      B('Strike the pulse 1, 1, 1, 1, 0, 0, 0, 0 on the beam.'),
      B(`Bells 0 to 3 ring ${DF.mag.slice(0, 4).join(', ')}.`),
      B(`Bells 4 to 7 ring ${DF.mag.slice(4).join(', ')}.`),
      B(`Bell 1 alone: X₁ = ${DF.x1[0]} ${DF.x1[1].replace('−', '− ')}i, of size ${DF.mag[1]}.`),
    ] }),
    sc({ id: 'mirror', title: 'The mirror and the energy', model: 'our example pulse; our rate 8000 samples a second', beats: [
      B('A real signal\'s spectrum mirrors itself: |Xₖ| = |X₈₋ₖ|.'),
      B(`So bells 1 and 7 ring alike, ${DF.mag[1]}; bells 3 and 5, ${DF.mag[3]}.`),
      B(`Parseval's identity: energy in time ${DF.time}; in the spectrum, Σ|Xₖ|²/N = ${DF.spec}.`, 'Parseval\'s identity'),
      B(`At 8000 samples a second, eight bells stand ${DF.bin} Hz apart.`),
      B('More samples in the window give finer bins: time traded for frequency.'),
    ] }),
    sc({ id: 'leak', title: 'A tone that does not fit', model: 'our tones: 2 and 2.5 cycles in 8 samples', beats: [
      B(`Exactly 2 cycles fit the window: only bells 2 and 6 ring, ${LK.fit[2]}.`),
      B(`Every other bell stays silent: ${LK.fit[0]}.`),
      B(`Two and a half cycles do not fit: every bell rings, ${LK.off[0]} to ${LK.off[2]}.`),
      B('The window cuts the tone mid-swing; that jump spreads into every bin.'),
      B(`Taper the window's ends: the far bells quiet, bell 0 to ${LK.win[0]}.`),
      B(`But the main ring widens: bells 2 and 3 share it, ${LK.win[2]} and ${LK.win[3]}.`),
    ] }),
    sc({ id: 'fast', title: 'All the bells at once', model: 'counts of complex multiplications', beats: [
      B('By the definition: N bells, each hearing N samples, N² multiplications.'),
      B(`For N = 1024: ${FT.direct}, against the fast transform's ${FT.fft}.`),
      B(`The fast transform halves the problem, log₂ N stages: ${FT.ratio} times fewer.`),
      B('A bank of tuned resonators finds every bin at once, in parallel.'),
      B('The cochlea is such a bank, as rf25, hearing, will show.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const posts = (id, x8) => [
  { id: `${id}-plank`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a4a2c', pos: [(bellX(0) + bellX(7)) / 2, TOP + 0.03, 0.8], size: [bellX(7) - bellX(0) + 0.4, 0.06, 0.22], g: 30 },
  ...x8.map((v, i) => (Math.abs(v) > 0.01 ? { id: `${id}-p${i}`, kind: 'bar', material: 'wood', channel: 1, tint: '#c49a6a', a: [bellX(i), TOP + 0.06, 0.8], b: [bellX(i), TOP + 0.06 + 0.4 * Math.abs(v), 0.8], thick: 0.05, g: 8 } : null)).filter(Boolean),
];
const tower = (id, l, louds) => [floor(`${id}-floor`), ...beam(`${id}-bm`, 8), ...range(8).flatMap((i) => bellAt(`${id}-b${i}`, bellX(i), clamp01(louds[i]), 0.05 * clamp01(louds[i]) * Math.sin(8 * l + i)))];
const magBars = (id, ms, o = {}) => bars(id, ms.map((m) => 0.4 * m), { thick: 0.1, g: 100, ...o });
const SAY = { y: TOP + 2.4 };

const bellsSet = set('bl', (l) => {
  const b = beatOf(l, T6); const struck = b >= 2; const ring = struck ? clamp01(go(l, T6[2] + 0.6, 0.6)) * Math.exp(-0.08 * (l - T6[2])) : 0;
  return [
    ...tower('bl', l, DF.magV.map((m) => (ring * m) / 4)), ...mallet('bl-ml', struck ? clamp01(1 - go(l, T6[2] + 0.2, 0.3)) : 1), ...posts('bl-ps', V.PULSE),
    ...plotBoard('bl'), baseLine('bl-base'), ...(b >= 3 ? [magBars('bl-mag', DF.magV)] : []),
    say('bl-r0', b >= 3 ? `|X|: ${DF.mag.slice(0, 4).map((s) => s.slice(0, 4)).join(', ')} …` : 'eight bells, bins 0 to 7', 0, SAY),
    say('bl-r1', 'posts in front: the pulse', 1, SAY),
    ...slate('bl-pf', l, T6, [[0, 'Xₖ = Σₙ xₙ e⁻ⁱᶿ,  θ = 2πkn/N'], [1, 'bin k: k cycles per window'], [3, `|X₀ … X₃| = ${DF.mag.slice(0, 2).join(', ')} …`], [4, `|X₄ … X₇| = ${DF.mag[4]}, ${DF.mag[5]} …`], [5, 'X₁ = Σ e⁻ⁱᶿ, θ = 0, π/4, π/2, 3π/4'], [5, `= ${DF.x1[0]} ${DF.x1[1]}i`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('bells', 'bells cast in bronze, hung dead from a beam', [-3.85, TOP + 0.05, 1.15], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('bars', 'bars: how loud each bell rings, |Xₖ|', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 17.0, 17.3) }),
]);

const mirrorSet = set('mr', (l) => {
  const b = beatOf(l, T5); const ring = Math.exp(-0.05 * l);
  return [
    ...tower('mr', l, DF.magV.map((m) => (ring * m) / 4)), ...posts('mr-ps', V.PULSE),
    ...plotBoard('mr'), baseLine('mr-base'), magBars('mr-mag', DF.magV),
    curve('mr-axis', [[0.5, 0], [0.5, 1.75]], { straight: true, material: 'brass', thick: 0.006 }),
    say('mr-r0', b >= 2 ? `energy: ${DF.time} = ${DF.spec}` : `1 and 7: ${DF.mag[1]}`, 0, SAY),
    say('mr-r1', b >= 3 ? `bins ${DF.bin} Hz apart` : 'brass line: the mirror at bin 4', 1, SAY),
    ...slate('mr-pf', l, T5, [[0, 'x real:  X₈₋ₖ = conj(Xₖ)'], [1, `|X₁| = |X₇| = ${DF.mag[1]}`], [2, 'Σ xₙ² = 1 + 1 + 1 + 1 = 4'], [2, `Σ |Xₖ|² / 8 = ${DF.spec}`], [3, `spacing fs/N = 8000/8 = ${DF.bin} Hz`], [4, 'longer window, finer bins']], { h: 0.15 }),
  ];
}, (l) => [
  lab('mirror', 'the bars mirror about the brass line', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

const toneTrace = (c, taper) => curve('lk-tone', range(161).map((i) => { const n = (8 * i) / 160; const w = taper ? 0.5 * (1 - Math.cos((2 * Math.PI * n) / 8)) : 1; return [i / 160, 0.9 + 0.65 * w * Math.cos((2 * Math.PI * c * n) / 8)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012, g: 120 });
const leakSet = set('lk', (l) => {
  const b = beatOf(l, T6); const ms = b <= 1 ? LK.fitV : b <= 3 ? LK.offV : LK.winV; const ring = 0.6 + 0.4 * Math.abs(Math.sin(2 * l));
  return [
    ...tower('lk', l, ms.map((m) => (ring * m) / 4)),
    ...plotBoard('lk'), baseLine('lk-base'),
    ...(b === 3 ? [curve('lk-zero', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }), toneTrace(2.5, false), curve('lk-cut', [[1, 0.25], [1, 1.55]], { straight: true, material: 'brass', thick: 0.008 })] : [magBars('lk-mag', ms)]),
    say('lk-r0', b <= 1 ? 'a tone of 2 cycles in the window' : b <= 3 ? '2.5 cycles: it does not fit' : 'the same tone, tapered at the ends', 0, SAY),
    say('lk-r1', b === 3 ? 'gold: the tone; brass: the cut' : `bells: ${ms.slice(0, 4).map((m) => V.fmt(m, 2)).join(', ')} …`, 1, SAY),
    ...slate('lk-pf', l, T6, [[0, `cos(2π·2n/8):  |X₂| = |X₆| = ${LK.fit[2]}`], [1, 'other bins: 0 exactly'], [2, `2.5 cycles: ${LK.off.slice(0, 3).join(', ')} …`], [3, 'repeat the window: a jump'], [4, 'taper w = (1 − cos(2πn/8))/2'], [4, `bin 0: ${LK.win[0]},  bin 1: ${LK.win[1]}`], [5, `bins 2, 3: ${LK.win[2]}, ${LK.win[3]}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('leak', 'leakage: one tone rings every bell', [-3.85, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

const lg = (v) => Math.log10(v) / 6.2;
const NS = [8, 16, 32, 64, 128, 256, 512, 1024];
const fastSet = set('fs', (l) => {
  const b = beatOf(l, T5); const ring = 0.4 + 0.3 * Math.abs(Math.sin(3 * l));
  return [
    ...tower('fs', l, b >= 3 ? DF.magV.map((m) => (ring * m) / 4) : range(8).map(() => 0)),
    ...plotBoard('fs'), baseLine('fs-base'),
    bars('fs-direct', NS.map((n) => 1.7 * lg(n * n)), { thick: 0.05, g: 60, material: 'brass' }),
    ...(b >= 1 ? [bars('fs-fft', NS.map((n) => 1.7 * lg(n * Math.log2(n))), { thick: 0.05, g: 60, material: 'thread', tint: '#e0b04a', base: PB.base })].map((x) => ({ ...x, paths: x.paths.map((p) => p.map(([X, Y, Z]) => [X + 0.08, Y, Z])) })) : []),
    say('fs-r0', b >= 1 ? `N = 1024: ${FT.direct} or ${FT.fft}` : 'N bells × N samples', 0, SAY),
    say('fs-r1', b >= 3 ? 'every bell rings at once' : 'brass: N²; gold: N log₂ N (logs)', 1, SAY),
    ...slate('fs-pf', l, T5, [[0, 'N bins × N samples = N²'], [1, `1024² = ${FT.direct}`], [1, `1024 × log₂ 1024 = ${FT.fft}`], [2, `ratio ${FT.ratio}`], [3, 'resonators: all bins in parallel']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'brass: by the definition; gold: the fast transform', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the discrete Fourier transform, the mirror of a real spectrum, Parseval\'s identity, bins and their spacing, leakage and tapered windows, the cost of the definition against the fast transform, worked from our own synthesis; J. O. Smith III, Mathematics of the Discrete Fourier Transform, Spectral bin numbers and Frequencies in the cracks (CCRMA, Stanford, open); S. W. Smith, The Scientist and Engineer\'s Guide to Digital Signal Processing, 12.4 Speed and precision comparisons (open); how the bells are built and hung: Wikipedia (CC BY-SA 4.0), Bell (bell metal, the sound bow, bells hung dead and struck by a hammer)',
  href: 'https://ccrma.stanford.edu/~jos/mdft/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The pulse is our example; the rate of 8000 samples a second and the tones of 2 and 2.5 cycles are our examples. Every value is computed by fourier.js from the signal the scene strikes; a bell\'s ring and its bar on the board are the same computed magnitude.',
});
export const ANCHORS = G('Bell frame', A('beam', 'the wooden beam the bells hang from'), A('plank', 'a plank of wooden posts, one post a sample'));
export const CAST = Object.freeze([
  part('the DFT', 'bell', 'brass', 'bells',
    'eight cast bells hung dead from a beam, bell k tuned to k cycles per window; struck with the pulse 1, 1, 1, 1, 0, 0, 0, 0 each rings by the computed |Xₖ|: 4.0000, 2.6131, 0, 1.0824, 0, 1.0824, 0, 2.6131', 'bells of bronze on iron staples under a wooden beam',
    'rf17d1.bells', 'A tone that does not fit the window makes neighbouring bells ring too (leakage): the bells smear a single frequency.'),
  part('Parseval\'s identity', 'plank', 'wood', 'mirror',
    'the pulse as four wooden posts of height 1 on a plank before the bells: their squares add to 4, the squared rings summed over eight to 4.0000', 'wooden posts on a plank',
    'rf17d1.bells', 'A post stands still at its height, while a real struck beam bends and rings on: the samples are exact only on paper.'),
  part('leakage and windows', 'bell', 'light', 'leak',
    'a tone of two cycles rings only bells 2 and 6 (4.0000); two and a half cycles ring every bell; a tapered window quiets bells 0 and 1 to 0.0000 and 0.3289 while bells 2 and 3 share the ring', 'the bells ringing by the computed magnitudes',
    'rf17d1.bells', 'A real bell rings on after the blow, so its loudness blurs over time; a bin of the transform is computed once, from the window alone.'),
  part('the fast transform', 'beam', 'wood', 'fast',
    'every bell rings at once from one blow: a bank of resonators computing all bins in parallel, where the definition needs 1048576 multiplications for 1024 samples and the fast transform 10240', 'the bells and two rows of bars on the board',
    'rf17d1.bells', 'Bells settle slowly, so a bank of them answers late; the fast transform is quick only on a machine, not in bronze.'),
]);

export const SETS = Object.freeze(gl({ bells: bellsSet, mirror: mirrorSet, leak: leakSet, fast: fastSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void BL;
