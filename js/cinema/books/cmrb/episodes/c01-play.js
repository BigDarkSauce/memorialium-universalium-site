/**
 * Film c01 of Conscious Mind, Resonant Brain (book cmrb), "Why a mind is hard to see", the overture: the screenplay (pure
 * data), its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c01) and coverage/s1.json;
 * narration in our own words from phase3/ch00.md and ch01.md. Every number is computed in ./c01-values.js.
 *
 *   gap            two maps of one valley in two inks; switches lose a pattern that shunting cells keep (ch00.A.1-A.3)
 *   illusion       beads threaded in the dark: amodal and modal boundaries, the Dalmatian in snow (ch01.A.1-A.4)
 *   clay           clay tablets pressed only where they match: the stability-plasticity dilemma (ch01.C.1-C.4)
 *   lanterns       lanterns lit where two flames meet: all conscious states are resonant states (ch00.C.1-C.3)
 *   surveyors      two surveyors with different instruments: complementary and laminar computing (ch01.Q.1-Q.3)
 *   bells          six bells, a cellar and a rope room: the varieties of resonance; the Hard Problem (ch01.V.1-V.3)
 *   laws           mercury, twin cisterns, a wax seal: a few laws, many modules, one method (ch00.B, the palace's motifs)
 *   staircase      twenty-two steps, six boards, each motif flying to its board (ch00.H.1-H.3)
 *   your-lanterns  the hold: slide the expectation over the embers; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, shots, phonedAt } from './c01-kit.js';
import * as V from './c01-values.js';

const { f3 } = V;
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const R = V.READS;
/** The first n standard shots with shot k 1.5 s early, so its object is solid when its caption names it. */
const early = (n, k) => shots(n).map((sh, i) => (i === k ? { ...sh, at: sh.at - 1.5 } : sh));

export const PLAY = Object.freeze(keyed({
  id: 'c01',
  title: 'Why a mind is hard to see',
  scenes: [
    {
      id: 'gap', dur: 26, title: 'Two maps of one valley',
      beats: [
        { at: 0.4, say: 'Soft tissue on one side; colour, music and pain on the other.' },
        { at: 4.6, say: 'Two maps of one valley, in two inks, with almost no threads.' },
        { at: 8.8, say: 'Brains are not digital computers: a switch keeps no proportions.' },
        { at: 13.0, say: `At light ${V.LIGHTS[1]} the switches read ${V.SWITCH[1].join(' ')}: the pattern is lost.` },
        { at: 17.2, say: `Shunting cells keep ratios ${f3(R[0].ratios[0])}, ${f3(R[0].ratios[1])}, 1 in dim and bright light.` },
        { at: 21.4, say: 'The missing paradigm: autonomous adaptive intelligence. No teacher but the world.', concept: 'autonomous adaptive intelligence' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.6], [0, 0.1, 0], 10.5), cam(13, [-0.6, 0.65, 9.2], [-0.3, 0.05, 0], 10.5), cam(26, [0.4, 0.6, 9.6], [0.2, 0.1, 0], 10.5)], [[0, [-2.75, 1.05, -0.6], 4.4], [2.6, [2.75, 1.05, -0.6], 4.4], [5.8, [-2.75, 1.05, -0.6], 4.4], [8.8, [-3.9, -0.75, 0.35], 2.7], [13.0, [-1.1, -1.35, 0.7], 3.2], [15.2, [-3.9, -0.75, 0.35], 2.7], [17.2, [3.1, -0.95, 0.3], 3.0], [19.4, [-1.1, -1.75, 0.7], 3.6], [21.4, [-1.1, -1.85, 0.5], 3.8]]),
      shots: shots(6),
      model: { text: 'our reflectances 0.2, 0.4, 0.8; shunting A = B = 1; switch threshold 0.5', up: 0.86 },
    },
    {
      id: 'illusion', dur: 26, title: 'Beads threaded in the dark',
      beats: [
        { at: 0.4, say: 'We wake expecting our bedroom; a jungle would shock us.' },
        { at: 4.6, say: 'Expectation lets us imagine and plan; it also shapes illusions.' },
        { at: 8.8, say: 'Line ends in a column: a boundary we recognise but never see.' },
        { at: 13.0, say: 'Amodal: recognised, no brightness. Modal: the ringed disc glows, visible.', concept: 'amodal and modal percepts' },
        { at: 17.2, say: `Bipoles fire only between ends: rows ${V.THREAD.spans[0][0] + 1} to ${V.THREAD.spans[0][1] + 1}, never beyond.` },
        { at: 21.4, say: 'The Dalmatian appears as invisible boundaries join splotches in the snow.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.5, 9.8], [0, 0.2, 0], 11), cam(13, [-0.8, 0.4, 9.0], [-0.8, 0.2, 0], 10.5), cam(26, [0.8, 0.5, 9.4], [0.6, 0.2, 0], 10.5)], [[0, [0, 0.5, -0.5], 10], [8.8, [-3.3, 0.55, -0.5], 4.0], [13.0, [-1.7, 0.7, -0.5], 6.2], [17.2, [-3.3, 0.35, -0.5], 4.2], [21.4, [3.3, 0.6, -0.5], 4.0]]),
      shots: shots(6),
      model: { text: 'our toy bipoles: each flank reaches one row (it fires only when both flanks see the edge)', up: 0.86 },
    },
    {
      id: 'clay', dur: 26, title: 'Clay pressed only where it matches',
      beats: [
        { at: 0.4, say: 'At a party we learn many faces fast, and forget none.' },
        { at: 4.6, say: 'Learning fast without erasing the old: the stability-plasticity dilemma.', concept: 'stability-plasticity dilemma' },
        { at: 8.8, say: `Press every face over the last: one tablet, rewritten ${V.CLAY_REPLACE.overwrites} times.` },
        { at: 13.0, say: `Press only where it matches: ${V.CLAY_MATCH.categories} tablets, refined, still by epoch three.` },
        { at: 17.2, say: 'Expectations focus attention; mismatched features are suppressed, not learned.' },
        { at: 21.4, say: 'A surprise must still capture attention: the bell swings us round.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.6], [0, 0.1, 0], 10.5), cam(13, [0.6, 0.5, 9.0], [0.4, 0.0, 0], 10), cam(26, [0.0, 0.7, 9.8], [0, 0.2, 0], 10.5)], [[0, [0.6, 0.4, -0.6], 10.5], [8.8, [-3.6, 0.3, -0.6], 3.6], [13.0, [2.0, 0.0, -0.6], 5.0], [21.4, [2.9, 0.0, -0.4], 5.4]]),
      shots: early(6, 3),
      model: { text: `our toy: ART 1 on our letters A–H, vigilance ${V.RHO}, three epochs`, up: 0.86 },
    },
    {
      id: 'lanterns', dur: 26, title: 'Lanterns lit where two flames meet',
      beats: [
        { at: 0.4, say: 'The book\'s claim: all conscious states are resonant states.' },
        { at: 4.6, say: 'A flame from below, the input; a flame from above, the expectation.' },
        { at: 8.8, say: 'Where both meet, the lantern lights and holds: adaptive resonance.', concept: 'adaptive resonance' },
        { at: 13.0, say: `Counting rule: input alone ${f3(V.CASES.bottomUp.x)}, prime alone ${f3(V.CASES.prime.x)}, both ${f3(V.CASES.match.x)}.` },
        { at: 17.2, say: 'Two against one: a prime cannot fire a cell; a match can.' },
        { at: 21.4, say: 'Some lanterns glow in a sealed cellar: resonant, yet unconscious.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.4, 9.8], [0, 0.0, 0], 10.5), cam(13, [0.0, 0.8, 9.2], [0, 0.1, 0], 10.5), cam(26, [0.6, 0.5, 9.6], [0.4, 0.0, 0], 10.5)], [[0, [-0.3, 0.2, 0], 8.4], [13.0, [0, 1.9, -0.4], 4.8], [17.2, [-0.3, 0.2, 0], 8.4], [21.4, [0.2, 0.0, 0], 10.4]]),
      shots: shots(6),
      model: { text: 'the chapter\'s counting values A = 0.5, B = C = 1; x at the first instant', up: 0.86 },
    },
    {
      id: 'surveyors', dur: 26, title: 'Two surveyors with different instruments',
      beats: [
        { at: 0.4, say: 'Two surveyors: one measures angles only, the other distances only.' },
        { at: 4.6, say: 'Boundaries and surfaces: interblob and blob streams, V1 to V4.' },
        { at: 8.8, say: `A boundary cell reads ${f3(V.EDGE[0].boundary)} for an edge and for its reverse.` },
        { at: 13.0, say: 'The surface knows which side is lighter. Together they rebuild the edge.' },
        { at: 17.2, say: 'Complementary computing: What and Where, form and motion, where and how fast.', concept: 'complementary computing' },
        { at: 21.4, say: 'Laminar computing: six layers weave feedforward, feedback, bottom-up, top-down.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.8], [0, 0.1, 0], 10.5), cam(13, [-0.6, 0.6, 9.2], [-0.4, 0.0, 0], 10.5), cam(26, [0.6, 0.8, 9.6], [0.5, 0.2, 0], 10.5)], [[0, [-2.1, 0.4, -0.3], 5.4], [8.8, [2.35, -0.1, -0.4], 3.4], [17.2, [1.8, -0.8, 0], 4.6], [21.4, [4.5, 0.1, -0.9], 3.4]]),
      shots: shots(6),
      model: { text: `our toy edge: contrast ±0.6, threshold ${V.GAMMA}`, up: 0.86 },
    },
    {
      id: 'bells', dur: 26, title: 'Six bells, a cellar and a rope room',
      beats: [
        { at: 0.4, say: 'Six bells: seeing, recognising, hearing, its source, speech, and feeling.', concept: 'varieties of resonance' },
        { at: 4.6, say: 'Surface-shroud for seeing; feature-category for knowing what is seen.' },
        { at: 8.8, say: 'Stream-shroud, pitch-and-timbre, item-list; cognitive-emotional for feeling and its cause.' },
        { at: 13.0, say: 'In the cellar, volition gates and navigation ring unheard: unconscious.' },
        { at: 17.2, say: `Motor maps subtract: at a match T − P = ${V.VAM_MATCH.join(', ')}. Nothing resonates.` },
        { at: 21.4, say: 'The Hard Problem: why anything is felt. The book proposes resonance.', concept: 'the Hard Problem' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.8], [0, 0.2, 0], 11), cam(13, [0.4, 0.2, 9.4], [0.2, -0.2, 0], 10.5), cam(26, [0.0, 0.6, 9.8], [0, 0.2, 0], 11)], [[0, [0, 1.1, -0.3], 5.6], [4.6, [-0.95, 1.4, -0.3], 3.6], [8.8, [1.05, 0.6, -0.3], 3.6], [11.0, [-0.95, 0.6, -0.3], 3.6], [13.0, [0, 0.9, -0.3], 6.0], [17.2, [-4.0, 0.75, 0.2], 2.8]]),
      shots: shots(6),
    },
    {
      id: 'laws', dur: 26, title: 'A few laws, many modules',
      beats: [
        { at: 0.4, say: 'Not a bag of tricks: a few laws, STM, MTM and LTM.' },
        { at: 4.6, say: `STM: mercury keeps its ratios; ten times the input, total ${f3(V.STM.total)} to ${f3(V.STM10.total)}.` },
        { at: 8.8, say: `MTM: twin cisterns. Input off, the rested side rebounds: ${f3(V.DIP.rebound)}.` },
        { at: 13.0, say: `LTM: wax takes the seal only while warm: ${f3(V.LTM_OPEN)} warm, ${f3(V.LTM_SHUT)} cold.` },
        { at: 17.2, say: 'Laws make modules; modules make a modal architecture for each sense.' },
        { at: 21.4, say: 'The method: from behaviour to mechanism, then embed it in larger models.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.8], [0, 0.0, 0], 10.5), cam(13, [0.3, 0.7, 9.4], [0.2, 0.0, 0], 10.5), cam(26, [0.0, 0.7, 9.8], [0, 0.1, 0], 10.5)], [[0, [0, 0.2, 0], 10], [4.6, [-3.75, -0.7, 0], 3.4], [8.8, [-0.15, 0.85, 0], 4.4], [13.0, [3.5, -0.5, -0.2], 3.4], [17.2, [0, 2.15, -0.7], 4.6], [21.4, [0, 2.15, -0.7], 4.8]]),
      shots: early(6, 3),
      model: { text: 'STM A = B = 1, inputs 2, 4, 8; MTM our case I = 0.5, J = 1; LTM rate 1 for 2 units', right: 0.1, up: 0.7 },
    },
    {
      id: 'staircase', dur: 30, title: 'A staircase through the palace',
      beats: [
        { at: 0.4, say: 'The palace climbs: twenty-two steps, six boards, in the book\'s order.' },
        { at: 4.6, say: 'Foundations: cisterns and mercury, the laws of a mind.' },
        { at: 8.8, say: 'Seeing: rope bridges that hold only when anchored on both banks.' },
        { at: 13.0, say: 'Learning, attention and resonance: lanterns lit where two flames meet.' },
        { at: 17.2, say: 'Change, motion, space and depth: dunes of sand that glide.' },
        { at: 21.4, say: 'Action, speech and feeling: bells, rung from below and above.' },
        { at: 25.6, say: 'Prefrontal, timing, maps, the code: graded hourglasses. Then back to the world.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 11.2], [0, 0.4, 0], 12), cam(15, [0.6, 1.4, 10.6], [0.4, 0.6, 0], 12), cam(30, [0.0, 1.2, 11.2], [0, 0.5, 0], 12)], [[0, [0, 0.2, 0], 11], [4.6, [-3.94, -0.94, -0.2], 3.6], [8.8, [-2.40, -0.72, -0.2], 3.6], [13.0, [-1.08, -0.49, -0.2], 3.6], [17.2, [0.68, -0.12, -0.2], 3.6], [21.4, [2.44, 0.10, -0.2], 3.6], [25.6, [3.98, 0.40, -0.2], 3.6]]),
      shots: shots(7),
    },
    {
      id: 'your-lanterns', dur: 22, title: 'Light the lanterns yourself',
      beats: [
        { at: 0.4, say: 'Your lanterns: hold the expectation over the embers and slide it.' },
        { at: 4.4, say: 'Light every lantern you can: where flame meets flame, resonance.' },
        { at: 8.4, say: 'Expectation alone only warms the glass; input alone glows, unconfirmed.' },
        { at: 13.4, say: 'Figure: so a lit lantern is a seen thing, and a fact?' },
        { at: 16.8, say: 'Ground: lit by meeting, true only when it meets the world. Next: c02.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.5, 9.8], [0, 0.0, 0], 10.5), cam(9.6, [1.7, 0.5, 10.4], [1.7, 0.0, 0], 11.5), cam(14, [1.7, 0.5, 10.4], [1.7, 0.0, 0], 11.5), cam(22, [0.0, 0.5, 9.9], [0, 0.0, 0], 10.5)], [[0, [-0.3, 0.3, 0], 8.4], [4.4, [0, 2.0, -0.6], 4.8], [8.4, [-0.3, 0.3, 0], 8.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 13.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'the chapter\'s counting values A = 0.5, B = C = 1; our row of eight embers', up: 0.86 },
      hold: { at: 11.2, id: 'lanterns' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Preface and Chapter 1; on Wikipedia, adaptive resonance theory, illusory contours and the hard problem of consciousness (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'Our own words and drawings; no text or figure of the book is reproduced, and the illusions are redrawn from their geometry. Every number is computed by js/core/cmrb (shunting, dipole, learn, art, c08-matching, boundary, motor, c01-overture) with the chapter\'s values or ours, labelled on screen. The motifs come from the palace\'s other films.',
});

export const CAST = Object.freeze([
  part('brain and mind, two descriptions of one system', 'ink', 'ink', 'gap',
    'one equation read as cells in one language and as a seen grey in the other', 'two maps of one valley in two inks, with a thread pinned between them',
    'c01.gap', 'Two maps imply a third valley; the book says the circuit produces the experience, so the middle valley is a device.'),
  part('an illusion that cannot be told from reality from inside', 'shadow', 'shadow', 'illusion',
    'an amodal boundary completed between line ends, recognised but never seen', 'a thread of shadow drawn through beads in the dark',
    'c01.illusion', 'Recognition is not a feeling of touch; the thread is drawn grey and marked recognised, not seen.'),
  part('learning without forgetting', 'clay', 'chalk', 'clay',
    'learning gated by a matching test: refine a near category, else start a new one', 'clay tablets pressed only where the new face matches, never over an old one',
    'c01.clay', 'No sculptor exists in the brain; matching and reset do the choosing, shown as arrows, not hands.'),
  part('a conscious, resonant state', 'lantern', 'fire', 'lanterns',
    'a feature cell confirmed by bottom-up input and top-down expectation together', 'a lantern lit only where a flame from below meets one from above',
    'c01.lanterns', 'No visitor watches the lanterns; the glow itself is the proposed state, and the visitor dissolves.'),
  part('complementary streams', 'compass', 'brass', 'surveyors',
    'a boundary stream blind to polarity and a surface stream blind to position', 'two surveyors, one with angles only, one with distances only, merging their maps',
    'c01.surveyors', 'Streams exchange signals all the time, not notes at stations; and they reshape their own instruments.'),
  part('the six conscious resonances', 'bell', 'brass', 'bells',
    'kinds of resonance, each in its own system, conscious only where features are felt', 'six bells in a tower, bells in a sealed cellar, a rope room with no bells',
    'c01.bells', 'No listener is needed in the square; the ringing itself is the proposed experience.'),
  part('a few laws of memory', 'mercury', 'mercury', 'laws',
    'shunting STM that keeps ratios with a bounded total as the input grows tenfold', 'mercury columns in glass jars that rise in proportion and never overflow',
    'c01.laws', 'Mercury has weight and spills; the activities are bounded by the equation, not by the jar.'),
]);
