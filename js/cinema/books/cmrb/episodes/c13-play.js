/**
 * Film c13 of Conscious Mind, Resonant Brain (book cmrb), "Tracking, heading and steering": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c13) and coverage/s4.json; narration in
 * our own words from phase3/ch09.md (ch09.A-E, I, K). Every number in a caption is computed (./c13-values.js).
 *
 *   two-instruments  a river read by a brass skimmer (adds) and an iron sieve (subtracts) (ch09.A)
 *   snow             snow in the headlights: u = (x Tz - Tx)/Z, the focus of expansion (ch09.B)
 *   head-turn        the gaze turns: x* = x0 + omega Z/Tz fans with depth; the copy pulls it back (ch09.C)
 *   log-polar        an ink spiral on glass unrolled onto wax: dw/dt = k + i Omega (ch09.D)
 *   vanes            brass vanes vote: Gaussian MT+ tuning, MSTd's additive population, the ground plane (ch09.E)
 *   lantern          a lantern follows a spark: the naive pursuit loop and its leak (ch09.I, the dives go on)
 *   steering         sand heaped and scooped round a walker: STARS peak shifts; the hold (ch09.K)
 *   coda             Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c13-values.js';
import { phonedAt } from './c13-kit.js';

const { f1, f2, f3, mn } = V;
const at = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c13',
  title: 'Tracking, heading and steering',
  scenes: [
    {
      id: 'two-instruments', dur: 32, title: 'A river and two instruments',
      beats: [
        { at: 0.4, say: 'One river of motion, read by two instruments on opposite banks.' },
        { at: 4.6, say: 'The sieve subtracts: R = [C(pref) − C(anti)] − [S(pref) − S(anti)].', concept: 'tracking versus navigation' },
        { at: 9.0, say: 'The skimmer adds: H sums every patch\'s tuned response over the field.' },
        { at: 13.4, say: `Uniform drift: the sieve reads R = ${V.R_UNIFORM.R}; the skimmer ${f2(V.H_UNIFORM)}, its maximum.` },
        { at: 17.8, say: `One leaf crosses: R = ${V.R_STILL.R}, while H barely moves, to ${f2(V.H_CROSS)}.` },
        { at: 22.2, say: `A leaf against a counter-current: R = ${V.R_AGAINST.R}, the strongest signal.` },
        { at: 26.4, say: 'The best design for one job is the worst for the other.' },
        { at: 29.5, say: 'One front end feeds both; they split at MT: MT− and MT+.' },
      ],
      camera: phonedAt([at(0, [0.0, 4.4, 8.2], [0.0, -1.0, 0], 10), at(16, [0.8, 3.8, 8.6], [0.2, -0.8, 0], 10), at(32, [-0.2, 1.6, 9.6], [-0.2, -0.1, 0], 10)], [[0, [0.0, -0.4, 1.9], 8.4], [4.6, [3.2, 0.2, 1.9], 3.8], [9.0, [-3.4, 0.0, 1.9], 4.0], [13.4, [0.0, -0.4, 1.9], 8.4], [17.8, [0.0, 0.6, -1.6], 6.4], [26.4, [0.0, 0.6, -1.6], 6.4], [29.5, [0.0, -0.8, 1.2], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.8, dur: 1.4, stagger: 0.3 }, { at: 22.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our field: twelve patches, MT+ width 38°', up: 0.86 },
    },
    {
      id: 'snow', dur: 32, title: 'Snow in the headlights',
      beats: [
        { at: 0.4, say: 'Night snow in the headlights: every flake bursts from one point ahead.', concept: 'optic flow and focus of expansion' },
        { at: 4.6, say: 'A pinhole eye sees x = X/Z; the still world rushes back at −T.' },
        { at: 9.0, say: 'u = (x Tz − Tx)/Z; likewise v, with y and Ty.' },
        { at: 13.4, say: 'Flow vanishes at x0 = Tx/Tz, y0 = Ty/Tz: depth has cancelled.' },
        { at: 17.8, say: `0.1 rad off, 2 m/s: ${f2(V.FLOW5.u)} rad/s at 5 m, ${f2(V.FLOW20.u)} at 20 m.` },
        { at: 22.2, say: `Drift 0.2 m/s sideways: the burst point slides to ${f2(V.FOE_SIDE.xDeg)}°.` },
        { at: 26.4, say: 'Two back-extended streaks meet there: heading lives in the pattern.' },
        { at: 29.5, say: 'A gust adds the flakes\' own fall: the burst point smears.' },
      ],
      camera: phonedAt([at(0, [-0.4, 0.6, 9.6], [-0.4, 0.2, 0], 9.8), at(16, [0.2, 0.8, 9.2], [0.0, 0.2, 0], 9.8), at(32, [-0.4, 0.6, 9.6], [-0.4, 0.2, 0], 9.8)], [[0, [-2.25, 0.3, 0], 5.0], [4.6, [2.65, 0.45, -0.3], 4.8], [13.4, [-2.25, 0.1, 0], 5.0], [22.2, [2.65, 0.2, -0.2], 4.0], [23.8, [-2.25, 0.1, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }, { at: 29.8, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'head-turn', dur: 32, title: 'Turning your head in the snowstorm',
      beats: [
        { at: 0.4, say: 'Now the driver turns their gaze while the car goes straight.', concept: 'eye rotation and spiral flow' },
        { at: 4.6, say: 'Turning adds a drift of about −ω, the same at every depth.' },
        { at: 9.0, say: 'u = (x − x0)Tz/Z − ω; zero at x* = x0 + ωZ/Tz.' },
        { at: 13.4, say: `1°/s at 2 m/s: ${V.SHIFTS.map(f1).join(', ')}° at 2, 5, 10, 20 m.` },
        { at: 17.8, say: 'Real eye turns leave heading within 1 to 2°; simulated ones confuse it.' },
        { at: 22.2, say: 'A copy of the eye command subtracts gω, leaving (1 − g)ω.' },
        { at: 26.4, say: `g = 0.9 leaves ${f2(V.RESID09.shiftDeg)}° at 10 m; g = 0.8 leaves ${f2(V.RESID08.shiftDeg)}°.` },
        { at: 29.5, say: 'One depth only: the ticks collapse to one sharp, wrong point.' },
      ],
      camera: phonedAt([at(0, [-0.4, 0.4, 9.8], [-0.4, 0.0, 0], 9.8), at(16, [-0.6, 0.2, 9.4], [-0.6, -0.2, 0], 9.8), at(32, [-0.4, 0.4, 9.8], [-0.4, 0.0, 0], 9.8)], [[0, [-2.25, 0.35, 0], 5.0], [4.6, [2.65, 0.45, -0.3], 4.8], [13.4, [-2.1, -0.9, 0.2], 4.4], [15.4, [2.65, 0.45, -0.3], 4.0], [17.8, [-2.25, 0.4, 0], 5.0], [22.2, [2.65, 0.45, -0.3], 4.8], [26.4, [-1.7, -1.0, 0.2], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }, { at: 29.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'small-angle forms; our snow', up: 0.86 },
    },
    {
      id: 'log-polar', dur: 33, title: 'A spiral unrolled onto wax',
      beats: [
        { at: 0.4, say: 'Cortex gets the retina through a log-polar map: w = ln r + iθ.', concept: 'log-polar map' },
        { at: 4.6, say: 'Press the glass plate\'s ink onto a strip of wax and unroll it.' },
        { at: 9.0, say: 'Centred flow dz/dt = (k + iΩ)z, and dw/dt = (1/z) dz/dt.' },
        { at: 13.4, say: 'The z cancels: dw/dt = k + iΩ, the same at every point.' },
        { at: 17.8, say: 'Expansion runs horizontal, rotation vertical, a spiral one diagonal.' },
        { at: 22.2, say: `Ω = k: ${f2(V.SPIRAL.dirDeg)}° everywhere; Ω = k/2: ${f2(V.HALF.dirDeg)}°.` },
        { at: 26.4, say: 'The outflow copy removes Ω: the pure expansion (k, 0) returns.' },
        { at: 30.0, say: 'Move the centre off the fovea and the arrows bend.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 10.4], [0.0, 0.5, 0], 10.2), at(17, [0.4, 1.2, 10.0], [0.2, 0.5, 0], 10.2), at(33, [0.0, 1.0, 10.4], [0.0, 0.5, 0], 10.2)], [[0, [0.0, 2.5, -0.6], 4.6], [4.6, [-2.6, 0.0, 0], 3.8], [9.0, [0.0, 2.5, -0.6], 4.6], [17.8, [2.3, 0.0, 0], 4.2], [22.2, [0.0, 2.5, -0.6], 4.6], [28.9, [2.3, 0.3, 0], 4.2], [30.8, [0.0, 2.4, -0.6], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 17.8, dur: 1.0, stagger: 0.2 }, { at: 26.6, dur: 1.0, stagger: 0.2 }, { at: 30.2, dur: 1.0, stagger: 0.2 }],
      model: { text: `our plate: k = ${V.K}/s, radii ${0.15} to ${1.25}`, up: 0.86 },
    },
    {
      id: 'vanes', dur: 34, title: 'Vanes on a ridge',
      beats: [
        { at: 0.4, say: `MT+ cells are tuned like Gaussians: σ = ${V.MT_SIGMA}°, from Albright's fits.` },
        { at: 4.6, say: `45° off still drives ${f2(V.AT45)}; 90° off, ${f2(V.AT90)}. Full width ${f1(V.FWHM)}°.` },
        { at: 9.0, say: 'MSTd sums one cortical direction over a large region: additive.', concept: 'MSTd heading' },
        { at: 13.4, say: `Stimulus at 7°: the top cell sits at 0°, the vote says ${f2(V.POP7.vectorDeg)}°.` },
        { at: 17.8, say: 'Over a ground plane, an eccentric heading turns expansion into spiral.' },
        { at: 22.2, say: `Mean cortical direction: ${V.GROUND.map((g) => mn(g, 1)).join(', ')}° as heading swings.` },
        { at: 26.4, say: 'Graziano\'s 57 MSTd cells crowd near expansion: forward travel is common.' },
        { at: 30.4, say: 'A real vane drinks wind through a wide funnel, not one gust.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.4, 10.2], [0.0, 0.0, 0], 10), at(17, [0.6, 2.0, 9.6], [0.2, -0.2, 0], 10), at(34, [0.0, 1.4, 10.2], [0.0, 0.0, 0], 10)], [[0, [0.5, 0.2, -0.5], 6.9]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.8, dur: 1.4, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }, { at: 25.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our vanes: 12 cells every 30°, width 61°; our ground plane', up: 0.86 },
    },
    {
      id: 'lantern', dur: 26, title: 'A lantern after a spark',
      beats: [
        { at: 0.4, say: 'To keep a moving thing on the fovea, the eye pursues it smoothly.', concept: 'smooth pursuit' },
        { at: 4.6, say: 'Humans pursue beyond 30°/s; saccades jump where pursuit falls behind.' },
        { at: 9.0, say: 'Naive loop: de/dt = g (T − e), driven by the retinal slip.' },
        { at: 13.4, say: `From rest, e = ${V.PURSUIT.map((p) => f2(p.e)).join(', ')}°/s at 0.1, 0.2, 0.5 s.` },
        { at: 17.8, say: `Add a leak: the eye settles at ${f2(V.LEAKY.e)}, slipping ${f2(V.LEAKY.slip)}°/s forever.` },
        { at: 22.0, say: 'So slip alone cannot hold pursuit: the second dive goes on.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 10.0], [0.0, 0.3, 0], 9.6), at(26, [0.4, 1.2, 9.6], [0.2, 0.3, 0], 9.6)], [[0, [-1.9, 0.0, 0.2], 4.6], [9.0, [2.7, 2.1, -0.6], 5.0], [13.4, [2.8, -0.2, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 17.8, dur: 1.2, stagger: 0.3 }],
      model: { text: `our loop: g = ${V.PG}/s, leak ${V.PL}/s`, up: 0.86 },
    },
    {
      id: 'steering', dur: 40, title: 'Sand heaped and scooped',
      beats: [
        { at: 0.4, say: 'Goals attract and obstacles repel: walkers between poles in virtual reality.', concept: 'goal-obstacle steering' },
        { at: 4.6, say: `Fajen-Warren spring: stiffness ${f3(V.FW5.stiffness)} at 5 m, damping ${f2(V.FW5.damping)}; nothing neural.` },
        { at: 9.0, say: 'STARS: S(φ) = G(heading) + G(goal) − 0.6 G(obstacle); steer to the peak.' },
        { at: 13.4, say: `Heading 0, goal 20: peak ${f2(V.ST_FIRST.direction)}°; steer, recompute: ${f2(V.ST_SEQ[1])}, ${f2(V.ST_SEQ[2])}°.` },
        { at: 17.8, say: `Obstacle at 8°: swerve to ${f2(V.ST_O8.direction)}°; at 12°, to ${mn(V.ST_O12.direction)}°.` },
        { at: 22.2, say: `At 10° the peaks tie, ${mn(V.ST_O10.peaks[0].x)} and ${f2(V.ST_O10.peaks[1].x)}°: any noise decides.` },
        { at: 26.4, say: `Goal at 50°, beyond 2σ: two summits, ${f2(V.ST_50.peaks[0].x)} and ${f2(V.ST_50.peaks[1].x)}°.` },
        { at: 30.6, say: 'Not one summit in between: beyond 2σ apart there are two.' },
        { at: 34.8, say: 'Your turn: turn your eyes, trust the copy, place the obstacle.' },
      ],
      camera: phonedAt([at(0, [0.3, 1.6, 9.6], [0.1, 0.0, 0], 10), at(4, [0.0, 5.4, 7.6], [0.0, -1.2, -0.6], 10), at(20, [0.8, 5.0, 7.8], [0.2, -1.2, -0.6], 10), at(40, [0.0, 5.4, 7.6], [0.0, -1.2, -0.6], 10)], [[0, [0.2, -1.2, 0.8], 5.6], [9.0, [0.0, 0.5, -3.0], 6.6], [13.4, [0.0, -0.6, 0.8], 5.6], [26.4, [0.6, -0.4, 0.5], 6.0], [30.6, [0.0, 0.5, -3.0], 6.6], [34.8, [0.2, -0.4, 0.8], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }, { at: 17.9, dur: 1.0, stagger: 0.2 }, { at: 20.0, dur: 1.0, stagger: 0.2 }, { at: 22.4, dur: 1.0, stagger: 0.2 }, { at: 26.6, dur: 1.2, stagger: 0.3 }, { at: 34.9, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our widths 20° and 10°, obstacle 0.6', right: 0.1, up: 0.92 },
      hold: { at: 39.0, id: 'snow-and-sand' },
    },
    {
      id: 'coda', dur: 22, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so one front end feeds two streams of opposite arithmetic?' },
        { at: 4.6, say: 'Ground: subtract to see what moves; add to see where you go.' },
        { at: 9.0, say: 'Figure: and the obstacle\'s hollow, is it like a punished cue?' },
        { at: 13.4, say: 'Ground: the same peak shift; whether VIP talks to the amygdala is open.' },
        { at: 17.8, say: 'Next: c14, the laminar cortex.' },
      ],
      camera: phonedAt([at(0, [0.0, 5.0, 8.0], [0.0, -0.8, -0.4], 10), at(4.5, [0.0, 1.0, 10.0], [0.0, 0.2, 0], 9.5), at(22, [0.0, 1.4, 11.0], [0.0, 0.3, 0], 10)], [[0, [0.0, 0.0, 0], 8.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 9; on Wikipedia, Optic flow (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Optical_flow',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The book prints no equations in this chapter: the flow, log-polar, pursuit and steering laws are standard forms, and every number is computed by js/core/cmrb (heading, gauss); our toys and parameters are labelled as our models.',
});

export const CAST = Object.freeze([
  part('tracking versus navigation', 'compass', 'brass', 'two-instruments',
    'navigation adds tuned responses over the field (H = Σ G); tracking subtracts the surround (R = [C(pref) − C(anti)] − [S(pref) − S(anti)])', 'a brass skimmer whose compass needle swings with the whole drift, and an iron sieve that lifts only the leaf moving against it',
    'c13.two-instruments', 'A river moves by itself; optic flow is made by the observer gliding over still water.'),
  part('optic flow and heading', 'snow', 'snow', 'snow',
    'u = (x Tz − Tx)/Z, v = (y Tz − Ty)/Z, zero at x0 = Tx/Tz for every depth', 'snow in the headlights bursting from the point the car is aimed at, near flakes fast, far ones slow',
    'c13.snow', 'A gust adds the flakes\' own fall; the burst point smears downward, showing the analogy holds only while the world is still.'),
  part('eye rotation and the false focus', 'wind', 'snow', 'head-turn',
    'a yaw adds −ω at every depth, so the zero moves to x* = x0 + ωZ/Tz; a copy of gain g leaves (1 − g)ω', 'the snow swept sideways as the gaze turns, far flakes most, until a brass counterweight pulls the ticks home',
    'c13.head-turn', 'With one depth layer the ticks collapse to one sharp but wrong point: the fanning cue needs many depths.'),
  part('the log-polar map', 'shell spiral', 'wax', 'log-polar',
    'w = ln z: a centred flow (k + iΩ)z becomes the uniform cortical velocity k + iΩ', 'an ink spiral on a glass plate unrolled onto a strip of wax into parallel diagonals',
    'c13.log-polar', 'The spiral\'s centre is moved off the fovea: the unrolled arrows bend and vary in direction, showing the single-direction property holds only for foveally centred patterns.'),
  part('MSTd population heading', 'weathervane', 'brass', 'vanes',
    'Gaussian-tuned cells vote; the response-weighted vector recovers the stimulus between preferences', 'a ridge of brass vanes each preferring one spiral direction, gold gauges of their votes and heaps of sand',
    'c13.vanes', 'A close-up shows one vane fed by a wide funnel collecting from a large patch of flow, not the local wind, marking where the vane image misleads.'),
  part('smooth pursuit', 'lantern', 'glass', 'lantern',
    'de/dt = g(T − e) − l e: e(t) = e* + (e0 − e*)e^(−(g + l)t), steady slip lT/(g + l)', 'a lantern\'s beam swung after a spark, catching up but never quite holding it when the arm tires',
    'c13.lantern', 'The bearer reasons and aims; the oculomotor loop has no aim, only gains and signals.'),
  part('goal attraction and obstacle repulsion', 'sand', 'sand', 'steering',
    'S(φ) = G(φ; heading, 20) + G(φ; goal, 20) − 0.6 G(φ; obstacle, 10); steer to its highest peak', 'sand heaped by a hand at the goal, scooped by another at the obstacle, and a marble rolling to the top',
    'c13.steering', 'The goal is moved far aside: the ridge splits into two summits and the marble hesitates, a failure the profile model shows but a magnet would not; a tag notes the VIP-amygdala question is open.'),
]);
