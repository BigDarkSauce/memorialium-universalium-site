/**
 * Film c15 of Conscious Mind, Resonant Brain (book cmrb), "Seeing in depth": the screenplay (pure data), its index, credit and
 * cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c15) and coverage/s4.json; narration in our own words from
 * phase3/ch11.md (A, B, C, E, F, L, O). Every number in a caption is computed (./c15-values.js); our toys are labelled.
 *
 *   relief            one pour of wax against three trays that do not line up; the theory widened 2D -> 3D -> laminar (ch11.A)
 *   trays             stacked glass trays catching ink only where a rim is closed and aligned (ch11.B)
 *   lanterns-threads  two lanterns, threads to pins: the disparity derived step by step; n² crossings (ch11.C)
 *   line-of-sight     beads at the crossings, one kept per thread: the disparity filter, the corrected supports (ch11.E)
 *   chalk-line        a chalk line on every glass plate along its ray: the Monocular-Binocular Interface (ch11.F)
 *   merge-or-not      two sand piles that merge or stay apart: D < 2σ derived; the hold (ch11.L)
 *   rivalry           two fires sharing one draught: the habituative gate and our rivalry toy (ch11.O)
 *   coda              Figure and Ground; four dives; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c15-values.js';
import { cam, S3, shot, phonedAt } from './c15-kit.js';

const { f1, f2, f3, sgn } = V;
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c15',
  title: 'Seeing in depth',
  scenes: [
    {
      id: 'relief', dur: 28, title: 'One pour of wax',
      beats: [
        { at: 0.4, say: 'FACADE: Form-And-Color-And-DEpth. The hyphens are the point.', concept: 'FACADE' },
        { at: 4.8, say: 'One pour gives outline, tint and height together, as one surface.' },
        { at: 9.2, say: 'Three separate trays, outline, paint and height, never line up.' },
        { at: 13.6, say: 'Visible 3D surfaces are predicted in V4, after several stages.' },
        { at: 18.0, say: 'The mould was widened twice: 2D to 3D, then into layers.' },
        { at: 22.4, say: 'It could have cracked. The laminar cast also solved attention.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.6, 9.4], [0, 0.0, 0], 10), cam(14, [-1.4, 2.2, 8.6], [-0.4, -0.2, 0], 10), cam(28, [0.4, 1.6, 9.2], [0.2, 0.1, 0], 10)],
        [[0, [-2.3, 0.0, 0], 4.6], [4.8, [-2.3, -0.9, 0], 4.2], [9.2, [2.7, -0.9, 0], 4.6], [13.6, [-2.3, -0.9, 0], 4.2], [18.8, [-0.25, 1.2, -1.6], 5.6], [22.4, [-1.9, -0.9, 0], 4.8]]),
      shots: [S3, shot(5.0), shot(9.4), shot(18.2), shot(22.6)],
    },
    {
      id: 'trays', dur: 30, title: 'Glass trays catching ink',
      beats: [
        { at: 0.4, say: 'Five glass trays, one per depth, under one stream of ink.' },
        { at: 4.8, say: 'A rim both contains the ink and decides which tray catches it.' },
        { at: 9.2, say: 'A broken rim leaks: that depth fills with nothing.' },
        { at: 13.6, say: 'One filling-in carries lightness, colour and depth together.' },
        { at: 18.0, say: 'So brighter ink can settle nearer: proximity-luminance covariance.' },
        { at: 22.4, say: 'Discounting the illuminant keeps that shift small. V2 completes, V4 shows.' },
        { at: 26.6, say: 'Three uncertainties are resolved before stable surfaces exist.' },
      ],
      camera: phonedAt([cam(1.6, [3.2, 1.2, 8.6], [0, -0.1, 0], 9.5), cam(15, [1.0, 2.4, 8.4], [0, -0.2, 0], 9.5), cam(30, [0.0, 4.6, 6.6], [0, -0.6, 0], 9.5)],
        [[0, [-0.1, -0.3, 0], 6.6], [5.4, [2.6, 1.4, -0.9], 4.8], [9.2, [0.4, -0.5, 0.3], 6.4], [13.6, [0.3, -0.4, 0], 5.2], [18.0, [0.3, 0.3, 0], 5.2], [22.4, [0.3, -0.8, 0.5], 5.6], [26.6, [-2.6, 1.95, -0.9], 4.0]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
    },
    {
      id: 'lanterns-threads', dur: 34, title: 'Two lanterns, threads to pins',
      beats: [
        { at: 0.4, say: 'Two lanterns, the eyes, I apart; threads run to pins.', concept: 'binocular disparity' },
        { at: 4.8, say: 'Each pair of threads meets at an angle: 2·atan(I/2Z), about I/Z.' },
        { at: 9.2, say: 'Disparity is the difference of two angles: I/Z − I/(Z+ΔZ).' },
        { at: 13.6, say: 'Over one denominator: I·ΔZ / Z(Z+ΔZ). That is the exact form.' },
        { at: 18.0, say: `At 1 m, 1 cm deeper: ${f2(V.DISP1.exactArcmin)} arcmin; I·ΔZ/Z² approximates ${f2(V.DISP1.approxArcmin)}.` },
        { at: 22.4, say: `Slide the pin to 2 m: ${f3(V.DISP2.exactArcmin)} arcmin, about a quarter.` },
        { at: 26.8, say: `Three pins each: ${V.C3.total} crossings, ${V.C3.false} false. Ten pins: ${V.C10.false} false.`, concept: 'the Correspondence Problem' },
        { at: 31.0, say: 'Several constraints, at several stages, must find the right ones.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.6, 8.0], [0, -0.6, -1.0], 9.5), cam(18, [0.5, 3.3, 8.2], [0.2, -0.5, -1.0], 9.5), cam(34, [0.0, 2.6, 8.6], [0, -0.4, -1.2], 9.5)],
        [[0, [0, -1.0, 0.6], 4.6], [5.4, [0, 1.0, -4.8], 6.4], [22.4, [0.3, -0.3, -2.2], 6.4], [26.8, [0, -1.1, -0.6], 4.6], [31.0, [0, 1.0, -4.8], 6.4]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'standard small-angle geometry, not in the book', up: 0.86 },
    },
    {
      id: 'line-of-sight', dur: 32, title: 'One bead kept on each thread',
      beats: [
        { at: 0.4, say: 'Every crossing holds a glass bead: a candidate match.' },
        { at: 4.8, say: 'A bead shares two threads: its left line of sight and its right.', concept: 'the disparity filter' },
        { at: 9.2, say: 'Beads strung into longer necklaces, groupings, weigh more.' },
        { at: 13.6, say: 'Grouping support: true beads 3, near-false 2, outermost 1.' },
        { at: 18.0, say: `Our network settles: true ${f3(V.TR_TRUE)}, false ${f3(V.TR_ONE)} and ${f3(V.TR_TWO)}.` },
        { at: 22.4, say: `Equal beads cannot be told apart: all nine tie at ${f2(V.TIE)}.` },
        { at: 26.8, say: 'The filter lives in V2 layer 2/3, inside bipole grouping.' },
      ],
      camera: phonedAt([cam(1.6, [0.6, 3.4, 9.4], [0.6, 0.2, -0.4], 10.5), cam(16, [1.2, 3.0, 9.6], [0.8, 0.2, -0.4], 10.5), cam(32, [0.8, 2.4, 10.0], [0.8, 0.2, -0.2], 10.5)],
        [[0, [0, 0.35, 0], 7.0], [18.6, [4.1, 1.0, 0.45], 3.8], [26.8, [0, 0.35, 0], 7.0]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy: support = matches in a plane; network gains 1.5 and 6', up: 0.86 },
    },
    {
      id: 'chalk-line', dur: 32, title: 'A chalk line through glass plates',
      beats: [
        { at: 0.4, say: 'An edge seen by one eye has no disparity, so no depth.' },
        { at: 4.8, say: 'So its chalk line lands on every plate along its ray.', concept: 'Monocular-Binocular Interface' },
        { at: 9.2, say: 'Left-eye copies march one way across the plates, right-eye the other.' },
        { at: 13.6, say: 'Where binocular and monocular copies coincide, strength adds up to 3.' },
        { at: 18.0, say: 'The filter wipes weaker copies that share a stronger line.' },
        { at: 22.4, say: `A copy with no rival survives everywhere, and closes ${V.NS.closed.length} outlines.`, concept: 'DaVinci stereopsis' },
        { at: 26.8, say: 'Thick bar near, thin bar far: one eye\'s edge found its depth.' },
      ],
      camera: phonedAt([cam(1.6, [3.0, 2.0, 8.6], [0, 0.0, 0], 10), cam(16, [1.0, 2.4, 8.8], [0, 0.0, 0], 10), cam(32, [0.0, 1.0, 9.6], [0, 0.1, 0], 10)],
        [[0, [2.4, 2.45, -0.6], 4.8], [4.8, [0.2, 0.4, 0], 9.0]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our geometry of the Nakayama-Shimojo display, five planes', up: 0.86 },
    },
    {
      id: 'merge-or-not', dur: 36, title: 'Two sand piles merge, or not',
      beats: [
        { at: 0.4, say: 'Each eye pours a heap onto the map; scale sets its width σ.', concept: 'size-disparity correlation' },
        { at: 4.8, say: 'The sum of two Gaussians, a = D/2 either side of the middle.' },
        { at: 9.2, say: 'The sum is even, so its slope at the middle is zero.' },
        { at: 13.6, say: 'Its curvature there: 2·e^(−a²/2σ²)·(a² − σ²)/σ⁴.' },
        { at: 18.0, say: 'One summit if a < σ: large scales fuse when D < 2σ.' },
        { at: 22.4, say: `D = 1.5, σ = 1: curvature ${sgn(f2(V.BIG.curvature))}. One hill, fusion.` },
        { at: 26.8, say: `σ = 0.5: ${f2(V.SMALL.curvature)}, two summits at ±${f3(V.SMALL.peaks[1])}: rivalry.` },
        { at: 31.2, say: 'Your turn: move a pin, and choose the scale.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.6, 9.6], [0, 0.0, 0], 10), cam(18, [0.0, 1.2, 9.2], [0, 0.1, 0], 10), cam(36, [0.0, 1.8, 9.8], [0, 0.2, 0], 10.5)],
        [[0, [-2.7, -0.6, 0], 4.6], [5.4, [0, 1.75, -0.7], 5.0], [18.0, [-2.7, -0.5, 0], 4.6], [23.2, [0, 1.75, -0.7], 5.0], [27.4, [2.9, -0.4, 0], 4.8]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'standard calculus; sand stands for Gaussian profiles', up: 0.86 },
      hold: { at: 33.6, id: 'lanterns' },
    },
    {
      id: 'rivalry', dur: 34, title: 'Two fires share one draught',
      beats: [
        { at: 0.4, say: 'Vertical lines to one eye, horizontal to the other: rivalry.', concept: 'binocular rivalry' },
        { at: 4.8, say: 'Grouping, orientational competition, habituation: the same circuit as stable vision.' },
        { at: 9.2, say: 'The gate: dz/dt = ε(1 − z) − λ·S·z.' },
        { at: 13.6, say: `At rest z* = ε/(ε + λS): ${f3(V.GATE1.z)}, then ${f3(V.GATE2.z)} at double S.` },
        { at: 18.0, say: `The burning hearth tires; the rested one flares: ${f1(V.RIV.meanDominance)} s each, our toy.` },
        { at: 22.4, say: 'Our toy needs a 0.01 head start to break the tie.' },
        { at: 26.8, say: 'One hearth alone burns steadily: stable vision. What we see is surfaces.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.0], [0, 0.2, 0], 9.5), cam(17, [0.4, 1.2, 8.6], [0.2, 0.2, 0], 9.5), cam(34, [0.0, 1.6, 9.2], [0, 0.3, 0], 9.5)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our rivalry toy (not the book\'s equations), bias 0.01 breaks the symmetry', up: 0.86 },
    },
    {
      id: 'coda', dur: 14.5, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so depth is whatever wins along each line of sight?' },
        { at: 4.0, say: 'Ground: and then fills in, on a surface that closes.' },
        { at: 7.6, say: 'Figure: and the circuit that fuses is the circuit that rivals.' },
        { at: 11.2, say: 'Ground: four dives go deeper. Next: c16, reaching and speaking.' },
      ],
      camera: [cam(1.6, [0.0, 1.6, 9.6], [0, 0.0, 0], 9), cam(14.5, [0.0, 2.0, 10.6], [0, 0.1, 0], 9.5)],
      shots: [S3],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 11; on Wikipedia, binocular disparity and binocular rivalry (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Binocular_disparity',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (stereo, gauss, gate, c15-depth); the disparity geometry is standard, and the bead supports, the display geometry and the rivalry toy are labelled as ours.',
});

export const CAST = Object.freeze([
  part('binocular disparity', 'lantern', 'light', 'lanterns-threads',
    `the difference of two convergence angles, I·ΔZ/(Z(Z + ΔZ)) exactly (${f2(V.DISP1.exactArcmin)} arcmin at 1 m), I·ΔZ/Z² approximately`, 'two lanterns 6.5 cm apart casting threads to a near and a far pin; the threads meet at angles that differ',
    'c15.lanterns-threads', 'A note that real eyes converge and the formula holds near the fixation point only.'),
  part('the disparity filter', 'bead', 'glass', 'line-of-sight',
    'line-of-sight inhibition: a match loses to any stronger match sharing its left or its right position', 'glass beads at thread crossings; on each thread the heaviest bead stays and the lighter roll off',
    'c15.line-of-sight', 'Two equal beads on one thread both stay; caption: the filter encourages, not enforces, uniqueness.'),
  part('the Monocular-Binocular Interface', 'chalk', 'chalk', 'chalk-line',
    'a monocular boundary added to every depth plane along its line of sight, at x − d/2 for the left eye', 'a chalk line thrown through a stack of glass plates, landing on every plate, wiped where a stronger line crosses its ray',
    'c15.chalk-line', 'A copy with no competitor stays on every plate, shown in green, and the caption notes it is useful only where it closes an outline.'),
  part('size-disparity correlation', 'sand', 'sand', 'merge-or-not',
    'two Gaussians of width σ at ±D/2 sum to one summit iff D ≤ 2σ: large scales fuse, small scales rival', 'sand poured from two funnels: wide funnels build one hill, narrow funnels two',
    'c15.merge-or-not', 'The overlay shows that sand cones differ from Gaussians; the threshold quoted is for Gaussians.'),
  part('binocular rivalry', 'fire', 'fire', 'rivalry',
    'two groupings competing through habituative gates dz/dt = ε(1 − z) − λSz: the winner tires and the rested one takes over', 'two hearths, vertical and horizontal logs, sharing one chimney\'s draught; the brighter burns down and the other flares',
    'c15.rivalry', 'Caption: fire here stands for invisible boundaries; what is seen is the surface filled behind the winning hearth, and fuel recovers, unlike wood.'),
]);
