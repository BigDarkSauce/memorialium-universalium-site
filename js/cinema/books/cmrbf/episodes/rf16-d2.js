/**
 * Deep dive rf16d2 of the CMRB foundations (book cmrbf), "Weber's law from a shunting network" (plan section 4, rf16 dive 2;
 * coverage/s4.json ch16.E.1 to E.3), branching from rf16's scene `ratios`. Mercury jars on one shared tray fed by spouts: the
 * equilibrium x = B Iᵢ/(A + I) derived and read at three scales (tray); jars on separate trays saturating (apart); a brass slide
 * rule for the shift property (rule); where the explanation stops: receptors, a mistuned surround, number (limits). Every value
 * is computed by cmrb's shunting.js and the station's values; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, baseLine, PB, hgTray, hungColumn, colX, lvY, slideRule, srX, SR } from './rf16-kit.js';
import { feedPipe, spout } from './rf13-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf16-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say } from './rf16-sets.js';
import * as V from './rf16-values.js';

export { PROOFS } from './rf16-rigor.js';
const TR = V.TRAY; const SH = V.SHIFT; const NU = V.NUMBER; const SI = V.SILENCE;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TRAYF = fr([-3.65, -0.75, 0.15], 3.6); const RULEF = fr([-3.3, -0.85, 0.3], 4.3); const LIMF = fr([-3.9, -0.85, 0.3], 3.7); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ tray: { o: TRAYF }, apart: { o: TRAYF, p: BOARD }, rule: { o: RULEF, p: BOARD }, limits: { o: LIMF, p: BOARD } });
export const PAT = Object.freeze({ tray: 'ossooo', apart: 'ooopp', rule: 'spposo', limits: 'oopps' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s) => ({ at: 0, say: s });
const tri = (a) => a.join(', ');

export const PLAY = Object.freeze(keyed({
  id: 'rf16d2',
  title: 'Weber\'s law from a shunting network',
  scenes: [
    sc({ id: 'tray', title: 'Mercury jars on one shared tray', model: 'our example: A = B = 1', beats: [
      B('One tray: each jar is raised by its own input, lowered by the others\'.'),
      B('Each jar: dxᵢ/dt = −Axᵢ + (B − xᵢ)Iᵢ − xᵢ(I − Iᵢ).'),
      B('At rest: xᵢ(A + I) = BIᵢ, so xᵢ = BIᵢ/(A + I).'),
      B(`Inputs 1, 2, 1: jars ${tri(TR.xs[0])}, total ${TR.tot[0]}.`),
      B(`Ten times more: ${tri(TR.xs[1])}, total ${TR.tot[1]}. A hundred: ${TR.tot[2]}.`),
      B('The ratios 1:2:1 hold at every scale; the total stays below B.'),
    ] }),
    sc({ id: 'apart', title: 'Jars on separate trays', model: 'our example: A = B = 1, no surround', beats: [
      B('Separate trays: each jar sees only its own input, xᵢ = Iᵢ/(1 + Iᵢ).'),
      B(`Inputs 1, 2, 1: ${tri(TR.seps[0])}.`),
      B(`Ten times more: ${tri(TR.seps[1])}; a hundred: ${tri(TR.seps[2])}.`),
      B(`The middle jar's lead shrinks: ${TR.lead.join(', ')}. The pattern is lost.`),
      B('Small inputs drown in noise, large ones saturate: the noise-saturation dilemma.'),
    ] }),
    sc({ id: 'rule', title: 'A brass slide rule', model: 'our example: A = B = 1, backgrounds 1 and 9', beats: [
      B('Input eᴷ on a background J: x = Beᴷ/(A + J + eᴷ).'),
      B('Against K an S-shaped curve, half way up where eᴷ = A + J.'),
      B('Background J₁ to J₂: the curve slides right by ln((A + J₂)/(A + J₁)).'),
      B(`A = 1, J from 1 to 9: a slide of ${SH.S}, factor five.`),
      B(`Check: x(0, 1) = ${SH.x0} and x(${SH.S}, 9) = ${SH.x1}: same shape, same slope.`),
      B(`Written from the other curve the slide is ${SH.book}: a convention, not an error.`),
    ] }),
    sc({ id: 'limits', title: 'Where the tray stops', model: 'our examples: five jars, A = 1; c17\'s number code', beats: [
      B('Much of the eye\'s adaptation comes first: receptors turn down their own gain.'),
      B(`Mistuned surrounds: B = 3 reads ${SI.at3[0]}, B = 5 reads ${SI.at5[0]}.`),
      B(`Number by ratio (c17): 8 against 9, ln(9/8) = ${NU.sep}, d′ = ${NU.d}.`),
      B(`A forced choice scores Φ(d′/√2) = ${NU.pc}; 80 against 90 the same.`),
      B('No light to discount there: a log code with fixed noise gives ratios.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const XS3 = range(3).map((i) => colX(i, 3, -3.65, 0.7));
const BRD = { y: TOP + 2.82 };
/** The shared tray of three jars at scale k, fed by spouts from a pipe (flow ∝ input, the largest pouring freely). */
function shared(id, k, l, o = {}) {
  const x = TR.x[k]; const flows = [1, 2, 1].map((v) => v / 2);
  return [
    ...hgTray(`${id}-t`, XS3, x, o), ...feedPipe(`${id}-pipe`, XS3),
    ...XS3.flatMap((cx, i) => spout(`${id}-s${i}`, cx, flows[i] * (0.4 + 0.3 * k), lvY(TOP, x[i]), l)),
  ];
}
const traySet = set('ty', (l) => {
  const b = beatOf(l, T6); const k = b <= 3 ? 0 : b === 4 ? (l < 16.2 ? 1 : 2) : 2;
  return [
    floor('ty-floor'), ...shared('ty', k, l),
    say('ty-r0', `scale ${[1, 10, 100][k]}: ${tri(TR.xs[k])}`, 0, { y: TOP + 2.6 }),
    say('ty-r1', `total ${TR.tot[k]} below the rings (B = 1)`, 1, { y: TOP + 2.6 }),
    ...slate('ty-pf', l, T6, [[1, 'ẋᵢ = −Axᵢ + (B − xᵢ)Iᵢ − xᵢ(I − Iᵢ)'], [2, '0 = BIᵢ − xᵢ(A + I)'], [2, 'xᵢ = B Iᵢ / (A + I)'], [3, `(1, 2, 1):  ${tri(TR.xs[0])}`], [4, `(10, 20, 10): ${tri(TR.xs[1])}`], [5, 'xᵢ = θᵢ · B I/(A + I)'], [5, 'θᵢ = Iᵢ / I:  kept exactly']], { h: 0.15 }),
  ];
}, (l) => [
  lab('rings', 'brass rings: the ceiling B', [-3.65, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('ratio', 'the columns keep 1 : 2 : 1 however much is poured', [-3.65, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
]);

const XSA = range(3).map((i) => colX(i, 3, -3.65, 0.95));
const apartSet = set('ap', (l) => {
  const b = beatOf(l, T5); const k = b <= 1 ? 0 : b === 2 ? (l < 9.2 ? 1 : 2) : 2;
  return [
    floor('ap-floor'), ...XSA.flatMap((cx, i) => hgTray(`ap-t${i}`, [cx], [TR.sep[k][i]])),
    ...plotBoard('ap'), baseLine('ap-base'),
    curve('ap-lead', [0, 1, 2].map((s) => [0.15 + 0.35 * s, 1.8 * ((Number(TR.lead[s]) - 1) / 0.34)]), { material: 'thread', tint: '#e0b04a', thick: 0.012, straight: true }),
    say('ap-r0', `scale ${[1, 10, 100][k]}: ${tri(TR.seps[k])}`, 0, { y: TOP + 2.6 }),
    say('ap-r1', `middle lead ${TR.lead[k]}`, 1, { y: TOP + 2.6 }),
  ];
}, (l) => [
  lab('brim', 'separate trays: every jar fills to the brim', [-3.65, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('lead', 'gold: the middle jar\'s lead at scales 1, 10, 100', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

const shiftPts = (J) => range(81).map((i) => { const K = -3 + (8 * i) / 80; return [i / 80, 1.8 * V.S.shiftCurve(K, J, { A: 1, B: 1 })]; });
const ruleSet = set('ru', (l) => {
  const b = beatOf(l, T6); const s = b >= 3 ? SH.Sv * go(l, T6[3], 1.6) : 0;
  return [
    floor('ru-floor'), ...slideRule('ru-sr', s, b >= 4 ? SH.Sv : 0),
    ...plotBoard('ru'), baseLine('ru-base'), curve('ru-half', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 }),
    curve('ru-j1', shiftPts(1), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [curve('ru-j9', shiftPts(9), { material: 'brass', thick: 0.012 })] : []),
    say('ru-r0', b >= 3 ? `slide: ${V.fmt(s, 3)} of ${SH.S}` : 'K = ln of the input', 0, { y: TOP + 2.6 }),
    say('ru-r1', b >= 4 ? `x = ${SH.x0} on both curves` : 'gold: J = 1;  brass: J = 9', 1, { y: TOP + 2.6 }),
    ...slate('ru-pf', l, T6, [[0, 'x(K, J) = B eᴷ / (A + J + eᴷ)'], [1, 'x = B/2  where  eᴷ = A + J'], [2, 'eˢ = (A + J₂)/(A + J₁)'], [2, 'x(K + S, J₂) = x(K, J₁)'], [3, `S = ln(10/2) = ${SH.S}`], [4, `x(0, 1) = x(${SH.S}, 9) = ${SH.x0}`], [4, 'dx/dK = B/4 at the middle'], [5, `book: ln(2/10) = ${SH.book}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('rule', 'the slide moved by ln 5: a ratio becomes a shift', [SR.cx, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);
void srX;

const XS5 = range(5).map((i) => colX(i, 5, -3.9, 0.55)); const LIFT = 0.7;
const limitsSet = set('lm', (l) => {
  const b = beatOf(l, T5); const B5 = b === 1 && l >= 5.6 ? 5 : 3; const x = V.holdX(B5, 1, 0);
  return [
    floor('lm-floor'), ...hgTray('lm-t', XS5, x.map((v) => Math.max(0, v) / 0.6), { lift: LIFT }),
    ...XS5.flatMap((cx, i) => (x[i] < -0.003 ? hungColumn(`lm-u${i}`, cx, x[i], 1.2, LIFT) : [])),
    ...plotBoard('lm'), baseLine('lm-base'),
    ...(b >= 2 ? [curve('lm-pc', range(41).map((i) => { const d = (4 * i) / 40; return [i / 40, 1.8 * V.cdfNormal(d / Math.SQRT2)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      { id: 'lm-at', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [[PB.x0 + PB.w * (Number(NU.d) / 4), PB.base + 1.8 * Number(NU.pc), -0.05]], radius: 0.04, g: 12 }] : []),
    say('lm-r0', b >= 2 ? `8 vs 9: d′ ${NU.d}, correct ${NU.pc}` : `B = ${B5}, C = 1: jars read ${V.fmt(x[0], 4)}`, 0, { y: TOP + 2.6 }),
    say('lm-r1', b >= 2 ? 'gold: Φ(d′/√2) against d′' : 'silence needs B/C = 4', 1, { y: TOP + 2.6 }),
    ...slate('lm-pf', l, T5, [[2, `ln(9/8) = ${NU.sep}`], [2, `d′ = ${NU.sep}/0.2 = ${NU.d}`], [3, `Φ(${NU.d}/√2) = ${NU.pc}`], [3, `1 vs 2: d′ ${NU.d12}, ${NU.pc12}`], [4, 'X(n) ~ N(ln n, 0.2²)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('drain', 'a surround too strong drains every jar below zero', [-3.9, TOP + 0.05, 1.15], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the feedforward shunting on-centre off-surround network and its equilibrium, the uncoupled cell\'s saturation, the shift property, the hyperpolarising surround\'s silence condition, the ratio code of number, worked from our own synthesis; M. Carandini and D. J. Heeger, Normalization as a canonical neural computation (Nature Reviews Neuroscience 2012, open on PubMed Central), for division by the pooled input, the shift of the response curve on a log axis by a background and the Weber contrast it gives when the background outweighs the constant; M. T. Hagan, H. B. Demuth and M. H. Beale, Neural Network Design, chapter 15 slides (Harvey Mudd College course notes), for the shunting model\'s upper and lower limits and normalisation to relative intensities; how a slide rule is built: Wikipedia, Slide rule (stock, slide, cursor with hairline, logarithmic scales)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3273486/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. A = B = 1, the backgrounds 1 and 9 and the five-jar network are examples (labelled on screen); the number code is the model of c17 (ln n with noise 0.2): its d′ is ln(b/a)/0.2, the distance in noise widths, and the forced-choice score is Φ(d′/√2). Every value is computed by cmrb\'s shunting.js and the station\'s values, and checked against the network integrated in time.',
});
export const CAST = Object.freeze([
  part('Weber from shunting', 'tray', 'mercury', 'tray',
    'three mercury columns on one brass tray fed by spouts: at inputs 1, 2, 1 and ten and a hundred times more they stand at the computed 0.2000, 0.4000, 0.2000 (total 0.8000), 0.2439, 0.4878, 0.2439 (0.9756) and totals 0.9975, ratios kept, under the brass rings at B', 'rf06\'s open mercury columns on a brass tray, rf13\'s pipe and spouts',
    'rf16d2.tray', 'Mercury flows and keeps its volume, which activity does not: nothing is passed from jar to jar, and the rim stands for B only roughly.'),
  part('saturation', 'mercury', 'mercury', 'apart',
    'the same jars on separate trays: 0.5000, 0.6667, 0.5000, then 0.9091, 0.9524, 0.9091, then 0.9901, 0.9950, 0.9901, every one near its brim, the middle jar\'s lead shrinking to 1.0050', 'three single-jar trays',
    'rf16d2.tray', 'A full jar overflows and spills, while a saturated cell simply stops rising: there is no puddle that records how much input was lost.'),
  part('the shift property', 'slide rule', 'brass', 'rule',
    'a brass slide rule whose wooden slide moves by the computed ln 5 = 1.609 against the stock: multiplying the background\'s input by five shifts the response curve without changing its shape', 'a brass stock, a wooden slide, chalk ticks, a glass cursor with an iron hairline, two brass feet',
    'rf16d2.tray', 'A slide rule shifts a scale it never bends; the network\'s curve shifts the same way only while the constant A is small against the background.'),
  part('a mistuned surround', 'tray', 'stone', 'limits',
    'five jars on a lifted tray with uniform input: at B = 3, C = 1 every jar hangs under the tray at −0.1667, at B = 5 every one stands at 0.1667; only B/C = 4 silences them', 'rf13\'s brass tray lifted on two stone plinths, so columns can hang under it',
    'rf16d2.tray', 'The surround set too strong drains every jar below zero, which no tray of mercury can do: a level below empty exists only in the network.'),
]);

export const SETS = Object.freeze(gl({ tray: traySet, apart: apartSet, rule: ruleSet, limits: limitsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
