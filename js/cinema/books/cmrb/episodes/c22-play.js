/**
 * Film c22 of Conscious Mind, Resonant Brain (book cmrb), "A universal developmental code": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c22) and coverage/s6.json; narration in
 * our own words from phase3/ch17.md. Every number is computed in ./c22-values.js from js/core/cmrb (morph, shunting, art,
 * motor, c22-code); our parameters are labelled by each scene's model badge.
 *
 *   one-bronze       six bells of one bronze: resonances, the ART Matching Rule, a new bell (ch17.A.1-A.3)
 *   signal-lamp      a bridge built from both banks; its lamp lights when the spans meet (ch17.B.1-B.3)
 *   library-tailor   a library that only adds shelves, a tailor who keeps recutting (ch17.C.1-C.3)
 *   mosaic-workshop  two glass mosaics under one dimmer: shunting keeps the picture (ch17.G.1-G.3)
 *   hillside-fire    fire and smoke: Gierer-Meinhardt corrected, the Turing threshold, peaks multiply (ch17.H.1-H.2)
 *   hydra-heads      the grafts of Hydra read as local excitation, wide inhibition (ch17.H.3)
 *   balance          a self-adjusting balance: the brain as a measuring device (ch17.M.1-M.3)
 *   tools-mirror     tools on one pan, a mirror on the other: the closing plea (ch17.O.1-O.3)
 *   your-flag        the hold: grow a flag of cells beside a fire of the same tissue; the coda
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, shots, phoned } from './c22-kit.js';
import { G, A } from '../palettes/kit.js';
import * as V from './c22-values.js';

const { f3, f2, f0 } = V;
/**
 * What a phone shows per caption (c17-kit phonePlan): a frame name per caption; each frame is [look, span] and arrives 0.8 s
 * after its caption starts, so the view moves between captions, never during one.
 */
export const PHONE = {
  'one-bronze': { W: [[0, 0.9, 0], 9.8], L: [[-2.5, 1.0, 0], 5.2], R: [[2.6, 1.0, 0], 5.2], S: [[-2.4, -0.8, 0.5], 4.9], D: [[2.4, -0.4, 0.5], 4.4], plan: ['W', 'L', 'R', 'S', 'W', 'D', 'D'] },
  'signal-lamp': { O: [[0, 0.2, 0], 10.8], G: [[-2.0, 0.0, 0], 5.0], L: [[0, 0.6, 0], 4.5], S: [[3.4, 1.9, -1.0], 3.8], plan: ['O', 'O', 'O', 'G', 'L', 'S'] },
  'library-tailor': { L: [[-2.6, 0.4, 0], 4.6], T: [[2.9, 0.3, 0], 4.6], plan: ['L', 'L', 'L', 'T', 'T', 'T', 'T'] },
  'mosaic-workshop': { A: [[-2.3, 0.5, 0], 4.9], B: [[2.5, 0.5, 0], 4.4], R: [[0.2, 0.3, 0.5], 7.6], plan: ['A', 'A', 'A', 'B', 'R', 'R', 'R'] },
  'hillside-fire': { F: [[0, -0.6, 0], 9.8], E: [[-1.9, 1.6, -0.4], 6.0], D: [[-1.9, 0.8, -0.3], 6.0], C: [[3.3, 0.2, -0.3], 5.0], N: [[-0.45, 0.0, 0], 10.8], G: [[-2.0, -0.2, -0.3], 4.85], plan: ['F', 'E', 'E', 'D', 'D', 'G', 'F', 'N'] },
  'hydra-heads': { P0: [[-4.4, -0.5, 0], 2.4], P1: [[-2.2, -0.5, 0], 2.4], P2: [[0, -0.5, 0], 2.6], P34: [[3.3, -0.2, 0], 4.5], R: [[2.35, 0, 0], 7.6], plan: ['P0', 'P1', 'P2', 'P34', 'R', 'R'] },
  balance: { B: [[0, 0.3, 0], 6.8], D: [[3.2, -0.5, 0.4], 3.8], L: [[-3.2, 1.0, -0.3], 3.6], plan: ['B', 'B', 'D', 'L', 'L', 'L', 'L'] },
  'tools-mirror': { S: [[0, 0.3, 0], 5.0], L: [[-4.2, -0.5, 0.5], 3.1], R: [[4.2, -0.5, 0.5], 3.0], plan: ['S', 'S', 'L', 'L', 'L', 'R'] },
  'your-flag': { O: [[0, 0.3, 0], 7.6], plan: ['O', 'O', 'O', 'O', 'O', 'O'] },
};
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => phoned({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) }, PHONE[s.id])) });
const shares = V.RATIO3.theta.map(f2).join(', ');
const alone = (k) => V.TRIO_ALONE[k][0] / V.TRIO_ALONE[k][1];

export const PLAY = Object.freeze(keyed({
  id: 'c22',
  title: 'A universal developmental code',
  scenes: [
    {
      id: 'one-bronze', dur: 30, title: 'Six bells of one bronze',
      beats: [
        { at: 0.4, say: 'Six resonances, one bronze: each rings a different kind of awareness.', concept: 'a universal code' },
        { at: 4.6, say: 'Surface-shroud sees; feature-category knows; stream-shroud hears a stream.' },
        { at: 8.8, say: 'Spectral-pitch-and-timbre names a voice; item-list, words; cognitive-emotional, feeling.' },
        { at: 13.0, say: `ART Matching Rule: a prime alone stays at ${f3(V.MATCH.prime.x)}; matched input fires, ${f3(V.MATCH.match.x)}.` },
        { at: 17.2, say: 'Struck together, the bells synchronise into one unified moment.' },
        { at: 21.4, say: `Hang a new bell, D: ${V.BELLS_KEPT} of ${V.BELLS_OLD.categories.length} old prototypes are unchanged.` },
        { at: 25.6, say: 'Fast learning without catastrophic forgetting: a self that keeps expanding.' },
      ],
      camera: [cam(0, [0, 0.5, 11.2], [0, 0.3, 0], 11), cam(15, [0.4, 0.4, 10.8], [0.2, 0.3, 0], 11), cam(30, [0, 0.5, 11.4], [0, 0.3, 0], 11.5)],
      shots: shots(7),
      model: { text: V.BELLS_MODEL, up: 0.86 },
    },
    {
      id: 'signal-lamp', dur: 26, title: 'A lamp lit when the bridge is whole',
      beats: [
        { at: 0.4, say: 'Two crews build from both banks: complementary streams, each half blind.', concept: 'complementarity and uncertainty' },
        { at: 4.6, say: 'Boundaries without surfaces, where without what: each stage leaves uncertainty.' },
        { at: 8.8, say: 'Course by course, stages across and within streams resolve it.' },
        { at: 13.0, say: 'A cart that sets out too early halts at the gap.' },
        { at: 17.2, say: 'Only a complete, stable, context-sensitive stage resonates: the lamp lights.' },
        { at: 21.4, say: 'We see to look and reach, hear to speak, feel to act.' },
      ],
      camera: [cam(1.6, [0, 1.2, 11.4], [0, -0.4, 0], 11.5), cam(13, [-0.6, 1.0, 11.0], [-0.2, -0.3, 0], 11.5), cam(26, [0.4, 1.3, 11.6], [0.2, -0.3, 0], 12)],
      shots: shots(6),
    },
    {
      id: 'library-tailor', dur: 30, title: 'A library and a tailor',
      beats: [
        { at: 0.4, say: 'The what stream is a library: a book is shelved only where it matches.' },
        { at: 4.6, say: `No shelf fits D? A new shelf; ${V.BELLS_KEPT} old shelves keep every book.` },
        { at: 8.8, say: 'Match learning: fast, stable, resonant, building invariant categories.' },
        { at: 13.0, say: `Where and how: a tailor. Mismatch ${f3(V.VAM.D[0])} shrinks to ${f3(V.VAM.D.at(-1))}.` },
        { at: 17.2, say: `The client changes: gain ${f3(V.VAM.z.at(-1))} recut to ${f3(V.VAM2.z.at(-1))}. No resonance, no keeping.` },
        { at: 21.4, say: 'Blocking teaches causes; unblocking needs acting, and erring, in the world.' },
        { at: 25.6, say: 'Consciousness keeps errors small; arousal too low or too high breaks the loop.' },
      ],
      camera: [cam(1.6, [0, 0.6, 11.0], [0, 0.2, 0], 11), cam(8, [-1.8, 0.6, 8.8], [-2.2, 0.5, 0], 8.5), cam(16, [1.8, 0.6, 8.8], [2.4, 0.5, 0], 8.5), cam(22, [0, 0.7, 11.0], [0, 0.2, 0], 11), cam(30, [0, 0.7, 11.2], [0, 0.2, 0], 11)],
      shots: shots(7),
      model: { text: V.TAILOR_MODEL, up: 0.86 },
    },
    {
      id: 'mosaic-workshop', dur: 30, title: 'A mosaic that keeps its picture',
      beats: [
        { at: 0.4, say: 'Species compete and cooperate; so do cells: an on-centre off-surround.' },
        { at: 4.6, say: `Inputs 1, 2, 1 give ${V.TRIO[0].x.map(f3).join(', ')}: shares ${shares}.` },
        { at: 8.8, say: `Dimmer to ×1000: ${V.TRIO[3].x.map(f3).join(', ')}. The shares hold; the total stays under 1.` },
        { at: 13.0, say: `An on-centre alone washes out: flanks ${f3(alone(0))} of the middle, then ${f3(alone(2))}.` },
        { at: 17.2, say: 'Glaze, weathering, firing: STM, MTM and LTM act on whole patterns.', concept: 'STM, MTM, LTM in all cells' },
        { at: 21.4, say: `Our clocks: STM settles in ${f2(V.CASCADE.stm.t)}, MTM ${f2(V.CASCADE.mtm.t)}, LTM ${f2(V.CASCADE.ltm.t)}.` },
        { at: 25.6, say: 'Hebb\'s unit, one trace on one axon, was too local: learn patterns.' },
      ],
      camera: [cam(1.6, [0, 0.5, 10.4], [0, 0.4, 0], 10.5), cam(15, [0.3, 0.4, 10.0], [0.1, 0.3, 0], 10.5), cam(30, [0, 0.6, 10.6], [0, 0.4, 0], 10.5)],
      shots: shots(7),
      model: { text: V.MOSAIC_MODEL, up: 0.86 },
    },
    {
      id: 'hillside-fire', dur: 34, title: 'Fire and smoke on a dry hillside',
      beats: [
        { at: 0.4, say: 'Turing, 1952: two chemicals that react and diffuse can make stripes from nothing.', concept: 'reaction-diffusion versus shunting' },
        { at: 4.6, say: 'Gierer and Meinhardt, 1972: an activator feeds itself; its inhibitor spreads farther.' },
        { at: 8.8, say: 'As printed, the inhibitor decays by −A_y x. Read −A_y y.' },
        { at: 13.0, say: `Printed: trace +${f0(V.GM_JP.trace)}, unstable with no diffusion. Corrected: trace ${f0(V.GM_J.trace)}, det ${f0(V.GM_J.det)}.` },
        { at: 17.2, say: `Flat state x* = y* = ${f0(V.GM_STEADY.x)}; ripples grow where det(q) < 0.` },
        { at: 21.4, say: `det(q) = 20q² − 18q + 2 dips below zero: needs D_y > ${f2(V.GM_CRIT)}.` },
        { at: 25.6, say: `Sparks rise, smoke spreads: ${V.GM_GROW[4].count} fires flare, one starves, ${V.GM_GROW[5].count} remain.` },
        { at: 29.8, say: `A bigger hill: ${V.GM_RUNS.map((r) => r.count).join(', ')} fires on 30, 60, 120 cells. Peaks multiply.` },
      ],
      camera: [cam(1.6, [0, 0.4, 11.6], [0, 0.3, 0], 11.5), cam(17, [0.4, 0.5, 11.2], [0.2, 0.3, 0], 11.5), cam(34, [0, 0.6, 11.8], [0, 0.3, 0], 12)],
      shots: shots(8),
      model: { text: V.GM_MODEL, up: 0.86 },
    },
    {
      id: 'hydra-heads', dur: 26, title: 'The heads of Hydra',
      beats: [
        { at: 0.4, say: 'Hydra regrows a cut head at section 1, its gradient\'s highest point.' },
        { at: 4.6, say: 'Graft a second section 1 beside it: the two compete, one head.' },
        { at: 8.8, say: 'Graft sections 1 and 2: the two ones stand apart, two heads.' },
        { at: 13.0, say: 'A graft of head, 1, 2 forbids a head; with 3 added, it cannot.' },
        { at: 17.2, say: 'Excitation local and self-enhancing, inhibition wider: the Turing conditions.' },
        { at: 21.4, say: 'But fire and chemistry are unbounded; cells have finite sites and gain control.' },
      ],
      camera: [cam(1.6, [0, 0.2, 10.4], [0, 0.0, 0], 10.5), cam(13, [0.5, 0.3, 10.0], [0.3, 0.0, 0], 10.5), cam(26, [0, 0.4, 10.6], [0, 0.1, 0], 10.5)],
      shots: shots(6),
    },
    {
      id: 'balance', dur: 30, title: 'A balance that weighs itself',
      beats: [
        { at: 0.4, say: 'From Newton to Heisenberg, the measurer stood outside the theory.', concept: 'the brain as a measurement device' },
        { at: 4.6, say: 'In brain science the measuring device is the object, and it remeasures itself.' },
        { at: 8.8, say: 'Connections are dynamical states held in balance: STM, MTM and LTM at once.' },
        { at: 13.0, say: 'Light, sound, pressure, heat and chemistry, bound into one moment of one self.' },
        { at: 17.2, say: 'Like Planck\'s universal law, the author hopes: a hope, not a finding.' },
        { at: 21.4, say: 'Complementarity, uncertainty, resonance: shared words; no common mechanism is shown.' },
        { at: 25.6, say: 'Colliders smash; brains can be measured gently, though electrodes perturb too.' },
      ],
      camera: [cam(1.6, [0, 0.5, 10.0], [0, 0.2, 0], 10), cam(15, [-0.4, 0.6, 9.6], [-0.2, 0.2, 0], 10), cam(30, [0, 0.7, 10.2], [0, 0.2, 0], 10.5)],
      shots: shots(7),
      model: { text: V.BAL_MODEL, right: 0.1, up: 0.7 },
    },
    {
      id: 'tools-mirror', dur: 26, title: 'Tools on one pan, a mirror on the other',
      beats: [
        { at: 0.4, say: 'A remark attributed to Einstein: technology has outrun our humanity.' },
        { at: 4.6, say: 'Schools weigh the outer world; knowledge of our own minds comes late.' },
        { at: 8.8, say: 'CELEST, an NSF learning centre from 2004: free, self-contained web modules.' },
        { at: 13.0, say: 'Start from vivid seeing, hearing, feeling; teach required mathematics through brain models.' },
        { at: 17.2, say: 'It stalled without long-range funding; the author asks for lasting support.' },
        { at: 21.4, say: 'This palace tries the same: example, law, algebra, numbers, then the break.' },
      ],
      camera: [cam(1.6, [0, 0.5, 9.6], [0, 0.1, 0], 9.5), cam(26, [0.3, 0.6, 9.8], [0.1, 0.1, 0], 10)],
      shots: shots(6),
    },
    {
      id: 'your-flag', dur: 26, title: 'Your turn: grow the tissue',
      beats: [
        { at: 0.4, say: 'Your turn: grow the tissue and choose how each cell reads it.' },
        { at: 4.6, say: 'Shunting cells read ratios: the French flag keeps its thirds at any size.', concept: 'the French Flag Problem' },
        { at: 8.8, say: 'The fire keeps its own wavelength, so it only adds peaks.' },
        { at: 13.0, say: 'Starving slime molds gather into centres by the same contrast enhancement.', concept: 'slime mold aggregation' },
        { at: 17.2, say: 'Values lean to relief: inhibitors of fear do not extinguish.', concept: 'broken symmetry of values' },
        { at: 21.4, say: 'Figure: one code from embryo to mind? Ground: a mind that measures itself.' },
      ],
      camera: [cam(1.6, [0, 0.6, 11.4], [0, 0.4, 0], 11.5), cam(26, [0.3, 0.7, 11.6], [0.1, 0.4, 0], 11.5)],
      shots: shots(6),
      model: { text: V.FLAG_MODEL, up: 0.86 },
      hold: { at: 3.4, id: 'flag' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 17; on Wikipedia, Turing pattern, Hydra (genus), Planck\'s law and Uncertainty principle (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Turing_pattern',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The Gierer-Meinhardt and shunting laws are the book\'s (its misprinted −A_y x read as −A_y y); every parameter, the fire runs (RK4, js/core/cmrb/morph.js: 3, 5 and 12 peaks on 30, 60 and 120 cells, the same at half the step), the mosaic, the bells and the clocks are our toys, labelled so. The Einstein remark is referenced, not quoted, and its attribution is insecure.',
});

/** The film's own anchors (concrete nouns in the lexicon), beside the station palette. */
export const ANCHORS = G('Bridges and scrolls', A('bridge', 'two spans that carry traffic only once they meet'), A('scroll', 'a record shelved where it fits and never rewritten'), A('lantern', 'a lamp that lights only when the deck is whole'));

export const CAST = Object.freeze([
  part('one law for all resonances', 'bell', 'brass', 'one-bronze',
    'six resonances, each a matched bottom-up and top-down loop under the ART Matching Rule, learned fast without detuning the others', 'bells of one bronze, a new bell tuned while the old keep their pitch',
    'c22.one-bronze', 'Chip: neural resonance is mutual reinforcement of activity patterns, not sound.'),
  part('cooperation and competition in all cells', 'mosaic', 'glass', 'mosaic-workshop',
    'a shunting on-centre off-surround network: each activity reports its share of the input at any intensity', 'glass tiles that brighten neighbours and dim far ones, so the picture survives any dimmer',
    'c22.mosaic-workshop', 'Chip: no artisan; tiles adjust themselves by local rules.'),
  part('reaction-diffusion versus shunting', 'fire', 'fire', 'hillside-fire',
    'the Gierer-Meinhardt activator (self-enhancing, local) and inhibitor (spreading farther): a pattern with its own wavelength', 'fires that feed themselves while their smoke damps the slope around them',
    'c22.hillside-fire', 'Chip: fire can grow without limit, but cells are bounded, which shunting equations add.'),
  part('the brain as a measurement device', 'balance', 'brass', 'balance',
    'a measuring device that is also the object measured, retuning itself on three time scales', 'a self-adjusting brass balance',
    'c22.balance', 'Chip: analogies to quantum physics are the author\'s open questions, not established links.'),
]);
