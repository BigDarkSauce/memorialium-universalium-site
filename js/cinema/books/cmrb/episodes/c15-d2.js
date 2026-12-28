/**
 * Film c15, deep dive 2: "Venetian blind, the 3D Cornsweet effect and random dots" (plan: coverage/s4.json c15d2, clusters
 * ch11.I, J). It branches from the scene "chalk-line". The plan's scene venetian-blind is filmed in two: Panum's limiting case
 * with dichoptic masking, then the blind itself.
 *   panum-masking  beads on threads with a weighing pan: equals stay (Panum), 2 against 1 wins (dichoptic masking) (ch11.I)
 *   venetian-blind two blinds of periods 3 and 2 meet every 6; bias removes three matches; stepped glass slats (ch11.I)
 *   3d-craik       pollen on two sheets by Julesz's recipe; threads from both eyes lift the hidden square (ch11.J)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, cam, S3, shot, phonedAt, threads, lanternOn, slateOn, block, rod, easel, FT } from './c15-kit.js';
import { grid, control } from './c15-rigor.js';
import { matchLattice, survivors, obligate, venetianBlind, filterNetwork } from '../../../../core/cmrb/stereo.js';
import { rds, matchRow, depthStage } from '../../../../core/cmrb/c15-depth.js';
import * as V from './c15-values.js';

const { f1, f2 } = V;

/**
 * Dichoptic masking [ours toy]: a high-contrast left edge at xL and a low-contrast right edge at xR = xL − 1 do not fuse (the
 * obligate cell is silent); their monocular copies, added to five planes, coincide only on the near plane (strength 2), and
 * the filter keeps every copy no stronger competitor shares a line of sight with.
 */
export function masking(xL = 0, { L = 1, R = 0.2 } = {}) {
  const xR = xL - 1; const fused = obligate(L, R).x > 0; const bs = [];
  for (const d of [-2, -1, 0, 1, 2]) {
    const a = xL - d / 2; const b = xR + d / 2;
    if (Math.abs(a - b) < 1e-9) bs.push({ d, x: a, strength: 2, lL: xL, lR: xR });
    else { bs.push({ d, x: a, strength: 1, lL: xL, lR: a - d / 2 }); bs.push({ d, x: b, strength: 1, lL: b + d / 2, lR: xR }); }
  }
  const kept = bs.map((m) => !bs.some((o) => o !== m && o.strength > m.strength && (o.lL === m.lL || o.lR === m.lR)));
  return { fused, boundaries: bs.map((b, k) => ({ ...b, kept: kept[k] })) };
}
const MASK = masking();
const MASK_WIN = MASK.boundaries.filter((b) => b.kept);

export const PLAY = Object.freeze({
  id: 'c15d2',
  title: 'Venetian blind, the 3D Cornsweet effect and random dots',
  scenes: [
    {
      id: 'panum-masking', dur: 30, title: 'Beads, threads and a weighing pan',
      beats: [
        { at: 0.4, say: 'Panum\'s limiting case, 1858: one bar to the left eye, two to the right.' },
        { at: 4.8, say: 'The left bar fuses with both: one bead near, one far, on one thread.' },
        { at: 9.2, say: 'They weigh the same, so neither wipes the other: both are seen.' },
        { at: 13.6, say: 'Unique-matching models (Marr and Poggio 1976) cannot allow that. Now dichoptic masking.' },
        { at: 18.0, say: `High contrast left, low right: the obligate cell gives ${f2(obligate(1, 0.2).x)}. No fusion.` },
        { at: 22.4, say: `Their copies meet on the near plane: ${MASK_WIN[0].strength} against 1. That copy wins.` },
        { at: 26.8, say: 'Only verticals are inhibited; horizontals close the frame. The high contrast is seen.' },
      ],
      camera: phonedAt([cam(0, [0.6, 1.2, 9.2], [0.6, 0.2, 0], 10), cam(15, [0.2, 1.4, 9.0], [0.4, 0.2, 0], 10), cam(30, [0.6, 1.2, 9.4], [0.6, 0.3, 0], 10)], [[0, [0.9, 0.3, 0.1], 7.6], [18.6, [0.2, 2.4, -0.22], 5], [22.4, [0.9, 0.3, 0.1], 7.6]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy: strengths count coincident inputs (summation only)', up: 0.86 },
    },
    {
      id: 'venetian-blind', dur: 30, title: 'Two blinds meet every sixth unit',
      beats: [
        { at: 0.4, say: 'Venetian blind (Howard and Rogers 1995): four bars left, six right.' },
        { at: 4.8, say: `Periods 3 and 2: ratio ${f1(V.VB.periodRatio)}, so 2·3 = 3·2 = 6.` },
        { at: 9.2, say: 'Every second left bar meets every third right bar: those fuse at fixation.' },
        { at: 13.6, say: `Fixation-plane bias wipes ${V.VB.removed.length} far-flung pairings on their lines of sight.` },
        { at: 18.0, say: `${V.VB.kept.length} pairings survive: fixation, near, far, and again.` },
        { at: 22.4, say: 'So the bars rise in ramps of three, then step back down.' },
        { at: 26.8, say: 'Real strength adds bias and feedback too; the pan shows summation only.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.6, 9.4], [0, 0.2, 0], 10), cam(15, [0.6, 2.0, 9.0], [0.2, 0.0, 0], 10), cam(30, [1.6, 1.4, 9.2], [0.2, -0.2, 0], 10)], [[0, [-0.4, 0.6, 0], 8.4], [23, [0.6, -0.6, 0.2], 6]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'our geometry: left bars at 0, 3, 6, 9 · right at 0, 2, ..., 10 · |d| ≤ 2', up: 0.86 },
    },
    {
      id: '3d-craik', dur: 32, title: 'Pollen lifted by an invisible plate',
      beats: [
        { at: 0.4, say: 'Julesz\'s recipe: strew random dots on a sheet.' },
        { at: 4.8, say: `Lift a square, slide it two dots on the second sheet: ${V.RDS.moved} dots moved.` },
        { at: 9.2, say: `Copy the rest (${V.RDS.copied}), and refill the uncovered strip (${V.RDS.refilled}).` },
        { at: 13.6, say: 'Either sheet alone shows nothing: no edge, no square.' },
        { at: 18.0, say: 'Matched along lines of sight, the square rises: dense stereograms (Fang and Grossberg 2009).' },
        { at: 22.4, say: 'In the Cornsweet display, the right brightnesses fill in at the very near plane.' },
        { at: 26.8, say: 'Sparse dots: the square is completed in V2 and looks opaque.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.0], [0, 0.4, 0], 10), cam(16, [0.0, 1.4, 8.8], [0, 0.4, 0], 10), cam(32, [1.8, 2.6, 8.4], [0.6, 0.0, 0], 10)], [[0, [0, 1, 0], 7.8], [18.4, [0, -0.5, 0.7], 4], [26.8, [0, 1, 0], 7.8]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'our stereogram: 32 × 16 dots, square slid 2; our matcher, window 7', right: 0.1, up: 0.3 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 11; on Wikipedia, random dot stereogram (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Random_dot_stereogram',
  note: 'Our own words and drawings. The bead strengths, the blind geometry, the stereogram and its matcher are our toys, computed by js/core/cmrb/stereo.js and c15-depth.js.',
});

// =============================================== panum-masking ==============================================================
const GX = (x) => 0.2 + 1.4 * x; const GY = (d) => 0.3 + 0.8 * d;
const PAN = [3.6, 0.6, 0.45]; // the pan stands in front of the board
function pan(p, tilt) {
  const L = 0.8; const Z = PAN[2]; const a = [PAN[0] - L * Math.cos(tilt), PAN[1] - L * Math.sin(tilt), Z]; const b = [PAN[0] + L * Math.cos(tilt), PAN[1] + L * Math.sin(tilt), Z];
  return [
    { id: `${p}-post`, kind: 'bar', material: 'brass', channel: 1, a: [PAN[0], FLOOR_Y, Z], b: PAN, thick: 0.05, g: 30 },
    { id: `${p}-beam`, kind: 'bar', material: 'brass', channel: 1, a, b, thick: 0.04, g: 30 },
    { id: `${p}-bl`, kind: 'bowl', material: 'brass', channel: 1, pos: [a[0], a[1] - 0.35, Z], radius: 0.3, depth: 0.16, g: 70 },
    { id: `${p}-br`, kind: 'bowl', material: 'brass', channel: 1, pos: [b[0], b[1] - 0.35, Z], radius: 0.3, depth: 0.16, g: 70 },
    { id: `${p}-sl`, kind: 'bar', material: 'brass', channel: 1, a, b: [a[0], a[1] - 0.35 - 0.15, Z], thick: 0.015, g: 8 },
    { id: `${p}-sr`, kind: 'bar', material: 'brass', channel: 1, a: b, b: [b[0], b[1] - 0.35 - 0.15, Z], thick: 0.015, g: 8 },
  ];
}
const PANUM = matchLattice([0], [-1, 1]);
const panum = set('pm', (l) => {
  const masked = l >= 13.8;
  // a dark board standing on the floor: the threads lie on its face, the derivation slate stands on its top edge
  const out = [floor('pm-floor'), block('pm-back', 0.2, -0.22, 2.0, 5.8, 0.12, { tint: '#1f1d22' })];
  if (!masked) {
    out.push(threads('pm-lt', [[[GX(1.0), GY(-2), 0], [GX(-1.0), GY(2), 0]]], { tint: '#9fd7f0', to: 3 }));
    out.push(threads('pm-rt', [[[GX(-2.0), GY(-2), 0], [GX(0), GY(2), 0]], [[GX(0), GY(-2), 0], [GX(2.0), GY(2), 0]]], { tint: '#f0c38a', to: 3 }));
    out.push({ id: 'pm-beads', kind: 'spheres', material: 'glass', channel: 2, radius: 0.16, points: PANUM.map((m) => [GX(m.x), GY(m.d), 0.1]), g: 60, from: 1, to: 3 });
    out.push(...pan('pm-pan', 0));
    out.push({ ...txt('2 · 2', [PAN[0], PAN[1] + 0.35, PAN[2] + 0.2], { h: 0.2, ink: 'gold', from: 2, to: 3 }), id: 'pm-w' });
  } else {
    // dichoptic masking: the copies on five planes, the coincident near copy heavier
    out.push(...MASK.boundaries.map((b, k) => ({ id: `pm-c${k}`, kind: 'spheres', material: 'glass', channel: 2, radius: 0.09 + 0.07 * b.strength, points: [[GX(b.x), GY(b.d), 0.1]], g: 40, alpha: l >= 22.6 && !b.kept ? 0.15 : 1, from: 3 })));
    out.push(threads('pm-lt2', [[[GX(1.0), GY(-2), 0], [GX(-1.0), GY(2), 0]]], { tint: '#9fd7f0', from: 3 }));
    out.push(threads('pm-rt2', [[[GX(-2.0), GY(-2), 0], [GX(0), GY(2), 0]]], { tint: '#f0c38a', from: 3 }));
    out.push(...pan('pm-pan2', l >= 22.6 ? -0.25 * ease((l - 22.6) / 1.2) : 0));
    out.push({ ...txt('2 · 1', [PAN[0], PAN[1] + 0.4, PAN[2] + 0.2], { h: 0.2, ink: 'gold', from: 5 }), id: 'pm-w2' });
    out.push(...slateOn('pm-sl', [0.2, 2.0 + (2 * 0.14 * 1.6 + 0.35) / 2, -0.22], [`obligate(1, 0.2) = ${f2(obligate(1, 0.2).x)}: no binocular match`, `near plane: copies coincide, strength ${MASK_WIN[0].strength}`], { h: 0.14, from: 4, froms: [4, 5], w: 4.6, stand: false }));
  }
  out.push({ ...txt('near', [-2.6, GY(1.5), 0.1], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'pm-n' });
  out.push({ ...txt('far', [-2.6, GY(-1.5), 0.1], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'pm-f' });
  return out;
}, (l, end) => [
  lab('eq', 'equal beads on one thread: both stay (McKee and colleagues 1995: the bar masks both)', [0.2, GY(-2.2), 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('hc', 'left: high contrast · right: low contrast, not aligned', [0.2, GY(-2.2), 0.4], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('hz', 'horizontals are never inhibited: one closed frame on the near plane; V4 fills the high contrast', [0.2, GY(-2.2), 0.4], { tone: 'gold', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: real strengths come from summation, bias and feedback together; the pan shows summation only', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

// =============================================== venetian-blind =============================================================
const VX = (x) => -2.6 + 0.52 * x; const TOPL = 2.3; const TOPR = 1.0; const RAMP_Y = -0.9;
const blind = set('vb', (l) => {
  // an iron frame on the floor: two posts and two rails the slats of each eye hang from
  const fx = [VX(0) - 0.4, VX(10) + 0.35];
  const out = [floor('vb-floor'), ...fx.map((x, i) => ({ id: `vb-frame-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, 0], b: [x, TOPL + 0.33, 0], thick: 0.045, g: 30 })),
    ...fx.map((x, i) => ({ id: `vb-frame-foot${'LR'[i]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FT + 0.02, 0], size: [0.3, 0.04, 0.5], g: 14 })),
    ...[TOPL, TOPR].map((y, i) => ({ id: `vb-frame-rail${i}`, kind: 'bar', material: 'iron', channel: 1, a: [fx[0] + 0.05, y + 0.28, 0], b: [fx[1] - 0.05, y + 0.28, 0], thick: 0.03, g: 40 }))];
  [0, 3, 6, 9].forEach((x, i) => out.push({ id: `vb-l${i}`, kind: 'slab', material: 'glass', channel: 1, tint: '#9fd7f0', pos: [VX(x), TOPL, 0], size: [0.1, 0.5, 0.1], g: 30 }));
  [0, 2, 4, 6, 8, 10].forEach((x, i) => out.push({ id: `vb-r${i}`, kind: 'slab', material: 'glass', channel: 1, tint: '#f0c38a', pos: [VX(x), TOPR, 0], size: [0.1, 0.5, 0.1], g: 30 }));
  out.push({ ...txt('left eye', [VX(-1.6), TOPL, 0], { h: 0.18, ink: 'gold', font: 'serif', align: 'right' }), id: 'vb-tl' });
  out.push({ ...txt('right eye', [VX(-1.6), TOPR, 0], { h: 0.18, ink: 'gold', font: 'serif', align: 'right' }), id: 'vb-tr' });
  const fix = V.VB.kept.filter((m) => m.d === 0);
  out.push(threads('vb-fix', fix.map((m) => [[VX(m.xL), TOPL - 0.26, 0.05], [VX(m.xR), TOPR + 0.26, 0.05]]), { tint: '#ffd36b', from: 2, thick: 0.02 }));
  out.push(threads('vb-gone', V.VB.removed.map((m) => [[VX(m.xL), TOPL - 0.26, 0.05], [VX(m.xR), TOPR + 0.26, 0.05]]), { tint: '#b8592e', from: 3, to: 4 }));
  const others = V.VB.kept.filter((m) => m.d !== 0);
  out.push(threads('vb-kept', others.map((m) => [[VX(m.xL), TOPL - 0.26, 0.05], [VX(m.xR), TOPR + 0.26, 0.05]]), { tint: '#7fe0cf', from: 4 }));
  // each stepped pane stands on an iron rod from the floor
  V.VB.nearest.forEach((m, i) => { const c = [VX(m.xR), RAMP_Y + 0.45 * m.d, 0.3 - 0.35 * m.d]; out.push({ id: `vb-p${i}-pane`, kind: 'slab', material: 'glass', channel: 2, pos: c, size: [0.9, 0.6, 0.05], g: 90, from: 5 }, ...rod(`vb-p${i}-stand`, [c[0], c[1] - 0.3, c[2]], { from: 5 })); });
  out.push(...slateOn('vb-sl', [2.6, 0.2, -0.6], [`pₗ/pᵣ = ${f1(V.VB.periodRatio)} → 2·pₗ = 3·pᵣ`, `bias removes ${V.VB.removed.length} · kept ${V.VB.kept.length}`, `ramps: d = ${V.VB.nearest.map((m) => (m.d > 0 ? `+${m.d}` : `${m.d}`)).join(', ')}`], { h: 0.14, from: 1, froms: [1, 3, 5], w: 3.6 }));
  return out;
}, (l, end) => [
  lab('six', 'they coincide every 6 units: fused at fixation', [VX(6), TOPL + 0.55, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('bias', 'rust: very near and very far pairings, wiped by the fixation plane', ([VX(5), TOPR - 0.55, 0.2]).map((v, i) => v + [0, -0.6, 0][i]), { tone: 'ember', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('ramp', 'fixation, near, then a step back to far: stepped glass slats', [VX(5), RAMP_Y - 0.75, 0.6], { tone: 'gold', size: 'xs', alpha: end(23.0) }),
  lab('brk', 'the analogy breaks: the slats show the percept, not the eyes\' images', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== 3d-craik ===================================================================
const DOT = 0.085; const SHEET_L = -1.55; const SHEET_R = 1.55; const SH_Y = 1.0;
const dotsOf = (arr, w, h, cx, y0, z, lift = null) => {
  const pts = []; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if (arr[y * w + x]) pts.push([cx + (x - w / 2) * DOT, y0 + (h / 2 - y) * DOT + (lift ? lift(x, y) : 0), z + (lift ? lift(x, y) * 0.8 : 0)]);
  return pts;
};
const pollen = (id, pts, { from, to } = {}) => ({ id, kind: 'cloud', material: 'pollen', body: false, g: 2 * pts.length, k: 1.6, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), points: (j) => pts[j % pts.length] });
const FOUND = (() => { const r = V.RDS; const out = new Int8Array(r.w * r.h); for (let y = 0; y < r.h; y += 1) out.set(matchRow(r.left.slice(y * r.w, (y + 1) * r.w), r.right.slice(y * r.w, (y + 1) * r.w), { dmax: 3, win: 3 }), y * r.w); return out; })();
const RIGHT_PTS = dotsOf(V.RDS.right, V.RDS.w, V.RDS.h, SHEET_R, SH_Y, 0);
const LEFT_PTS = dotsOf(V.RDS.left, V.RDS.w, V.RDS.h, SHEET_L, SH_Y, 0);
const LIFT_X = 0; const LIFT_Y = -0.95;
const LIFTED = dotsOf(V.RDS.right, V.RDS.w, V.RDS.h, LIFT_X, LIFT_Y, 0.4, (x, y) => (FOUND[y * V.RDS.w + x] < 0 ? 0.35 : 0));
const FOUND_OK = (() => { let ok = 0; let n = 0; for (let i = 0; i < FOUND.length; i += 1) if (V.RDS.truth[i]) { n += 1; if (FOUND[i] === V.RDS.truth[i]) ok += 1; } return (100 * ok) / n; })();
const craik = set('ck', (l) => {
  const out = [floor('ck-floor')];
  // each sheet stands on a wooden easel
  const SW = V.RDS.w * DOT + 0.2; const SHH = V.RDS.h * DOT + 0.2;
  [SHEET_L, SHEET_R].forEach((x, i) => {
    const f = i ? { from: 1 } : {};
    out.push({ id: `ck-sheet${'LR'[i]}-board`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [x, SH_Y, -0.06], size: [SW, SHH, 0.06], g: 120, ...f });
    out.push(...easel(`ck-sheet${'LR'[i]}-ez`, { x: [x - SW / 2, x + SW / 2], y: [SH_Y - SHH / 2, SH_Y + SHH / 2], z: -0.06, d: 0.06, floorY: FT, ...f }));
  });
  out.push(pollen('ck-pL', LEFT_PTS));
  out.push(pollen('ck-pR', RIGHT_PTS, { from: 1 }));
  out.push({ ...txt('left sheet', [SHEET_L, SH_Y + 0.95, 0], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'ck-tl' });
  out.push({ ...txt('right sheet', [SHEET_R, SH_Y + 0.95, 0], { h: 0.18, ink: 'gold', font: 'serif', from: 1 }), id: 'ck-tr' });
  out.push(...lanternOn('ck-eL', [-3.3, FLOOR_Y, 1.0], { h: 0.3 }), ...lanternOn('ck-eR', [3.3, FLOOR_Y, 1.0], { h: 0.3 }));
  const PLATE = [LIFT_X + (16 - V.RDS.w / 2) * DOT, LIFT_Y + 0.35, 0.7];
  out.push({ id: 'ck-plate-pane', kind: 'slab', material: 'glass', channel: 2, pos: PLATE, size: [12 * DOT, 8 * DOT, 0.03], g: 90, from: 4 }, ...rod('ck-plate-stand', [PLATE[0], PLATE[1] - 4 * DOT, PLATE[2]], { from: 4 }));
  out.push(pollen('ck-lift', LIFTED, { from: 4 }));
  out.push(...slateOn('ck-sl', [0, 2.45, -0.6], [`moved ${V.RDS.moved} · copied ${V.RDS.copied} · refilled ${V.RDS.refilled}`, `our matcher finds the square: ${f1(FOUND_OK)}% of its dots`], { h: 0.14, from: 1, froms: [1, 4], w: 4.4 }));
  out.push({ ...txt(`each dot: about ${f1(0.5 * 7)} candidate partners (density 0.5 × range 7)`, [0, -1.55, 1.0], { h: 0.13, ink: 'gold', from: 5 }), id: 'ck-rho' });
  return out;
}, (l, end) => [
  lab('none', 'one sheet alone: no edge, no square', [SHEET_L, SH_Y - 0.95, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('rise', 'the square rises on its pane: V1 matches black-white and white-black edges', [LIFT_X, LIFT_Y + 0.95, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 26.4, 26.8) }),
  lab('occ', 'an occluded bar: large bipoles bridge behind the occluder, small ones ring the dots', [0, -1.05, 0.8], { tone: 'light', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: take the glass away and the grains stay where they were; the surface exists only in the pairing', ([0, FLOOR_Y - 0.25, 1.2]).map((v, i) => v + [0, 1.2, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Scales and panes',
  anchors: Object.freeze([
    Object.freeze({ noun: 'scale', shares: 'weighs two loads and tips toward the heavier' }),
    Object.freeze({ noun: 'pane', shares: 'a thin sheet that stands at one depth' }),
  ]),
});

export const CAST = Object.freeze([
  part('equal strengths coexist', 'scale', 'brass', 'panum-masking', 'two binocular matches of equal strength on one line of sight do not inhibit each other; 2 against 1 wins', 'a brass weighing pan that balances for two equal beads and tips for two against one',
    'c15d2.panum-masking', 'Real strengths come from summation, bias and feedback together; the pan shows summation only.'),
  part('the Venetian blind percept', 'pane', 'glass', 'venetian-blind', 'the matches that survive fixation-plane bias, at depths 0, +1, −1 repeating', 'glass slats stepped in ramps of three',
    'c15d2.venetian-blind', 'The slats show the percept, not the images, and the matches are our geometry of the display.'),
  part('lines of sight in the blind', 'thread', 'thread', 'venetian-blind', 'a pairing is removed exactly when it shares a line of sight with a fixation match', 'threads strung between the two blinds\' slats, rust ones cut where a gold one shares an end',
    'c15d2.thread', 'Threads are drawn between images; in the brain the pairings are cells in V2, not strings.'),
  part('a random-dot stereogram', 'pollen', 'pollen', '3d-craik', 'a region shifted between two otherwise identical random textures, visible only by binocular matching', 'pollen on two sheets with a hidden square slid on the second, lifted on a pane when both eyes look',
    'c15d2.3d-craik', 'Removing the glass leaves the grains where they were: the surface exists only in the pairing of two images.'),
]);

/** RK4 of the obligate cell's interneurons dn_L/dt = −n_L + [L − 0.9 n_R]⁺, dn_R/dt = −n_R + [R − 0.9 n_L]⁺ to t = 60, then x. */
function obligateRK4(L, R, { w = 0.9, g = 1.2, theta = 0.3 } = {}) {
  const pos = (v) => (v > 0 ? v : 0); let a = 0; let b = 0; const dt = 0.01;
  const f = (p, q) => [-p + pos(L - w * q), -q + pos(R - w * p)];
  for (let t = 0; t < 60; t += dt) {
    const k1 = f(a, b); const k2 = f(a + (dt / 2) * k1[0], b + (dt / 2) * k1[1]); const k3 = f(a + (dt / 2) * k2[0], b + (dt / 2) * k2[1]); const k4 = f(a + dt * k3[0], b + dt * k3[1]);
    a += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); b += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
  return pos(L + R - g * (a + b) - theta);
}

export const PROOFS = Object.freeze({
  'c15d2.panum-masking': P('The pan: one left bar at 0 to 3 and two right bars k = 0.5 to 2.5 either side give two matches on one left line of sight (20 cases); in the RK4 recurrent filter (stereo.js filterNetwork, inputs 0.1(1 + k)) equal pairings settle at equal activity, and with one input half again heavier the heavier settles above that shared level and the lighter below it, the side the discrete filter keeps; a left edge of contrast 1 + k with a right edge five times weaker never fuses, both in the closed-form obligate cell and in an RK4 run of its interneurons; and the copies-only boundary pass of c15-depth.js keeps the same single boundary our masking toy keeps, on the near plane with strength 2. Negative control: equal contrasts in both eyes fuse in the RK4 run, which the never-fuses check catches.',
    () => control(every(grid([0, 1, 2, 3], [0.5, 1, 1.5, 2, 2.5]), ([x, k]) => {
      const ms = matchLattice([x], [x - k, x + k]);
      if (ms.length !== 2 || ms[0].xL !== ms[1].xL) return 'two matches on one thread';
      const g = 0.1 * (1 + k); const eqv = filterNetwork(ms, [g, g], { dt: 0.01, T: 60 }); const hv = filterNetwork(ms, [1.5 * g, g], { dt: 0.01, T: 60 });
      if (Math.abs(eqv[0] - eqv[1]) > 1e-12) return `equals settle apart ${eqv}`;
      if (!(hv[0] > eqv[0] && hv[1] < eqv[1])) return `heavier ${hv[0]}, lighter ${hv[1]} against ${eqv[0]}`;
      const s = survivors(ms, [1.5, 1]); if (!(s[0] && !s[1])) return 'the discrete filter kept the lighter';
      const L = 1 + k; const R = 0.2 * L;
      if (obligate(L, R).x > 0 || obligateRK4(L, R) > 1e-9) return 'fused against the contrast constraint';
      const m = masking(x, { L, R }); const st = depthStage({ left: { edges: [{ x, pol: -1 }], spans: [] }, right: { edges: [{ x: x - 1, pol: 1 }], spans: [] } });
      const mine = m.boundaries.filter((b) => b.kept).map((b) => [b.d, b.x, b.strength]); const theirs = st.boundaries.filter((b) => b.kept).map((b) => [b.d, b.x, b.strength]);
      return JSON.stringify(mine) === JSON.stringify(theirs) && JSON.stringify(mine) === JSON.stringify([[1, x - 0.5, 2]]) ? true : `kept ${JSON.stringify(mine)} vs ${JSON.stringify(theirs)}`;
    }), () => obligateRK4(2, 2) > 0, 'equal contrasts failed to fuse')),
  'c15d2.venetian-blind': P('Stepped slats: blinds of periods 3 and 2 with 2 to 8 left bars, placed at 0, 6 or 12, coincide exactly at multiples of 6 (2·3 = 3·2), and every right bar\'s nearest left bar repeats the ramp 0, +1, −1.',
    () => every(grid([2, 3, 4, 5, 6, 7, 8], [0, 6, 12]), ([nL, s]) => {
      const left = Array.from({ length: nL }, (_, i) => s + 3 * i); const right = Array.from({ length: Math.floor((3 * (nL - 1)) / 2) + 1 }, (_, i) => s + 2 * i);
      const r = venetianBlind({ left, right });
      if (Math.abs(r.periodRatio - 1.5) > 1e-12) return 'period ratio';
      const fix = r.kept.filter((m) => m.d === 0).map((m) => m.xL - s);
      if (!fix.every((x) => x % 6 === 0) || fix.length !== Math.floor((3 * (nL - 1)) / 6) + 1) return `fixation at ${fix}`;
      return r.nearest.every((m, i) => m.d === [0, 1, -1][i % 3]) ? true : `ramp ${r.nearest.map((m) => m.d)}`;
    })),
  'c15d2.thread': P('Threads cut at a gold end: over the same blinds (21 cases), the pairings stereo.js venetianBlind keeps and removes are exactly those the general line-of-sight filter (survivors) keeps and removes when fixation pairings weigh 2 and the rest 1, and kept and removed together are all pairings within |d| ≤ 2. Negative control: without the fixation weight the filter removes nothing, which the agreement check catches on four left bars.',
    () => {
      const blind = (nL, s) => ({ left: Array.from({ length: nL }, (_, i) => s + 3 * i), right: Array.from({ length: Math.floor((3 * (nL - 1)) / 2) + 1 }, (_, i) => s + 2 * i) });
      const key = (m) => `${m.xL}|${m.xR}`;
      const agrees = ({ left, right }, weight) => {
        const r = venetianBlind({ left, right }); const all = matchLattice(left, right, { dmax: 2 }); const keep = survivors(all, all.map((m) => (m.d === 0 ? weight : 1)));
        const k1 = new Set(r.kept.map(key)); const r1 = new Set(r.removed.map(key));
        return r.kept.length + r.removed.length === all.length && all.every((m, i) => (keep[i] ? k1.has(key(m)) : r1.has(key(m))));
      };
      return control(every(grid([2, 3, 4, 5, 6, 7, 8], [0, 6, 12]), ([nL, s]) => (agrees(blind(nL, s), 2) ? true : 'the blind and the filter disagree')),
        () => !agrees(blind(4, 0), 1), 'an unweighted filter passed as the blind');
    }),
  'c15d2.3d-craik': P('Pollen in depth: for ten seeds and squares slid 1 or 2 dots (20 cases), the right sheet checked dot by dot against the left shows Julesz\'s recipe: each of the square\'s 12 × 8 dots is the left dot slid by the shift, every dot outside the square and its uncovered strip is the left dot unchanged, and the strip is the slide times the square\'s height; and line-of-sight matching recovers the slide on at least 70% of the square\'s dots and the background on at least 90%. Negative control: matching that searches only zero disparity recovers none of the square, which the 70% check catches.',
    () => {
      const score = (r, dmax) => {
        let ri = 0; let rt = 0; let bi = 0; let bt = 0;
        for (let y = 0; y < r.h; y += 1) {
          const m = matchRow(r.left.slice(y * r.w, (y + 1) * r.w), r.right.slice(y * r.w, (y + 1) * r.w), { dmax, win: 3 });
          for (let x = 3; x < r.w - 3; x += 1) { const t = r.truth[y * r.w + x]; if (t) { rt += 1; if (m[x] === t) ri += 1; } else { bt += 1; if (m[x] === t) bi += 1; } }
        }
        return { sq: ri / rt, bg: bi / bt };
      };
      return control(every(grid([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [1, 2]), ([seed, shift]) => {
        const r = rds({ seed, shift }); let slid = 0; let strip = 0;
        for (let y = 0; y < r.h; y += 1) for (let x = 0; x < r.w; x += 1) {
          const i = y * r.w + x; const inRows = y >= 4 && y < 12;
          if (inRows && x >= 10 + shift && x < 22 + shift) { if (r.right[i] !== r.left[i - shift] || r.truth[i] !== -shift) return `dot (${x}, ${y}) not slid`; slid += 1; }
          else if (inRows && x >= 10 && x < 10 + shift) strip += 1;
          else if (r.right[i] !== r.left[i] || r.truth[i] !== 0) return `dot (${x}, ${y}) changed`;
        }
        if (slid !== 12 * 8 || strip !== shift * 8 || r.moved !== slid || r.refilled !== strip) return `slid ${slid}, strip ${strip}`;
        const sc = score(r, 3); return sc.sq >= 0.7 && sc.bg >= 0.9 ? true : `square ${sc.sq}, background ${sc.bg}`;
      }), () => score(rds({ seed: 1, shift: 2 }), 0).sq < 0.7, 'zero-disparity matching recovered the square');
    }),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'panum-masking': panum, 'venetian-blind': blind, '3d-craik': craik }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
