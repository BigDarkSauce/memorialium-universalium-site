/**
 * Deep dive rf14d2 of the CMRB foundations (book cmrbf), "Surprise and information" (plan section 4, rf14 dive 2;
 * coverage/s4.json ch14.E.1 to E.3), branching from rf14's scene `fog`. A stone corridor of yes/no doors: surprisal and why it
 * must be a logarithm (doors); entropy as the average number of doors, met exactly by a door code (code); the largest
 * uncertainty at the uniform law, by the derivative and by ln x ≤ x − 1, and the Gaussian's place (peak); expectation and
 * novelty in the main book, and what bits leave out (meaning). Every value is computed by prob.js, chance.doorCode and the
 * station's own entropies; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, bars, curve, baseLine, PB, bP, arch, floorLine, walker, plate } from './rf14-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { G, A } from '../palettes/kit.js';
import { T5, T6 } from './rf14-play.js';
import { above, beatOf, clampT, go } from './rf14-sets.js';
import * as V from './rf14-values.js';

export { PROOFS } from './rf14-rigor.js';
const F = V.fmt; const I = V.INFO;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const DOORS = fr([-3.6, -1.45, 0.2], 3.9); const BOARD = fr([-0.6, -0.5, -0.1], 3.3); const MEANF = fr([-3.8, -1.45, 0.2], 4.1); // meaning: its long 'bridge out' plate whole
// peak: the board framed a little to the right, so the end of the long 'variance 1' line behind it stays out of the phone frame
const PEAKB = fr([-0.45, -0.5, -0.1], 3.05);
export const OBJ = Object.freeze({ doors: { o: DOORS, p: BOARD }, code: { o: DOORS, p: BOARD }, peak: { o: DOORS, p: PEAKB }, meaning: { o: MEANF } });
export const PAT = Object.freeze({ doors: 'oospso', code: 'spoops', peak: 'ppspps', meaning: 'ooooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const high = (dur) => [at3(0, [-0.3, 4.6, 8.3], [-0.2, -1.2, -0.3]), at3(dur, [-0.1, 4.7, 8.1], [-0.1, -1.2, -0.3])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: high(dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf14d2',
  title: 'Surprise and information',
  scenes: [
    sc({ id: 'doors', title: 'A corridor of yes-or-no doors', model: 'our example: eight equally likely rooms', beats: [
      B('An outcome of chance p carries a surprise of −log₂ p bits.', 'surprisal'),
      B(`Eight equal rooms: three doors reach any one. 1/8 is ${I.s8} bits.`, 'bit'),
      B(`A one-in-a-thousand outcome carries ${I.s1000} bits.`),
      B('Demand: surprises of independent outcomes add, s(pq) = s(p) + s(q).'),
      B('With continuity, only s(p) = −K log p turns products into sums.'),
      B(`The base sets the unit: 1 bit = ${I.ln2} nats; 3 bits, ${I.nats}.`),
    ] }),
    sc({ id: 'code', title: 'A corridor bent to the odds', model: 'our example: rooms a, b, c, d with chances ½, ¼, ⅛, ⅛', beats: [
      B('Entropy H = −Σ p log₂ p: the average surprise, the average doors.', 'entropy'),
      B(`Coin ${I.coin} bit; die ${I.die} bits; a coin at 0.9, only ${I.skew}.`),
      B('For chances ½, ¼, ⅛, ⅛ ask in turn: a? b? c?'),
      B(`Doors 1, 2, 3, 3: average ${I.four} = H, since each p is ½ⁿ.`),
      B(`A die's best whole-door code averages ${I.dieCode}, above ${I.die} bits.`),
      B(`Twenty-six equal letters carry ${I.letters} bits; real English carries far fewer.`),
    ] }),
    sc({ id: 'peak', title: 'Where uncertainty peaks', beats: [
      B('Two outcomes: H(p) = −p log₂ p − (1 − p) log₂(1 − p).'),
      B('In nats, dH/dp = ln((1 − p)/p): zero only at p = ½.'),
      B(`H(0.1) = ${I.skew}, H(0.3) = ${I.h3}, H(0.5) = ${I.coin}: the fair coin peaks.`),
      B('With n outcomes, ln x ≤ x − 1 gives H ≤ log₂ n.'),
      B(`At fixed variance the Gaussian has most: ${I.gauss}; Laplace ${I.laplace}; uniform ${I.uniform}.`),
      B('Given only a mean and a variance, the Gaussian claims the least.'),
    ] }),
    sc({ id: 'meaning', title: 'A room bits cannot weigh', beats: [
      B('A learned expectation is a probability model: the expected surprises little.'),
      B('Later, c08 confirms a match; c09 resets on a large mismatch.'),
      B('Alike in shape only: matching weighs patterns, not log-probabilities.'),
      B('Bits ignore meaning and value: a vital warning behind one common door.'),
      B('Entropy in c22 means spread; to test it, name the variable and count.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const X0 = -3.6;
/** The full tree of eight rooms: arches by level, rooms behind the third level. */
const TREE = (() => {
  const L1 = [[X0, 1.05]]; const L2 = [[X0 - 0.85, 0.35], [X0 + 0.85, 0.35]]; const L3 = L2.flatMap(([x, z]) => [[x - 0.42, -0.35], [x + 0.42, -0.35]]);
  const rooms = range(8).map((k) => [X0 + (k - 3.5) * 0.42, -1.0]);
  return { L1, L2, L3, rooms };
})();
const treeLines = () => [
  ...TREE.L2.map(([x, z], i) => floorLine(`dt-l1${i}`, [[X0, 1.05], [x, z]])),
  ...TREE.L3.map(([x, z], i) => floorLine(`dt-l2${i}`, [TREE.L2[Math.floor(i / 2)], [x, z]])),
  ...TREE.rooms.map(([x, z], i) => floorLine(`dt-l3${i}`, [TREE.L3[Math.floor(i / 2)], [x, z + 0.12]])),
];
/** The path of the lamp to room k of the tree: front, the three arches on its way, the room. */
const pathTo = (k) => [[X0, 1.6], TREE.L1[0], TREE.L2[Math.floor(k / 4)], TREE.L3[Math.floor(k / 2)], [TREE.rooms[k][0], -0.75]];
const along = (pts, u) => { const n = pts.length - 1; const s = clampT(u, 0, 1) * n; const i = Math.min(n - 1, Math.floor(s)); const w = s - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * w, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * w]; };
const tree = (id) => [...TREE.L1, ...TREE.L2, ...TREE.L3].flatMap(([x, z], i) => arch(`${id}-a${i}`, x, z));
/** A room plate raised on a low stone plinth, so the third row of arches does not hide its letter. */
const PLINTH = 0.3;
const raised = (id, x, z, parts) => [
  { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4c4740', pos: [x, TOP + PLINTH / 2, z], size: [0.3, PLINTH, 0.12], g: 16 },
  ...parts.map((q) => ({ ...q, pos: [q.pos[0], q.pos[1] + PLINTH, q.pos[2]] })),
];
const rooms = (id, names, o = {}) => names.flatMap((w, i) => raised(`${id}-r${i}`, TREE.rooms[i][0], TREE.rooms[i][1], plate(`${id}-r${i}`, TREE.rooms[i][0], [w], { z: TREE.rooms[i][1], h: 0.14, ink: o.gold === i ? 'gold' : 'chalk' })));
const ROOMS8 = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const doorsSet = set('dt', (l) => {
  const b = beatOf(l, T6); const u = b === 1 ? go(l, 4.0, 2.6) : b === 0 ? 0 : 1; const [wx, wz] = along(pathTo(2), u);
  const doorsPassed = Math.min(3, Math.floor(u * 4 + 1e-9));
  const sPts = range(60).map((i) => { const p = 0.01 + (0.99 * i) / 59; return [p, 0.18 * -Math.log2(p)]; });
  return [
    floor('dt-floor'), ...tree('dt'), ...treeLines(), ...rooms('dt', ROOMS8, { gold: 2 }), ...walker('dt-lamp', wx, wz),
    ...(b >= 2 && b <= 3 ? [...plotBoard('dt'), baseLine('dt-base'), curve('dt-s', sPts, { material: 'brass', thick: 0.012 }),
      { id: 'dt-pt', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(0.125, 0.18 * 3, 1, 0.05), bP(0.5, 0.18, 1, 0.05)], radius: 0.035, g: 14 }] : []),
    above('dt-r0', b <= 1 ? `doors passed: ${doorsPassed}` : 'surprise against chance', 0, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
    above('dt-r1', b <= 1 ? 'each door halves the rooms' : `1/8: ${I.s8};  1/1000: ${I.s1000}`, 1, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
    ...slate('dt-pf', l, T6, [[0, 's(p) = −log₂ p'], [1, '8 rooms → 4 → 2 → 1:  3 doors'], [2, `−log₂ 0.001 = ${I.s1000}`], [3, 's(pq) = s(p) + s(q)'], [4, 'g(x) = s(e⁻ˣ):  g(x + y) = g(x) + g(y)'], [4, 'g(rx) = r g(x)  ⇒  g(x) = cx'], [4, 's(p) = −K ln p'],
      [5, `1 bit = ln 2 = ${I.ln2} nats`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('lamp', 'the lamp walks to room c: three doors', [X0, TOP + 0.05, 1.75], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('curve', 'brass: −log₂ p;  gold beads at ½ and ⅛', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

/** The corridor of the code (½, ¼, ⅛, ⅛): one arch behind another, a room off each. */
const C_ARCH = [[X0 - 0.6, 1.05], [X0, 0.35], [X0 + 0.6, -0.35]];
const C_ROOM = [[X0 - 1.45, 0.35], [X0 - 0.85, -0.35], [X0 - 0.2, -1.05], [X0 + 1.2, -1.05]];
const C_NAME = ['a  ½', 'b  ¼', 'c  ⅛', 'd  ⅛'];
const codeSet = set('cc', (l) => {
  const b = beatOf(l, T6); const tgt = b === 2 ? clampT(Math.floor((l - 7.4) / 0.85), 0, 3) : 3;
  const path = [[X0 - 0.6, 1.6], ...C_ARCH.slice(0, Math.min(3, tgt + 1)), [C_ROOM[tgt][0], C_ROOM[tgt][1] + 0.25]];
  const u = b === 2 ? go(l, 7.4 + 0.85 * tgt, 0.8) : 1; const [wx, wz] = along(path, u);
  const H = [I.coin, I.die, I.skew, I.four, I.letters].map(Number);
  return [
    floor('cc-floor'), ...C_ARCH.flatMap(([x, z], i) => arch(`cc-a${i}`, x, z)),
    floorLine('cc-main', [[X0 - 0.6, 1.6], ...C_ARCH, [X0 + 1.2, -0.9]]), ...C_ROOM.map(([x, z], i) => floorLine(`cc-side${i}`, [C_ARCH[Math.min(2, i)], [x, z + 0.12]])),
    ...C_NAME.flatMap((w, i) => plate(`cc-r${i}`, C_ROOM[i][0], [w], { z: C_ROOM[i][1], h: 0.13 })),
    ...(b >= 2 ? walker('cc-lamp', wx, wz).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the room plate reads through the lamp\'s small glass chimney as it passes' } : p)) : []),
    ...(b === 1 || b >= 4 ? [...plotBoard('cc'), baseLine('cc-base'), bars('cc-h', H.map((h) => 0.36 * h), { thick: 0.12 }), ...(b >= 4 ? [bars('cc-door', [0, Number(I.dieCode), 0, 0, 0].map((h) => 0.36 * h + 0.004), { material: 'thread', tint: '#e0b04a', thick: 0.05, g: 40 })] : [])] : []),
    above('cc-r0', b === 2 ? `room ${'abcd'[tgt]}: ${I.code4.lengths[tgt]} door${tgt ? 's' : ''}` : `average doors ${I.four}`, 0, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
    above('cc-r1', 'codes: a 0, b 10, c 110, d 111', 1, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
    ...slate('cc-pf', l, T6, [[0, 'H = −Σ pᵢ log₂ pᵢ'], [1, `coin ${I.coin};  die ${I.die};  0.9: ${I.skew}`], [2, 'a? b? c?'], [3, '½·1 + ¼·2 + ⅛·3 + ⅛·3'], [3, `= ${I.four} = H`], [4, `die: doors ${I.dieLens.join(', ')}`], [4, `average ${I.dieCode} ≥ ${I.die}`], [5, `log₂ 26 = ${I.letters}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('bars', 'entropies: coin, die, coin at 0.9, a b c d, letters', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('gold', 'gold: the die\'s best door code', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

const hPts = range(81).map((i) => { const p = 0.0005 + (0.999 * i) / 80; return [p, 1.6 * I.Hp(p)]; });
const peakSet = set('pk', (l) => {
  const b = beatOf(l, T6); const p = b === 1 ? 0.15 + 0.35 * go(l, 4.0, 2.4) : 0.5;
  const slope = Math.log((1 - p) / p) / Math.LN2; const y = 1.6 * I.Hp(p); const dx = 0.12;
  const two = b <= 2 ? [[X0 - 0.3, 0.6]] : [];
  return [
    floor('pk-floor'), ...two.flatMap(([x, z], i) => arch(`pk-a${i}`, x, z)), ...(b <= 2 ? [...plate('pk-h', X0 - 1.0, ['heads'], { z: -0.2, h: 0.13 }), ...plate('pk-t', X0 + 0.4, ['tails'], { z: -0.2, h: 0.13 }), floorLine('pk-l', [[X0 - 0.3, 1.2], [X0 - 0.3, 0.6], [X0 - 1.0, -0.1]]), floorLine('pk-r', [[X0 - 0.3, 0.6], [X0 + 0.4, -0.1]])] : []),
    ...plotBoard('pk'), baseLine('pk-base'), curve('pk-h', hPts, { material: 'brass', thick: 0.012 }),
    ...(b === 1 ? [curve('pk-tan', [[p - dx, y - 1.6 * slope * dx], [p + dx, y + 1.6 * slope * dx]], { straight: true, thick: 0.01, material: 'thread', tint: '#e0b04a' })] : []),
    ...(b === 2 ? [{ id: 'pk-pts', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [0.1, 0.3, 0.5].map((q) => bP(q, 1.6 * I.Hp(q), 1, 0.05)), radius: 0.035, g: 14 }] : []),
    ...(b >= 4 ? [bars('pk-c', [I.gauss, I.laplace, I.uniform].map((h) => 0.7 * Number(h)), { material: 'thread', tint: '#e0b04a', thick: 0.12, g: 60 })] : []),
    above('pk-r0', b >= 4 ? 'variance 1: Gaussian, Laplace, uniform' : `H(${F(p, 2)}) = ${F(I.Hp(p), 4)}`, 0, { y: TOP + 1.25, z: -1.3, x: -5.7 }), // its long line ends clear of the board (and outside the phone frame of the board)
    above('pk-r1', b === 1 ? `slope ${F(slope, 3)} bits` : 'one door, two rooms', 1, { y: TOP + 1.25, z: -1.3, x: -5.55 }),
    ...slate('pk-pf', l, T6, [[0, 'H(p) = −p log p − (1 − p) log(1 − p)'], [1, 'd(p ln p)/dp = ln p + 1'], [1, 'dH/dp = ln((1 − p)/p)'], [2, 'H″ = −1/p − 1/(1 − p) < 0'], [3, 'Σ pᵢ ln(qᵢ/pᵢ) ≤ Σ (qᵢ − pᵢ) = 0'], [3, 'qᵢ = 1/n:  H ≤ log₂ n'], [3, 'equal only when uniform'],
      [4, `½ log₂(2πe) = ${I.gauss}`], [5, 'least assumed, given σ²']], { h: 0.14 }),
  ];
}, (l) => [
  lab('tan', 'gold: the slope ln((1 − p)/p), flattening at ½', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

const meaningSet = set('mn', (l) => {
  const b = beatOf(l, T5); const u = b === 3 ? go(l, 10.8, 1.6) : b > 3 ? 1 : 0; const [wx, wz] = along([[X0 - 0.6, 1.6], C_ARCH[0], [C_ROOM[0][0], C_ROOM[0][1] + 0.25]], u);
  return [
    floor('mn-floor'), ...C_ARCH.flatMap(([x, z], i) => arch(`mn-a${i}`, x, z)),
    floorLine('mn-main', [[X0 - 0.6, 1.6], ...C_ARCH, [X0 + 1.2, -0.9]]), ...C_ROOM.map(([x, z], i) => floorLine(`mn-side${i}`, [C_ARCH[Math.min(2, i)], [x, z + 0.12]])),
    ...['bridge out', 'b  ¼', 'c  ⅛', 'd  ⅛'].flatMap((w, i) => plate(`mn-r${i}`, C_ROOM[i][0] - (i ? 0 : 0.14) /* the long name clear of the first arch */, [w], { z: C_ROOM[i][1], h: 0.13, ink: i === 0 && b >= 3 ? 'gold' : 'chalk' })),
    ...(b >= 3 ? walker('mn-lamp', wx, wz).map((p) => (p.material === 'glass' ? { ...p, behindGlass: 'the room plate reads through the lamp\'s small glass chimney as it passes' } : p)) : []),
    above('mn-r0', b <= 2 ? 'expected: little surprise' : b === 3 ? 'one door, a common room' : 'name the variable, then count', 0, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
    above('mn-r1', b <= 2 ? 'mismatch: much surprise' : b === 3 ? `${I.s2} bit, and worth a life` : 'H before and after, in bits', 1, { y: TOP + 1.25, z: -1.3, x: -5.1 }),
  ];
}, (l) => [
  lab('worth', 'the common room holds the warning: bits measure rarity, not worth', [X0, TOP + 0.05, 1.75], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: surprisal and why it is a logarithm, entropy, prefix codes, the maximum at the uniform law, differential entropy at fixed variance, worked from our own synthesis; Stanford Encyclopedia of Philosophy, Interpretations of Probability; on Wikipedia (CC BY-SA 4.0), Entropy (information theory); read after the design, as a check: D. Tse, Source Coding Theorem and Huffman Coding (Stanford ENGR 76 lecture notes, open), which confirmed the bounds and the equality for powers of one half, and Designing Buildings Wiki, Arch construction, which showed that real arches are rings of wedge voussoirs with a keystone set on centring; our arches were then rebuilt from two jambs and seven voussoirs with a proud keystone (centring left out)',
  href: 'https://en.wikipedia.org/wiki/Entropy_(information_theory)',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The rooms and their chances are examples, labelled on screen; every value comes from prob.entropy, prob.surprisal, chance.doorCode and the station\'s closed-form entropies.',
});
export const ANCHORS = G('Rooms', A('plate', 'a stone plate naming the room an outcome opens onto'));
export const CAST = Object.freeze([
  part('surprise and entropy', 'corridor', 'stone', 'doors',
    'a branching stone corridor of seven arches before eight equally likely rooms: any room lies three doors deep, the computed 3.0000 bits of an outcome of chance 1/8', 'stone arches, chalk lines on the floor, stone plates naming the rooms',
    'rf14d2.doors', 'A real corridor needs whole doors, so entropies not built from powers of one half are only approached: the die\'s best corridor averages 2.6667 doors against 2.5850 bits.'),
  part('one bit', 'door', 'stone', 'code',
    'a corridor bent to the odds (½, ¼, ⅛, ⅛): one arch for a, two for b, three for c and d, averaging the computed 1.7500 doors, equal to the entropy', 'three stone arches in a line, rooms off each',
    'rf14d2.doors', 'A door answers any question asked of it; a bit counts only a fair question, one whose two answers are equally likely beforehand.'),
  part('a message', 'plate', 'chalk', 'meaning',
    'the common room, reached through one door for one bit, holds a warning that the bridge is out', 'a stone plate with chalk words behind the first arch',
    'rf14d2.doors', 'A room holding a message of great value is reached in one door because it is common: meaning and value are not measured by bits.'),
  part('the walk to an outcome', 'lantern', 'brass', 'doors',
    'a small oil lamp carried along the chalk lines, through one arch after another, to the room it seeks, the doors counted as it passes', 'props.lantern: brass foot and burner, glass bowl and chimney',
    'rf14d2.doors', 'A lamp walks one path; entropy is an average over every walk, weighted by how often each room is sought.'),
]);

export const SETS = Object.freeze(gl({ doors: doorsSet, code: codeSet, peak: peakSet, meaning: meaningSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
