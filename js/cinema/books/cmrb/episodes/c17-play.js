/**
 * Film c17 of Conscious Mind, Resonant Brain (book cmrb), "Working memory, numbers and chunks": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c17) and coverage/s5.json; narration in our
 * own words from phase3/ch12.md (second half) and ch01. Every number is computed in ./c17-values.js from js/core/cmrb.
 *
 *   candles    candles whose heights are stored activities; a draught reads them largest first (ch12.T.1-T.3)
 *   jars       jars of water on one tray: a common shunt keeps every ratio (ch12.U.1-U.3)
 *   cake       the cake re-sliced as each guest arrives: primacy, recency and the bow derived (ch12.V.1-V.3)
 *   spans      stepping stones: transient span four, immediate span seven, transpositions, von Restorff (ch12.X.1-X.3)
 *   bowls      nesting wax bowls: masking fields choose MYSELF over MY (ch12.Y.1-Y.3)
 *   stencil    a stencil over a dusty pane: phonemic restoration, never from silence (ch12.Z.1-Z.3)
 *   runner     a runner lights lanterns once the route is chosen: cARTWORD (ch12.AB.1-AB.3)
 *   your-cake  the hold: slice the cake yourself; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, phoned } from './c17-kit.js';
import * as V from './c17-values.js';

const { f3, f4, list, heardText } = V;
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => phoned({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) }, PHONE[s.id])) });
/**
 * What a phone shows, caption by caption: 'o' the scene's objects (O), 's' its slate (S), each whole and legible at 390 px
 * (slate letters at least 9 px: height x 390 / span). O and S are [look, span] in world units.
 */
const PHONE = {
  candles: { O: [[-2.2, 0.2, 0], 5.7], S: [[3.0, 0.9, -0.4], 5.4], plan: ['o', 'o', 's', 's', 's', 'o', 's'] },
  jars: { O: [[-2.05, 0.0, 0], 5.9], S: [[3.1, 0.7, -0.3], 5.1], plan: ['o', 'o', 'o', 's', 's', 's', 's'] },
  cake: { O: [[-2.6, -0.8, 0], 6.0], S: [[3.15, 0.0, -0.4], 5.0], plan: ['o', 'o', 's', 's', 'o', 's', 'o', 's'] },
  spans: { O: [[-1.9, -0.8, 0], 6.0], S: [[3.2, 0.5, -0.3], 5.6], plan: ['o', 'o', 's', 's', 'o', 's', 's'] },
  bowls: { O: [[-1.75, 0.3, 0], 6.1], S: [[3.8, 0.5, -0.4], 4.9], plan: ['o', 's', 's', 'o', 'o', 's', 's'] },
  stencil: { O: [[-1.4, 0.0, 0], 5.7], S: [[3.4, 0.5, -0.4], 4.8], plan: ['o', 'o', 's', 'o', 's', 's'] },
  runner: { O: [[-1.3, -0.6, 0], 6.2], S: [[3.8, 0.6, -0.4], 4.2], plan: ['o', 's', 'o', 'o', 's', 'o'] },
  'your-cake': { O: [[-2.6, 0.0, -0.8], 6.6], S: [[-2.6, 0.0, -0.8], 6.6], plan: ['o', 'o', 'o', 'o', 'o'] },
};
const SH = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }];
export const shots = (n) => SH.slice(0, n);

export const PLAY = Object.freeze(keyed({
  id: 'c17',
  title: 'Working memory, numbers and chunks',
  scenes: [
    {
      id: 'candles', dur: 30, title: 'Candles read largest first',
      beats: [
        { at: 0.4, say: 'Short-term memory is activity, reset by a distraction. Your name lives in weights.' },
        { at: 4.6, say: 'Working memory holds a sequence in order; one held event is persistence.' },
        { at: 8.8, say: 'The store: decay, excitation capped at B, and an off-surround that divides.' },
        { at: 13.0, say: `Six items stored: ${list(V.STRONG[5])}. Total ${f3(V.STRONG_TOTAL)}, settling to B−A/c.` },
        { at: 17.2, say: 'A rehearsal wave opens every gate: the tallest flame rings first.', concept: 'Item-and-Order working memory' },
        { at: 21.4, say: `Each rung candle snuffs itself. Read at ${list(V.RO.levels)}.` },
        { at: 25.4, say: 'Freed from every rival, the last rings loudest. Without snuffing: perseveration.' },
      ],
      camera: [cam(0, [0.0, 0.4, 8.8], [0, 0.1, 0], 9), cam(15, [0.3, 0.6, 9.6], [0.2, 0.2, 0], 10), cam(30, [0.0, 0.8, 10.2], [0, 0.2, 0], 10.5)],
      shots: shots(7),
      model: { text: 'our model: f(x) = c·x, A = 0.1, B = 1, items 0.5 on, 0.5 silent', up: 0.86 },
    },
    {
      id: 'jars', dur: 28, title: 'Jars on one tray',
      beats: [
        { at: 0.4, say: 'Storing a list is pointless unless its chunks can be learned stably.', concept: 'LTM Invariance Principle' },
        { at: 4.6, say: 'MY is already learned. MYSELF arrives: must S, E, L, F erode MY?' },
        { at: 8.8, say: 'The rule: new items may shrink old activities, never change their ratios.' },
        { at: 13.0, say: 'Chunk input Tⱼ = Σ xᵢ·zᵢⱼ; a common shunt w gives w·Tⱼ.' },
        { at: 17.2, say: `Ratios survive: T(A)/T(B) = ${f4(V.TA / V.TB)} before, ${f4(V.TA2 / V.TB2)} after halving.` },
        { at: 21.4, say: `After SELF: MY ${f3(V.T_BEFORE.MY)} → ${f3(V.T_AFTER.MY)}, MYSELF holds ${f3(V.T_AFTER.MYSELF)}: longer chunks can win.` },
        { at: 25.0, say: 'Normalization: a bounded total, so each new item takes a share.' },
      ],
      camera: [cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 10), cam(14, [0.3, 1.2, 9.2], [0.2, 0.0, 0], 10), cam(28, [0.0, 1.2, 9.8], [0, 0.0, 0], 10)],
      shots: shots(7),
      model: { text: 'our toy: weights z(A) = (0.7, 0.3), z(B) = (0.2, 0.8); a common shunt w = 0.5', up: 0.86 },
    },
    {
      id: 'cake', dur: 34, title: 'A cake re-sliced for each guest',
      beats: [
        { at: 0.4, say: 'Shunt, then normalize: each arrival keeps w of every seated share.', concept: 'primacy, recency and bowed gradients' },
        { at: 4.6, say: 'First guest: 1. Second: w, 1−w. Third: w², w(1−w), 1−w.' },
        { at: 8.8, say: 'After n guests: x₁ = wⁿ⁻¹, xᵢ = wⁿ⁻ⁱ(1 − w).' },
        { at: 13.0, say: 'Two guests are in primacy order iff w > 1−w: w > 1/2.' },
        { at: 17.2, say: 'Three: w² > w(1−w), but w(1−w) < 1−w. A bow, lowest at 2.' },
        { at: 21.4, say: `w = 0.6, five guests: ${list(V.CAKE, f4)}. Sum exactly 1.` },
        { at: 25.6, say: `Largest first: recall runs ${V.CAKE_ORDER.join(', ')}, the free-recall bow in miniature.` },
        { at: 29.8, say: `The book's fourth row prints (1−w)²(1−w)w: its row sums to ${f4(V.ROW4.printedSum)}.` },
      ],
      camera: [cam(1.6, [0.0, 3.6, 8.2], [0, -0.3, 0], 10), cam(17, [0.4, 3.2, 8.0], [0.2, -0.3, 0], 10), cam(34, [0.0, 3.4, 8.6], [0, -0.3, 0], 10.5)],
      shots: shots(8),
      model: { text: 'the book\'s algebraic model (Fig 12.39), corrected; w = 0.6 is our choice', up: 0.86 },
    },
    {
      id: 'spans', dur: 28, title: 'Stepping stones of seven and four',
      beats: [
        { at: 0.4, say: 'Immediate span, Miller 1956: about seven items, plus or minus two.', concept: 'transient and immediate memory spans' },
        { at: 4.6, say: `Bottom-up alone, our worked case keeps primacy for ${V.TMS} items: the transient span.` },
        { at: 8.8, say: 'uᵢ·wᵢ₊₁ > uᵢ₊₁ settles each pair once; later items never reverse it.' },
        { at: 13.0, say: `A list chunk's support (γ = 0.25) stretches primacy to ${V.IMS}. Cowan: four.` },
        { at: 17.2, say: `Mid-list heights differ by thousandths (${list(V.G9.slice(2, 6))}): noise swaps them.` },
        { at: 21.4, say: 'Raise one item\'s attention and it stands out: the von Restorff effect.' },
        { at: 25.0, say: 'Order needs counting: ranks come from a number line.', concept: 'number and place value' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 10.4], [0, 0.0, 0], 10.5), cam(14, [0.4, 1.0, 10.0], [0.3, 0.0, 0], 10.5), cam(28, [0.0, 1.0, 10.6], [0, 0.0, 0], 11)],
      shots: shots(7),
      model: { text: 'our worked case: u₁ = 1, u∞ = 0.2, φ = 0.8, M = 3, θᵢ = 0.6ⁱ⁻¹, γ = 0.25', up: 0.86 },
    },
    {
      id: 'bowls', dur: 28, title: 'Bowls of every size',
      beats: [
        { at: 0.4, say: 'MY, ELF and SELF are known words. How can MYSELF be learned?', concept: 'Masking Fields' },
        { at: 4.6, say: 'Cells of every size grow self-similarly until their total input is normalized.' },
        { at: 8.8, say: `After M-Y: MY ${f3(V.IN_MY.MY)}, SELF ${f3(V.IN_MY.SELF)}, MYSELF ${f3(V.IN_MY.MYSELF)} of full input.` },
        { at: 13.0, say: `Settled: MY ${f3(V.MF_MY[0])}, MYSELF ${f3(V.MF_MY[2])}: no win on partial evidence.` },
        { at: 17.2, say: `All six letters: MY ${f3(V.MF_FULL[0])}, SELF ${f3(V.MF_FULL[1])}, MYSELF ${f3(V.MF_FULL[2])}.` },
        { at: 21.4, say: `Size-blind inhibition ties all three at ${f3(V.MF_BLIND[0])}: inhibition must scale.` },
        { at: 25.2, say: 'Spans count chunks, not letters; long words still prime their letters.' },
      ],
      camera: [cam(1.6, [0.0, 2.4, 9.4], [0, -0.2, 0], 10), cam(14, [0.3, 2.6, 9.0], [0.2, -0.2, 0], 10), cam(28, [0.0, 2.6, 9.6], [0, -0.2, 0], 10.5)],
      shots: shots(7),
      model: { text: 'our toy: inputs 1/n per letter, f(x) = max(0, x − 0.3)², inhibition 2n', up: 0.86 },
    },
    {
      id: 'stencil', dur: 26, title: 'A stencil over a dusty pane',
      beats: [
        { at: 0.4, say: 'Replace /v/ in delivery and /b/ in deliberation with a burst of noise.', concept: 'phonemic restoration' },
        { at: 4.6, say: 'The ending decides: deli#ery is heard with /v/, deli#eration with /b/.' },
        { at: 8.8, say: 'The expectation selects the bands it predicts and suppresses the rest.' },
        { at: 13.0, say: `Thin noise, bands 1 to 6: only ${V.HEARD_THIN.join(', ')} return, a degraded consonant.` },
        { at: 17.2, say: 'Silence offers nothing to select: the gap stays a gap.' },
        { at: 21.4, say: 'Kashino 2006: speech chopped every 50 to 200 ms; noise restores it.' },
      ],
      camera: [cam(1.6, [0.0, 0.6, 9.6], [0, 0.3, 0], 10), cam(13, [0.3, 0.6, 9.2], [0.2, 0.3, 0], 10), cam(26, [0.0, 0.6, 9.8], [0, 0.3, 0], 10)],
      shots: shots(6),
      model: { text: 'our toy: /s/ on bands 4 to 8 of 10; the ART Matching Rule counts inputs', up: 0.86 },
    },
    {
      id: 'runner', dur: 26, title: 'Lanterns lit after the route is chosen',
      beats: [
        { at: 0.4, say: 'If the future decides the past, why is the past heard first?', concept: 'cARTWORD' },
        { at: 4.6, say: 'cARTWORD: features, item chunks, working memory, list chunks, in cortical layers.' },
        { at: 8.8, say: 'The winning list chunk primes its items and opens basal ganglia gates.' },
        { at: 13.0, say: `/1/ noise /3/ is heard ${heardText(V.CW.noise3.heard)}; /1/ noise /5/, ${heardText(V.CW.noise5.heard)}.` },
        { at: 17.2, say: `/1/ silence /3/ keeps its gap: ${heardText(V.CW.silence.heard)}.` },
        { at: 21.4, say: 'Then the resonance runs forward, lighting the stored order first to last.' },
      ],
      camera: [cam(1.6, [0.0, 0.8, 10.0], [0, 0.1, 0], 10.5), cam(13, [0.4, 0.8, 9.6], [0.3, 0.1, 0], 10.5), cam(26, [0.0, 0.9, 10.2], [0, 0.1, 0], 10.5)],
      shots: shots(6),
      model: { text: 'our toy: items /1/ to /5/, chunks 123 and 145, the Matching Rule per slot', up: 0.86 },
    },
    {
      id: 'your-cake', dur: 22, title: 'Slice the cake yourself',
      beats: [
        { at: 0.4, say: 'Your cake: choose the shunt w and the number of guests n.' },
        { at: 4.4, say: 'Find a bow: primacy for two, then a dip at the second guest.' },
        { at: 8.4, say: 'The readout gives the recall order, largest first.' },
        { at: 13.4, say: 'Figure: so a bounded total forces a bow on every long list?' },
        { at: 16.6, say: 'Ground: the price of stable chunks. Next: c18, from knowing to feeling.' },
      ],
      camera: [cam(1.6, [0.0, 3.4, 8.6], [0, -0.3, 0], 10), cam(22, [0.0, 3.4, 8.8], [0, -0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 13.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'the algebraic model: x₁ = wⁿ⁻¹, xᵢ = wⁿ⁻ⁱ(1 − w)', up: 0.86 },
      hold: { at: 11.2, id: 'cake' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapters 12 and 1; on Wikipedia, working memory, serial-position effect and phonemic restoration effect (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Serial-position_effect',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The gradient algebra is the book\'s Fig 12.39-12.40 with its slips corrected; every number is computed by js/core/cmrb (wm, c17-wm, art) with our parameters, labelled on screen.',
});

export const CAST = Object.freeze([
  part('competitive queuing read-out', 'candle', 'wax', 'candles',
    'competitive queuing read-out', 'candles of different heights in a row lit by a sweeping draught',
    'c17.candles', 'Candles burn down by themselves, while stored activities are held up by recurrent excitation; a heading slate says so.'),
  part('LTM invariance', 'jar', 'water', 'jars',
    'LTM invariance', 'water levels in connected glass jars on a shared tray',
    'c17.jars', 'Water flows from jar to jar, while activities are divided by shunting inhibition; arrows of inhibition replace the tilted tray.'),
  part('primacy, recency and bow', 'honey', 'honey', 'cake',
    'primacy, recency and bow', 'a cake re-sliced as each guest arrives',
    'c17.cake', 'Guests do not compete and the rule gives every newcomer the same share; real items inhibit one another and attention varies the shares.'),
  part('transient and immediate spans', 'stepping stones', 'stone', 'spans',
    'transient and immediate spans', 'stepping stones whose heights descend, then rise again',
    'c17.spans', 'A path is one fixed route, while recall is noisy and the stones shrink as more are laid.'),
  part('masking fields', 'bowl', 'wax', 'bowls',
    'masking fields', 'nesting bowls of wax filled by drips',
    'c17.bowls', 'Bowls fill by volume; chunk inputs are weighted by a growth history the bowls do not show, and a shadow is not a shunting division.'),
  part('phonemic restoration', 'stencil', 'glass', 'stencil',
    'phonemic restoration', 'a stencil laid over a dusty window',
    'c17.stencil', 'A clean glass panel stays blank under any stencil, and a stencil is laid once while a resonance builds over time.'),
  part('cARTWORD resonant wave', 'lantern', 'brass', 'runner',
    'cARTWORD resonant wave', 'a runner who lights a row of lanterns in order once the last signpost decides the route',
    'c17.runner', 'A runner moves through space, while the resonant wave moves through a stored order and simply waits for its choice.'),
]);
