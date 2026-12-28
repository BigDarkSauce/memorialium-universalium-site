/**
 * Film c11 of Conscious Mind, Resonant Brain (book cmrb), "Seeing a changing world": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c11) and coverage/s3.json; narration in our own
 * words from phase3/ch07.md (A, B, C, D). Every number in a caption is computed (./c11-values.js); the parameter set each
 * scene uses (COVERAGE or STUDY of js/core/cmrb/persistence.js) is named on screen, and every millisecond is labelled ours.
 *
 *   comet-tail      a torch crossing a dark wall leaves a comet tail of embers; a wind follows only the mover (ch07.A.1)
 *   feedback-keeps  filings that stay after the magnet: hysteresis, unlumping, the Embedding Constraint (ch07.A.2, A.3)
 *   crosswise       twin millraces set crosswise: the four dipole ingredients in the BCS (ch07.C.1, C.2)
 *   rebound-law     the gate law and the rebound, line by line, on the two reservoir gauges (ch07.C.3)
 *   reset-blade     a rope bridge cut by crosswise blades; its loaded neighbour untouched (ch07.D.1, D.2)
 *   four-keys       pull one ingredient at a time and the rebound stops (ch07.D.3)
 *   eight-hourglasses eight hourglasses: the eight properties, and a fading torch marked wrong (ch07.B.1, B.2)
 *   stopwatch       persistence is the reset time; the hold: time the reset yourself (ch07.B.3)
 *   coda            Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, phonedAt } from './c11-kit.js';
import { f2, f3, COV, COV_J, ABL, UNRECT, HYST, REAL50, SET_COVERAGE, SET_STUDY, COVERAGE } from './c11-values.js';

/** The tonic input of the COVERAGE set (shown products I · z). */
const COVERAGE_I = COVERAGE.I;

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c11',
  title: 'Seeing a changing world',
  scenes: [
    {
      id: 'comet-tail', dur: 30, title: 'A comet tail of embers',
      beats: [
        { at: 0.4, say: 'A torch crosses a dark wall; a second torch stands still.' },
        { at: 4.8, say: 'Where boundaries hold themselves on, embers stay lit behind it.' },
        { at: 9.4, say: 'Without reset, every moving thing would drag a comet tail of outlines.' },
        { at: 14.0, say: 'Anything drawn later on the tail is blotted out.' },
        { at: 18.6, say: 'Reset must follow the mover and spare the still torch.', concept: 'boundary reset' },
        { at: 23.2, say: 'The eyes\' small jiggles already make such transients in still scenes.' },
        { at: 26.8, say: 'Embers cool by themselves; boundaries are held, and must be cut.' },
      ],
      camera: phonedAt([cam(0, [-2.6, 0.9, 8.2], [-2.6, 0.2, 0], 8.5), cam(10, [-0.6, 0.9, 8.4], [-0.6, 0.2, 0], 8.5), cam(20, [0.6, 1.0, 9.0], [0.4, 0.2, 0], 9.5), cam(30, [0.2, 1.0, 9.6], [0.2, 0.2, 0], 10)], [[0, [-3.4, -0.1, 0], 4.2], [5.4, [-3.0, 0.0, 0], 4.6], [9.8, [-1.7, 0.1, 0], 5.6], [14.4, [-1.6, 0.2, 0], 5.0], [19.4, [2.4, 0.1, 0], 5.4], [23.8, [-1.6, 0.2, 0], 5.0], [27.0, [0.2, 0.3, 0], 7.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.6, stagger: 0.3 }, { at: 9.6, dur: 1.6, stagger: 0.3 }, { at: 14.2, dur: 1.2, stagger: 0.2 }, { at: 18.8, dur: 2.0, stagger: 0.4 }, { at: 23.4, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'feedback-keeps', dur: 28, title: 'Filings that stay',
      beats: [
        { at: 0.4, say: 'The loop that chooses the strongest boundary also keeps it: hysteresis.', concept: 'hysteresis' },
        { at: 4.8, say: 'Like filings that stay arranged after the magnet is lifted away.' },
        { at: 9.2, say: `Left alone, our model's boundary lasts ${f2(HYST)} ms; with reset, ${f2(REAL50.T)} ms.` },
        { at: 13.6, say: 'The cure is a refinement: habituative gates on existing pathways.' },
        { at: 18.0, say: 'Old explanations survive: they used steady gate values, like fixed weights.' },
        { at: 22.4, say: 'A boundary system blind to motion would break the Embedding Constraint.' },
        { at: 25.4, say: 'Form and motion streams part ways at the next station.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 8.8], [0, 0.2, 0], 9.5), cam(14, [0.4, 0.9, 8.4], [0.3, 0.2, 0], 9.5), cam(28, [0.2, 1.0, 9.0], [0.1, 0.2, 0], 9.5)], [[0, [-2.7, 0.3, 0], 4.2], [10.0, [2.3, 1.45, -0.1], 3.6], [13.6, [2.3, 0.85, -0.1], 5.4], [22.4, [2.3, 0.6, -0.1], 5.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.4, stagger: 0.3 }, { at: 9.4, dur: 1.2, stagger: 0.2 }, { at: 13.8, dur: 1.2, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: SET_STUDY, up: 0.86 },
    },
    {
      id: 'crosswise', dur: 32, title: 'Twin millraces set crosswise',
      beats: [
        { at: 0.4, say: 'Two millraces set crosswise: a horizontal and a vertical orientation channel.' },
        { at: 4.8, say: 'One trickle feeds both: tonic arousal, the end-cut cells\' own activity.' },
        { at: 9.2, say: 'Each race drains its reservoir: transmitter used faster than it is made.', concept: 'habituative gates in the BCS' },
        { at: 13.6, say: 'The wheels push against each other: orientational competition, after the gates.' },
        { at: 18.0, say: 'The extra stream stops; the rested vertical race surges ahead.', concept: 'perpendicular rebound' },
        { at: 22.4, say: 'A wheel counts only past its stop: rectified outputs.' },
        { at: 26.6, say: 'Four ingredients already in the BCS make it a field of gated dipoles.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.6, 13.0], [0, -0.1, 0], 12.5), cam(16, [0.0, 2.2, 12.6], [0, -0.2, 0], 12.5), cam(32, [0.0, 2.4, 13.0], [0, 0.0, 0], 12.5)], [[0, [-3.4, -0.4, 0], 4.4], [5.2, [0, -0.2, -0.3], 9.4], [9.4, [-3.4, -0.4, 0], 4.4], [13.8, [0, 0.6, -0.4], 6.6], [18.2, [0.9, 0.0, 0], 9.4], [22.6, [0, 0.6, -0.4], 6.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.2, stagger: 0.3 }, { at: 9.4, dur: 1.2, stagger: 0.2 }, { at: 13.8, dur: 1.2, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: SET_COVERAGE, up: 0.86 },
    },
    {
      id: 'rebound-law', dur: 30, title: 'The gauges, line by line',
      beats: [
        { at: 0.4, say: 'The gate law: refill toward B, drain in proportion to use.' },
        { at: 4.6, say: 'At rest refill balances drain: z equals AB over A plus S.' },
        { at: 8.8, say: `The vertical race carries I alone: its reservoir sits at ${f3(COV.y2)}.` },
        { at: 13.0, say: `The horizontal race carries I plus J: drained to ${f3(COV.y1)}.` },
        { at: 17.2, say: `While J flows, horizontal wins: ${f3(COV.T1)} against ${f3(COV.T2)}.` },
        { at: 21.4, say: `J stops: both carry I, ${f3(COVERAGE_I * COV.y1)} against ${f3(COVERAGE_I * COV.y2)}: rebound ${f3(COV.rebound)}.` },
        { at: 25.6, say: `Stronger input drains deeper: J = 2 rebounds ${f3(COV_J[1].rebound)}, J = 4 ${f3(COV_J[2].rebound)}.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.9, 9.0], [0, 0.0, 0], 9.5), cam(15, [0.2, 0.8, 8.6], [0.1, 0.0, 0], 9.5), cam(30, [0.0, 0.9, 9.0], [0, 0.1, 0], 9.5)], [[0, [2.35, 0.55, -0.3], 6.6], [4.6, [2.35, 0.75, -0.1], 5.0], [8.8, [-2.7, -0.9, 0], 4.6], [10.6, [2.35, 0.55, -0.1], 4.4], [13.0, [-2.7, -0.9, 0], 4.6], [14.8, [2.35, 0.55, -0.1], 4.4], [17.2, [2.35, 0.3, -0.1], 4.9], [25.6, [2.35, 0.2, -0.1], 4.9], [27.4, [-2.7, -0.9, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }],
      model: { text: SET_COVERAGE, up: 0.86 },
    },
    {
      id: 'reset-blade', dur: 30, title: 'A bridge cut by crosswise blades',
      beats: [
        { at: 0.4, say: 'A rope bridge: a horizontal boundary held taut by posts pulling together.' },
        { at: 4.8, say: 'Bipole and hypercomplex cells excite each other; unreset, the grouping stays.' },
        { at: 9.2, say: 'The load leaves: the horizontal input stops, its gate already drained.' },
        { at: 13.6, say: 'Vertical cells at those places rebound: crosswise blades spring up.' },
        { at: 18.0, say: 'They inhibit the horizontal bipoles, by spatial impenetrability: the ropes part.', concept: 'spatial impenetrability' },
        { at: 22.4, say: 'The loaded bridge beside it is untouched: reset is form-sensitive.' },
        { at: 26.0, say: 'One circuit forms boundaries and resets them; ropes re-form when input returns.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.8, 10.6], [0, 0.0, -0.6], 11), cam(15, [0.6, 1.6, 10.0], [0.3, 0.0, -0.6], 11), cam(30, [0.2, 1.8, 10.8], [0.1, 0.1, -0.6], 11)], [[0, [-1.0, 0.1, 0.4], 5.6], [22.6, [1.1, 0.5, -1.6], 5.8], [26.2, [0.1, 0.2, -0.6], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.4, dur: 1.2, stagger: 0.2 }, { at: 13.8, dur: 1.2, stagger: 0.2 }, { at: 18.2, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.0, stagger: 0.2 }, { at: 26.2, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'four-keys', dur: 28, title: 'Pull one key at a time',
      beats: [
        { at: 0.4, say: `All four ingredients in place: the rebound at offset is ${f3(ABL.intact)}.` },
        { at: 4.6, say: `Freeze the reservoirs: no habituation, rebound ${f3(ABL.noGates)}; comet tails return.` },
        { at: 8.8, say: `Remove tonic arousal: the gates differ, but nothing reads them: ${f3(ABL.noArousal)}.` },
        { at: 13.0, say: `Remove perpendicular competition: the drained channel just falls silent: ${f3(ABL.noOpponent)}.` },
        { at: 17.2, say: `Remove rectification: during input the vertical channel would send ${f3(UNRECT)}.` },
        { at: 21.4, say: 'Every ingredient is needed: the rebound emerges; no part makes it alone.' },
        { at: 24.8, say: 'And without the bipole loop, no completed illusory contours either.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 10), cam(14, [0.2, 1.0, 9.2], [0.1, 0.0, 0], 10), cam(28, [0.0, 1.1, 9.6], [0, 0.1, 0], 10)], [[0, [3.9, -0.1, 0], 3.8], [4.6, [-0.9, -0.4, 0], 7.8], [6.0, [3.9, 0.1, 0], 3.8], [8.8, [-0.9, -0.4, 0], 7.8], [10.2, [3.9, 0.1, 0], 3.8], [13.0, [-0.9, -0.4, 0], 7.8], [14.4, [3.9, 0.1, 0], 3.8], [17.4, [4.0, -0.4, 0], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: SET_COVERAGE, up: 0.86 },
    },
    {
      id: 'eight-hourglasses', dur: 32, title: 'Eight hourglasses',
      beats: [
        { at: 0.4, say: 'Persistence: how long a percept lasts after its image shuts off.', concept: 'visual persistence' },
        { at: 4.8, say: 'Not an afterimage: the MacKay rings are a different, opponent percept.' },
        { at: 9.2, say: 'Real contours: longer or brighter flashes persist for less time.' },
        { at: 13.6, say: 'Adapting to the same orientation shortens it; perpendicular lengthens it.' },
        { at: 18.0, say: 'A farther or a later mask lets it last longer.' },
        { at: 22.4, say: 'Illusory contours outlast real ones, rising then falling with inducer time.', concept: 'persistence of real and illusory contours' },
        { at: 26.8, say: 'A fading trace predicts the opposite: longer, brighter, longer-lasting. Wrong.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 12.4], [0.0, 0.1, 0], 11.5), cam(11.6, [-0.8, 0.8, 10.6], [-0.8, 0.5, 0], 10), cam(20.4, [0.8, 0.2, 10.6], [0.8, -0.3, 0], 10), cam(28.6, [1.0, 0.6, 12.8], [1.0, 0.1, 0], 12.5), cam(32, [1.0, 0.7, 13.0], [1.0, 0.1, 0], 12.5)], [[0, [0, 0.3, 0], 8.6], [9.8, [-2.2, 1.0, 0], 4.4], [14.0, [2.3, 1.0, 0], 4.4], [18.4, [-2.2, -1.05, 0], 4.4], [22.8, [2.2, -1.05, 0], 4.4], [27.2, [5.55, 1.2, -0.8], 2.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.4, dur: 1.2, stagger: 0.2 }, { at: 13.8, dur: 1.2, stagger: 0.2 }, { at: 18.2, dur: 1.2, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }, { at: 27.0, dur: 1.2, stagger: 0.2 }],
      model: { text: SET_STUDY, up: 0.86 },
    },
    {
      id: 'stopwatch', dur: 30, title: 'Time the reset',
      beats: [
        { at: 0.4, say: 'Francis and Grossberg: persistence is the time to reset the boundary.', concept: 'linking hypothesis' },
        { at: 4.8, say: 'Flash on: the horizontal reservoir drains while the bridge holds.' },
        { at: 9.2, say: `Flash off: the vertical race rebounds by ${f3(REAL50.rebound)}, and blades rise.` },
        { at: 13.6, say: `The bridge falls after ${f2(REAL50.T)} ms of our model: that is persistence.` },
        { at: 18.0, say: 'Once the boundary breaks, the colour filled in within it drains away.' },
        { at: 22.4, say: 'Illusory contours exist only after cortical grouping: persistence is decided there.' },
        { at: 25.8, say: 'Your turn: time the reset yourself.' },
      ],
      camera: phonedAt([cam(1.6, [-0.6, 1.4, 13.4], [-0.6, 0.5, 0], 12.5), cam(15, [-0.6, 1.3, 13.0], [-0.6, 0.5, 0], 12.5), cam(30, [-0.4, 1.4, 13.4], [-0.4, 0.5, 0], 12.5)], [[0, [0, 2.0, -1.0], 6.4], [5.0, [-3.6, -0.6, 0], 4.2], [9.6, [1.6, 0.8, -0.5], 6.0], [13.8, [-4.3, 2.1, 0], 4.2], [18.2, [0, 2.4, -1.0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 18.2, dur: 1.2, stagger: 0.2 }, { at: 22.6, dur: 1.2, stagger: 0.2 }],
      model: { text: SET_STUDY, up: 0.86 },
      hold: { at: 27.6, id: 'reset' },
    },
    {
      id: 'coda', dur: 14, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so a boundary that holds itself must also be cut?' },
        { at: 3.8, say: 'Ground: by a rebound, crosswise, only where the input left.' },
        { at: 7.4, say: 'Figure: and the harder the flash, the sooner it lets go.' },
        { at: 10.8, say: 'Next: c12, motion computed from changes.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 10.4], [0, 0.2, 0], 10), cam(14, [0.0, 1.4, 11.4], [0, 0.3, 0], 10.5)], [[0, [0, 1.4, -0.5], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 7; on Wikipedia, persistence of vision and illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Illusory_contours',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (persistence, dipole, c11-reset); rebounds use our COVERAGE set, milliseconds our STUDY set, and the reset constants are ours: the model reproduces directions, not the book\'s milliseconds.',
});

export const CAST = Object.freeze([
  part('boundary reset by rebound', 'millrace', 'water', 'crosswise',
    'two orientation channels with habituative gates, tonic arousal, competition and rectified outputs: a gated dipole', 'twin millraces with draining reservoirs, set crosswise, their wheels pushing one beam',
    'c11.crosswise', 'Transmitters gate signals multiplicatively in synapses, and the orientation channels inhibit each other; the hydraulic push is a picture of that competition.'),
  part('perpendicular rebound cuts a grouping', 'blade', 'iron', 'reset-blade',
    'the vertical rebound at offset inhibiting the horizontal bipole cells that held the vanished boundary', 'crosswise iron blades springing up at the posts of the unloaded bridge only',
    'c11.reset-blade', 'The boundary re-forms whenever input returns; cut ropes are only a picture of inhibition.'),
  part('persistence', 'ember', 'ember', 'comet-tail',
    'boundaries held on by feedback after their input moved on', 'a comet tail of embers behind a moving torch',
    'c11.comet-tail', 'Neurons do not cool like embers; their boundaries persist by mutual excitation and are reset by active inhibition.'),
  part('the eight properties', 'hourglass', 'sand', 'eight-hourglasses',
    'persistence measured against flash duration, luminance, adapter, mask and contour kind', 'a gallery of eight hourglasses, each turned by one knob',
    'c11.eight-hourglasses', 'The hourglasses are a catalogue; the mechanism is the reset circuit of the millraces and the blades.'),
]);
