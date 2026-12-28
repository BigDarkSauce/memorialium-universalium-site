/**
 * Film c19 of Conscious Mind, Resonant Brain (book cmrb), "How prefrontal cortex works": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c19) and coverage/s6.json; narration in our own
 * words from phase3/ch14.md (A, B, C, D, H, J, K). Every number in a caption is computed (./c19-values.js); our toys are
 * labelled (02-POLISH.md: the book prints no equation for the SNc filter).
 *
 *   trenches       a needle and a scoop in a sand delta: excitotoxic against aspiration lesions; what "OFC" means (ch14.A)
 *   railway        one map with three liveries: the pART macrocircuit (ch14.B)
 *   kitchen        bell, stove and table: CogEM's loop, held by its cue, lost in a trace gap, kept by a pilot light (ch14.C)
 *   lottery-lock   two-key strongboxes: polyvalent constraints, products against sums; the hold: sate one food (ch14.D, E)
 *   two-seesaws    dopamine bursts and dips (our toy) and the gated dipole's rebound derived (ch14.H)
 *   bead-strings   combs over a bead thread: Masking Field chunks, reinforced into plans; history length (ch14.J, I)
 *   sluice-sieve   a sieve and an SNr sluice: selective, gated storage in DLPFC (ch14.K)
 *   coda           Figure and Ground; three dives; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c19-values.js';
import { cam, S3, shot, phoned } from './c19-kit.js';

const { f2, f3, f4, sgn } = V;
/**
 * What a phone shows (c17-kit phonePlan): per caption 'w' the whole set (every word on it whole), 's' its slate alone, legible,
 * or a named frame; each frame arrives 0.8 s after its caption starts.
 */
const PHONE = {
  trenches: { w: [[0.15, -0.8, -0.4], 9.2], S: [[0, -0.35, -2.2], 4.9], plan: ['s', 'w', 'w', 'w', 'w', 'w'] },
  // railway: large station names and one slate behind the middle of the map read together in a frame of the whole map
  railway: { w: [[-0.6, -0.6, -1.0], 7.7], plan: ['w', 'w', 'w', 'w', 'w', 'w', 'w'] },
  kitchen: { w: [[0.05, -0.3, -0.6], 8.3], plan: ['w', 'w', 'w', 'w', 'w', 'w', 'w'] },
  'lottery-lock': { w: [[0.68, -0.4, -0.4], 10.0], O: [[-2.1, 0.3, 0], 5.0], S: [[3.3, 0.75, -1.2], 4.75], plan: ['o', 'o', 's', 's', 's', 'o', 'o', 'o'] },
  'two-seesaws': { w: [[1.5, 0.4, -0.4], 5.9], d: [[-3.7, 0.2, -0.6], 3.9], plan: ['w', 'd', 'w', 'w', 'w', 'w', 'w', 'w', 'w'] },
  'bead-strings': { w: [[0.0, -0.3, -0.4], 8.6], S: [[0.85, 1.9, -1.8], 6.4], plan: ['w', 's', 'w', 'w', 'w', 'w', 's'] },
  'sluice-sieve': { w: [[0.23, -0.5, -0.4], 9.8], S: [[-0.1, 1.55, -1.7], 4.5], plan: ['s', 's', 'w', 's', 's', 'w', 'w'] },
  coda: { w: [[0.24, -1.0, 0], 8.0], plan: ['w', 'w', 'w', 'w'] },
};
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => phoned({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) }, PHONE[s.id] && { ...PHONE[s.id], O: PHONE[s.id].O ?? PHONE[s.id].w, S: PHONE[s.id].S ?? PHONE[s.id].w })) });

export const PLAY = Object.freeze(keyed({
  id: 'c19',
  title: 'How prefrontal cortex works',
  scenes: [
    {
      id: 'trenches', dur: 28, title: 'A needle and a scoop in a delta',
      beats: [
        { at: 0.4, say: 'Prefrontal cortex predicts what will happen, and lets us act on it.' },
        { at: 4.8, say: 'Lesions map it, but the way you lesion changes the answer.' },
        { at: 9.2, say: 'A fine needle kills cells and spares passing fibres: reversal survives.' },
        { at: 13.6, say: 'A scoop also cuts the fibres beneath, and reversal learning fails.' },
        { at: 18.0, say: 'Count area 12o as OFC, and VLPFC\'s properties move with it.' },
        { at: 22.4, say: 'Dorsal regions serve attention and action; ventral regions serve emotion.' },
      ],
      camera: [cam(0, [0.0, 1.6, 7.6], [0, -0.9, -0.4], 9), cam(14, [0.0, 2.6, 6.8], [0, -1.1, -0.4], 9), cam(28, [0.0, 3.2, 6.4], [0, -1.0, -0.6], 9)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
    },
    {
      id: 'railway', dur: 30, title: 'One map, three liveries',
      beats: [
        { at: 0.4, say: 'pART, predictive ART: the prefrontal macrocircuit on one map.', concept: 'pART macrocircuit' },
        { at: 4.8, say: 'Red lines: cognitive-emotional. Green: working memory. Pale: perception and space.' },
        { at: 9.2, say: 'Copper rails are adaptive: every passing train thickens them.' },
        { at: 13.6, say: 'Many run both ways, so linked areas can resonate together.' },
        { at: 18.0, say: 'OFC weighs desirability; VLPFC, availability; DLPFC assigns credit.' },
        { at: 22.4, say: 'Ghost lines: basal ganglia gates and motor outputs, left off.' },
        { at: 26.4, say: 'A held goal can prime vision before its object appears.' },
      ],
      camera: [cam(1.6, [0.0, 3.4, 6.6], [-0.4, -1.2, -0.9], 10), cam(15, [-0.8, 3.0, 6.0], [-0.6, -1.2, -0.9], 10), cam(30, [0.4, 3.2, 6.4], [0.0, -1.1, -1.0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'a schematic map of the regions the book names, not its figure', up: 0.86 },
    },
    {
      id: 'kitchen', dur: 30, title: 'A bell, a kitchen and a dining room',
      beats: [
        { at: 0.4, say: 'CogEM: object categories, value categories, object-value categories.', concept: 'value and object-value categories' },
        { at: 4.8, say: 'Cue to amygdala: conditioned reinforcer. Amygdala to OFC: incentive motivation.' },
        { at: 9.2, say: 'Kept active long enough, the loop resonates: a conscious feeling.' },
        { at: 13.6, say: `Delay: the bell still rings at dinner. Loop ${f2(V.LOOPS.delay.a)}: it learns.` },
        { at: 18.0, say: `Trace gap: the bell stops first. At dinner, ${f2(V.LOOPS.trace.a)}: nothing learned.` },
        { at: 22.4, say: `A pilot light, the hippocampus, holds it at ${f2(V.LOOPS.pilot.a)}.` },
        { at: 26.4, say: 'nSTART adds category learning and timing: chapter 15.' },
      ],
      camera: [cam(1.6, [0.0, 1.2, 9.2], [0, -0.1, -0.4], 10), cam(15, [-0.8, 1.0, 8.8], [-0.3, -0.1, -0.4], 10), cam(30, [0.8, 1.3, 9.0], [0.4, 0.0, -0.4], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'our toy loop: gain 0.5, learns above 0.5', up: 0.86 },
    },
    {
      id: 'lottery-lock', dur: 36, title: 'Two-key strongboxes in a lottery hall',
      beats: [
        { at: 0.4, say: 'Polyvalent: an object-value cell fires hard only with two keys.' },
        { at: 4.8, say: 'The object key from its object category; the value key from the amygdala.' },
        { at: 9.2, say: `Value multiplies reinforcer by drive. Sated: ${f2(V.POLY.product[0])} against ${f2(V.POLY.product[1])}.` },
        { at: 13.6, say: `If they added: ${f2(V.POLY.sum[0])} against ${f2(V.POLY.sum[1])}. Food 2 still wins.` },
        { at: 18.0, say: `But a vivid sated cue: sums ${f2(V.VIVID.sum[0])} beat ${f2(V.VIVID.sum[1])}; products, ${f2(V.VIVID.product[0])}.` },
        { at: 22.4, say: 'Only products let satiety veto any cue. The widest box rings.' },
        { at: 26.8, say: 'Eating one food lowers its drives: selective satiation.', concept: 'selective satiation' },
        { at: 31.0, say: 'MOTIVATOR models it. Your turn: sate the animal on one food.', concept: 'MOTIVATOR' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.2], [0.0, -0.3, 0], 10.5), cam(18, [0.4, 1.3, 8.8], [0.2, -0.2, 0], 10.5), cam(36, [0.0, 1.5, 9.4], [0.0, -0.2, 0], 10.5)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy numbers: V = R × D against R + D', up: 0.86 },
      hold: { at: 33.6, id: 'orchards' },
    },
    {
      id: 'two-seesaws', dur: 40, title: 'Two seesaws with leaking pails',
      beats: [
        { at: 0.4, say: 'Two ways to drop a failing habit: a dopamine surprise, or a mismatch.', concept: 'dopamine and ART mismatch' },
        { at: 4.8, say: `Dopamine, our toy: surprise ${f2(V.SNC.untrained)}, predicted ${f2(V.SNC.predicted)}, omitted ${sgn(f2(V.SNC.omitted))}.` },
        { at: 9.2, say: 'An ART mismatch sends one arousal gust to every category alike.' },
        { at: 13.6, say: 'Each category is a seesaw: ON and OFF share arousal I; ON adds J.' },
        { at: 18.0, say: 'Pails drain and refill: dy/dt = A(B−y) − S·y; at rest, y = AB/(A+S).' },
        { at: 22.4, say: `A=0.1, I=0.5, J=1: pails ${f4(V.DIP.y1)}, ${f4(V.DIP.y2)}; ON ${f4(V.DIP.on)}.` },
        { at: 26.8, say: `Gust to I* = 1: OFF = ABJ(ΔI − A)/((A+I)(A+I+J)) = ${f4(V.NOV[0])}.` },
        { at: 31.2, say: `J = 0.5 rebounds ${f4(V.NOV[1])}; idle seesaws, J = 0, never tip.` },
        { at: 35.6, say: `Input off: rebound ${f4(V.DIP.rebound)}, ${f2(V.DIP.ratio)} times ON, half-life ${f3(V.HALF)}.` },
      ],
      camera: [cam(1.6, [-0.2, 1.4, 10.0], [0.0, 0.1, 0], 11), cam(20, [0.2, 1.6, 9.8], [0.1, 0.2, 0], 11), cam(40, [0.0, 1.4, 10.0], [0.1, 0.1, 0], 11)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0), shot(31.4), shot(35.8)],
      model: { text: 'our dopamine toy; our numbers', right: -0.4, up: 0.86 },   // left of the slate, clear of its heading
    },
    {
      id: 'bead-strings', dur: 32, title: 'Combs over a thread of beads',
      beats: [
        { at: 0.4, say: 'Working memory holds the events in order, beads on a thread.' },
        { at: 4.8, say: 'A list chunk compresses the whole sequence: a comb that fits it.' },
        { at: 9.2, say: `Masking Field: longer combs mask their parts. ABCD wins, ${f3(V.FIELDS.ABCD[2])}.` },
        { at: 13.6, say: `Reward amplifies an active chunk: a gain of ${f2(V.GAIN)} lets AB win.` },
        { at: 18.0, say: 'A Now Print burst ties the gilded chunk to its choice: a plan.', concept: 'cognitive plans' },
        { at: 22.4, say: 'Misses bring frustration rebounds and dips; gold flakes, a rival rises.' },
        { at: 26.8, say: `Close odds need long histories: ${f2(V.HIST_HARD)} trials for 0.5 against 0.4.`, concept: 'probabilistic availability' },
      ],
      camera: [cam(1.6, [-0.4, 1.6, 8.6], [-0.6, 0.0, 0], 10), cam(16, [-0.8, 1.4, 8.0], [-0.8, 0.0, 0], 10), cam(32, [0.0, 1.8, 8.8], [-0.2, 0.2, -0.2], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our Masking Field toy and reward gain', up: 0.86 },
    },
    {
      id: 'sluice-sieve', dur: 32, title: 'A sieve and a sluice at a reservoir',
      beats: [
        { at: 0.4, say: 'DLPFC stores selectively: only the items the task will need.' },
        { at: 4.8, say: 'Choosing which item earned a result, and holding it until then: credit.' },
        { at: 9.2, say: 'First a sieve: only the feature combinations the task wants pass.' },
        { at: 13.6, say: 'Salient distractors are blacklisted before storage; faint ones slip through.' },
        { at: 18.0, say: 'Behind it the SNr sluice stays open, and each passing item is stored.', concept: 'gated working memory' },
        { at: 22.4, say: 'A new task shuts the gate and flushes the whole list at once.' },
        { at: 26.8, say: 'TELOS and lisTELOS gate plans the same way.' },
      ],
      camera: [cam(1.6, [-0.6, 1.8, 8.8], [-0.4, -0.4, 0], 10), cam(16, [0.0, 1.6, 8.4], [0.0, -0.4, 0], 10), cam(32, [0.6, 1.8, 8.8], [0.4, -0.3, -0.2], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy store: primacy gradient r = 0.8', up: 0.86 },
    },
    {
      id: 'coda', dur: 14.5, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so wanting, odds and credit are weighed apart?' },
        { at: 4.0, say: 'Ground: in OFC, VLPFC and DLPFC, by one set of laws.' },
        { at: 7.6, say: 'Figure: and search and context steer what is found and stored?', concept: 'visual search and contextual cueing' },
        { at: 11.2, say: 'Ground: three dives go deeper. Next: c20, timing.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.4], [0, -0.4, 0], 9.5), cam(14.5, [0.0, 1.8, 10.2], [0, -0.3, 0], 10)],
      shots: [S3],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 14; on Wikipedia, prefrontal cortex and orbitofrontal cortex (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Prefrontal_cortex',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (cogem, dipole, wm, c19-pfc); the dipole laws are the book\'s Chapter 13 laws, and the loop, the product toy, the dopamine filter, the Masking Field gain and the store are our toys, labelled as ours. In the two seesaws the book prints no equation for the SNc filter, so the dopamine filter there is our toy; the dipole follows the book\'s Chapter 13 laws with our numbers.',
});

export const CAST = Object.freeze([
  part('object-value choice', 'lock', 'brass', 'lottery-lock',
    `a polyvalent object-value cell: value V = R × D, so satiety vetoes any cue (${f2(V.VIVID.product[0])} against ${f2(V.VIVID.product[1])}, where sums give ${f2(V.VIVID.sum[0])})`,
    'a two-key safe deposit lock in a lottery hall: object key and value key; the widest box rings the bell',
    'c19.lottery-lock', 'Overlay of the numbers: product versus sum, and a note that real activities are continuous, not keys.'),
  part('two mismatch mechanisms', 'seesaw', 'wood', 'two-seesaws',
    `a gated dipole: transmitter y = AB/(A + S); an arousal step rebounds OFF = ABJ(ΔI − A)/((A+I)(A+I+J)) (${f4(V.NOV[0])} at J = 1)`,
    'two seesaws with leaking water pails: one equal gust tips each active seesaw toward its fuller pail',
    'c19.two-seesaws', 'Chip with the computed outputs; seesaws and gravity are only an image of competing rates.'),
  part('list chunks become plans', 'bead', 'glass', 'bead-strings',
    `a Masking Field chunk: the longest list that fits wins (${f3(V.FIELDS.ABCD[2])}); reward gain ${f2(V.GAIN)} lets a shorter chunk win`,
    'bead strings on a jeweller\'s board, iron combs that fit them, gold leaf glued on by reward',
    'c19.bead-strings', 'Chip: combs here are fixed shapes for clarity; real chunks are learned weights.'),
  part('gated DLPFC storage', 'sluice gate', 'water', 'sluice-sieve',
    'task-sensitive filtering before storage, then an SNr gate open during storage and shut to reset the whole list',
    'a sluice gate and a sieve at a reservoir: only red pebbles pass, the gate fills slots and flushes them',
    'c19.sluice-sieve', 'Chip: order is kept by activity gradients (ch12), not by slots.'),
]);
