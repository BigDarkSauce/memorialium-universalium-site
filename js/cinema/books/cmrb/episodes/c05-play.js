/**
 * Film c05 of Conscious Mind, Resonant Brain (book cmrb), "Constructing reality: boundaries, surfaces and painters": the
 * screenplay (pure data), its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c05) and
 * coverage/s2.json; narration in our own words from phase3/ch03.md. Every number in a caption is computed (./c05-values.js);
 * our own models are labelled on screen.
 *
 *   ehrenstein       wax lines on a dark slab, drawn in three handfuls: the ring closes at the eighth, a disk glows (ch03.A)
 *   amodal           chalk bars on slate slide half a bar: a seam recognised, not seen (ch03.B)
 *   invisible        jars round a gray disk on a checker floor: polarity pooled, one closed ring with no sign (ch03.C)
 *   completion       an edge in pieces, ropes strung only between facing posts: inward, oriented, polarity-blind (ch03.F)
 *   filling-in       ink inside wax lines; the law's steady state derived in four steps; the 20-cell line (ch03.G)
 *   banks-and-flood  levees and flood water: the complementary table and complementary consistency (ch03.J)
 *   neon             a black and blue cross: end gaps, blue spreading, held by an illusory circle (ch03.I)
 *   depth-webs       stacked glass trays catch honey at the depth of the scale that responds: a dome (ch03.P)
 *   coda             Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phonedAt } from './c04-parts.js';
import { f3, f2, EHR, EHR_FIRST, EHR_FULL, LINE, NEON_GAP, WEBS, KAN } from './c05-values.js';

const at = (t, pos, look, span = 9) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c05',
  title: 'Constructing reality: boundaries, surfaces and painters',
  scenes: [
    {
      id: 'ehrenstein', dur: 26, title: 'A lantern that paints its own circle',
      beats: [
        { at: 0.4, say: 'Wax lines point at a centre; nothing is drawn inside.' },
        { at: 4.6, say: `Four lines: the gaps are too wide, no circle forms.` },
        { at: 9.0, say: `At line ${EHR_FIRST} the ring closes and a disk glows inside it.` },
        { at: 13.4, say: 'A circle is recognised through the ends; a brighter disk is seen.', concept: 'seeing versus recognising' },
        { at: 17.8, say: 'Yet a photometer reads the same light inside and out.' },
        { at: 21.8, say: 'Why so many illusions? Perhaps much of the real is built so.' },
      ],
      camera: phonedAt([at(0, [0.2, 0.5, 9.2], [0.3, 0.2, 0], 8.5), at(14, [-0.2, 0.4, 8.4], [0.0, 0.2, 0], 8), at(26, [0.3, 0.6, 8.8], [0.3, 0.2, 0], 8.5)], [[0, [-1.3, 0.25, 0], 4.2], [5.3, [0.2, 0.7, 0], 6.4], [14.1, [-1.3, 0.4, 0], 4.6], [18.5, [0.6, 0.0, 0], 6.6], [22.5, [-0.4, 0.4, 0], 6.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 4.8, dur: 1.4, stagger: 0.3 }, { at: 9.2, dur: 1.6, stagger: 0.3, lift: 0.4 }, { at: 17.8, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our grid model: a bright contour at each line end', up: 0.86 },
    },
    {
      id: 'amodal', dur: 24, title: 'Chalk teeth and an invisible seam',
      beats: [
        { at: 0.4, say: 'Two gratings of chalk lines on slate, meeting at a line.' },
        { at: 4.8, say: 'Slide one grating half a spacing: a vertical seam is recognised.' },
        { at: 9.2, say: 'Modal percepts carry visible qualities; this seam is amodal: none at all.', concept: 'amodal and modal percepts' },
        { at: 13.6, say: 'A probe reads the same slate on both sides: known, not seen.' },
        { at: 18.0, say: 'So consciousness is not only qualia; seeing must serve action.' },
      ],
      camera: phonedAt([at(2, [0.0, 0.6, 9.0], [0.0, 0.3, 0], 8.5), at(24, [0.6, 0.4, 8.4], [0.2, 0.3, 0], 8)], [[0, [0.2, 0.5, 0], 4.4], [14.3, [0.1, 0.1, 0], 5.6], [18.7, [0.2, 0.6, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 6.6, dur: 1.2, stagger: 0.2 }, { at: 13.8, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'invisible', dur: 28, title: 'Rain gauges round a disk',
      beats: [
        { at: 0.4, say: 'A gray disk where four checker squares meet: its rim crosses eight arcs.' },
        { at: 5.0, say: 'Light to dark on white squares, dark to light on black: the sign flips.' },
        { at: 9.4, say: 'Cells of one polarity fire on four arcs only: a broken ring.' },
        { at: 13.8, say: 'Pool both polarities: b = s⁺ + s⁻ = |s|, positive all round.' },
        { at: 18.4, say: 'One closed boundary, but the sign is gone: it carries no lightness.' },
        { at: 23.0, say: 'All boundaries are invisible: the price of outlining objects on any ground.' },
      ],
      camera: phonedAt([at(2, [0.0, 7.6, 6.2], [0.0, -1.7, -0.3], 10), at(14, [0.6, 7.2, 6.8], [0.0, -1.7, -0.3], 10), at(28, [-0.4, 6.8, 7.2], [0.0, -1.6, -0.3], 10)], [[0, [0, -1.8, -0.2], 5.4], [14.5, [3.0, -1.2, -1.6], 4.6], [19.1, [0, -1.8, -0.2], 5.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.6, dur: 1.4, stagger: 0.3 }, { at: 14.0, dur: 1.4, stagger: 0.3 }, { at: 18.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our numbers: contrast 0.5 on every arc', up: 0.86 },
    },
    {
      id: 'completion', dur: 26, title: 'A rope bridge between two posts',
      beats: [
        { at: 0.4, say: 'An edge reaches the eye in pieces, cut by veins and the blind spot.' },
        { at: 4.8, say: 'A rope is strung only between two posts facing each other: inward.', concept: 'boundary completion' },
        { at: 9.2, say: 'White or black posts serve equally: completion ignores contrast polarity.' },
        { at: 13.4, say: 'Tilt a post past its band and no rope holds: oriented.' },
        { at: 17.6, say: 'One post sending ropes outward would clutter the field with lines.' },
        { at: 21.8, say: 'So every line we see is partly built, and looks just as real.' },
      ],
      camera: phonedAt([at(2, [0.0, 0.8, 9.6], [0.0, 0.0, 0], 9.5), at(26, [0.4, 0.6, 9.2], [0.2, 0.0, 0], 9)], [[0, [0, 0.6, 0], 8.8], [5.5, [-3.0, -0.9, 0], 3.6], [14.1, [3.0, -0.9, 0], 3.6], [18.3, [0, -0.9, 0], 3.6], [22.5, [0, 0.6, 0], 8.8]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.0, dur: 1.4, stagger: 0.3 }, { at: 9.4, dur: 1.4, stagger: 0.3 }, { at: 17.8, dur: 1.2, stagger: 0.3 }, { at: 21.9, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our rope: tuning band 40°, AND threshold 1.5', up: 0.86 },
    },
    {
      id: 'filling-in', dur: 36, title: 'Ink in wet paper held by wax lines',
      beats: [
        { at: 0.4, say: 'Ink dropped inside wax lines spreads every way until the wax stops it.', concept: 'surface filling-in' },
        { at: 5.0, say: 'Its law: decay, flow between neighbours, sources X; boundaries cut the flow.' },
        { at: 9.4, say: 'Step 1: at rest, every cell\'s rate of change is zero.' },
        { at: 12.8, say: 'Step 2: add those equations over one walled region.' },
        { at: 16.2, say: 'Step 3: each inner flow appears twice, opposite in sign, and cancels.' },
        { at: 20.0, say: 'Step 4: the mean is the sum of X over D times the area.' },
        { at: 24.0, say: `Twenty cells, D = 0.01, walled: the inside averages ${f3(LINE.walled.inside.mean)}.` },
        { at: 28.4, say: `Open the wall: ${f3(LINE.open.inside.mean)}; leaky: ${f2(LINE.leaky.inside.mean)}. The two sides converge.` },
        { at: 32.4, say: 'A dam shows an invisible boundary by holding two levels.' },
      ],
      camera: phonedAt([at(2, [-0.4, 0.6, 9.4], [-0.2, 0.2, 0], 9), at(18, [0.2, 0.5, 9.6], [0.2, 0.1, 0], 9.5), at(36, [0.0, 0.2, 9.4], [0.0, -0.3, 0], 9.5)], [[0, [-2.7, 0.9, 0], 3.8], [5.7, [1.75, 1.3, 0], 5.8], [24.7, [0, -1.2, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.6, dur: 1.0, stagger: 0.2 }, { at: 13.0, dur: 1.0, stagger: 0.2 }, { at: 16.4, dur: 1.0, stagger: 0.2 }, { at: 20.2, dur: 1.0, stagger: 0.2 }, { at: 24.2, dur: 1.4, stagger: 0.3 }],
      model: { text: `published law, our notation · Kanizsa on our grid: ${f3(KAN.plain.contrast)} brighter`, up: 0.86 },
    },
    {
      id: 'banks-and-flood', dur: 28, title: 'Riverbanks and flood water',
      beats: [
        { at: 0.4, say: 'Set the two processes side by side: opposites, pair by pair.' },
        { at: 4.8, say: 'Boundaries: inward, oriented, polarity-blind. Surfaces: outward, unoriented, polarity-sensitive.' },
        { at: 9.2, say: 'Unoriented water covers the plain; only thin oriented levees contain it.' },
        { at: 13.6, say: 'A polarity-sensitive process would break its boundaries on textured ground.' },
        { at: 18.0, say: 'One percept from opposites: complementary consistency, kept by feedback.', concept: 'complementary consistency' },
        { at: 22.4, say: 'Groupings emerge from many inducers: a dive maps that new geometry.', concept: 'emergent groupings' },
      ],
      camera: phonedAt([at(2, [0.0, 5.8, 6.6], [0.0, -1.2, 0], 9.5), at(28, [0.5, 5.2, 7.2], [0.2, -1.0, 0], 9.5)], [[0, [3.2, -0.4, -2.0], 4.6], [9.9, [-0.9, -1.6, 0], 6.2], [23.1, [0, -1.4, -0.4], 7.5]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.4, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'neon', dur: 26, title: 'A dam with breaches at its ends',
      beats: [
        { at: 0.4, say: 'A cross of black lines with blue in the middle, on white.' },
        { at: 4.6, say: 'Where black meets blue, the stronger black boundary breaks the blue one.' },
        { at: 8.8, say: 'Blue pours out of those end gaps and spreads every way.', concept: 'neon colour spreading' },
        { at: 13.0, say: 'An illusory circle joined from the gaps holds it: a boundary is a barrier.' },
        { at: 17.4, say: `Lower the black contrast below ${f2(NEON_GAP.threshold)}: the gaps close, spreading stops.` },
        { at: 21.6, say: 'Outward, unoriented, colour-sensitive: neon shows filling-in\'s properties at once.' },
      ],
      camera: phonedAt([at(2, [0.0, 4.6, 3.8], [0.0, -1.8, 0.0], 6.5), at(13, [0.3, 4.9, 3.4], [0.0, -1.8, 0.0], 6.5), at(26, [-0.3, 4.4, 4.0], [0.0, -1.8, 0.0], 6.5)], [[0, [0, -1.8, 0], 7.2], [5.3, [0, -1.8, -0.6], 4.6], [22.3, [0, -1.8, 0], 6.0]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.0, dur: 1.6, stagger: 0.3 }, { at: 17.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our grid model: blue contrast 0.3, k = 0.5', up: 0.86 },
    },
    {
      id: 'depth-webs', dur: 30, title: 'Stacked glass trays catching honey',
      beats: [
        { at: 0.4, say: 'A shaded disk, light at the centre and dark at the rim, looks round.' },
        { at: 4.8, say: 'Webs form at many scales: coarse at the centre, fine near the rim.', concept: 'boundary webs' },
        { at: 9.2, say: 'Each web traps its gray in its own depth domain, a FIDO.' },
        { at: 13.6, say: 'Together the trays hold a dome: a solid surface from a flat picture.' },
        { at: 18.0, say: `One outer rim alone would pool it flat, at the mean gray ${f3(WEBS.flat)}.` },
        { at: 22.4, say: 'We see the webs only through what they trap: they are invisible.' },
        { at: 26.4, say: 'And white must be anchored: the painters\' dives go deeper.', concept: 'lightness anchoring' },
      ],
      camera: phonedAt([at(2, [0.4, 1.0, 9.4], [0.2, 0.0, 0], 9), at(14, [0.2, 4.6, 7.8], [0.4, -0.4, 0], 9), at(30, [0.0, 3.0, 8.8], [0.2, -0.2, 0], 9)], [[0, [-2.8, 0.3, 0], 3.6], [5.5, [1.8, -0.2, 0], 4.6], [27.1, [-0.6, 0, 0], 7.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.4, dur: 1.6, stagger: 0.3 }, { at: 13.8, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our toy: five scales, web threshold 0.06', up: 0.86 },
    },
    {
      id: 'coda', dur: 16, title: 'Figure and Ground',
      hold: { at: 12.6, id: 'inducers' },
      beats: [
        { at: 0.4, say: 'Figure: so the lines I see are partly built, their boundaries invisible?' },
        { at: 5.0, say: 'Ground: boundaries are known; only filled surfaces are seen.' },
        { at: 9.6, say: 'Figure: and painters found these rules by trial, long before us.' },
        { at: 13.0, say: 'Next: c06, brightness and filling-in.' },
      ],
      camera: phonedAt([at(2, [0.0, 0.9, 9.6], [0.0, 0.0, 0], 9), at(16, [0.0, 1.3, 10.6], [0.0, 0.2, 0], 9.5)], [[0, [0, 0.2, 0.3], 6.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; the filling-in law after Cohen and Grossberg (1984) and Grossberg and Todorovic (1988); on Wikipedia, illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Illusory_contours',
  note: 'Our own words and drawings; no text or figure of the book is reproduced, and the illusions are rebuilt from their geometry. Every number is computed by js/core/cmrb (filling, boundary, c05-surface); grid sizes, gains, bands and thresholds are our models and are labelled so.',
});

export const CAST = Object.freeze([
  part('boundary completion', 'rope', 'thread', 'completion',
    'a boundary completed inward between two aligned inducers, blind to their contrast sign', 'a rope strung only between two posts that face each other, white or black stone alike',
    'c05.completion', 'Nobody strings the rope: cells with two-sided receptive fields do it automatically, and real completion can bend gently.'),
  part('surface filling-in', 'ink', 'ink', 'filling-in',
    'filled-in activity S spreading from feature contours X until boundaries block it', 'ink in damp paper spreading from drops until wax lines stop it; the wells hold its level',
    'c05.filling-in', 'The equation is the published model in our notation; neurons move no ink, and the wax is computed by other cells.'),
  part('complementary consistency', 'dike', 'stone', 'banks-and-flood',
    'thin oriented boundaries that alone can contain an unoriented surface flow', 'stone levees between which flood water rises to its own level',
    'c05.banks-and-flood', 'No engineer builds the levees: feedback from filled surfaces strengthens the boundaries that held and prunes the rest.'),
  part('amodal boundaries', 'chalk', 'chalk', 'amodal',
    'a boundary recognised with no brightness or colour of its own', 'the seam where the ends of two offset gratings of chalk lines meet on slate',
    'c05.amodal', 'The glass pane we stand in the seam is our marker; in the percept there is no pane, only knowledge of an edge.'),
  part('depth-selective filling-in domains', 'glass', 'glass', 'depth-webs',
    'filling-in domains at several depths, each capturing gray where its scale formed a web', 'stacked glass trays, each holding honey where its mesh caught it',
    'c05.depth-webs', 'Capture is by aligned boundary signals, not gravity, and the depth is a percept built by the brain, not a height.'),
  part('pooling contrast polarities', 'flood', 'water', 'invisible',
    'the pooled boundary signal b = s+ + s- = |s| at each point of a rim', 'a jar fed by two funnels, one catching inflow and one outflow, showing only how much crossed',
    'c05.invisible', 'Rain is not light and nothing crosses an edge; real cells carry no water, only the size of a contrast.'),
  part('a percept brighter than its light', 'lantern', 'light', 'ehrenstein',
    'the Ehrenstein disk, brighter than the paper once its ring boundary closes', 'a lantern glow gathering inside the ring of line ends',
    'c05.ehrenstein', 'A lantern adds real light; the brain adds only a percept, and a photometer over the disk reads the background.'),
  part('neon colour spreading', 'dike', 'water', 'neon',
    'colour feature contours escaping through end gaps and filling an illusory circle', 'blue water seeping through breaches in a weak dike and pooling inside a low rim',
    'c05.neon', 'Boundaries do not crack under pressure: a stronger boundary signal inhibits a weaker one nearby.'),
]);
