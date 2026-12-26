/**
 * Film c01 (book cmrb), the overture: scenes five to nine as sets for the shared dive kit. The laws scene and the staircase
 * gather the palace's motifs (mercury columns, cisterns, a wax seal, the rope bridge, lanterns, dunes, bells, hourglasses),
 * imported read-only from the films that made them. Every printed number comes from ./c01-values.js.
 */
import {
  set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, mjar, column, cistern, wheel, seal, candle, bell, lantern,
  bridge, dune, hourglass, stoneStep, plaque, loom, cloud, trail, FLAT, TAU,
} from './c01-kit.js';
import { lanternRow } from './c01-sets.js';
import * as V from './c01-values.js';
import { HOLD, START, rowOf } from './c01-hold.js';

const { f3 } = V;

// ================================================ surveyors ===============================================================
// Two surveyors on a hill path: a brass theodolite (angles, no distances) and a brass chain (distances, no angles); their
// half-maps merge into one engraved plate. An edge and its reverse read by the boundary cell (same) and the surface (sign).
const STAKES = [[-4.4, -0.2], [-3.2, 0.25], [-2.0, -0.1], [-0.8, 0.3]];
const surveyors = set('sv', (l) => {
  const walk = clamp01(l / 20);
  const out = [floor('sv-floor'),
    { id: 'sv-hill', kind: 'band', material: 'leaf', channel: 1, tint: '#4d5b3c', path: STAKES.map(([x, z]) => [x, FLOOR_Y + 0.04, z]), width: 0.5, g: 90 }];
  STAKES.forEach(([x, z], i) => out.push({ id: `sv-st${i}`, kind: 'bar', material: 'root', channel: 1, a: [x, FLOOR_Y, z], b: [x, FLOOR_Y + 0.5, z], thick: 0.04, g: 12 }));
  // the theodolite: tripod, brass disc, telescope turned as it walks
  const tx = -4.4 + 3.0 * walk; const ang = 0.6 * Math.sin(l * 0.7);
  out.push({ id: 'sv-tp', kind: 'tubes', material: 'root', channel: 1, paths: [-1, 0, 1].map((s) => [[tx + 0.25 * s, FLOOR_Y, 0.25 * (s === 0 ? -1 : 0.6)], [tx, FLOOR_Y + 0.9, 0.3]]), thick: 0.025, g: 30, straight: true });
  out.push({ id: 'sv-cp', kind: 'disc', material: 'brass', channel: 2, pos: [tx, FLOOR_Y + 0.95, 0.3], rot: FLAT, radius: 0.2, thick: 0.05, g: 30 });
  out.push({ id: 'sv-tl', kind: 'bar', material: 'brass', channel: 2, a: [tx - 0.25 * Math.cos(ang), FLOOR_Y + 1.08, 0.3 + 0.25 * Math.sin(ang)], b: [tx + 0.25 * Math.cos(ang), FLOOR_Y + 1.12, 0.3 - 0.25 * Math.sin(ang)], thick: 0.05, g: 20 });
  // the chain: brass beads strung along the ground
  const cx0 = -3.8 + 2.8 * walk;
  out.push({ id: 'sv-ch', kind: 'spheres', material: 'brass', channel: 2, radius: 0.045, points: Array.from({ length: 14 }, (_, j) => [cx0 + j * 0.1, FLOOR_Y + 0.06, 0.9 - 0.02 * j]), g: 40 });
  // the half-maps and the merged plate
  const merge = ease((l - 13.2) / 2.0);
  out.push({ id: 'sv-ma', kind: 'slab', material: 'brass', channel: 1, tint: '#b88a46', pos: [-2.2 + 0.85 * merge, 1.6, -0.7], size: [1.7, 1.1, 0.06], g: 60 });
  out.push({ id: 'sv-mb', kind: 'slab', material: 'brass', channel: 1, tint: '#d8a95c', pos: [-0.4 - 0.85 * merge, 1.6, -0.75], size: [1.7, 1.1, 0.06], g: 60 });
  out.push({ id: 'sv-ang', kind: 'tubes', material: 'brass', channel: 3, paths: [[[-2.9 + 0.85 * merge, 1.3, -0.62], [-2.2 + 0.85 * merge, 1.9, -0.62], [-1.5 + 0.85 * merge, 1.4, -0.62]]], thick: 0.02, g: 30, straight: true });
  out.push({ id: 'sv-dst', kind: 'tubes', material: 'chalk', channel: 3, paths: [[[-1.1 - 0.85 * merge, 1.3, -0.67], [0.3 - 0.85 * merge, 1.3, -0.67]]], thick: 0.02, g: 20, straight: true });
  out.push(word('sv-mw', merge > 0.5 ? 'one map: angles and distances' : 'angles only · distances only', [-1.3, 2.35, -0.6], { h: 0.15, ink: 'chalk' }));
  // the edge and its reverse, read by both surveyors
  [0, 1].forEach((k) => {
    const y = 0.55 - k * 1.25; const e = V.EDGE[k]; const lightLeft = e.lighter < 0;
    out.push({ id: `sv-el${k}`, kind: 'slab', material: 'chalk', channel: 1, tint: lightLeft ? '#e9e3d6' : '#4a4743', pos: [0.3, y, -0.4], size: [0.8, 0.8, 0.08], g: 40, from: 2 });
    out.push({ id: `sv-er${k}`, kind: 'slab', material: 'chalk', channel: 1, tint: lightLeft ? '#4a4743' : '#e9e3d6', pos: [1.1, y, -0.4], size: [0.8, 0.8, 0.08], g: 40, from: 2 });
    out.push(word(`sv-eb${k}`, `boundary ${f3(e.boundary)}`, [2.4, y + 0.15, -0.3], { h: 0.14, ink: 'gold', from: 2 }));
    out.push(word(`sv-es${k}`, `lighter: ${e.lighter > 0 ? 'right' : 'left'}`, [2.4, y - 0.15, -0.3], { h: 0.14, ink: 'chalk', from: 3 }));
  });
  out.push(...board('sv-tb', [1.8, -1.55, 0.4], ['boundary/surface · boundary/motion', 'What/Where · track/heading · where/how fast'], { h: 0.13, from: 4, to: 5 }));
  out.push(...loom('sv-lm', { x0: 4.5, y0: 1.75, w: 1.3, z: -0.9, u: (l * 0.15) % 1, from: 5 }));
  return out;
}, (l, end) => [
  lab('st', 'stages resolve each other\'s uncertainty', [-2.4, -0.9, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('pl', 'a bright patch looks nearer: brightness and depth interact', [-1.3, 0.75, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.6) }),
  lab('brk', 'streams talk all the time, and reshape their own instruments', [-1.3, 0.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

// ================================================ bells ===================================================================
// A stone tower: six named bells on two floors, a sealed cellar below with two bells whose sound stops at the walls, and a
// rope room beside it with ropes and no bells (spatial and motor maps: no resonance).
const BELLS = ['seeing', 'recognising', 'hearing', 'its source', 'speech', 'feeling'];
const KINDS = ['surface-shroud', 'feature-category', 'stream-shroud', 'pitch-timbre', 'item-list', 'cognitive-emotional'];
const BX = (i) => -1.9 + (i % 3) * 1.9; const BY = (i) => (i < 3 ? 1.9 : 0.75);
const ringAt = (l, i) => { const t0 = 1.0 + i * 0.6; return l > t0 ? 0.35 * Math.sin((l - t0) * 3.2 + i) : 0; };
const bells = set('bl', (l) => {
  const out = [floor('bl-floor'),
    { id: 'bl-tl', kind: 'slab', material: 'stone', channel: 1, tint: '#5d5650', pos: [-3.0, 0.3, -0.6], size: [0.3, 4.4, 0.6], g: 80, k: 0.45 },
    { id: 'bl-tr', kind: 'slab', material: 'stone', channel: 1, tint: '#5d5650', pos: [3.0, 0.3, -0.6], size: [0.3, 4.4, 0.6], g: 80, k: 0.45 },
    { id: 'bl-fl', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [0, -0.45, -0.3], size: [6.3, 0.12, 1.2], g: 80, k: 0.45 },
  ];
  BELLS.forEach((name, i) => {
    out.push(...bell(`bl-b${i}`, [BX(i), BY(i), -0.2], { r: 0.3, swing: ringAt(l, i) }));
    out.push(word(`bl-n${i}`, name, [BX(i), BY(i) - 0.62, 0.05], { h: 0.14, ink: 'gold' }));
    out.push(word(`bl-k${i}`, KINDS[i], [BX(i), BY(i) - 0.84, 0.05], { h: 0.11, ink: 'chalk', from: 1 }));
  });
  // the cellar: two bells, sound rings stopping at its walls
  out.push({ id: 'bl-cw', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [0, FLOOR_Y + 0.7, -0.75], size: [6.0, 1.4, 0.1], g: 80, from: 3 });
  ['volition gate', 'grid and place'].forEach((name, i) => {
    const x = -1.2 + i * 2.4;
    out.push(...bell(`bl-c${i}`, [x, -0.85, -0.3], { r: 0.24, swing: l > 13.2 ? 0.3 * Math.sin((l - 13.2) * 3 + i) : 0, from: 3 }));
    out.push(word(`bl-cn${i}`, name, [x, -1.62, 0.0], { h: 0.13, ink: 'chalk', from: 3 }));
  });
  // the rope room: ropes and no bells
  [0, 1, 2].forEach((j) => out.push({ id: `bl-r${j}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[3.7 + j * 0.35, 2.2, -0.2], [3.7 + j * 0.35 + 0.05 * Math.sin(l * 1.3 + j), -0.6, -0.2]]], thick: 0.025, g: 20, from: 4 }));
  out.push(word('bl-rn', 'rope room: motor', [4.05, -0.85, 0.0], { h: 0.13, ink: 'chalk', from: 4 }));
  out.push(...board('bl-b1', [-4.1, 1.2, 0.0], ['match, ART: x = ' + f3(V.ART_MATCH), `match, motor: T − P = ${V.VAM_MATCH.join(', ')}`], { h: 0.12, from: 4, to: 5 }));
  out.push(...board('bl-b2', [-4.1, 1.2, 0.0], ['Hard Problem:', 'why is any state felt?', 'proposed: resonances'], { h: 0.13, from: 5 }));
  return out;
}, (l, end) => [
  lab('syn', 'seeing and recognising ring together', [0, 2.55, 0], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 9.0) }),
  lab('wall', 'sound stops at the cellar walls: unheard', [0, -1.95, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('unc', 'beyond the evidence: the book\'s proposal, not a proof', [0, -1.95, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 21.8, 22.4) }),
  lab('brk', 'no listener in the square: the ringing is the proposed experience', [0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(22.6) }),
]);

// ================================================ laws ====================================================================
// Three stations: mercury columns (STM shunting), twin cisterns turning wheels (MTM, the gated dipole), a wax seal by a candle
// (LTM, gated learning). Below them, the ladder of laws, modules and architectures, and the method.
const JX = (i) => -4.3 + i * 0.55; const JH = 1.6; const JS = 2.6;
const laws = set('lw', (l) => {
  const grow = ease((l - 6.4) / 1.6);
  const out = [floor('lw-floor')];
  [0, 1, 2].forEach((i) => {
    const x = V.STM.x[i] + (V.STM10.x[i] - V.STM.x[i]) * grow;
    out.push({ id: `lw-j${i}`, ...mjar(JX(i), FLOOR_Y + 0.02, JH, 0, { w: 0.34 }) });
    out.push({ id: `lw-m${i}`, kind: 'spheres', material: 'mercury', channel: 3, radius: 0.1, points: column(JX(i), FLOOR_Y + 0.02, Math.max(0.12, x * JS), 0, 7, 0.1), g: 50 });
  });
  out.push(word('lw-tj', `inputs ×${grow > 0.5 ? 10 : 1} · total ${f3(grow > 0.5 ? V.STM10.total : V.STM.total)}`, [JX(1), FLOOR_Y + 1.95, 0.1], { h: 0.14, ink: 'chalk', from: 1 }));
  // twin cisterns: gates at their computed levels, wheels turning with T1 and T2; the input shuts at 11 s
  const off = l > 11.0; const d = V.DIP;
  const T1 = off ? d.y1 * 0.5 : d.T1; const T2 = d.T2;
  out.push(...cistern('lw-c1', [-0.9, FLOOR_Y + 0.02, 0], d.y1, { w: 0.9, h: 1.1, d: 0.7, from: 2 }));
  out.push(...cistern('lw-c2', [0.6, FLOOR_Y + 0.02, 0], d.y2, { w: 0.9, h: 1.1, d: 0.7, from: 2 }));
  out.push(wheel('lw-w1', [-0.9, FLOOR_Y + 1.6, 0.2], l * 3 * T1, { radius: 0.32, from: 2 }));
  out.push(wheel('lw-w2', [0.6, FLOOR_Y + 1.6, 0.2], l * 3 * T2, { radius: 0.32, from: 2 }));
  out.push(word('lw-tc', off ? `input off: rebound ${f3(d.rebound)}` : `input on: ON ${f3(d.on)}`, [-0.15, FLOOR_Y + 2.15, 0.1], { h: 0.14, ink: off ? 'gold' : 'chalk', from: 2 }));
  // the seal: warm wax takes the mark, cold wax does not
  const warm = clamp01((l - 13.2) / 1.5);
  out.push(...seal('lw-s', [3.5, -0.4, -0.2], { soft: 0.6 * warm, mark: 0, from: 3 }));
  out.push(...candle('lw-cd', [3.5, FLOOR_Y + 0.02, 0.4], { fl: warm, h: 0.6, from: 3 }));
  out.push(word('lw-ts', `warm ${f3(V.LTM_OPEN)} · cold ${f3(V.LTM_SHUT)}`, [3.5, 0.55, -0.1], { h: 0.14, ink: 'gold', from: 3 }));
  out.push(...board('lw-b1', [0, 2.15, -0.7], ['STM  x = B·I_i / (A + I)', 'MTM  y = A·B / (A + S)', 'LTM  dz/dt = f·(h − z)'], { h: 0.14, from: 1, to: 4 }));
  out.push(...board('lw-b2', [0, 2.15, -0.7], ['laws → modules → modal architectures', 'vision · speech · cognition · emotion · action'], { h: 0.14, from: 4, to: 5 }));
  out.push(...board('lw-b3', [0, 2.15, -0.7], ['behaviour → design principle → mechanism', 'then embed it in a larger model, and test'], { h: 0.14, from: 5 }));
  return out;
}, (l, end) => [
  lab('bag', 'not a bag of tricks', [0, 0.9, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('reb', 'the rested side wins for a while', [-0.15, -1.55, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 15.0, 15.6) }),
  lab('brk', 'the jar does not bound the mercury: the equation does', [0, 0.9, 0.8], { tone: 'dim', size: 'xs', alpha: end(22.2) }),
]);

// ================================================ staircase ===============================================================
// Twenty-two stone steps (one per station), grouped into six boards with brass plaques; each board's motif flies there in
// turn from the foot of the stair; a gold loop runs back from the roof to the ground (the cycle with the world).
export const BOARDS = Object.freeze([
  { short: 'Foundations', steps: [0, 3] }, { short: 'Seeing', steps: [4, 6] }, { short: 'Resonance', steps: [7, 9] },
  { short: 'Motion', steps: [10, 14] }, { short: 'Action', steps: [15, 17] }, { short: 'Code', steps: [18, 21] },
]);
const SX = (i) => -4.6 + i * 0.44; const SH = (i) => 0.15 + i * 0.075;
const topOf = (b) => SH(b.steps[1]) + FLOOR_Y;
const midX = (b) => (SX(b.steps[0]) + SX(b.steps[1])) / 2;
function motif(k, c) {
  const [x, y, z] = c; const p = `sc-m${k}`;
  switch (k) {
    case 0: return [...cistern(`${p}a`, [x - 0.25, y, z], 0.6, { w: 0.45, h: 0.5, d: 0.4 }), { id: `${p}b`, ...mjar(x + 0.3, y, 0.6, z, { w: 0.18 }) }, { id: `${p}c`, kind: 'spheres', material: 'mercury', channel: 3, radius: 0.06, points: column(x + 0.3, y, 0.4, z, 4, 0.06), g: 20 }];
    case 1: return bridge(p, { x0: x - 0.45, x1: x + 0.45, y: y + 0.45, z, postH: 0.6 });
    case 2: return lantern(p, [x, y, z], { fl: 1, s: 0.8 });
    case 3: return [dune(p, x, 0.35, 0.22, { y0: y, z, depth: 0.4, g: 260 })];
    case 4: return bell(p, [x, y + 0.65, z], { r: 0.22 });
    default: return hourglass(p, x, 0.55, 0.5, { y0: y, z });
  }
}
const staircase = set('sc', (l) => {
  const out = [floor('sc-floor')];
  for (let i = 0; i < 22; i += 1) out.push(...stoneStep(`sc-s${i}`, SX(i), SH(i), { z: -0.3, cap: i === 0 ? 1 : 0 }));
  BOARDS.forEach((b, k) => {
    out.push(...plaque(`sc-p${k}`, [midX(b), topOf(b) + 1.35, -0.3], b.short, { h: 0.18, from: k + 1 }));
    out.push(...motif(k, [midX(b), topOf(b) + 0.02, 0.1]).map((p) => ({ ...p, from: k + 1 })));
  });
  out.push(word('sc-here', 'c01 · you are here', [SX(0) + 0.6, FLOOR_Y + 0.3, 1.0], { h: 0.13, ink: 'gold' }));
  const loop = Array.from({ length: 25 }, (_, j) => { const u = j / 24; return [SX(21) - u * (SX(21) - SX(0)), topOf(BOARDS[5]) + 1.0 + 1.0 * Math.sin(Math.PI * u) - (topOf(BOARDS[5]) + 1.2 - FLOOR_Y) * u * u, -1.2]; });
  out.push({ id: 'sc-loop', kind: 'band', material: 'gold', channel: 3, path: loop, width: 0.05, g: 60, from: 6 });
  return out;
}, (l, end) => [
  lab('rd', 'each chapter can be read alone; the same mechanisms recur', [0, -1.1, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.2, 4.8) }),
  lab('brk', 'not a one-way climb: action loops back to the world', [0, 3.3, -1.0], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

// ================================================ your-lanterns (the hold) ================================================
const yours = set('yl', (l) => [floor('yl-floor'), ...HOLD.layout(START, START, 1, 0), ...(l > 13.4 ? [] : [])], (l, end) => [
  lab('dr', 'drag the beam of expectation: slide, hold, take away', [0, -1.45, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 10.6, 11.2) }),
  lab('fg', 'Figure and Ground', [0, 2.65, 0], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
]);

void trail; void cloud; void TAU; void lanternRow; void rowOf;
export const SETS2 = Object.freeze({ surveyors, bells, laws, staircase, 'your-lanterns': yours });
