/**
 * Film c17 (book cmrb): the last four scenes as sets for the shared dive kit: masking-field bowls, the stencil over a dusty
 * pane, the lantern runner of cARTWORD and the hold's cake. Every printed number comes from ./c17-values.js.
 */
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, bowlOn as bowl, lantern, boardUp as board, cloud, trail, clamp01, rod, FT } from './c17-kit.js';
import { cakeFor } from './c17-hold.js';
import * as V from './c17-values.js';

const { f3 } = V;

// =============================================== bowls ====================================================================
const BW = [{ k: 'MY', x: -4.1, r: 0.5, size: 2, letters: [0, 1] }, { k: 'SELF', x: -2.4, r: 0.8, size: 4, letters: [2, 3, 4, 5] }, { k: 'MYSELF', x: -0.05, r: 1.15, size: 6, letters: [0, 1, 2, 3, 4, 5] }];
const BY = FLOOR_Y + 0.12; const SPOUT_Y = 1.75;
const SPX = (i) => -3.9 + i * 0.85; const RZ = -1.5;
const LET = ['M', 'Y', 'S', 'E', 'L', 'F'];
function fills(l) {
  if (l < 9.0) return [0, 0, 0];
  if (l < 13.2) return [V.IN_MY.MY, V.IN_MY.SELF, V.IN_MY.MYSELF];
  if (l < 17.4) return V.MF_MY;
  if (l < 21.6) return V.MF_FULL;
  if (l < 25.8) return V.MF_BLIND;
  return V.MF_FULL;
}
const heardN = (l) => (l < 8.8 ? 0 : l < 17.2 ? 2 : 6);
const bowls = set('bw', (l) => {
  const grow = ease((l - 4.8) / 3.2); const f = fills(l); const out = [floor('bw-floor'),
    { id: 'bw-rail-bar', kind: 'bar', material: 'brass', channel: 1, a: [SPX(0) - 0.4, SPOUT_Y + 0.25, RZ], b: [SPX(5) + 0.4, SPOUT_Y + 0.25, RZ], thick: 0.04, g: 40 },
    ...[SPX(0) - 0.4, SPX(5) + 0.4].flatMap((x, i) => rod(`bw-rail-post${'LR'[i]}`, [x, SPOUT_Y + 0.25, RZ], { mat: 'brass' }))];
  LET.forEach((c, i) => out.push({ id: `bw-l${i}`, ...txt(c, [SPX(i), SPOUT_Y + 0.5, RZ + 0.1], { h: 0.26, ink: i < heardN(l) ? 'gold' : 'chalk' }) }));
  BW.forEach((b, j) => {
    const r = b.r * (l < 4.8 ? 0.45 : 0.45 + 0.55 * grow);
    out.push(...bowl(`bw-b${j}`, [b.x, BY, 0], r, f[j]));
    out.push({ id: `bw-n${j}`, ...txt(b.k, [b.x, BY + 0.22, b.r + 0.45], { h: 0.2, ink: 'gold' }) });
    out.push({ id: `bw-v${j}`, ...txt(f3(f[j]), [b.x, BY + 0.75, 0.1], { h: 0.2, ink: f[j] > 0.5 ? 'gold' : 'chalk', from: 2 }) });
    const n = heardN(l);
    b.letters.filter((i) => i < n).forEach((i) => out.push({ id: `bw-d${j}-${i}`, ...trail('water', [[SPX(i), SPOUT_Y, RZ], [b.x + (i % 2 ? 0.1 : -0.1), BY + 0.3, 0]], { g: 30, jitter: 0.03, from: 2 }) }));
  });
  out.push(...board('bw-gr', [3.8, 0.5, -0.4], [
    '1  spontaneous activity grows links',
    '2  more links, more total input',
    '3  above threshold, a cell grows',
    '   in proportion',
    '4  it stops once its input is diluted',
  ], { h: 0.16, from: 1, to: 2 }));
  out.push(...board('bw-in', [3.8, 0.5, -0.4], [
    'weight 1/n per letter: full input 1',
    'after M-Y:',
    `  MY ${f3(V.IN_MY.MY)}, SELF ${f3(V.IN_MY.SELF)}, MYSELF ${f3(V.IN_MY.MYSELF)}`,
    `after M-Y-S-E: ${f3(V.IN_MYSE.MY)}, ${f3(V.IN_MYSE.SELF)}, ${f3(V.IN_MYSE.MYSELF)};`,
    `  ELF ${f3(V.IN_MYSE.ELF)}`,
  ], { h: 0.15, from: 2, to: 4 }));
  out.push(...board('bw-eq', [3.8, 0.5, -0.4], [
    'dxⱼ/dt = −xⱼ + (1 − xⱼ)(Iⱼ + 2nⱼ f(xⱼ))',
    '        − xⱼ Σ(k≠j) 2 nₖ f(xₖ)',
    'f(x) = max(0, x − 0.3)²',
  ], { h: 0.15, from: 4, to: 6 }));
  out.push(...board('bw-sp', [3.8, 0.5, -0.4], [
    'one winner per scale:',
    'span counts chunks, not letters',
    'top-down to items: excitatory, larger',
    'for longer words (word length effect)',
  ], { h: 0.16, from: 6 }).map((p) => ({ ...p, delay: -1.2 }))); // the last slate: solid soon after its shot starts, before the scene ends
  return out;
}, (l, end) => [
  lab('tcp', 'if known chunks always won, no longer word could be learned', [-1.6, 2.95, 0.0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.2, 4.8) }),
  lab('part', 'partial evidence: MYSELF stays under its threshold', [-1.0, 2.75, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('win', 'the biggest full bowl dims the others most', [-1.0, 2.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'bowls fill by volume; a shadow is not a shunting division', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== stencil ==================================================================
const PANE = [-1.4, 0.55, 0]; const BX = (b) => -3.5 + (b - 1) * 0.47; const BB = [-0.55, 1.55];
const STENCIL_PHASE = (l) => (l < 9.0 ? 'word' : l < 13.2 ? 'full' : l < 17.4 ? 'thin' : l < 21.6 ? 'silent' : 'kashino');
const NOISE = { word: [], full: V.ALL_BANDS, thin: [1, 2, 3, 4, 5, 6], silent: [], kashino: [] };
const HEARD = { word: [], full: V.HEARD_NOISE, thin: V.HEARD_THIN, silent: V.HEARD_SILENT, kashino: [] };
const stencil = set('sn', (l) => {
  const ph = STENCIL_PHASE(l); const out = [floor('sn-floor'),
    { id: 'sn-pane', kind: 'slab', material: 'glass', channel: 1, pos: PANE, size: [4.86, 2.56, 0.06], g: 160, k: 0.4 },
    ...[[[-3.9, -0.8], [1.1, -0.8]], [[-3.9, 1.9], [1.1, 1.9]], [[-3.9, FT], [-3.9, 1.9]], [[1.1, FT], [1.1, 1.9]]].map(([a, b], i) => ({ id: `sn-frame-${['low', 'top', 'L', 'R'][i]}`, kind: 'bar', material: 'iron', channel: 1, a: [a[0], a[1], 0.02], b: [b[0], b[1], 0.02], thick: 0.06, g: 30 })),
    ...[-3.9, 1.1].map((x, i) => ({ id: `sn-frame-foot${'LR'[i]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FT + 0.025, 0.02], size: [0.12, 0.05, 0.7], g: 14 })),
  ];
  out.push({ id: 'sn-w1', ...txt('deli # ery  →  delivery', [PANE[0], 1.05, 0.2], { h: 0.24, ink: 'gold', to: 2 }) });
  out.push({ id: 'sn-w2', ...txt('deli # eration  →  deliberation', [PANE[0], 0.35, 0.2], { h: 0.24, ink: 'gold', to: 2 }) });
  out.push({ id: 'sn-v', ...txt('/v/', [PANE[0] + 1.7, 1.5, 0.2], { h: 0.24, ink: 'brass', from: 1, to: 2 }) });
  out.push({ id: 'sn-b', ...txt('/b/', [PANE[0] + 1.7, -0.2, 0.2], { h: 0.24, ink: 'brass', from: 1, to: 2 }) });
  if (ph !== 'word' && ph !== 'kashino') {
    for (let b = 1; b <= V.BANDS; b += 1) {
      const isHeard = HEARD[ph].includes(b);
      out.push({ id: `sn-k${b}`, kind: 'bar', material: isHeard ? 'gold' : 'chalk', channel: 2, a: [BX(b), BB[0], isHeard ? 0.125 : 0.05], b: [BX(b), BB[1], isHeard ? 0.125 : 0.05], thick: isHeard ? 0.09 : 0.015, g: 30, from: 2, to: 5 });
      out.push({ id: `sn-n${b}`, ...txt(String(b), [BX(b), -0.95, 0.2], { h: 0.15, ink: 'chalk', from: 2, to: 5 }) });
      if (NOISE[ph].includes(b) && !isHeard) out.push({ id: `sn-d${b}`, ...cloud('ash', [BX(b), 0.5, 0.12], [0.16, 0.95, 0.05], { g: 90, from: 2, to: 5, seed: b }) });
    }
    // the stencil: iron plates over the bands the expectation does not predict
    out.push({ id: 'sn-s1', kind: 'slab', material: 'iron', channel: 1, pos: [(BX(1) + BX(3)) / 2, 0.5, 0.18], size: [BX(3) - BX(1) + 0.4, 2.3, 0.05], g: 60, from: 2, to: 5, alpha: 0.85 });
    out.push({ id: 'sn-s2', kind: 'slab', material: 'iron', channel: 1, pos: [(BX(9) + BX(10)) / 2, 0.5, 0.18], size: [BX(10) - BX(9) + 0.4, 2.3, 0.05], g: 50, from: 2, to: 5, alpha: 0.85 });
  }
  if (ph === 'kashino') {
    for (let k = 0; k < 8; k += 1) {
      const x = -3.4 + k * 0.6;
      if (k % 2 === 0) out.push({ id: `sn-q${k}`, kind: 'bar', material: 'gold', channel: 2, a: [x, 0.0, 0.155], b: [x + 0.4, 0.0, 0.155], thick: 0.12, g: 30, from: 5 });
      else out.push({ id: `sn-z${k}`, ...cloud('ash', [x + 0.2, 0.0, 0.12], [0.22, 0.25, 0.05], { g: 70, from: 5, seed: 20 + k }) });
    }
    out.push({ id: 'sn-kt', ...txt('do you understand what I am saying', [PANE[0], 0.9, 0.2], { h: 0.2, ink: 'gold', from: 5 }) });
  }
  out.push(...board('sn-rl', [3.4, 0.5, -0.4], [
    'per band: E = noise + expected',
    'N = 1 while an expectation is active',
    'heard iff (B·E − C·N)/(A + E + N) > 0',
  ], { h: 0.16, from: 2, to: 3 }));
  out.push(...board('sn-th', [3.4, 0.5, -0.4], [
    `full noise: ${V.HEARD_NOISE.join(', ')}`,
    `bands 1-6 only: ${V.HEARD_THIN.join(', ')}`,
    `silence: ${V.HEARD_SILENT.length ? V.HEARD_SILENT.join(', ') : 'nothing'}`,
    `no expectation: noise ${V.HEARD_RAW.length} bands`,
  ], { h: 0.16, froms: [3, 3, 4, 4], from: 3, to: 5 }));
  out.push(...board('sn-ks', [3.4, 0.5, -0.4], [
    'silent gaps: choppy, hard to follow',
    'noise in the gaps: continuous',
    'select and amplify, never invent',
  ], { h: 0.16, from: 5 }));
  return out;
}, (l, end) => [
  lab('st', 'the stencil: chosen by the word\'s ending', [-1.4, 2.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('dg', 'thin dust: a faint, degraded letter (Samuel 1981)', [-1.4, 2.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('cl', 'clean glass stays blank under any stencil', [-1.4, 2.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('brk', 'a stencil is laid once; a resonance builds and cycles over time', [-1.4, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// =============================================== runner ===================================================================
const RA = [-4.1, -3.1, -2.1]; const RB = [-0.9, 0.1, 1.1];
const rowPieces = (prefix, xs, inputs, heardSlots, litFrom, l, { from, to } = {}) => {
  const out = [];
  xs.forEach((x, k) => {
    const lit = heardSlots[k] !== null ? clamp01((l - litFrom - 0.6 * k) / 0.5) : 0;
    out.push(...lantern(`${prefix}${k}`, x, lit, { from, to }));
    out.push({ id: `${prefix}i${k}`, ...txt(inputs[k], [x, FLOOR_Y + 0.2, 0.45], { h: 0.17, ink: 'chalk', from, to }) });
    out.push({ id: `${prefix}h${k}`, ...txt(heardSlots[k] === null ? '_' : `/${heardSlots[k]}/`, [x, FLOOR_Y + 2.15, 0.1], { h: 0.2, ink: 'gold', from, to, alpha: lit > 0.5 || heardSlots[k] === null ? 1 : 0 }) });
  });
  return out;
};
const runnerAt = (l, t0, xs) => { const u = clamp01((l - t0) / 1.8); return [xs[0] - 0.5 + (xs[2] - xs[0] + 1.0) * ease(u), FLOOR_Y + 0.25, 0.4]; };
const runner = set('rn', (l) => {
  const out = [floor('rn-floor')];
  out.push(...rowPieces('rn-f', RA, ['/1/', '/2/', '/3/'], V.CW.full.heard, 9.4, l, { from: 2 }));
  out.push(...rowPieces('rn-a', RB, ['/1/', 'noise', '/3/'], V.CW.noise3.heard, 13.8, l, { from: 3, to: 4 }));
  out.push(...rowPieces('rn-c', RB, ['/1/', 'silence', '/3/'], V.CW.silence.heard, 17.8, l, { from: 4, to: 5 }));
  out.push(...rowPieces('rn-b', RB, ['/1/', 'noise', '/5/'], V.CW.noise5.heard, 22.0, l, { from: 5 }));
  out.push({ id: 'rn-r', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [l < 17.4 ? runnerAt(l, 13.8, RB) : l < 21.6 ? runnerAt(l, 17.8, RB) : runnerAt(l, 22.0, RB)], g: 30, from: 3 });
  out.push(...board('rn-hi', [3.8, 0.6, -0.4], [
    'list chunks (prefrontal)',
    'item working memory',
    'item chunks',
    'acoustic features',
  ], { h: 0.19, from: 1, to: 3 }).map((p) => ({ ...p, delay: -1.2 }))); // readable for most of its caption
  out.push(...board('rn-ch', [3.8, 0.6, -0.4], [
    'learned lists: 123 and 145',
    `/1/ noise /3/: ${V.heardText(V.CW.noise3.heard)}`,
    `/1/ silence /3/: ${V.heardText(V.CW.silence.heard)}`,
    `/1/ noise /5/: ${V.heardText(V.CW.noise5.heard)}`,
  ], { h: 0.17, froms: [3, 3, 4, 5], from: 3 }));
  return out;
}, (l, end) => [
  lab('lam', 'the same laminar circuit as 3D LAMINART: streaming and figure-ground are homologous', [-1.0, 2.6, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('pu', 'a second, purple signal opens the gates', [-1.0, 2.6, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.6, 13.2) }),
  lab('wait', 'the runner waits for the last signpost, then runs', [0.1, 2.6, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('brk', 'a runner crosses space; the resonant wave crosses a stored order', [-1.0, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== your-cake ================================================================
const STATES = [Object.freeze({ w: 0.6, n: 5 }), Object.freeze({ w: 0.4, n: 2 })];
const yourCake = set('yc', (l) => {
  const k = l < 4.6 ? 0 : 1;
  return cakeFor(`yc${k}`, STATES[k]).map((p) => ({ ...p, from: k, ...(k < 1 ? { to: 1 } : {}) }));
}, (l, end) => [
  lab('a', 'the cake you will slice', [-2.6, 1.35, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
]);

export const SETS2 = Object.freeze({ bowls, stencil, runner, 'your-cake': yourCake });
