/**
 * Film c19 (book cmrb): the sets of its first four scenes (trenches, railway, kitchen, lottery-lock) for the shared dive kit.
 * Every level, width and tilt is drawn from ./c19-values.js (js/core/cmrb cogem, c19-pfc): the kitchen's gauges follow the
 * loop's computed activity, the strongboxes open as wide as their computed values.
 */
import { set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, strike, cloud, trail, flame, gauge, strongbox, column, slateFit, strikeLine, rod, FT, block, hangerCapped, bellHung2 } from './c19-kit.js';
import { loopAt, PROTOCOLS } from '../../../../core/cmrb/c19-pfc.js';
import * as V from './c19-values.js';

const { f2 } = V;
const FY = FLOOR_Y;

// =============================================== trenches ===================================================================
const DX = 2.6;
/** One sand delta at cx: pools (OFC 11/13/14, 12o, VLPFC), fibres of passage under OFC to a downstream field. */
function delta(p, cx, { drained = 0, cut = 0, border = 0 }) {
  const out = [
    { ...cloud('sand', [cx, FY + 0.06, 0], [2.6, 0.08, 2.4], { g: 520, k: 0.7 }), id: `${p}-sand` },
    { id: `${p}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a7a5e', pos: [cx, FY + 0.02, 0], size: [2.7, 0.04, 2.5], g: 80, k: 0.4 },
  ];
  out.push({ id: `${p}-ofc`, kind: 'water', material: 'water', channel: 2, pos: [cx + 0.15, FY + 0.08, -0.1], radius: Math.max(0.02, 0.45 * (1 - drained)), ripples: 0.3, g: 60 });
  out.push({ id: `${p}-12o`, kind: 'water', material: 'water', channel: 2, pos: [cx - 0.75, FY + 0.08, -0.1], radius: 0.2, ripples: 0.3, g: 40 });
  out.push({ id: `${p}-vl`, kind: 'water', material: 'water', channel: 2, pos: [cx - 0.75, FY + 0.08, 0.65], radius: 0.24, ripples: 0.3, g: 40 });
  if (drained > 0.5) out.push({ id: `${p}-tile`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8076', pos: [cx + 0.15, FY + 0.1, -0.1], size: [0.62, 0.05, 0.62], g: 40, alpha: (drained - 0.5) * 2 });
  const ring = (x, z, r) => Array.from({ length: 17 }, (_, k) => [x + r * Math.cos((k / 16) * Math.PI * 2), FY + 0.07, z + r * Math.sin((k / 16) * Math.PI * 2)]);
  out.push({ id: `${p}-rims`, kind: 'tubes', material: 'chalk', channel: 1, tint: '#cfc6b4', paths: [ring(cx + 0.15, -0.1, 0.5), ring(cx - 0.75, -0.1, 0.26), ring(cx - 0.75, 0.65, 0.3)], thick: 0.02, g: 60 });
  out.push({ ...txt('OFC', [cx + 0.15, FY + 0.32, 0.45], { h: 0.14, ink: 'chalk' }), id: `${p}-l0` });
  out.push({ ...txt('12o', [cx - 0.75, FY + 0.26, 0.2], { h: 0.12, ink: 'chalk' }), id: `${p}-l1` });
  out.push({ ...txt('VLPFC', [cx - 0.75, FY + 0.26, 1.0], { h: 0.12, ink: 'chalk' }), id: `${p}-l2` });
  // fibres of passage: from upstream (back) under the OFC pool to the field in front
  const up = [[cx + 0.0, FY + 0.05, -1.15], [cx + 0.15, FY + 0.05, -0.1]]; const down = [[cx + 0.15, FY + 0.05, -0.1], [cx + 0.75, FY + 0.05, 0.9]];
  out.push({ id: `${p}-fu`, kind: 'tubes', material: 'thread', channel: 1, tint: '#7cc0e8', paths: [up, up.map(([x, y, z]) => [x + 0.12, y, z])], thick: 0.02, g: 40 });
  out.push({ id: `${p}-fd`, kind: 'tubes', material: 'thread', channel: 1, tint: '#7cc0e8', paths: [down, down.map(([x, y, z]) => [x + 0.12, y, z])], thick: 0.02, g: 40, alpha: 1 - cut });
  // the downstream field: green rows (leaf) that dry to brown roots when its fibres are cut
  const rows = Array.from({ length: 5 }, (_, k) => [[cx + 0.35, FY + 0.06, 0.75 + 0.1 * k], [cx + 1.15, FY + 0.06, 0.75 + 0.1 * k]]);
  out.push({ id: `${p}-crop`, kind: 'tubes', material: 'leaf', channel: 2, paths: rows, thick: 0.035, g: 60, alpha: 1 - cut });
  if (cut > 0) out.push({ id: `${p}-dry`, kind: 'tubes', material: 'root', channel: 2, tint: '#7a5a38', paths: rows, thick: 0.03, g: 50, alpha: cut });
  if (border > 0) {
    const x0 = cx + 0.15 - 0.45 - 0.9 * border; const x1 = cx + 0.15 + 0.45; const z0 = -0.55; const z1 = 0.35;
    out.push({ id: `${p}-bd`, kind: 'tubes', straight: true, material: 'chalk', channel: 3, paths: [[[x0, FY + 0.1, z0], [x1, FY + 0.1, z0], [x1, FY + 0.1, z1], [x0, FY + 0.1, z1], [x0, FY + 0.1, z0]]], thick: 0.02, g: 40 });
  }
  return out;
}
const trenches = set('tr', (l) => {
  const needle = ease((l - 9.4) / 2.2); const scoop = ease((l - 13.8) / 2.2); const border = ease((l - 18.2) / 2.4);
  const out = [
    floor('tr-floor'),
    ...delta('trL', -DX, { drained: needle, border }),
    ...delta('trR', DX, { drained: scoop, cut: scoop }),
    ...hangerCapped('tr-needle-hg', [-DX + 0.15, FY + 2.6, -0.1], { side: -1.7, from: 1 }),
    ...hangerCapped('tr-scoop-hg', [DX + 0.15, FY + 2.6, -0.1], { side: 1.7, from: 1 }),
    { id: 'tr-scoop-cable', kind: 'bar', material: 'iron', channel: 1, a: [DX + 0.15, FY + 1.05 - 0.28 - 0.6 * scoop * (1 - ease((l - 16.8) / 1)), -0.1], b: [DX + 0.15, FY + 2.6, -0.1], thick: 0.014, g: 14, from: 1 },
    { id: 'tr-needle', kind: 'bar', material: 'iron', channel: 1, a: [-DX + 0.15, FY + 1.6 - 1.2 * needle * (1 - ease((l - 12.4) / 1)), -0.1], b: [-DX + 0.15, FY + 2.6, -0.1], thick: 0.012, g: 20, from: 1 },
    { id: 'tr-scoop', kind: 'bowl', material: 'brass', channel: 2, pos: [DX + 0.15, FY + 1.05 - 0.6 * scoop * (1 - ease((l - 16.8) / 1)), -0.1], radius: 0.42, depth: 0.3, g: 60, from: 1 },
    { ...txt('excitotoxic: a fine needle', [-DX, FY + 0.75, -1.45], { h: 0.2, ink: 'gold', font: 'serif', from: 1 }), id: 'tr-tL' },
    { ...txt('aspiration: a wide scoop', [DX, FY + 0.75, -1.45], { h: 0.2, ink: 'gold', font: 'serif', from: 1 }), id: 'tr-tR' },
    { ...txt('reversal learning: intact', [-DX + 0.3, FY + 0.4, 1.45], { h: 0.17, ink: 'gold', font: 'serif', from: 2 }), id: 'tr-oL' },
    { ...txt('reversal learning: impaired', [DX + 0.3, FY + 0.4, 1.45], { h: 0.17, ink: 'rust', font: 'serif', from: 3 }), id: 'tr-oR' },
    { ...txt('OFC = areas 11, 13, 14', [-DX, FY + 0.32, -1.05], { h: 0.15, ink: 'gold', from: 4 }), id: 'tr-def' },
    { ...txt('+ 12o: VLPFC\'s properties move into "OFC"', [-DX, FY + 0.56, -1.05], { h: 0.13, ink: 'gold', from: 4 }), id: 'tr-def2' },
  ];
  out.push(...slateFit('tr-sl', [0, -0.35, -2.2], [
    'one role: predict, and act on the prediction',
    'Minimal Anatomies: unlump, keep what worked',
    'dorsal PFC: attention, cognition, action',
    'ventral PFC: emotion',
    'marmosets: excitotoxic OFC lesions do impair reversal (set aside)',
  ], { h: 0.15, froms: [0, 0, 5, 5, 5] }));
  return out;
}, (l, end) => [
  lab('pass', 'fibres of passage: axons crossing on their way elsewhere', ([-DX + 0.5, FY + 0.25, 0.5]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 9.0, 9.4) }),
  lab('cells', 'cells die; passing fibres survive', ([-DX, FY + 1.6, 0.6]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 11.6, 12.2, 17.6, 18.0) }),
  lab('cuts', 'the scoop severs the fibres beneath: a field downstream dries', [DX + 0.6, FY - 0.1, 1.5], { tone: 'ember', size: 'xs', alpha: win(l, 15.8, 16.4, 21.8, 22.2) }),
  lab('brk', 'the analogy breaks: lesions are not water; the point is only which structures are destroyed', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(23.0) }),
]);

// =============================================== railway ====================================================================
// stations on the brass map (x, z), lying on a table at height MY
const MY = FY + 0.32;
export const ST = Object.freeze({
  V1: [-3.6, 1.0], V2: [-3.0, 1.0], V4: [-2.3, 0.6], MT: [-2.6, 1.6], MST: [-1.9, 1.7], ITp: [-1.5, 0.5], ITa: [-0.7, 0.3],
  PPC: [-1.2, 1.5], LIP: [-0.4, 1.6], FEF: [0.6, 1.6], VPA: [0.4, 0.9], VPS: [0.6, 0.2], PRC: [-0.3, -0.5], PHC: [-1.2, -0.4],
  HIPPO: [-1.4, -1.1], AMGY: [0.5, -0.8], LH: [0.9, -1.4], BG: [1.7, -0.9], OFC: [1.6, -0.2], VLPFC: [1.8, 0.6], DLPFC: [2.2, 1.4],
});
const P3 = (n, dy = 0) => [ST[n][0], MY + 0.04 + dy, ST[n][1] - 0.8];
const RED = [['ITa', 'AMGY'], ['AMGY', 'OFC'], ['LH', 'AMGY'], ['OFC', 'BG'], ['AMGY', 'BG'], ['PRC', 'AMGY'], ['ITa', 'OFC']];
const GREEN = [['VLPFC', 'DLPFC'], ['VPS', 'VLPFC'], ['PHC', 'DLPFC'], ['PRC', 'VLPFC'], ['VPA', 'FEF'], ['VLPFC', 'VPA'], ['OFC', 'VLPFC']];
const PALE = [['V1', 'V2'], ['V2', 'V4'], ['V2', 'MT'], ['MT', 'MST'], ['V4', 'ITp'], ['ITp', 'ITa'], ['MST', 'PPC'], ['PPC', 'LIP'], ['LIP', 'FEF'], ['ITp', 'VPA'], ['ITa', 'VPS'], ['ITa', 'PRC'], ['PPC', 'PHC'], ['PHC', 'HIPPO'], ['PRC', 'HIPPO']];
const GHOST = [['BG', 'FEF'], ['BG', 'DLPFC'], ['FEF', 'LIP']];
const seg = (pairs, dy) => pairs.map(([a, b]) => [P3(a, dy), P3(b, dy)]);
/** A train: a gold bead running along a loop of stations, u in 0..1 of the loop. */
function trainAt(loop, u) {
  const pts = loop.map((n) => P3(n, 0.08)); const k = pts.length - 1; const f = clamp01(u) * k; const i = Math.min(k - 1, Math.floor(f)); const v = f - i;
  return pts[i].map((x, d) => x + (pts[i + 1][d] - x) * v);
}
const RED_LOOP = ['ITa', 'AMGY', 'OFC', 'AMGY', 'ITa']; const GREEN_LOOP = ['VPS', 'VLPFC', 'DLPFC', 'VLPFC', 'VPS']; const PALE_LOOP = ['V1', 'V2', 'V4', 'ITp', 'ITa'];
const railway = set('rw', (l) => {
  const run = ease((l - 9.4) / 4); const thick = 0.016 + 0.024 * run; const solid = l >= 22.6;
  const out = [
    floor('rw-floor'),
    block('rw-table', -0.6, -0.3, MY - 0.06, 6.4, 3.6, { tint: '#3a332c' }),
    { id: 'rw-map', kind: 'slab', material: 'brass', channel: 1, tint: '#5c4a2c', pos: [-0.6, MY - 0.03, -0.3], size: [6.7, 0.06, 3.9], g: 220, k: 0.35 },
    { id: 'rw-red', kind: 'tubes', material: 'thread', channel: 2, tint: '#e0533f', paths: seg(RED, 0), thick: solid ? 0.03 : thick, g: 140, from: 1 },
    { id: 'rw-green', kind: 'tubes', material: 'thread', channel: 2, tint: '#5fc86e', paths: seg(GREEN, 0.005), thick: solid ? 0.03 : thick, g: 140, from: 1 },
    { id: 'rw-pale', kind: 'tubes', material: 'thread', channel: 2, tint: '#e6e0d0', paths: seg(PALE, 0.01), thick: 0.022, g: 150, from: 1 },
    { id: 'rw-ghost', kind: 'tubes', material: 'chalk', channel: 2, paths: seg(GHOST, 0.015), thick: 0.01, g: 40, from: 5, alpha: 0.35 },
    { id: 'rw-stops', kind: 'spheres', material: 'brass', channel: 2, radius: 0.07, points: Object.keys(ST).map((n) => P3(n, 0.04)), g: 70 },
  ];
  if (solid) out.push({ id: 'rw-gold', kind: 'tubes', material: 'brass', channel: 3, tint: '#ffd36b', paths: seg([...RED, ...GREEN], 0.02), thick: 0.022, g: 120, from: 5 });
  if (l >= 9.4) {
    const u = ((l - 9.4) / 6) % 1;
    out.push({ id: 'rw-trains', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [trainAt(RED_LOOP, u), trainAt(GREEN_LOOP, (u + 0.33) % 1), trainAt(PALE_LOOP, (u + 0.66) % 1)], g: 30, from: 2, covers: 'a train passes over a station name for a moment on each loop' });
  }
  // station names large enough to read when the phone shows the whole map (span about 7.4)
  for (const n of Object.keys(ST)) out.push({ ...txt(n, [ST[n][0], MY + 0.16, ST[n][1] - 0.8 + 0.3], { h: 0.24, ink: ['AMGY', 'LH', 'OFC', 'BG'].includes(n) ? 'rust' : ['VLPFC', 'DLPFC', 'VPS', 'VPA', 'PHC', 'PRC'].includes(n) ? 'leaf' : 'chalk' }), id: `rw-n-${n}` });
  // one slate behind the middle of the map, no wider than the map, so map and slate read in one phone frame
  const sl = slateFit('rw-sl', [-0.6, MY + 1.05, -2.6], [
    'OFC: desirability (MOTIVATOR)',
    'VLPFC: availability (LIST PARSE)',
    'DLPFC: credit assignment (LIST PARSE)',
    'caption: "dorsolateral hippocampal cortex"',
    'DLPFC: dorsolateral prefrontal cortex',
  ], { h: 0.22, froms: [4, 4, 4, 4, 4], maxW: 6.2 });
  out.push(...sl, strikeLine(sl, 'caption: "dorsolateral hippocampal cortex"', 'rw-sl-slate-strike', { from: 4 }));
  return out;
}, (l, end) => [
  lab('liv', 'red: cognitive-emotional · green: working memory · pale (black in the book): perception and space', ([-0.6, MY + 0.2, 1.45]).map((v, i) => v + [0, -0.6, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 13.2, 13.6) }),
  lab('flex', 'adaptive rails thicken as trains pass: learning', ([-0.6, MY + 0.2, 1.45]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
  lab('two', 'two-way rails: a confirmed signal returns, and both ends glow: resonance', ([-0.6, MY + 0.2, 1.45]).map((v, i) => v + [0, -0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.2, 18.8, 22.0, 22.4) }),
  lab('ghost', 'ghosts: basal ganglia gating and motor outputs, left off the map', ([1.9, MY + 0.3, 0.2]).map((v, i) => v + [1, -1.6, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 23.0, 23.6, 29.0, 29.6) }),
  lab('brk', 'the analogy breaks: trains carry no messages; activity is graded and continuous', [-0.6, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

// =============================================== kitchen ====================================================================
// three protocols, each played in its own window of the scene (local time -> protocol time)
const WINDOWS = Object.freeze([['delay', 13.8, 4.4], ['trace', 18.2, 4.4], ['pilot', 22.6, 4.6]]);
const KX = [-2.45, 0, 2.45]; const KY = FY;
/** The protocol on show at local time l and its own clock (seconds since its cue came on), or null before the first. */
function protoAt(l) {
  for (let k = WINDOWS.length - 1; k >= 0; k -= 1) { const [name, t0, d] = WINDOWS[k]; if (l >= t0) return { name, t: Math.min(1, (l - t0) / d) * 6 }; }
  return null;
}
const kitchen = set('kt', (l) => {
  const pr = protoAt(l); const P = pr ? PROTOCOLS[pr.name] : null;
  const a = pr ? loopAt(pr.t, P) : clamp01((l - 4.8) / 4) * 0.9; const cueOn = pr ? pr.t < P.off : l >= 4.8;
  const out = [floor('kt-floor')];
  ['corridor: object', 'kitchen: value', 'dining: object-value'].forEach((name, k) => {
    out.push({ id: `kt-fl${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4b3f33', pos: [KX[k], KY + 0.05, -0.2], size: [2.2, 0.1, 1.6], g: 80, k: 0.4 });
    out.push({ id: `kt-wall${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [KX[k], (FT + KY + 2.05) / 2, -1.06], size: [2.2, KY + 2.05 - FT, 0.08], g: 120, k: 0.35 });
    out.push({ ...txt(name, [KX[k], KY + 2.35, -0.9], { h: 0.22, ink: 'gold', font: 'serif' }), id: `kt-n${k}` });
  });
  out.push(...bellHung2('kt-bell', [KX[0], KY + 1.62, -0.3], { r: 0.3, swing: cueOn ? 0.25 * Math.sin(l * 9) : 0, side: -1.3 }));
  out.push({ id: 'kt-stove', kind: 'slab', material: 'iron', channel: 1, pos: [KX[1], KY + 0.45, -0.4], size: [0.9, 0.7, 0.6], g: 70 });
  out.push({ ...flame([KX[1], KY + 0.83, -0.4], { g: Math.round(30 + 300 * a), h: 0.15 + 0.5 * a, w: 0.1 + 0.2 * a }), id: 'kt-fire' });
  out.push({ id: 'kt-table', kind: 'slab', material: 'wax', channel: 1, tint: '#7a5634', pos: [KX[2], KY + 0.45, -0.2], size: [1.3, 0.08, 0.8], g: 60 });
  out.push({ id: 'kt-legs', kind: 'bar', material: 'wood', channel: 1, a: [KX[2], KY + 0.1, -0.2], b: [KX[2], KY + 0.42, -0.2], thick: 0.08, g: 16 });
  const laid = pr && pr.t >= P.us && (loopAt(P.us, P) >= 0.5);
  if (laid) out.push({ id: 'kt-plates', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[KX[2] - 0.35, KY + 0.59, -0.2], [KX[2] + 0.35, KY + 0.59, -0.2]], g: 30 });
  out.push({ id: 'kt-wire', kind: 'tubes', material: 'brass', channel: 2, paths: [[[KX[0] + 0.4, KY + 1.3, -0.995], [KX[1] - 0.3, KY + 1.0, -0.995]], [[KX[1] + 0.3, KY + 1.0, -0.995], [KX[2] - 0.3, KY + 0.8, -0.995]], [[KX[2] + 0.2, KY + 1.5, -0.995], [KX[0] - 0.2, KY + 1.55, -0.995]]], thick: 0.02, g: 90, from: 1 });
  if (a > 0.05) out.push({ ...trail('light', [[KX[0] + 0.4, KY + 1.3, -0.55], [KX[1], KY + 1.0, -0.55], [KX[2] - 0.3, KY + 0.8, -0.55]], { g: Math.round(40 + 200 * a), jitter: 0.04 }), id: 'kt-glow' });
  if (pr && pr.name === 'pilot') out.push({ ...flame([KX[1] + 0.85, KY + 1.4, -0.7], { g: 60, h: 0.18, w: 0.06, mat: 'light' }), id: 'kt-pilot' });
  out.push(...gauge('kt-g', [3.3, KY + 0.1, -0.2], a, { h: 1.6 }));
  out.push({ ...txt(`loop ${f2(a)}`, [3.3, KY + 1.95, -0.1], { h: 0.22, ink: 'gold' }), id: 'kt-gv' });
  out.push({ ...txt('learns at 0.50', [3.3 - 0.15 - 0.84, KY + 0.1 + 0.8 + 0.05, 0.05], { h: 0.2, ink: 'chalk' }), id: 'kt-th' });
  out.push(...slateFit('kt-sl', [0, 1.15, -1.5], [
    `delay: bell on at dinner, loop ${f2(V.LOOPS.delay.a)}: learns`,
    `trace gap: bell stops first, ${f2(V.LOOPS.trace.a)}: nothing learned`,
    `pilot light (hippocampus): ${f2(V.LOOPS.pilot.a)}: learns`,
  ], { h: 0.2, froms: [3, 4, 5], maxW: 6.4 }));
  return out;
}, (l, end) => [
  lab('cr', 'sensory cortex → amygdala: conditioned reinforcer learning', [-1.3, FY + 1.5, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.0, 9.4) }),
  lab('im', 'amygdala → OFC: incentive motivational learning', ([1.3, FY + 0.95, 0.3]).map((v, i) => v + [0, -0.35, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 6.0, 6.6, 9.0, 9.4) }),
  lab('res', 'the loop hums: cognitive-emotional resonance, a feeling', ([0, FY + 2.2, 0.3]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('pl', 'a small blue pilot light: the hippocampus holds the loop until dinner', ([1.2, FY + 2.2, 0.3]).map((v, i) => v + [-1.6, -0.6, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 23.0, 23.6, 26.6, 27.0) }),
  lab('brk', 'the analogy breaks: categories are distributed cell patterns, not rooms', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(26.8) }),
]);

// =============================================== lottery-lock ===============================================================
const BX = [-2.2, -0.4];
const lotteryLock = set('ll', (l) => {
  const sated = ease((l - 9.4) / 2.0); const D1 = 1 - 0.8 * sated; const vivid = ease((l - 18.2) / 1.6) * (1 - ease((l - 22.6) / 1.4));
  const R1 = 1 + vivid; const V1 = R1 * D1; const V2 = 1;
  const turn = ease((l - 5.0) / 1.5);
  const out = [floor('ll-floor')];
  [V1, V2].forEach((v, k) => {
    const winner = k === 1 && l >= 22.6;
    out.push(...strongbox(`ll-b${k}`, [BX[k], FY + 0.04, 0], 0.15 + 0.6 * clamp01(v) * turn, { keyTurn: [turn, turn], bent: k === 0 ? sated : 0, gold: winner && l >= 26.8 }));
    out.push({ ...txt(k === 0 ? 'food 1 (sated)' : 'food 2', [BX[k], FY + 1.3, 0.35], { h: 0.18, ink: 'gold', font: 'serif' }), id: `ll-t${k}` });
    out.push({ ...txt(`V = ${f2(v)}`, [BX[k], FY + 1.6, 0.35], { h: 0.18, ink: 'gold', from: 2 }), id: `ll-v${k}` });
  });
  out.push(...bellHung2('ll-bell', [BX[1], FY + 2.75, 0], { r: 0.3, swing: l >= 22.6 ? 0.3 * Math.sin(l * 8) * Math.exp(-(l - 22.6) * 0.5) : 0, side: 1.0 }));
  out.push(...slateFit('ll-sl', [3.3, 0.75, -1.2], [
    'object-value: object key AND value key',
    'value V = reinforcer R × drive D',
    `R = (1, 1), D = (0.2, 1): ${f2(V.POLY.product[0])} vs ${f2(V.POLY.product[1])}`,
    `sums R + D: ${f2(V.POLY.sum[0])} vs ${f2(V.POLY.sum[1])}`,
    `vivid cue R₁ = 2: sums ${f2(V.VIVID.sum[0])} vs ${f2(V.VIVID.sum[1])} (sated food wins)`,
    `products ${f2(V.VIVID.product[0])} vs ${f2(V.VIVID.product[1])}: satiety vetoes`,
  ], { h: 0.14, froms: [0, 2, 2, 3, 4, 4] }));
  out.push(...column('ll-c0', [-3.9, FY + 0.1, 0.2], V1, 2.2, 'value 1', { h: 1.4 }), ...column('ll-c1', [-3.3, FY + 0.1, 0.2], V2, 2.2, 'value 2', { h: 1.4 }));
  return out;
}, (l, end) => [
  lab('keys', 'object key: from the object category · value key: from the amygdala', ([0, FY + 1.9, 0.4]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.0, 9.4) }),
  lab('bend', 'satiety bends food 1\'s value key: its box opens only a crack', [BX[0], FY + 0.0, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 10.4, 11.0, 17.6, 18.0) }),
  lab('vivid', 'a vivid display of the sated food: R₁ = 2', [BX[0], FY + 0.0, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('ring', 'the widest box wins the competition and rings the bell: act', [BX[1], FY + 2.0, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 23.0, 23.6, 26.4, 26.8) }),
  lab('brk', 'the analogy breaks: keys are on or off; real activities are continuous', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

export const SETS1 = Object.freeze({ trenches, railway, kitchen, 'lottery-lock': lotteryLock });
