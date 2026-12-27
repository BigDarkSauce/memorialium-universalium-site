/**
 * Film c01 (book cmrb), the overture: its first four scenes as sets for the shared dive kit (a scene is a list of pieces at
 * a moment; the kit derives grains and solid bodies). Every printed number comes from ./c01-values.js.
 */
import {
  set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, valleyMap, mjar, column, shadowThread, snow, plate, stencil,
  lantern, flame, cloud, dotted, TAU, hash, standFor, shelf, bellProp, chain, FLOOR_TOP,
} from './c01-kit.js';
import * as V from './c01-values.js';

const { f3 } = V;

// ================================================ gap =====================================================================
// Two maps of one valley; a few threads pinned between them; below, a switchboard against mercury columns under two lights.
const PINS = [[-0.9, 1.6], [-0.3, 1.2], [0.3, 0.7], [0.9, 0.35], [-0.6, 0.15], [0.0, 1.85], [0.6, 1.4]];
const LINKED = [1, 3];
const SW_X = (i) => -4.3 + i * 0.6; const JAR_X = (i) => 2.6 + i * 0.6; const JY = FLOOR_Y + 0.02; const JH = 1.6; const JS = 2.6;
const SLATE_X = -1.1; // the slates stand left of centre, clear of a phone framing the cells and the watercolour map
const lightAt = (l) => (l < 13.0 ? 0 : clamp01((l - 13.0) / 1.2));
const gap = set('gp', (l) => {
  const k = lightAt(l); const sw = k > 0.5 ? V.SWITCH[1] : V.SWITCH[0];
  const out = [floor('gp-floor'),
    ...valleyMap('gp-ink', [-2.75, 1.0, -0.6], 3.3, 2.0, { style: 'ink' }),
    ...valleyMap('gp-wc', [2.75, 1.0, -0.6], 3.3, 2.0, { style: 'wc' }),
    // each title in two lines, large enough to read when a phone shows both maps (0.24 x 390 / 9.4 = 10 px)
    word('gp-t1', 'ink:', [-2.75, 2.5, -0.45], { h: 0.24, ink: 'chalk' }),
    word('gp-t1b', 'cells, axons, voltages', [-2.75, 2.22, -0.45], { h: 0.24, ink: 'chalk' }),
    word('gp-t2', 'watercolour:', [2.75, 2.5, -0.45], { h: 0.24, ink: 'chalk' }),
    word('gp-t2b', 'colour, music, pain', [2.75, 2.22, -0.45], { h: 0.24, ink: 'chalk' }),
    { id: 'gp-pins', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, points: PINS.map(([x, y]) => [x, y, -0.4]), g: 40, from: 1 }, // pins come with the threads they hold
  ];
  LINKED.forEach((i, j) => {
    const [x, y] = PINS[i];
    out.push({ id: `gp-th${j}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[-1.4, y + 0.1, -0.5], [x, y, -0.4], [1.4, y - 0.1, -0.5]]], thick: 0.018, g: 40, from: 1 }); // stays inside the brass wire that replaces it
    out.push({ id: `gp-wr${j}`, kind: 'tubes', material: 'brass', channel: 2, paths: [[[-1.4, y + 0.1, -0.5], [x, y, -0.4], [1.4, y - 0.1, -0.5]]], thick: 0.024, g: 40, from: 2 });
  });
  // the switchboard: one iron lever per reflectance, up when its input passes the threshold
  V.REFL.forEach((r, i) => {
    const up = sw[i]; const x = SW_X(i); const base = [x, FLOOR_Y + 0.5, 0.3]; const a = up ? 1.0 : -0.5;
    out.push({ id: `gp-sb${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, FLOOR_Y + 0.25, 0.3], size: [0.4, 0.5, 0.4], g: 30, from: 2 });
    out.push({ id: `gp-sl${i}`, kind: 'bar', material: 'iron', channel: 1, a: base, b: [x + 0.15 * Math.cos(a), base[1] + 0.5 * Math.sin(a) + 0.1, 0.3], thick: 0.04, g: 20, from: 2 });
    if (up) out.push({ id: `gp-sk${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [[x + 0.15 * Math.cos(a), base[1] + 0.5 * Math.sin(a) + 0.1, 0.3]], g: 12, from: 2 });
  });
  // mercury columns: the shunting activities x_i, the light blending from dim to bright
  V.REFL.forEach((r, i) => {
    const x = V.READS[0].x[i] + (V.READS[1].x[i] - V.READS[0].x[i]) * k;
    out.push({ id: `gp-jr${i}`, ...mjar(JAR_X(i), JY, JH, 0.3, { w: 0.34, from: 2 }) });
    out.push({ id: `gp-hg${i}`, kind: 'spheres', material: 'mercury', channel: 3, radius: 0.1, points: column(JAR_X(i), JY, Math.max(0.12, x * JS), 0.3, 7, 0.1), g: 50, from: 2 });
  });
  out.push(word('gp-sw', `switches ${sw.join(' ')}`, [SW_X(1) - 0.25, FLOOR_Y + 1.35, 0.4], { h: 0.16, ink: 'chalk', from: 2 }));
  out.push(word('gp-mx', `cells ${V.READS[k > 0.5 ? 1 : 0].x.map(f3).join(' ')}`, [JAR_X(1), FLOOR_Y + 1.76, 0.4], { h: 0.14, ink: 'chalk', from: 2 }));
  out.push(...board('gp-b1', [SLATE_X, -0.55, 0.5], [`light ${V.LIGHTS[0]}: inputs 0.2 0.4 0.8`, `light ${V.LIGHTS[1]}: inputs 20 40 80`], { h: 0.14, from: 2, to: 4 }));
  out.push(...board('gp-b2', [SLATE_X, -0.55, 0.5], [`ratios ${f3(V.READS[1].ratios[0])} : ${f3(V.READS[1].ratios[1])} : 1 in both lights`, `total ${f3(V.READS[0].total)} → ${f3(V.READS[1].total)}, below B = 1`], { h: 0.14, from: 4, to: 5 }));
  out.push(...board('gp-b3', [SLATE_X, -0.55, 0.5], ['autonomous adaptive intelligence', 'emblem: learn fast, forget nothing old'], { h: 0.15, from: 5 }));
  return out;
}, (l, end) => [
  lab('pin', 'a theory supplies threads, not a third map', [0, -0.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.4, 9.0) }),
  lab('lt', lightAt(l) > 0.5 ? `light ${V.LIGHTS[1]}` : `light ${V.LIGHTS[0]}`, [0, 0.35, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 16.6, 17.2) }),
  lab('brk', 'the book says the circuit makes the experience: no third valley', [0, 2.95, -0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ================================================ illusion ================================================================
// Three panels: the offset grating with glass beads at its line ends, the ring of line ends around a brighter disc, and the
// Dalmatian's splotches in snow. Threads of shadow are recognised boundaries; light marks what is seen.
const GX = -3.3; const GY = 0.55; const ROWY = (r) => GY + 1.2 - r * 0.34;
const grating = (l) => {
  const out = [{ id: 'il-s1', kind: 'slab', material: 'stone', channel: 1, tint: '#2c2a30', pos: [GX, GY, -0.5], size: [2.9, 3.0, 0.1], g: 160, k: 0.4 }, ...standFor('il-e1', [GX, GY, -0.5], [2.9, 3.0, 0.1])];
  V.ENDS.forEach((e, r) => {
    if (!e) return;
    const left = r % 2 === 0; const y = ROWY(r) + (left ? 0 : 0.0);
    out.push({ id: `il-g${r}`, kind: 'bar', material: 'chalk', channel: 2, a: [left ? GX - 1.3 : GX + 1.3, y, -0.4], b: [GX, y, -0.4], thick: 0.035, g: 24 });
  });
  out.push({ id: 'il-bd', kind: 'spheres', material: 'glass', channel: 3, radius: 0.07, points: V.ENDS.map((e, r) => (e ? [GX, ROWY(r), -0.38] : null)).filter(Boolean), g: 110, from: 2 });
  V.THREAD.spans.forEach(([a, b], i) => out.push({ id: `il-th${i}`, ...shadowThread(`il-th${i}`, [[GX, ROWY(a), -0.36], [GX, ROWY(b), -0.36]], { g: 320, ph: l, from: 2 }) }));
  return out;
};
const RX = 0; const RING = 0.95;
const ring = (l) => {
  const lit = win(l, 13.2, 14.4);
  const out = [{ id: 'il-s2', kind: 'slab', material: 'stone', channel: 1, tint: '#2c2a30', pos: [RX, GY, -0.5], size: [2.6, 3.0, 0.1], g: 160, k: 0.4 }, ...standFor('il-e2', [RX, GY, -0.5], [2.6, 3.0, 0.1]),
    { id: 'il-rl', kind: 'tubes', material: 'chalk', channel: 2, paths: Array.from({ length: 12 }, (_, j) => { const a = (TAU * j) / 12; return [[RX + 1.2 * Math.cos(a), GY + 1.2 * Math.sin(a), -0.4], [RX + 0.55 * Math.cos(a), GY + 0.55 * Math.sin(a), -0.4]]; }), thick: 0.03, g: 120, straight: true }];
  out.push({ id: 'il-dk', kind: 'lens', material: 'glass', channel: 3, tint: '#eef6ff', pos: [RX, GY, -0.42], rot: [0, 0, 0], radius: 0.53, thick: 0.04, g: 60, from: 3, alpha: lit });
  out.push({ id: 'il-dl', ...cloud('light', [RX, GY, -0.3], [0.8, 0.8, 0.05], { g: 220, k: 0.9, from: 3 }) });
  void RING;
  return out;
};
const DX = 3.3;
const SPL = Array.from({ length: 26 }, (_, j) => [DX + (hash(j, 61) - 0.5) * 2.3, GY + (hash(j, 67) - 0.5) * 2.5, 0.04 + 0.1 * hash(j, 71)]);
const DOG = [[DX - 0.9, GY - 0.3], [DX - 0.6, GY + 0.1], [DX + 0.1, GY + 0.15], [DX + 0.55, GY + 0.45], [DX + 0.75, GY + 0.2], [DX + 0.5, GY - 0.05], [DX + 0.4, GY - 0.7], [DX + 0.2, GY - 0.25], [DX - 0.5, GY - 0.3], [DX - 0.6, GY - 0.75]];
const dalmatian = (l) => [
  { id: 'il-s3', kind: 'slab', material: 'chalk', channel: 1, tint: '#e8eaee', pos: [DX, GY, -0.5], size: [2.7, 3.0, 0.1], g: 160, k: 0.4 }, ...standFor('il-e3', [DX, GY, -0.5], [2.7, 3.0, 0.1]),
  snow('il-sn', [DX, GY, -0.3], [2.6, 2.9, 0.1], { g: 360 }),
  { id: 'il-sp', kind: 'spheres', material: 'stone', channel: 2, tint: '#1c1b1f', radius: 0.08, points: SPL.map(([x, y]) => [x, y, -0.38]), g: 80 },
  { ...shadowThread('il-dg', DOG.map(([x, y]) => [x, y, -0.36]), { g: 300, ph: l, from: 5 }), id: 'il-dg' },
];
const illusion = set('il', (l) => [floor('il-floor'), ...grating(l), ...ring(l), ...dalmatian(l),
  ...board('il-b1', [GX, -1.45, 0.4], [`bipoles fire: rows ${V.THREAD.spans[0][0] + 1}–${V.THREAD.spans[0][1] + 1}`, 'beyond the last end: silent'], { h: 0.14, from: 4 }),
  word('il-am', 'amodal: recognised', [GX, 2.3, -0.4], { h: 0.15, ink: 'chalk', from: 3 }),
  word('il-mo', 'modal: seen, brighter', [RX, 2.3, -0.4], { h: 0.15, ink: 'gold', from: 3 }),
  word('il-dw', 'a dog, recognised', [DX, 2.3, -0.4], { h: 0.15, ink: 'chalk', from: 5 }),
], (l, end) => [
  lab('exp', 'surprise needs an expectation to break', [0, -1.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.2, 8.8) }),
  lab('nb', 'recognised, not seen', [GX + 0.7, GY, 0], { tone: 'dim', size: 'xs', alpha: win(l, 10.0, 10.6, 16.6, 17.2) }),
  lab('brk', 'recognition is not a feeling of touch: the thread stays grey', [0, -1.0, 0.6], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// ================================================ clay ====================================================================
// Left: one tablet pressed with every face in turn (no matching): it holds only the last. Right: tablets pressed only where
// the face matches (ART 1, vigilance 0.8): seven tablets that refine and then hold still.
const CELL = 0.13;
const TX = (j) => 0.2 + (j % 4) * 1.15; const TY = (j) => 1.25 - Math.floor(j / 4) * 1.35;
const clay = set('cl', (l) => {
  const out = [floor('cl-floor'),
    { id: 'cl-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [0.6, (FLOOR_TOP + 2.4) / 2, -1.0], size: [10.2, 2.4 - FLOOR_TOP, 0.12], g: 180, k: 0.4 }];
  // the overwritten tablet: cycles through every pressing; the smear shows the last two faces at once
  const step = Math.min(V.REPLACED.length - 1, Math.max(0, Math.floor((l - 9.0) / 0.5)));
  const smear = l > 9.0 ? (l - 9.0) % 0.5 / 0.5 : 0;
  out.push({ id: 'cl-wt', kind: 'slab', material: 'chalk', channel: 1, tint: '#b49b7a', pos: [-3.6, 0.6, -0.6], size: [1.3, 1.3, 0.12], g: 60, from: 2 }, ...standFor('cl-we', [-3.6, 0.6, -0.6], [1.3, 1.3, 0.12], { from: 2 }));
  out.push({ id: 'cl-wb', ...plate('cl-wb', V.REPLACED[step], [-3.6, 0.6, -0.48], { cell: 0.2, mat: 'stone', from: 2 })[1] });
  if (step > 0) out.push({ id: 'cl-ws', ...plate('cl-ws', V.REPLACED[step - 1], [-3.6, 0.6, -0.46], { cell: 0.2, mat: 'glass', from: 2, alpha: 1 - smear })[1] });
  out.push(word('cl-wl', `one tablet: ${V.CLAY_REPLACE.overwrites} overwrites`, [-3.6, -0.35, -0.45], { h: 0.15, ink: 'chalk', from: 2 }));
  // the matching tablets, on a shelf of two ledges
  out.push(...shelf('cl-sh', { x: [TX(0) - 0.55, TX(3) + 0.55], ys: [TY(0) - 0.475, TY(4) - 0.475], z: -0.6, d: 0.12, top: TY(0) + 0.6, from: 3 }));
  V.TABLETS.forEach((t, j) => {
    out.push({ id: `cl-t${j}`, kind: 'slab', material: 'chalk', channel: 1, tint: '#e6dccb', pos: [TX(j), TY(j), -0.6], size: [0.95, 0.95, 0.12], g: 50, from: 3 });
    const b = plate(`cl-p${j}`, t.w, [TX(j), TY(j), -0.48], { cell: CELL, mat: 'gold', from: 3 })[1];
    if (b) out.push({ ...b, id: `cl-p${j}` });
    out.push(word(`cl-m${j}`, t.members.join(' '), [TX(j), TY(j) - 0.68, -0.4], { h: 0.13, ink: 'chalk', from: 3 }));
  });
  out.push(...board('cl-b1', [2.3, -1.35, 0.3], [`matching: ${V.CLAY_MATCH.categories} tablets; epoch 3 changes ${V.CLAY_MATCH.perEpoch[2].changed}`, 'nothing old is pressed over'], { h: 0.14, from: 3, to: 5 }));
  out.push(...board('cl-b2', [2.3, -1.35, 0.3], ['expectation: attend to the match', 'surprise: a bell swings attention'], { h: 0.14, from: 5 }));
  // the bell and the window of the unexpected
  const ring = l > 21.6 ? Math.sin((l - 21.6) * 5) * 0.4 * Math.exp(-(l - 21.6) * 0.5) : 0;
  out.push(...bellProp('cl-bl', { top: [4.95, 1.9, -0.3], height: 0.6, swing: ring, floorY: FLOOR_TOP, from: 5 }).pieces);
  out.push({ id: 'cl-win', kind: 'slab', material: 'glass', channel: 2, tint: '#cfe6f2', pos: [4.95, 0.4, -0.92], size: [0.9, 1.2, 0.04], g: 40, from: 5 });
  return out;
}, (l, end) => [
  lab('old', 'family and friends must survive the party', [0, -0.9, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('wet', 'pressed over: both faces smear', [-3.6, 1.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 12.6, 13.2) }),
  lab('brk', 'no sculptor in the brain: matching and reset do the choosing', [0.6, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// ================================================ lanterns ================================================================
// Eight lanterns over eight embers (our row of features); expectations descend as flames from a beam above. A lantern
// lights only where both meet (the counting rule, c08-matching row). A sealed cellar holds lanterns no one visits.
export const LX = (i) => -3.6 + i * 0.95; export const LY = -0.55; export const EY = FLOOR_Y + 0.12; export const BEAM = 1.75;
const RAIL = 1.98; const GX0 = -4.25; const GX1 = 3.62;
/** How a lantern shows a cell of the row: lit (match), warmed (prime), embers glowing alone (input only), dark. */
export const glowOf = (c) => (c.kind === 'match' && c.fires ? 'lit' : c.kind === 'prime' ? 'warm' : c.kind === 'bottom-up' ? 'ember' : 'dark');
/** The lantern row for a row of cells: bodies only (the hold redraws them), flames as solid gold beads. */
export function lanternRow(prefix, cells, { shift, expect, xs = true, from } = {}) {
  const out = [];
  cells.forEach((c, i) => {
    const x = LX(i); const g = glowOf(c);
    out.push(...lantern(`${prefix}-l${i}`, [x, LY, 0], { fl: 0, s: 0.95, from }));
    // an iron lamp stand behind the embers: a slim post on a flat foot
    out.push({ id: `${prefix}-p${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR_TOP, -0.2], b: [x, LY, -0.2], thick: 0.035, g: 14, ...(from !== undefined ? { from } : {}) });
    out.push({ id: `${prefix}-k${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FLOOR_TOP + 0.015, -0.3], size: [0.22, 0.03, 0.2], g: 10, ...(from !== undefined ? { from } : {}) });
    if (g === 'lit') out.push({ id: `${prefix}-f${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: [[x, LY + 0.19, 0]], g: 30, ...(from !== undefined ? { from } : {}) });
    if (g === 'warm') out.push({ id: `${prefix}-w${i}`, kind: 'spheres', material: 'glass', tint: '#ffb070', channel: 3, radius: 0.07, points: [[x, LY + 0.13, 0]], g: 16, ...(from !== undefined ? { from } : {}) });
    if (c.b) out.push({ id: `${prefix}-e${i}`, kind: 'spheres', material: g === 'lit' ? 'gold' : 'stone', ...(g === 'lit' ? {} : { tint: '#c0502a' }), channel: 2, radius: 0.1, points: [[x - 0.12, EY, 0.1], [x + 0.1, EY, 0.05], [x, EY + 0.06, -0.08]], g: 24, ...(from !== undefined ? { from } : {}) });
    if (c.t) out.push({ id: `${prefix}-d${i}`, kind: 'bar', material: 'brass', channel: 2, a: [x, BEAM, 0], b: [x, LY + 0.85, 0], thick: 0.025, g: 16, ...(from !== undefined ? { from } : {}) });
    if (xs) out.push({ id: `${prefix}-x${i}`, kind: 'text', text: f3(c.x), pos: [x, LY - 0.38, 0.25], height: 0.14, font: 'mono', material: g === 'lit' ? 'gold' : 'chalk', channel: 3, g: 50, ...(from !== undefined ? { from } : {}) });
  });
  // the gantry the beam of expectation hangs from: a wooden rail on two posts
  const t = from !== undefined ? { from } : {};
  out.push({ id: `${prefix}-gr`, kind: 'slab', material: 'wood', channel: 1, pos: [(GX0 + GX1) / 2, RAIL, 0], size: [GX1 - GX0 + 0.1, 0.07, 0.1], g: 40, ...t });
  [GX0, GX1].forEach((gx, k) => out.push({ id: `${prefix}-g${'LR'[k]}`, kind: 'bar', material: 'wood', channel: 1, a: [gx, FLOOR_TOP, 0], b: [gx, RAIL - 0.035, 0], thick: 0.06, g: 20, ...t },
    { id: `${prefix}-gf${'LR'[k]}`, kind: 'slab', material: 'wood', channel: 1, pos: [gx, FLOOR_TOP + 0.025, 0], size: [0.1, 0.05, 0.6], g: 10, ...t }));
  if (expect) {
    const x0 = LX(shift) - 0.4; const x1 = LX(shift + V.ROW.V.length - 1) + 0.4;
    out.push({ id: `${prefix}-bm`, kind: 'bar', material: 'iron', channel: 1, a: [x0, BEAM, 0], b: [x1, BEAM, 0], thick: 0.07, g: 40, ...t });
    [x0 + 0.05, x1 - 0.05].forEach((cx, k) => out.push(chain(`${prefix}-bc${k}`, [cx, RAIL - 0.035, 0], [cx, BEAM + 0.035, 0], { material: 'iron', channel: 1, ...t })));
  }
  return out;
}
const lanterns = set('ln', (l) => {
  const out = [floor('ln-floor')];
  const which = l < 9.0 ? V.ROWS.input : V.ROWS.both;
  out.push(...lanternRow('ln', which.cells, { shift: V.BEST.shift, expect: l >= 9.0, xs: l >= 13.0 }));
  // flames: fire grains over lit lanterns, ember grains under the input, descending flames under the beam
  which.cells.forEach((c, i) => {
    const x = LX(i); const g = glowOf(c);
    if (c.b) out.push({ id: `ln-eg${i}`, ...cloud('ember', [x, EY + 0.08, 0.02], [0.3, 0.1, 0.2], { g: 60, k: 1.2 }) });
    if (g === 'lit') out.push({ id: `ln-fg${i}`, ...flame([x, LY + 0.12, 0], { g: 160, h: 0.42, w: 0.1 }), from: 2 });
    if (c.t) out.push({ id: `ln-tg${i}`, ...flame([x, BEAM - 0.55, 0], { g: 70, h: 0.3, w: 0.06 }), from: 2 });
  });
  // the sealed cellar: a stone vault at the right with two lanterns glowing for no one
  out.push({ id: 'ln-vault', kind: 'slab', material: 'stone', channel: 1, tint: '#3b3733', pos: [4.35, FLOOR_Y + 0.75, -0.3], size: [1.2, 1.5, 1.0], g: 80, from: 5 });
  out.push(...lantern('ln-c1', [4.35, FLOOR_Y + 1.5, 0.1], { fl: 1, s: 0.7, from: 5 }));
  out.push(dotted('ln-vis', [-4.6, FLOOR_Y + 0.05, 0.6], { fade: clamp01((l - 22.0) / 3), g: 180 }));
  out.push(...board('ln-b1', [0, 2.45, -0.6], ['x = (B·E − C·N) / (A + E + N)', `input ${f3(V.CASES.bottomUp.x)} · prime ${f3(V.CASES.prime.x)} · match ${f3(V.CASES.match.x)}`], { h: 0.15, from: 3 }));
  return out;
}, (l, end) => [
  lab('emb', 'input alone: embers glow, unconfirmed', [0, -1.45, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.2) }),
  lab('two', 'two against one: E = 2 excites, N = 1 inhibits', [0, -1.45, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.6) }),
  lab('cel', 'the cellar: resonant, unconscious', [4.35, 0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 21.8, 22.4) }),
  lab('brk', 'no inner visitor: the glow itself is the proposed state', [-2.4, -1.45, 0.8], { tone: 'dim', size: 'xs', alpha: end(23.0) }),
]);

void ease; void stencil;
export const SETS1 = Object.freeze({ gap, illusion, clay, lanterns });
