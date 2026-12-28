/**
 * Film c21 of Conscious Mind, Resonant Brain (book cmrb), "Learning maps to navigate space": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c21) and coverage/s6.json; narration in our own
 * words from phase3/ch16.md. Every number is computed in ./c21-values.js from js/core/cmrb (grid, c21-space, art).
 *
 *   meadow          a traveller without a map wears paths: a walk as turns and runs (ch16.A.1-A.3)
 *   lanterns-field  lanterns over a dark field: place cells and the questions left open (ch16.B.1-B.3)
 *   honeycomb       honeycomb under sand: grid cells, phases and a gradient of scales (ch16.C.1-C.3)
 *   ring-track      a bead on a ring driven by a belt: stripe cells integrate velocity (ch16.H.1-H.3)
 *   crossed-fences  two picket fences crossed: cos θ = n/m derived, θ = 60°, the lattice 2s/√3 (ch16.G.1-G.3)
 *   cogs            three cogs on a road: place fields at the least common multiple (ch16.J.1-J.3)
 *   surveyor        a surveyor checks stakes against the plan: ART stabilises the map (ch16.O.1-O.3)
 *   your-fences     the hold: turn the fence yourself; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, phoned } from './c21-kit.js';
import * as V from './c21-values.js';

const { f0, f1, f2, f3, thousands } = V;
/**
 * What a phone shows per caption (c17-kit phonePlan): a frame name per caption ('o' is O, 's' is S, or another named frame of the
 * entry); each frame is [look, span] and arrives 0.8 s after its caption starts, so the view moves between captions.
 */
export const PHONE = {
  'lanterns-field': { O: [[0, -0.6, -2.4], 5.0], plan: ['o', 'o', 'o', 'o', 'o', 'o'] },
  honeycomb: { O: [[-1.7, -1.0, -3.2], 6.3], S: [[1.8, -1.0, -3.2], 6.3], plan: ['o', 'o', 'o', 's', 's', 's'] },
  'ring-track': { O: [[-3.0, -0.8, -1.4], 4.0], S: [[-1.6, -0.8, -2.4], 6.0], L: [[3.35, -1.0, -2.6], 4.0], plan: ['o', 'o', 's', 'L', 'L', 'L', 'L'] },
  'crossed-fences': { O: [[-1.9, -1.2, -1.6], 5.4], S: [[3.3, -0.6, -2.4], 5.0], plan: ['o', 'o', 'o', 's', 's', 's', 'o', 's'] },
  cogs: { O: [[-3.1, -1.2, -0.4], 5.6], S: [[2.4, -0.9, -1.6], 5.4], plan: ['o', 'o', 's', 's', 's', 's', 's'] },
  surveyor: { O: [[-2.6, -1.2, -0.4], 4.2], S: [[2.3, -0.9, -1.6], 5.6], plan: ['o', 's', 's', 'o', 's', 's', 's'] },
  'your-fences': { O: [[-0.15, -1.0, -2.2], 6.3], plan: ['o', 'o', 'o', 'o', 'o'] },
  meadow: { O: [[-1.6, -1.0, -1.5], 6.0], S: [[-3.0, -0.9, -2.6], 5.0], m: [[3.0, -0.9, -2.6], 4.6], plan: ['o', 's', 's', 'm', 'm', 'm'] },
};
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => phoned({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) }, PHONE[s.id])) });
const SH = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }];
export const shots = (n) => SH.slice(0, n);
const TOPCAM = (t, dz = 0) => cam(t, [0.0, 4.4, 7.6 + dz], [0, -1.0, -0.6], 10.5);

export const PLAY = Object.freeze(keyed({
  id: 'c21',
  title: 'Learning maps to navigate space',
  scenes: [
    {
      id: 'meadow', dur: 26, title: 'Paths worn into a meadow',
      beats: [
        { at: 0.4, say: 'Rats and birds navigated for ages before anyone drew a map.' },
        { at: 4.6, say: 'Euclid, around 300 BC; then Gauss, Bolyai, Lobachevsky drop the parallel postulate.' },
        { at: 8.8, say: 'Riemann, 1854; Einstein used his geometry for curved space-time in 1916.' },
        { at: 13.0, say: `Our loop: runs of ${V.MOVES.map((m) => f0(m.d)).join(', ')} cm, joined by turns.` },
        { at: 17.2, say: `Adding the turns and runs brings the walker home: off by ${f3(V.CLOSE)} cm.` },
        { at: 21.4, say: 'Seeing already uses non-Euclidean boundaries and surfaces; so may this map.' },
      ],
      camera: [TOPCAM(0, 0.6), TOPCAM(13), TOPCAM(26, 0.4)],
      shots: shots(6),
      model: { text: 'our loop of five points (cm); turns and runs computed from it', up: 0.86 },
    },
    {
      id: 'lanterns-field', dur: 26, title: 'Lanterns over a dark field',
      beats: [
        { at: 0.4, say: 'Tolman, 1948: rats learn where the goal is, not just the turns.' },
        { at: 4.6, say: 'O\'Keefe and Dostrovsky, 1971: a hippocampal cell fires in one place.', concept: 'place cells' },
        { at: 8.8, say: 'Wilson and McNaughton, 1993: 18 fields at once; the crowd says where.' },
        { at: 13.0, say: 'Is the map a mechanism, or a description? In what sense cognitive?' },
        { at: 17.2, say: 'How do fields arise, and how do small cells stand for large spaces?' },
        { at: 21.4, say: 'Gaussian fields placed by hand skip the step: who hangs the lanterns?' },
      ],
      camera: [cam(1.6, [0.0, 3.0, 8.6], [0, -0.6, -0.4], 10.5), cam(13, [0.3, 2.4, 8.2], [0.2, -0.5, -0.4], 10.5), cam(26, [0.0, 2.6, 8.8], [0, -0.4, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'our seven fields along one walk; the dates are the book\'s', up: 0.86 },
    },
    {
      id: 'honeycomb', dur: 28, title: 'Honeycomb under the sand',
      beats: [
        { at: 0.4, say: 'Hafting and colleagues, 2005: a grid cell fires at many places.', concept: 'grid cells' },
        { at: 4.6, say: 'The places sit on a triangular lattice: six equal neighbours, hence hexagonal.' },
        { at: 8.8, say: 'Neighbouring cells share spacing and orientation but differ in phase.' },
        { at: 13.0, say: 'Deeper in MEC the tiles grow: spacing and field size rise ventrally.' },
        { at: 17.2, say: 'Most place cells have one field; large spaces bring several.' },
        { at: 21.4, say: 'Several periods together stay unambiguous far beyond any single one.' },
      ],
      camera: [TOPCAM(1.6, 0.6), TOPCAM(14), TOPCAM(28, 0.3)],
      shots: shots(6),
      model: { text: 'lattices of stripe spacing 20 and 35 cm; the phases are ours', right: 0.75, up: 0.86 },
    },
    {
      id: 'ring-track', dur: 30, title: 'A bead on a ring',
      beats: [
        { at: 0.4, say: 'To know how far it went, a cell integrates velocity, then resets.', concept: 'stripe cells' },
        { at: 4.6, say: 'A ring attractor: one bump of activity carried round a closed chain.' },
        { at: 8.8, say: 'dφ/dt = v·cos(h − θ)/l: only motion along θ turns the ring.' },
        { at: 13.0, say: `Walking along θ for 80 cm: the bead laps ${f2(V.LEG_LAPS[0])} times.` },
        { at: 17.2, say: `Walking across θ: ${f2(V.LEG_LAPS[1])} laps. The bump holds its place.` },
        { at: 21.4, say: `At 45°, cos 45° of the speed: ${f2(V.LEG_LAPS[2])} laps.` },
        { at: 25.6, say: 'Each cell fires on parallel stripes l apart: a stripe cell.' },
      ],
      camera: [cam(1.6, [0.0, 3.4, 8.4], [0, -0.6, -0.5], 10.5), cam(15, [0.3, 3.8, 8.0], [0.3, -0.7, -0.5], 10.5), cam(30, [0.0, 4.0, 8.2], [0, -0.8, -0.5], 10.5)],
      shots: shots(7),
      model: { text: 'our walk: 20 cm/s along 0°, 90°, 45°; ring period l = 20 cm', up: 0.86 },
    },
    {
      id: 'crossed-fences', dur: 34, title: 'Two picket fences crossed',
      beats: [
        { at: 0.4, say: 'Two stripe cells of period l, directions 0 and θ. When do both fire?', concept: 'why hexagons' },
        { at: 4.6, say: 'Step 1: a run d₀ along 0 projects to d(θ) = d₀ cos θ.' },
        { at: 8.8, say: 'Step 2: one fires at d(θ) = n·l, the other at d₀ = m·l.' },
        { at: 13.0, say: 'Step 3: so n·l = m·l·cos θ; cancel l: cos θ = n/m.' },
        { at: 17.2, say: `Step 4: smallest pair 1/2 gives θ = ${f0(V.MOST.thetaDeg)}°: every second picket.` },
        { at: 21.4, say: `n = 4, m = 5 gives θ = ${f2(V.THETA45)}°: only every fifth picket.` },
        { at: 25.6, say: `A third fence at 120°: all three meet ${V.TRIPLE60.count} times in the box.` },
        { at: 29.8, say: `A triangular lattice of spacing 2s/√3: ${f2(V.HS1)} cm when s = 20.` },
      ],
      camera: [TOPCAM(1.6, 0.4), TOPCAM(17), TOPCAM(34, 0.2)],
      shots: shots(8),
      model: { text: 'the book\'s eqs 1-4; box 100 cm, stripe spacing 20 cm', up: 0.86 },
    },
    {
      id: 'cogs', dur: 28, title: 'Three cogs on a long road',
      beats: [
        { at: 0.4, say: 'One period is ambiguous: positions x and x + l look alike.', concept: 'least common multiple' },
        { at: 4.6, say: 'Three cogs of 41, 53 and 59 teeth chalk the road each turn.' },
        { at: 8.8, say: `Counted centimetre by centimetre, all three marks first meet at ${thousands(V.FIRST)} cm.` },
        { at: 13.0, say: `All prime: LCM = 41·53·59 = ${thousands(V.PP.cm)} cm, ${f2(V.PP.km)} km.` },
        { at: 17.2, say: `Shared factors shrink it: 40, 50 and 60 meet at only ${V.PP_SHARED.cm} cm.` },
        { at: 21.4, say: 'Where do several grid scales come from? A gradient of rates: spectral spacing.', concept: 'spectral spacing' },
        { at: 25.0, say: 'A second map learns its place fields from those grids.' },
      ],
      camera: [cam(1.6, [0.0, 3.6, 8.0], [0, -1.0, -0.2], 10.5), cam(14, [0.4, 3.8, 7.8], [0.2, -1.0, -0.2], 10.5), cam(28, [0.0, 3.8, 8.2], [0, -1.0, -0.2], 10.5)],
      shots: shots(7),
      model: { text: 'the book\'s scales 41, 53, 59 cm; 40, 50, 60 is our comparison', up: 0.86 },
    },
    {
      id: 'surveyor', dur: 30, title: 'Stakes checked against a plan',
      beats: [
        { at: 0.4, say: 'Place fields form in minutes and last months; maps alone would drift.', concept: 'ART spatial categories' },
        { at: 4.6, say: 'ART: place cells send their plan back down to the grid cells.' },
        { at: 8.8, say: `A1 draws the plan; A2 fits wholly; A3 matches ${f3(V.A3_MATCH)} ≥ ρ = ${f2(V.RHO)}.` },
        { at: 13.0, say: 'Matched stakes are hammered firmer, the stray one pulled: resonance, in gamma.' },
        { at: 17.2, say: `A new room matches ${f3(V.B1_MATCH)}: beta, reset, and a new plan.` },
        { at: 21.4, say: 'Septal acetylcholine and theta keep the grids sharp; silence them and grids blur.', concept: 'theta and acetylcholine' },
        { at: 25.6, say: 'SOVEREIGN steers by such maps, as turns and runs toward goals.', concept: 'SOVEREIGN' },
      ],
      camera: [cam(1.6, [0.0, 3.0, 8.6], [0, -0.6, -0.4], 10.5), cam(15, [0.3, 3.2, 8.2], [0.2, -0.6, -0.4], 10.5), cam(30, [0.0, 3.0, 8.8], [0, -0.5, -0.4], 10.5)],
      shots: shots(7),
      model: { text: 'our twelve stakes and vigilance ρ = 0.7', up: 0.86 },
    },
    {
      id: 'your-fences', dur: 22, title: 'Turn the fence yourself',
      beats: [
        { at: 0.4, say: 'Your fences: turn fence B and count where its pickets line up.' },
        { at: 4.4, say: 'Find the angle with the most crossings, then add the third fence.' },
        { at: 8.4, say: 'The slate counts crossings on a walk and triple meetings in the box.' },
        { at: 13.4, say: 'Figure: so hexagons are just the commonest meeting of moving stripes?' },
        { at: 16.6, say: 'Ground: commonest and strongest, picked by competition. Next: a universal developmental code.' },
      ],
      camera: [TOPCAM(1.6, 0.4), TOPCAM(22, 0.4)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 13.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our pickets: 60 along the walk, thickness 0.05 of a period', up: 0.86 },
      hold: { at: 11.2, id: 'fences' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, grid cell, place cell and least common multiple (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Grid_cell',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The derivation cos θ = n/m, the lattice counts and the LCM are the book\'s, recomputed; walks, stakes, rates and noise are ours, computed by js/core/cmrb (grid, c21-space, art) and labelled on screen.',
});

export const CAST = Object.freeze([
  part('grid fields', 'honeycomb', 'wax', 'honeycomb',
    'grid fields', 'honeycomb tiles under a floor of sand',
    'c21.honeycomb', 'No builder laid these tiles; the next scenes show them learned from walking.'),
  part('stripe cells as ring attractors', 'bead', 'glass', 'ring-track',
    'stripe cells as ring attractors', 'a bead on a circular track driven by a belt',
    'c21.ring-track', 'A bead has inertia and would coast; the bump moves only while velocity drives it, by asymmetric inhibition.'),
  part('why hexagons', 'fence', 'wood', 'crossed-fences',
    'why hexagons', 'two picket fences crossed at an angle',
    'c21.crossed-fences', 'Fences are static; real stripe cells fire because the integrated displacement crosses a multiple of l.'),
  part('place cells at the LCM of grid scales', 'cog', 'iron', 'cogs',
    'place cells at the LCM of grid scales', 'three cog wheels marking a long road',
    'c21.cogs', 'Place cells use two-dimensional grids with noisy scales; this road is the exact one-dimensional case.'),
  part('ART spatial categories', 'surveyor\'s stake', 'wood', 'surveyor',
    'ART spatial categories', 'a surveyor checking stakes against a master plan',
    'c21.surveyor', 'Nobody draws the plan; it is the place cell categories themselves feeding back.'),
]);
