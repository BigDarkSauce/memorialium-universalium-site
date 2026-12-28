/**
 * Film rf25 of the CMRB foundations (book cmrbf), "Sound, the cochlea and pitch": the screenplay (pure data), its index, credit
 * and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf25) and coverage/s6.json; the narration is in our own
 * words from the station's synthesis. Every number in a caption is computed (./rf25-values.js) from the flume, ladder, shells,
 * channel, ratchet or bells its scene draws. Captions stand 3.4 s apart (rf21's grid).
 *
 *   trough     a pressure wave; c = f λ derived; 343.2 m/s at 20 °C; 17.15 m, 0.343 m, 1.7 cm; the head's 18 cm (ch25.A.1)
 *   decibels   L = 20 log₁₀(p/p₀), p₀ = 20 µPa; why 20; +6.02, +10, 3.01; 1 Pa 93.98 dB                         (A.2)
 *   range      the inverse square law: 16 beads become 4, −6.02 dB; 10⁶ and 10¹²; 9.97 octaves; compression     (A.3)
 *   harp       the travelling wave on the basilar membrane, stiff base, slack apex; tonotopy                      (B.1)
 *   map        Greenwood: 19.8 … 20677.1 Hz; 1 kHz at 0.400; an octave 0.1433, 4.77 mm of 33.31 mm             (B.2)
 *   bands      ERB = 24.7(4.37 F + 1): 35.5, 132.6, 456.5 Hz; harmonics of 200 Hz resolved up to the 8th        (B.2, C.1)
 *   hair       hair cells rectify: 0.3183, 0.5000, 0.2122; phase locking (cat, guinea pig)                       (B.3)
 *   harmonics  n/T; log₂ n: 0, 1, 1.585; gaps 1, 0.585, 0.415; one template slides                               (C.1)
 *   comb       the missing fundamental; the sieve: 1.578, 2.232, 1.707; 200.00 and 220.00 Hz; 20 of 20           (C.2)
 *   shift      830, 1030, 1230 Hz: de Boer 206 Hz, the sieve 206.24; the envelope's 200 crossed out              (C.3)
 *   hear       the hold: silence bells, the comb still finds 200 Hz                                               (C.2)
 *   space      the bridge to the dives: ITD, duplex, Jeffress; streams and formants                              (D, E)
 *   coda       Figure and Ground; next station; the cmrb stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './rf25-values.js';

/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
export const timesOf = (n) => (n === 6 ? T6 : n === 5 ? T5 : T4);
export const durOf = (n) => (n === 6 ? 21 : n === 5 ? 17.6 : 14.8);
const fr = (look, span) => Object.freeze({ look, span });

// ---- the camera: object and slate take turns, on a desktop as on a phone ------------------------------------------------------------
const TAN = Math.tan((21 * Math.PI) / 180); const ASPECT = 16 / 9; const ELEV = (20 * Math.PI) / 180;
/** A desktop pose whose frame is `width` units across at its look point, seen from a little above. */
export function pose(look, width, elev = ELEV) {
  const d = width / (2 * TAN * ASPECT);
  return { pos: [look[0], look[1] + d * Math.sin(elev), look[2] + d * Math.cos(elev)], look: [...look], span: width };
}
/** Where the slate stands (rf25-kit.js SL), and the phone's frame of it. */
export const SLATE_FR = fr([2.75, -0.55, -0.35], 3.3);
/** The harp scenes' slate stands lower and nearer the channel. */
export const HARP_SL = Object.freeze([2.35, -1.0, -0.3]);
/**
 * Camera keys for a scene: each beat frames the objects (o) or the objects with the slate beside them (s), on a desktop and on a
 * phone; a change eases from 0.4 s to 1.2 s after its caption starts, arriving once its subject has formed.
 */
export function camOf(n, pat, view) {
  const T = timesOf(n); const dur = durOf(n); const elev = view.elev ?? ELEV;
  const desk = (k) => (k === 's' ? pose(view.sLook ?? [-0.1, view.o.look[1], view.o.look[2]], view.sw ?? 10.0, view.selev ?? elev) : pose(view.o.look, view.ow ?? 6.8, elev));
  const phone = (k) => (k === 's' ? view.sFr ?? SLATE_FR : view.o);
  const keys = [];
  for (let i = 0; i < n; i += 1) {
    const k = pat[i]; const a = i === 0 ? 0 : T[i] + 1.2; const b = i === n - 1 ? dur - 1.6 : T[i + 1] + 0.4; // a turn arrives 1.2 s into its caption, once the board has formed
    const p = desk(k); const drift = 0.05;
    keys.push({ at: a, ...p, pos: [p.pos[0] - drift, p.pos[1], p.pos[2]], phone: phone(k) }, { at: b, ...p, pos: [p.pos[0] + drift, p.pos[1], p.pos[2]], phone: phone(k) });
  }
  return keys;
}
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
/** A scene: beats on the grid, a shot a beat, the camera's turns from its pattern. */
export const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: b.at, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.pat, o.view) };
};
export const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

// views: the objects' frame (look, span on a phone) and the desktop widths
export const VIEW = Object.freeze({
  trough: { o: fr([-1.7, -1.05, 0], 5.6), ow: 6.6 },
  ladder: { o: fr([-1.65, -0.5, -0.2], 4.9), ow: 6.6 },
  shells: { o: fr([-1.55, -0.45, 0], 3.8), ow: 5.4, sLook: [0.45, -0.45, 0], sw: 7.4 },
  harp: { o: fr([-1.45, -1.2, 0.1], 5.6), ow: 6.4, elev: (40 * Math.PI) / 180, sLook: [-0.05, -1.15, 0], sw: 8.4, selev: (26 * Math.PI) / 180, sFr: fr([2.35, -1.0, -0.3], 3.3) },
  ratchet: { o: fr([-1.9, -0.75, 0], 5.0), ow: 6.4 },
  bells: { o: fr([-1.55, -0.7, 0], 5.9), ow: 6.8, sLook: [-0.2, -0.65, 0], sw: 9.6 },
  space: { o: fr([-1.6, -0.9, 0], 5.6), ow: 6.6 },
});
const MS = V.MAP; const BD = V.BAND; const RC = V.RECTV; const SV = V.SIEVE; const SF = V.SHIFT;

export const PLAY = Object.freeze({
  id: 'rf25',
  title: 'Sound, the cochlea and pitch',
  scenes: [
    sc({ id: 'trough', title: 'A flap and a flume', view: VIEW.trough, pat: 'ooosoo', model: 'our flume: 2.8 units a metre, time slowed 1600-fold', beats: [
      B('A flap pushes the water; crests run off at one speed: a pressure wave.', 'pressure wave'),
      B('Each swing sends one crest; crest to crest is the wavelength λ.', 'wavelength'),
      B('In one period 1/f a crest moves λ: c = λ/(1/f) = f λ.'),
      B(`Dry air, 20 °C: 331.3 √(1 + 20/273.15) = ${V.WAVE.c20} m/s; we use 343.`),
      B(`Wavelengths c/f: ${V.WAVE.lamTxt[0]} m (20 Hz), ${V.WAVE.lamTxt[1]} m (1 kHz), ${V.WAVE.lamTxt[2]} cm (20 kHz).`),
      B(`λ equals an 18 cm head at ${V.HEAD.f} Hz; shorter waves leave a shadow.`),
    ] }),
    sc({ id: 'decibels', title: 'A ladder of tens', view: VIEW.ladder, pat: 'osssoo', model: 'p₀ = 20 µPa, about the faintest 1 kHz tone heard', beats: [
      B('Usable pressures run from 20 µPa to tens of pascals: use logarithms.', 'decibel'),
      B('Sound pressure level: L = 20 log₁₀(p/p₀) dB, p₀ = 20 µPa.'),
      B('Power goes as p², and 10 log₁₀(p²/p₀²) = 20 log₁₀(p/p₀): the same scale.'),
      B(`Double the pressure: +${V.DB.dbl} dB. Ten times the power: +${V.DB.ten} dB.`),
      B(`One pascal: 20 log₁₀(1/0.00002) = ${V.DB.pa} dB SPL.`),
      B('Each rung multiplies pressure by ten: equal ratios, equal steps (rf16).'),
    ] }),
    sc({ id: 'range', title: 'Twice as far', view: VIEW.shells, pat: 'oosss', model: 'a point source in free air; the beads are our picture of power', beats: [
      B('A bell\'s power spreads over a sphere of area 4πr².', 'inverse square law'),
      B(`Twice as far, the same power crosses four times the area: ${V.RANGE.beads[0]} beads, ${V.RANGE.beads[1]}.`),
      B(`So intensity falls to a quarter: 10 log₁₀(1/4) = ${V.RANGE.far} dB.`),
      B(`0 to 120 dB: pressure times a million, power times ${V.RANGE.i}.`),
      B(`20 Hz–20 kHz spans ${V.RANGE.oct} octaves; the ear compresses, like the eye (rf22).`),
    ] }),
    sc({ id: 'harp', title: 'A harp in a tapering channel', view: VIEW.harp, pat: 'ooooo', model: 'the taper and the envelope are our sketch, not to scale', beats: [
      B('The stapes pushes fluid; a wave runs along the basilar membrane.', 'basilar membrane'),
      B('At the base the membrane is narrow and stiff; at the apex, wide, slack.'),
      B('The wave grows, peaks where the membrane matches its frequency, then dies.'),
      B('Each place is a band-pass filter: the membrane sorts by frequency, tonotopy.', 'tonotopy'),
      B('A spectrum by mechanics, all places at once; the strings are really one sheet.'),
    ] }),
    sc({ id: 'map', title: 'Where each pitch lands', view: VIEW.harp, pat: 'osooso', model: 'Greenwood\'s human constants; x from apex 0 to base 1', beats: [
      B('Greenwood fitted place to frequency: f = A(10^(a x) − k).', 'Greenwood map'),
      B(`Human constants: A ${V.GW.A} Hz, a ${V.GW.a}, k ${V.GW.k}; x from apex to base.`),
      B(`x = 0, 0.25, 0.5: ${MS.f[0]}, ${MS.f[1]}, ${MS.f[2]} Hz.`),
      B(`x = 0.75 and 1: ${MS.f[3]} and ${MS.f[4]} Hz, the ends of hearing.`),
      B(`Invert: x = log₁₀(f/A + k)/a; 1 kHz peaks at ${MS.k1}.`),
      B(`An octave takes ${MS.oct} of the length: ${MS.mm} mm of ${MS.len} mm, human.`),
    ] }),
    sc({ id: 'bands', title: 'Bands on the membrane', view: VIEW.harp, pat: 'osooo', model: 'ERB of Glasberg and Moore, moderate levels; our resolvability rule', beats: [
      B('Each place passes a band of frequencies: its auditory filter.'),
      B('Glasberg and Moore: ERB = 24.7(4.37F + 1) Hz, F in kHz.'),
      B(`At 100 Hz, ${BD.erb[0]} Hz; at 1 kHz, ${BD.erb[1]}; at 4 kHz, ${BD.erb[2]} Hz.`),
      B(`Harmonics of 200 Hz: up to the ${BD.upTo}th, each band is under 200 Hz.`),
      B('Higher ones share bands and beat: unresolved; the real boundary is fuzzy.'),
    ] }),
    sc({ id: 'hair', title: 'A ratchet that turns one way', view: VIEW.ratchet, pat: 'ooooo', model: 'the ratchet is our picture of a one-way transducer', beats: [
      B('About 3500 inner hair cells, in one row, turn motion into transmitter.', 'hair cell'),
      B('Bent one way their channels open; the other way they close: [w]⁺.', 'rectification'),
      B(`[sin]⁺ has mean 1/π = ${RC.mean}; the tone itself, ${RC.first}; twice it, ${RC.second}.`),
      B('One pulse a cycle, at one phase: nerve fibres lock to the phase.'),
      B('Strong to about 1–2 kHz in cats and guinea pigs; human data are scarce.'),
    ] }),
    sc({ id: 'harmonics', title: 'Bells on a log beam', view: VIEW.bells, pat: 'osooo', model: 'the beam is a log scale: 1.85 units an octave', beats: [
      B('A sound repeating every T holds only frequencies n/T: harmonics.', 'harmonics'),
      B('A component survives the shift by T only if f T is whole.'),
      B(`220, 440, 660 Hz stand at log₂ n = ${V.HARM.log2.join(', ')} octaves.`),
      B(`The gaps shrink, ${V.HARM.gaps.join(', ')}: log₂(1 + 1/n).`),
      B('The same pattern for every pitch, only shifted: one template can slide.'),
    ] }),
    sc({ id: 'comb', title: 'A comb under the bells', view: VIEW.bells, pat: 'oososs', model: 'our sieve: tolerance 0.03 octave, weights 1/√n', beats: [
      B('Ring 400, 600, 800 and 1000 Hz: listeners hear 200 Hz.', 'missing fundamental'),
      B('A comb slides: its teeth stand at the multiples of a pitch p.'),
      B('Score p: near-misses count less, high harmonics weigh 1/√n.', 'harmonic sieve'),
      B(`p = 100 scores ${SV.s100}; p = 200, ${SV.s200}; p = 400, ${SV.s400}.`),
      B(`The sieve gives ${SV.miss} Hz, no bell at 200; ${SV.full} for 220, 440, 660.`),
      B(`Harmonics 2–5 of twenty pitches, 100–290 Hz: ${V.SWEEP.ok} of 20 within 0.5%.`),
    ] }),
    sc({ id: 'shift', title: 'A metronome crossed out', view: VIEW.bells, pat: 'ooooo', model: 'de Boer\'s first-order rule; our sieve', beats: [
      B(`Shift each bell up 30 Hz: ${SF.comps.join(', ')} Hz, still 200 apart.`, 'de Boer shift'),
      B(`de Boer: 1030/200 = ${SF.ratio}, so n = 5, and 1030/5 = ${SF.deBoer} Hz.`),
      B(`The sieve gives ${SF.sieve} Hz; listeners too hear the pitch move up.`),
      B('The envelope still beats 200 times a second: its metronome is crossed out.'),
      B('Pitch follows the exact frequencies: a template match, as in ART (c09).'),
    ] }),
    sc({ id: 'hear', title: 'Hear what is not there', view: VIEW.bells, pat: 'oooo', model: 'our hold: harmonics 1 to 6 of 200 Hz, our sieve', hold: { at: 10.0, id: 'hear' }, beats: [
      B('Your turn: six bells, harmonics 1 to 6 of 200 Hz.'),
      B('Press a felt on any bell to silence it.'),
      B('Silence the 200 Hz bell and one more: the comb must still say 200.'),
      B('A pitch heard where no bell rings: the brain matched a template.'),
    ] }),
    sc({ id: 'space', title: 'Two ears, many voices', view: VIEW.space, pat: 'oooooo', model: 'the horns are our picture of two ears', beats: [
      B('One sound reaches the two ears at two moments: the interaural time difference.', 'interaural time difference'),
      B('Low tones are placed by timing, high ones by the head\'s shadow: duplex theory.', 'duplex theory'),
      B('Delay lines and coincidence turn a time into a place: the Jeffress model.', 'Jeffress model'),
      B('Several sources at once: each becomes its own auditory stream.', 'auditory stream'),
      B('A vowel is a shape of the spectrum\'s peaks, its formants.', 'formant'),
      B('Two dives: a rope bridge for where, two combs for whom.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.bells, pat: 'oooo', beats: [
      B('Figure: the ear hears a pitch. Ground: a harp sorts, a comb matches.'),
      B('Waves in a flume, tens on a ladder, a bell no one rang.'),
      B('Next: rf26, timing and the cerebellum.'),
      B('Prepares c16 and c17.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Sound, decibels, the cochlea and pitch in our own words: c = f λ, the decibel from the square of pressure, the inverse square law, Greenwood\'s map and its inverse, the equivalent rectangular bandwidth, half-wave rectification, harmonics, the harmonic sieve and de Boer\'s rule, worked from our own synthesis; J. Wolfe, Physclips, What is a decibel? (UNSW, open), for p₀ = 20 µPa near the limit of the ear\'s sensitivity, the factor 20 for pressure because power goes as its square, and −6 dB for twice the distance from an isotropic source in open air; D. Sridhar, O. Stakhovskaya and P. Leake (2006), A frequency-position function for the human cochlear spiral ganglion, Audiology and Neurotology (open on PubMed Central), for Greenwood\'s human constants A = 165.4, a = 2.1 with x a proportion of the length, k = 0.88, and the human organ of Corti\'s mean length 33.31 mm in seven cochleae; J. O. Smith, Spectral Audio Signal Processing, Equivalent rectangular bandwidth (CCRMA, Stanford, open), for the ERB at moderate levels, 0.108 f + 24.7 Hz, from 100 Hz to 10 kHz; A. Oxenham (2012), Pitch perception, Journal of Neuroscience (open on PubMed Central), for pitch as the percept of a repetition rate heard from about 30 to 4000 Hz, a pitch kept when the fundamental is removed, resolved and unresolved harmonics with a fuzzy boundary, tonotopy kept through the pathway, and phase locking known to about 1 to 2 kHz in cat and guinea pig; Wikipedia (CC BY-SA 4.0), Speed of sound, Sound pressure, Basilar membrane, Greenwood function, Hair cell, Missing fundamental; how the shown things are built: Wikipedia (CC BY-SA 4.0), Wave tank (a flume with a wave board at one end and a beach or absorber at the other, glass or open sides) and Harp (strings run from pegs on the neck to the soundboard, held under tension by a pillar).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3481156/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores hearing.js and rf25-film.js and the cmrb core audio.js from the flume, ladder, shells, channel, ratchet or bells the scene draws. Measured, not ours: the speed of sound in dry air (331.3 √(1 + T/273.15) m/s), Greenwood\'s human constants and the human organ of Corti\'s 33.31 mm (seven cochleae), the ERB formula (young listeners, moderate levels), the number of inner hair cells, phase locking in cat and guinea pig, the missing fundamental and the shifted pitch as listeners report them. Ours: the flume\'s scale (2.8 units a metre, time slowed 1600-fold), the envelope\'s shape and the channel\'s taper (sketches), the resolvability rule ERB(n f₀) < f₀, the sieve\'s tolerance 0.03 octave and weights 1/√n, the hold\'s six bells. The ear has physical structure, but no approved three-dimensional probe of the cochlea exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the film opens none: its flume, ladder, shells, harp, ratchet and bells are analogies and diagrams; a real 3D cochlea is a possible probe, not built.',
});

export const CAST = Object.freeze([
  part('waves and levels', 'trough', 'water', 'trough',
    'the flap\'s rate is the frequency, the crest spacing the wavelength, the crests\' speed c; the brass bracket spans one wavelength at the scene\'s scale: 0.686 m at 500 Hz, 0.343 m at 1 kHz', 'a stone flume cut open at the front, a hinged wooden flap, water, a brass bracket over the crests',
    'rf25.trough', 'Sound pushes air along its direction of travel; the flume\'s water heaves up and down across it, and far more slowly.'),
  part('the decibel', 'gauge', 'glass', 'decibels',
    'each brass rung is ten times the pressure of the one below, 20 dB; the water column stands at 20 log₁₀(p/p₀): 93.98 dB for 1 Pa', 'an upright board with rungs, a glass tube of water, a wax float',
    'rf25.decibels', 'A gauge reads one steady level; a sound\'s pressure swings both ways many times a second, and the level is its root mean square.'),
  part('the cochlea', 'harp', 'thread', 'harp',
    'graded strings across a tapering channel, short and taut at the base, long and slack at the apex; the string at Greenwood\'s place for the tone rings gold', 'a stone channel with wooden rails strung with thread',
    'rf25.harp', 'The strings are shown merging into a single sheet: the real membrane is continuous and amplifies itself.'),
  part('harmonics', 'bell', 'brass', 'harmonics',
    'bells hung at log₂ of their frequency: 220, 440, 660 Hz at 0, 1 and 1.585 octaves, gaps shrinking as log₂(1 + 1/n)', 'cast bells on a wooden beam',
    'rf25.harmonics', 'A bell\'s own partials are not harmonic; here each bell stands for one pure component of a periodic sound.'),
  part('pitch', 'comb', 'brass', 'comb',
    'a brass comb whose teeth stand at the multiples of a candidate pitch; the teeth under bells light gold; 200 Hz catches 400 to 1000 with no bell at its first tooth', 'a brass comb on two iron stands under the bells',
    'rf25.comb', 'A brass comb\'s teeth are sharp and equal; the sieve\'s are blurred by a tolerance, weighted by 1/√n, and spaced on a log scale.'),
]);
