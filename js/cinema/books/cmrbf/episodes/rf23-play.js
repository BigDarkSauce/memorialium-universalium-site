/**
 * Film rf23 of the CMRB foundations (book cmrbf), "Visual pathways, maps and the laminar cortex": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf23) and coverage/s6.json; the narration is
 * in our own words from the station's synthesis. Every number in a caption is computed (./rf23-values.js) from the waterworks,
 * horn, sheet, tiles or panel its scene draws. Captions stand 3.4 s apart (rf21's grid).
 *
 *   canals    retina, optic nerve, chiasm, LGN (a tenth of its input from the eye), radiation, V1                    (ch23.A.1)
 *   crossing  the crossing rule derived; the eight cases, quadrant by eye: hemisphere and bank                       (A.2)
 *   cuts      three cuts read off the eight routes: one eye blind, bitemporal, left homonymous; why stereo        (A.2)
 *   streams   What (V2, V4, IT) and Where (MT, MST, parietal); double dissociation; complementary                 (A.3)
 *   sheet     retinotopy; M = 8/(1 + E/0.75): 8.000 … 0.147; 26.96 times the retina's 0.297; crowding 0.375 … 5.375 (B.1)
 *   integral  u = ∫ M dE = 6 ln(1 + E/0.75): 5.08, 12.22, 15.98, 23.97 mm; trapezoid 15.98; doublings toward 4.16 mm (B.2)
 *   logpolar  (ln r, θ): 0.693, 1.386, θ 1.571; scaling and turning become shifts; expansion becomes uniform flow; ln 0 (B.3)
 *   needles   simple cells; cosᵏ θ (our model): 45.0, 32.8, 23.5, 16.7°; 2, 3, 4, 6 cells to cover                  (C.1)
 *   complex   simple cells rectify: 0.90 and 0.00; the complex cell's sum, proved case by case: 0.90 both        (C.2)
 *   columns   orientation columns, pinwheels, ocular dominance stripes; a millimetre is 0.125, 1.792, 6.792°     (C.3)
 *   layers    the bridge: six layers, the modulatory on-centre, attention's crossover, growing fields (the two dives)
 *   coda      Figure and Ground; next station; the cmrb stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd } from './rf06-play.js';
import { frameWeights as fwBy, gateLabelsBy as glBy } from './rf20-play.js';
import * as V from './rf23-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const WORKS = fr([-2.45, -1.75, 0.0], 6.7); const HORN = fr([-3.75, -0.75, 0.0], 3.9); const LOGF = fr([-3.7, -0.8, -0.1], 3.9);
const TILES = fr([-3.75, -0.75, 0.0], 4.0); const PANEL = fr([-3.9, -0.55, -0.2], 3.8); const MILL = fr([-4.0, -0.75, 0.0], 3.9);
const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({
  canals: { o: WORKS, p: BOARD }, crossing: { o: WORKS, p: BOARD }, cuts: { o: WORKS, p: BOARD }, streams: { o: WORKS, p: BOARD },
  sheet: { o: HORN, p: BOARD }, integral: { o: HORN, p: BOARD }, logpolar: { o: LOGF, p: BOARD }, needles: { o: TILES, p: BOARD },
  complex: { o: TILES, p: BOARD }, columns: { o: PANEL, p: BOARD }, layers: { o: MILL, p: BOARD }, coda: { o: WORKS },
});
export const PAT = Object.freeze({
  canals: 'ooooo', crossing: 'oooooo', cuts: 'ooooo', streams: 'ooooo', sheet: 'oppoop', integral: 'osspop',
  logpolar: 'opopo', needles: 'oopop', complex: 'opsoo', columns: 'ooopp', layers: 'ooooo', coda: 'oooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const frameWeights = (sc) => fwBy(sc, OBJ[sc.id], PAT[sc.id]);
/** Labels follow the phone's frame, except the waterworks' names, which stand on the waterworks in every frame (it has no board). */
const WORKS_SCENES = new Set(['canals', 'crossing', 'cuts', 'streams', 'coda']);
export const gateLabels = (sets, play) => { const g = glBy(sets, play, OBJ, PAT); return Object.fromEntries(Object.entries(g).map(([id, st]) => [id, WORKS_SCENES.has(id) ? sets[id] : st])); };

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
/** Closer than rf21's and rf22's: the objects about a third larger, filling the lower two thirds of a desktop frame. */
const level = (dur) => [at(0, [-0.45, 1.5, 8.4], [-0.35, -0.85, 0], 10.9), at(dur, [-0.25, 1.6, 8.2], [-0.35, -0.85, 0], 10.9)];
/** From higher up, for the waterworks laid on the floor. */
export const high = (dur) => [at(0, [-0.5, 6.0, 6.1], [-0.45, -1.5, -0.1], 10.9), at(dur, [-0.35, 6.1, 5.95], [-0.45, -1.5, -0.1], 10.9)];
/** The coda: the waterworks alone, centred. */
const codaCam = (dur) => [at(0, [-2.4, 5.6, 5.4], [-2.4, -1.6, -0.1], 8.2), at(dur, [-2.3, 5.7, 5.3], [-2.4, -1.6, -0.1], 8.2)];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); const cam = o.camera === 'high' ? high(o.dur) : o.camera === 'coda' ? codaCam(o.dur) : o.camera ?? level(o.dur); return { ...o, shots: shotsOf(o.beats), camera: cam }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const MG = V.MAG; const DS = V.DIST; const LP = V.LOGP; const TU = V.TUNE; const PO = V.POL; const HY = V.HYPER;

export const PLAY = Object.freeze(keyed({
  id: 'rf23',
  title: 'Visual pathways, maps and the laminar cortex',
  scenes: [
    sc({ id: 'canals', title: 'Two pools and their canals', camera: 'high', model: 'anatomy from open sources; the waterworks are our picture', beats: [
      B('Each eye sends about a million fibres back: the optic nerve.'),
      B('The two nerves meet under the brain\'s front at the optic chiasm.', 'optic chiasm'),
      B('Most fibres end in the LGN, a six-layered relay in the thalamus.', 'LGN'),
      B('About a tenth of its input comes from the eye; much returns from cortex.', 'feedback'),
      B('From the LGN fibres fan back to V1, at the back of the head.', 'V1'),
    ] }),
    sc({ id: 'crossing', title: 'Half of each pool crosses', camera: 'high', model: 'the crossing rule is anatomy; the eight cases are derived', beats: [
      B('The lens inverts: the left field falls on each retina\'s right half.'),
      B('For the left eye that right half is nasal; for the right eye, temporal.'),
      B('The rule: nasal fibres cross at the chiasm; temporal fibres stay.'),
      B('So the left field reaches the right hemisphere from both eyes.'),
      B('Inverted too: the upper field lands on the lower calcarine bank.'),
      B(`All ${V.CROSS.n} cases, quadrant by eye: hemisphere and bank opposite the field.`),
    ] }),
    sc({ id: 'cuts', title: 'Three cuts', camera: 'high', model: 'the field losses are read off the eight derived routes', beats: [
      B(`Cut the left optic nerve: its ${V.CUTS['left nerve'].n} routes go; that eye is blind.`),
      B(`Cut the chiasm\'s middle: the ${V.CUTS.chiasm.n} crossing routes go.`),
      B('Each eye loses its outer field: a bitemporal hemianopia.'),
      B(`Cut the right tract: ${V.CUTS['right tract'].n} routes, the left field of both eyes.`),
      B('One point seen by both eyes meets in one hemisphere: stereo needs that.'),
    ] }),
    sc({ id: 'streams', title: 'Two canals out', camera: 'high', model: 'the streams are anatomy and lesion studies; the canals are our picture', beats: [
      B('The What stream runs from V1 through V2 and V4 to inferotemporal cortex.', 'What and Where streams'),
      B('The Where stream runs through MT and MST to parietal cortex: motion, place.'),
      B('A cup is a cup anywhere; grasping it needs exactly where.'),
      B('One lesion spares the other\'s task, and the reverse: a double dissociation.'),
      B('Water flows one way; cortical paths run both ways, and the streams talk.'),
    ] }),
    sc({ id: 'sheet', title: 'A horn and a sheet', model: 'our map: M = 8/(1 + E/0.75); a human fit is larger', beats: [
      B('V1 is a map: neighbouring points of the field land on neighbouring cortex.', 'retinotopy'),
      B('Magnification M: millimetres of cortex given to one degree of field.', 'cortical magnification'),
      B(`Our map M = 8/(1 + E/0.75): ${MG.M[0]}, ${MG.M[1]}, ${MG.M[2]}, ${MG.M[3]} mm a degree.`),
      B(`Our map's 8 mm a degree: ${MG.fovea} times the human retina's ${MG.retina}.`),
      B('Foveal ganglion cells get 3 to 6 times more cortex each (in monkeys).'),
      B(`Our map's 3 mm crowding gap gives about ${MG.crowd[0]}° to ${MG.crowd[2]}°, locally.`),
    ] }),
    sc({ id: 'integral', title: 'Height on the horn', model: 'our map: 8 mm a degree at the fovea, halved at 0.75°', beats: [
      B('Distance from the fovea\'s place on cortex: add M dE, an integral.'),
      B('Put v = 1 + e/0.75, so de = 0.75 dv.'),
      B('Then ∫ 8 dv/v = 6 ln v, from 1 to 1 + E/0.75.'),
      B(`u = 6 ln(1 + E/0.75): ${DS.u[0]}, ${DS.u[1]}, ${DS.u[2]}, ${DS.u[3]} mm.`),
      B(`A trapezoid sum of 10000 steps to 10° gives ${DS.trap} mm too.`),
      B(`Far out each doubling takes nearly ${DS.limit} mm: a logarithmic map.`),
    ] }),
    sc({ id: 'logpolar', title: 'Ratios become steps', model: 'the pure map (ln r, θ), the far limit of ours', beats: [
      B('Write a point as distance r, angle θ; send it to (ln r, θ).', 'log-polar map'),
      B(`(2, 0) goes to ${LP.rho[0]}, (4, 0) to ${LP.rho[1]}: doubling shifts by ln 2.`),
      B(`Turn (2, 0) a right angle to (0, 2): θ shifts by ${LP.half}.`),
      B(`Expansion dz/dt = 0.5 z becomes the same flow ${LP.flow[0]} everywhere.`),
      B('ln 0 has no image; our map\'s ln(1 + E/0.75) stays finite.'),
    ] }),
    sc({ id: 'needles', title: 'Needles on tiles', model: 'our tuning model: response cosᵏ θ', beats: [
      B('Most V1 cells answer a bar best at one orientation: simple cells.', 'simple cell'),
      B('Our model: response cosᵏ θ, θ measured from the preferred angle.', 'orientation tuning'),
      B(`Half height where cos θ = 2^(−1/k): k = 8 gives ${TU.h[2]}°.`),
      B(`Sharper tuning needs more cells to cover: ${TU.cells.join(', ')}.`),
      B('A needle turns to a field; a cell does not turn, it fires.'),
    ] }),
    sc({ id: 'complex', title: 'An edge and its reverse', model: 'Grossberg\'s boundary cells, our threshold Γ = 0.1', beats: [
      B('A simple cell is half-wave rectified: max(s − 0.1, 0).'),
      B(`Light-dark edge, s = 1: ${PO.on}; reversed, s = −1: ${PO.off}.`),
      B('A complex cell adds both: max(s − Γ, 0) + max(−s − Γ, 0).', 'complex cell'),
      B(`Case by case that is max(|s| − Γ, 0): ${PO.cPos} for both edges.`),
      B('Boundaries lose the sign; simple cells keep it for surfaces (c05, c06).'),
    ] }),
    sc({ id: 'columns', title: 'A panel of pinwheels', model: 'column sizes from open sources; our map M', beats: [
      B('Cells stacked down through V1 share an orientation: an orientation column.'),
      B('Across the sheet orientation turns round pinwheel centres.'),
      B('In monkeys, stripes about half a millimetre wide alternate between the eyes.'),
      B('A hypercolumn, about a millimetre, holds every orientation for both eyes.', 'hypercolumn'),
      B(`One millimetre spans about ${HY.deg[0]}°, ${HY.deg[1]}°, ${HY.deg[2]}° at 0, 10, 40°: 1/M.`),
    ] }),
    sc({ id: 'layers', title: 'From maps to wiring', model: 'layers from open sources; the mill is our picture', beats: [
      B('Cortex is six layers deep; LGN fibres land mostly in layers 4 and 6.', 'six layers'),
      B('Layer 6 feeds layer 4 excitation nearly balanced by inhibition.', 'modulatory on-centre'),
      B('Alone it primes and cannot fire; attention turns from help to harm.', 'attention crossover'),
      B('Fields grow stage by stage, and every forward path has one back.', 'receptive field growth'),
      B('Two dives: a mill of six floors, and fields that grow.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', camera: 'coda', beats: [
      B('Figure: cortex holds a picture. Ground: it holds maps, laid out by geometry.'),
      B('Torn at a crossing, stretched by a logarithm, read by needles, primed from above.'),
      B('Next: rf24, two eyes and depth.'),
      B('Prepares c05, c07, c10, c12, c13 and c14.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Visual pathways, maps and orientation in our own words: the crossing rule derived over its eight cases and the field losses read off it, cortical magnification and the distance along cortex as an integral, the log-polar map, cosᵏ tuning, half-wave and full-wave rectification, hypercolumns, worked from our own synthesis; Neuroscience Online (UTHealth), chapter 15, Visual Processing: Cortical Pathways (open), for nasal fibres crossing, the bitemporal hemianopia of a chiasm lesion, the upper field reaching the lower bank of the calcarine fissure, and the six LGN layers; D. Heeger, Perception lecture notes, LGN and V1 (NYU, open), for only about a tenth of LGN input coming from the retina, simple cells built from aligned LGN fields, responses falling to nothing some 40° from the preferred orientation and a hypercolumn about a millimetre square; Polimeni, Balasubramanian and Schwartz (2006), Vision Research (open on PubMed Central), for the macaque map w = k log(z + a), k = 8.72 mm, a = 0.72 to 0.75° (about 12 mm a degree at the fovea); Duncan and Boynton (2003), Neuron (open), for human V1, 1/M = 0.065E + 0.054 (about 18.5 mm a degree at the fovea); Azzopardi and Cowey (1993), Nature (abstract on PubMed), for macaque ganglion cells near the fovea getting 3.3 to 5.9 times more striate cortex than peripheral ones; Pelli (2008), Current Opinion in Neurobiology (open on PubMed Central), for crowding\'s critical spacing of at least 6 mm radially in human V1; Horton and Hoyt (1991), Archives of Ophthalmology (abstract on PubMed), for the human map\'s large central magnification; Wikipedia (CC BY-SA 4.0), Optic chiasm, Cortical magnification, Two-streams hypothesis, Orientation column; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Sluice (a plate sliding up and down in a frame) and Navigable aqueduct (a trough on masonry piers carrying one waterway over another)',
  href: 'https://nba.uth.tmc.edu/neuroscience/m/s2/chapter15.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores cortex.js and rf23-film.js and the cmrb cores attention.js, heading.js and boundary.js, from the waterworks, horn, sheet, tiles or panel the scene draws. Measured, not ours: the pathway anatomy, the share of LGN input from the eye, the column sizes (the half-millimetre stripes are macaque values), the foveal excess of cortex per ganglion cell (macaque). Ours: the map constants M₀ = 8 mm a degree and E₂ = 0.75° (the book\'s model\'s; E₂ matches the macaque fit, but 8 mm a degree is below both the macaque fit, about 12, and the human fit, about 18.5, so the 26.96 ratio to the human eye\'s 0.297 mm a degree is our model\'s, not an anatomical ratio), the 3 mm crowding distance (it gives Bouma\'s half because 3/(8 × 0.75) = 0.5 on our map; Pelli\'s 6 mm is the same law on a human map whose M₀E₂ is about 14.8 mm, against our 6), the tuning exponents, the threshold Γ = 0.1. The crowding spacings and the degrees a millimetre spans are local estimates 3/M and 1/M; the integral outward from the fovea and from 10° gives 0.487° and 6.974°, and 0.136°, 1.950°, 7.390° for a millimetre. The waterworks, horn, sheet, needles and panel are pictures and analogies, not anatomy: no approved three-dimensional model of cortex exists yet, so the film draws none; their breaks are said on screen.',
});

export const CAST = Object.freeze([
  part('the pathways', 'canal', 'water', 'canals',
    'water from each pool runs down four stone channels to two sluice gates and two reservoirs, coloured by the half of the visual field it carries (gold the left field, blue the right); brass return pipes carry water back from each reservoir to its gates, as the LGN hears more from cortex than from the eye', 'two round stone pools seen from above, four stone-walled channels with coloured strips lying in them, sluice gates, two round reservoirs, brass return pipes',
    'rf23.canals', 'Water flows one way down a canal; almost every cortical pathway runs both ways, so return pipes are added, and still the streams talk to each other as canals never do.'),
  part('the crossing at the chiasm', 'aqueduct', 'stone', 'crossing',
    'the outer channels run straight, the inner two cross, the right eye\'s carried over the left eye\'s on a trough and piers; the right reservoir fills with gold alone, the left field from both eyes, and the left with blue alone', 'an aqueduct trough on two stone piers over the other channel',
    'rf23.crossing', 'Fibres pass through one another at the chiasm without a bridge; the trough above the other channel only keeps the two streams apart for the eye.'),
  part('the map', 'rubber sheet', 'ink', 'sheet',
    'each ring of the horn stands as high as the distance along cortex it represents, and the sheet laid flat shows the same rings as straight ink lines at 5.08, 12.22, 15.98 and 23.97 mm', 'a glass horn whose ring at eccentricity E has radius E and height u(E); a rubber sheet clamped upright; an inkwell',
    'rf23.sheet', 'The real map is split between two hemispheres with a seam along the vertical meridian, which one sheet cannot show; and at its very centre the pure logarithm has no image.'),
  part('the logarithmic stretching', 'funnel', 'glass', 'integral',
    'the horn\'s wall climbs steeply near its foot and flattens at its rim: the climb from one ring to the next is the cortex the step takes, the integral of M, and each doubling of the radius far out climbs the same 4.16 mm', 'a glass horn on a stone foot, rings painted at 1, 5, 10 and 40°',
    'rf23.integral', 'A horn of glass has a wall; cortex is a sheet with no inside, and the horn\'s height is only our way to stand the integral up.'),
  part('orientation', 'compass needle', 'brass', 'needles',
    'each needle points along its tile\'s preferred angle; the wax in the tube below it stands at cosᵏ of the angle between the needle and the bar of light', 'a stone wall of upright tiles with brass needles, a slate with a bar of light, glass tubes of wax',
    'rf23.needles', 'A needle turns to a field; a cell does not turn, it fires: the needles stand still and the wax shows the firing, our cosᵏ model.'),
  part('polarity and its loss', 'tile', 'stone', 'complex',
    'a half-light, half-dark tile flips; the painted needle\'s tube empties while the complex tube stays at 0.90', 'an edge tile, two painted needles and a third tube for their sum',
    'rf23.complex', 'Real complex cells also pool over position, not only sign; the sum of two rectified cells is the simplest model.'),
]);
