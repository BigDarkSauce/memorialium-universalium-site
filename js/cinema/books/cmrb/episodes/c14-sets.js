/**
 * Film c14 (book cmrb): the first six scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the kit
 * derives grains and solid bodies). Levels, ropes and readouts move by js/core/cmrb (laminar, shunting, boundary, c14-laminar);
 * every printed number comes from ./c14-values.js.
 */
import { ownSet as set, lab, win, ease, txt, slateOn, tube, floor, FLOOR_Y, cloud, trail, loom, troughApart as trough, levelY, sh, FT, easel } from './c14-kit.js';
import { timeCourse } from '../../../../core/cmrb/shunting.js';
import * as V from './c14-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROD = 'a bent brass rod curves round';

const { f3 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shotOf = (l, ats) => { let k = 0; ats.forEach((a, i) => { if (l >= a) k = i; }); return k; };

// =============================================== loom =====================================================================
const LY = 1.25; const LW = 2.2;
const FRAMES = [
  { x: -3.7, tint: '#f0deb5', name: 'cARTWORD: speech', cloth: 'wave' },
  { x: 0, tint: '#ffd36b', name: '3D LAMINART: depth', cloth: 'land' },
  { x: 3.7, tint: '#6a6fb0', name: 'LIST PARSE: plans', cloth: 'beads' },
];
const CLOTH_Y = -1.6;
function cloth(fr, from) {
  const xs = Array.from({ length: 17 }, (_, i) => fr.x - 0.9 + (1.8 * i) / 16);
  if (fr.cloth === 'beads') return [{ id: `lm-cl-${fr.cloth}`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.09, points: Array.from({ length: 7 }, (_, i) => [fr.x - 0.75 + 0.25 * i, FT + 0.09, 0.25]), g: 50, from }]; // the beads lie on the floor
  const y = fr.cloth === 'wave' ? (x, i) => CLOTH_Y + 0.16 * Math.sin(i * 1.3) : (x, i) => CLOTH_Y - 0.12 + 0.28 * Math.exp(-(((i - 8) / 4) ** 2)) + 0.06 * Math.sin(i);
  // the cloth stands on the floor at its lowest point (it was hovering a little above it)
  const drop = FT + 0.03 - Math.min(...xs.map((x, i) => y(x, i)));
  return [{ id: `lm-cl-${fr.cloth}`, ...tube(xs.map((x, i) => [x, y(x, i) + drop, 0.25]), { mat: 'thread', thick: 0.03, tint: fr.tint, from }) }];
}
const loomScene = set('lm', (l) => {
  const u = (l * 0.22) % 1; const restring = win(l, 25.6, 27.0);
  const out = [floor('lm-floor')];
  FRAMES.forEach((fr, k) => {
    const centre = k === 1;
    out.push(...loom(`lm-f${k}`, { x0: fr.x, y0: LY, w: LW, thread: 'thread', tint: centre && restring > 0.5 ? '#86b86f' : fr.tint, u, names: centre, ...(centre ? {} : { from: 2 }) }));
    out.push(...cloth(fr, 2));
    out.push({ id: `lm-nm${k}`, ...txt(fr.name, [fr.x, -1.72, 1.6], { h: 0.2, ink: 'gold', from: 2 }) }); // forward of the cloths and beads, so they never cross the names
  });
  out.push(...slateOn('lm-sl', [0, 2.75, -0.6], [
    'BCS: bottom-up filtering, bipole grouping (V1, V2)',
    'ART: top-down expectations (V2, V4, IT)',
    'they meet: V2 6 → V1 1 → 5 → 6 → 4',
  ], { h: 0.2, froms: [3, 3, 3], from: 3, to: 4 }));
  out.push(...slateOn('lm-ch', [0, 2.75, -0.6], [
    'stable learning  →  a modulatory 6-to-4 gate',
    '→  reused by grouping  and  by attention',
  ], { h: 0.22, from: 4 }));
  return out;
}, (l, end) => [
  lab('l1', '1: apical dendrites of layer 5 cells', [-2.2, LY + 0.05, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 12.4, 13.0) }),
  lab('l23', '2/3: grouping cells, long horizontal axons', [-2.4, LY - 0.83, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 12.4, 13.0) }),
  lab('l4', '4: simple cells, driven from the LGN', ([-2.2, LY - 1.65, 0.4]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 6.4, 7.0, 12.4, 13.0) }),
  lab('l6', '6: feeds 4 by on-centre, off-surround', ([-2.2, LY - 2.75, 0.4]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 6.8, 7.4, 12.4, 13.0) }),
  lab('fold', 'the shuttle folds back: 6 → 4', [2.1, LY - 2.3, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('same', 'one path, the same on every frame', [0, 2.2, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.6) }),
  lab('brk', 'no weaver re-strings this frame: cortex tunes its own wiring by learning', [0, -2.65, 0.6], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// =============================================== frost-breath =============================================================
const PANE = [0, 0.7, -0.05];
const SEED_L = [-2.9, 1.35, 0.05]; const SEED_R = [-0.8, 1.35, 0.05];
const FAINT = [[-2.9, 0.0], [-0.8, 0.0]]; const DEEP = [[0.8, 1.35], [3.0, 1.35]];
const LONE = [1.9, 0.0, 0.05];
const frost = (grow) => { const n = 14; const pts = []; for (let i = 0; i < n; i += 1) { const u = (i / (n - 1)) * 0.5 * grow; pts.push([SEED_L[0] + (SEED_R[0] - SEED_L[0]) * u, SEED_L[1] + 0.06 * Math.sin(i * 2.1), 0.06]); pts.push([SEED_R[0] - (SEED_R[0] - SEED_L[0]) * u, SEED_R[1] + 0.06 * Math.cos(i * 1.7), 0.06]); } return pts; };
const frostBreath = set('fb', (l) => {
  const grow = clamp((l - 0.8) / 3.4, 0, 1); const breath = clamp((l - 5.0) / 3.0, 0, 1); const fogged = win(l, 6.0, 7.5);
  return [
    floor('fb-floor'),
    // the pane in an iron window frame whose two posts stand on the floor on flat feet (one object: the window)
    { id: 'fb-win-pane', kind: 'slab', material: 'glass', channel: 1, pos: PANE, size: [7.2, 2.4, 0.06], g: 200, k: 0.4 },
    { id: 'fb-win-sill', kind: 'bar', material: 'iron', channel: 1, a: [-3.6, -0.5, 0.02], b: [3.6, -0.5, 0.02], thick: 0.06, g: 30 },
    { id: 'fb-win-head', kind: 'bar', material: 'iron', channel: 1, a: [-3.6, 1.9, 0.02], b: [3.6, 1.9, 0.02], thick: 0.06, g: 30 },
    ...[-3.6, 3.6].flatMap((x, i) => [
      { id: `fb-win-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, 0.02], b: [x, 1.9, 0.02], thick: 0.06, g: 30 },
      { id: `fb-win-foot${'LR'[i]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FT + 0.025, 0.02], size: [0.16, 0.05, 0.7], g: 12 },
    ]),
    { id: 'fb-seeds', kind: 'spheres', material: 'ice', channel: 2, radius: 0.11, points: [SEED_L, SEED_R], g: 30 },
    { id: 'fb-frost', kind: 'spheres', material: 'ice', channel: 2, radius: 0.06, points: frost(grow), g: 120 },
    { id: 'fb-bridge', kind: 'slab', material: 'ice', channel: 2, pos: [(SEED_L[0] + SEED_R[0]) / 2, SEED_L[1], 0.06], size: [SEED_R[0] - SEED_L[0], 0.07, 0.05], g: 60, alpha: win(l, 3.6, 4.4) },
    { id: 'fb-faint', kind: 'bar', material: 'chalk', channel: 2, a: [FAINT[0][0], FAINT[0][1], 0.04], b: [FAINT[1][0], FAINT[1][1], 0.04], thick: 0.012 + 0.03 * fogged, g: 40 },
    { id: 'fb-deep', kind: 'bar', material: 'chalk', channel: 2, a: [DEEP[0][0], DEEP[0][1], 0.04], b: [DEEP[1][0], DEEP[1][1], 0.04], thick: 0.05, g: 40 },
    { id: 'fb-breath', ...cloud('smoke', [-3.4 + 7 * breath, 0.3, 0.3], [1.4, 2.2, 0.3], { g: 260, from: 1, to: 2 }) },
    { id: 'fb-fogF', ...cloud('smoke', [(FAINT[0][0] + FAINT[1][0]) / 2, FAINT[0][1], 0.12], [2.2, 0.22, 0.05], { g: 120, from: 2, to: 5 }) },
    { id: 'fb-fogD', ...cloud('smoke', [(DEEP[0][0] + DEEP[1][0]) / 2, DEEP[0][1], 0.12], [2.2, 0.22, 0.05], { g: 120, from: 2, to: 5 }) },
    ...slateOn('fb-sl', [0, -1.1, 1.0], [
      'on-centre alone: x = (B·E − C·J)/(A + E + J)',
      `= 0.2/2.8 = ${f3(V.ALONE)} < 0.1`,
      `weak input 0.05: ${V.f4(V.ATT[0].x0)} → ${V.f4(V.ATT[0].x1)} (${V.pct(V.ATT[0].change)})`,
      `strong 4: ${f3(V.ATT[3].x0)} → ${f3(V.ATT[3].x1)}`,
    ], { h: 0.17, froms: [2, 2, 3, 3], from: 2, to: 4 }),
    ...slateOn('fb-sh', [0, -1.1, 1.0], [
      'shared: enhance weak',
      'spare or suppress strong · suppress rivals',
      'attention picks groupings;',
      'groupings change conjunctions and search',
    ], { h: 0.17, from: 4 }),
    { id: 'fb-lone', kind: 'spheres', material: 'ice', channel: 3, radius: 0.1, points: [LONE, [LONE[0] + 0.14, LONE[1] + 0.05, LONE[2]], [LONE[0] - 0.13, LONE[1] - 0.04, LONE[2]]], g: 40, from: 5 },
    { id: 'fb-stop', kind: 'bar', material: 'rust', channel: 3, a: [LONE[0] + 0.35, LONE[1] - 0.25, 0.08], b: [LONE[0] + 0.35, LONE[1] + 0.25, 0.08], thick: 0.03, g: 20, from: 5 },
  ];
}, (l, end) => [
  lab('fr', 'frost: grouping completes the gap', [-1.85, 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 12.6, 13.2) }),
  lab('br', 'breath: attention', [0, 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('fa', 'a faint line, now readable', [-1.85, 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 7.6, 8.2, 16.8, 17.4) }),
  lab('de', 'a deep line: nearly unchanged', [1.9, 1.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 16.8, 17.4) }),
  lab('cl', 'clean glass: breath leaves nothing', [1.9, 0.65, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.0, 8.6, 16.8, 17.4) }),
  lab('sp', 'attention spreads along real and illusory contours', [0, 1.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.6) }),
  lab('brk', 'one seed alone: no frost. Real frost grows outward too; a bipole only inward', [1.2, 0.45, 0.3], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// =============================================== two-camps ================================================================
const KZ = 0.8; const KC = [0, 1.0, -0.4];
const twoCamps = set('tc', (l) => [
  floor('tc-floor'),
  { id: 'tc-pl', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [-2.75, -1.2, 0], size: [2.1, 1.4, 1.0], g: 100, k: 0.45 },
  { id: 'tc-pr', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [2.75, -1.2, 0], size: [2.1, 1.4, 1.0], g: 100, k: 0.45 },
  { id: 'tc-tl', ...txt('Helmholtz', [-2.75, -0.95, 0.63], { h: 0.26, ink: 'gold', font: 'serif' }) },
  { id: 'tc-tl2', ...txt('inference from above', [-2.75, -1.4, 0.63], { h: 0.18, ink: 'chalk' }) },
  { id: 'tc-tr', ...txt('Kanizsa', [2.75, -0.95, 0.63], { h: 0.26, ink: 'gold', font: 'serif' }) },
  { id: 'tc-tr2', ...txt('automatic grouping', [2.75, -1.4, 0.63], { h: 0.18, ink: 'chalk' }) },
  { id: 'tc-kz-panel', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2730', pos: [KC[0], KC[1], -0.6], size: [2.4, 2.4, 0.06], g: 120, k: 0.4 },
  ...easel('tc-kz-ez', { x: [KC[0] - 1.2, KC[0] + 1.2], y: [KC[1] - 1.2, KC[1] + 1.2], z: -0.6, d: 0.06, floorY: FT }),
  { id: 'tc-ind', kind: 'spheres', material: 'stone', channel: 2, radius: 0.22, points: [[KC[0] - KZ, KC[1] - KZ, KC[2]], [KC[0] + KZ, KC[1] - KZ, KC[2]], [KC[0] - KZ, KC[1] + KZ, KC[2]], [KC[0] + KZ, KC[1] + KZ, KC[2]]], g: 60 },
  ...[[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([ax, ay, bx, by], i) => ({ id: `tc-sq${i}`, kind: 'bar', material: 'chalk', channel: 2, a: [KC[0] + ax * KZ, KC[1] + ay * KZ, KC[2] + 0.05], b: [KC[0] + bx * KZ, KC[1] + by * KZ, KC[2] + 0.05], thick: 0.015, g: 30, alpha: 0.7 })),
  { id: 'tc-cc-l6', kind: 'slab', material: 'iron', channel: 1, pos: [0, FT + 0.17, 0.2], size: [1.6, 0.34, 0.5], g: 60, from: 2 },
  { id: 'tc-cc-l4', kind: 'slab', material: 'iron', channel: 1, tint: '#6a6f78', pos: [0, FT + 0.51, 0.2], size: [1.6, 0.34, 0.5], g: 60, from: 2 },
  { id: 'tc-t6', ...txt('layer 6', [0, FT + 0.12, 0.6], { h: 0.17, ink: 'gold', from: 2 }) },
  { id: 'tc-t4', ...txt('layer 4', [0, FT + 0.46, 0.6], { h: 0.17, ink: 'gold', from: 2 }) },
  { id: 'tc-al', kind: 'tubes', smooth: SMOOTH_ROD, material: 'brass', channel: 3, paths: [[[-1.75, -0.44, 0.3], [-1.2, -0.4, 0.3], [-0.84, -1.38, 0.3]]], thick: 0.04, g: 50, from: 2 },
  { id: 'tc-ar', kind: 'tubes', smooth: SMOOTH_ROD, material: 'brass', channel: 3, paths: [[[1.75, -0.44, 0.3], [1.2, -0.4, 0.3], [0.84, -1.38, 0.3]]], thick: 0.04, g: 50, from: 2 },
  { id: 'tc-fold', kind: 'tubes', smooth: SMOOTH_ROD, material: 'brass', channel: 3, paths: [[[0.84, FT + 0.17, 0.3], [1.1, FT + 0.34, 0.3], [0.84, FT + 0.51, 0.3]]], thick: 0.035, g: 30, from: 2 },
  { id: 'tc-c', ...txt('one decision circuit: 6 → 4', [0, -0.95, 0.5], { h: 0.2, ink: 'gold', from: 2 }) },
], (l, end) => [
  lab('a', 'unconscious inference shapes every percept', [-2.75, -0.2, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.2, 8.8) }),
  lab('b', 'grouping is automatic, bottom-up', [2.75, -0.2, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 8.2, 8.8) }),
  lab('c', 'each camp right about something', [0, 2.25, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.2, 8.8) }),
  lab('p', 'attention biases groupings most where evidence is ambiguous', [0, 2.25, 0.2], { tone: 'gold', size: 'xs', alpha: end(12.8) }),
]);

// =============================================== trough ===================================================================
const TR = { x0: -4.6, x1: -1.4 }; const XMAX = 0.6;
const trLevels = (xs) => xs.map((x) => x / XMAX);
const troughScene = set('tr', (l) => {
  const bright = win(l, 13.2, 14.4); const lv = trLevels(V.NORM1.x.map((x, i) => x + (V.NORM10.x[i] - x) * bright));
  return [
    floor('tr-floor'),
    ...trough('tr-t', 3, lv, { ...TR, spout: false }),
    { id: 'tr-stream', ...trail('water', [[(TR.x0 + TR.x1) / 2, 2.1, 0], [(TR.x0 + TR.x1) / 2, levelY(0.7), 0]], { g: Math.round(120 + 200 * bright), jitter: 0.06 + 0.1 * bright }) },
    ...[0, 1, 2].map((i) => ({ id: `tr-v${i}`, ...txt(f3(V.NORM1.x[i]), [TR.x0 + ((TR.x1 - TR.x0) / 3) * (i + 0.5), 0.45, 0.7], { h: 0.2, ink: 'gold', from: 1, to: 2 }) })),
    ...[0, 1, 2].map((i) => ({ id: `tr-w${i}`, ...txt(f3(V.NORM10.x[i]), [TR.x0 + ((TR.x1 - TR.x0) / 3) * (i + 0.5), 0.45, 0.7], { h: 0.2, ink: 'gold', from: 2 }) })),
    ...slateOn('tr-sl', [2.4, 0.9, -0.3], [
      '1  stable, self-organised learning',
      '2  competitive fusion in layers 6-to-4',
      '3  analog coherence',
      'xᵢ = B·Iᵢ/(A + I):  ratios kept, total < B',
    ], { h: 0.21, froms: [0, 0, 0, 1], from: 0, to: 3 }),
    ...slateOn('tr-pr', [2.4, 0.9, -0.3], [
      'feedforward  ⇄  feedback',
      'digital latch  ⇄  analog strength',
      'preattentive  ⇄  attentive learning',
    ], { h: 0.24, from: 3 }),
    ...[0, 1, 2].map((i) => ({ id: `tr-dr${i}`, ...trail('water', [[TR.x0 + ((TR.x1 - TR.x0) / 3) * (i + 0.5), FLOOR_Y + 0.05, 0.2], [TR.x0 + ((TR.x1 - TR.x0) / 3) * (i + 0.5) + 0.05, FLOOR_Y - 0.4, 0.4]], { g: 40, from: 4 }) })),
  ];
}, (l, end) => [
  lab('st', 'one stream: a bounded total', [(TR.x0 + TR.x1) / 2 + 1.4, 1.8, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.4, 9.0) }),
  lab('tot1', `total ${f3(V.NORM1.total)}`, [(TR.x0 + TR.x1) / 2, 1.0, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 9.8, 10.4, 13.2, 13.8) }),
  lab('tot2', `ten times the light: total ${f3(V.NORM10.total)}, still < 1; middle still twice its neighbours`, ([(TR.x0 + TR.x1) / 2, 1.0, 0.6]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 20.6, 21.2) }),
  lab('brk', 'drains under each channel: the −A·x decay; a closed trough would keep its water', [(TR.x0 + TR.x1) / 2, -2.45, 0.6], { tone: 'dim', size: 'xs', alpha: end(21.6) }),
]);

// =============================================== race =====================================================================
const RC = { x0: -4.6, x1: -1.2 }; const RMAX = 0.6; const RACE_AT = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6];
/** Channels and their levels at scene time l: model time runs from each shot's start at 0.12 per second. */
function raceState(l) {
  const k = shotOf(l, RACE_AT); const tau = clamp((l - RACE_AT[k] - 0.4) * 0.12, 0, 0.6);
  if (k <= 2) return { n: 1, xs: [timeCourse(tau, { A: 1, B: 1, Ii: 1, S: 1 })], tau };
  if (k === 3) return { n: 4, xs: Array(4).fill(timeCourse(tau, { A: 1, B: 1, Ii: 1, S: 4 })), tau };
  if (k === 4) return { n: 8, xs: Array(8).fill(timeCourse(tau, { A: 1, B: 1, Ii: 1, S: 8 })), tau };
  const cyc = clamp(Math.floor((l - RACE_AT[5]) / 1.0), 0, 1);
  const shares = V.TILT.rows[cyc].shares;
  return { n: 8, xs: shares.map((s) => timeCourse(tau, { A: 1, B: 1, Ii: 8 * s, S: 8 })), tau };
}
const race = set('rc', (l) => {
  const st = raceState(l); const lv = st.xs.map((x) => x / RMAX);
  const span = { 1: { from: 0, to: 3 }, 4: { from: 3, to: 4 }, 8: { from: 4 } }[st.n];
  const out = [floor('rc-floor'), ...trough(`rc-t${st.n}`, st.n, lv, { ...RC, G: V.RACE_P.G / RMAX, ...span })];
  st.xs.forEach((x, i) => { if (x > V.RACE_P.G) { const w = (RC.x1 - RC.x0) / st.n; out.push({ id: `rc-sp${st.n}-${i}`, ...trail('water', [[RC.x0 + w * (i + 0.5), levelY(V.RACE_P.G / RMAX), 0.5], [RC.x0 + w * (i + 0.5) + 0.1, FLOOR_Y + 0.1, 0.8]], { g: 30, jitter: 0.03 }) }); } });
  [[0, 3, '1 channel'], [3, 4, '4 channels'], [4, 5, '8 channels'], [5, 6, '8 channels, floor tilted']].forEach(([fr, to, t], i) => out.push({ id: `rc-n${i}`, ...txt(t, [(RC.x0 + RC.x1) / 2, 0.45, 0.6], { h: 0.22, ink: 'gold', from: fr, ...(to < 6 ? { to } : {}) }) }));
  out.push({ id: 'rc-stream', ...trail('water', [[(RC.x0 + RC.x1) / 2, 2.2, 0], [(RC.x0 + RC.x1) / 2, levelY(0.8), 0]], { g: 140, jitter: 0.08 }) });
  out.push(...slateOn('rc-sl', [2.3, 0.55, -0.3], [
    'dx/dt = −A·x + (B − x)·I − x·Σ(k≠i) Iₖ',
    '      = −(A + S)·x + B·I,   S = n',
    'x(t) = x*·(1 − e^(−(A+S)t)),  x* = B/(A + n)',
    'x(t) = G  ⇒  t = −ln(1 − G/x*)/(A + S)',
    V.RACE.slice(0, 4).map((r) => `n=${r.n}: ${f3(r.time)}`).join('   '),
    `n=8: x* = ${f3(V.RACE[4].ceiling)} < G = ${V.RACE_P.G}: never`,
    `tilt: share ${f3(V.TILT_SHARES[0])} → ${f3(V.TILT.rows[1].shares[0])}: x* ${f3(V.TILT.rows[1].ceiling)}, t ${f3(V.TILT.rows[1].time)}`,
  ], { h: 0.16, froms: [0, 0, 1, 2, 3, 4, 5], from: 0 }));
  return out;
}, (l, end) => {
  const st = raceState(l); const x = Math.max(...st.xs);
  return [
    lab('n', `${st.n} channel${st.n > 1 ? 's' : ''}: x = ${f3(x)}`, [RC.x0 + 0.7, 1.25, 0.6], { tone: x > V.RACE_P.G ? 'gold' : 'light', size: 'sm', alpha: end(1.8) }),
    lab('g', `spout G = ${V.RACE_P.G}`, [RC.x1 + 0.45, levelY(V.RACE_P.G / RMAX) + 0.1, 0.6], { tone: 'light', size: 'xs', alpha: end(2.2), align: 'left' }),
    lab('rk', `RK4 agrees: ${V.RACE_RK4.map(f3).join(', ')}`, [2.3, -1.55, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.6) }),
    lab('st', 'the eight stall below the spout', [(RC.x0 + RC.x1) / 2, -2.35, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 21.2, 21.8) }),
    lab('tl', 'the floor tilts toward the fullest: feedback', [(RC.x0 + RC.x1) / 2, -2.35, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 22.2, 22.8) }),
  ];
});

// =============================================== two-banks ================================================================
const PL = [-3.1, 0.35, 0]; const PR = [3.1, 0.35, 0]; const PULLEY = [0, 2.08, -0.3];
const sag = (a, b, depth, n = 11) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - depth * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });
const TB_AT = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6, 25.2];
const twoBanks = set('tb', (l) => {
  const k = shotOf(l, TB_AT);
  const inhOf = (j) => (j <= 1 ? 0 : j === 2 ? V.ONE.inhibition : j === 3 || j === 6 ? V.TWO.inhibition : j === 4 ? 0 : V.CASES.unshared.inhibition / 2);
  const inh = inhOf(Math.max(0, k - 1)) + (inhOf(k) - inhOf(Math.max(0, k - 1))) * ease((l - TB_AT[k]) / 1.0);
  const wY = 0.75 - 0.24 * inh; // the counterweight rises by the inhibition it carries
  const out = [
    { id: 'tb-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1c22', pos: [0, FLOOR_Y - 0.3, -0.4], size: [12, 0.06, 4], g: 140, k: 0.3 },
    // each bank a stone block on the floor; its post stands on the bank's top (0.35) up to the rope's knot
    { id: 'tb-bl', kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [-4.3, -0.8, 0], size: [2.6, 2.3, 2.6], g: 140, k: 0.4 },
    { id: 'tb-br', kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [4.3, -0.8, 0], size: [2.6, 2.3, 2.6], g: 140, k: 0.4 },
    { id: 'tb-pl', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [PL[0], 0.35 + 0.35, 0], size: [0.32, 0.7, 0.32], g: 50 },
    { id: 'tb-pr', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [PR[0], 0.35 + 0.35, 0], size: [0.32, 0.7, 0.32], g: 50 },
    // the counterweight hangs from a pulley on an iron gallows standing on the floor (one object)
    { id: 'tb-gal-post', kind: 'bar', material: 'iron', channel: 1, a: [-0.9, FLOOR_Y - 0.27, -0.3], b: [-0.9, 2.35, -0.3], thick: 0.04, g: 30 },
    { id: 'tb-gal-foot', kind: 'slab', material: 'iron', channel: 1, pos: [-0.9, FLOOR_Y - 0.245, -0.3], size: [0.4, 0.05, 0.4], g: 12 },
    { id: 'tb-gal-arm', kind: 'bar', material: 'iron', channel: 1, a: [-0.9, 2.35, -0.3], b: [0.85, 2.35, -0.3], thick: 0.035, g: 16 },
    { id: 'tb-gal-pul', kind: 'disc', material: 'iron', channel: 1, pos: PULLEY, radius: 0.22, thick: 0.1, g: 40 },
    { id: 'tb-gal-hang', kind: 'tubes', material: 'iron', channel: 1, paths: [[PULLEY, [0, wY + 0.25, -0.3]]], thick: 0.015, g: 20, straight: true },
    { id: 'tb-gal-w', kind: 'slab', material: 'iron', channel: 1, pos: [0, wY, -0.3], size: [0.5, 0.5, 0.5], g: 50 },
  ];
  if (k === 5) out.push({ id: 'tb-gal-hang2', kind: 'tubes', material: 'iron', channel: 1, paths: [[[0.7, 2.32, -0.3], [0.7, wY + 0.25, -0.3]]], thick: 0.015, g: 20, straight: true, from: 5, to: 6 });
  if (k === 5) out.push({ id: 'tb-gal-w2', kind: 'slab', material: 'iron', channel: 1, tint: '#b8592e', pos: [0.7, wY, -0.3], size: [0.5, 0.5, 0.5], g: 40, from: 5, to: 6 });
  const top = [PL[0], PL[1] + 0.8, 0]; const topR = [PR[0], PR[1] + 0.8, 0];
  if (k === 2) out.push({ id: 'tb-r1', kind: 'tubes', material: 'thread', channel: 2, paths: [sag([top[0] + 0.18, top[1] - 0.12, 0], [0.2, -1.4, 0], 0.2)], thick: 0.03, g: 80, from: 2, to: 3 });
  if (k === 3) out.push({ id: 'tb-r2', from: 3, to: 4, kind: 'tubes', material: 'thread', channel: 2, paths: [sag(top, topR, 0.12), sag([top[0], top[1] - 0.35, 0.2], [topR[0], topR[1] - 0.35, 0.2], 0.14)], thick: 0.03, g: 140 });
  if (k === 5) out.push({ id: 'tb-r5', kind: 'tubes', material: 'thread', channel: 2, paths: [sag(top, topR, 1.3)], thick: 0.03, g: 100, from: 5, to: 6 });
  if (k === 4) {
    const midTop = -0.1 + 1.0 * ease((l - 17.6) / 1.2); const base = FLOOR_Y - 0.27; // the post rises from the (lowered) floor
    out.push({ id: 'tb-mid', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [0, (midTop + base) / 2, 0.6], size: [0.32, midTop - base, 0.32], g: 50, from: 4, to: 5 });
    out.push({ id: 'tb-r4', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-0.9, 0.95, 0.6], [0.9, 0.95, 0.6]]], thick: 0.03, g: 90, straight: true, from: 4, to: 5 });
  }
  if (k === 6) {
    out.push({ id: 'tb-off', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [1.5, (PL[1] + 0.8 + FLOOR_Y - 0.27) / 2, 1.4], size: [0.3, PL[1] + 0.8 - (FLOOR_Y - 0.27), 0.3], g: 40, from: 6 });
    out.push({ id: 'tb-r6', kind: 'tubes', material: 'thread', channel: 2, paths: [sag(top, topR, 0.12), sag([top[0], top[1] - 0.35, 0.2], [topR[0], topR[1] - 0.35, 0.2], 0.14)], thick: 0.03, g: 140, from: 6 });
    out.push({ id: 'tb-ang', kind: 'tubes', material: 'thread', channel: 3, paths: [sag([1.33, PL[1] + 0.79, 1.38], [0.0, -0.6, 0.6], 0.1)], thick: 0.025, g: 40, from: 6 });
  }
  out.push(...slateOn('tb-sl', [0, 2.9, -0.8], ['u = b + w·(L + R) − v·S/(a + S),   S = L + R'], { h: 0.22, from: 1, floorY: 0.35 }));
  const readout = [null, null,
    `one flank: ${f3(V.ONE.excitation)} − ${f3(V.ONE.inhibition)} = ${f3(V.ONE.u)} < 0.3`,
    `two flanks: ${f3(V.TWO.excitation)} − ${f3(V.TWO.inhibition)} = ${f3(V.TWO.u)} > 0.3`,
    `post from below, b = 0.5: u = ${f3(V.POST.u)} > 0.3`,
    `unshared pools: 2 − 2 × ${f3(V.ONE.inhibition)} = ${f3(V.CASES.unshared.u)} < 0.3`,
    'off the line: no bridge',
  ][k];
  if (readout) out.push({ id: `tb-ro${k}`, ...txt(readout, [k === 6 ? -0.36 : 0, -1.45, 1.5], { h: 0.22, ink: 'gold', from: k, to: k + 1 }) });
  return out;
}, (l, end) => [
  lab('in', 'groups inward between inducers, never outward from one', [0, 1.55, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.4, 9.0) }),
  lab('cw', 'the counterweight: one shared inhibitory pool', [0.4, 1.7, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 12.6, 13.2), align: 'left' }),
  lab('sg', 'the rope sags', [0.5, -1.2, 0.4], { tone: 'ember', size: 'sm', alpha: win(l, 10.2, 10.8, 12.8, 13.4) }),
  lab('hd', 'the bridge holds', [0, 1.6, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 14.4, 15.0, 17.0, 17.6) }),
  lab('two', 'two counterweights: each flank alone', [0.4, 0.0, -0.2], { tone: 'ember', size: 'xs', alpha: win(l, 22.4, 23.0, 24.8, 25.4) }),
  lab('brk', 'real bipole fields are graded and recurrent: many overlapping spans, not one rope', [0, -2.0, 1.5], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

export const SETS1 = Object.freeze({ loom: loomScene, 'frost-breath': frostBreath, 'two-camps': twoCamps, trough: troughScene, race, 'two-banks': twoBanks });
export { sh };
