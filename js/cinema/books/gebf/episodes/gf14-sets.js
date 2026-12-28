/**
 * Film gf14 (book gebf): the first seven scenes as sets for the shared dive kit (rules, ratchet, towers, giant, calls, flood,
 * lemmas). Every value is mu.js or gf14-cinema.js (./gf14-values.js); the mounds on a step are the row's value, one per unit.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, SLATE, plaque, kerb, tray, boardFrame, board, range, TER, terTop, terZ, terFaceY, terFaceZ, terraces, moundsOn, moundBody, moundSand, MOUND, sandColumn, bigDispenser, ratchet, RATCHET, cistern, marker, CIST, levelY, postTop } from './gf14-kit.js';
import * as V from './gf14-values.js';
import { TOWER_SHOTS, RATCHET_SHOTS, FLOOD_SHOTS, FLOOD_LEVELS } from './gf14-play.js';

const L = (xs) => xs.join(', ');
const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const face = (id, m, text, o = {}) => txt(id, text, [-0.15, terFaceY(m), terFaceZ(m)], { h: 0.145, ink: o.ink ?? 'chalk', ...o });

// ================================================ rules ==================================================================
const RL = ['Péter\'s form:', 'A(0, n) = n + 1', 'A(m+1, 0) = A(m, 1)', 'A(m+1, n+1) = A(m, A(m+1, n))', 'row 0: successor', 'row m+1 from row m', 'inner value → outer argument', 'the level m is an input'];
const RNAMES = ['row 0: n + 1', 'row 1', 'row 2', 'row 3', 'row 4'];
const rules = set('ru', (l) => [
  floor('ru-floor'),
  ...terraces('ru', l),
  ...range(5).map((m) => face(`ru-f${m}`, m, RNAMES[m], { from: m === 0 ? 0 : 1 })),
  ...proof('ru-pf', SLATE, RL, { h: 0.15, froms: [0, 0, 0, 0, 1, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 0, 1, 1, 2, 3]) }),
], (l) => [
  lab('mill', 'one mill on each row', [-3.8, GROUND + 2.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ ratchet ================================================================
export const ratchetState = (k) => {
  const r = V.REW[k];
  if (!r.pair) return { m: 0, n: Number(r.text), call: `value ${r.text}`, maker: 'the answer' };
  return { m: r.pair[0], n: r.pair[1], call: `call (${r.pair.join(', ')})`, maker: r.parent ? `made by (${r.parent.join(', ')})` : 'the first call' };
};
const RCT = { x: -2.05, z: 0.45, w: 1.2 };
export const ratchetCounters = (n) => range(n).map((k) => [RCT.x - 0.42 + 0.28 * k, RCT.z]);
const RWL = [...V.REW.map((r) => r.text), 'each call < the call that made it'];
const ratchetSet = set('rc', (l) => {
  const k = shotAt(l, RATCHET_SHOTS); const s = ratchetState(k); const prev = ratchetState(Math.max(0, k - 1));
  const tooth = (2 * Math.PI) / RATCHET.teeth; const u = clamp01((l - RATCHET_SHOTS[k]) / 0.5);
  const angle = -(2 - (prev.m + (s.m - prev.m) * u)) * tooth * 2;
  return [
    floor('rc-floor'),
    ...ratchet('rcw', angle),
    ...tray('rct', RCT.x, RCT.z, RCT.w),
    s.n ? { id: 'rct-counters', kind: 'spheres', material: 'stone', channel: 2, tint: '#e8dcc6', points: ratchetCounters(s.n).map(([x, z]) => [x, GROUND + 0.05 + 0.13, z]), radius: 0.13, g: Math.max(30, 24 * s.n) } : null,
    ...kerb('rck', -4.6, -1.6, 1.1, [[-3.7, `m = ${s.m}`, 'gold'], [-2.05, `n = ${s.n}`, 'gold']], { h: 0.15 }),
    ...plaque('rc-pl', -0.75, [s.call, s.maker], { z: 1.0, h: 0.13, inks: ['gold', 'chalk'] }),
    ...proof('rc-pf', SLATE, RWL, { h: 0.15, froms: [...RWL.map((_, i) => Math.min(i, RATCHET_SHOTS.length - 1)).slice(0, -1), 6], inks: RWL.map((_, i) => (i === k ? 'gold' : 'chalk')) }),
  ];
}, (l) => [
  lab('pawl', 'the pawl: the wheel turns only down', [-3.0, GROUND + 2.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ towers =================================================================
const TL = ['row 1: A(1, 0) = A(0, 1) = 2', '  A(1, n+1) = A(1, n) + 1', `row 2: A(2, 0) = ${V.BASES[1]}`, '  A(2, n+1) = A(2, n) + 2', `row 3: A(3, 0) = ${V.BASES[2]} = 2³ − 3`, '  A(3, n+1) = 2·A(3, n) + 3', 'row 4: A(4, n) + 3 is', '  a tower of n + 3 twos'];
export const towerPieces = (pre, l, upTo) => [
  ...terraces(pre, l),
  ...range(4).flatMap((m) => (m <= upTo ? moundsOn(`${pre}-r${m}k`, m, V.COLUMN[m], { from: upTo >= 5 ? 0 : m }) : [])),
  ...(upTo >= 4 ? [sandColumn(`${pre}-col`, 4, l, { from: upTo >= 5 ? 0 : 4 })] : []),
  ...range(4).map((m) => (m <= upTo ? face(`${pre}-f${m}`, m, `A(${m}, 1) = ${V.COLUMN[m]}`, { ink: 'gold', from: upTo >= 5 ? 0 : m }) : null)).filter(Boolean),
  ...(upTo >= 4 ? [face(`${pre}-f4`, 4, `A(4, 1) = ${V.A41}`, { ink: 'gold', from: upTo >= 5 ? 0 : 4 })] : []),
];
const towers = set('tw', (l) => [
  floor('tw-floor'),
  ...towerPieces('tw', l, 4),
  ...proof('tw-pf', SLATE, TL, { h: 0.15, froms: [1, 1, 2, 2, 3, 3, 4, 4], inks: inksFor(l, TOWER_SHOTS, [1, 1, 2, 2, 3, 3, 4, 4]) }),
], (l) => [
  lab('mound', 'one mound of sand: one unit', [-3.4, GROUND + 0.9, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 3.6, 4.0) }),
  lab('frame', 'row 4 leaves the frame', [-2.4, GROUND + 2.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 15.4, 16.0, 18.0, 18.4) }),
]);

// ================================================ giant ==================================================================
const G = V.GIANT;
const GL = [`A(4, 0) = A(3, 1) = ${V.COLUMN[3]}`, 'A(4, n+1) = 2^(A(4, n)+3) − 3', `A(4, 1) = 2¹⁶ − 3 = ${V.A41}`, 'A(4, 2) = 2⁶⁵⁵³⁶ − 3', `  ${G.digits} digits, exactly`, `  ${G.head} … ${G.tail}`, 'A(4, 3) = 2^(A(4, 2)+3) − 3', `  digits in its digit count: ${G.next}`];
const giant = set('gi', (l) => [
  floor('gi-floor'),
  ...towerPieces('gi', l, 5),
  ...proof('gi-pf', SLATE, GL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 2, 3, 3]) }),
]);

// ================================================ calls ==================================================================
// the answer as mounds of sand in a tray, the calls as pebbles in a tray (rows of ten or eleven), the waiting calls as plates
const CA = { x: -3.45, z: 0.35, w: 1.9 }; const CC = { x: -1.35, z: 0.35, w: 2.15 }; const CD = { x: 0.3, z: 0.3 }; const CS = [2.62, -0.3, -0.2]; const MS = 1.35;
const CALL_SHOW = [V.CALLS[0], V.CALLS[1], V.CALLS[2], V.CALLS[2], V.CALLS[2]];
export const answerPoints = (n) => range(n).map((k) => [CA.x - 0.68 + 0.34 * (k % 5), CA.z + (k < 5 ? -0.14 : 0.15)]);
export const callPoints = (n) => { const per = n > 30 ? 11 : n > 10 ? 9 : 8; return range(n).map((k) => [CC.x - ((per - 1) / 2) * 0.185 + 0.185 * (k % per), GROUND + 0.05 + 0.08, CC.z - 0.21 + 0.14 * Math.floor(k / per)]); };
const CL = [...V.CALLS.map((c) => `A(${c.m}, ${c.n}) = ${c.value}: ${c.calls} calls`), `stack for A(2, 3): ${V.DEPTH23} deep`, `stack for A(3, 3): ${V.DEPTH33} deep`, 'no BlooP bound: a while loop'];
const calls = set('cl', (l) => {
  const k = shotAt(l, [0.4, 4.4, 8.4, 12.4, 16.4]); const c = CALL_SHOW[k];
  return [
    floor('cl-floor'),
    ...tray('cla', CA.x, CA.z, CA.w),
    ...answerPoints(c.value).flatMap(([x, z], i) => [moundBody(`cla${i}`, x, GROUND + 0.05, z, { s: MS }), moundSand(`cla${i}`, x, GROUND + 0.05, z, { s: MS })]),
    ...tray('clc', CC.x, CC.z, CC.w),
    { id: 'clc-pebbles', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8d0c2', points: callPoints(c.calls), radius: 0.08, g: Math.max(40, 6 * c.calls) },
    ...bigDispenser('cld', CD.x, CD.z, range(V.DEPTH23).map((i) => (i % 2 ? '#cfc6b8' : '#b8aa92')), { from: 3, s: 1.3 }),
    ...kerb('clk', -4.45, 1.1, 1.05, [[CA.x, `answer ${c.value}`, 'gold'], [CC.x, `calls ${c.calls}`, 'gold'], [CD.x, `stack ${V.DEPTH23}`, 'gold']], { h: 0.14 }),
    ...proof('cl-pf', CS, CL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 2, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('plates', 'each plate: a call not yet finished', [-0.6, GROUND + 2.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);

// ================================================ flood ==================================================================
export const POST_DX = Object.freeze({ add: -0.78, mul: -0.26, exp: 0.26, fact: 0.78 });
export const floodLevel = (l) => FLOOD_LEVELS[shotAt(l, FLOOD_SHOTS)];
const GAUGE = boardFrame([-0.85, GROUND + 1.25, -0.2], 0.62, 2.3);
export const floodPieces = (pre, k, o = {}) => [
  ...cistern(`${pre}c`, k, o),
  ...V.SHELF_KEYS.flatMap((f) => marker(`${pre}c-post${f}`, POST_DX[f], V.LEVELS[f], k, o)),
  ...kerb(`${pre}k`, -4.0, -1.5, 1.55, V.SHELF_KEYS.map((f) => [CIST.x + POST_DX[f], V.SHELF_NAMES[f], k >= V.LEVELS[f] ? 'gold' : 'chalk']), { h: 0.14 }),
  ...board(`${pre}g`, GAUGE),
  ...range(5).map((j) => txt(`${pre}g-k${j}`, `k = ${j}`, [GAUGE.x, levelY(j), GAUGE.z + 0.12], { h: 0.13, ink: j === k ? 'gold' : 'chalk' })),
];
const FL = ['f dominated at level k:', '  f(x) < A(k, max x) for all x', `inputs up to ${V.N_CHECK}:`, `  x + y below row ${V.LEVELS.add}`, `  x · y below row ${V.LEVELS.mul}`, `  xʸ below row ${V.LEVELS.exp}`, 'claim: every p.r. f has a level', 'one surface; every input at once'];
const flood = set('fl', (l) => [
  floor('fl-floor'),
  ...floodPieces('fl', floodLevel(l)),
  ...proof('fl-pf', SLATE, FL, { h: 0.15, froms: [0, 0, 1, 1, 2, 3, 4, 5], inks: inksFor(l, FLOOD_SHOTS, [0, 0, 1, 1, 2, 3, 4, 5]) }),
], (l) => [
  lab('posts', 'a post: the level that tops it', [-2.75, GROUND + 2.7, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ lemmas =================================================================
const LB = boardFrame([-2.6, -0.45, -0.3], 4.0, 2.2);
export const lampAt = (m, n) => LB.at(-1.45 + 0.29 * n, 0.48 - 0.33 * m, 0.1);
const LL = ['L1  A(m, n) > n', 'L2  A(m, n) < A(m, n+1)', 'L3  A(m, n+1) ≤ A(m+1, n)', 'L4  A(m, n) < A(m+1, n)', '  L4 = L2, then L3', `${V.LEMMAS.mono.cases} cells, ${V.LEMMAS.mono.fails} fail: a check`, 'L5  A(k, A(k, n)) < A(k+2, n)', 'L6  x + y < A(2, max(x, y))'];
const lemmas = set('lm', (l) => {
  const shown = l >= 8.4; const pts = []; for (let m = 0; m <= 3; m += 1) for (let n = 0; n <= 10; n += 1) pts.push(lampAt(m, n));
  return [
    floor('lm-floor'),
    ...board('lmb', LB),
    { id: 'lmb-lamps', kind: 'spheres', material: shown ? 'gold' : 'glass', channel: 2, ...(shown ? {} : { tint: '#3a3f46' }), points: pts, radius: 0.075, g: 8 * pts.length, float: 'lamps set in the board' },
    txt('lmb-n', 'n →', [LB.x - 1.75, LB.y + 0.88, LB.z + 0.12], { h: 0.13 }),
    ...range(11).map((n) => txt(`lmb-c${n}`, String(n), [lampAt(0, n)[0], LB.y + 0.88, LB.z + 0.12], { h: 0.13 })),
    ...range(4).map((m) => txt(`lmb-r${m}`, `m = ${m}`, [LB.x - 1.8, lampAt(m, 0)[1] - 0.05, LB.z + 0.12], { h: 0.13 })),
    txt('lmb-sum', shown ? `${V.LEMMAS.mono.cases - V.LEMMAS.mono.fails} of ${V.LEMMAS.mono.cases} hold` : 'L1 to L3 on each cell', [LB.x, LB.y - 0.85, LB.z + 0.12], { h: 0.15, ink: shown ? 'gold' : 'chalk' }),
    ...proof('lm-pf', SLATE, LL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.0, 19.4], [0, 1, 1, 2, 2, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('cells', 'gold: L1, L2 and L3 hold at this cell', [-2.6, GROUND + 2.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS1 = { rules, ratchet: ratchetSet, towers, giant, calls, flood, lemmas };
