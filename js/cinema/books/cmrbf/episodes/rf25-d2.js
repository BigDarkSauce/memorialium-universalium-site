/**
 * Deep dive rf25d2 of the CMRB foundations (book cmrbf), "Two tunes at once" (plan section 4, rf25 dive 2; coverage/s6.json
 * ch25.E.1-E.3), branching from rf25's scene `comb`. Two combs under shared bells claim the tones of two voices, each tone once
 * (combs); a row of bells in time order, threads joining what is heard as one stream (gallop); a brass pipe for the vocal tract
 * beside a board whose gold envelope picks out the harmonics near the formants (vowels). Measured values and their sources are
 * labelled; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, timeRow, RW, toneY, spectrumBoard, SB, sbX, GOLD } from './rf25-kit2.js';
import { slate, BB, beamFrame, bellAtF, comb, fx } from './rf25-kit.js';
import { sc, B, T5 } from './rf25-play.js';
import { beatOf, say, onSlate } from './rf25-sets.js';
import * as V from './rf25-values.js';

export { PROOFS } from './rf25-rigor.js';
const fmt = V.fmt; const ST = V.STREAMS;
const fr = (look, span) => Object.freeze({ look, span });
const VIEWS = Object.freeze({
  combs: { o: fr([-1.55, -0.55, 0], 5.9), ow: 6.8 },
  gallop: { o: fr([-1.75, -0.55, 0], 5.6), ow: 6.6 },
  vowels: { o: fr([-1.6, -0.75, 0], 5.6), ow: 6.6 },
});

export const PLAY = Object.freeze({
  id: 'rf25d2',
  title: 'Two tunes at once',
  scenes: [
    sc({ id: 'combs', title: 'Two combs, one set of bells', view: VIEWS.combs, pat: 'oooos', model: 'our strips: claim within 0.02 octave, our sieve', beats: [
      B('Two voices at once: one pressure wave carrying seven tones.', 'auditory stream'),
      B(`The first comb takes the best fit, ${ST.p1} Hz: 200, 400, 600, 800.`),
      B('What it claims is removed; the rest goes to the next comb.'),
      B(`The second comb fits ${ST.p2} Hz: 310, 620, 930. Each tone goes once.`),
      B('Real ears also group by onset and place, which combs ignore.'),
    ] }),
    sc({ id: 'gallop', title: 'A gallop that splits', view: VIEWS.gallop, pat: 'ooooo', model: 'tendencies from listening studies; the threads are our picture', beats: [
      B('Play A, B, A, pause, again and again: a galloping rhythm.'),
      B(`B 3 semitones above 1 kHz: ${V.ABA.B[0]} Hz, ${V.ABA.cams[0]} ERB-numbers apart: one stream.`),
      B(`B an octave up, ${V.ABA.B[1]} Hz, ${V.ABA.cams[1]} apart: two streams, A-A-A and B, B.`),
      B('Wider gaps and faster tempos split; splitting builds up over seconds.'),
      B('Between two boundaries either hearing can win, swayed by attention.'),
    ] }),
    sc({ id: 'vowels', title: 'A pipe and its peaks', view: VIEWS.vowels, pat: 'oooso', model: 'Peterson and Barney\'s men; the envelope is our sketch', beats: [
      B('Vocal folds buzz in harmonics; the tract\'s resonances lift some: formants.', 'formant'),
      B('The vowel of hod, men\'s average: F1 730, F2 1090 Hz.'),
      B(`A 100 Hz voice: strongest ${V.FORM.h100.join(', ')}; a 200 Hz voice: ${V.FORM.h200.join(', ')}.`),
      B(`log₂(F2/F1): ${V.FORM.rHod} for hod, ${V.FORM.rHeed} for heed, whatever the scale.`),
      B('Cover a sound with a cough: listeners still hear it (c01; c17).'),
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
const sl = (sid, l) => onSlate(PLAY, sid, l);

// ---- combs -----------------------------------------------------------------------------------------------------------------------
const TINT1 = '#e0a840'; const TINT2 = '#4fb0a0';
/** Which comb has claimed component f by moment l (0 none, 1 the first, 2 the second). */
export function claimOf(f, l) { const b = beatOf(l, T5); if (b >= 1 && ST.m1.includes(f)) return 1; if (b >= 3 && ST.m2.includes(f)) return 2; return 0; }
const combsSet = set('cs', (l) => {
  const b = beatOf(l, T5); const p1 = ST.s[0].pitch; const p2 = ST.s[1].pitch;
  return [
    floor('cs-floor'), ...beamFrame('cs-bm'),
    ...V.MIX.flatMap((f, k) => bellAtF(`cs-b${k}`, f, { ring: 0.7, tag: sl('combs', l) ? null : String(f), dz: f === 620 ? 0.36 : 0, tint: claimOf(f, l) === 1 ? TINT1 : claimOf(f, l) === 2 ? TINT2 : '#9a7a52' })),
    ...(b >= 1 ? comb('cs-c1', p1, ST.m1, { tint: '#d8a850' }) : []),
    ...(b >= 3 ? comb('cs-c2', p2, ST.m2, { tint: '#5a9a90', y: BB.spine - 0.42, z: BB.z + 0.36, tooth: BB.tooth + 0.4, inset: 0.45 }) : []),
    ...(sl('combs', l) ? [] : [say('cs-r0', b >= 3 ? `first ${ST.p1} Hz · second ${ST.p2} Hz` : b >= 1 ? `first comb: ${ST.p1} Hz` : 'seven tones, one wave', [-1.55, BB.beam + 0.42, 0.05], { h: 0.17 })]),
    ...(b === 3 ? [say('cs-key', 'gold: first stream · teal: second', [-1.55, BB.beam + 0.18, 0.1], { h: 0.15, ink: 'chalk' })] : []),
    ...slate('cs-pf', l, T5, [[4, 'strip 1: sieve(all) = 200.4'], [4, 'keep |log₂(f/n p)| < 0.02'], [4, 'strip 2: sieve(rest) = 310.0'], [4, `alone, 200…800: ${ST.alone}`]]),
  ];
});

// ---- gallop ----------------------------------------------------------------------------------------------------------------------
/** The tones of four ABA- groups (a 0 for the pause) with B s semitones above A = 1000 Hz. */
export const abaTones = (s) => range(12).map((k) => [1000, 1000 * 2 ** (s / 12), 1000, 0][k % 4]);
/** Heard streams: one gallop (all tones joined) when close, two (the As, the Bs) when an octave apart. */
export function heard(s) {
  const t = abaTones(s); const idx = t.map((f, k) => (f ? k : -1)).filter((k) => k >= 0);
  return s >= 12 ? [idx.filter((k) => t[k] === 1000), idx.filter((k) => t[k] !== 1000)] : [idx];
}
export const gallopSemis = (l) => (beatOf(l, T5) <= 1 ? 3 : beatOf(l, T5) === 2 ? 12 : 12);
const gallopSet = set('gl', (l) => {
  const b = beatOf(l, T5); const s = gallopSemis(l);
  return [
    floor('gl-floor'), ...timeRow('gl-row', abaTones(s), b >= 1 ? heard(s) : [], {}),
    ...(sl('gallop', l) ? [] : [say('gl-r0', b >= 3 ? 'wider or faster: two streams' : s >= 12 ? `B ${V.ABA.B[1]} Hz: A-A-A and B, B` : `B ${V.ABA.B[0]} Hz: one galloping stream`, [-1.75, RW.beam + 0.45, 0.05], { h: 0.17 })]),
    say('gl-ax', 'time →', [RW.x0 + 4.0, TOP + 0.35, 0.3], { h: 0.16, ink: 'chalk' }),
  ];
});

// ---- vowels -----------------------------------------------------------------------------------------------------------------------
const PIPE_X = -4.3;
const pipe = (id) => [
  { id: `${id}-body`, kind: 'lathe', material: 'brass', channel: 1, pos: [PIPE_X, TOP + 0.3, 0.3], profile: [[0.1, 0], [0.12, 0], [0.12, 1.2], [0.1, 1.2], [0.1, 0.02]], g: 60, float: 'the pipe standing in its foot', smooth: 'a turned pipe' },
  { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [PIPE_X, TOP, 0.3], profile: [[0, 0], [0.16, 0], [0.12, 0.3], [0, 0.3]], g: 20 },
];
/** The formants and the voice pitch the board shows at moment l. */
export const vowelAt = (l) => { const b = beatOf(l, T5); return { F: b >= 3 && (l - T5[3]) % 3.4 > 1.7 ? V.VOWEL.heed : V.VOWEL.hod, f0: b === 2 && l - T5[2] > 1.7 ? 200 : 100 }; };
const vowelsSet = set('vw', (l) => {
  const b = beatOf(l, T5); const { F, f0 } = vowelAt(l); const hi = b >= 2 ? V.F.nearestHarmonics(f0, F) : [];
  return [
    floor('vw-floor'), ...pipe('vw-pp'), ...spectrumBoard('vw-sb', F, f0, hi, { tags: !sl('vowels', l) }),
    ...(sl('vowels', l) ? [] : [say('vw-r0', b >= 4 ? 'a cough over a sound: still heard' : `${F === V.VOWEL.heed ? 'heed' : 'hod'}: F1 ${F[0]}, F2 ${F[1]} Hz · voice ${f0} Hz`, [SB.x, SB.y + SB.h / 2 + 0.18, 0.05], { h: 0.16 })]),
    ...(b >= 2 && b < 4 && !sl('vowels', l) ? hi.map((f, k) => say(`vw-h${k}`, String(f), [sbX(f), SB.y + SB.h / 2 - 0.22, SB.z + 0.2], { h: 0.16 })) : []),
    ...slate('vw-pf', l, T5, [[3, `hod: log₂(1090/730) = ${V.FORM.rHod}`], [3, `heed: log₂(2290/270) = ${V.FORM.rHeed}`], [3, `× 1.2 both: ${V.FORM.scaled}`]]),
  ];
});

export const SETS = Object.freeze({ combs: combsSet, gallop: gallopSet, vowels: vowelsSet });

export const CREDIT = Object.freeze({
  text: 'Streams, exclusive allocation, streaming in time and vowels in our own words, from our synthesis; B. Moore and H. Gockel (2012), Properties of auditory stream formation, Philosophical Transactions of the Royal Society B (open on PubMed Central), for the gallop heard when A and B are close, fission tending to follow large frequency separations and high rates, van Noorden\'s temporal coherence and fission boundaries as probabilistic, the build-up of segregation that slows after about 10 s and can be reset, the debate about attention, and the ERB-number scale (1000 Hz about 15.6 Cams); G. Peterson and H. Barney (1952), as tabulated by P. R. Cook (Princeton course notes, open), for men\'s average formants, heed 270 and 2290 Hz, hod (father) 730 and 1090 Hz; Wikipedia (CC BY-SA 4.0), Auditory scene analysis, Formant, Phonemic restoration effect; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Bell (a cast bronze bell, its thick sound bow and lip).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3282308/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number is computed by the cmrb core audio.js and the foundations core rf25-film.js. Measured, not ours: the tendencies of streaming, the formant averages (men, one 1952 study; other studies and dialects differ). Ours: the claim tolerance 0.02 octave, the envelope\'s shape, the threads that draw what is heard as one stream. The vocal tract and the ear have physical structure, but no approved three-dimensional probe of them exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the dive opens none.',
});

export const CAST = Object.freeze([
  part('streams', 'bell', 'brass', 'combs',
    'the first comb takes the bells it fits, 200, 400, 600, 800 at 200.4 Hz; the second the rest, 310, 620, 930 at 310.0 Hz; every bell is tinted by the comb that claimed it, once', 'two brass combs under one beam of bells',
    'rf25d2.combs', 'A chalk note: the real ear also groups by onset and location, which combs ignore.'),
  part('exclusive allocation', 'comb', 'brass', 'combs',
    'a tooth lights only under a bell within 0.02 octave of a multiple of its comb\'s pitch; the first comb\'s gold teeth take 200, 400, 600, 800 and leave 310, 620, 930 to the second', 'two brass combs on iron stands',
    'rf25d2.claim', 'Combs are rigid; in ARTSTREAM a winning pitch\'s top-down template resonates with its harmonics and releases the rest, and attention can move it.'),
  part('streaming in time', 'bell', 'thread', 'gallop',
    'bells hung in time order, higher tones higher; a thread joins what is heard as one stream: one zigzag when B is 3 semitones up, two lines when it is an octave up', 'a row of small bells on a beam, threads joining them',
    'rf25d2.gallop', 'Threads are drawn by us; which organisation is heard is a probability that grows over seconds and changes with attention.'),
  part('normalising for the speaker', 'slate', 'stone', 'vowels',
    'the slate compares log₂(F2/F1): 0.578 for hod and 3.084 for heed, unchanged when both formants are scaled', 'a stone board of brass bars under a gold envelope',
    'rf25d2.vowels', 'A ratio removes one scaling; real speakers differ in more than one way, and rate must be normalised too.'),
  part('formants', 'organ pipe', 'brass', 'vowels',
    'the pipe\'s resonances are the formants; the gold envelope lifts the harmonics nearest them, 700 and 1100 Hz at a 100 Hz voice, 800 and 1000 at 200 Hz; log₂(F2/F1) survives any scaling', 'a brass pipe beside a board of brass harmonic bars under a gold envelope',
    'rf25d2.formants', 'An organ pipe has fixed resonances; the vocal tract changes shape every few tens of milliseconds, and its envelope here is our sketch.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void fmt; void fx; void GOLD; void txt;
