/**
 * Film c10 of Conscious Mind, Resonant Brain (book cmrb), "Conscious seeing and invariant recognition": the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c10) and coverage/s3.json;
 * narration in our own words from phase3/ch06.md (A, B, C, E, G, L). Every number in a caption is computed (./c10-values.js);
 * our own toys and parameters are labelled on screen.
 *
 *   seal-map          a gold seal that names but cannot place, a map table that places but cannot name (ch06.A)
 *   three-attentions  a stencil, a lamp and a thread on one bench (ch06.B)
 *   shroud            a glowing cloth settling on the brighter of two wax shapes; its drape is the computed shroud (ch06.C)
 *   shroud-law        the shroud's law term by term, and three signal functions (ch06.C.1)
 *   beads             views strung on a thread while the cloth holds; bird, cloud and face (ch06.E)
 *   reset-lid         the reset hammer held by the cloth's thread; the hold: scan, shift, reset (ch06.L, N)
 *   two-towers        two bell towers in step; agnosia and neglect (ch06.G)
 *   coda              Figure and Ground; five dives; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c10-values.js';
import { cam, phonedAt } from './c10-kit.js';

const { f3 } = V;
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };

export const PLAY = Object.freeze(keyed({
  id: 'c10',
  title: 'Conscious seeing and invariant recognition',
  scenes: [
    {
      id: 'seal-map', dur: 28, title: 'A seal and a map table',
      beats: [
        { at: 0.4, say: 'A gold seal stamps one mark from a coin at any angle or place.' },
        { at: 4.8, say: 'It names the coin, but cannot say where on the wax it lay.', concept: 'view-specific and invariant categories' },
        { at: 9.2, say: `Our shape at ${V.POS.specific} places: ART learns ${V.POS.specific} specific categories, one per place.` },
        { at: 13.6, say: `Ten objects, 8 views, 25 places, 4 sizes: ${V.SPECIFIC} specific categories.` },
        { at: 18.0, say: 'Next door, a map table locates every coin and names none.' },
        { at: 22.4, say: 'Through the doorway each room repairs the other: What and Where.' },
        { at: 25.4, say: 'Views live in posterior IT; invariant categories in anterior IT.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.6, 9.0], [0, -0.4, 0], 10), cam(14, [-0.6, 2.2, 8.4], [-0.6, -0.4, 0], 10), cam(28, [0.6, 2.4, 8.8], [0.6, -0.3, 0], 10)], [[0.0, [-2.4, -1.1, 0.0], 4.2], [10.4, [-2.4, 0.7, -1.6], 4.4], [13.6, [2.4, 0.8, -1.6], 4.4], [18.0, [2.4, -1.1, 0.0], 4.2], [22.4, [0.0, -0.3, 0.0], 9.4], [24.0, [-2.4, -0.5, -1.4], 3.8]]),
      shots: [S3, { at: 5.0, dur: 1.4, stagger: 0.3 }, { at: 9.4, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our shape, our tally of objects, views, places and sizes', up: 0.86 },
    },
    {
      id: 'three-attentions', dur: 28, title: 'A stencil, a lamp and a thread',
      beats: [
        { at: 0.4, say: 'Three tools on one bench, each acting on the same object.' },
        { at: 4.8, say: `A brass stencil passes only expected features: ${V.PASSED_N} of the input's ${V.INPUT_N}.`, concept: 'prototype, surface and boundary attention' },
        { at: 9.2, say: 'Prototype attention picks which features count, and needs a learned category.' },
        { at: 13.6, say: 'A lamp whose beam fits a surface: surface attention picks places.' },
        { at: 18.0, say: 'Touch a thread at one point and its whole outline glows.' },
        { at: 22.4, say: 'Boundary attention flows along groupings. Invariant learning needs the first two.' },
        { at: 25.4, say: 'The stencil works one view at a time; the lamp stays.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.2, 8.6], [0, -0.3, 0], 9.5), cam(14, [0.4, 2.0, 8.2], [0.4, -0.3, 0], 9.5), cam(28, [0.0, 2.4, 8.8], [0, -0.2, 0], 9.5)], [[0.0, [0.0, -0.8, 0.0], 7.5], [5.8, [-2.9, -0.7, -0.4], 3.8], [13.6, [0.0, -0.6, 0.0], 3.6], [18.6, [2.9, -1.2, 0.0], 3.6], [25.4, [-1.45, -0.8, 0.0], 5.6]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our eight features and prototype', up: 0.86 },
    },
    {
      id: 'shroud', dur: 30, title: 'A glowing cloth settles',
      beats: [
        { at: 0.4, say: 'Two wax shapes, one slightly brighter: inputs 1.0 and 0.9.' },
        { at: 4.8, say: 'Each lit surface in V4 excites the cloth above it, in PPC.', concept: 'surface-shroud resonance' },
        { at: 9.2, say: 'Where the cloth glows, it glows back down and brightens the shape.' },
        { at: 13.6, say: 'Positions on the cloth compete through long-range inhibition.' },
        { at: 18.0, say: `At input offset: ${f3(V.SQ.atOffset[0])} against ${f3(V.SQ.atOffset[1])}.` },
        { at: 22.4, say: `Forty units later, lights off: ${f3(V.SQ.final[0])} and ${f3(V.SQ.final[1])}. One shroud, kept.` },
        { at: 26.6, say: 'Sprites, FINSTs, shrouds: the same attention, shaped like its object.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 8.4], [0, -0.4, 0], 8.5), cam(16, [1.2, 2.6, 7.8], [0.2, -0.4, 0], 8.5), cam(30, [0.0, 3.2, 7.4], [0, -0.5, 0], 8.5)], [[0.0, [0.0, -1.2, 0.0], 4.4], [18.8, [0.0, 0.3, -1.6], 4.6], [26.6, [0.0, -0.9, 0.0], 4.6]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our run: A = B = 1, f = 4x², 20 units on, 40 off', up: 0.86 },
    },
    {
      id: 'shroud-law', dur: 30, title: 'The law of the cloth, term by term',
      beats: [
        { at: 0.4, say: 'The cloth\'s law, one term at a time. Our A = B = 1.' },
        { at: 4.8, say: 'First term, −A·x: left alone, activity decays back to rest.' },
        { at: 9.2, say: 'Second: input and self-excitation, multiplied by the room left, B − x.' },
        { at: 13.6, say: 'Third: every other position inhibits, in proportion to x itself.' },
        { at: 18.0, say: `Faster than linear, f = 4x²: the winner keeps ${f3(V.SQ.final[0])}, the other 0.` },
        { at: 22.4, say: `Sigmoid: ${f3(V.SIG.final[0])} and 0. Linear: ${f3(V.LIN.final[0])} and ${f3(V.LIN.final[1])}, no choice.` },
        { at: 26.6, say: 'Choosing one shroud needs a faster-than-linear signal.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.2], [0, 0.4, 0], 9.5), cam(16, [0.0, 0.9, 8.8], [0, 0.3, 0], 9.5), cam(30, [0.3, 0.6, 9.0], [0.3, 0.0, 0], 9.5)], [[0.0, [-1.7, 1.15, -1.3], 5.4], [18.8, [2.3, -0.4, 0.2], 2.4], [23.2, [2.9, -0.4, 0.2], 4.4]]),
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our run: inputs 1.0 and 0.9, A = B = 1, RK4 step 0.01', up: 0.86 },
    },
    {
      id: 'beads', dur: 28, title: 'Beads strung while the thread is held',
      beats: [
        { at: 0.4, say: 'The eyes jump about three times a second, here or there.' },
        { at: 4.8, say: 'Nothing in a glimpse says which object it came from.' },
        { at: 9.2, say: 'Scanning is how the concept is learned, so no rule can sort views.' },
        { at: 13.6, say: `While a shroud holds, each object's views string together: ${V.WITH_SHROUD.categories.length} threads.` },
        { at: 18.0, say: `Without the shroud: bird, cloud and face on ${V.NO_SHROUD.categories.length} thread.` },
        { at: 22.4, say: 'ARTSCAN couples Where-stream attention with What-stream invariant learning.', concept: 'ARTSCAN' },
        { at: 25.4, say: 'Random saccades would mix objects; the eyes must stay on one.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.2, 9.2], [0, 0.0, 0], 9.5), cam(14, [0.0, 2.6, 8.8], [0, 0.0, 0], 9.5), cam(28, [0.4, 2.2, 9.2], [0.2, 0.1, 0], 9.5)], [[0.0, [0.0, -0.5, -0.3], 7.4], [14.6, [0.0, 1.0, -1.2], 5.0], [18.0, [0.0, -0.9, 0.6], 6.0], [20.2, [0.0, 2.6, -1.4], 3.9], [22.4, [0.0, -0.4, -0.3], 7.4]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.2, stagger: 0.3 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our ARTSCAN event logic, after Figs 6.3 and 6.14', up: 0.86 },
    },
    {
      id: 'reset-lid', dur: 32, title: 'A held hammer over the box',
      beats: [
        { at: 0.4, say: 'A new object: its first view is learned at once, in posterior IT.' },
        { at: 4.8, say: 'That view category drives anterior IT toward an invariant category.' },
        { at: 9.2, say: 'Each new view resets the last view category. What keeps the box full?' },
        { at: 13.6, say: 'The shroud: it inhibits Category Reset, so the hammer stays held.' },
        { at: 18.0, say: 'Attention moves on, the shroud collapses, and one burst clears the box.' },
        { at: 22.4, say: 'Gain fields keep the shroud head-centred through saccades, updated before landing.', concept: 'predictive remapping' },
        { at: 26.6, say: 'Chiu and Yantis found such a brief parietal burst at attention shifts.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.8, 9.2], [0, -0.1, 0], 10), cam(16, [0.6, 1.6, 8.8], [0.4, -0.1, 0], 10), cam(32, [0.0, 2.0, 9.6], [0, 0.0, 0], 10.5)], [[0.0, [0.6, -1.0, 0.0], 5.6], [9.2, [1.9, -0.8, 0.0], 3.6], [14.6, [0.4, -0.9, 0.0], 6.4], [23.2, [0.0, 1.3, -1.6], 5.8], [26.6, [0.4, -0.9, 0.0], 6.0]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }, { at: 27.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our ARTSCAN event logic; gain field: retinal and eye Gaussians, width 3', up: 0.86 },
      hold: { at: 29.4, id: 'cloth' },
    },
    {
      id: 'two-towers', dur: 30, title: 'Two bell towers ringing in step',
      beats: [
        { at: 0.4, say: 'Knowing what you see: a feature-category resonance through IT.' },
        { at: 4.8, say: 'Seeing it: a surface-shroud resonance through PPC.' },
        { at: 9.2, say: `Sharing V2 and V4 they lock: our bells settle ${f3(V.SYNC.phiStar)} radians apart.` },
        { at: 13.6, say: `Coupled too weakly they slip: ${V.SLIP.slips} whole turns lost in our run.` },
        { at: 18.0, say: 'Lesion IT, agnosia: DF cannot name a shape, yet reaches it accurately.' },
        { at: 22.4, say: 'Lesion PPC, neglect: objects are still known, but not seen.', concept: 'visual neglect' },
        { at: 26.6, say: 'Whether knowing alone is conscious is left open here.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.6, 10.6], [0, 0.9, 0], 11), cam(16, [0.0, 2.4, 10.2], [0, 0.9, 0], 11), cam(30, [0.5, 2.8, 10.8], [0.3, 1.0, 0], 11)], [[0.0, [-3.0, 0.5, -0.4], 3.6], [4.8, [3.0, 0.5, -0.4], 3.6], [9.2, [0.0, 0.8, -0.6], 7.6], [18.0, [0.0, 1.95, -1.75], 4.8], [26.6, [0.0, 0.6, -0.6], 7.6]]),
      shots: [S3, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our bells: detuned by 4, coupled 3 (in step) or 1.5 (slipping)', up: 0.86 },
    },
    {
      id: 'coda', dur: 14.5, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so the cloth decides which glimpses belong together?' },
        { at: 4.0, say: 'Ground: and when three letters share one cloth, none is seen.', concept: 'crowding' },
        { at: 7.6, say: 'Figure: and each flicker spreads the cloth thin: change blindness.', concept: 'change blindness' },
        { at: 11.2, say: 'Ground: five dives go deeper. Next: c11, a changing world.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.6, 9.6], [0, 0.0, 0], 9), cam(14.5, [0.0, 2.0, 10.6], [0, 0.1, 0], 9.5)], [[0.0, [0.0, -0.2, -0.6], 4.8]]),
      shots: [S3],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 6; on Wikipedia, two-streams hypothesis and visual neglect (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Two-streams_hypothesis',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (attention, art, c10-seeing); the shroud run, the shape and tally, the stencil, the ARTSCAN event logic and the bells are labelled as ours.',
});

export const CAST = Object.freeze([
  part('the attentional shroud', 'shroud', 'thread', 'shroud',
    'a recurrent shunting on-centre off-surround network in PPC that chooses and stores one surface (x = 0.510 against 0)', 'a glowing cloth that sags onto the brighter of two lit wax shapes, by the computed activity, and stays',
    'c10.shroud', 'The shroud is an activity pattern in parietal cortex whose total is bounded by shunting competition; the cloth\'s fixed size is only a hint of normalization.'),
  part('view-to-object binding', 'thread', 'thread', 'beads',
    'views bound to the active invariant category while one shroud holds, and a new category after each attention shift', 'glass beads strung on one thread while the cloth lies on their object, a new thread for the next object',
    'c10.beads', 'The hand stands for a surface-shroud resonance, not a choice; binding is gated by where attention rests, before any concept exists.'),
  part('shroud-gated reset', 'lid', 'iron', 'reset-lid',
    'the shroud inhibits Category Reset, which inhibits the invariant category: resets come only when the shroud collapses', 'an iron box whose hammer is held up by a thread from the cloth and falls once when the cloth slides off',
    'c10.reset-lid', 'The reset stage is a population receiving many inhibitory inputs and sending many outputs, not one hammer.'),
  part('seeing and knowing in synchrony', 'bell', 'brass', 'two-towers',
    'two resonances that lock in phase when coupled through shared areas strongly enough, and come apart under lesions', 'two bells in two towers that ring in step through a courtyard bell, or slip when the coupling is weak',
    'c10.two-towers', 'Whether a feature-category resonance alone counts as conscious knowing is not settled here.'),
  part('an invariant category', 'wax seal', 'wax', 'seal-map',
    'one category for a shape wherever it falls, where view- and position-specific ART makes one per place', 'a gold seal whose wax impression is the same for a coin at any place',
    'c10.seal-map', 'A seal is cut once and given; invariant categories are learned while the eyes scan, and they lose position by design.'),
]);
