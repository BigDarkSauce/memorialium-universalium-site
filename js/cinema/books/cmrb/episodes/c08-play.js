/**
 * Film c08 of Conscious Mind, Resonant Brain (book cmrb), "Attention and the ART Matching Rule": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c08) and coverage/s3.json; narration
 * in our own words from phase3/ch05.md (A, C, E, F, I, J) and ch01.md (T). Every number in a caption is computed
 * (./c08-values.js); our own toys and parameters are labelled on screen.
 *
 *   drifts         sand drifts under a lamp and one carved stone: perceiving against recognising (ch05.A)
 *   rare-events    clay, stone and wax under a lamp; ART 1 learns a rare letter once and keeps the rest (ch05.C)
 *   tuned-strings  damped strings ring only for their note; the learning dial turns only while they ring (ch05.E)
 *   balances       a row of brass balances: input, prime, match, mismatch, pressed; the hold (ch05.F.1, ch01.T.1)
 *   overlap        the attended pattern X* = I ∧ V, the critical features (ch05.F.2, F.3)
 *   echo           a bell in phase and a bell cancelled; our drift toy; attention as gain (ch05.I)
 *   organ-stop     volition loosens the counter-valve: imagery, hallucination, noise and reset (ch05.J)
 *   coda           Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { size } from '../../../../core/cmrb/art.js';
import { f1, f3, CASES, PRESSED, RARE, RARE_REPLACE, BRIEF, RESONANT, ATTENDED_SIZE, ROW, DRIFT_ART, DRIFT_SUP, GAIN_WEAK, VOL_S, VOL_PRIME } from './c08-values.js';
import { cam, phonedAt } from './c08-kit.js';

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c08',
  title: 'Attention and the ART Matching Rule',
  scenes: [
    {
      id: 'drifts', dur: 28, title: 'Sand drifts and a carved stone',
      beats: [
        { at: 0.4, say: 'A lamp over drifting sand: whatever the wind draws, you see it.' },
        { at: 4.8, say: 'Seeing is general-purpose: familiar and unfamiliar shapes alike.', concept: 'perceiving versus recognising' },
        { at: 9.2, say: 'The carved stone glows only for a ripple it has learned.' },
        { at: 13.6, say: 'Hide part behind a board: the stone still knows what it saw.' },
        { at: 18.0, say: 'The offset grating: a boundary recognised and known, yet nothing visible marks it.' },
        { at: 22.4, say: 'Two questions: how patterns become symbols, and symbols reshape patterns.' },
        { at: 25.4, say: 'The method: a thought experiment from everyday facts.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.8, 8.6], [0, -0.5, 0], 9.5), cam(14, [0.6, 2.4, 8.2], [0.6, -0.4, 0], 9.5), cam(28, [0.2, 2.2, 8.8], [0.2, -0.2, 0], 9.5)],
        [[0, [-2.3, -0.8, 0.6], 5.0], [9.9, [3.2, -0.7, 1.0], 3.6], [14.3, [1.8, -1.0, 0.8], 4.8], [18.7, [-2.25, 0.4, -1.6], 3.6], [23.1, [1.8, 1.0, -1.8], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.4, dur: 1.6, stagger: 0.3 }, { at: 13.8, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'rare-events', dur: 30, title: 'Footprints in clay, stone and wax',
      beats: [
        { at: 0.4, say: 'The first cases of an epidemic: rare, and they must be learned at once.' },
        { at: 4.8, say: 'Wet clay takes every footprint, and the next walker erases it.' },
        { at: 9.2, say: 'Stone keeps its shape but takes no print: the stability-plasticity dilemma.', concept: 'stability-plasticity dilemma' },
        { at: 13.6, say: `Our letters A to D, shown three times: ART learns ${RARE.before.length} categories.` },
        { at: 18.0, say: `H arrives once: category ${RARE.after.length} is made, the first ${RARE.before.length} untouched.`, concept: 'fast learning of rare events' },
        { at: 22.4, say: `Without matching, ${RARE_REPLACE.before.length} category: each new letter overwrites the last.` },
        { at: 26.6, say: 'Rehearsing everything, or freezing plasticity, fails: the answer is balance.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 5.0, 6.8], [0, -1.0, -0.4], 10), cam(15, [0.4, 4.4, 6.6], [0.4, -0.6, -0.6], 10), cam(30, [0.0, 4.0, 7.0], [0, -0.3, -0.8], 10)],
        [[0, [3.4, -1.2, 0.4], 4.0], [4.8, [-2.9, -1.6, 0.6], 3.0], [9.2, [0, -1.6, 0.6], 3.0], [13.6, [-0.36, 0.9, -1.6], 4.4], [18.0, [3.6, -1.2, 0.4], 3.6], [22.4, [-0.36, 0.9, -1.6], 4.4], [26.6, [3.6, -1.2, 0.4], 3.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.2, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our 5 × 5 letters; ART 1, vigilance 0.9', up: 0.86 },
    },
    {
      id: 'tuned-strings', dur: 28, title: 'Tuned strings waiting for their note',
      beats: [
        { at: 0.4, say: 'Only resonant states, not passing activations, drive learning: adaptive resonance.' },
        { at: 4.8, say: 'A hand damps every string but the expected few.' },
        { at: 9.2, say: 'The sound arrives: the free strings ring loud and long.' },
        { at: 13.6, say: `A flicker of ${BRIEF.t} s moves a learning trace ${f3(BRIEF.share)} of the way.` },
        { at: 18.0, say: `${RESONANT.t} s of resonance move it ${f3(RESONANT.share)}: the dial turns only while ringing.` },
        { at: 22.4, say: 'Stability implies intentionality: expectations matched against the world, always.', concept: 'stability implies intentionality' },
        { at: 25.4, say: 'Intention implies attention, and a confirmed focus can become conscious.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 8.6], [0, 0.1, 0], 9), cam(14, [0.4, 0.4, 8.0], [0.4, 0.1, 0], 9), cam(28, [0.6, 0.8, 8.8], [0.6, 0.2, 0], 9.5)],
        [[0, [0.0, 0.3, 0], 6.8], [13.6, [4.5, -0.4, 0], 3.6], [22.4, [0.0, 0.4, 0], 6.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our trace: time constant 1 s', up: 0.86 },
    },
    {
      id: 'balances', dur: 32, title: 'A row of brass balances',
      beats: [
        { at: 0.4, say: 'One brass balance per feature cell; a lamp lights when it fires.', concept: 'ART Matching Rule' },
        { at: 4.8, say: `Input alone: one stone against none, ${f3(CASES.bottomUp.x)}. The world drives cells.` },
        { at: 9.2, say: `Expectation alone: on-centre against its own off-surround, ${f3(CASES.prime.x)}. Primed, silent.` },
        { at: 13.6, say: `Both: two against one, ${f3(CASES.match.x)}. The matched lamps blaze together.` },
        { at: 18.0, say: `Input the prototype lacks: one against one, ${f3(CASES.mismatch.x)}. Suppressed.` },
        { at: 22.4, say: `Empty cells under an expectation sink to ${f3(PRESSED)}: the off-surround.` },
        { at: 26.6, say: 'One step leaves a match below input alone; the resonant loop amplifies it.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 9.5), cam(16, [0.0, 0.8, 9.2], [0, 0.0, 0], 9.5), cam(32, [0.3, 1.0, 9.6], [0.2, 0.1, 0], 9.5)],
        [[0, [-2.05, -0.4, 0], 4.2], [18.0, [1.95, -0.4, 0], 4.2], [22.4, [-2.05, -0.4, 0], 4.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'counting rule: A = 0.5, B = C = 1; our eight features', right: 0.1, up: 0.7 },
      hold: { at: 29.4, id: 'prototype' },
    },
    {
      id: 'overlap', dur: 28, title: 'What both agree on',
      beats: [
        { at: 0.4, say: 'An exemplar meets a prototype that fits it only in part.' },
        { at: 4.8, say: 'Features in both are kept and amplified: the critical features.' },
        { at: 9.2, say: 'Input features the prototype lacks are suppressed; absent prototype features stay primed.' },
        { at: 13.6, say: `What stays active is X*, the overlap: ${ATTENDED_SIZE} of the input's ${size(ROW.I)}.`, concept: 'attended pattern' },
        { at: 18.0, say: 'Only X* resonates, so only X* is learned: irrelevant features stay out.' },
        { at: 22.4, say: 'The author claims this rule wherever learning stays stable.' },
        { at: 25.4, say: 'Signals from the senses meet expectations from deeper stages.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 8.8], [0, 0.3, 0], 9), cam(14, [0.2, 0.6, 8.4], [0.2, 0.3, 0], 9), cam(28, [0.0, 0.9, 9.0], [0, 0.4, 0], 9)],
        [[0, [-0.35, 1.0, 0], 6.8], [9.2, [-0.35, 0.3, 0], 6.8], [13.6, [-0.35, -0.4, 0], 6.8], [22.4, [0.3, 0.5, 0], 7.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our eight features, prototype at its best place', up: 0.86 },
    },
    {
      id: 'echo', dur: 30, title: 'Echo against noise-cancelling',
      beats: [
        { at: 0.4, say: 'Two halls answer a bell: one in phase, one inverted.' },
        { at: 4.8, say: 'Explaining away: a perfect match is cancelled; only the error flows up.' },
        { at: 9.2, say: 'Data show attention enhancing matched responses: Luck, Roelfsema, Sillito.', concept: 'excitatory versus suppressive matching' },
        { at: 13.6, say: `Our toy, twelve trials: ART keeps the noise weight at ${f3(DRIFT_ART.at(-1).w[4])}.` },
        { at: 18.0, say: `Explaining away learns the residue: every weight drifts to ${f3(DRIFT_SUP.at(-1).w[4])}, noise included.` },
        { at: 22.4, say: `Attention as gain: a weak input ${f3(GAIN_WEAK.before)} rises to ${f3(GAIN_WEAK.after)}.`, concept: 'attention as gain' },
        { at: 26.6, say: 'Automatic attention at every level; switching tasks needs a mismatch-driven search.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.6, 9.4], [0, 0.0, 0], 10), cam(15, [0.0, 1.8, 9.0], [0, -0.2, 0], 10), cam(30, [0.2, 1.6, 9.4], [0.1, 0.0, 0], 10)],
        [[0, [0, 0.6, -1.4], 6.2], [4.8, [2.2, 0.6, -1.4], 3.8], [9.2, [-2.2, 0.6, -1.4], 3.8], [13.6, [-2.2, -1.1, 1.2], 3.4], [18.0, [2.2, -1.1, 1.2], 3.4], [22.4, [0, 2.85, -2.2], 7.0], [26.6, [0, 0.4, -0.4], 7.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our drift toy: r = 0.3; gain toy gT = 1, A = B = 1', up: 0.86 },
    },
    {
      id: 'organ-stop', dur: 30, title: 'An organ with a stop held open',
      beats: [
        { at: 0.4, say: 'A pipe sounds where air from below meets a key from above.' },
        { at: 4.8, say: 'A key alone stays silent: an expectation only primes.' },
        { at: 9.2, say: `Volition lightens the counter-valve to ${f1(VOL_S)}: a prime alone gives ${f3(VOL_PRIME)}.`, concept: 'priming and imagery' },
        { at: 13.6, say: 'It fires: imagery, planning, thinking ahead without cues, gated by the basal ganglia.' },
        { at: 18.0, say: 'Stuck open, pipes sound by themselves: hallucination, heard as from outside.' },
        { at: 22.4, say: 'White noise feeds them; speech and music reset them.' },
        { at: 26.4, say: 'Light resets vision constantly; quiet rooms leave hearing\'s expectations unopposed.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.0], [0, 0.4, 0], 9.5), cam(15, [0.4, 1.2, 8.6], [0.4, 0.6, 0], 9.5), cam(30, [0.8, 1.0, 9.2], [0.8, 0.4, 0], 10)],
        [[0, [-0.75, 0.6, 0.3], 4.8], [9.2, [2.8, 0.4, -0.3], 4.4], [18.0, [-0.4, 0.9, 0], 5.4], [26.4, [-4.6, 0.6, -0.2], 3.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }, { at: 26.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'counting rule A = 0.5, B = C = 1; inhibition scaled to 0.4', up: 0.86 },
    },
    {
      id: 'coda', dur: 14, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so an expectation can ready a cell but never light it?' },
        { at: 3.8, say: 'Ground: unless the world agrees, or volition loosens the stop.' },
        { at: 7.4, say: 'Figure: and only what both agree on is learned.' },
        { at: 10.8, say: 'Next: c09, the cycle of search and resonance.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 10.0], [0, 0.2, 0], 9), cam(14, [0.0, 1.4, 11.0], [0, 0.3, 0], 9.5)], [[0, [0, 0.2, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapters 1 and 5; on Wikipedia, adaptive resonance theory (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (art, laminar, attention, c08-matching); the eight features, the letters, the drift and gain toys and the trace\'s time constant are labelled as ours.',
});

export const CAST = Object.freeze([
  part('the ART Matching Rule', 'balance', 'brass', 'balances',
    'a feature cell x = (B E − C N)/(A + E + N) weighing excitation against inhibition', 'a row of brass balances, stones in one pan, the off-surround\'s counterweight in the other, a lamp above',
    'c08.balances', 'The brain\'s balance is a shunting membrane whose sums saturate, and the match case adds synchronous amplification that a scale cannot show.'),
  part('resonance drives learning', 'violin string', 'brass', 'tuned-strings',
    'a learning trace that moves 1 − e^{−t/τ} of the way only while a resonance holds', 'tuned strings that ring for their note while a dial beside them turns',
    'c08.tuned-strings', 'Strings resonate with no learning; a real expectation is learned and specific to a category, and its suppressive half is an active off-surround, not a resting hand.'),
  part('volitional imagery', 'organ pipe', 'brass', 'organ-stop',
    'a prime that fires once volition scales the on-centre\'s inhibition below balance', 'a pipe that sounds from a key alone once the stop is pulled',
    'c08.organ-stop', 'No organist plays this organ; the lever is a basal ganglia gate driven by other circuits, and many caveats qualify the vision-audition asymmetry.'),
  part('recognition of the learned', 'stele', 'stone', 'drifts',
    'a category that answers only an input it has learned, by direct access', 'a carved stone at the edge of a sand field that glows for one ripple',
    'c08.drifts', 'In the brain the stone does not watch the sand: recognition arises in a resonance with the features, and the stone\'s pattern is learned, not carved.'),
  part('fast learning of rare events', 'footprints', 'sand', 'rare-events',
    'a rare input learned in one trial while every older category keeps its prototype', 'a stranger\'s footprint setting in wax under a lamp beside the older prints',
    'c08.rare-events', 'Real memory is not a surface but distributed weights, and the lamp stands for resonance, which is earned by matching, not shone at will.'),
]);
