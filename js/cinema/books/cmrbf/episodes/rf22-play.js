/**
 * Film rf22 of the CMRB foundations (book cmrbf), "The eye: optics, retina and receptive fields": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf22) and coverage/s6.json; the narration is
 * in our own words from the station's synthesis. Every number in a caption is computed (./rf22-values.js) from the room, lens,
 * mosaic, mound or balance its scene draws. Captions stand 3.4 s apart (rf21's grid).
 *
 *   refract     refraction, Snell's law, the focus, power in dioptres; 40 D + 20 D = 60.0 D                      (ch22.A.1)
 *   obscura     the thin-lens equation from two pairs of similar triangles, one step a beat; our drawing 1.56      (A.1)
 *   focus       f = 17 mm: 17.00, 17.29, 18.24 mm; 1.24 mm back; at 10 mm a virtual image at −24.29 mm             (A.1)
 *   accommodate the cornea's two thirds; 58.82 D, 62.82 D, +4.00 D; near points 6.7 … 100.0 cm; myopia 30.6 cm   (A.2)
 *   inverted    3.06 mm, head down; half a turn; no inner viewer                                                   (A.3)
 *   angle       θ = 2 atan(s/2d): 1.910°, 0.5179°; 0.297 mm a degree; 0.567 and 0.154 mm                           (B.1)
 *   mosaic      2.5 µm cones: 0.506 arcmin, 118.68 a degree, Nyquist 59.3; aliases 38.7, 18.7; optics blur          (B.2)
 *   letters     the 20/20 letter 8.73 mm, strokes 1.745 mm, 30 cycles a degree; 0.273, 0.130, 0.070 (our form)     (B.3)
 *   field       the receptive field; centre and surround; the difference of Gaussians; balance gives 0            (D.1)
 *   sombrero    the disk response derived: 0.3394, 0.1353, 0.0039                                                   (D.2)
 *   best        dR/dr = 0: r² = 4.9438, best 2.2235, response 0.675; rf17's peak; weight 0.8: 2.334, 0.725, 0.200   (D.2)
 *   contrast    homogeneity; shunting (1, 2, 1) at ×1, ×10, ×100; on and off channels                              (D.3)
 *   spot        the hold: Find the best spot
 *   holes       the bridge: univariance, saturation and adaptation, the blind spot (the two dives)
 *   coda        Figure and Ground; saccades; next station; the cmrb stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd } from './rf06-play.js';
import { frameWeights as fwBy, gateLabelsBy as glBy } from './rf20-play.js';
import * as V from './rf22-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const ROOM = fr([-3.85, -0.65, 0.0], 3.95); const MOS = fr([-3.85, -0.7, 0.0], 3.95); const MND = fr([-3.85, -0.8, 0.1], 3.95);
const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({
  refract: { o: ROOM, p: BOARD }, obscura: { o: ROOM, p: BOARD }, focus: { o: ROOM, p: BOARD }, accommodate: { o: ROOM, p: BOARD }, inverted: { o: ROOM },
  angle: { o: ROOM, p: BOARD }, mosaic: { o: MOS, p: BOARD }, letters: { o: MOS, p: BOARD }, field: { o: MND, p: BOARD }, sombrero: { o: MND, p: BOARD },
  best: { o: MND, p: BOARD }, contrast: { o: MND, p: BOARD }, spot: { o: MND }, holes: { o: MOS, p: BOARD }, coda: { o: ROOM },
});
export const PAT = Object.freeze({
  refract: 'ospso', obscura: 'oppsso', focus: 'oposo', accommodate: 'osopo', inverted: 'oooo', angle: 'sopoo', mosaic: 'oopoo',
  letters: 'oospo', field: 'oopso', sombrero: 'ossspo', best: 'ssspop', contrast: 'osopo', spot: 'oooo', holes: 'oopoo', coda: 'oooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const frameWeights = (sc) => fwBy(sc, OBJ[sc.id], PAT[sc.id]);
export const gateLabels = (sets, play) => glBy(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
/** Closer than rf21's: the objects fill the lower two thirds of a desktop frame. */
const level = (dur) => [at(0, [-0.2, 1.7, 9.25], [-0.08, -0.95, 0]), at(dur, [0.05, 1.8, 9.05], [-0.08, -0.95, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const L = V.LENS; const EY = V.EYE; const AN = V.ANGLE; const MO = V.MOSAIC; const LT = V.LETTER; const D = V.DOG; const CT = V.CONTRAST; const PH = V.PHOTO;

export const PLAY = Object.freeze(keyed({
  id: 'rf22',
  title: 'The eye: optics, retina and receptive fields',
  scenes: [
    sc({ id: 'refract', title: 'A lens in a dark wall', model: 'standard optics; refractive indices are measured values', beats: [
      B('Light slows in glass, so a ray meeting it at a slant bends: refraction.', 'refraction'),
      B('Snell\'s law: n₁ sin a₁ = n₂ sin a₂, at every boundary.'),
      B('A curved surface brings parallel rays to one point: the focus.'),
      B('Power P = 1/f, in dioptres when f is in metres.', 'dioptre'),
      B(`Thin lenses in contact add powers: 40 D and 20 D make ${L.adds} D.`),
    ] }),
    sc({ id: 'obscura', title: 'Two pairs of triangles', model: 'a thin lens; our drawing: f = 0.55, object at 0.85', beats: [
      B('A thin lens, object at distance dₒ: where does its image form?', 'thin-lens equation'),
      B('The ray through the centre runs straight: h′/h = dᵢ/dₒ.'),
      B('The ray parallel to the axis bends through F: h′/h = (dᵢ − f)/f.'),
      B('Equate: dᵢ/dₒ = (dᵢ − f)/f; multiply out: dᵢf = dₒdᵢ − dₒf.'),
      B('Divide every term by dₒ dᵢ f: 1/f = 1/dₒ + 1/dᵢ.'),
      B(`Our drawing: f = 0.55, dₒ = 0.85, so dᵢ = ${V.DRAW.shown}: the screen.`),
    ] }),
    sc({ id: 'focus', title: 'A screen on rails', model: 'the reduced eye: f = 17 mm, a textbook value', beats: [
      B(`f = 17 mm: far objects focus at ${L.di[0]} mm, 1 m at ${L.di[1]}.`),
      B(`At 25 cm the image falls at ${L.di[2]} mm, ${L.shift} mm further back.`),
      B('An eyeball cannot lengthen: the screen must move, or the power change.'),
      B(`An object inside the focal length, at 10 mm: dᵢ = ${L.virt} mm.`),
      B('A virtual image: its rays never meet behind the lens; no screen catches it.'),
    ] }),
    sc({ id: 'accommodate', title: 'A lens that thickens', model: 'the reduced eye; amplitudes by age are measured and vary widely', beats: [
      B('The cornea gives about two thirds of the eye\'s power; only the lens changes.'),
      B(`17 mm is ${EY.power} D; focusing 25 cm needs ${EY.total25} D, exactly ${EY.near25} more.`),
      B('To focus at d after infinity, add 1/d dioptres: accommodation.', 'accommodation'),
      B(`Amplitudes 15, 10, 4 and 1 D: near points ${EY.nearCm.join(', ')} cm.`),
      B(`Myopia: an 18 mm eye sees sharp to ${EY.far18} cm; ${EY.glasses} D corrects.`),
    ] }),
    sc({ id: 'inverted', title: 'Nobody in the room', model: 'the reduced eye: nodal point 17 mm before the retina', beats: [
      B('Rays through the nodal point run straight: height h becomes −h × 17 mm/d.'),
      B(`A person 1.8 m tall, 10 m away: ${EY.person} mm on the retina, inverted.`),
      B('Up becomes down and left becomes right at once: half a turn.'),
      B('Nobody inside looks at it: the retina turns it into firing fibres.'),
    ] }),
    sc({ id: 'angle', title: 'Two posts, one image', model: 'a thumb 2 cm wide at 60 cm; the Moon from its measured size', beats: [
      B('Visual angle: tan(θ/2) = (s/2)/d, so θ = 2 atan(s/2d).', 'visual angle'),
      B(`A thumb at arm's length subtends ${AN.thumb}°; the Moon ${AN.moon}°.`),
      B(`On the retina one degree is 17 mm × π/180 = ${AN.mmdeg} mm.`),
      B(`So the thumb casts ${AN.thumbMm} mm and the Moon ${AN.moonMm} mm, ${AN.ratio} times less.`),
      B('A small near post and a large far one cast the same image.'),
    ] }),
    sc({ id: 'mosaic', title: 'Tiles under a striped cloth', model: 'cone spacing 2.5 µm is a measured value; the blur is ours', beats: [
      B(`Foveal cones about 2.5 µm apart: ${MO.arcmin} arcmin, ${MO.rate} samples a degree.`, 'cone spacing'),
      B(`Two samples per cycle: the Nyquist limit, ${MO.nyq} cycles per degree.`, 'Nyquist limit'),
      B(`Finer stripes alias: 80 shows as ${MO.a80}, 100 as ${MO.a100} cycles per degree.`),
      B('The eye\'s optics blur first: little contrast survives above about 60.'),
      B('Measured acuity peaks near 50 to 60: optics and mosaic are matched.', 'acuity'),
    ] }),
    sc({ id: 'letters', title: 'A letter on a tablet', model: 'letter sizes are the chart\'s standard; resolution as 1/(1 + E/0.75) is our form', beats: [
      B(`A 20/20 letter spans 5 arcmin: at 6 m it stands ${LT.h} mm tall.`),
      B(`Its strokes span 1 arcmin, ${LT.stroke} mm: a grating of ${LT.cpd} cycles per degree.`),
      B('So normal acuity is about half the cones\' limit; young eyes do better.'),
      B(`Off the fovea, as 1/(1 + E/0.75): ${LT.res.join(', ')} at 2, 5, 10°.`),
      B('There ganglion cells, not cones, sample most coarsely: the eye must move to see.'),
    ] }),
    sc({ id: 'field', title: 'A mound with a moat', model: 'our example: Gaussian widths 1 and 3, balanced', beats: [
      B('A receptive field: where light changes a cell\'s firing, and with what weight.', 'receptive field'),
      B('Many ganglion cells have an exciting centre and an inhibiting surround.'),
      B('Model: w = G(σc) − G(σs), two normalised Gaussians, σc < σs.', 'difference of Gaussians'),
      B('Each integrates to 1, so uniform light gives 1 − 1 = 0.'),
      B('Blind to even light, alive to spots and edges: a band-pass filter.'),
    ] }),
    sc({ id: 'sombrero', title: 'A disk of light on the mound', model: 'our example: σc = 1, σs = 3, a centred disk of unit light', beats: [
      B('Shine a centred disk of radius r on the balanced field.', 'area summation'),
      B('Light caught by one Gaussian within r: ∫ e^(−ρ²/2s²)/(2πs²) 2πρ dρ.'),
      B('Put u = ρ²/2s²: the integral becomes 1 − e^(−r²/2s²).'),
      B('So R(r) = e^(−r²/2σs²) − e^(−r²/2σc²): zero at 0 and far out.'),
      B(`r = 1 gives ${D.at[0]}; r = 6, ${D.at[1]}; r = 10, ${D.at[2]}.`),
      B('Positive in between, so somewhere it is largest: the best spot.'),
    ] }),
    sc({ id: 'best', title: 'The balance at its tilt', model: 'our example: σc = 1, σs = 3', beats: [
      B('Set dR/dr = 0: (r/σc²) e^(−r²/2σc²) = (r/σs²) e^(−r²/2σs²).'),
      B('Divide by r and take logarithms: ln(σs²/σc²) = r²(σs² − σc²)/(2σc²σs²).'),
      B(`So r² = (2σc²σs²/(σs² − σc²)) ln(σs²/σc²) = ${D.r2}.`),
      B(`Best radius ${D.best}, response ${D.peak}; a scan in steps of 0.0001 agrees.`),
      B(`The same peak, ${D.g17}, as rf17's filter: R(3k) is its gain at k.`),
      B(`A weaker surround, weight 0.8: best ${D.weak}, peak ${D.weakPeak}, even light ${D.weakFlat}.`),
    ] }),
    sc({ id: 'contrast', title: 'Three tubes, three lights', model: 'our example: shunting cells, A = B = 1, inputs 1, 2, 1', beats: [
      B('A linear field scales: light times c gives every response times c.'),
      B(`Shunting cells with inputs 1, 2, 1 settle at ${CT.x[0]}.`),
      B(`Ten times the light: ${CT.x[1]}; a hundred: ${CT.x[2]}.`),
      B('Ratios 1:2:1 stay while the level hardly matters: contrast, not light.'),
      B('Rates cannot go below zero: on cells signal brighter, off cells darker.', 'on and off channels'),
    ] }),
    sc({ id: 'spot', title: 'Find the best spot', model: 'our hold: σc = 1; the disk and the surround are dialled', hold: { at: 13.6, id: 'spot' }, beats: [
      B('Your turn: one dial sets the radius of the light disk.'),
      B('A second sets the surround, 1.5 to 5 times as wide as the centre.'),
      B('Bring the disk within 1 percent of the best radius.'),
      B(`For a surround three times wider: ${D.best3}, response ${D.peak}.`),
    ] }),
    sc({ id: 'holes', title: 'The mosaic\'s faults', model: 'measured physiology; R = I/(I + σ) with σ = 1', beats: [
      B('Beneath the picture lie three faults no camera maker would forgive.'),
      B('Each cone counts photons alike, whatever their colour: univariance.', 'univariance'),
      B(`It saturates, R = I/(I + σ): light 1 gives ${PH.nr[0]}; 10, ${PH.nr[1]}.`, 'Naka-Rushton response'),
      B('σ slides with the light: adaptation, a narrow range moved over twelve decades.', 'adaptation'),
      B('A hole where the nerve leaves and veins across it: two dives.', 'blind spot'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: the eye sends a picture. Ground: it sends contrast, in jumps.'),
      B('Three times a second the eye leaps to a new place: saccades.', 'saccade'),
      B('Next: rf23, the cortex: pathways, maps and layers.'),
      B('Prepares c05, c06, c10, c13 and c15.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard optics, sampling and receptive-field mathematics in our own words: refraction and power, the thin-lens equation from similar triangles, the reduced eye, accommodation, the visual angle, the Nyquist limit and aliasing, the difference of Gaussians and its best disk, and shunting normalisation, worked from our own synthesis; OpenStax, University Physics volume 3, 2.4 Thin Lenses (open textbook), for the sign of a virtual image (negative, on the object\'s side); OpenStax, College Physics 2e, 26.1 Physics of the Eye (open textbook), for the cornea giving about two thirds of the eye\'s power and the lens changing shape to accommodate; Webvision (Kalloniatis and Luu), Visual Acuity, for foveal cones about 2.5 µm apart, two receptors per cycle, gratings near 60 cycles per degree with the optics bypassed and the 5 arcmin letter of 1 arcmin strokes; Webvision, Ganglion Cell Physiology, for antagonistic centres and surrounds, the difference of Gaussians and a best spot size; Wikipedia (CC BY-SA 4.0), Snell\'s law, Schematic eye, Visual acuity, Difference of Gaussians; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Camera obscura (a darkened room, a lens in the opening, an inverted image on the far wall)',
  href: 'https://www.webvision.pitt.edu/book/part-viii-psychophysics-of-vision/visual-acuity/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores eye.js, rf22-film.js and fourier.js and the cmrb core shunting.js, from the room, mosaic, mound or balance the scene draws. Measured, not ours: the 17 mm reduced eye, the 2.5 µm cone spacing, the Moon\'s size and distance, the letter chart\'s sizes, accommodation amplitudes. Ours: the drawing\'s scale, the Gaussian widths 1 and 3, the blur, the resolution form 1/(1 + E/0.75), the shunting example. The room, mosaic, mound and balance are pictures and analogies, not anatomy: no approved three-dimensional model of an eye part exists yet, so the film draws none; their breaks are said on screen.',
});

export const CAST = Object.freeze([
  part('the image-forming eye', 'camera obscura', 'glass', 'obscura',
    'a glass lens in the wall of a dark room throws the candle\'s image onto a wax screen exactly where 1/f = 1/dₒ + 1/dᵢ puts it, inverted; the screen slides to 17.00, 17.29 and 18.24 mm on the eye\'s scale', 'a dark stone room in section, a lens in a brass ring set in its front wall, a wax screen on a sled and rails, a tall candle outside',
    'rf22.obscura', 'The room is empty: no one inside looks at the image, as no one inside the head does; and the real eye thickens one lens instead of sliding its screen.'),
  part('sampling and acuity', 'mosaic', 'stone', 'mosaic',
    'each round tile takes the average shade of the cloth stripes in front of it; past two tiles a cycle the tiles show slow false bands, the alias, 38.7 cycles a degree for 80', 'an upright stone panel of round tiles in a hexagonal lattice, a striped cloth of dark and light cords on two poles',
    'rf22.mosaic', 'A frosted pane slides before the cloth: the real eye\'s optics blur fine stripes before any cone samples them, which bare tiles do not show.'),
  part('the ganglion cell', 'sombrero', 'sand', 'sombrero',
    'the mound\'s height is the centre-surround weight; the light disk\'s sand is weighed, centre in the left pan against moat in the right, and the tilt is the response, largest at radius 2.2235', 'a turned mound with a wax skin and a cover of sand, its blue moat drawn ten times deeper, a gold ring at the light\'s edge, a brass balance',
    'rf22.sombrero', 'Sand cannot weigh less than nothing: the moat stands for negative weight, so the surround\'s sand sits in the opposite pan.'),
  part('the cell\'s response', 'balance', 'brass', 'best',
    'the balance tilts by the centre\'s catch minus the surround\'s, steepest at radius 2.2235 with 0.675; with a surround of weight 0.8 it never comes back level, 0.200', 'a brass beam balance beside the mound, brass and gold weights in its pans',
    'rf22.sombrero', 'A balance only compares; a real cell also rectifies, firing for brighter centres and falling silent, not negative, for darker ones.'),
]);
