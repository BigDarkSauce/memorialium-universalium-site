/**
 * Film rf17 of the CMRB foundations (book cmrbf), "Waves, Fourier analysis and filters": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf17) and coverage/s4.json; the
 * narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf17-values.js) from
 * the signal, kernel or widths its scene draws. Captions stand 3.4 s apart (rf16's grid); the sets are written on it.
 *
 *   strings   a sinusoid: amplitude, frequency, phase; 440 Hz, 2.2727 ms; a square wave is not one             (ch17.A.1)
 *   forks     superposition; the sum-to-product identity; 440 + 444 Hz beat 4 times a second                   (A.2)
 *   fret      linear time-invariant: sinusoid in, sinusoid out (0.6000); a clipping fret makes 0.1378, 0.0276    (A.1, A.2)
 *   harp      standing waves give f, 2f, 3f; log₂ ratios 0.000, 1.000, 1.585; prism; spatial frequency            (A.3)
 *   pipes     coefficients as integrals; 4/(πk): 1.2732, 0.4244, 0.2546, 0.1819; the first carries 0.8106       (B.1)
 *   ears      Gibbs: 1.2732 … 1.1790, 8.95 percent of the jump; energy left falls; the midpoint                  (B.2)
 *   orthogonal sin 2t · sin 3t = 0.000000, sin 2t · sin 2t = 3.1416; coefficients as projections (rf06)         (B.3)
 *   stencil   convolution: 0, 0, −1, 1, 0, 1, −1; seven outputs; the convolution theorem, 1.4142 = 1.4142        (D.1)
 *   average   frequency response; three equal windows: 0.8727, 0.5393, 0.0000, 0.3333; low-pass                 (D.2)
 *   dog       difference of Gaussians, widths 1 and 3: 0.0000, 0.0390, peak 0.7412 gain 0.6754, 0.1353; c06       (D.2, D.3)
 *   tune      the hold: Tune the receptive field (balanced, peak at k = 0.5; centre 1.4823 at surround ×3)
 *   chord     the bridge: one chord, its spectrum on bells; the two dives
 *   coda      Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf17-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const MONO = fr([-3.9, -1.2, 0.3], 3.8); const HARPF = fr([-4.3, -0.9, 0.2], 3.2); const ORG = fr([-3.9, -0.8, 0.1], 3.5);
const BENCHF = fr([-3.9, -0.95, 0.3], 3.7); const FENCEF = fr([-3.9, -1.05, 0.4], 3.7); const BOARD = fr([-0.6, -0.55, -0.1], 3.0); const BELLS = fr([-3.8, -0.6, 0.15], 4.3);
export const OBJ = Object.freeze({
  strings: { o: MONO, p: BOARD }, forks: { o: MONO, p: BOARD }, fret: { o: MONO, p: BOARD }, harp: { o: HARPF, p: BOARD },
  pipes: { o: ORG, p: BOARD }, ears: { o: ORG, p: BOARD }, orthogonal: { o: ORG, p: BOARD }, stencil: { o: BENCHF },
  average: { o: BENCHF, p: BOARD }, dog: { o: BENCHF, p: BOARD }, tune: { o: BENCHF }, glimpse: { o: FENCEF, p: BOARD }, chord: { o: BELLS, p: BOARD }, coda: { o: BELLS },
});
export const PAT = Object.freeze({
  strings: 'oospp', forks: 'osppo', fret: 'oppop', harp: 'oospo', pipes: 'ossppp', ears: 'oppsps', orthogonal: 'opssp',
  stencil: 'ooosos', average: 'posop', dog: 'opoppo', tune: 'oooo', glimpse: 'opopo', chord: 'pooppo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const FR = V.FRET; const PI = V.PIPES; const EA = V.EARS; const OR = V.ORTHO; const ST = V.STENCIL; const AV = V.AVG; const DG = V.DOG;

export const PLAY = Object.freeze(keyed({
  id: 'rf17',
  title: 'Waves, Fourier analysis and filters',
  scenes: [
    sc({ id: 'strings', title: 'A violin string', model: 'our example: a 440 Hz string', beats: [
      B('A sinusoid, y = A sin(2πft + φ): the purest repeating shape.', 'sinusoid'),
      B('Amplitude A is how far the string swings from rest.', 'amplitude'),
      B(`Frequency f is how often: at 440 Hz a cycle lasts ${V.STRING.periodMs} ms.`, 'frequency'),
      B('Phase φ only shifts it in time: the same shape, started later.', 'phase'),
      B('A square wave is not a sinusoid: its corners need many of them.'),
    ] }),
    sc({ id: 'forks', title: 'Two tuning forks beat', model: 'our example: forks of 440 and 444 Hz', beats: [
      B('Superposition: two sounds at once simply add, point by point.', 'superposition'),
      B('sin a + sin b = 2 sin((a + b)/2) cos((a − b)/2).'),
      B(`440 and 444 Hz make a ${V.FORKS.mean} Hz tone in a ${V.FORKS.env} Hz envelope.`),
      B(`The envelope swells twice a cycle: ${V.FORKS.beat} beats a second.`, 'beats'),
      B('Beats come at |f₁ − f₂|: a tuner turns the peg until they stop.'),
    ] }),
    sc({ id: 'fret', title: 'A fret that squeezes the string', model: 'our model: gain 0.6; a fret at half the swing', beats: [
      B('Linear and time-invariant: scaled sums in give scaled sums out, at any time.'),
      B('Such a system turns a sinusoid into one of the same frequency.'),
      B(`Our linear string, gain 0.6: harmonic 1 is ${FR.lin[0]}; 3 and 5, ${FR.lin[2]}.`),
      B(`Clip the swing at half: harmonics 3 and 5 appear, ${FR.clip[2]} and ${FR.clip[4]}.`),
      B('Clipping is not linear: it makes frequencies the input never had.'),
    ] }),
    sc({ id: 'harp', title: 'A harp tuned to a harmonic series', model: 'our example: a 220 Hz string', beats: [
      B('A string fixed at both ends holds only whole half waves.'),
      B('So it sounds f, 2f, 3f and on: the harmonic series.', 'harmonic series'),
      B(`220, 440 and 660 Hz stand at log₂ ratios ${V.HARP.log2.join(', ')}.`),
      B('A prism splits light into colours: analysis into pure waves.'),
      B('In space too: stripes per degree of view are a spatial frequency.'),
    ] }),
    sc({ id: 'pipes', title: 'Organ pipes build a square wave', model: 'the unit square wave, ±1', beats: [
      B('A Fourier series: a repeating shape as sinusoids at f, 2f, 3f added.', 'Fourier series'),
      B('Each amplitude is an integral: bₖ = (1/π) ∫ f(t) sin kt dt.'),
      B('For the square wave bₖ = 4/(πk) for odd k, 0 for even k.'),
      B(`Pipes 1, 3, 5 and 7: ${PI.b.join(', ')}.`),
      B(`The first pipe alone carries ${PI.share} of the power.`),
      B('Each pipe added sharpens the chalk sum toward the square.'),
    ] }),
    sc({ id: 'ears', title: 'Ears that never shrink', model: 'the unit square wave, ±1', beats: [
      B('At each jump the sum rises too high: the Gibbs overshoot, its ears.', 'Gibbs overshoot'),
      B(`Peaks with harmonics up to 1, 3 and 9: ${EA.peaks.slice(0, 3).join(', ')}.`),
      B(`Up to 49 and 199: ${EA.peaks[3]}, ${EA.peaks[4]}. Narrower, never lower.`),
      B(`About ${EA.over} above 1: ${EA.pct} percent of the jump of 2.`),
      B(`Yet the energy left falls, ${EA.left[0]} to ${EA.left[4]}: convergence in energy.`),
      B(`At the jump itself every sum gives ${EA.mid}, the midpoint.`),
    ] }),
    sc({ id: 'orthogonal', title: 'Two pipes that ignore each other', model: 'over one cycle, 0 to 2π', beats: [
      B('The inner product of two functions: multiply them, then integrate.'),
      B(`sin 2t · sin 3t over a cycle = ${OR.s23}: orthogonality.`, 'orthogonality'),
      B(`sin 2t · sin 2t = ${OR.s22}, which is π.`),
      B('So bₖ = ⟨f, sin kt⟩/⟨sin kt, sin kt⟩: a projection, as in rf06.'),
      B(`For the square: ⟨f, sin 3t⟩/π = ${OR.b3}, which is 4/(3π).`),
    ] }),
    sc({ id: 'stencil', title: 'A stencil slides over a row', model: 'our example: row 0, 0, 1, 1, 1; stencil −1, 2, −1', beats: [
      B('Convolution: slide a stencil of weights along a row and sum.', 'convolution'),
      B('At each place, multiply each mark by its window, then add.'),
      B(`Row 0, 0, 1, 1, 1 under −1, 2, −1 gives ${ST.out.join(',')}.`),
      B(`${ST.len} outputs: 5 marks plus 3 windows, minus 1.`),
      B('Over the uniform run the output is 0; the edges light up.'),
      B(`Convolution theorem: spectra multiply. Bin 1: ${ST.y1} = ${ST.s1k1}.`),
    ] }),
    sc({ id: 'average', title: 'Three equal windows', model: 'our example: a three-point average', beats: [
      B('A frequency response: how loud each sinusoid comes out.', 'frequency response'),
      B('Three equal windows average; a stripe pattern out of step partly cancels.'),
      B('Gain = |sin(πfN)/(N sin πf)|, a geometric sum of phases.'),
      B(`At f = 0.1, 0.2, 1/3 and 0.5 a sample: ${AV.gain.join(', ')}.`),
      B('A low-pass filter: it smooths well, but at 0.5 the gain climbs back.', 'low-pass filter'),
    ] }),
    sc({ id: 'dog', title: 'A centre and its surround', model: 'widths 1 and 3, equal areas', beats: [
      B('A centre window minus a wider surround: a difference of Gaussians.', 'difference of Gaussians'),
      B('Its response: exp(−k²/2) − exp(−9k²/2), equal areas, so balanced.'),
      B(`Uniform light, k = 0: ${DG.at0}. Slow stripes, k = 0.1: ${DG.at01}.`),
      B(`Best at k = ${DG.peak}, gain ${DG.gainPeak}: a band-pass filter.`, 'band-pass filter'),
      B(`Fine stripes, k = 2: ${DG.at2}. So c06's cells ignore uniform light.`),
      B(`But a speck lifts it ${DG.speck}, an edge ${DG.edge}: a linear filter cannot tell.`),
    ] }),
    sc({ id: 'tune', title: 'Tune the receptive field', model: 'our hold: a difference of Gaussians', hold: { at: 13.6, id: 'tune' }, beats: [
      B('Your turn: dial the centre width, the surround width and its weight.'),
      B('Uniform light must give zero: the surround\'s weight 1, equal areas.'),
      B('And the field must answer best to stripes at k = 0.5.'),
      B(`With the surround three times wider, the centre needs ${V.TUNE.need}.`),
    ] }),
    sc({ id: 'glimpse', title: 'A glimpse through a fence', model: 'our example: stripes 0.2 and 0.9 of a cycle a gap', beats: [
      B('Sampling: a wave known only at instants, as through a fence.', 'sampling'),
      B('The Nyquist limit: at least two samples in every cycle.', 'Nyquist limit'),
      B('Stripes too fine fold into slower ghosts: aliasing.', 'aliasing'),
      B('The uncertainty relation: a short window blurs frequency.', 'uncertainty relation'),
      B('A Gabor patch, stripes under a Gaussian, balances the two.', 'Gabor patch'),
    ] }),
    sc({ id: 'chord', title: 'From one chord to its spectrum', model: 'the unit square wave, ±1', beats: [
      B('The four pipes sound as one chord: one wave, nearly square.'),
      B('Bells tuned to f, 2f, 3f hang beside it; each bell answers its share.'),
      B('Done on samples, that sum is the discrete Fourier transform.', 'discrete Fourier transform'),
      B('Odd bells ring by 4/(πk), even bells stay silent: the spectrum.'),
      B(`Parseval's identity: shares ${V.CHORD.shares[0]} + ${V.CHORD.shares[1]} + … add up to the power, ${V.CHORD.power}.`, 'Parseval\'s identity'),
      B('Two dives: the bells in detail; then sampling, aliasing and limits.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', dur: 11.4, beats: [
      B('Figure: a shape is a sum of tones. Ground: a stencil hears some.'),
      B('Next: rf18, the membrane: ions, potentials and its equation.'),
      B('Prepares c05, c06, c07, c14 and c16.'),
    ].map((b, i) => ({ ...b, at: [0.4, 3.8, 7.4][i] })) }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics and science in our own words: sinusoids, superposition and beats, linear time-invariant systems, the harmonic series, Fourier series and the Gibbs overshoot, orthogonality and projections, convolution and the convolution theorem, the moving average and the difference of Gaussians as filters, worked from our own synthesis; J. Lebl, Notes on Diffy Qs, 4.2 The trigonometric series and 4.3 More on the Fourier series (LibreTexts, open); OpenStax University Physics I, 17.7 Beats (LibreTexts, open); S. W. Smith, The Scientist and Engineer\'s Guide to Digital Signal Processing, 6.2 The convolution and 15.3 Frequency response of the moving average filter (open); how the pipes are built: Wikipedia (CC BY-SA 4.0), Organ pipe (open flue pipes, the labium, length about half the wavelength)',
  href: 'https://math.libretexts.org/Bookshelves/Differential_Equations/Differential_Equations_for_Engineers_(Lebl)',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations core fourier.js (with integral.js), cmrb\'s audio.js and the station\'s own computations, from the signal, kernel or widths the scene draws; the 440 Hz string, the 440 and 444 Hz forks, the gain 0.6 and the fret at half the swing, the 220 Hz harp, the row 0, 0, 1, 1, 1 and the stencil −1, 2, −1, and the three-point average are examples, labelled on screen. The board\'s traces are drawn from the same computed sums the captions quote.',
});

export const CAST = Object.freeze([
  part('sinusoids and beats', 'violin string', 'thread', 'strings',
    'a string of thread between the brass bridges of a monochord, its shape at every moment the computed sinusoid; beside it two brass tuning forks of 440 and 444 Hz whose summed trace on the board swells 4 times a second', 'the string of thread and the brass forks',
    'rf17.strings', 'The string is squeezed against a fret that clips its motion (a nonlinearity): new harmonics appear that the input never had.'),
  part('linear time-invariant systems', 'tuning fork', 'brass', 'forks',
    'two brass forks on wooden resonance boxes, their tines swinging by the computed sinusoids; their sum on the board is the computed product of a 442 Hz tone and a 2 Hz envelope', 'brass stems, bends and tines on wooden boxes',
    'rf17.strings', 'A fork rings down as it loses energy, so its amplitude is not constant as the sinusoid of the model is; the beat stays, its loudness fades.'),
  part('the harmonic series', 'harp', 'thread', 'harp',
    'three strings of thread a half and a third as long as the first, each in its computed standing wave, at log₂ ratios 0.000, 1.000, 1.585 above 220 Hz', 'strings of thread on a wooden harp',
    'rf17.strings', 'Real strings are stiff, so their overtones run slightly sharp of whole multiples; the harp\'s ideal strings are exact.'),
  part('the Fourier series', 'organ pipe', 'brass', 'pipes',
    'open flue pipes of brass on a wind chest, lengths a third, a fifth and a seventh of the first, sounding harmonics 1, 3, 5, 7 with the computed amplitudes 1.2732, 0.4244, 0.2546, 0.1819; their chalk sum on the board nears the square', 'turned brass pipes on a wooden chest',
    'rf17.pipes', 'With 199 harmonics the ear is as tall as with 49: adding terms does not remove the overshoot, only narrows it.'),
  part('convolution and band-pass', 'stencil', 'brass', 'stencil',
    'a brass stencil hung from a rail before a row of ink marks, windows glazed clear for weights above zero and with smoked glass below; the mercury column under each position stands at the computed weighted sum (0, 0, −1, 1, 0, 1, −1)', 'a brass plate with glazed windows and mercury columns',
    'rf17.stencil', 'A curved edge and a bright noise speck are slid under it: the stencil answers the speck as strongly as an edge, since a linear filter cannot tell them apart.'),
  part('a filter\'s output', 'mercury', 'mercury', 'average',
    'open mercury columns about brass rings at the mean, each the computed three-point average under the stencil: their swing about the ring shrinks to 0.8727, 0.5393 and 0 of the stripes\' and climbs back to 0.3333', 'rf06\'s open mercury columns in stone cups, with brass rods and rings',
    'rf17.stencil', 'A column cannot stand below its cup, so a filter\'s output below the mean is drawn about a raised ring, not as a true negative.'),
]);
