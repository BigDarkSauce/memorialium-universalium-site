/**
 * Deep dive rf17d2 of the CMRB foundations (book cmrbf), "Sampling, aliasing and the limits of linearity" (plan section 4,
 * rf17 dive 2; coverage/s4.json ch17.E.1 to E.3), branching from rf17's scene `chord`. A striped banner behind an iron picket
 * fence: Nyquist and the folding rule (fence); a mosaic of cone dots (mosaic); the width product and Gabor patches woven on a
 * frame (gabor); rectification, the missing fundamental and the harmonic sieve (rectify). Every value is computed by
 * fourier.js, the station's rf17-film.js and cmrb's audio.js from what the scene draws; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, fence, banner, picketX, PF, mosaic, MS, harp } from './rf17-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf17-play.js';
import { beatOf } from './rf14-sets.js';
import { say } from './rf17-sets.js';
import * as V from './rf17-values.js';

export { PROOFS } from './rf17-rigor.js';
const FO = V.FOLD; const CO = V.CONE; const GA = V.GABOR; const RE = V.RECT;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const FENCEF = fr([-3.9, -1.05, 0.4], 3.7); const TAB = fr([-3.9, -0.95, 0.2], 3.4); const HARPF = fr([-4.3, -0.9, 0.2], 3.2); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ fence: { o: FENCEF, p: BOARD }, mosaic: { o: TAB }, gabor: { o: FENCEF, p: BOARD }, rectify: { o: HARPF, p: BOARD } });
export const PAT = Object.freeze({ fence: 'ooposo', mosaic: 'oosoo', gabor: 'opsoo', rectify: 'oppops' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(keyed({
  id: 'rf17d2',
  title: 'Sampling, aliasing and the limits of linearity',
  scenes: [
    sc({ id: 'fence', title: 'A banner behind a picket fence', model: 'our example tone: 900 Hz sampled at 1000 Hz', beats: [
      B('Sampling: watch a moving banner only through the gaps of a fence.', 'sampling'),
      B('The Nyquist limit: a frequency is caught only below half the sampling rate.', 'Nyquist limit'),
      B(`900 Hz sampled at 1000 Hz shows as ${FO.shows} Hz: aliasing.`, 'aliasing'),
      B('cos(2π(fs − f)n/fs) = cos(2πn − 2πfn/fs) = cos(2πfn/fs), for whole n.'),
      B(`So frequencies fold about ${FO.nyq} Hz: 900 lands on 100.`),
      B('For a sine the alias turns over: the coarse stripes drift backwards.'),
    ] }),
    sc({ id: 'mosaic', title: 'A mosaic of cone dots', model: 'cone spacing 0.5 arcmin: a typical measured value, not ours', beats: [
      B('The eye samples too: cone dots in a triangular mosaic.'),
      B('A typical cone spacing at the fovea: 0.5 arcmin, a measured value.'),
      B(`Two samples per cycle: 60/(2 × 0.5) = ${CO.cpd} cycles per degree.`),
      B('Finer gratings fold into coarse ghosts, as behind the fence.'),
      B('The cones set this limit only at the fovea\'s centre; beyond, ganglion cells do.'),
    ] }),
    sc({ id: 'gabor', title: 'A Gabor patch woven on a frame', model: 'spreads measured as standard deviations', beats: [
      B('The uncertainty relation: narrow in time means broad in frequency.', 'uncertainty relation'),
      B(`A Gaussian's spread in time times its spread in frequency: ${GA.gauss}.`),
      B(`No shape does better; a two-sided exponential gives ${GA.expo}.`),
      B('A Gabor patch: stripes under a Gaussian, local in place and in frequency.', 'Gabor patch'),
      B('Simple cells of the visual cortex are often modelled so: rf23.'),
    ] }),
    sc({ id: 'rectify', title: 'Three strings and a missing tone', model: 'our strings: 400, 600 and 800 Hz, sine phases', beats: [
      B('Rectify: keep only the positive part of a wave. That is not linear.'),
      B(`Strings at 400, 600 and 800 Hz: their sum holds ${RE.lin} at 200 Hz.`),
      B(`Rectified, it holds ${RE.sine} at 200 Hz (sine phases; cosine phases ${RE.cosine}).`),
      B('We hear 200 Hz even with no energy there: the missing fundamental.'),
      B(`A harmonic sieve finds ${RE.sieve4} Hz for these; ${RE.sieve2} for 220, 440, 660.`),
      B('Receptive fields are linear only for small contrasts: see c07 and c16.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const SP = picketX(1) - picketX(0); // one sampling step (world units)
const stripes = (ratio, l, speed = 0.12) => (x) => 0.5 + 0.5 * Math.sin((2 * Math.PI * ratio * (x - speed * l)) / SP);
/** The samples the gaps show: the banner's value at each gap (between pickets), on the board, and the alias curve. */
const samplesOn = (id, ratio, l, speed = 0.12) => {
  const g = range(PF.n - 1).map((i) => (picketX(i) + picketX(i + 1)) / 2); const v = stripes(ratio, l, speed);
  return { id, float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: g.map((x, i) => bP(i / (PF.n - 2), 0.3 + 1.2 * v(x), 1, 0.05)), radius: 0.04, g: 12 * g.length };
};
const SAY = { y: TOP + 2.3 };
const fenceSet = set('fn', (l) => {
  const b = beatOf(l, T6); const ratio = b <= 1 ? 0.2 : 0.9; const a = V.F.alias(ratio * 1000, 1000) / 1000;
  return [
    floor('fn-floor'), ...banner('fn-bn', stripes(ratio, l)), ...fence('fn-fc'),
    ...plotBoard('fn'), baseLine('fn-base'), samplesOn('fn-s', ratio, l),
    ...(b >= 2 ? [curve('fn-alias', range(121).map((i) => { const x = i / 120; const gx = (picketX(0) + picketX(1)) / 2 + x * (PF.n - 2) * SP; return [x, 0.3 + 1.2 * (0.5 - 0.5 * Math.sin((2 * Math.PI * a * (gx - 0.12 * l)) / SP))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.01 })] : []),
    say('fn-r0', b <= 1 ? 'stripes 0.2 a gap: caught' : `stripes 0.9 a gap: seen as ${V.fmt(a, 1)}`, 0, SAY),
    say('fn-r1', b >= 5 ? 'gold: the alias, drifting back' : 'beads: what the gaps show', 1, SAY),
    ...slate('fn-pf', l, T6, [[1, 'catch f only if f < fs/2'], [2, `alias(900, 1000) = ${FO.shows}`], [3, 'cos(2π(fs − f)n/fs)'], [3, '= cos(2πn − 2πfn/fs)'], [3, '= cos(2πfn/fs)'], [4, `fold about fs/2 = ${FO.nyq} Hz`], [5, 'sin(2π·900n/fs) = −sin(2π·100n/fs)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('fence', 'an iron picket fence before a striped banner', [-3.9, TOP + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('back', 'the coarse stripes drift the other way', [-3.9, TOP + 0.05, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
]);

const DOT = 0.16; // dot spacing on the tablet (world) stands for 0.5 arcmin
const mosaicSet = set('ms', (l) => {
  const b = beatOf(l, T5); const period = b >= 3 ? DOT * 1.12 : DOT * 4; // a grating finer than two dots a cycle folds
  const lit = (x) => 0.5 + 0.5 * Math.cos((2 * Math.PI * (x - 0.05 * l)) / period);
  return [
    floor('ms-floor'), ...mosaic('ms-mo', (x) => lit(x)),
    say('ms-r0', b >= 3 ? 'a grating finer than the limit' : b >= 2 ? `limit: ${CO.cpd} cycles per degree` : 'dots 0.5 arcmin apart (measured)', 0, SAY),
    say('ms-r1', b >= 3 ? 'the dots show a coarse ghost' : 'lit dots: the grating sampled', 1, SAY),
    ...slate('ms-pf', l, T5, [[1, 'spacing s = 0.5 arcmin'], [2, 'one cycle needs 2 samples: 2s'], [2, `60 arcmin / 1 arcmin = ${CO.cpd}`], [3, 'finer than 2s: an alias'], [4, 'centre only; then ganglion cells']], { h: 0.15 }),
  ];
}, (l) => [
  lab('dots', 'chalk dots on a stone tablet: the cones', [MS.cx, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('ghost', 'the ghost is coarser than the grating', [MS.cx, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 11.2, 11.8, 17.0, 17.3) }),
]);

const GCX = (PF.x0 + PF.x1) / 2;
const gaborVal = (sig, per) => (x) => 0.5 + 0.48 * Math.exp(-((x - GCX) ** 2) / (2 * sig * sig)) * Math.cos((2 * Math.PI * (x - GCX)) / per);
const gaussPts = (s) => range(121).map((i) => { const t = -4 + (8 * i) / 120; return [i / 120, 0.2 + 1.4 * Math.exp(-(t * t) / (2 * s * s))]; });
const gaborSet = set('gb', (l) => {
  const b = beatOf(l, T5); const sig = b === 0 ? 0.25 + 0.2 * (0.5 + 0.5 * Math.sin(1.2 * l)) : 0.42;
  return [
    floor('gb-floor'), ...banner('gb-lm', gaborVal(sig, 0.32), 80),
    ...plotBoard('gb'), baseLine('gb-base'),
    curve('gb-t', gaussPts(1), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [curve('gb-e', range(121).map((i) => { const t = -4 + (8 * i) / 120; return [i / 120, 0.2 + 1.4 * Math.exp(-Math.abs(t))]; }), { material: 'chalk', thick: 0.007 })] : []),
    say('gb-r0', b >= 1 ? `spread × spread = ${GA.gauss}` : 'a narrower patch, a broader spectrum', 0, SAY),
    say('gb-r1', b >= 3 ? 'stripes under a Gaussian: Gabor' : b >= 2 ? `chalk: exp(−|t|), ${GA.expo}` : 'gold: exp(−t²/2), a Gaussian', 1, SAY),
    ...slate('gb-pf', l, T5, [[0, 'σₜ² = ∫ t² |g|² / ∫ |g|²'], [1, 'g = exp(−t²/2):  σₜ = 1/√2'], [1, `G = exp(−ω²/2):  σₜ σω = ${GA.gauss}`], [2, `exp(−|t|):  σₜ σω = ${GA.expo}`], [3, 'Gabor: Gaussian × cos(ω₀ t)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('patch', 'warp threads woven brighter and darker: a Gabor patch', [-3.9, TOP + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 17.0, 17.3) }),
  lab('curves', 'gold: a Gaussian; its transform has the same shape', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

const LEN = [1, 2 / 3, 1 / 2]; // 400, 600, 800 Hz strings: lengths 1/f
const rectSet = set('rc', (l) => {
  const b = beatOf(l, T6); const shapes = [0, 1, 2].map((i) => (u) => 0.06 * Math.sin(Math.PI * u) * Math.sin(1.3 * (i + 2) * l));
  const amps = b >= 2 ? RE.rectV : RE.linV;
  const wave = (x) => { const t = 2 * Math.PI * 1.5 * x; const s = Math.sin(2 * t) + Math.sin(3 * t) + Math.sin(4 * t); return b >= 2 ? Math.max(0, s) : s; };
  return [
    floor('rc-floor'), ...harp('rc-h', shapes, { len: LEN }),
    ...plotBoard('rc'), baseLine('rc-base'),
    ...(b === 0 ? [curve('rc-zero', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }), curve('rc-wave', range(241).map((i) => [i / 240, 0.9 + 0.28 * wave(i / 240)]), { material: 'thread', tint: '#e0b04a', thick: 0.01, g: 160 })]
      : [bars('rc-spec', amps.map((a) => 1.4 * a), { thick: 0.12, g: 100, material: b >= 2 ? 'brass' : 'thread', tint: b >= 2 ? undefined : '#e0b04a' })]),
    say('rc-r0', b >= 4 ? `sieve: ${RE.sieve4} Hz` : b >= 2 ? `rectified: ${RE.sine} at 200 Hz` : `linear sum: ${RE.lin} at 200 Hz`, 0, SAY),
    say('rc-r1', b >= 1 ? 'bars: 200, 400, 600, 800 Hz' : 'strings of 400, 600, 800 Hz', 1, SAY),
    ...slate('rc-pf', l, T6, [[0, 'r(y) = max(0, y): not linear'], [1, `sum at 200 Hz: ${RE.lin}`], [2, `max(0, sum) at 200 Hz: ${RE.sine}`], [3, 'pitch 200 Hz, no energy there'], [4, `sieve(400, 600, 800) = ${RE.sieve4}`], [4, `sieve(220, 440, 660) = ${RE.sieve2}`], [5, 'linear: small contrasts only']], { h: 0.15 }),
  ];
}, (l) => [
  lab('strings', 'strings of 400, 600 and 800 Hz', [-4.3, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics and science in our own words: sampling and the Nyquist limit, aliases and the folding rule, sampling by the cone mosaic, the width product of a Gaussian and Gabor patches, rectification and the missing fundamental, worked from our own synthesis; S. W. Smith, The Scientist and Engineer\'s Guide to Digital Signal Processing, 3.2 The sampling theorem (open); E. A. Rossi and A. Roorda, The relationship between visual resolution and cone spacing in the human fovea (Nature Neuroscience 2010, open on PubMed Central); A. J. Oxenham, Pitch perception (Journal of Neuroscience 2012, open on PubMed Central); how the fence is built: Wikipedia (CC BY-SA 4.0), Picket fence (posts, a top and a bottom rail, evenly spaced pointed pickets)',
  href: 'https://www.dspguide.com/ch3/2.htm',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The 900 Hz tone at 1000 Hz is our example; the cone spacing of 0.5 arcmin is an external typical value (said on screen); the strings of 400, 600 and 800 Hz and their sine phases are our example, and the 200 Hz share after rectifying depends on those phases (said on screen). The harmonic sieve is cmrb\'s model of pitch, one of several. Every value is computed by fourier.js, the station\'s rf17-film.js and cmrb\'s audio.js.',
});
export const CAST = Object.freeze([
  part('aliasing', 'picket fence', 'iron', 'fence',
    'an iron picket fence of evenly spaced pointed pickets before a striped banner; fine stripes, 0.9 of a cycle a gap, are seen through the gaps as coarse ones, 0.1 a gap, drifting backwards: 900 Hz at 1000 Hz shows as 100 Hz', 'iron posts, rails and pickets before a banner of thread',
    'rf17d2.fence', 'The banner is replaced by a tone of 400, 600, 800 Hz on strings: no fence or filter shows energy at 200 Hz, yet 200 Hz is heard; linear analysis alone misses it.'),
  part('retinal sampling', 'mosaic', 'stone', 'mosaic',
    'a stone tablet with a triangular mosaic of dots, each lit by the grating behind it at its own place: a grating finer than two dots a cycle lights a coarse ghost', 'stone dots on a stone tablet',
    'rf17d2.fence', 'Cones are not a perfect lattice and the eye\'s optics blur fine gratings before they reach the cones, so the ghost is fainter than the tablet shows.'),
  part('the uncertainty relation', 'loom', 'thread', 'gabor',
    'warp threads on a wooden frame woven brighter and darker as a Gabor patch: stripes under a Gaussian; the Gaussian\'s width product is the computed 0.5000, a two-sided exponential\'s 0.707', 'a banner of thread on a wooden frame',
    'rf17d2.fence', 'A woven patch has a last thread at its edge, while a Gaussian never quite ends: the frame must cut it somewhere.'),
  part('the missing fundamental', 'harp', 'thread', 'rectify',
    'three strings of 400, 600 and 800 Hz on a harp, lengths in ratio 1, ⅔, ½; their sum has 0.0000 at 200 Hz, its positive part 0.3793 (sine phases; 0.3953 for cosine phases), and the sieve hears 200.00 Hz', 'strings of thread on a wooden harp',
    'rf17d2.fence', 'The strings sound in air, where the ear itself adds small distortions at 200 Hz; masking them with noise still leaves the pitch, which strings alone cannot show.'),
]);

export const SETS = Object.freeze(gl({ fence: fenceSet, mosaic: mosaicSet, gabor: gaborSet, rectify: rectSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
