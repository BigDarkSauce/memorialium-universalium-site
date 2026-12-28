/**
 * Film c14 of Conscious Mind, Resonant Brain (book cmrb), "The laminar cortex": the screenplay (pure data), its index, credit
 * and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c14) and coverage/s4.json; narration in our own words
 * from phase3/ch10.md. Chapter 10 prints no equation: every form shown is the book's printed shunting law (ch02) or its
 * reconstruction, every number is our model's (./c14-values.js), and each computing scene says so with a model badge.
 *
 *   loom             one iron loom frame, three threads: one canonical laminar circuit (ch10.A.1-A.3)
 *   frost-breath     frost bridges a gap between two seeds; breath only clouds what is etched (ch10.B.1, B.2)
 *   two-camps        Helmholtz against Kanizsa, settled by one shared decision circuit (ch10.B.3)
 *   trough           three properties of laminar computing and the three pairs they unify (ch10.C.1, C.3)
 *   race             trading certainty for speed: time to the spout rises with competing channels (ch10.C.2)
 *   two-banks        the rope bridge: one-against-one, two-against-one, the shared pool (ch10.F.1, F.2)
 *   balance          learned balance, seizure and silence, three inhibitions (ch10.F.3)
 *   pedestals        candles on wax pedestals: folded feedback chooses the strongest grouping (ch10.G.1-G.3)
 *   aqueduct         locks that open only when the river rises: laminar attention paths (ch10.I.1-I.3)
 *   stepping-stones  a path that lays its own mortar: a grouping primes itself (ch10.J.1-J.3)
 *   your-loom        the hold: attention, flanks and the crossover on one column of the loom; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, phonedAt } from './c14-kit.js';
import * as V from './c14-values.js';

const { f3 } = V;
const MODEL = { text: V.OURS, up: 0.86 };
/** The excitation of one and two flanks, w (L + R), shown in the bridge's subtraction. */
const ONE_EX = V.ONE.excitation;
const TWO_EX = V.TWO.excitation;

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c14',
  title: 'The laminar cortex',
  scenes: [
    {
      id: 'loom', dur: 28, title: 'One frame, many threads',
      beats: [
        { at: 0.4, say: 'Almost every thinking area of cortex is built of the same six layers.', concept: 'Laminar Computing' },
        { at: 4.6, say: 'Inputs arrive at 4 and 6; layer 2/3 groups along long horizontal axons.' },
        { at: 8.8, say: 'The shuttle runs down to 6 and folds back into 4: one fixed path.' },
        { at: 13.0, say: 'Strung with other threads it weaves depth, speech, or a list of plans.' },
        { at: 17.2, say: 'With Ross, 1997: the grouping models and the attention models met in the layers.' },
        { at: 21.4, say: 'Stable learning needs a modulatory gate; grouping and attention both reuse it.' },
        { at: 25.2, say: 'No weaver re-strings this loom: cortex tunes its own wiring by learning.' },
      ],
      camera: phonedAt([cam(0, [-0.2, 0.4, 6.4], [-0.2, 0.2, 0], 6), cam(9, [0.2, 0.5, 8.4], [0.2, 0.2, 0], 8), cam(18, [0.4, 0.8, 12.2], [0.4, 0.0, 0], 12), cam(28, [0.4, 0.9, 12.6], [0.4, 0.0, 0], 12.5)],
        [[0, [-0.6, 0.0, 0], 5.0], [8.8, [0.3, -0.2, 0], 5.0], [13.4, [-1.8, -0.4, 0.4], 6.4], [16.4, [1.82, -0.4, 0.4], 6.4], [18.6, [0, 1.3, -0.6], 7.0], [21.8, [0, 1.1, -0.6], 6.5], [25.4, [0, -0.6, 0], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }, { at: 25.4, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'frost-breath', dur: 26, title: 'Frost and breath on one pane',
      beats: [
        { at: 0.4, say: 'Grouping is frost: it grows inward from two seeds and bridges an empty gap.' },
        { at: 4.6, say: 'Attention is breath: it clouds only lines already etched on the glass.' },
        { at: 8.8, say: `Alone, attention's on-centre holds a cell at ${f3(V.ALONE)}, below its threshold 0.1.`, concept: 'modulatory on-centre' },
        { at: 13.0, say: 'Both make a faint line readable and leave a deep one nearly unchanged.' },
        { at: 17.2, say: 'Both suppress rivals; attention picks groupings, and spreads along their contours.' },
        { at: 21.4, say: 'One seed alone grows nothing: a bipole needs inducers on both sides.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.5, 9.0], [0, 0.3, 0], 9), cam(13, [0.3, 0.4, 8.6], [0.2, 0.3, 0], 9), cam(26, [0.0, 0.5, 9.2], [0, 0.3, 0], 9)],
        [[0, [-1.85, 1.1, 0], 3.8], [4.6, [-0.9, 0.8, 0], 5.6], [9.2, [0, -1.1, 1.0], 5.6], [13.0, [0, 0.05, 0.5], 7.4], [17.6, [0, -1.0, 1.0], 5.6], [21.6, [0.6, -0.2, 0.5], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.4, stagger: 0.3 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }],
      model: MODEL,
    },
    {
      id: 'two-camps', dur: 16, title: 'Helmholtz against Kanizsa',
      beats: [
        { at: 0.4, say: 'Helmholtz: unconscious inference shapes every percept. Kanizsa: grouping is automatic.' },
        { at: 4.4, say: 'Both right: grouping forms unattended, and expectation picks among ambiguous groupings.' },
        { at: 8.6, say: 'Seeing and knowing share one decision circuit, so each perturbs the other.', concept: 'attention-preattention interface' },
        { at: 12.6, say: 'Prediction: attention should bias groupings most where evidence is ambiguous.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.6], [0, 0.2, 0], 9.5), cam(16, [0.0, 0.7, 9.8], [0, 0.2, 0], 9.5)],
        [[0, [0, -0.3, 0], 7.8], [9.0, [0, -0.95, 0.2], 4.4], [12.6, [0, 0.7, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 8.8, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'trough', dur: 24, title: 'One stream into a shared trough',
      beats: [
        { at: 0.4, say: 'Three properties: stable self-organised learning, competitive fusion in 6-to-4, analog coherence.' },
        { at: 4.6, say: 'Fusion must compete: an added top-down signal could fire cells by itself.' },
        { at: 8.8, say: `Shunting keeps ratios: inputs 1:2:1 give ${f3(V.NORM1.x[0])}, ${f3(V.NORM1.x[1])}, ${f3(V.NORM1.x[0])}.`, concept: 'analog sensitivity' },
        { at: 13.0, say: `Ten times brighter: ${f3(V.NORM10.x[0])}, ${f3(V.NORM10.x[1])}, ${f3(V.NORM10.x[0])}. The total stays below 1.` },
        { at: 17.2, say: 'Feedforward when clear, feedback when contested; a latch that stays analog.' },
        { at: 21.0, say: 'Water is conserved; activity is only bounded, and losers are inhibited.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 10.4], [0, 0.0, 0], 10.5), cam(12, [0.2, 0.5, 10.0], [0.1, 0.0, 0], 10.5), cam(24, [0.0, 0.6, 10.4], [0, 0.0, 0], 10.5)],
        [[0, [2.4, 0.9, -0.3], 5.8], [9.2, [-3.0, -0.5, 0.3], 4.4], [17.6, [2.4, 0.9, -0.3], 5.8], [21.2, [-3.0, -1.0, 0.3], 4.6]]),
      shots: [{ at: 0.4, dur: 0.8, stagger: 0.1, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.2, dur: 1.0, stagger: 0.2 }],
      model: MODEL,
    },
    {
      id: 'race', dur: 28, title: 'The race to the spout',
      beats: [
        { at: 0.4, say: 'n equal groupings, input 1 each: dx/dt = −(A + S)x + B·I.' },
        { at: 4.6, say: 'From rest: x(t) = x*(1 − e^(−(A+S)t)), with ceiling x* = B/(A + n).' },
        { at: 8.8, say: 'Solve x(t) = G: t = −ln(1−G/x*)/(A+S), only if x* > G.' },
        { at: 13.0, say: `One channel spills at ${f3(V.RACE[0].time)}; two ${f3(V.RACE[1].time)}; three ${f3(V.RACE[2].time)}; four ${f3(V.RACE[3].time)}.` },
        { at: 17.2, say: `Eight channels: ceiling ${f3(V.RACE[4].ceiling)}, under the spout. No output, ever.` },
        { at: 21.4, say: `The floor tilts: feedback lifts the fullest to ${f3(V.TILT.rows[1].ceiling)}; it spills at ${f3(V.TILT.rows[1].time)}.` },
        { at: 25.2, say: 'A self-timing circuit: no clock, it waits only as long as evidence needs.' },
      ],
      camera: phonedAt([cam(1.6, [-0.2, 0.4, 10.2], [-0.2, 0.0, 0], 10.5), cam(16, [-0.4, 0.2, 9.4], [-0.4, -0.2, 0], 10), cam(28, [-0.2, 0.4, 10.2], [-0.2, 0.0, 0], 10.5)],
        [[0, [2.3, 0.45, -0.1], 5.15], [13.4, [-2.6, -0.6, 0.3], 4.8], [15.0, [2.3, 0.45, -0.1], 5.15], [18.8, [-2.6, -0.6, 0.3], 4.8], [21.9, [2.3, 0.45, -0.1], 5.15], [26.0, [-2.6, -0.6, 0.3], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our model: A = B = 1, spout G = 0.15; RK4 agrees to three places', up: 0.86 },
    },
    {
      id: 'two-banks', dur: 28, title: 'A rope bridge from both banks',
      beats: [
        { at: 0.4, say: 'Layer 2/3 pools both polarities and groups inward, never outward from one edge.', concept: 'bipole grouping in layer 2/3' },
        { at: 4.6, say: 'u = b + w(L + R) − vS/(a + S): one shared pool.' },
        { at: 8.8, say: `One bank: ${f3(ONE_EX)} − ${f3(V.ONE.inhibition)} = ${f3(V.ONE.u)}, under 0.3. The rope sags.` },
        { at: 13.0, say: `Both banks: ${f3(TWO_EX)} − ${f3(V.TWO.inhibition)} = ${f3(V.TWO.u)}. The counterweight cannot double.` },
        { at: 17.2, say: `A post from below, b = 0.5, holds a span alone: ${f3(V.POST.u)}.` },
        { at: 21.4, say: `Unshared pools would give ${f3(V.CASES.unshared.u)} for two flanks: never a bridge.` },
        { at: 25.0, say: 'Real bipole fields are graded and recurrent: many overlapping spans, not one rope.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 10.6], [0, 0.0, 0], 11), cam(15, [0.3, 1.2, 10.2], [0.2, 0.0, 0], 11), cam(28, [0.0, 2.2, 10.0], [0, -0.2, 0], 11)],
        [[0, [0, 0.6, 0], 6.8], [4.8, [0, 2.9, -0.8], 6.6], [9.2, [0, -0.2, 0.5], 7.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our model: w = v = 1, a = 0.1, threshold 0.3', right: 0.1, up: 0.6 },
    },
    {
      id: 'balance', dur: 18, title: 'Learning the counterweight',
      beats: [
        { at: 0.4, say: 'Excitation far above inhibition spreads like a seizure; far below, nothing groups.' },
        { at: 4.4, say: `Excitation 1.3: one flank fires (${f3(V.CASES.strongExcitation.u)}). Excitation 0.6: two cannot (${f3(V.CASES.weakExcitation.u)}).` },
        { at: 8.6, say: `Inhibition learns to track: dz/dt = L(w − z); net ${f3(V.BAL[0].net)}, ${f3(V.BAL[1].net)}, ${f3(V.BAL[2].net)}.` },
        { at: 12.8, say: 'Three inhibitions: spatial 6-to-4, orientational in 4, orientational in 2/3.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.1, 0], 10), cam(18, [0.2, 0.8, 9.4], [0.1, 0.1, 0], 10)],
        [[0, [-0.1, 0.4, 0], 8.4], [5.2, [-1.84, -0.3, 0.4], 6.0], [7.6, [1.9, -0.3, 0.4], 6.1], [9.6, [0, 0.9, -0.3], 7.8], [13.2, [0, 2.1, -0.5], 6.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.8 }, { at: 4.6, dur: 0.6, stagger: 0.2 }, { at: 8.8, dur: 1.0, stagger: 0.2 }, { at: 13.0, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our model: w = L = 1 (Grossberg and Williamson 2001 learned the balance)', up: 0.86 },
    },
    {
      id: 'pedestals', dur: 28, title: 'Candles on wax pedestals',
      beats: [
        { at: 0.4, say: 'Rival groupings: 2/3 to 6, 6 to 4, back to 2/3. Folded feedback.', concept: 'folded feedback' },
        { at: 4.6, say: 'The on-centre firms the strongest pedestal; the off-surround cuts the others\' legs.' },
        { at: 8.8, say: `Shares 0.40, 0.35, 0.25; squared and renormalised: ${f3(V.FF.cycles[1][0])}, ${f3(V.FF.cycles[1][1])}, ${f3(V.FF.cycles[1][2])}.` },
        { at: 13.0, say: `Then ${f3(V.FF.cycles[2][0])}, ${f3(V.FF.cycles[2][1])}, ${f3(V.FF.cycles[2][2])}; then ${f3(V.FF.cycles[3][0])}, ${f3(V.FF.cycles[3][1])}, ${f3(V.FF.cycles[3][2])}.` },
        { at: 17.2, say: `The winner stays analog: evidence 0.5 holds ${f3(V.FF.level)}, evidence 2 ${f3(V.FF_STRONG.level)}.` },
        { at: 21.4, say: 'Predicted: a weak ambiguous output from V2, then a larger, faster burst.' },
        { at: 25.2, say: 'Melted wax stays melted; a lost grouping returns when its input does.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.8], [0, 0.0, 0], 10), cam(15, [0.4, 0.6, 9.2], [0.3, 0.0, 0], 10), cam(28, [-0.2, 0.7, 9.8], [-0.2, 0.0, 0], 10)],
        [[0, [-0.6, 0.3, 0], 8.2], [13.4, [0, 1.3, -0.4], 7.6], [17.6, [0, 1.2, -0.4], 7.4], [21.8, [0, 2.75, -0.8], 7.3], [25.6, [-0.6, 0.3, 0], 8.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.4, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: square-law signal', right: 0.31, up: -0.1 },   // between the second and third candles
    },
    {
      id: 'aqueduct', dur: 26, title: 'Locks that wait for the river',
      beats: [
        { at: 0.4, say: 'Layer 6 of V1 sends an on-centre off-surround down to the LGN.' },
        { at: 4.6, say: 'From V2: layer 6 to V1\'s layer 1, then 5, then 6, then 4.' },
        { at: 8.8, say: 'The same six storeys repeat up the staircase: a self-similar hierarchy.', concept: 'self-similar hierarchy' },
        { at: 13.0, say: `A learned balance, J = 0.9, holds every basin's layer 4 at ${f3(V.PRIMED)}.` },
        { at: 17.2, say: `The river rises under V1: only that lock opens, ${f3(V.CHAIN_IN.levels[3].layer4)}. Priming without hallucination.` },
        { at: 21.4, say: 'How priming weakens over many steps is left open by the author.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 12.6], [0.0, 0.4, 0], 12.5), cam(13, [0.4, 0.9, 11.6], [0.4, -0.1, 0], 12), cam(26, [0.6, 0.6, 11.2], [0.6, -0.4, 0], 12)],
        [[0, [3.3, -0.6, 0], 4.6], [4.8, [0.6, 0.8, 0], 6.6], [9.0, [-1.0, 0.6, 0], 8.0], [13.4, [1.6, 2.0, -0.8], 5.6], [17.8, [1.6, 0.4, -0.3], 5.4], [21.6, [-1.0, 0.6, 0], 8.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our model: A = B = C = 1, E = 1, J = 0.9, threshold 0.1', up: 0.86 },
    },
    {
      id: 'stepping-stones', dur: 24, title: 'A path that lays its own mortar',
      beats: [
        { at: 0.4, say: 'An illusory contour fires cells with no input: does it break the matching rule?' },
        { at: 4.6, say: `No: 2/3 feeds 6 at every stone; layer 4 is matched, held at ${f3(V.SP.stones[3].layer4)}.` },
        { at: 8.8, say: `A stray stone gets only the off-surround: ${f3(V.SP.stray.x0)} falls to ${f3(V.SP.stray.x)}.` },
        { at: 13.0, say: `Only co-active stones wire: mortar sets in ${f3(V.SP.stones[3].setTime)}, never under the stray.` },
        { at: 17.2, say: `A lantern at the middle stone: ${f3(V.SP_LIT.stones[3].setTime)}, hardening travels outward along the line.` },
        { at: 21.0, say: 'Mortar sets for good; learning stays gradual and reversible.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 3.2, 8.8], [0, -0.8, 0], 10), cam(13, [0.4, 2.6, 8.2], [0.3, -0.8, 0], 10), cam(24, [0.0, 3.0, 8.8], [0, -0.8, 0], 10)],
        [[0, [0, -0.8, 0.3], 7.6], [5.0, [0, 1.25, -1.6], 6.4], [9.2, [0.1, -0.4, 0.9], 5.4], [13.4, [0, 0.3, -0.6], 5.8], [17.6, [0, 0.9, -1.4], 5.75], [21.2, [0, -0.6, 0.5], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our toy: E_t = 1, J_t = 0.9, surround 0.5, learning rate 1, lantern bias 0.3', right: 0.1, up: 0.92 },
    },
    {
      id: 'your-loom', dur: 22, title: 'Your turn at the loom',
      beats: [
        { at: 0.4, say: 'One column of the loom: layer 4 below, its 2/3 grouping cell above.' },
        { at: 4.4, say: `Attention alone warms layer 4 to ${f3(V.ALONE)}; one flank leaves 2/3 under 0.3.` },
        { at: 8.4, say: 'Your turn: switch attention on, add flanks, raise the input past the crossover.' },
        { at: 13.4, say: 'Figure: so attention can only prime, and grouping needs both banks?' },
        { at: 16.6, say: 'Ground: and one fold, 6 into 4, decides for both. Next: c15, depth.' },
      ],
      camera: phonedAt([cam(1.6, [0.6, 0.4, 10.6], [0.6, 0.0, 0], 10.5), cam(22, [0.6, 0.5, 10.8], [0.6, 0.0, 0], 10.5)],
        [[0, [-1.7, -0.2, 0], 4.4], [4.8, [2.35, 0.45, -0.3], 4.8], [8.4, [0.4, 0.2, 0], 8.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 13.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our model: E_t = 1, J_t = 0.8 (bias 0.2), w = v = 1, a = 0.1', up: 0.86 },
      hold: { at: 11.2, id: 'loom' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 10; on Wikipedia, cerebral cortex and illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Cerebral_cortex',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Chapter 10 prints no equation: the forms are the book\'s printed shunting laws (ch02) and their reconstruction, and every number is our model\'s, computed by js/core/cmrb (laminar, boundary, shunting, c14-laminar). On the wax pedestals our toy is a square-law signal per cycle, and the winner keeps the analog level E/(1 + E).',
});

export const CAST = Object.freeze([
  part('one canonical laminar circuit', 'loom', 'iron', 'loom',
    'one canonical laminar circuit', 'one cast-iron loom frame strung with different threads',
    'c14.loom', 'A hand appears and re-strings a frame by itself as threads re-arrange without any weaver, with a caption that the cortex tunes its own wiring by learning, which no loom does.'),
  part('grouping versus attention', 'frost', 'ice', 'frost-breath',
    'grouping versus attention', 'frost on a window versus breath on a window',
    'c14.frost-breath', 'A single frost seed is placed alone and the frost is stopped from spreading outward, captioned that grouping needs inducers on both sides, unlike real frost.'),
  part('bipole two-against-one', 'rope bridge', 'thread', 'two-banks',
    'bipole two-against-one', 'a rope bridge anchored from both banks',
    'c14.two-banks', 'A third post off the line pulls at an angle and no bridge forms, and a caption notes that real bipole fields are graded and recurrent, with many overlapping spans rather than one rope.'),
  part('folded feedback choosing', 'candle', 'wax', 'pedestals',
    'folded feedback choosing', 'candles on pedestals of melting wax',
    'c14.pedestals', 'Input changes and a softened pedestal re-forms, captioned that groupings are reversible, unlike melted wax; the winner\'s flame keeps a height that tracks its evidence rather than flaring to maximum.'),
  part('laminar attention paths', 'aqueduct', 'water', 'aqueduct',
    'laminar attention paths', 'a stepped aqueduct of locks that only open when the river below rises',
    'c14.aqueduct', 'A caption marks that real priming effects weaken with distance in a way the author leaves open, shown by the water level dropping slightly at each step with a question mark.'),
]);

