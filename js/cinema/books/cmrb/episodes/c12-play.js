/**
 * Film c12 of Conscious Mind, Resonant Brain (book cmrb), "Object motion": the screenplay (pure data), its index, credit and
 * cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c12) and coverage/s4.json; narration in our own words
 * from phase3/ch08.md (ch08.A, C, D, E, J, L, M). Every number in a caption is computed (./c12-values.js).
 *
 *   two-rivers    one glacier, two rivers and a sluice: form against motion, opponents and the aftereffect (ch08.A)
 *   barber-pole   a keyhole on sliding lines, then a barber's pole of wax: the aperture problem (ch08.C)
 *   regimes       two embers in ash and an ISI dial: the regimes of apparent motion; the hold (two dunes) (ch08.D)
 *   formotion     a chalk square drawn by two hands: apparent motion of illusory contours (ch08.E)
 *   plaid         ink lines on sliding glass and a mercury bead: intersection of constraints, tilted lines (ch08.J)
 *   capture       a wax seal stamped along a ribbon of arrows: MT- to MSTv capture, cycle by cycle (ch08.L)
 *   tuning-forks  two forks and a bowl: capture and priming in one loop (ch08.M)
 *   coda          Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { phonedAt } from './c12-kit.js';

const { f1, f2, f3, vec, ms } = V;
const at = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
const CAP = V.CAPTURE;

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c12',
  title: 'Object motion',
  scenes: [
    {
      id: 'two-rivers', dur: 32, title: 'Two rivers from one glacier',
      beats: [
        { at: 0.4, say: 'One image leaves V1 in two streams: form, and motion.', concept: 'form and motion streams' },
        { at: 4.4, say: 'The form stream fixes orientation and depth; its complex cells ignore direction.' },
        { at: 8.4, say: 'The motion stream fixes direction, pooling orientations and both contrasts.' },
        { at: 12.4, say: 'Each stream alone is coarse where the other is fine.' },
        { at: 16.4, say: 'A sluice from V2 into MT lends the motion stream depth.' },
        { at: 20.4, say: 'Cool V2: MT keeps its direction, loses fine depth. Rewarm: it returns.' },
        { at: 24.4, say: 'Opponents: an orientation against its perpendicular, a direction against its reverse.' },
        { at: 28.0, say: `Our dipole: input on, net ${f2(V.MAE.net)}; off, rebound ${f2(V.MAE.rebound)}.` },
      ],
      camera: phonedAt([at(0, [0.0, 2.4, 11.0], [0.0, 0.0, 0], 10.5), at(16, [0.6, 1.6, 10.4], [0.4, -0.1, 0], 10), at(32, [-0.6, 0.9, 10.4], [-0.6, 0.1, 0], 10)], [[0, [-2.2, 0.0, 0], 4.6], [4.4, [0.3, 1.9, -0.6], 4.2], [13.4, [3.4, -0.3, 0.3], 3.8], [16.4, [0.3, -0.15, 0.3], 4.4], [24.4, [0.2, 0.8, 0.3], 4.4], [28.0, [0.3, 1.45, -0.6], 4.3]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 16.6, dur: 1.2, stagger: 0.3 }, { at: 24.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our dipole: A = B = 1, tonic J = 1, input I = 2', up: 0.86 },
    },
    {
      id: 'barber-pole', dur: 32, title: 'A barber\'s pole of wax',
      beats: [
        { at: 0.4, say: 'Through a keyhole, a moving line shows only its perpendicular motion.', concept: 'aperture problem' },
        { at: 4.6, say: 'A detector measures v · n; sliding along the line is invisible.' },
        { at: 8.8, say: `A 45° line moving right at 1 reads ${f3(V.LINE45.speed)} at 45° inside.` },
        { at: 13.0, say: 'Every velocity with the same v · n lies on one constraint line.' },
        { at: 17.2, say: 'Two contours with different normals fix the true velocity.' },
        { at: 21.4, say: 'Line ends, the terminators, move truly, sliding along the window\'s edges.' },
        { at: 25.6, say: `Our 3 : 1 pole: its long sides carry ${f1(V.POLE_RATIO)} times the terminators.` },
        { at: 29.2, say: 'The stripes take the long axis: most ends capture them.' },
      ],
      camera: phonedAt([at(0, [-1.4, 0.7, 9.8], [-1.4, 0.3, 0], 9.5), at(14, [0.0, 0.7, 10.8], [0.0, 0.3, 0], 10), at(32, [0.8, 0.7, 10.6], [0.6, 0.3, 0], 10)], [[0, [-3.0, 0.6, 0], 3.6], [4.6, [-0.1, 1.85, -0.6], 4.6], [21.4, [3.6, 0.1, 0], 3.0], [25.6, [-0.1, 1.75, -0.6], 4.6], [28.0, [3.6, 0.1, 0], 3.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our pole: 1 wide, 3 tall, stripes at 45°', up: 0.86 },
    },
    {
      id: 'regimes', dur: 38, title: 'Two embers in the ash',
      beats: [
        { at: 0.4, say: 'Two flashes, nothing moving between them: still we see motion.', concept: 'apparent motion' },
        { at: 4.6, say: 'The ISI runs from the first flash\'s end to the second\'s start.' },
        { at: 8.8, say: 'Raise the ISI: together, then phi, then beta, then mere succession.' },
        { at: 13.0, say: 'Shorter ISI, faster motion; farther flashes, faster too, in nearly equal time.' },
        { at: 17.2, say: 'A brighter second flash runs backward: delta. One flash, two ways: split.' },
        { at: 21.4, say: 'Red then green: one bead, switching colour on its way.' },
        { at: 25.6, say: 'The motion seems to leave before flash two, yet needs it.' },
        { at: 29.8, say: `Our G-wave reaches the midpoint at ${ms(V.T_HALF)} ms, whatever the distance.`, concept: 'G-wave' },
        { at: 34.0, say: 'Your turn: push the dunes apart, and widen them.' },
      ],
      camera: phonedAt([at(0, [0.4, 1.2, 10.0], [0.2, -0.2, 0], 9.5), at(6, [0.0, 1.8, 9.6], [0.0, -0.6, 0], 9.5), at(28, [0.0, 1.6, 9.8], [0.0, -0.5, 0], 9.5), at(38, [0.4, 1.4, 9.8], [0.4, -0.5, 0], 9.5)], [[0, [0.0, -1.0, 0], 3.8], [6.6, [3.9, 0.5, -0.6], 3.6], [8.8, [0.0, -1.0, 0], 3.8], [17.2, [3.9, 0.4, -0.6], 4.4], [21.4, [0.0, -1.0, 0], 3.8], [23.2, [3.9, 0.3, -0.6], 4.0], [25.6, [0.0, -1.0, 0], 3.8], [30.6, [-0.6, -1.0, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.4, dur: 1.2, stagger: 0.3 }, { at: 30.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our G-wave: K = 1, toy weights with τ = 100 ms', up: 0.86 },
      hold: { at: 37.0, id: 'two-dunes' },
    },
    {
      id: 'formotion', dur: 30, title: 'A chalk square by two hands',
      beats: [
        { at: 0.4, say: 'Frame one: four stone discs imply a square. Frame two: ink lines.' },
        { at: 4.6, say: `Nothing matches between them: ${V.SHARED_ELEMENTS} shared elements. Yet the square moves.` },
        { at: 8.8, say: 'So apparent motion moves completed boundaries, not the marks that make them.' },
        { at: 13.0, say: 'V2 completes each square; its boundary signal crosses into MT.' },
        { at: 17.2, say: 'MT carries the long-range motion; MST and parietal cortex track it.' },
        { at: 21.4, say: `A shift of ${f1(V.SQUARE_SHIFT)} K, under 2K: one summit glides. A double illusion.` },
        { at: 25.6, say: 'Korte\'s laws and Ternus displays fall to the same machinery.', concept: 'Korte\'s laws and Ternus displays' },
      ],
      camera: phonedAt([at(0, [-0.6, 1.1, 9.6], [-0.6, 0.0, 0], 9), at(5, [-1.4, 1.0, 9.0], [-1.4, 0.4, 0], 9), at(13, [0.0, 1.0, 10.2], [0.0, 0.0, 0], 10), at(30, [0.6, 0.8, 9.8], [0.4, -0.2, 0], 10)], [[0, [-2.25, 0.9, 0], 4.6], [5.4, [-2.2, -0.2, 0.3], 5.0], [13.0, [1.6, 0.2, 0], 4.4], [14.4, [-2.2, -0.6, 0.6], 3.8], [17.2, [1.6, 0.2, 0], 4.4], [21.4, [-2.2, -0.7, 0.6], 3.8], [25.6, [1.7, -0.9, 0.3], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our frames: four discs, eight lines; shift 1.5 K', up: 0.86 },
    },
    {
      id: 'plaid', dur: 34, title: 'Ink on sliding glass',
      beats: [
        { at: 0.4, say: 'Two gratings slide across each other: a plaid.' },
        { at: 4.4, say: 'Each alone moves perpendicular to its lines, at speed 1.' },
        { at: 8.4, say: `Solve v·n₁ = 1, v·n₂ = 1: v = ${vec(V.PLAID, 3)}.` },
        { at: 12.6, say: `Speed ${f3(V.PLAID_SPEED)}, horizontal: faster than either grating, along neither.` },
        { at: 16.8, say: 'Made incoherent, the sheets slide apart: direction and speed both jump.' },
        { at: 21.0, say: 'A tilted line\'s middle reports v cos θ; its ends report v.' },
        { at: 25.2, say: `Ends and middle weighed equally at 45°: ${f3(V.TILT_SPEED[2])} v.` },
        { at: 29.4, say: 'Longer lines capture slower, so a brief view looks slower.' },
      ],
      camera: phonedAt([at(0, [-0.6, 0.8, 9.6], [-0.6, 0.2, 0], 9.5), at(5, [-1.4, 0.8, 9.4], [-1.4, 0.2, 0], 9.5), at(19, [0.0, 0.8, 10.2], [0.0, 0.2, 0], 10), at(29, [1.4, 0.8, 9.6], [1.4, 0.1, 0], 9.5), at(34, [0.8, 0.8, 9.8], [0.6, 0.1, 0], 9.5)], [[0, [-2.6, -1.4, 0], 3.6], [8.4, [0.2, 2.4, -0.5], 4.2], [14.6, [-2.4, -1.9, 0.3], 3.8], [17.6, [-2.6, -1.4, 0], 3.6], [22.4, [0.9, 0.6, 0], 6.4], [25.2, [0.2, 1.95, -0.5], 4.7], [29.4, [0.9, 0.6, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 8.6, dur: 1.2, stagger: 0.3 }, { at: 21.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our plaid: normals ±45°, speeds 1; equal weights', up: 0.86 },
    },
    {
      id: 'capture', dur: 32, title: 'A wax seal along a ribbon',
      beats: [
        { at: 0.4, say: 'A ribbon of ambiguous arrows; only its ends point truly.' },
        { at: 4.4, say: 'MSTv pools neighbours and chooses the direction with most evidence.', concept: 'motion capture' },
        { at: 8.4, say: 'Its feedback multiplies matching MT- cells and silences the rest.' },
        { at: 12.4, say: `Our line of 20: captured ${CAP.captured[0]}, then ${CAP.captured[1]}, then ${CAP.captured[2]} positions.` },
        { at: 16.4, say: `Full capture after ${CAP.cycles} cycles, inward from both ends.` },
        { at: 20.4, say: `The mean speed reading climbs from ${f3(CAP.speed[0])} to ${f3(CAP.speed.at(-1))}.` },
        { at: 24.4, say: 'Each true arrow keeps its speed label: feedback chooses, never repaints.' },
        { at: 28.4, say: `Empty ribbon stays empty: 1.5 × 0 = ${f1(V.M.modulate(1.5, 0))}.` },
      ],
      camera: phonedAt([at(0, [0.0, 0.6, 9.0], [0.0, 0.0, 0], 10), at(16, [0.0, 1.4, 9.8], [0.0, 0.0, 0], 10), at(32, [0.0, 1.8, 10.4], [0.0, 0.0, 0], 10.5)], [[0, [0.0, -0.2, 0], 9.6], [4.4, [0.0, 2.0, -0.5], 4.6], [12.4, [0.0, -0.2, 0], 9.6], [21.2, [3.0, -1.2, 0.3], 4.2], [23.0, [0.0, 1.75, -0.5], 4.6], [24.4, [0.0, -0.2, 0], 9.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.6, dur: 1.0, stagger: 0.3 }, { at: 24.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our loop: 20 positions, gain 1.5, margin 0.25', up: 0.86 },
    },
    {
      id: 'tuning-forks', dur: 32, title: 'Two forks and a bowl',
      beats: [
        { at: 0.4, say: 'Bottom-up motion and top-down attention meet in one MT–MST loop.' },
        { at: 4.4, say: `Bottom-up alone: ${f2(V.TRUTH[0].a)}. MSTv chooses; feedback sharpens.` },
        { at: 8.4, say: `Top-down alone: ${f2(V.TRUTH[1].a)}. Priming readies cells but cannot fire them.` },
        { at: 12.4, say: `Both matching: ${f2(V.TRUTH[2].a)}, amplified and sustained: resonance.` },
        { at: 16.4, say: `Conflicting: ${f2(V.TRUTH[3].a)}. The stronger input decides.` },
        { at: 20.4, say: 'Two dot layers sliding apart split into two depths.', concept: 'motion transparency' },
        { at: 24.4, say: 'MST feeds LIP, which chooses an eye movement: MODE.', concept: 'MODE decisions' },
        { at: 28.4, say: 'Seeing motion consciously needs this resonance, V1 feedback, and more.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.2, 10.2], [0.0, 0.2, 0], 10), at(16, [0.8, 1.4, 10.4], [0.2, 0.2, 0], 10), at(32, [0.0, 1.6, 11.0], [0.0, 0.3, 0], 10.5)], [[0, [0.0, 0.5, -0.3], 5.8], [21.4, [-3.0, 1.0, -0.6], 3.6], [25.2, [3.0, 1.0, -0.4], 3.6], [29.2, [0.0, 0.5, -0.3], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.6, dur: 1.2, stagger: 0.3 }, { at: 20.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our rule: a = b (1 + 0.5 t) / (1 + c)', up: 0.86 },
    },
    {
      id: 'coda', dur: 22, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so the motion I see was never on my retina?' },
        { at: 4.6, say: 'Ground: it is computed. A summit glides between flashes.' },
        { at: 8.8, say: 'Figure: and where local motion lies, who decides?' },
        { at: 13.0, say: 'Ground: the ends, then MST\'s choice, spread cycle by cycle.' },
        { at: 17.4, say: 'Next: c13, tracking, heading and steering.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 10.0], [0.0, 0.0, 0], 9.5), at(22, [0.0, 1.4, 11.0], [0.0, 0.2, 0], 10)], [[0, [0.0, 0.3, 0], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8; on Wikipedia, Motion perception, Aperture problem and Beta movement (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Motion_perception',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Stimuli are rebuilt from their published geometry. Every number is computed by js/core/cmrb (gwave, motion, c12-motion); our parameters are labelled as our models.',
});

export const CAST = Object.freeze([
  part('form and motion streams', 'glacier', 'ice', 'two-rivers',
    'opponent channels through habituative gates z = A/(A + BS): the driven channel wins while input lasts; at offset the rested opponent rebounds', 'one glacier feeding two rivers whose sluice and ice plug set what each river can carry',
    'c12.two-rivers', 'Real streams also feed back to each other; the river carries water, not signals, and only one way.'),
  part('the aperture problem', 'wax', 'wax', 'barber-pole',
    'a detector reads only (v · n) n; every velocity on the constraint line u · n = v · n looks the same', 'wax stripes in a keyhole that look the same whichever way the sheet is pulled',
    'c12.barber-pole', 'Capture is selective and takes time near the middle of long stripes, unlike dye diffusing evenly.'),
  part('apparent motion', 'ember', 'ember', 'regimes',
    'a summit of x0 g(w) + xL g(w − L) that crosses L/2 when x0 = xL, at the same moment for every L and K', 'two embers glowing in turn and a bead of glow that seems to travel between them',
    'c12.regimes', 'A probe between the embers stays cold: nothing travels; the motion exists only in the network.'),
  part('boundaries carry the motion', 'glass', 'glass', 'formotion',
    'frames with no shared elements still share a completed boundary; its summit glides continuously when the shift is under 2K', 'a chalk square handed from stone discs to ink lines through a glass pipe',
    'c12.formotion', 'Inside the pipe there is no square, only signals: shapes never cross between the streams.'),
  part('the plaid\'s object motion', 'mercury', 'mercury', 'plaid',
    'the intersection of constraints v · n₁ = s₁, v · n₂ = s₂, faster than either component', 'a mercury bead riding the crossing of ink lines on two sliding sheets of glass',
    'c12.plaid', 'The bead marks the geometric answer; the brain gets there by terminators and voting, not by tracking crossings.'),
  part('motion capture', 'wax seal', 'wax', 'capture',
    'MSTv chooses the direction with most evidence and its feedback multiplies matching MT- cells: the true direction spreads inward a step a cycle', 'a wax seal carved with one arrow, pressed again and again along a ribbon of chalk arrows',
    'c12.capture', 'The circuit presses everywhere in parallel, not one stamp at a time, and it never draws a new arrow.'),
  part('capture and priming in one circuit', 'tuning fork', 'brass', 'tuning-forks',
    'a = b (1 + g t)/(1 + k c): priming alone gives nothing, a match amplifies, a conflict weakens', 'two tuning forks and a brass bowl that hums only when both ring the same note',
    'c12.tuning-forks', 'A bowl cannot learn a new note; MSTv\'s weights shift with experience.'),
]);
