/**
 * Deep dive rf22d2 of the CMRB foundations (book cmrbf), "A broken picture" (plan section 4, rf22 dive 2; coverage/s6.json
 * ch22.E.1-E.3), branching from rf22's scene `holes`. A leaded window of coloured glass with one pane missing, sunlight falling
 * through it onto the stone floor: the optic disc and the blind spot's size (window); why no hole is seen, and the break, a hole
 * that travels with the eye (fill); veins in front of the receptors whose fixed shadows fade (veins); an eye that jumps three
 * times a second (jumps). Sizes, counts and timings are external, from open sources; the fade's speed is our illustration.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, WN, leaded, floorPicture, sunRays, paneAt } from './rf22-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T4, T5, T6 } from './rf22-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab } from './rf22-sets.js';
import * as V from './rf22-values.js';

export { PROOFS } from './rf22-rigor.js';
const E = V.E; const fmt = V.fmt; const BR = V.BROKEN;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const WIN = fr([-3.85, -0.65, 0.2], 3.95); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ window: { o: WIN, p: BOARD }, fill: { o: WIN }, veins: { o: WIN }, jumps: { o: WIN, p: BOARD } });
export const PAT = Object.freeze({ window: 'oospo', fill: 'oosoo', veins: 'osooo', jumps: 'oopoo' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [{ at: 0, pos: [-0.2, 1.7, 9.25], look: [-0.08, -0.95, 0], span: 11.5 }, { at: dur, pos: [0.05, 1.8, 9.05], look: [-0.08, -0.95, 0], span: 11.5 }];
const sc = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = n === 6 ? 21 : n === 5 ? 17.6 : 14.8; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(kd({
  id: 'rf22d2',
  title: 'A broken picture',
  scenes: [
    sc({ id: 'window', title: 'A window with a pane missing', model: 'the optic disc and the blind spot\'s size are measured values', beats: [
      B('The retina\'s output fibres cross its surface and leave together at the optic disc.', 'optic disc'),
      B('No receptors fit there: a blind spot, about 15° from the fovea.', 'blind spot'),
      B(`About 5.5° by 7.5°: on a wall 1 m away, ${BR.w} by ${BR.h} cm.`),
      B(`The disc is about 1.76 mm: at ${V.ANGLE.mmdeg} mm a degree, ${BR.disc}°.`),
      B('Two metres away, a whole face can vanish into it.'),
    ] }),
    sc({ id: 'fill', title: 'The hole fills in', model: 'filling-in is observed; the window is a picture', beats: [
      B('With one eye closed no black hole appears: nothing there reports dark.'),
      B('No receptors, so no off cells either: the patch is simply unrepresented.'),
      B('A line through it is seen whole; a pattern around it fills it.', 'filling-in'),
      B('In c05 and c06, boundaries complete and surfaces fill in everywhere.'),
      B('Unlike a window\'s hole, the blind spot travels with the eye.'),
    ] }),
    sc({ id: 'veins', title: 'Shadows that never move', model: 'vessel shadows and fading are observed; the fade\'s speed is our illustration', beats: [
      B('Light crosses ganglion cells, fibres and blood vessels before the receptors.', 'inverted retina'),
      B('The vessels\' shadows move with the eye, so they stay fixed on the retina.'),
      B('An image held fixed on the retina fades within seconds, in pieces.', 'Troxler fading'),
      B('Move the light, shining it in from the side: the tree of vessels appears.'),
      B('The raw image is holed and webbed: what we see is completed.'),
    ] }),
    sc({ id: 'jumps', title: 'A sun that jumps', model: 'rates and durations are measured; three of 40 ms a second is our round example', beats: [
      B('The eye jumps about three times a second: saccades.', 'saccade'),
      B('Fixations last some 200 to 300 ms; saccades some 20 to 50.', 'fixation'),
      B(`Three jumps of 40 ms: ${BR.flight} percent in flight; fixations last ${BR.fix} ms.`),
      B(`Over 16 waking hours that is ${BR.day} saccades a day.`),
      B('Motion keeps every edge changing; c10 and c13 build a steady world from jumps.'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------------------
const GONE = [2, 2];
const windowSet = set('wn', (l) => {
  const b = beatOf(l, T5); const gone = b >= 1 ? GONE : null;
  const W = Number(BR.w); const H = Number(BR.h);
  return [
    floor('wn-floor'), ...leaded('wn-w', gone), ...floorPicture('wn-fp', gone), sunRays('wn-sun', l),
    ...plotBoard('wn'), baseLine('wn-base'),
    ...(b <= 2 ? [curve('wn-tri', [[[0.08, 0.95], [0.92, 0.95 + W / 40], [0.92, 0.95 - W / 40], [0.08, 0.95]]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.01 }),
      curve('wn-ax', [[0.08, 0.95], [0.92, 0.95]], { straight: true, thick: 0.004 })]
      : [bars('wn-b', [5.5, Number(BR.disc)].map((v) => 0.2 * v), { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('wn-r0', b >= 2 ? `5.5° at 1 m: ${BR.w} cm; 7.5°: ${BR.h} cm` : b === 1 ? 'one pane missing: no light there' : 'every pane lets light through', 0),
    say('wn-r1', b >= 3 ? `disc ${BR.disc}° against the field\'s 5.5°` : 'the floor\'s picture: the retina\'s image', 1),
    ...slate('wn-pf', l, T5, [[0, 'fibres → optic disc → nerve'], [1, 'no receptors:  blind'], [2, 'w = 2d tan(θ/2)'], [2, `${BR.w} × ${BR.h} cm at 1 m`], [3, `1.76 ÷ ${V.ANGLE.mmdeg} = ${BR.disc}°`], [4, `at 2 m:  ${BR.w2} × ${BR.h2} cm`]], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('t', 'gold: 5.5° seen from 1 m (heights ×20)', l, 7.8, 10.2),
  boardLab('b', 'gold bars: field 5.5°, disc 5.93° by the reduced eye', l, 11.0, 17.0),
  objLab('h', 'the missing pane: the optic disc', [-3.85, TOP + 0.05, 1.5], l, 4.4, 10.2),
]);

/** How far the floor's hole has filled at moment l (0..1), and where the missing pane stands. */
export function fillAt(l) {
  const b = beatOf(l, T5);
  const fill = b <= 1 ? 0 : b <= 3 ? cl((l - T5[2] - 0.3) / 2.6, 0, 1) : 1;
  const c = b === 4 ? Math.min(2, Math.floor((l - T5[4]) / 1.1)) : 2; return { fill, gone: b === 4 ? [2 - c, 2] : GONE };
}
const fillSet = set('fl', (l) => {
  const b = beatOf(l, T5); const s = fillAt(l);
  return [
    floor('fl-floor'), ...leaded('fl-w', s.gone), ...floorPicture('fl-fp', s.gone, { fill: b === 4 ? 1 : s.fill }), sunRays('fl-sun', l),
    say('fl-r0', b === 4 ? 'the hole moves with the eye' : `filled ${fmt(100 * s.fill, 0)} percent from the edges`, 0),
    say('fl-r1', b >= 2 ? 'the picture runs across the gap' : 'no grain marks the hole as dark', 1),
    ...slate('fl-pf', l, T5, [[0, 'no signal ≠ a dark signal'], [1, 'no receptors, no off cells'], [2, 'lines continue across'], [3, 'boundaries complete;  surfaces fill'], [4, 'the hole moves with the eye']], { h: 0.14 }),
  ];
}, (l) => [objLab('brk', 'a window\'s hole stays; the blind spot moves', [-3.85, TOP + 0.05, 1.5], l, 14.4, 17.0, 'gold')]);

/** The vessels' fixed shadows on the floor: two lines, [x, z] along each. */
const VEIN_PATHS = [[[WN.X - 0.9, 0.35 - 0.315], [WN.X + 0.9, 0.35 + 0.315]].map(([x, z]) => [x, Math.min(WN.FZ1 - 0.05, Math.max(WN.FZ0 + 0.05, z))]), [[WN.X + 0.15, 0.2], [WN.X + 0.35, 1.2]]];
/** The shadow's contrast kept at moment l: full while fixed at first, fading over beats 1 and 2, back when the light moves. */
export function veinAt(l) {
  const b = beatOf(l, T5);
  if (b === 0) return { keep: 0, shift: 0 };
  if (b <= 2) return { keep: cl((l - T5[1] - 0.4) / 5.0, 0, 1), shift: 0 };
  if (b === 3) return { keep: 0, shift: 0.12 * Math.sin(3 * (l - T5[3])) };
  return { keep: 0.9, shift: 0 };
}
const veinsSet = set('vn', (l) => {
  const b = beatOf(l, T5); const s = veinAt(l); const sh = s.shift;
  return [
    floor('vn-floor'), ...leaded('vn-w', null),
    { id: 'vn-vessels', kind: 'tubes', material: 'root', channel: 3, tint: '#6a1d16', smooth: 'vessels bend smoothly', thick: 0.02, g: 120, float: 'vessels hung across the window\'s face on its frame', paths: [[[WN.X - 0.9, WN.Y0 + 0.3, WN.Z + 0.08], [WN.X, WN.Y0 + 0.75, WN.Z + 0.08], [WN.X + 0.9, WN.Y0 + 1.1, WN.Z + 0.08]], [[WN.X, WN.Y0 + 0.75, WN.Z + 0.08], [WN.X + 0.3, WN.Y0 + 1.4, WN.Z + 0.08], [WN.X + 0.2, WN.Y0 + 1.7, WN.Z + 0.08]]] },
    ...floorPicture('vn-fp', null, { shadow: VEIN_PATHS.map((path) => ({ path: path.map(([x, z]) => [x + sh, z]), alpha: 1 - s.keep })) }), sunRays('vn-sun', l, sh),
    say('vn-r0', b >= 3 ? 'the light moves: the shadows show' : `shadow kept at ${fmt(100 * (1 - s.keep), 0)} percent`, 0),
    say('vn-r1', b === 0 ? 'vessels lie in front of the floor' : b <= 2 ? 'fixed shadows fade' : 'a completed picture', 1),
    ...slate('vn-pf', l, T5, [[0, 'light → ganglia → vessels → cones'], [1, 'shadow fixed on the retina'], [2, 'fixed images fade in seconds'], [3, 'moved shadow:  the vessel tree'], [4, 'seeing completes, not reads']], { h: 0.14 }),
  ];
}, (l) => [objLab('f', 'our fade: drawn, not a measured rate', [-3.85, TOP + 0.05, 1.5], l, 7.8, 10.2, 'gold')]);

/** The sun's offset at moment l: it jumps to a new place every 1.1 s and holds there (a slowed saccade). */
export const jumpAt = (l) => { const k = Math.floor(l / 1.1); return 0.25 * Math.sin(2.3 * k); };
const jumpsSet = set('jp', (l) => {
  const b = beatOf(l, T5); const sx = jumpAt(l);
  const TX = (t) => 0.06 + t * 0.88; const seg = [0, 1, 2].map((k) => [[TX(k / 3), 0.9], [TX(k / 3 + 0.04), 0.9]]);
  return [
    floor('jp-floor'), ...leaded('jp-w', GONE), ...floorPicture('jp-fp', GONE, { shift: sx }), sunRays('jp-sun', l, sx),
    ...plotBoard('jp'), baseLine('jp-base'),
    curve('jp-line', [[TX(0), 0.9], [TX(1), 0.9]], { straight: true, material: 'chalk', thick: 0.006 }),
    curve('jp-fly', seg, { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.03 }),
    ...(b >= 2 ? [bars('jp-b', [Number(BR.flight) / 100, 1 - Number(BR.flight) / 100].map((v) => 1.4 * v), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a', base: PB.base + 0.0 })] : []),
    say('jp-r0', b >= 2 ? `${BR.flight}% in flight; fixations ${BR.fix} ms` : 'the sun jumps; the picture re-forms', 0),
    say('jp-r1', b >= 3 ? `${BR.day} a day` : 'slowed here: one jump a second', 1),
    ...slate('jp-pf', l, T5, [[0, 'about 3 saccades a second'], [1, 'fixations 200 to 300 ms'], [2, `3 × 0.04 = 0.${BR.flight}`], [2, `(1 − 0.12)/3 = ${BR.fix} ms`], [3, `3 × 3600 × 16 = ${BR.day}`], [4, 'moving keeps edges fresh']], { h: 0.14 }),
  ];
}, (l) => [
  boardLab('t', 'gold: one second, three flights of 40 ms', l, 1.0, 6.8),
  boardLab('b', 'gold bars: time in flight, time still', l, 7.8, 17.0),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The broken image in our own words: the optic disc and the blind spot\'s size on a wall, the inverted retina and its vessels, fading of fixed images, filling-in, and saccades and the share of time in flight, worked from our own synthesis; OpenStax, Anatomy and Physiology 2e, 14.1 Sensory Perception (open textbook), for the ganglion-cell axons crossing the retina to the optic disc leaving no photoreceptors there, light passing ganglion cells, bipolar cells and vessels before the photoreceptors, and the fovea free of vessels; Webvision (Kolb), Simple Anatomy of the Retina (open), for an optic disc about 2 by 1.5 mm and the inner layers lying in front of the receptors; Applied Vision Research Unit, University of Derby, Types of Eye Movements (open), for fixations of about 200 to 300 ms, saccades mostly under 15° at up to 700° a second, and miniature movements that keep a fixated image from fading; Wikipedia (CC BY-SA 4.0), Blind spot (vision), Optic disc, Entoptic phenomenon, Troxler\'s fading, Saccade; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Came glasswork (cut glass held in lead cames soldered at their joints, framed and cemented)',
  href: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by eye.js and rf22-film.js. Measured: the blind spot\'s size, the optic disc\'s width, saccade rates and durations. Ours: the round example of three saccades of 40 ms a second, the speed of the drawn fade, the slowed jumps. The window is a picture: a real blind spot moves with the eye, which the film shows by moving the missing pane.',
});
export const CAST = Object.freeze([
  part('the blind spot', 'stained glass window', 'glass', 'window',
    'one pane is missing, as no receptors sit on the optic disc; its gap on the floor is 9.61 cm on a wall 1 m away for 5.5°', 'a leaded window of coloured panes in a wooden frame on a stone sill, sunlight on the floor',
    'rf22d2.window', 'The empty pane follows the viewer\'s head as it moves, unlike a real window: the blind spot travels with the eye.'),
  part('filling-in', 'floor', 'light', 'fill',
    'the dark gap on the floor fills in from its edges until the picture runs across it, as the brain completes what no receptor reports', 'the sunlit picture on the stone floor beneath the window',
    'rf22d2.window', 'Light on a floor cannot spread into a shadow by itself; the filling here is drawn, the brain\'s is computed by its maps.'),
  part('fixed shadows fade', 'vessel', 'root', 'veins',
    'dark vessels across the window cast shadows that stay put and fade; when the light moves the shadows show again', 'dark red cords hung across the window\'s face',
    'rf22d2.window', 'A floor\'s shadow never fades by itself; the fading is the retina\'s adaptation, added to the picture.'),
  part('saccades', 'sun', 'light', 'jumps',
    'the sun jumps to a new place and holds, and the picture re-forms each time; three flights of 40 ms fill 12 percent of a second', 'sunlight through the window, jumping',
    'rf22d2.window', 'The sun moves the picture on the floor; a saccade moves the floor, the retina, under a world that stays.'),
]);

export const SETS = Object.freeze(gl({ window: windowSet, fill: fillSet, veins: veinsSet, jumps: jumpsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void lab; void win; void bP; void gold; void range; void E;
