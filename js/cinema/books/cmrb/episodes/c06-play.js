/**
 * Film c06 of Conscious Mind, Resonant Brain (book cmrb), "Brightness and filling-in": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c06) and coverage/s2.json; narration in our own
 * words from phase3/ch04.md (A-G, T) and ch03.md (V). Every number in a caption is computed (./c06-values.js); our own toys and
 * parameters are labelled on screen.
 *
 *   dikes             Yarbus: stabilized rectangle edges fade, red floods, the ponds keep their tints (ch04.A)
 *   coce              two sealed tanks fed by a warm and a cold spring: the COCE, walled and open (ch04.B)
 *   illuminant        a lantern over sand trays, balances across and within borders, the cartoon refilled, anchoring (ch04.C)
 *   good-competition  three vessels under one lid: the shunting derivation, normalisation, no saturation (ch04.D)
 *   ratios-across     grain across a fence under a sloping roof: the difference over sum, step by step (ch04.E)
 *   mill              the four-stage mill: constancy, contrast, the double step and the cusp, filling caught on the fly (ch04.F)
 *   neon-probe        a door with three locks and a bell: three resolutions, resonance, Dennett (ch04.G)
 *   rings             Koffka-Benussi and Kanizsa-Minguzzi: a line as wall and as source (ch04.T)
 *   coda              Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { f1, f2, f3, f4, s2, YARBUS, COCE_TOY, COCE_TOY_P, SHARE, GLOW, LOW, HIGH, BARE_HIGH, RATIO, RATIO_TOP, RATIO_BOT, BARS, KB_SPLIT, KB_WHOLE_MEAN } from './c06-values.js';
import { cam, phonedAt } from './c06-kit.js';

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const trio = (xs) => xs.map(f3).join(', ');
const OVER = [0, 6.6, 6.2]; const OVER_LOOK = [0, -1.3, 0];

export const PLAY = Object.freeze(keyed({
  id: 'c06',
  title: 'Brightness and filling-in',
  scenes: [
    {
      id: 'dikes', dur: 28, title: 'Dikes that also open the sluices',
      beats: [
        { at: 0.4, say: 'Yarbus: two red disks on red, one in black, one in white.' },
        { at: 4.6, say: 'He fixed the rectangles\' edges to the eye: those boundaries fade.' },
        { at: 8.8, say: 'Red floods over black and white; the round rims still block it.' },
        { at: 13.0, say: 'The disk once in black looks lighter red; once in white, darker.' },
        { at: 17.2, say: 'Contrast was computed before filling-in: an invisible cause, seen.' },
        { at: 21.4, say: 'A boundary is a barrier and a generator: red and green fill as one.' },
        { at: 25.4, say: 'In rivalry only winning boundaries let their colours fill in.' },
      ],
      camera: phonedAt([cam(0, [0.0, 6.2, 7.0], [0, -1.0, 0], 10), cam(14, [0.4, 6.0, 6.6], [0.2, -0.9, 0], 10), cam(28, [0.6, 5.6, 7.0], [0.6, -0.6, 0], 10)], [[0, [0, -1.5, 0.6], 6.6], [17.2, [0, -0.3, -3.3], 6.8], [21.4, [4.75, -1.5, -0.4], 3.8], [25.4, [0, -1.5, 0.6], 6.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.8, stagger: 0.3 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.6, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our line through the display: levels ΣX/(D·N) per region', up: 0.86 },
    },
    {
      id: 'coce', dur: 30, title: 'Two sealed tanks: the Craik-O\'Brien-Cornsweet effect',
      beats: [
        { at: 0.4, say: 'Flat grey everywhere but one edge: a cusp up, a cusp down.' },
        { at: 4.6, say: 'Framed, the two halves look uniformly different; the cusps hardly show.', concept: 'Craik-O\'Brien-Cornsweet effect' },
        { at: 8.8, say: 'Discounting leaves +f by the edge on one side, −f on the other.' },
        { at: 13.0, say: 'Filling-in: in a sealed tank every exchange cancels in pairs.', concept: 'filling-in' },
        { at: 17.2, say: 'So each level is its total input over its size: ΣX / (D·N).' },
        { at: 21.4, say: `Toy: +${COCE_TOY_P.f} over ${COCE_TOY_P.a} cells gives ${s2(COCE_TOY.closed.raised)}; −${COCE_TOY_P.f} gives ${s2(COCE_TOY.closed.dipped)}.` },
        { at: 25.6, say: `Lower the rim: both join the lake; 5 − 5 over 100 is ${f2(COCE_TOY.joined)}.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.4, 9.4], [0, 0.0, 0], 10), cam(15, [0.2, 3.57, 10.75], [0.2, 0.1, 0], 10), cam(30, [0.42, 3.81, 10.3], [0.2, 0.0, 0], 10)], [[0, [0, 0.75, -2.0], 6.4], [4.6, [0, -1.2, 0], 6.2], [13.0, [0, 2.35, -2.3], 6.6], [25.6, [0, -1.2, 0], 6.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }, { at: 25.8, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our cusp on 120 cells; toy f = 5, a = 10, D = 1', right: 0.1, up: 0.92 },
    },
    {
      id: 'illuminant', dur: 32, title: 'Coloured sand under a moving lantern',
      beats: [
        { at: 0.4, say: 'Colours must hold at noon, at sunset, in shade: divide out the light.', concept: 'discounting the illuminant' },
        { at: 4.6, say: 'Light reflected from a surface is its reflectance times the illumination.' },
        { at: 8.8, say: `Light disk and ring together a hundredfold: the disk's share stays ${f3(SHARE.both)}.`, concept: 'brightness constancy and contrast' },
        { at: 13.0, say: `Light the disk alone, twice: its share rises to ${f3(SHARE.disk)}. Relations are seen.` },
        { at: 17.2, say: 'A balance across a border stays level; one within a tray tips.' },
        { at: 21.4, say: 'Discounting leaves a cartoon: coloured rims around empty interiors.' },
        { at: 25.4, say: 'Filling-in pours the rims\' colours back in, the lantern removed.' },
        { at: 29.0, say: `Which grey is white? The broad brightest; a narrow one glows ${f2(GLOW.narrow)}×.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.6, 9.4], [0, -0.4, 0], 10), cam(16, [0.0, 3.2, 9.2], [0, -0.3, 0], 10), cam(32, [0.3, 3.6, 9.0], [0.2, -0.3, 0], 10)], [[0, [0, -0.6, 0], 7.6], [4.6, [0, 1.2, -0.3], 5.0], [8.8, [3.6, 0.6, -1.7], 3.8], [17.2, [-1.0, -0.6, 0.7], 4.4], [21.4, [0, -1.2, 0], 7.6], [29.0, [0.1, 1.2, -1.6], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.4, stagger: 0.3 }, { at: 21.6, dur: 1.4, stagger: 0.3 }, { at: 25.6, dur: 1.6, stagger: 0.3 }, { at: 29.2, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our lantern: inverse-square light, trays 0.8 and 0.3', up: 0.86 },
    },
    {
      id: 'good-competition', dur: 32, title: 'Three vessels under one lid',
      beats: [
        { at: 0.4, say: 'Light varies a millionfold; a cell has only a few sites to open.' },
        { at: 4.6, say: 'Too little input drowns in noise; too much fills every site.' },
        { at: 8.8, say: 'Each term has a job: decay, excitation shut near B, inhibition near 0.' },
        { at: 13.0, say: 'At rest xᵢ(A + I) = B·Iᵢ, so xᵢ = B·θᵢ·I/(A + I).' },
        { at: 17.2, say: `Inputs 1, 2, 1 give ${trio(LOW.x)}; the total stays below B.` },
        { at: 21.4, say: `A hundred times more: ${trio(HIGH.x)}. The ratios hold.` },
        { at: 25.6, say: `Remove the lid: ${trio(BARE_HIGH)}. Every vessel at the brim.` },
        { at: 29.2, say: 'Balanced by distance, uniform light gives zero: only edges speak.' },
      ],
      camera: phonedAt([cam(1.6, [0.2, 1.2, 10.6], [0.2, 0.5, 0], 10.5), cam(16, [0.2, 0.9, 10.2], [0.2, 0.25, 0], 10.5), cam(32, [0.4, 1.0, 10.4], [0.3, 0.25, 0], 10.5)], [[0, [-2.7, 0.6, 0], 4.6], [8.8, [2.6, 0.75, -0.2], 5.8], [17.2, [-2.7, 0.6, 0], 4.6], [29.2, [2.6, 0.2, -0.2], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.4, stagger: 0.3 }, { at: 25.8, dur: 1.4, stagger: 0.3 }, { at: 29.4, dur: 1.2, stagger: 0.2 }],
      model: { text: 'A = B = 1; kernels of width 1 and 4 are ours', up: 0.86 },
    },
    {
      id: 'ratios-across', dur: 34, title: 'Weighing grain across a fence',
      beats: [
        { at: 0.4, say: 'Compare light at two points of one field: the reflectance cancels.' },
        { at: 4.6, say: '(R·I)/(R·J) = I/J: that measures the lamp and erases the field.' },
        { at: 8.8, say: 'At a fence, light slides from I + ε to I − ε.' },
        { at: 13.0, say: 'Competition forms a difference over a sum: expand top and bottom.' },
        { at: 17.2, say: 'Divide by I, let ε/I shrink: (A−B)/(A+B), free of light.' },
        { at: 21.4, say: `Here ${f1(RATIO_TOP)} over ${f1(RATIO_BOT)} is ${f4(RATIO.exact)}, against the limit ${f4(RATIO.limit)}.` },
        { at: 25.6, say: `Within one field only ε/I = ${f4(RATIO.within)} is left: nearly nothing.` },
        { at: 29.8, say: 'These border contrasts are feature contours: certain edges, lost interiors.', concept: 'feature contours' },
      ],
      camera: phonedAt([cam(1.6, [0.4, 1.2, 10.4], [0.4, 0.2, 0], 10), cam(17, [0.4, 1.0, 10.0], [0.4, 0.3, 0], 10), cam(34, [0.6, 1.2, 10.2], [0.5, 0.3, 0], 10)], [[0, [0, -0.9, 0.3], 6.8], [4.6, [0.3, 2.15, -1.3], 7.2], [29.8, [-0.5, -0.5, 0.5], 6.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }, { at: 25.8, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'mill', dur: 36, title: 'A four-stage mill',
      beats: [
        { at: 0.4, say: 'Four rooms: Stimulus, Feature, Boundary, Output, run on one strip.' },
        { at: 4.6, say: 'Grinding keeps only edges; fences rise at peaks; water levels each bay.' },
        { at: 8.8, say: 'Under even light the Output mirrors the Stimulus: a long way home.' },
        { at: 13.0, say: 'Now a lamp slopes across: the Stimulus tilts, the Feature does not.' },
        { at: 17.2, say: `The bars fill to ${f3(BARS.gradient[0])} and ${f3(BARS.gradient[1])}, as under even light: constancy.` },
        { at: 21.4, say: 'Equal bars on a darkening ground: the right bar fills brighter.' },
        { at: 25.4, say: 'A double step and the cusp fill to nearly the same two levels.' },
        { at: 29.2, say: 'Filters alone cannot say same or different; rebuilt surfaces can.' },
        { at: 32.6, say: 'A flashed disk fills inward over time; a mask ring stops it.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 11.2], [0, 0.4, 0], 10.5), cam(18, [0.0, 1.0, 11.0], [0, 0.4, 0], 10.5), cam(36, [0.3, 1.2, 10.8], [0.2, 0.3, 0], 10.5)], [[0, [-2.6, 0.7, -0.7], 5.4], [4.6, [2.6, 0.7, -0.7], 5.4], [8.8, [3.9, 0.5, -0.7], 3.6], [13.0, [-2.6, 0.7, -0.7], 5.4], [17.2, [3.9, 0.5, -0.7], 3.6], [25.4, [2.6, 0.5, -0.7], 5.4], [29.2, [0, 0.5, -0.7], 6.0], [32.6, [0, -1.3, 0.7], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 0.8, stagger: 0.2 }, { at: 21.6, dur: 0.8, stagger: 0.2 }, { at: 25.6, dur: 0.8, stagger: 0.2 }, { at: 32.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our 120-cell strips; kernels, threshold and D are ours', up: 0.86 },
      hold: { at: 12.6, id: 'disk-lamp' },
    },
    {
      id: 'neon-probe', dur: 26, title: 'A door with three locks',
      beats: [
        { at: 0.4, say: 'Neon spreading needs three resolutions at once: three locks on one door.' },
        { at: 4.6, say: 'End gaps become end cuts; fuzzy groupings sharpen into one.' },
        { at: 8.8, say: 'Discounted contours are filled in. Only then does the door swing.' },
        { at: 13.0, say: 'Then a resonance rings: surfaces in V4 with parietal cortex, seen.' },
        { at: 17.2, say: 'Why wait? Incomplete, noisy patterns would make behaviour erratic.' },
        { at: 21.2, say: 'Dennett: nothing is filled in. Yet the spread has speed, and stops.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.4, 0], 9), cam(13, [0.2, 0.9, 9.2], [0, 0.5, 0], 9), cam(26, [0.0, 1.0, 9.8], [0, 0.5, 0], 9.5)], [[0, [-0.9, 0.4, -0.3], 6.2], [13.0, [0, 2.1, -0.4], 4.4], [17.2, [0.8, 1.2, -0.2], 6.2], [21.2, [3.3, -0.3, 0.2], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.4, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'rings', dur: 28, title: 'Salt in two unequal trays',
      beats: [
        { at: 0.4, say: 'A grey ring across a light and a dark ground looks uniform.', concept: 'Koffka-Benussi ring' },
        { at: 4.6, say: 'Split it with a thin line: the half on the light ground darkens.' },
        { at: 8.8, say: `Each half fills alone: ${f2(KB_SPLIT.leftMean)} beside ${s2(KB_SPLIT.rightMean)}; unsplit, about ${f2(KB_WHOLE_MEAN)}.` },
        { at: 13.0, say: 'Kanizsa-Minguzzi: two thin lines cut a bright ring unequally.' },
        { at: 17.2, say: 'Each line is a wall and a source: equal pinches on both sides.' },
        { at: 21.4, say: 'Areas 1 and 3: rises F and F/3; the small sector wins by 2F/3.' },
        { at: 25.4, say: 'In Koffka-Benussi the grounds swamp the line\'s source: it is only a wall.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 6.0, 7.4], [0, -1.0, 0.9], 10), cam(14, [0.2, 6.0, 7.4], [0.2, -1.0, 0.9], 10), cam(28, [0.4, 5.6, 7.8], [0.3, -0.8, 0.9], 10)], [[0, [-2.3, -1.5, 0.5], 4.4], [13.0, [2.3, -1.5, 0.5], 4.4], [25.4, [-2.3, -1.5, 0.5], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.6, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our rings of 40 cells, D = 0.05 and 0.02', up: 0.86 },
    },
    {
      id: 'coda', dur: 14, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so the grey I see was poured, not measured?' },
        { at: 3.6, say: 'Ground: measured at edges as ratios, then poured inside the walls.' },
        { at: 7.4, say: 'Figure: and the walls that hold it, I never see.' },
        { at: 10.8, say: 'Next: c07, how boundaries form and choose.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 10.0], [0, 0.2, 0], 9), cam(14, [0.0, 1.4, 11.0], [0, 0.3, 0], 9.5)], [[0, [0, 0, 0.3], 6.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));



export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 4; on Wikipedia, the Cornsweet illusion and lightness (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Cornsweet_illusion',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (filling, shunting, c06-surface); the line models, the lantern, the mill\'s kernels and threshold and the rings\' sizes are labelled as ours.',
});

export const CAST = Object.freeze([
  part('boundaries as barriers and generators', 'dike', 'stone', 'dikes',
    'a boundary that stops filling-in and also supports the feature contours aligned with it', 'square stone dikes around round ponds: when they sink, red floods in and their own black and white vanish',
    'c06.dikes', 'Water leaves a stain; the ponds keep their tint because contrast was computed before filling-in, not because pigment stayed behind.'),
  part('the COCE: what closes decides what fills', 'tank', 'water', 'coce',
    'a closed compartment whose filled-in level is its total feature contour over its size', 'a sealed tank fed by a spring at its wall, evening out to one temperature',
    'c06.coce', 'Heat and water stand in for a network computation; the numbers are the averaging rule of the filling-in law, not thermodynamics.'),
  part('discounting the illuminant', 'lantern', 'light', 'illuminant',
    'the illuminant, which multiplies every reflectance and must be divided out', 'a lantern swinging over coloured sand: the sand stays the colour it is',
    'c06.illuminant', 'Balances measure differences; the brain\'s comparison is a ratio formed by shunting competition between neighbours.'),
  part('ratios across patches', 'scale', 'brass', 'ratios-across',
    'the difference over sum of reflected light across a border, (A − B)/(A + B) in the limit', 'a brass scale weighing grain across a fence under a gently sloping roof',
    'c06.ratios-across', 'Real neurons do not weigh: difference comes from excitation minus inhibition and division from shunting.'),
  part('the four-stage simulation', 'mill wheel', 'stone', 'mill',
    'Stimulus to Feature to Boundary to Output, each stage computed from the one before', 'a stone mill wheel turning four rooms in order along one conveyor',
    'c06.mill', 'The stages run in parallel streams that feed each other; the conveyor in sequence is our simplification.'),
  part('normalisation by shunting competition', 'sand', 'sand', 'good-competition',
    'activities xᵢ = B·Iᵢ/(A + I) that keep the input ratios and never exceed B in total', 'sand poured into three vessels under one lid that presses harder as the total pour grows',
    'c06.good-competition', 'Sand is conserved and activity is not; the lid stands for divisive inhibition from the other cells\' inputs.'),
  part('a line as wall and as source', 'glow', 'light', 'rings',
    'a filled-in sector whose level is its feature contour spread over its area', 'the glow of a ring that looks uniform until a line splits it into unequal parts',
    'c06.rings', 'Glow is light given off; here brightness is a filled-in signal, and the line\'s pinch is a feature contour, not emitted light.'),
]);
