/**
 * Film gf05 (book gebf): the last five scenes as sets for the shared dive kit (seal, parity, readings, beyond, coda). Every
 * ring is a pq string of sets.pqReading, every print its computed reading, every lit ring a theorem pq.js recognises
 * (./gf05-values.js).
 */
import { set, lab, win, ease, txt, slate, floor, strike, FLOOR_Y, tag, ring, seal, jar, funnel, cup, peg, threads, threadPath, dial, tile, door, lerp, GOLD, DULL, words, afloat, post, legs, rail, rod, WORDS } from './gf05-kit.js';
import * as V from './gf05-values.js';
import { chain } from '../../../../core/cinema/props.js';

const S = (id, pos, lines, o) => tag(words(pos, lines, o), id);
const plaque = (id, pos, text, o = {}) => [
  { id: `${id}s`, kind: 'slab', material: 'stone', channel: 1, pos, size: [text.length * (o.h ?? 0.18) * 0.6 + 0.4, (o.h ?? 0.18) * 2.4, 0.08], g: 40, tint: '#3a3734', float: WORDS, ...(o.from !== undefined ? { from: o.from } : {}) },
  { ...txt(text, [pos[0], pos[1], pos[2] + 0.18], { h: o.h ?? 0.18, ink: o.ink ?? 'chalk', from: o.from }), id: `${id}t` },
];
/** A press: 0 at rest, 1 down, a quick stroke centred on each time in `times`. */
const stroke = (l, times) => Math.max(0, ...times.map((t) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (l - t) / 1.2))))));

// ================================================ seal ===================================================================
const ALL = []; for (let x = 1; x <= 5; x += 1) for (let y = 1; y <= 5; y += 1) for (let z = 1; z <= 5; z += 1) ALL.push(V.pq.string(x, y, z));
const ringPt = (k) => { const col = Math.floor(k / 5); const row = k % 5; return [-5.0 + col * 0.155, 1.0 + row * 0.16, 0]; };
const IS_T = ALL.map((s) => V.PQ.theorems.includes(s));
const SEAL_PROOF = ['theorem  ⟺  its sum is true', '1  axiom x p - q x-:  x + 1 = x + 1', '2  rule adds 1 to y and to z', '3  y = 1:  a + 1 = c is an axiom', '4  a + (b+1) = c  ⇐  a + b = c − 1'];
// the stroke stops when the bezel (0.08 thick) meets the top of the wax seal (centre -1.0, radius 0.8)
const SEAL_TOUCH = -1.0 + 0.8 + 0.04;
const sealScene = set('se', (l) => {
  const down = stroke(l, [1.6, 9.6, 22.2]); const ry = 0.25 - (0.25 - SEAL_TOUCH) * down;
  const lit = l > 8.8;
  return [
    floor('se-floor'),
    { id: 'se-shelf', kind: 'slab', material: 'wood', channel: 1, pos: [-3.14, 0.82, -0.2], size: [4.2, 0.1, 0.6], g: 80, k: 0.45 },
    ...[-5.1, -1.18].map((x, i) => post(`se-shelfp${i}`, [x, 0.77, -0.42], { thick: 0.05, over: 0 })),
    { id: 'se-dull', kind: 'spheres', material: 'gold', channel: 2, points: ALL.map((_, k) => ringPt(k)).filter((_, k) => !IS_T[k]), radius: 0.055, g: 230, tint: DULL },
    { id: 'se-lit', kind: 'spheres', material: 'gold', channel: 2, points: ALL.map((_, k) => ringPt(k)).filter((_, k) => IS_T[k]), radius: lit ? 0.075 : 0.055, g: 40, tint: lit ? GOLD : DULL },
    ...plaque('se-pl', [0.0, 2.05, -0.1], V.DEMO, { h: 0.2 }),
    ...ring('se-ring-r', [0.0, ry, 0.1], { r: 0.34 }),
    rod('se-ring-rd', [0.0, ry, 0.1], 0.34, 1.7 - 0.045), // hung from the underside of the rail
    ...rail('se-rl', -0.9, 0.9, 1.7, { z: 0.1 }),
    ...seal('se-w', [0.0, -1.0, 0.1], V.sum(V.DEMO), { r: 0.8, h: 0.24, printAlpha: win(l, 2.3, 2.9) }),
    { ...txt(`${V.PQ.strings} rings,  ${V.PQ.theorems.length} theorems`, [-3.0, 0.45, 0.3], { h: 0.16, ink: 'gold', alpha: win(l, 4.8, 5.4) }), id: 'se-c1' },
    { ...txt(`${V.PQ.trueSums.length} true sums:  ${V.PQ.same ? 'the same ten' : 'different'}`, [-3.0, 0.1, 0.3], { h: 0.16, ink: 'gold', alpha: win(l, 9.0, 9.6) }), id: 'se-c2' },
    { ...txt(`by x: ${V.PQ_PER_X.join(' + ')} = ${V.PQ.theorems.length}`, [-3.0, -0.25, 0.3], { h: 0.16, ink: 'chalk', alpha: win(l, 10.4, 11.0) }), id: 'se-c3' },
    ...S('se-pr', [3.25, 1.05, -0.4], SEAL_PROOF, { h: 0.15, ink: 'chalk', align: 'left', from: 2, inks: SEAL_PROOF.map((_, i) => (i === 0 || (i < 3 ? l < 17.2 && l > 13.0 : l > 17.2) ? 'gold' : 'chalk')), alphas: [1, 1, 1, win(l, 17.2, 17.8), win(l, 17.2, 17.8)] }),
    ...S('se-der', [3.25, -1.0, -0.4], V.DEMO_DER.map((s, i) => `${i ? 'rule ' : 'axiom'}  ${s.padEnd(12)}  ${V.sum(s)}`), { h: 0.15, ink: 'gold', mat: 'wax', tint: '#6e5638', from: 3 }),
  ];
}, (l, end) => [
  lab('lit', 'theorems glow', [-3.1, 1.95, 0.4], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('dull', 'non-theorems print false sums', [-3.1, -0.65, 0.4], { tone: 'dim', size: 'xs', alpha: end(10.8) }),
  lab('iso', 'rule ↔ add one to both sides', [0.0, -2.0, 0.5], { tone: 'gold', size: 'xs', alpha: end(25.8) }),
]);

// ================================================ parity =================================================================
const PAR = ['n ↦ n mod 2 keeps + and ×', '(a + b) mod 2 = a mod 2 + b mod 2', '(a · b) mod 2 = a mod 2 · b mod 2', `checked: all ${V.PARITY.pairs} pairs below 20`, 'kernel: the evens, sent to 0'];
const RX2 = [-3.9, -2.1];
const parity = set('pa', (l) => {
  const d0 = stroke(l, [13.0]); const d1 = stroke(l, [14.6]);
  const printA = Math.max(win(l, 13.6, 14.0), win(l, 15.2, 15.6));
  return [
    floor('pa-floor'),
    ...V.TWO_RINGS.flatMap((s, i) => [
      ...plaque(`pa-p${i}`, [RX2[i], 2.0, -0.1], s, { h: 0.17 }),
      ...ring(`pa-r${i}`, [lerp(RX2[i], -3.0, i ? d1 : d0), 0.55 - 0.75 * (i ? d1 : d0), 0.1], { r: 0.3 }),
      rod(`pa-rd${i}`, [lerp(RX2[i], -3.0, i ? d1 : d0), 0.55 - 0.75 * (i ? d1 : d0), 0.1], 0.3, 1.35),
      { ...txt(V.sum(s), [RX2[i], 1.55, 0.2], { h: 0.16, ink: 'gold' }), id: `pa-s${i}` },
    ]),
    ...rail('pa-rl', -4.6, -1.4, 1.35, { z: 0.1 }),
    ...seal('pa-w', [-3.0, -0.95, 0.1], V.parityPrint(V.TWO_RINGS[0]), { r: 0.95, h: 0.17, tint: '#3e2a24', printAlpha: printA }),
    ...S('pa-sl', [2.35, 0.95, -0.4], PAR, { h: 0.16, ink: 'chalk', align: 'left', inks: PAR.map((_, i) => (i === 0 ? 'gold' : 'chalk')), alphas: [1, win(l, 4.4, 5.0), win(l, 4.4, 5.0), win(l, 8.6, 9.2), win(l, 8.6, 9.2)] }),
    { ...txt(`↦ 0:  ${V.PARITY.kernel.slice(0, 6).join(' ')} …`, [2.35, -0.85, 0.2], { h: 0.17, ink: 'gold', alpha: win(l, 9.6, 10.2) }), id: 'pa-k0' },
    { ...txt(`↦ 1:  ${[1, 3, 5, 7, 9, 11].join(' ')} …`, [2.35, -1.25, 0.2], { h: 0.17, ink: 'chalk', alpha: win(l, 9.6, 10.2) }), id: 'pa-k1' },
  ];
}, (l, end) => [
  lab('brk', 'a homomorphism forgets: different strings, one meaning', [-3.0, -2.05, 0.5], { tone: 'ember', size: 'xs', alpha: end(15.8) }),
  lab('eo', 'even + odd = odd, for every pair', [2.35, -1.75, 0.5], { tone: 'gold', size: 'xs', alpha: end(17.0) }),
]);

// ================================================ readings ===============================================================
const WX = [-2.6, 2.6];
const readings = set('re', (l) => {
  const rx = lerp(WX[0], WX[1], ease((l - 3.4) / 1.2)); const down = stroke(l, [1.4, 5.0]);
  return [
    floor('re-floor'),
    ...plaque('re-pl', [0, 2.1, -0.1], V.DEMO, { h: 0.2 }),
    ...ring('re-r', [rx, 0.75 - 0.75 * down, 0.1], { r: 0.34 }),
    rod('re-rd', [rx, 0.75 - 0.75 * down, 0.1], 0.34, 1.6),
    ...rail('re-rl', -3.6, 3.6, 1.6, { z: 0.1 }),
    ...WX.flatMap((x, i) => [-1, 1].map((k, j) => chain(`re-wc${i}${j}`, [x + k * 0.84, 1.58, 0.1], [x + k * 0.84, -0.55 + Math.sqrt(0.85 ** 2 - 0.84 ** 2) - 0.02, 0.1], { material: 'iron', link: 0.1, thick: 0.012, channel: 1 }))),
    ...seal('re-w0', [WX[0], -0.55, 0.1], V.minus(V.DEMO), { r: 0.85, h: 0.24, printAlpha: win(l, 2.0, 2.5) }),
    ...seal('re-w1', [WX[1], -0.55, 0.1], V.times(V.DEMO), { r: 0.85, h: 0.24, ink: 'chalk', tint: '#5a3a2a', printAlpha: win(l, 5.6, 6.1) }),
    { ...strike('re-x', [WX[1], -0.55, 0.32], V.times(V.DEMO), 0.24, { alpha: win(l, 6.4, 6.9) }), float: 'a strike through the print on the seal' },
    { ...txt('q: "taken from"', [WX[0], 0.55, 0.2], { h: 0.17, ink: 'chalk' }), id: 're-n0' },
    { ...txt('p: "times"', [WX[1], 0.55, 0.2], { h: 0.17, ink: 'chalk' }), id: 're-n1' },
    { ...txt(`${V.MINUS.theoremsTrue} of ${V.MINUS.theorems} theorems true`, [WX[0], -1.6, 0.3], { h: 0.16, ink: 'gold', alpha: win(l, 2.6, 3.2) }), id: 're-c0' },
    { ...txt(`${V.TIMES.theoremsTrue} of ${V.TIMES.theorems}: ${V.TIMES.survivors.map(V.times).join(', ')}`, [WX[1], -1.6, 0.3], { h: 0.16, ink: 'rust', from: 1 }), id: 're-c1' },
  ];
}, (l, end) => [
  lab('map', 'the meaning is in the map, not the marks', [0, 1.3, 0.5], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
  lab('mod', 'one theory, many models (gf08, gf09)', [0, -0.2, 0.6], { tone: 'light', size: 'xs', alpha: end(13.2) }),
]);

// ================================================ beyond =================================================================
const PEG_PTS = [[-4.6, -0.6, 0.6], [-3.9, -1.1, 0.6], [-3.2, -0.6, 0.6]];
const beyond = set('by', (l) => [
  floor('by-floor'),
  ...door('by-d1', [-2.0, FLOOR_Y, -0.4], ['threads between pegs', 'dive 1'], win(l, 0.6, 3.0) * (1 - win(l, 9.6, 10.4)), { w: 1.5, H: 2.2, ph: 0.15 }),
  ...door('by-d2', [2.0, FLOOR_Y, -0.4], ['two machines, one shape', 'dive 2'], win(l, 10.6, 13.0), { w: 1.5, H: 2.2, ph: 0.15 }),
  { id: 'by-pgb', kind: 'slab', material: 'wood', channel: 1, pos: [-3.9, -0.85, 0.53], size: [2.2, 1.2, 0.1], g: 80, k: 0.45 },
  ...legs('by-pgleg', [-3.9, -0.85, 0.53], 2.2, 1.2),
  ...PEG_PTS.flatMap((p, i) => peg(`by-pg${i}`, p, 'abc'[i])),
  threads('by-th', [threadPath(PEG_PTS[0], PEG_PTS[1]), threadPath(PEG_PTS[1], PEG_PTS[2]), threadPath(PEG_PTS[0], PEG_PTS[0])]),
  post('by-dip', [3.9, -0.9, 0.39], { thick: 0.05 }),
  post('by-tip', [5.0, -0.9, 0.38], { thick: 0.05 }),
  ...dial('by-di', [3.9, -0.9, 0.5], (Math.PI / 2) * Math.floor(Math.max(0, l - 10.4) / 1.5), { r: 0.45 }),
  ...tile('by-ti', [5.0, -0.9, 0.5], (Math.PI / 2) * Math.floor(Math.max(0, l - 10.4) / 1.5), { s: 0.7 }),
], (l, end) => [
  lab('d1', 'pairs, relations, equivalences, orders', [-2.0, -0.3, 0.6], { tone: 'gold', size: 'xs', alpha: end(1.2) * (1 - win(l, 10.0, 10.4)) }),
  lab('d2', 'structures, isomorphisms, invariants', [2.0, -0.3, 0.6], { tone: 'gold', size: 'xs', alpha: end(10.8) }),
]);

// ================================================ coda ===================================================================
const CODA = ['next: episode 6, the infinite', 'GEB episode 2  meaning', 'GEB episode 3  figure', 'GEB episode 6  canons'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...jar('cd-j', [-3.6, FLOOR_Y + 0.05, 0], 0.4, 0.9),
  ...funnel('cd-f', [-2.3, -0.4, 0], 0.32, { depth: 0.8, stand: true }),
  ...cup('cd-c', [-2.3, -1.6, 0], 1),
  ...ring('cd-r', [-0.9, FLOOR_Y + 0.07, 0.1], { r: 0.32 }),
  ...S('cd-sl', [2.4, 0.4, -0.3], CODA, { h: 0.22, ink: 'chalk', inks: ['gold', 'chalk', 'chalk', 'chalk'], alphas: [win(l, 8.0, 8.6), win(l, 8.0, 8.6), win(l, 8.0, 8.6), win(l, 8.0, 8.6)] }),
], (l, end) => [
  lab('m', 'GEB episodes 2, 3 and 6', [2.4, -0.9, 0.5], { tone: 'dim', size: 'xs', alpha: end(8.6) }),
]);

export const SETS2 = { seal: sealScene, parity, readings, beyond, coda };
