/**
 * Film c07 of Conscious Mind, Resonant Brain (book cmrb), "How boundaries form and choose": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c07) and coverage/s2.json; narration in
 * our own words from phase3/ch04.md (ch04.H-O). Every number in a caption is computed (./c07-values.js); our own models and
 * parameters are labelled on screen.
 *
 *   facades         a film-set street: fronts tied by cables (long-range cooperation), kept apart by sandbags (short-range
 *                   competition); BCS and FCS; FACADE against naive realism (ch04.H)
 *   double-filter   two brass one-way valves feeding one glass tank: half-wave simple cells, full-wave complex cells (ch04.I)
 *   end-gaps        the computed orientation field as timbers: a U round a thick bar, a gap at a thin line's end (ch04.K)
 *   end-cuts        a column of seesaws past the line end: two competitive stages make the end cut (ch04.L)
 *   neon-explained  four black seawalls and a red cross: Type 2 gaps, sills, a glass ring, red seeping in (ch04.M)
 *   bipoles         a rope bridge over a river with two funnel anchors: fuzzy bands and the AND rule (ch04.N)
 *   cc-loop         paths across a meadow worn in by the square law; Bayes written line by line (ch04.O)
 *   coda            Figure and Ground; texture, T-junctions and transparency go deeper; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phonedAt } from './c04-parts.js';
import { f2, f3, SIMPLE, GAMMA, EDGE, GAP_WIDTH, CUT, NEON, NEON_GAP, ALIGN, AND_ONE, AND_TWO, LOOP, BAYES } from './c07-values.js';

const SHARE0 = LOOP.cycles[0][0]; const SHARE3 = LOOP.cycles[3][0];
const at = (t, pos, look, span = 9) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c07',
  title: 'How boundaries form and choose',
  scenes: [
    {
      id: 'facades', dur: 26, title: 'A street of facades',
      beats: [
        { at: 0.4, say: 'A film-set street: painted fronts, and only props behind them.' },
        { at: 4.4, say: 'In neon, red stops at an illusory circle as at a real edge.' },
        { at: 8.6, say: 'Boundaries form by long-range cooperation and short-range competition.' },
        { at: 12.8, say: 'The BCS builds invisible boundaries; the FCS fills in seen surfaces.', concept: 'BCS and FCS' },
        { at: 17.2, say: 'FACADE: one cell carries form, colour and depth together.' },
        { at: 21.4, say: 'Percepts are constructions, not copies of the world.' },
      ],
      camera: phonedAt([at(0, [0.0, 0.6, 10.4], [0.0, 0.2, 0], 10), at(11, [3.6, 1.6, 7.8], [0.4, 0.2, -0.6], 10), at(17, [3.0, 3.2, -6.2], [0.0, 0.2, -0.6], 10), at(26, [0.2, 0.8, 10.2], [0.0, 0.2, 0], 10)], [[0, [-2.2, -0.2, 0], 4.6], [4.4, [-1.1, -0.1, 0], 3.4], [8.6, [-1.1, 0.2, 0], 6.6], [12.8, [0, 0.2, 0], 9], [17.2, [0, 1.6, 0], 5.8], [21.4, [0, 0.2, 0], 9]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 8.8, dur: 1.6, stagger: 0.3 }, { at: 21.6, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'double-filter', dur: 36, title: 'Two valves, one tank',
      beats: [
        { at: 0.4, say: 'A simple cell: an oriented contrast detector with two lobes.', concept: 'simple and complex cells' },
        { at: 4.6, say: 'Its net input s: light on one lobe minus light on the other.' },
        { at: 9.0, say: 'Half-wave rectified: f(s) = max(s − Γ, 0). One polarity only.' },
        { at: 13.4, say: `Γ = ${GAMMA}, edge ${EDGE}: f = ${f2(SIMPLE.dark)}; reversed ${f2(SIMPLE.reversed)}; uniform ${f2(SIMPLE.uniform)}.` },
        { at: 18.0, say: 'A complex cell adds both polarities: c = f(s) + f(−s).' },
        { at: 22.4, say: 'Case by case this is max(|s| − Γ, 0): full-wave rectification.' },
        { at: 26.8, say: 'Pooling every colour and polarity, it cannot say which drove it.' },
        { at: 31.2, say: 'So colour-blind complex cells are amodal boundary detectors.' },
      ],
      camera: phonedAt([at(1.5, [0.4, 1.0, 10.2], [0.4, 0.4, 0], 10), at(18, [0.6, 1.2, 9.6], [0.6, 0.5, 0], 10), at(36, [0.2, 1.0, 10.0], [0.4, 0.4, 0], 10)], [[0, [-2.6, 0.3, 0], 4.8], [9, [1.45, 0.5, 0], 5.1]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.2 }, { at: 18.2, dur: 1.2, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our pipes: s sweeps between −0.6 and 0.6', up: 0.86 },
    },
    {
      id: 'end-gaps', dur: 30, title: 'Long timbers, a narrow end',
      beats: [
        { at: 0.4, say: 'Sure of orientation, unsure of position wherever lines end or bend.', concept: 'end gaps and end cuts' },
        { at: 5.0, say: 'A thick bar: vertical cells on its sides, horizontal along its end.' },
        { at: 9.6, say: 'A thin line: two vertical bands, and nothing across its end.' },
        { at: 14.2, say: 'Its dark fills too little of a horizontal field: a Type 1 gap.' },
        { at: 18.8, say: `Here widths under ${f2(GAP_WIDTH)} leave a gap; every field size has such widths.` },
        { at: 23.2, say: 'Through the gap, colour would spill out of every line end.' },
        { at: 27.0, say: 'Serifs plug stroke ends in ink.' },
      ],
      camera: phonedAt([at(1.5, [0.0, 0.6, 10.0], [0.0, 0.4, 0], 10), at(16, [0.6, 0.6, 9.2], [0.6, 0.4, 0], 9.5), at(30, [0.0, 0.8, 9.8], [0.0, 0.4, 0], 10)], [[0, [-1.95, 0.1, 0], 4.2], [9.6, [1.95, 0.1, 0], 4.2], [18.8, [0, 0.2, 0], 8], [23.2, [1.95, -0.2, 0], 4.2], [27, [1.45, -0.6, 0], 5]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.6, stagger: 0.3 }, { at: 23.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our cells: lobes 3 long, 0.5 wide, Γ = 0.2', up: 0.86 },
    },
    {
      id: 'end-cuts', dur: 34, title: 'Seesaws at the line end',
      beats: [
        { at: 0.4, say: 'A seesaw at each place: a vertical seat and a horizontal seat.' },
        { at: 4.6, say: 'Stage one: like orientations compete across nearby places.' },
        { at: 9.0, say: 'Mid-line cells feel neighbours on both sides, end cells one: endstopping.' },
        { at: 13.6, say: 'Stage two: perpendicular orientations compete at each place, held level by springs.' },
        { at: 18.2, say: `Past the end: vertical pushed to ${f2(CUT.wv)}, horizontal released to ${f2(CUT.yh)}.` },
        { at: 22.8, say: 'An end cut: a boundary built where no input arrived.' },
        { at: 27.2, say: 'Sharp in position, fuzzy in orientation; V2 cells confirmed both.' },
        { at: 31.2, say: 'It reads a pattern: no single place could decide.' },
      ],
      camera: phonedAt([at(1.5, [0.2, 0.6, 10.0], [0.2, 0.2, 0], 9.5), at(18, [0.6, 0.5, 9.4], [0.4, 0.1, 0], 9.5), at(34, [0.2, 0.6, 9.6], [0.2, 0.2, 0], 9.5)], [[0, [-0.3, 0.3, 0], 3.6], [4.6, [1.1, 0.5, 0], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.4, stagger: 0.3 }, { at: 18.4, dur: 1.4, stagger: 0.3 }, { at: 23.0, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our line: gain 2, inhibition 0.8, range 3', up: 0.86 },
    },
    {
      id: 'neon-explained', dur: 28, title: 'A red canal meets a black seawall',
      beats: [
        { at: 0.4, say: 'Back to neon: black lines meet a red cross on white.' },
        { at: 4.6, say: 'Black outcontrasts red, so its vertical response is the larger.' },
        { at: 9.0, say: `w(red) = max(0, ${NEON.Jred} − ${NEON.k}·${NEON.Jblack}) = ${f2(NEON_GAP.red)}: a Type 2 end gap.` },
        { at: 13.6, say: 'Orientational competition then cuts across each black end.' },
        { at: 18.0, say: 'Bipoles join four end cuts into a circle; red seeps inside.' },
        { at: 22.6, say: `Lower the black below ${f2(NEON_GAP.threshold)} and the cracks seal: no neon.` },
      ],
      camera: phonedAt([at(3, [0.0, 6.2, 6.4], [0.0, -1.2, 0], 9.5), at(14, [1.2, 4.6, 5.4], [0.6, -1.4, 0.2], 8.5), at(28, [0.0, 6.0, 6.6], [0.0, -1.2, 0], 9.5)], [[0, [0, -1.8, 0], 6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.4, stagger: 0.3 }, { at: 18.2, dur: 1.6, stagger: 0.3 }, { at: 22.8, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our toy: J(red) 0.4, J(black) 1, k 0.5', up: 0.86 },
    },
    {
      id: 'bipoles', dur: 30, title: 'A rope bridge with two anchors',
      beats: [
        { at: 0.4, say: 'End cuts are fuzzy in orientation, and grouping needs that.' },
        { at: 4.8, say: `Exact alignment has probability 0; a ±5° band catches ${f2(ALIGN.one)}.` },
        { at: 9.4, say: 'A bipole cell: a body and two oriented poles, either side.' },
        { at: 13.8, say: 'It fires on input at its body, or both poles at once.', concept: 'bipole cells' },
        { at: 18.2, say: `Poles capped at 1: one gives ${f2(AND_ONE.sum)} < 1.5; two give ${f2(AND_TWO.sum)}.` },
        { at: 22.8, say: 'So boundaries complete inward between inducers, never outward into space.' },
        { at: 26.8, say: 'Long horizontal connections in V1 have this shape.' },
      ],
      camera: phonedAt([at(2, [0.0, 1.4, 10.2], [0.0, -0.2, 0], 10), at(16, [-1.2, 0.6, 9.2], [-0.2, -0.4, 0], 9.5), at(30, [0.4, 1.2, 10.0], [0.0, -0.2, 0], 10)], [[0, [0, -1, 0], 5.6], [4.8, [1.9, 1.3, -0.6], 3.6], [9.4, [0, -1, 0], 5.6], [18.2, [-3.5, -0.8, -0.4], 3.4], [22.8, [0, -1, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.6, dur: 1.4, stagger: 0.3 }, { at: 14.0, dur: 1.4, stagger: 0.3 }, { at: 18.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our toy: jitter ±10°, poles capped at 1, threshold 1.5', up: 0.86 },
      hold: { at: 29.2, id: 'rope-bridge' },
    },
    {
      id: 'cc-loop', dur: 36, title: 'Paths across a meadow',
      beats: [
        { at: 0.4, say: 'Many fuzzy groupings compete; feedback must choose one.', concept: 'the CC Loop' },
        { at: 4.6, say: 'Bipoles excite like-oriented cells at their own place; helped cells win.' },
        { at: 9.0, say: `Each pass squares and renormalises: ${f2(SHARE0)} grows to ${f2(SHARE3)} in three.` },
        { at: 13.6, say: 'One or two cycles settle it; the same competition made end cuts.' },
        { at: 18.0, say: 'Activities sum like probabilities, but feedback, not formula, decides.' },
        { at: 22.4, say: 'Bayes: write p(H, D) two ways, then divide by p(D).' },
        { at: 26.8, say: `Prior 0.01, hits 0.9, false alarms 0.1: p(H|D) = ${f3(BAYES.post)}.` },
        { at: 31.2, say: 'Easy, but it names no mechanism, and assumes a stationary world.' },
      ],
      camera: phonedAt([at(3, [0.0, 4.4, 6.6], [0.0, -1.3, 0.3], 9), at(18, [0.6, 3.8, 7.0], [0.3, -1.0, 0.3], 9), at(36, [0.0, 3.0, 9.4], [0.4, 0.0, 0], 10)], [[0, [0, -1.8, 0], 7.4], [9, [1.5, -1.3, 1], 6], [22.4, [0, 0.9, -2.3], 4.6], [31.2, [0, -1.5, 0], 7.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.4, stagger: 0.3 }, { at: 27.0, dur: 1.2, stagger: 0.2 }],
      model: { text: 'our loop: the square law; our Bayes numbers', up: 0.86 },
    },
    {
      id: 'coda', dur: 20, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so every line end I see is an illusion?' },
        { at: 4.4, say: 'Ground: an end cut, yes; and chosen groupings carve textures apart.', concept: 'texture segregation' },
        { at: 8.6, say: 'Figure: where one edge stops another, a T-junction pushes it behind?', concept: 'T-junctions' },
        { at: 12.8, say: 'Ground: and a stronger crossing edge makes the other look transparent.', concept: 'transparency' },
        { at: 16.8, say: 'Next: c08, attention and the ART Matching Rule.' },
      ],
      camera: phonedAt([at(2, [0.0, 1.0, 10.0], [0.0, 0.2, 0], 9.5), at(20, [0.0, 1.4, 11.0], [0.0, 0.3, 0], 10)], [[0, [0.4, 0, 0], 8.6], [4.4, [3.45, -0.2, 0], 3], [8.6, [1.05, 0, 0], 3], [12.8, [-2.3, 0.1, 0], 3.4], [16.8, [0.4, 0, 0], 8.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));


export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 4; on Wikipedia, illusory contours and neon colour spreading (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Illusory_contours',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (boundary, filling, gauss, c07-boundary); the orientation field, the toy parameters and the Bayes example are labelled as our models.',
});

export const CAST = Object.freeze([
  part('the BCS and FCS as constructions', 'scaffold', 'wood', 'facades',
    'boundaries tied by long-range cooperation and kept apart by short-range competition, with no surface of their own', 'timber props behind painted fronts, cables tying distant fronts into one street and sandbags parting neighbours',
    'c07.facades', 'A film set is built to deceive; percepts usually fit the world well enough to act on, they are simply not copies.'),
  part('half-wave rectified simple cells', 'valve', 'brass', 'double-filter',
    'two simple cells of opposite polarity, each with threshold Γ, pooled by a complex cell: c = [s − Γ]⁺ + [−s − Γ]⁺ = [|s| − Γ]⁺', 'two brass one-way valves needing a minimum pressure, both emptying into one glass tank',
    'c07.double-filter', 'No light flows across an edge; the valves stand for adding the signals of cells tuned to opposite contrasts.'),
  part('end gaps', 'timber', 'wood', 'end-gaps',
    'oriented complex responses around a line end: a U round a thick bar, nothing across a thin line\'s end', 'long timbers laid where cells respond, their lengths the computed responses, leaving a narrow end open',
    'c07.end-gaps', 'No one chooses timbers: fields are fixed, the plug is made by competition, and the gap exists only for some widths.'),
  part('end cuts', 'seesaw', 'wood', 'end-cuts',
    'tonic vertical and horizontal hypercomplex cells at each place; spatial inhibition lowers the vertical one past the end and releases the horizontal one', 'a seesaw at each place, its vertical seat pressed up by sand beside the line, its horizontal seat dropping',
    'c07.end-cuts', 'Cells are graded, not two-position seesaws; and the iron bar marks a boundary that has no visible colour.'),
  part('Type 2 end gaps and neon spreading', 'dam', 'stone', 'neon-explained',
    'the red boundary near a black one, w(red) = [J(red) − k·J(black)]⁺, broken when J(black) ≥ J(red)/k', 'a low canal wall that cracks where it meets a high black seawall',
    'c07.neon-explained', 'No wall cracks in the brain: a stronger boundary inhibits a weaker one, and colour spreads in a separate surface stream.'),
  part('bipole cells', 'rope bridge', 'thread', 'bipoles',
    'a bipole fires on input at its body, or when both poles get oriented input: capped poles make one alone too little', 'a rope bridge strung only when funnel anchors on both banks catch the thrown line',
    'c07.bipoles', 'A bridge once built stays; bipole firing is graded and lasts only while its inputs last, and no one throws lines.'),
  part('the CC loop choosing a grouping', 'path', 'leaf', 'cc-loop',
    'candidate groupings whose shares are squared and renormalised each feedback cycle until one wins', 'paths across a meadow, each pass flattening the grass of the most used line',
    'c07.cc-loop', 'Walkers have goals and need many passes; cells have none and settle in one or two cycles, and shares are not probabilities.'),
]);
