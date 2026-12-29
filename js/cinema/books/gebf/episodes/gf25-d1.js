/**
 * Deep dive gf25d1 of the GEB foundations (book gebf), "Entropy, the floor of compression" (plan section 4, gf25 dive 1;
 * coverage/s6.json scene `balance`): surprise weighed on a brass balance; entropy as the turning effect of weights hung at their
 * surprise on a steelyard, balanced by one unit weight hung at H; the source coding theorem proved on the slate with the gauge; and
 * redundancy, waste for storage and armour against noise. Every weight, distance, entropy and block rate is computed
 * (./gf25-values.js, js/core/gebf/info.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, floor, GROUND, txt, raised, tapestry, write, gauge, mark, GA, GROD, gaugeY, TAP, onBoard, chain, clamp01 } from './gf25-kit.js';
import { balance } from '../../../../core/cinema/props.js';
import { keyed, T6, T5, T4, beats as B, fr, staged, UP } from './gf25-play.js';
import { shotAt, slateAt, side } from './gf25-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf25-values.js';
import { PROOFS as ALL } from './gf25-rigor.js';

export const MARK = Object.freeze({ surprise: 'ttttf', steelyard: 'fttttt', bound: 'fffftt', armour: 'ttttt' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ bal: fr([-2.4, -0.6, -0.3], 4.4), yard: fr([-2.45, -0.35, -0.3], 5.2), gauge: fr([-1.7, -0.45, -0.5], 3.2), side: fr([1.3, -0.65, -0.55], 3.6), board: fr([-2.45, -0.2, -0.3], 5.0) });
const LOG27 = V.fmt(Math.log2(27), 3);
export const PLAY = Object.freeze(keyed({
  id: 'gf25d1',
  title: 'Entropy, the floor of compression',
  scenes: [
    staged({
      id: 'surprise', dur: 20, title: 'Weighing surprise',
      beats: B(T5, [
        'The surprise of an outcome of probability p is −log₂ p bits.',
        'Probability 1/8 surprises as much as three fair coin flips: 3 bits.',
        `Rarer weighs more: 0.1 brings ${V.SURPRISE_T[3]} bits, 0.4 only ${V.SURPRISE_T[0]}.`,
        'A certain outcome, p = 1, brings no surprise: 0 bits.',
        'Independent outcomes multiply, so surprises add: −log₂(pq) = −log₂ p − log₂ q.',
      ]),
    }, PAT.surprise, MARK.surprise, [[-2.4, -0.7, -0.3], 5.8, [PH.bal, PH.bal, PH.bal, PH.bal, PH.bal], UP]),
    staged({
      id: 'steelyard', dur: 24, title: 'Entropy on a steelyard',
      beats: B(T6, [
        'Entropy is the average surprise: H = −Σ pᵢ log₂ pᵢ.',
        'Hang weight pᵢ at distance −log₂ pᵢ: it turns the beam by pᵢ·(−log₂ pᵢ).',
        `One unit weight at ${V.HS} on the other arm balances all five.`,
        `A fair coin: H = 1; a coin heads 9 times in 10: ${V.H_COIN}.`,
        `Five equally likely symbols: log₂ 5 ≈ ${V.H_UNI5}, the most five can have.`,
        `Uneven weights carry less surprise on average: ${V.HS} < ${V.H_UNI5}.`,
      ]),
    }, PAT.steelyard, MARK.steelyard, [[-2.3, -0.75, -0.3], 6.6, [PH.yard], UP]),
    staged({
      id: 'bound', dur: 24, title: 'Why no code goes below',
      beats: B(T6, [
        'Theorem: every prefix code averages at least H; some average under H + 1.',
        'Gibbs: ln x ≤ x − 1 gives Σ pᵢ log₂(qᵢ/pᵢ) ≤ 0.',
        'Take qᵢ = 2^(−ℓᵢ)/S, with S ≤ 1 by Kraft: then L ≥ H.',
        'Lengths ⌈−log₂ pᵢ⌉ obey Kraft (2^(−ℓᵢ) ≤ pᵢ) and average under H + 1.',
        `Here: ${V.HS} ≤ ${V.AVG} ≤ ${V.SHANNON_AVG} < ${V.H1}.`,
        `Huffman on the 0.9 coin's blocks: ${V.BLOCKS[1]} a toss in pairs, ${V.BLOCKS[5]} in sixes.`,
      ]),
    }, PAT.bound, MARK.bound, [[-1.6, -0.6, -0.45], 6.4, [PH.gauge, PH.gauge, PH.gauge, PH.gauge, PH.gauge, PH.side], UP, [5]]),
    staged({
      id: 'armour', dur: 20, title: 'Waste and armour',
      beats: B(T5, [
        'Stated: Shannon\'s guessing tests put English near 0.6 to 1.3 bits a letter.',
        `27 signs could carry ${LOG27} bits a letter; the rest is redundancy.`,
        'So th_ qu_ck br_wn f_x is still read: the gaps are nearly forced.',
        'With no redundancy every bit string means something: a flip goes unseen.',
        'Redundancy is waste for storage and armour against noise.',
      ]),
    }, PAT.armour, MARK.armour, [[-2.45, -0.5, -0.4], 6.6, [PH.board], UP]),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: surprise and entropy, Gibbs\' inequality, the source coding theorem for one symbol at a time and for blocks, redundancy; read before the design: Wikipedia, "Entropy (information theory)" (H = −Σ p log p; a fair coin 1 bit; most for equal chances; a compressed message has less redundancy; English text between about 0.6 and 1.3 bits a letter from Shannon\'s experiments with human guessers) and "Shannon\'s source coding theorem" (the bound H ≤ L < H + 1 for a symbol code, proved with Gibbs\' inequality and Kraft; lengths ⌈−log p⌉; long blocks approach H); the Stanford Encyclopedia of Philosophy, "Information" (−log p as the only measure that is zero for a certain message and adds for independent ones); on how the thing shown is built: Wikipedia, "Weighing scale" (an equal-arm beam on a knife-edge fulcrum, pans hung from its ends, a pointer; a sliding poise on a graduated arm)',
  href: 'https://en.wikipedia.org/wiki/Entropy_(information_theory)',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every surprise, entropy, average and block rate is our own computation, and the steelyard\'s weights hang at computed distances. The bounds are proved on the slate; the estimate for English is stated with its source.',
});
export const CAST = Object.freeze([
  part('surprise', 'balance', 'brass', 'surprise',
    'an outcome of probability 1/8 weighs as much surprise as three fair coins: the beam stays level', 'a brass balance with a surprise weight in one pan and coins in the other',
    'gf25d1.surprise', 'Brass weighs the same for everyone; surprise depends on the probabilities one assumes for the source.'),
  part('entropy', 'balance', 'brass', 'steelyard',
    'weights pᵢ hung at distances −log₂ pᵢ turn the beam as much as one unit weight hung at H', 'a brass steelyard hung by a chain from an iron frame, five bobs on one arm and a unit weight on the other',
    'gf25d1.balance', 'A steelyard balances any weights at some distance; entropy is special because it bounds every code\'s average length.'),
  part('the source coding bounds', 'scale', 'stone', 'bound',
    'marks on a stone gauge: the floor H, Huffman\'s 2.2, the ⌈−log₂ p⌉ code\'s 2.8 and H + 1', 'a stone gauge plate with a brass rod marked in bits, a ledge at H and pointers above it',
    'gf25d1.bound', 'A gauge shows one source; the theorem bounds every source, and only for codes of one symbol at a time.'),
  part('redundancy', 'salt', 'salt', 'armour',
    'salt heaped where letters are smudged: what is left still names the word', 'a slate with a sentence whose vowels lie under small heaps of salt',
    'gf25d1.armour', 'Salt hides a letter evenly; real noise picks no letter in particular and can strike the letters that matter.'),
]);
export const PROOFS = Object.freeze({ 'gf25d1.surprise': ALL['gf25d1.surprise'], 'gf25d1.balance': ALL['gf25d1.balance'], 'gf25d1.bound': ALL['gf25d1.bound'], 'gf25d1.armour': ALL['gf25d1.armour'] });

// ================================================ surprise ===================================================================
export const BAL = Object.freeze({ x: -2.4, y: GROUND + 1.35, z: -0.3, arm: 1.0, per: 0.065 });
/** The beam's tilt for loads L and R (bits): level when equal, the heavier side down, at most 0.22 rad. */
export const tiltOf = (L, R) => 0.22 * Math.tanh((L - R) / 1.5);
/** A stack in a pan: one brass weight of `bits` (a cylinder, BAL.per high per bit) or `n` coins of one bit each. */
const stack = (id, at, bits, coins, r = 0.13, per = BAL.per) => (coins
  ? Array.from({ length: coins }, (_, i) => ({ id: `${id}-coin${i}`, kind: 'lathe', material: 'gold', channel: 3, pos: [at[0], at[1] + 0.01 + i * BAL.per, at[2]], profile: [[0, 0], [0.14, 0], [0.15, 0.01], [0.15, BAL.per - 0.012], [0.14, BAL.per - 0.002], [0, BAL.per - 0.002]], g: 20, float: 'a coin on the stack' }))
  : bits > 0 ? [{ id: `${id}-wt`, kind: 'lathe', material: 'brass', channel: 3, pos: [at[0], at[1] + 0.01, at[2]], profile: [[0, 0], [r, 0], [r, bits * per], [r * 0.45, bits * per + 0.02], [0, bits * per + 0.02]], g: 30, float: 'a weight in the pan' }] : []);
export const LOADS = Object.freeze([[3, 3], [3, 3], [V.SURPRISE[3], V.SURPRISE[0]], [0, 0], [V.SURPRISE[1] + V.SURPRISE[3], V.SURPRISE[1] + V.SURPRISE[3]]]);
const surpriseSet = set('su', (l) => { const k = shotAt(l, T5); const [L, R] = LOADS[k];
  const b = balance('sub', { pivot: [BAL.x, BAL.y, BAL.z], arm: BAL.arm, tilt: tiltOf(L, R), floorY: GROUND });
  const pans = b.at;
  const words = [['p = 1/8: −log₂ p = 3', 'three coins: 3 × 1 = 3'], ['p = 1/8: −log₂ p = 3', 'three coins: 3 × 1 = 3'], [`p = 0.1: ${V.SURPRISE_T[3]} bits`, `p = 0.4: ${V.SURPRISE_T[0]} bits`], ['p = 1: −log₂ 1 = 0', 'nothing to weigh'], ['pq = 0.2 × 0.1 = 0.02', `${V.fmt(-Math.log2(0.02), 3)} = ${V.SURPRISE_T[1]} + ${V.SURPRISE_T[3]}`]][k];
  return [floor('su-floor'), ...b.pieces,
    ...(k <= 1 ? [...stack('sul', pans.left, 3), ...stack('sur', pans.right, 0, 3)] : k === 2 ? [...stack('sul', pans.left, L), ...stack('sur', pans.right, R)] : k === 4 ? [...stack('sul', pans.left, L, 0, 0.09, 0.045), ...stack('sur', pans.right, V.SURPRISE[1], 0, 0.09, 0.045), ...stack('suq', [pans.right[0], pans.right[1] + V.SURPRISE[1] * 0.045 + 0.025, pans.right[2]], V.SURPRISE[3], 0, 0.09, 0.045)] : []),
    ...(k >= 1 && k <= 3 ? raised(`sup${k}`, -2.4, words, { y: GROUND + 2.15, z: -0.85, h: 0.17, inks: ['gold', 'chalk'] }) : []),
    ...slateAt('su', ['−log₂(pq) = −log₂ p − log₂ q', `0.02: ${V.fmt(-Math.log2(0.02), 3)}`, `0.2 + 0.1: ${V.SURPRISE_T[1]} + ${V.SURPRISE_T[3]}`], l, T5, [4, 4, 4], [4, 4, 4]),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('sl', k <= 1 ? 'one outcome, p = 1/8' : k === 2 ? 'p = 0.1' : k === 4 ? 'p = 0.2 and q = 0.1' : '', [BAL.x - BAL.arm, BAL.y + 0.3, BAL.z + 0.4], { tone: 'gold', size: 'xs', alpha: k === 3 ? 0 : 1 }),
  lab('sr', k <= 1 ? 'three coin flips' : k === 2 ? 'p = 0.4' : k === 4 ? 'pq = 0.02' : '', [BAL.x + BAL.arm, BAL.y + 0.3, BAL.z + 0.4], { tone: 'gold', size: 'xs', alpha: k === 3 ? 0 : 1 }),
]; });

// ================================================ steelyard ==================================================================
export const YD = Object.freeze({ x: -2.3, y: GROUND + 1.75, z: -0.3, unit: 0.6, top: GROUND + 2.5, postL: -4.65, postR: -0.35 });
/** The plaque under the steelyard's right half: below the unit weight, right of the bobs. */
export const YP = Object.freeze({ x: -1.6, y: GROUND + 0.36, z: -0.1 });
/** Where the lowest bob of a hook ends (each bob hangs under the one above it). */
export const stackBottom = (list) => list.reduce((y, p, j) => y - (j ? 0.06 : 0.35) - (0.08 + 0.2 * Math.sqrt(p)), YD.y - 0.045);
export const UNIT_BOTTOM = YD.y - 0.045 - 0.355 - 0.36;
/** The sources each caption weighs: probabilities; the unit weight hangs at their entropy. */
export const SOURCES = Object.freeze([V.P, V.P, V.P, [0.9, 0.1], [0.2, 0.2, 0.2, 0.2, 0.2], V.P]);
const bob = (id, at, p) => { const r = 0.06 + 0.16 * Math.sqrt(p); const H = 0.08 + 0.2 * Math.sqrt(p);
  return { id: `${id}-bob`, kind: 'lathe', material: 'brass', channel: 3, pos: [at[0], at[1] - H, at[2]], profile: [[0, 0], [r * 0.7, 0], [r, H * 0.35], [r, H * 0.7], [r * 0.3, H], [0, H]], g: 30, float: 'a bob hung on its chain' }; };
/** Where the weights hang: one hook per distinct distance, the bobs of a hook one under the other. */
export function hangers(ps) {
  const by = new Map(); ps.forEach((p) => { const d = V.I.surprise(p); const k = d.toFixed(9); by.set(k, { d: by.get(k)?.d ?? d, list: [...(by.get(k)?.list ?? []), p] }); });
  return [...by.values()];
}
const yardSet = set('yd', (l) => { const k = shotAt(l); const ps = SOURCES[k]; const H = V.I.entropy(ps);
  const out = [floor('yd-floor'),
    ...[YD.postL, YD.postR].map((px, s) => ({ id: `ydf-post${s ? 'R' : 'L'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [px, GROUND, YD.z - 0.4], b: [px, YD.top, YD.z - 0.4], thick: 0.05, g: 20 })),
    { id: 'ydf-bar', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [YD.postL - 0.05, YD.top, YD.z - 0.4], b: [YD.postR + 0.05, YD.top, YD.z - 0.4], thick: 0.05, g: 20 },
    { id: 'ydf-arm', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [YD.x, YD.top - 0.03, YD.z - 0.4], b: [YD.x, YD.top - 0.03, YD.z], thick: 0.035, g: 10 },
    chain('ydk-chain', [YD.x, YD.top - 0.06, YD.z], [YD.x, YD.y + 0.045, YD.z], { link: 0.06, thick: 0.009, channel: 1 }),
    { id: 'ydb-beam', kind: 'bar', material: 'brass', channel: 1, a: [YD.x - 3.6 * YD.unit, YD.y, YD.z], b: [YD.x + 2.6 * YD.unit, YD.y, YD.z], thick: 0.05, g: 60, float: 'a beam hung from its chain' },
    { id: 'ydt-ticks', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [-3, -2, -1, 1, 2].map((d) => [[YD.x + d * YD.unit, YD.y + 0.05, YD.z + 0.03], [YD.x + d * YD.unit, YD.y + 0.12, YD.z + 0.03]]), thick: 0.012, g: 20, float: 'ticks cut on the beam' },
    ...[-3, -2, -1, 1, 2].map((d) => txt(`ydn${d < 0 ? 'm' : 'p'}${Math.abs(d)}`, String(Math.abs(d)), [YD.x + d * YD.unit, YD.y + 0.22, YD.z + 0.03], { h: 0.17, ink: 'chalk' })),
  ];
  const hs = hangers(ps);
  hs.forEach(({ d, list }, i) => { const x = YD.x - d * YD.unit; let y = YD.y - 0.045; list.forEach((p, j) => { const len = j ? 0.06 : 0.35; out.push(chain(`ydh${i}${j}-chain`, [x, y, YD.z], [x, y - len, YD.z], { link: 0.05, thick: 0.007, channel: 1 })); y -= len; const b = bob(`ydw${i}${j}`, [x, y, YD.z], p); out.push(b); y -= (0.08 + 0.2 * Math.sqrt(p)); }); });
  const ux = YD.x + H * YD.unit; out.push(chain('ydu-chain', [ux, YD.y - 0.045, YD.z], [ux, YD.y - 0.4, YD.z], { link: 0.05, thick: 0.007, channel: 1 }), { id: 'ydu-unit', kind: 'lathe', material: 'iron', channel: 3, tint: '#93a0ad', pos: [ux, YD.y - 0.4 - 0.36, YD.z], profile: [[0, 0], [0.12, 0], [0.12, 0.3], [0.06, 0.34], [0.03, 0.36], [0, 0.36]], g: 40, float: 'a weight hung on its chain' });
  if (k === 5) out.push(...raised('yds', YP.x, [`our source: ${V.HS}`, `five equal: ${V.H_UNI5}`], { y: YP.y, z: YP.z, h: 0.17, inks: ['gold', 'chalk'] }));
  if (k === 2) out.push(...raised('ydp', YP.x, [`Σ pᵢ·(−log₂ pᵢ) = ${V.HS}`, `right arm: 1 × ${V.HS}`], { y: YP.y, z: YP.z, h: 0.17, inks: ['chalk', 'gold'] }));
  if (k === 3) out.push(...raised('ydq', YP.x, ['fair coin: ½·1 + ½·1 = 1', `0.9 and 0.1: ${V.H_COIN}`], { y: YP.y, z: YP.z, h: 0.17, inks: ['chalk', 'gold'] }));
  if (k === 4) out.push(...raised('ydr', YP.x, ['5 × 0.2 × log₂ 5', `= ${V.H_UNI5}`], { y: YP.y, z: YP.z, h: 0.17, inks: ['chalk', 'gold'] }));
  out.push(...slateAt('yd', ['H = −Σ pᵢ log₂ pᵢ', `0.4·1.322 + 2·0.2·2.322`, `  + 2·0.1·3.322 = ${V.HS}`, 'turning: Σ pᵢ·dᵢ = 1·H'], l, T6, [0, 0, 0, 0], [0, 0, 0, 0]));
  return out;
}, (l) => { const k = shotAt(l); const ps = SOURCES[k]; const H = V.I.entropy(ps);
  return [
    ...hangers(ps).map(({ d, list }, i) => lab(`yh${i}`, list.length > 1 && list.every((p) => p === list[0]) ? `${list.length} × ${list[0]}` : list.map(String).join(' + '), [YD.x - d * YD.unit, stackBottom(list) - 0.15 - (i % 2 ? 0.22 : 0), YD.z], { tone: 'gold', size: 'xs', alpha: k >= 1 ? 1 : 0 })),
    lab('yu', `1 at ${V.fmt(H, k === 3 ? 3 : 4)}`, [YD.x + H * YD.unit + 0.55, UNIT_BOTTOM + 0.18, YD.z], { tone: 'light', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
  ]; });

// ================================================ bound =======================================================================
const BOUND_LINES = ['claim: H ≤ L, and some L < H + 1', 'ln x ≤ x − 1, so', 'Σ pᵢ ln(qᵢ/pᵢ) ≤ Σ qᵢ − Σ pᵢ ≤ 0', 'qᵢ = 2^(−ℓᵢ)/S, S = Σ 2^(−ℓᵢ) ≤ 1:', '−Σ pᵢℓᵢ − log₂ S ≤ −H', 'L ≥ H − log₂ S ≥ H', 'ℓᵢ = ⌈−log₂ pᵢ⌉: 2^(−ℓᵢ) ≤ pᵢ,', 'Kraft holds, ℓᵢ < −log₂ pᵢ + 1', 'so L < H + 1'];
/** The gauge stands left of the slate in this scene. */
export const BDX = -2.85;
const boundSet = set('bd', (l) => { const k = shotAt(l);
  const out = [floor('bd-floor'), ...gauge('bdg', { dx: BDX }), ...mark('bdh', V.H, `H = ${V.HS}`, { ledge: true, dx: BDX, dy: -0.17 })];
  if (k >= 4) out.push(...mark('bdm', V.HUFF.average, `optimum ${V.AVG}`, { dx: BDX, dy: 0.05 }), ...mark('bds', Number(V.SHANNON_AVG), `⌈−log₂ p⌉ ${V.SHANNON_AVG}`, { ink: 'chalk', material: 'iron', dx: BDX, dy: -0.06 }), ...mark('bdc', V.H + 1, `H+1 = ${V.H1}`, { ink: 'chalk', ledge: true, dx: BDX, dy: 0.06 }));
  if (k === 5) out.push(...side('bdk', ['0.9 coin, H = 0.469:', ...[0, 2, 4].map((i) => `k=${i + 1}: ${V.BLOCKS[i]}  k=${i + 2}: ${V.BLOCKS[i + 1]}`), 'H ≤ Lₖ/k < H + 1/k'], ['chalk', 'gold', 'gold', 'gold', 'chalk'], { y: GROUND + 1.5 }));
  out.push(...slateAt('bd', BOUND_LINES, l, T6, [0, 1, 1, 2, 2, 2, 3, 3, 3], [0, 1, 1, 2, 2, 2, 3, 3, 3]));
  return out;
}, () => []);

// ================================================ armour ======================================================================
const SENT = 'the quick brown fox'; const GAPS = Object.freeze([2, 6, 12, 17]);
const letterU = (i, n = SENT.length, h = 0.3) => (i - (n - 1) / 2) * 0.6 * h;
const salt = (id, idx, v) => ({ id: `${id}-salt`, kind: 'cloud', material: 'salt', body: false, g: 420, k: 1.1, points: (j) => { const g = idx[j % idx.length]; const u = (j * 0.618034) % 1; const w = (j * 0.7548777) % 1; const p = onBoard(letterU(g), v, 0.05); const r = 0.1 * Math.sqrt(u); const a = 6.283 * w; return [p[0] + r * Math.cos(a), p[1] - 0.12 + 0.1 * (1 - r / 0.1) * 0.8 + r * Math.sin(a) * 0.4, p[2] + 0.02]; } });
const armourSet = set('ar', (l) => { const k = shotAt(l, T5);
  const out = [floor('ar-floor'), ...tapestry('art')];
  if (k <= 1) out.push(write('ar0', 'English: about 0.6-1.3', 0, 0.7, { h: 0.22, ink: 'gold' }), write('ar1', 'bits a letter (stated)', 0, 0.35, { h: 0.22, ink: 'chalk' }), ...(k === 1 ? [write('ar2', `27 signs: log₂ 27 ≈ ${LOG27}`, 0, -0.25, { h: 0.22, ink: 'gold' }), write('ar3', 'the rest is redundancy', 0, -0.6, { h: 0.22, ink: 'chalk' })] : []));
  if (k >= 2 && k <= 4) { const shown = [...SENT].map((c, i) => (GAPS.includes(i) ? '_' : c)).join(''); out.push(write('ars', shown, 0, 0.35, { h: 0.3, ink: 'gold' }), salt('arx', GAPS, 0.35));
    if (k === 3) out.push(write('ard', 'no redundancy: every one of', 0, -0.35, { h: 0.2, ink: 'chalk' }), write('are', '2ⁿ strings is a message', 0, -0.7, { h: 0.2, ink: 'chalk' }));
    if (k === 4) out.push(write('arf', 'storage: waste; noise: armour', 0, -0.45, { h: 0.2, ink: 'gold' })); }
  return out;
}, (l) => { const k = shotAt(l, T5); return [
  lab('brk', 'redundancy is waste for storage, armour for noise', onBoard(0, 1.0), { tone: 'ember', size: 'xs', alpha: k >= 2 ? 1 : 0 }),
]; });

const SETS1 = { surprise: surpriseSet, steelyard: yardSet, bound: boundSet, armour: armourSet };
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { GA, GROD, gaugeY, TAP, clamp01 };
