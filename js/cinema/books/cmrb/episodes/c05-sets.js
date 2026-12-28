/**
 * Film c05 (book cmrb): the scenes of the main film as sets for the shared dive kit. Every glow and level is computed: the
 * Ehrenstein glow and the Kanizsa ink by the grid filling-in of js/core/cmrb/c05-surface.js, the wells by filling.js line20,
 * the jars by polarity pooling, the ropes by the bipole AND rule, the neon flood by typeTwoGap and the grid solver, the
 * honey trays by the depth-web toy (all through ./c05-values.js). Labels print the same numbers.
 */
import { floor, standPaper, ring, fieldGrains, inkWell, pacman, slate as bareSlate, strike, set, lab, win, clamp, FLOOR_Y, FLOOR_TOP } from './c05-parts.js';
import { easel } from './c09-kit.js';
import { column as propColumn } from '../../../../core/cinema/props.js';
import { figure } from '../../../episodes/ep05-kit.js';
import * as V from './c05-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROPE = 'a hanging rope sags';

const { f3, f2, f1 } = V;
const cloudOf = (pts) => (j) => pts[j % pts.length];
const DEG = Math.PI / 180;
/** A slate of algebra on station c09's easel (two posts to the floor, a ledge under its lower edge), so it stands. */
const slate = (id, pos, lines, o = {}) => {
  const p = bareSlate(id, pos, lines, o); const [w, h, d] = p[0].size; const t = { ...(p[0].from !== undefined ? { from: p[0].from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) };
  return [...p, ...easel(`${id}-ez`, { x: [pos[0] - w / 2, pos[0] + w / 2], y: [pos[1] - h / 2, pos[1] + h / 2], z: pos[2], d, floorY: o.floorY ?? FLOOR_TOP, ...t })];
};

// =============================================== ehrenstein ================================================================
const EC = [-1.3, 0.25, -0.2]; const ECELL = 0.12; const EN = V.EHR_FULL.n;
const STAGES = [4, V.EHR_FIRST, 12];
const eAt = (count) => V.EHR[count - 1];
const ehrSet = set('eh', (l) => {
  const out = [
    floor('eh-floor'),
    { id: 'eh-slab', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c22', pos: [EC[0], EC[1], EC[2] - 0.1], size: [5.0, 4.4, 0.12], g: 260, k: 0.35 },
  ];
  V.EHR_FULL.angles.forEach((a, i) => {
    const from = i < STAGES[0] ? 0 : i < STAGES[1] ? 1 : 2; const t = a * DEG; const R = 6.5 * ECELL;
    out.push({ id: `eh-line${i}`, kind: 'bar', material: 'wax', channel: 2, a: [EC[0] + R * Math.cos(t), EC[1] + R * Math.sin(t), EC[2]], b: [EC[0] + (R + 7 * ECELL) * Math.cos(t), EC[1] + (R + 7 * ECELL) * Math.sin(t), EC[2]], thick: 0.035, g: 40, from });
  });
  [1, 2].forEach((k) => {
    const e = eAt(STAGES[k]);
    out.push(fieldGrains(`eh-glow${k}`, e.S, EN, [EC[0], EC[1], EC[2]], ECELL, { material: 'light', base: e.outsideMean, scale: 1, g: k === 1 ? 700 : 1000, cells: e.inside, from: k, to: k === 1 ? 2 : Infinity }));
  });
  out.push({ id: 'eh-hoop', kind: 'band', material: 'glass', channel: 3, path: ring([EC[0], EC[1], EC[2] + 0.02], 6.5 * ECELL, 40), closed: true, width: 0.05, twist: 0, g: 120, from: 2 });
  const sw = 0.12 * Math.sin(1.7 * l) * win(l, 18.0, 19.0, 22.0, 23.0);
  out.push({ id: 'eh-meter', kind: 'slab', material: 'brass', channel: 1, pos: [2.9, -0.9, 0], size: [1.4, 0.9, 0.2], g: 90, from: 3 });
  out.push(...propColumn('eh-stand', { foot: [2.9, FLOOR_TOP, 0], height: -1.35 - FLOOR_TOP, radius: 0.16, from: 3 }).pieces);
  out.push({ id: 'eh-needle', kind: 'bar', material: 'iron', channel: 2, a: [2.9, -1.25, 0.14], b: [2.9 + 0.55 * Math.sin(sw), -1.25 + 0.55 * Math.cos(sw), 0.14], thick: 0.02, g: 20, from: 3 });
  out.push({ id: 'eh-probe', kind: 'tubes', material: 'iron', channel: 1, paths: [[[2.2, -0.9, 0.1], [0.6, -0.2, 0.2], [EC[0] + 0.1, EC[1], 0.1]]], thick: 0.02, g: 60, from: 3 });
  return out;
}, (l, end) => {
  const c = l < 4.8 ? 4 : l < 9.2 ? 4 : l < 9.4 ? V.EHR_FIRST : 12;
  return [
    lab('n4', `4 lines: largest gap ${f1(V.C.largestGap(eAt(4).angles))}°, ring open · disk ${f3(eAt(4).contrast)}`, [2.6, 1.9, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.6, 6.2, 9.0, 9.4) }),
    lab('n8', `${V.EHR_FIRST} lines: largest gap ${f1(V.C.largestGap(eAt(V.EHR_FIRST).angles))}°, the ring closes · disk ${f3(eAt(V.EHR_FIRST).contrast)}`, [2.6, 1.6, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 13.2, 13.6) }),
    lab('n12', `12 lines · disk ${f3(eAt(12).contrast)} brighter than outside`, [2.6, 1.2, 0], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.2, 13.6) }),
    lab('circ', 'recognised: a circle through the ends', [EC[0], EC[1] + 1.95, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 25.2, 26) }),
    lab('seen', 'seen: a brighter disk', [EC[0], EC[1] - 0.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.4, 17.8) }),
    lab('ph', `photometer: inside ${f2(V.EHR_FULL.lumInside)}, outside ${f2(V.EHR_FULL.lumOutside)}`, [2.9, -0.2, 0.3], { tone: 'gold', size: 'sm', alpha: end(19.4) }),
    lab('brk', 'a lantern adds light; the brain adds only a percept', [2.6, 1.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 19.8, 20.4, 25.2, 26) }),
    lab('c', `lines drawn: ${c}`, [EC[0], EC[1] - 2.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 13.2, 13.6) }),
  ];
});

// =============================================== amodal ====================================================================
const SEAM_X = 0.2;
const amodalSet = set('am', (l) => {
  const out = [floor('am-floor'), { id: 'am-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#2c3133', pos: [0, 0.45, -0.2], size: [7.6, 2.8, 0.12], g: 260, k: 0.35 }, ...easel('am-ez', { x: [-3.8, 3.8], y: [-0.95, 1.85], z: -0.2, d: 0.12, floorY: FLOOR_TOP })];
  // left grating ends at the seam, right grating starts there; sliding the right one half a spacing breaks the alignment
  const shift = win(l, 5.0, 6.6) * 0.11;
  for (let j = 0; j < 10; j += 1) {
    const y = -0.45 + j * 0.22;
    out.push({ id: `am-l${j}`, kind: 'bar', material: 'chalk', channel: 2, a: [-3.3, y, -0.1], b: [SEAM_X, y, -0.1], thick: 0.03, g: 30 });
    out.push({ id: `am-r${j}`, kind: 'bar', material: 'chalk', channel: 2, a: [SEAM_X, y + shift, -0.1], b: [3.3, y + shift, -0.1], thick: 0.03, g: 30 });
  }
  out.push({ id: 'am-pane', kind: 'slab', material: 'glass', channel: 3, pos: [SEAM_X - 0.03, 0.45, -0.05], size: [0.03, 1.9, 0.18], g: 90, from: 1, alpha: 0.6 });
  const px = -2.4 + 4.8 * win(l, 14.2, 18.0);
  out.push({ id: 'am-probe', kind: 'spheres', material: 'brass', channel: 3, radius: 0.09, points: [[px, -1.15, 0.1]], g: 30, from: 2 });
  out.push({ id: 'am-rail', kind: 'bar', material: 'iron', channel: 1, a: [-2.6, -1.3, 0.05], b: [2.6, -1.3, 0.05], thick: 0.02, g: 30, from: 2 });
  [-2.6, 2.6].forEach((x, i) => out.push({ id: `am-railpost-${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR_TOP, 0.05], b: [x, -1.3, 0.05], thick: 0.03, g: 16, from: 2 }));
  return out;
}, (l, end) => [
  lab('aligned', 'aligned: the lines simply run across', [0, 2.15, 0], { tone: 'dim', size: 'xs', alpha: win(l, 1.6, 2.2, 4.8, 5.2) }),
  lab('seam', 'a vertical seam: recognised', [SEAM_X, 2.15, 0], { tone: 'light', size: 'sm', alpha: win(l, 6.8, 7.4, 23.2, 24) }),
  lab('modal', 'modal: brightness, colour · amodal: neither', [0, -1.75, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.4, 13.8) }),
  lab('probe', `probe: slate ${f2(V.GRATING.left)} left, ${f2(V.GRATING.right)} right of the seam`, [0, -1.75, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 14.4, 15.0, 23.2, 24) }),
  lab('pane', 'the pane is our marker; the percept has none', [SEAM_X + 1.8, 1.75, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 7.6, 8.2, 13.2, 13.6) }),
  lab('act', 'seeing marks what we can look at and reach for', [0, 2.6, 0], { tone: 'light', size: 'xs', alpha: end(18.6) }),
]);

// =============================================== invisible =================================================================
const RIM_R = 1.25; const JAR_R = 2.05; const NJ = 16;
const arcSign = (i) => (Math.floor((i * 8) / NJ) % 2 === 0 ? 1 : -1); // jar i sits on arc floor(i*8/NJ)
const invSet = set('iv', (l) => {
  const out = [floor('iv-floor', { size: [13, 0.06, 7] })];
  [[-1, -1, '#f6f2ea'], [1, -1, '#141317'], [-1, 1, '#141317'], [1, 1, '#f6f2ea']].forEach(([sx, sz, tint], i) => out.push({ id: `iv-sq${i}`, kind: 'slab', material: 'stone', channel: 1, tint, pos: [sx * 1.6, FLOOR_Y + 0.06, sz * 1.6], size: [3.2, 0.06, 3.2], g: 90, k: 0.5 }));
  out.push({ id: 'iv-disk', kind: 'disc', material: 'stone', channel: 1, tint: '#a8a49c', pos: [0, FLOOR_Y + 0.12, 0], rot: [-Math.PI / 2, 0, 0], radius: RIM_R, thick: 0.06, g: 160 });
  // arrows: inward on white squares, outward on black (light to dark is positive)
  for (let i = 0; i < NJ; i += 1) {
    const a = ((i + 0.5) / NJ) * Math.PI * 2; const s = arcSign(i); const r0 = s > 0 ? 1.75 : 1.35; const r1 = s > 0 ? 1.35 : 1.75;
    out.push({ id: `iv-ar${i}`, float: 'an arrow drawn above the squares: the sign of the flow at that edge', kind: 'tubes', material: 'thread', channel: 2, paths: [[[r0 * Math.cos(a), FLOOR_Y + 0.25, r0 * Math.sin(a)], [r1 * Math.cos(a), FLOOR_Y + 0.25, r1 * Math.sin(a)]]], thick: 0.025, g: 16, to: 3 });
    const jx = JAR_R * Math.cos(a); const jz = JAR_R * Math.sin(a);
    out.push({ id: `iv-jar${i}`, kind: 'slab', material: 'glass', channel: 3, pos: [jx, FLOOR_Y + 0.4, jz], size: [0.24, 0.6, 0.24], g: 20, k: 0.4 });
    const level1 = s > 0 ? 0.5 : 0; const level2 = 0.5;
    out.push({ id: `iv-w1-${i}`, kind: 'water', material: 'water', channel: 2, pos: [jx, FLOOR_Y + 0.14 + level1 * 0.9, jz], radius: 0.1, ripples: 1, g: 14, from: 1, to: 2, alpha: level1 > 0 ? 1 : 0 });
    out.push({ id: `iv-w2-${i}`, kind: 'water', material: 'water', channel: 2, pos: [jx, FLOOR_Y + 0.14 + level2 * 0.9, jz], radius: 0.1, ripples: 1, g: 14, from: 2 });
  }
  out.push({ id: 'iv-ring', kind: 'band', material: 'glass', channel: 3, path: ring([0, FLOOR_Y + 0.2, 0], RIM_R + 0.06, 48, { flat: true }), closed: true, width: 0.08, twist: 0, g: 160, from: 3 });
  out.push(...slate('iv-s', [3.3, -0.9, -2.4], [{ text: 's⁺ = max(s, 0)', from: 2 }, { text: 's⁻ = max(−s, 0)', from: 2 }, { text: 'b = s⁺ + s⁻ = |s|', from: 2 }], { h: 0.24, from: 2, floorY: FLOOR_Y + 0.09 }));
  return out;
}, (l, end) => [
  lab('w', 'white: light to dark, s > 0', [-2.6, FLOOR_Y + 0.4, -2.6], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 9.2, 9.6) }),
  lab('b', 'black: dark to light, s < 0', [2.6, FLOOR_Y + 0.4, -2.6], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 9.2, 9.6) }),
  lab('one', `one polarity: ${V.RIM_RUNS.plus} pieces (the other ${V.RIM_RUNS.minus})`, [0, FLOOR_Y + 0.6, -3.0], { tone: 'ember', size: 'sm', alpha: win(l, 10.4, 11.0, 13.6, 14.0) }),
  lab('pool', `pooled: ${V.RIM_RUNS.pooled} closed ring, b = ${f2(V.RIM_POOL.pooled[0])} on all eight arcs`, [0, FLOOR_Y + 0.6, -3.0], { tone: 'gold', size: 'sm', alpha: win(l, 15.0, 15.6, 27.2, 28) }),
  lab('sign', 'white-to-gray and black-to-gray give the same b', [0, FLOOR_Y + 0.4, 2.5], { tone: 'light', size: 'xs', alpha: win(l, 18.8, 19.4, 27.2, 28) }),
  lab('brk', 'real cells carry no water, only a contrast size', [0, FLOOR_Y + 0.4, 3.0], { tone: 'dim', size: 'xs', alpha: win(l, 23.4, 24.0, 27.2, 28) }),
]);

// =============================================== completion ================================================================
const EDGE_Y = 1.2; const VEIN_X = [-2.6, -0.9, 0.7, 2.3];
const DEMO = [{ x: -3.0, l: 'white', r: 'black', tiltR: 0 }, { x: 0.0, l: 'white', r: null, tiltR: 0 }, { x: 3.0, l: 'white', r: 'white', tiltR: 30 }];
const POST = { white: '#ece6da', black: '#1f1d22' };
const complSet = set('cp', (l) => {
  const out = [floor('cp-floor'), { id: 'cp-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c22', pos: [0, (FLOOR_TOP + 2.4) / 2, -0.3], size: [8.8, 2.4 - FLOOR_TOP, 0.1], g: 220, k: 0.35 }];
  // the edge in pieces over dark veins, on a dark wall
  const pieces = [[-4.2, -2.85], [-2.35, -1.15], [-0.65, 0.45], [0.95, 2.05], [2.55, 4.2]];
  pieces.forEach(([a, b], i) => out.push({ id: `cp-frag${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#ece6da', pos: [(a + b) / 2, EDGE_Y, 0], size: [b - a, 0.22, 0.2], g: 50, to: 4 }));
  VEIN_X.forEach((x, i) => out.push({ id: `cp-vein${i}`, kind: 'bar', material: 'iron', channel: 1, tint: '#3a2a2a', a: [x - 0.1, EDGE_Y + 0.9, -0.15], b: [x + 0.1, EDGE_Y - 0.9, -0.15], thick: 0.07, g: 30 }));
  pieces.slice(0, -1).forEach(([, b], i) => {
    const c = pieces[i + 1][0]; const sag = 0.08;
    out.push({ id: `cp-rope${i}`, kind: 'tubes', smooth: SMOOTH_ROPE, material: 'thread', channel: 2, paths: [[[b, EDGE_Y, 0.12], [(b + c) / 2, EDGE_Y - sag, 0.14], [c, EDGE_Y, 0.12]]], thick: 0.035, g: 40, from: 1, to: 4 });
  });
  out.push({ id: 'cp-whole', kind: 'slab', material: 'stone', channel: 1, tint: '#ece6da', pos: [0, EDGE_Y, 0], size: [8.4, 0.22, 0.2], g: 200, from: 4 });
  // three demonstrations on a pale bank: posts facing each other across a gap
  out.push({ id: 'cp-bank', kind: 'slab', material: 'stone', channel: 1, tint: '#8f887c', pos: [0, -1.62, -0.1], size: [8.8, 0.9, 0.1], g: 120, from: 2 });
  DEMO.forEach((d, i) => {
    const y = -1.4; const xl = d.x - 0.9; const xr = d.x + 0.9;
    out.push({ id: `cp-pl${i}`, kind: 'bar', material: 'stone', channel: 1, tint: POST[d.l], a: [xl - 0.5, y, 0], b: [xl, y, 0], thick: 0.09, g: 24, from: 2 });
    if (d.r) {
      const t = d.tiltR * DEG;
      out.push({ id: `cp-pr${i}`, kind: 'bar', material: 'stone', channel: 1, tint: POST[d.r], a: [xr, y, 0], b: [xr + 0.5 * Math.cos(t), y + 0.5 * Math.sin(t), 0], thick: 0.09, g: 24, from: 2 });
    }
    const r = i === 0 ? V.ROPES.mixed : i === 1 ? V.ROPES.lone : V.ROPES.tilted;
    if (r.holds) out.push({ id: `cp-dr${i}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[xl, y, 0.05], [d.x, y - 0.06, 0.07], [xr, y, 0.05]]], thick: 0.03, g: 70, from: 2 });
  });
  out.push({ id: 'cp-frost', kind: 'cloud', material: 'ice', body: false, g: 360, k: 0.8, from: 3, to: 4, points: (j) => { const a = ((j * 0.618034) % 1) * Math.PI * 2; const r = 0.15 + ((j * 0.7548777) % 1) * 1.1; return [DEMO[1].x - 0.9 + r * Math.cos(a), -1.4 + r * Math.sin(a) * 0.7, 0.05]; } });
  return out;
}, (l, end) => {
  const sum = (r) => `${f2(r.poles[0])} + ${f2(r.poles[1])} = ${f2(r.sum)}`;
  return [
    lab('veins', 'veins and the blind spot cut the edge', [0, EDGE_Y + 1.1, 0], { tone: 'dim', size: 'xs', alpha: win(l, 1.6, 2.2, 4.8, 5.2) }),
    lab('in', 'ropes only between facing pieces: inward', [DEMO[0].x, -0.25, 0.3], { tone: 'thread', size: 'sm', alpha: win(l, 6.2, 6.8, 9.0, 9.4) }),
    lab('d0', `white–black: ${sum(V.ROPES.mixed)} > 1.5, holds`, [DEMO[0].x, -0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.0, 13.2, 13.6) }),
    lab('d2', `tilted 30°: ${sum(V.ROPES.tilted)}, no rope`, [DEMO[2].x, -2.15, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 13.8, 14.4, 17.4, 17.8) }),
    lab('d1', `one post: ${sum(V.ROPES.lone)}, no rope\noutward, every speck would send lines`, [DEMO[1].x, -0.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 21.4, 21.8) }),
    lab('whole', 'the completed edge: built pieces look as real as signalled ones', [0, EDGE_Y + 1.1, 0], { tone: 'gold', size: 'sm', alpha: end(23.0) }),
    lab('brk', 'nobody strings it: cells with two-sided fields do', [0, -2.35, 0.6], { tone: 'dim', size: 'xs', alpha: end(23.6) }),
  ];
});

// =============================================== filling-in ================================================================
const KC = [-2.7, 0.9, -0.2]; const KCELL = 0.09; const KN = V.KAN.plain.n;
const WELL_X = (i) => -2.85 + i * 0.3; const WELL_Y = -1.85; const WELL_H = 1.05;
const sLevel = (S) => (S + 6) / 28;
const lineAt = (l) => (l < 28.6 ? V.LINE.walled : l < 30.8 ? V.LINE.open : V.LINE.leaky);
const KS = 7 * KCELL; const KR = 4 * KCELL;
const fillSet = set('fi', (l) => {
  const k = V.KAN.plain;
  const out = [floor('fi-floor'), ...standPaper('fi-paper', [KC[0], KC[1], KC[2] - 0.05], [KN * KCELL + 0.2, KN * KCELL + 0.2])];
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], i) => out.push(...pacman(`fi-pac${i}`, [KC[0] + sx * KS, KC[1] + sy * KS, KC[2]], KR, [-sx, -sy])));
  const sq = [[-KS, -KS], [KS, -KS], [KS, KS], [-KS, KS]];
  sq.forEach(([x0, y0], i) => { const [x1, y1] = sq[(i + 1) % 4]; out.push({ id: `fi-wax${i}`, kind: 'bar', material: 'wax', channel: 2, a: [KC[0] + x0, KC[1] + y0, KC[2] + 0.1], b: [KC[0] + x1, KC[1] + y1, KC[2] + 0.1], thick: 0.012, g: 24 }); });
  out.push(fieldGrains('fi-ink', k.S, KN, KC, KCELL, { material: 'ink', base: k.outsideMean - 0.6, scale: 1, g: 1100, cells: [...k.inside, ...k.outside], lift: 0.12 }));
  out.push(...slate('fi-s', [1.75, 1.15, -0.3], [
    { text: 'dSᵢ/dt = −D Sᵢ + Σⱼ Pᵢⱼ(Sⱼ − Sᵢ) + Xᵢ', from: 0 },
    { text: '1:  0 = −D Sᵢ + Σⱼ Pᵢⱼ(Sⱼ − Sᵢ) + Xᵢ', from: 1 },
    { text: '2:  0 = −D ΣSᵢ + ΣΣ Pᵢⱼ(Sⱼ − Sᵢ) + ΣXᵢ', from: 2 },
    { text: '3:  Pᵢⱼ(Sⱼ − Sᵢ) + Pⱼᵢ(Sᵢ − Sⱼ) = 0', from: 3 },
    { text: '4:  mean S = ΣX / (D·N)', from: 4 },
  ], { h: 0.2, gap: 1.6 }));
  const L = lineAt(l);
  for (let i = 0; i < 20; i += 1) out.push(...inkWell(`fi-w${i}`, WELL_X(i), WELL_Y, WELL_H, sLevel(L.S[i]), { from: 5 }));
  out.push({ id: 'fi-wall', kind: 'bar', material: 'wax', channel: 1, a: [(WELL_X(9) + WELL_X(10)) / 2, WELL_Y, 0.2], b: [(WELL_X(9) + WELL_X(10)) / 2, WELL_Y + WELL_H + 0.2, 0.2], thick: 0.04, g: 30, from: 5, alpha: l < 28.6 ? 1 : l < 30.8 ? 0 : 0.45 });
  return out;
}, (l, end) => {
  const L = lineAt(l); const kind = l < 28.6 ? 'walled' : l < 30.8 ? 'open' : 'leaky';
  return [
    lab('src', 'sources X: bright contours just inside the mouths', [KC[0], KC[1] + 1.85, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.6, 5.0) }),
    lab('kan', `inside ${f2(V.KAN.plain.insideMean)} · outside ${f2(V.KAN.plain.outsideMean)}: the square fills brighter`, [KC[0], KC[1] - 1.85, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 2.0, 2.6, 4.8, 5.2) }),
    lab('terms', 'decay · flow from neighbours · source; P = δ / (1 + ε(zᵢ + zⱼ))', [1.75, 2.35, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.6) }),
    lab('rev', `reverse contrast: ${f3(V.KAN.reverse.contrast)}: recognised, not seen`, [KC[0], KC[1] - 2.15, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 2.8, 3.4, 4.8, 5.2) }),
    lab('wells', `20 cells · δ = 1, D = 0.01 · sources 1, 1 inside, −0.5 outside`, [3.0, -2.15, 0.6], { tone: 'dim', size: 'xs', alpha: end(24.8) }),
    lab('in', `${kind}: inside ${f3(L.inside.mean)}${kind === 'walled' ? ` (${f2(L.inside.min)} to ${f2(L.inside.max)})` : ''} · outside ${f3(L.outside.mean)}`, [0.0, -0.5, 0.4], { tone: kind === 'walled' ? 'gold' : 'light', size: 'sm', alpha: end(25.4) }),
    lab('pred', `predicted 2 / (0.01 × 10) = ${f3(L.predicted.inside)}`, [1.75, 0.0, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 25.0, 25.6, 28.4, 28.8) }),
    lab('brk', 'neurons move no ink; the wax is computed by other cells', [KC[0], KC[1] + 1.85, 0.2], { tone: 'dim', size: 'xs', alpha: end(32.8) }),
  ];
});

// =============================================== banks and flood ===========================================================
const PLAIN = '#3d5a35';
const LEVEE = [[-2.0, -1.0, 4.0, 0.12], [-2.0, 1.0, 4.0, 0.12], [-4.0, 0, 0.12, 2.0], [0.0, 0, 0.12, 2.0]];
const banksSet = set('bf', (l) => {
  const thick = 1 + 0.6 * win(l, 19.0, 21.0);
  const out = [floor('bf-floor', { size: [13, 0.06, 7] }), { id: 'bf-plain', kind: 'slab', material: 'stone', channel: 1, tint: PLAIN, pos: [-1.6, FLOOR_Y + 0.05, 0], size: [6.4, 0.05, 4.2], g: 160, k: 0.5 }];
  LEVEE.forEach(([cx, cz, w, d], i) => out.push({ id: `bf-lev${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#9a9286', pos: [cx, FLOOR_Y + 0.14 * thick, cz], size: [w + (w > 1 ? 0.12 : 0), 0.22 * thick, d + (d > 1 ? 0.12 : 0)], g: 50 }));
  // a broken levee to the right: water escapes there (the open case)
  out.push({ id: 'bf-stub', kind: 'slab', material: 'stone', channel: 1, tint: '#6b655c', pos: [1.6, FLOOR_Y + 0.1, -0.6], size: [0.12, 0.12, 0.8], g: 20, alpha: 1 - win(l, 19.0, 21.0) });
  [-3.1, -2.0, -0.9].forEach((x, i) => out.push({ id: `bf-water${i}`, kind: 'water', material: 'water', channel: 2, tint: '#58b4e6', pos: [x, FLOOR_Y + 0.2, 0], radius: 0.9, ripples: 2, g: 90, from: 1 }));
  out.push({ id: 'bf-flood', kind: 'cloud', material: 'water', body: false, g: 500, k: 0.9, from: 1, points: (j) => { const u = ((j * 0.618034) % 1); const v = ((j * 0.7548777) % 1); return [-3.9 + 3.8 * u, FLOOR_Y + 0.12, -0.9 + 1.8 * v]; } });
  out.push({ id: 'bf-spill', kind: 'cloud', material: 'water', body: false, g: 300, k: 0.7, from: 1, to: 2, points: (j) => { const u = ((j * 0.618034) % 1); const v = ((j * 0.7548777) % 1); return [0.2 + 2.6 * u, FLOOR_Y + 0.1, -1.4 + 1.6 * v * (1 - 0.5 * u)]; } });
  out.push(...slate('bf-t', [3.9, -0.2, -2.2], [
    { text: 'boundary    surface' },
    { text: 'inward      outward' },
    { text: 'oriented    unoriented' },
    { text: 'sign-blind  sign-sensitive' },
  ], { h: 0.22, gap: 1.7, floorY: FLOOR_Y + 0.075 }));
  return out;
}, (l, end) => [
  lab('w', `walled: inside ${f3(V.LINE.walled.inside.mean)}, outside ${f3(V.LINE.walled.outside.mean)}`, [-2.0, FLOOR_Y + 0.8, 1.8], { tone: 'gold', size: 'sm', alpha: win(l, 10.0, 10.6, 27.2, 28) }),
  lab('o', `no levee: inside ${f3(V.LINE.open.inside.mean)}, outside ${f3(V.LINE.open.outside.mean)}`, [1.8, FLOOR_Y + 0.8, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 18.0, 18.4) }),
  lab('tx', `one polarity on a checkerboard: ${V.RIM_RUNS.plus} broken pieces`, [-1.6, FLOOR_Y + 0.8, -2.6], { tone: 'ember', size: 'xs', alpha: win(l, 14.0, 14.6, 18.0, 18.4) }),
  lab('fb', 'feedback: levees that held water thicken, useless ones sink', [-1.6, FLOOR_Y + 0.8, -2.6], { tone: 'light', size: 'xs', alpha: win(l, 19.0, 19.6, 27.2, 28) }),
  lab('brk', 'no engineer: filled surfaces signal back to their boundaries', [3.9, -1.45, -2.0], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

// =============================================== neon ======================================================================
const NC = [0, FLOOR_Y + 0.1, 0]; const NCELL = 0.17; const NNe = V.NEON.strong.n; const NS = 6 * NCELL;
const neonSet = set('ne', (l) => {
  const out = [floor('ne-floor', { size: [13, 0.06, 7] }), { id: 'ne-paper', kind: 'slab', material: 'chalk', channel: 1, tint: '#fffaf0', pos: [0, FLOOR_Y + 0.06, 0], size: [NNe * NCELL, 0.004, NNe * NCELL], g: 200, k: 0.5 }];
  const half = (NNe * NCELL) / 2; const y = FLOOR_Y + 0.14;
  const weak = l >= 17.6;
  for (const [ax, az, nm] of [[1, 0, 'E'], [-1, 0, 'W'], [0, 1, 'S'], [0, -1, 'N']]) {
    out.push({ id: `ne-blue${nm}`, kind: 'bar', material: 'glass', channel: 2, tint: '#3d7bff', a: [0, y, 0], b: [ax * NS, y, az * NS], thick: 0.05, g: 40 });
    out.push({ id: `ne-black${nm}`, kind: 'bar', material: 'iron', channel: 2, tint: weak ? '#8a8790' : '#151418', a: [ax * NS, y, az * NS], b: [ax * half, y, az * half], thick: 0.055, g: 50 });
  }
  out.push(fieldGrains('ne-ink', V.NEON.strong.S, NNe, [0, FLOOR_Y + 0.1, 0], NCELL, { material: 'water', base: 0.5, g: 900, cells: V.NEON.strong.circle, flat: true, lift: 0.06, from: 1, to: 2 }));
  out.push({ id: 'ne-pool', kind: 'water', material: 'water', channel: 2, tint: '#4d7dff', pos: [0, FLOOR_Y + 0.12, 0], radius: NS - 0.06, ripples: 1, g: 160, from: 1, to: 2 });
  out.push({ id: 'ne-rim', kind: 'band', material: 'glass', channel: 3, path: ring([0, FLOOR_Y + 0.16, 0], NS + 0.03, 48, { flat: true }), closed: true, width: 0.05, twist: 0, g: 140, from: 1 });
  return out;
}, (l, end) => [
  lab('gap', `end gaps: blue boundary ${f2(V.NEON_GAP.red)} after competition (black ${f2(V.NEON_GAP.black)})`, [-1.6, FLOOR_Y + 0.5, -1.9], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 17.2, 17.6) }),
  lab('lvl', `blue inside the circle: ${f2(V.NEON.strong.circleMean)}`, [1.6, FLOOR_Y + 0.5, -2.7], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 17.2, 17.6) }),
  lab('weak', `black 0.50 < ${f2(V.NEON_GAP.threshold)}: no gap · blue inside ${f2(V.NEON.weak.circleMean)}`, [1.6, FLOOR_Y + 0.5, -2.7], { tone: 'ember', size: 'xs', alpha: win(l, 18.4, 19.0, 25.2, 26) }),
  lab('brk', 'no crack: a stronger signal inhibits a weaker one', [-1.6, FLOOR_Y + 0.5, 1.6], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 17.2, 17.6) }),
  lab('props', 'outward · unoriented · colour-sensitive', [-1.6, FLOOR_Y + 0.5, 1.6], { tone: 'light', size: 'sm', alpha: end(22.0) }),
]);

// =============================================== depth webs ================================================================
const DC = [-2.8, 0.1, 0]; const TRAYS = 5; const TRAY_Y = (k) => -1.55 + (TRAYS - k) * 0.45; // tray 0 (coarsest) highest
const TX = 1.6; const TRAY_R = 1.5;
const websSet = set('dw', (l) => {
  const out = [floor('dw-floor')];
  out.push(...standPaper('dw-paper', [DC[0], DC[1], -0.3], [2.6, 2.6], { tint: '#2a2830' }));
  out.push({ id: 'dw-shade', kind: 'cloud', material: 'light', body: false, g: 1200, k: 1.0, points: (j) => {
    // a shaded disk: grain density follows L(r) = sqrt(1 - r^2)
    let u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const w = (j * 0.5698403) % 1;
    const r = Math.sqrt(u); if (w > Math.sqrt(Math.max(0, 1 - r * r))) u = u * 0.25; const rr = Math.sqrt(u) * 1.1; const a = v * Math.PI * 2;
    return [DC[0] + rr * Math.cos(a), DC[1] + rr * Math.sin(a), -0.2];
  } });
  for (let k = 0; k < TRAYS; k += 1) {
    out.push({ id: `dw-tray${k}`, kind: 'slab', material: 'glass', channel: 3, pos: [TX, TRAY_Y(k), 0], size: [2 * TRAY_R + 0.2, 0.04, 2 * TRAY_R + 0.2], g: 50, k: 0.4, to: 3 });
    const step = 0.6 / (k + 1);
    out.push({ id: `dw-mesh${k}`, kind: 'grid', material: 'iron', channel: 1, pos: [TX, TRAY_Y(k) + 0.03, 0], rot: [-Math.PI / 2, 0, 0], xs: Array.from({ length: Math.round(3 / step) + 1 }, (_, i) => -1.5 + i * step), ys: Array.from({ length: Math.round(3 / step) + 1 }, (_, i) => -1.5 + i * step), z: 0, thick: 0.006, g: 40, to: 3 });
  }
  // honey: on tray k, the radii captured by scale k (grains at that tray's height)
  out.push({ id: 'dw-honey', kind: 'cloud', material: 'honey', body: false, g: 1300, k: 1.0, from: 1, to: 3, points: (j) => {
    const i = Math.floor(((j * 0.618034) % 1) * V.WEBS.r.length); const r = V.WEBS.r[i] * TRAY_R; const a = ((j * 0.7548777) % 1) * Math.PI * 2; const k = V.WEBS.tray[i];
    return [TX + r * Math.cos(a), TRAY_Y(k) + 0.06, r * Math.sin(a)];
  } });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => out.push({ id: `dw-rod${i}`, kind: 'bar', material: 'brass', channel: 1, a: [TX + sx * (TRAY_R + 0.04), TRAY_Y(TRAYS - 1), sz * (TRAY_R + 0.04)], b: [TX + sx * (TRAY_R + 0.04), TRAY_Y(0) + 0.12, sz * (TRAY_R + 0.04)], thick: 0.03, g: 20, to: 3 }));
  out.push({ id: 'dw-plinth', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [TX, TRAY_Y(TRAYS - 1) - 0.55, 0], size: [2 * TRAY_R + 0.4, 1.06, 2 * TRAY_R + 0.4], g: 160 });
  out.push({ id: 'dw-dome', kind: 'lens', material: 'glass', channel: 3, tint: '#f0a530', pos: [TX, TRAY_Y(TRAYS - 1), 0], rot: [-Math.PI / 2, 0, 0], radius: TRAY_R, thick: TRAY_Y(0) - TRAY_Y(TRAYS - 1), g: 300, from: 2, to: 3 });
  out.push({ id: 'dw-flat-tray', kind: 'slab', material: 'glass', channel: 3, pos: [TX, TRAY_Y(4), 0], size: [2 * TRAY_R + 0.2, 0.04, 2 * TRAY_R + 0.2], g: 60, from: 3 });
  out.push({ id: 'dw-flat', kind: 'water', material: 'honey', channel: 2, pos: [TX, TRAY_Y(4) + 0.04 + V.WEBS.flat * 0.5, 0], radius: TRAY_R, ripples: 1, g: 200, from: 3 });
  return out;
}, (l, end) => [
  lab('pic', 'a flat drawing: light centre, dark rim', [DC[0], DC[1] + 1.65, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.4, 4.8) }),
  lab('scales', `scales ${V.WEBS.scales.join(', ')}: coarse highest`, [TX + 2.0, TRAY_Y(0) + 0.3, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.2, 5.8, 17.8, 18.2) }),
  lab('cap', 'gray is captured only where its scale formed a web', [TX, -2.25, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 17.8, 18.2) }),
  lab('dome', 'the trays together: a dome', [TX, TRAY_Y(0) + 0.8, 0], { tone: 'gold', size: 'sm', alpha: win(l, 14.8, 15.4, 17.8, 18.2) }),
  lab('flat', `only the outer rim: flat at ${f3(V.WEBS.flat)}`, [TX, TRAY_Y(4) + 0.9, 0], { tone: 'ember', size: 'sm', alpha: win(l, 18.8, 19.4, 25.6, 26.2) }),
  lab('brk', 'capture by aligned boundaries, not gravity; the depth is perceived', [TX, -2.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => {
  const k = V.KAN.plain;
  return [
    floor('cd-floor'),
    ...standPaper('cd-paper', [0, 0.7, -0.4], [KN * KCELL + 0.2, KN * KCELL + 0.2]),
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], i) => pacman(`cd-pac${i}`, [sx * KS, 0.7 + sy * KS, -0.35], KR, [-sx, -sy])),
    fieldGrains('cd-glow', k.S, KN, [0, 0.7, -0.35], KCELL, { material: 'light', base: k.outsideMean, g: 600, cells: k.inside, lift: 0.12 }),
    { id: 'cd-ground', kind: 'cloud', material: 'salt', body: false, g: 380, k: 1.2, points: cloudOf(figure([-2.2, FLOOR_Y, 1.0], 1.0, 380, 3)) },
    { id: 'cd-figure', kind: 'cloud', material: 'sand', body: false, g: 380, k: 1.2, points: cloudOf(figure([2.2, FLOOR_Y, 1.0], 0.95, 380, 11)) },
  ];
}, (l, end) => [
  lab('f', 'Figure', [2.2, -0.6, 1.0], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('g', 'Ground', [-2.2, -0.55, 1.0], { tone: 'light', size: 'xs', alpha: end(1.2) }),
]);

export const SETS = Object.freeze({ ehrenstein: ehrSet, amodal: amodalSet, invisible: invSet, completion: complSet, 'filling-in': fillSet, 'banks-and-flood': banksSet, neon: neonSet, 'depth-webs': websSet, coda: codaSet });
export { clamp, strike, f1 };
