/**
 * Film rf24 of the CMRB foundations (book cmrbf), "Two eyes: binocular geometry and disparity": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf24) and coverage/s6.json; the narration
 * is in our own words from the station's synthesis. Every number in a caption is computed (./rf24-values.js) from the
 * lighthouses, garden or wall its scene draws. Captions stand 3.4 s apart (rf21's grid).
 *
 *   lighthouses  vergence derived: v = 2 atan(I/2Z): 14.81 … 0.62°                                          (ch24.A.1)
 *   drift        its derivative: 8.94′ and 8.73′ a centimetre at 0.5 m, 0.062′ at 6 m; posture against images  (A.2)
 *   yoked        conjugate and vergence movements; a finger 17.22° off fixation is double; strabismus; zero   (A.3)
 *   path         the horopter; the inscribed angle proved; the Vieth-Müller circle, centre 0.49947, radius 0.50053 (B.1)
 *   measured     the flatter measured horopter; crossed and uncrossed: +24.80′ and −20.29′; tuned cells       (B.2, B.3)
 *   place        the hold: three lanterns onto the horopter, |disparity| under 0.1′                          (B.1, B.3)
 *   shadows      δ = I dZ/(Z(Z + dZ)) derived: 2.21′ exact, 2.23′ approximate; error dZ/Z                     (C.1)
 *   threshold    dZ_min = η Z²/I at 10″: 0.75, 2.98, 74.59 mm; 1.86 m at 50 m; other cues far off            (C.2)
 *   relative     one arcminute is 0.11 cm at 0.5 m and 1.79 cm at 2 m; the shadows' gap and the wall          (C.3)
 *   two          bridge: the correspondence problem and its three constraints (dive rf24d1)                   (D)
 *   merge        bridge: Panum's area, size-disparity, da Vinci stereopsis, rivalry (dive rf24d2)              (E)
 *   coda         Figure and Ground; next station; the cmrb stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd } from './rf06-play.js';
import { frameWeights as fwBy, gateLabelsBy as glBy } from './rf20-play.js';
import { T4, T5, T6 } from './rf23-play.js';
import * as V from './rf24-values.js';
import { TOP } from './rf24-kit.js';

export { T4, T5, T6 };
const at = (t, pos, look, span = 10.9) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
export const SEA = fr([-2.85, -1.6, 0.0], 5.7); export const GARDEN = fr([-3.95, -1.55, 0.1], 5.3); export const ROWS2 = fr([-3.1, -1.5, 0.0], 5.3); export const DUNEF = fr([-3.1, -1.4, 0.0], 6.1); export const WALLF = fr([-3.8, -1.4, 0.2], 4.4);
export const BOARD = fr([-0.75, -0.40, -0.1], 2.7);
/** A phone's view of the slate while its line is spoken. */
export const SLATEP = fr([2.85, -0.45, -0.2], 4.0);
export const OBJ = Object.freeze({
  lighthouses: { o: SEA, p: BOARD, w: SLATEP }, drift: { o: SEA, p: BOARD, w: SLATEP }, yoked: { o: SEA, p: BOARD, w: SLATEP }, path: { o: GARDEN, p: BOARD, w: SLATEP },
  measured: { o: GARDEN, p: BOARD, w: SLATEP }, place: { o: GARDEN, w: SLATEP }, shadows: { o: WALLF, p: BOARD, w: SLATEP }, threshold: { o: WALLF, p: BOARD, w: SLATEP },
  relative: { o: WALLF, p: BOARD, w: SLATEP }, two: { o: ROWS2, w: SLATEP }, merge: { o: DUNEF, w: SLATEP }, coda: { o: SEA, w: SLATEP },
});
/**
 * What each caption shows, one letter a beat: o, the thing the caption speaks of, close and filling the frame (the board and
 * the slate leave the set); w, the whole set with board and slate, while a slate line is spoken (a phone frames the slate);
 * p, the whole set while the board's plot is read (a phone frames the board). DPAT is the desktop's; PAT, a phone's, reads w as o.
 */
export const DPAT = Object.freeze({
  lighthouses: 'oowoo', drift: 'woowo', yoked: 'oowoo', path: 'oopovo', measured: 'ovopo', place: 'oooo', shadows: 'oowpoo',
  threshold: 'voppo', relative: 'wppoo', two: 'ooooo', merge: 'ooooo', coda: 'oooo',
});
/** A phone reads w as the slate and v (the whole set on a desktop, a slate too tall for a phone) as the thing. */
export const phonePat = (dp) => Object.freeze(Object.fromEntries(Object.entries(dp).map(([k, v]) => [k, v.replace(/v/g, 'o')])));
export const PAT = phonePat(DPAT);
export const keyed = (play) => kd(play, OBJ, PAT);
export const frameWeights = (sc) => fwBy(sc, OBJ[sc.id], PAT[sc.id]);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
/** The whole set from about 45° above the floor (as rf23's waterworks): the board and the slate stand behind the floor's things. */
export const WIDE = Object.freeze({ pos: [-0.45, 5.65, 6.3], look: [-0.45, -1.45, -0.1], span: 10.9 });
export const mid = (dur) => [at(0, [-0.5, 5.6, 6.4], [-0.45, -1.45, -0.1], 10.9), at(dur, [-0.35, 5.7, 6.25], [-0.45, -1.45, -0.1], 10.9)];
const DIR = (() => { const d = [-0.05, 7.05, 6.5]; const n = Math.hypot(...d); return d.map((x) => x / n); })();
/** A close view of the thing at `look`, `w` world units across a 16:10 frame (fov 42° high), from the wide view's direction. */
export const close = (look, w) => { const dist = (w / 2) / Math.tan(Math.atan(Math.tan((21 * Math.PI) / 180) * 1.6)); return { pos: look.map((x, i) => x + DIR[i] * dist), look, span: w }; };
/**
 * Desktop camera keys taking turns with the captions: each beat's view (close on the thing, or the whole set) holds from 1.2 s into
 * its caption until 0.4 s into the next change; a change flies over 0.8 s. `open` may give the first view (a low view at the start).
 */
export function deskCam(o, dpat, look, w = 6.6, open) {
  const view = (k) => (dpat[k] === 'o' ? close(look, w) : WIDE);
  const keys = [{ at: 0, span: 10.9, ...(open ?? view(0)) }];
  for (let k = 1; k < o.beats.length; k += 1) if (dpat[k] !== dpat[k - 1] || (k === 1 && open)) { const t = o.beats[k].at; keys.push({ at: t - 0.3, span: 10.9, ...(k === 1 && open ? open : view(k - 1)) }, { at: t + 0.5, span: 10.9, ...view(k) }, { at: t + 1.0, span: 10.9, ...view(k) }); }
  keys.push({ at: o.dur, span: 10.9, ...view(o.beats.length - 1) });
  return keys;
}
/** The board's and the slate's pieces (they leave the set while the caption speaks of the thing alone). */
export const FURNITURE_FLOAT = 'held taut on the woven sheet in front of its board';
export const furniture = (p) => /-(bd|pf)-/.test(p.id) || /-(bd|pf)$/.test(p.id) || /-base$/.test(p.id) || p.float === FURNITURE_FLOAT;
/** In a close view the rows of words above the things come down behind them, smaller (a row behind a wall stays where it is). */
const nearRow = (p) => { const m = /-r([01])$/.exec(p.id); if (!m || p.kind !== 'text') return p; const k = Number(m[1]); if (p.pos[2] < -2) return { ...p, pos: [-5.65, TOP + 0.06, 0.3 + 0.22 * k], height: p.height * 0.85 }; return { ...p, pos: [p.pos[0] + 0.2, TOP + 0.3 - 0.13 * k, -1.95 + 0.12 * k], height: p.height }; };
/** In a close view the labels beside the things stand back from the frame's foot, clear of the caption. */
const nearLabel = (x) => (x && x.at ? { ...x, at: [x.at[0], x.at[1], Math.min(x.at[2], 0.75)] } : x);
/** Sets whose furniture is there only while the desktop's letter for the beat at l is not o. */
export function staged(sets, play, dpat) {
  return Object.fromEntries(Object.entries(sets).map(([id, st]) => {
    const sc = play.scenes.find((x) => x.id === id); const dp = dpat[id]; if (!sc || !dp) return [id, st];
    const letter = (l) => { let k = 0; sc.beats.forEach((b, i) => { if (l >= b.at) k = i; }); return dp[k]; };
    return [id, { ...st, layout: (l) => (letter(l) === 'o' ? st.layout(l).filter((p) => !furniture(p)).map(nearRow) : st.layout(l)), ...(st.labels ? { labels: (l, end) => (letter(l) === 'o' ? st.labels(l, end).map(nearLabel) : st.labels(l, end)) } : {}) }];
  }));
}
/** Labels gated to the phone's frame, except those marked free (beside a thing that sails past the board's side, such as the buoy). */
export const gateLabels = (sets, play) => {
  const st = staged(sets, play, DPAT); const g = glBy(st, play, OBJ, PAT);
  return Object.fromEntries(Object.entries(g).map(([id, s]) => [id, s.labels ? { ...s, labels: (l, end) => { const raw = st[id].labels(l, end); return s.labels(l, end).map((x, i) => (raw[i]?.free ? raw[i] : x)); } } : s]));
};
const codaCam = (dur) => [at(0, [-3.6, 2.6, 4.6], [-3.6, -1.5, 0], 6.4), at(dur, [-3.45, 2.7, 4.5], [-3.6, -1.5, 0], 6.4)];
/** The lighthouses open low behind the two lamps, where the eyes are, and rise to the plan when the triangle is drawn. */
const LOW = Object.freeze({ pos: [-6.85, -1.2, 0.0], look: [-2.6, -1.55, 0.0], span: 5.0 });
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); const cam = o.camera === 'coda' ? codaCam(o.dur) : deskCam(o, DPAT[o.id], OBJ[o.id].o.look, ({ place: 6.0, shadows: 7.4, threshold: 7.4, relative: 7.4, merge: 7.4 })[o.id] ?? 6.6, o.id === 'lighthouses' ? LOW : undefined); return { ...o, shots: shotsOf(o.beats), camera: cam }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const VG = V.VERG.deg; const SE = V.SENS; const H = V.HOR; const CR = V.CROSS; const D = V.DISP; const TH = V.THR; const RL = V.REL;
const OURS = `our I = ${V.IPD.ours} cm (surveyed adults: ${V.IPD.survey} cm)`;

export const PLAY = Object.freeze(keyed({
  id: 'rf24',
  title: 'Two eyes: binocular geometry and disparity',
  scenes: [
    sc({ id: 'lighthouses', title: 'Two beams on a buoy', model: OURS, beats: [
      B(`Two eyes ${V.IPD.ours} cm apart aim at one point: their sight lines cross.`, 'vergence'),
      B('Halve the angle: a right triangle with legs I/2 and Z.'),
      B('tan(v/2) = (I/2)/Z, so the vergence is v = 2 atan(I/2Z).'),
      B(`At 0.25 m it is ${VG[0]}°; at 0.5 m, ${VG[1]}°; at 1 m, ${VG[2]}°.`),
      B(`At 2 m, ${VG[3]}°; at 6 m, ${VG[4]}°: it falls like 1/Z.`),
    ] }),
    sc({ id: 'drift', title: 'A centimetre out', model: OURS, beats: [
      B('How fast does v change with Z? Its derivative: dv/dZ ≈ −I/Z².'),
      B(`Move the buoy 1 cm at 0.5 m: ${SE.d05}′ by the derivative, ${SE.e05}′ exactly.`),
      B(`At 6 m the same centimetre turns the beams ${SE.e6}′: ${SE.ratio} times less.`),
      B('Eye posture is read coarsely; comparing two images reaches a few arcseconds.'),
      B('So vergence serves near the body; fine depth needs disparity.'),
    ] }),
    sc({ id: 'yoked', title: 'Yoked beams', model: OURS, beats: [
      B('Saccades and pursuit turn both eyes alike: conjugate movements.'),
      B('Vergence turns them opposite ways: inward for near, outward for far.'),
      B(`Fixating 3 m, a finger at 20 cm sits ${V.FINGER.disp}° off: seen double.`),
      B('In childhood strabismus the eyes disagree, and many binocular cells are lost.'),
      B('Fixation sets disparity\'s zero: other depths are read relative to it.'),
    ] }),
    sc({ id: 'path', title: 'A circle of lanterns', model: 'to scale: eyes 6.5 cm apart, fixation 1 m', beats: [
      B('Horopter: the points whose images fall on matching places in both eyes.', 'horopter'),
      B('Count equal angles from each fovea as matching: P must subtend v.'),
      B('Inscribed angle: triangle OPB is isosceles, so angle AOB is twice APB.', 'inscribed angle theorem'),
      B('So every P on the arc sees the eyes alike: the Vieth-Müller circle.', 'Vieth-Muller circle'),
      B('Equal distances to F and an eye give c = (Z² − I²/4)/2Z.'),
      B(`Fixating 1 m: centre ${H.c} m, radius ${H.r} m; 20 points give ${V.ARCV.deg}°.`),
    ] }),
    sc({ id: 'measured', title: 'Inside and outside', model: 'to scale; the flatter curve is a sketch, not data', beats: [
      B('Measured horopters are flatter than this circle at near and middle distances.'),
      B('The proof assumed evenly spaced matches on both retinas; they are not.'),
      B('Inside the circle disparity is crossed, nearer; outside, uncrossed, farther.', 'crossed and uncrossed disparity'),
      B(`Fixating 1 m: a point at 0.9 m gives +${CR.near}′; at 1.1 m, ${CR.far}′.`),
      B('Cells prefer near, zero or far disparity; c15 sorts boundaries by them.'),
    ] }),
    sc({ id: 'place', title: 'Put it on the horopter', model: 'our hold: eyes 6.5 cm apart, fixation 1 m', hold: { at: 10.0, id: 'place' }, beats: [
      B('Your turn: three lanterns, each sliding along its own line from the eyes.'),
      B('The readout gives each lantern\'s signed disparity in arcminutes.'),
      B('Bring all three within 0.1′ of zero: onto the horopter.'),
      B('Where they stop, they stand on the circle of lanterns.'),
    ] }),
    sc({ id: 'shadows', title: 'Two shadows of one post', model: 'to scale: lamps 6.5 cm apart, wall at 0.5 m', beats: [
      B('Fixate at Z; a point dZ farther subtends less: the difference is disparity.', 'disparity'),
      B('δ = I/Z − I/(Z + dZ) = I dZ/(Z(Z + dZ)).'),
      B('For dZ much smaller than Z, δ ≈ I dZ/Z².'),
      B(`1 cm behind 1 m: its size is ${D.exact}′; the shortcut gives ${D.approx}′.`),
      B('Their ratio is 1 + dZ/Z: the shortcut errs by exactly dZ/Z.'),
      B(`At 2 m its size is ${D.exact2}′, error ${D.rel2}; at 1 m, ${D.rel}.`),
    ] }),
    sc({ id: 'threshold', title: 'The smallest step', model: 'η = 10″: a good, practised observer\'s order', beats: [
      B('Let η be the smallest disparity seen; solve η = I dZ/Z² for dZ.', 'depth threshold'),
      B('A good, practised observer reaches a few arcseconds; take η = 10″.'),
      B(`dZ_min = η Z²/I: ${TH.mm[0]} mm at 1 m, ${TH.mm[1]} mm at 2 m.`),
      B(`${TH.mm[2]} mm at 10 m, ${TH.far} m at 50 m: Z enters squared.`),
      B('Far off, perspective, known sizes, haze and motion parallax take over.'),
    ] }),
    sc({ id: 'relative', title: 'Depth from where?', model: OURS, beats: [
      B('δ ≈ I dZ/Z² contains Z: one disparity means different depths.', 'relative depth'),
      B(`One arcminute: ${RL.cm[0]} cm of depth at 0.5 m, ${RL.cm[1]} cm at 2 m.`),
      B(`That is ${RL.ratio} times, (2/0.5)²: disparity gives depth relative to fixation.`),
      B('Vergence, vertical disparities and known sizes can supply the scale.'),
      B('The shadows\' gap tells the post\'s distance from the wall, not from us.'),
    ] }),
    sc({ id: 'two', title: 'Which goes with which?', model: 'identical features in a row: our picture', beats: [
      B('Many alike features: which left image goes with which right one?', 'correspondence problem'),
      B('Uniqueness: a point on an opaque surface has one partner.', 'uniqueness'),
      B('Continuity: surfaces are smooth, so disparity changes gradually, except at edges.', 'continuity'),
      B('Ordering: on one opaque surface both eyes see the same order.', 'ordering'),
      B('Dive: threads between two rows of lanterns, and which survive.'),
    ] }),
    sc({ id: 'merge', title: 'Fusing, hiding, rivalling', model: 'our dunes: two equal bumps of width 0.5', beats: [
      B('Images a little off the horopter still fuse into one: Panum\'s area.', 'Panum\'s area'),
      B('Coarse features fuse larger disparities than fine ones: size-disparity.', 'size-disparity'),
      B('A strip seen by one eye alone marks a depth edge: da Vinci stereopsis.', 'da Vinci stereopsis'),
      B('Different images in the two eyes take turns: binocular rivalry.', 'binocular rivalry'),
      B('Dive: dunes that merge, a fence before a wall, two bells.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', camera: 'coda', beats: [
      B('Figure: two eyes, one world. Ground: two views, and their difference is depth.'),
      B('Crossing beams, a circle of lanterns, two shadows: angles of arcseconds.'),
      B('Next: rf25, two ears and pitch.'),
      B('Prepares c05, c10 and c15.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Binocular geometry in our own words: the vergence angle and its derivative, the inscribed angle theorem and the Vieth-Müller circle, the disparity of a depth step and its smallest registrable size, worked from our own synthesis; G. Westheimer (2011), Three-dimensional displays and stereo vision, Proceedings of the Royal Society B (open on PubMed Central), for disparity falling as the inverse square of distance, a good observer\'s disparity threshold of a few seconds of arc in a practised task, eye posture being a poor source of depth, and Panum\'s area of several arcminutes; M. Kalloniatis and C. Luu, Space Perception, Webvision (open), for the horopter as the locus of points stimulating corresponding points, the Vieth-Müller circle as the theoretical horopter, how empirical horopters are measured, and crossed and uncrossed diplopia; N. Murray, M. Hunfalvay and T. Bolte (2017), Translational Vision Science and Technology (open on PubMed Central), for the surveyed mean interpupillary distance of 63.36 mm in 3976 US Army adults aged 17 to 51 (from Dodgson 2004); Wikipedia (CC BY-SA 4.0), Horopter, Stereopsis, Vergence, Strabismus, Pupillary distance; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Lighthouse (a tapering tower, a gallery, a glazed lantern room holding the lamp, a metal roof)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3119021/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores binocular.js and rf24-film.js and the cmrb core stereo.js from the lighthouses, garden or wall the scene draws. Measured, not ours: the mean interpupillary distance (6.34 cm in a survey of US Army adults), the order of a good observer\'s stereo threshold (a few arcseconds in a practised task), that measured horopters are flatter than the circle. Ours: I = 6.5 cm, a round adult value; η = 10 arcseconds for the threshold steps; the flatter dashed curve, a sketch and not data. Distances on the floor are drawn to scale (the scale is said on each scene\'s badge); the lighthouses, lanterns and shadows are pictures, not anatomy: eyes and cortex have physical structure, but no approved three-dimensional probe of the eye or of cortex exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the film opens none.',
});

export const CAST = Object.freeze([
  part('vergence', 'lighthouse', 'light', 'lighthouses',
    'two lighthouses 6.5 cm apart to scale cross their beams on a buoy; the brass arc at the crossing reads 2 atan(I/2Z): 14.81° at 0.25 m, 7.44° at 0.5 m', 'two lighthouses on the shore, a buoy riding the sea, two beams of light',
    'rf24.lighthouses', 'Real lighthouses stand far apart and turn on their own; eyes are yoked and only 6.5 cm apart, so the shore here is drawn to the eyes\' scale.'),
  part('the sensitivity of vergence', 'buoy', 'iron', 'drift',
    'the buoy moved one centimetre turns the beams by the derivative I/Z², 8.94′ at 0.5 m; the exact difference of the two angles is 8.73′', 'an iron buoy and its mast lamp, moved a centimetre out',
    'rf24.drift', 'A buoy drifts on its own; the eyes choose where they point, and the brain reads their posture only coarsely.'),
  part('the horopter', 'lantern', 'fire', 'path',
    'lanterns standing on a circular stone path through the two posts and the fixated lantern all subtend 3.7229° at the posts', 'a circle of oil lanterns on a stone path, two short posts for the eyes',
    'rf24.path', 'Posts have no retinas; the measured horopter is flatter than the path, so a dashed sketch beside it says the matching is the brain\'s, not the circle\'s.'),
  part('crossed and uncrossed', 'lantern', 'fire', 'measured',
    'a lantern stepped inside the path reads +24.80′, crossed and nearer; outside, −20.29′, uncrossed and farther', 'one lantern moved along the midline, in and out of the path',
    'rf24.measured', 'A lantern is a single bright point; real scenes give many alike points, and which belongs with which is a problem of its own.'),
  part('disparity', 'post', 'shadow', 'shadows',
    'two lamps 6.5 cm apart cast two shadows of one post on a wall; their gap divided by the wall\'s distance is the post\'s disparity against the wall, I dZ/(Z(Z + dZ))', 'a stone wall, a post, two oil lamps and the two shadows on the wall',
    'rf24.shadows', 'Shadows are cast, not focused through a lens, and the gap tells how far the post stands from the wall, not from us.'),
  part('the depth threshold', 'post', 'wood', 'threshold',
    'the smallest step a 10″ threshold registers is ηZ²/I: 0.75 mm at 1 m, 74.59 mm at 10 m, read on gold bars on a log scale', 'the post and its wall beside a board of bars',
    'rf24.threshold', 'A post moves in steps we choose; a real threshold is a probability of seeing, measured over many trials.'),
]);
