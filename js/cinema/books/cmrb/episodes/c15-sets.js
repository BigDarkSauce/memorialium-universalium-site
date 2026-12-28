/**
 * Film c15 (book cmrb): the sets of its first four scenes (relief, trays, lanterns-threads, line-of-sight) for the shared dive
 * kit. Every angle, count and bead strength is drawn from ./c15-values.js (js/core/cmrb stereo, c15-depth): the crossings
 * are the intersections of the drawn threads, the bead sizes the plane supports, their glow the filter network's activities.
 */
import { ownSet as set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, strike, trail, cloud, lantern, threads, pin, shelf, lanternOn, slateOn, woodShelf, block, cutSegs, plateGap, rodGap, FT } from './c15-kit.js';
import * as V from './c15-values.js';

const { f2, f3 } = V;

// =============================================== relief =====================================================================
const RX = -2.3; const TX = 2.4;
const relief = set('rl', (l) => {
  const widen = ease((l - 18.2) / 3.0); const w = 1.7 + 0.9 * widen; const layered = l >= 22.6;
  const out = [
    floor('rl-floor'),
    { id: 'rl-mould', kind: 'slab', material: 'stone', channel: 1, tint: '#3b3530', pos: [RX, FLOOR_Y + 0.2, 0], size: [w + 0.6, 0.4, 1.6], g: 160, k: 0.4 },
    { ...txt('FACADE', [RX, 1.55, 0], { h: 0.5, ink: 'gold', font: 'serif' }), id: 'rl-name' },
    { ...txt('Form-And-Color-And-DEpth', [RX, 1.0, 0], { h: 0.2, ink: 'gold', font: 'serif' }), id: 'rl-spell' },
  ];
  if (!layered) {
    out.push({ id: 'rl-relief', kind: 'slab', material: 'wax', channel: 2, tint: '#d98a4a', pos: [RX, FLOOR_Y + 0.55, 0], size: [w, 0.3, 1.1], g: 260, k: 0.6, to: 4 });
    out.push({ id: 'rl-top', kind: 'slab', material: 'wax', channel: 2, tint: '#e9b072', pos: [RX - 0.15 * w, FLOOR_Y + 0.85, 0], size: [w * 0.45, 0.3, 0.7], g: 140, k: 0.7, to: 4 });
  }
  for (let k = 0; k < 4; k += 1) out.push({ id: `rl-ly${k}`, kind: 'slab', material: 'wax', channel: 2, tint: ['#c47a3e', '#d98a4a', '#e39c5e', '#efb57a'][k], pos: [RX, FLOOR_Y + 0.46 + 0.13 * k, 0], size: [w, 0.09, 1.1 - 0.08 * k], g: 90, k: 0.6, from: 4 });
  // the three trays lie on the ledges of one wooden wall shelf, still out of line with each other
  out.push(...woodShelf('rl-rack', { x: [TX - 1.45, TX + 1.4], ys: [0, 1, 2].map((k) => FLOOR_Y + 0.32 + 0.55 * k), z: 0, d: 1.2, top: FLOOR_Y + 1.62, floorY: FT, from: 2 }));
  ['outline', 'paint', 'height'].forEach((name, k) => {
    out.push({ id: `rl-tray${k}`, kind: 'slab', material: 'glass', channel: 1, pos: [TX + [-0.35, 0.3, -0.1][k], FLOOR_Y + 0.35 + 0.55 * k, [0.2, -0.25, 0.1][k]], size: [1.7, 0.06, 1.1], g: 110, from: 2 });
    out.push({ ...txt(name, [TX + 1.45, FLOOR_Y + 0.42 + 0.55 * k, 0.5], { h: 0.2, ink: 'gold', font: 'serif', from: 2 }), id: `rl-tn${k}` });
  });
  out.push({ id: 'rl-tray0-mark', kind: 'tubes', straight: true, material: 'chalk', channel: 2, paths: [[[TX - 1.05, FLOOR_Y + 0.4, -0.25], [TX + 0.35, FLOOR_Y + 0.4, -0.25], [TX + 0.35, FLOOR_Y + 0.4, 0.55], [TX - 1.05, FLOOR_Y + 0.4, 0.55], [TX - 1.05, FLOOR_Y + 0.4, -0.25]]], thick: 0.02, g: 40, from: 2 });
  out.push({ id: 'rl-paint', kind: 'water', material: 'ink', channel: 2, pos: [TX + 0.3, FLOOR_Y + 0.93, -0.25], radius: 0.4, ripples: 0.2, g: 120, from: 2 });
  out.push(...slateOn('rl-tl', [0.2, 2.75, -1.6], ['2D BCS/FCS 1984–88 · FACADE from 1987', 'laminar 1997, 1999 · 3D LAMINART 2003, 2005'], { h: 0.17, from: 3, froms: [3, 3] }));
  return out;
}, (l, end) => [
  lab('one', 'one pour: outline, tint and height together', [RX, FLOOR_Y + 1.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 13.0, 13.4) }),
  lab('three', 'three modules, stacked: they never align', [TX, FLOOR_Y + 2.05, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 17.6, 18.0) }),
  lab('v4', 'visible 3D surfaces: V4', [RX, FLOOR_Y + 1.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
  lab('wide', 'widened: the cast flexes and holds', [RX, FLOOR_Y + 1.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('lam', 'split into layers: the laminar cast also solves the attention-preattention interface', [RX + 0.6, FLOOR_Y + 1.35, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 22.8, 23.4, 27.4, 27.8) }),
  lab('brk', 'the analogy breaks: the wax melts and re-pours with every new image; percepts are reset, a cast is not', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 24.6, 25.2, 27.4, 27.8) }),
]);

// =============================================== trays ======================================================================
const TRAY_Y = (k) => -1.35 + 0.55 * k; const TRAY_W = 2.4; const TRAY_D = 1.3;
/** Rims of tray k: closed (0, 2, 4), broken (1), offset from the stream (3). */
function rims(k) {
  const y = TRAY_Y(k) + 0.06; const dx = k === 3 ? 1.6 : 0; const x0 = -TRAY_W / 2 + dx + 0.2; const x1 = TRAY_W / 2 + dx - 0.2; const z0 = -TRAY_D / 2 + 0.15; const z1 = TRAY_D / 2 - 0.15;
  if (k === 1) return [[[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0 + 0.7, y, z1]]];
  return [[[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]]];
}
const trays = set('ty', (l) => {
  // the five glass trays lie on the ledges of a wooden wall shelf (the offset tray still sits off the stream)
  const out = [floor('ty-floor'), ...woodShelf('ty-rack', { x: [-1.35, 2.95], ys: [0, 1, 2, 3, 4].map((k) => TRAY_Y(k) - 0.02), z: 0, d: 1.2, top: TRAY_Y(4) + 0.3, floorY: FT })];
  for (let k = 0; k < 5; k += 1) {
    out.push(shelf(`ty-s${k}`, [k === 3 ? 0.8 : 0, TRAY_Y(k), 0], TRAY_W + (k === 3 ? 1.6 : 0), TRAY_D));
    out.push({ id: `ty-r${k}`, kind: 'tubes', straight: true, material: 'chalk', channel: 2, ...(k === 1 ? { tint: '#c98a6a' } : {}), paths: rims(k), thick: 0.03, g: 70, from: 1 });
    out.push({ ...txt(['very far', 'far', 'fixation', 'near', 'very near'][k], [-2.15, TRAY_Y(k) + 0.08, 0.7], { h: 0.16, ink: 'gold', font: 'serif', align: 'right' }), id: `ty-n${k}` });
  }
  out.push({ ...trail('ink', [[0.1, 1.95, 0], [0.05, 0.6, 0], [0, TRAY_Y(2) + 0.1, 0]], { g: 240, jitter: 0.06, from: 0 }), id: 'ty-stream' });
  out.push({ ...cloud('ink', [-0.9, TRAY_Y(1) - 0.3, 0.75], [0.3, 0.6, 0.2], { g: 120, from: 2 }), id: 'ty-leak' });
  out.push({ id: 'ty-pool', kind: 'water', material: 'ink', channel: 2, pos: [0, TRAY_Y(2) + 0.05, 0], radius: 0.6, ripples: 0.3, g: 200, from: 1, to: 3 });
  out.push({ id: 'ty-ice', kind: 'slab', material: 'ice', channel: 2, pos: [0, TRAY_Y(2) + 0.06, 0], size: [1.7, 0.05, 0.9], g: 160, from: 3, to: 4 });
  out.push({ id: 'ty-ice2', kind: 'slab', material: 'ice', channel: 2, tint: '#f4fbff', pos: [0, TRAY_Y(4) + 0.06, 0], size: [1.7, 0.05, 0.9], g: 160, from: 4 });
  out.push({ ...trail('light', [[0.1, 1.95, 0.1], [0.05, TRAY_Y(4) + 0.1, 0.1]], { g: 160, jitter: 0.05, from: 4 }), id: 'ty-bright' });
  out.push(...slateOn('ty-a', [1.0, 2.4, -0.9], ['boundary = barrier + generator', 'only aligned, closed rims capture'], { h: 0.16, from: 1, froms: [1, 2] }));
  out.push(...slateOn('ty-b', [-2.6, 1.95, -0.9], ['1 discount the illuminant', '2 end gaps and end cuts', '3 fuzzy → sharp grouping'], { h: 0.16, from: 5 }));
  return out;
}, (l, end) => [
  lab('gap', 'broken rim: it leaks, no surface here', [-1.0, TRAY_Y(1) - 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('off', 'rim not under the stream: catches nothing', [2.2, TRAY_Y(3) + 0.25, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 10.4, 11.0, 13.2, 13.6) }),
  lab('one', 'one filling-in: lightness, colour and depth', ([0, TRAY_Y(2) + 0.35, 1.0]).map((v, i) => v + [0.4, 0, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('plc', 'brighter, so nearer (Egusa 1983; Schwartz and Sperling 1983)', ([0, TRAY_Y(4) + 0.4, 1.0]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('v24', 'V2: completes what is hidden · V4: shows what is visible', ([0, FLOOR_Y + 0.1, 1.2]).map((v, i) => v + [1.5, 3.6, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.2, 26.6) }),
  lab('brk', 'the analogy breaks: the brain discounts the illuminant, so the shift is small; ink in trays has no such limit', ([0, FLOOR_Y - 0.25, 1.2]).map((v, i) => v + [0, 4, 0][i]), { tone: 'dim', size: 'xs', alpha: end(26.8) }),
]);

// =============================================== lanterns-threads ===========================================================
export const TY = -1.5; // table top
export const LAMP = Object.freeze({ L: [-1.0, TY, 1.5], R: [1.0, TY, 1.5] });
export const PLATE_Z = 0.3;
/** Where the thread from lantern e (x, z) to pin p (x, z) crosses the plate z = PLATE_Z. */
export const atPlate = (e, p) => { const u = (PLATE_Z - e[2]) / (p[2] - e[2]); return [e[0] + (p[0] - e[0]) * u, TY + 0.25, PLATE_Z]; };
/** The crossing of the thread lantern-L to pin a and the thread lantern-R to pin b (in the table plane). */
export function crossing(a, b) {
  const [x1, z1] = [LAMP.L[0], LAMP.L[2]]; const [x2, z2] = [a[0], a[2]]; const [x3, z3] = [LAMP.R[0], LAMP.R[2]]; const [x4, z4] = [b[0], b[2]];
  const den = (x1 - x2) * (z3 - z4) - (z1 - z2) * (x3 - x4); const t = ((x1 - x3) * (z3 - z4) - (z1 - z3) * (x3 - x4)) / den;
  return [x1 + t * (x2 - x1), TY + 0.06, z1 + t * (z2 - z1)];
}
const FIX = [0, TY, -1.5];
/** The far pin's depth in the drawing: from 1 m (z = -1.7) to 2 m (z = -3.0) during shot 5. */
const farZ = (l) => -2.4 - 1.6 * ease((l - 22.8) / 3.0);
const lanternsThreads = set('lt', (l) => {
  const far = [0, TY, farZ(l)]; const many = l >= 27.0; const pins3 = [-0.8, 0, 0.8].map((x) => [x, TY, -1.6]);
  const out = [
    floor('lt-floor', { size: [12, 0.06, 10], pos: [0, FLOOR_Y, -2.5] }),
    block('lt-table', 0, -0.4, TY, 5.2, 6.0),
    ...lanternOn('lt-L', LAMP.L), ...lanternOn('lt-R', LAMP.R),
    { id: 'lt-plate', kind: 'slab', material: 'glass', channel: 1, pos: [0, TY + 0.25, PLATE_Z], size: [3.6, 0.5, 0.04], g: 120, k: 0.4 },
  ];
  if (!many) {
    out.push(pin('lt-fix', FIX, { to: 6 }), pin('lt-far', far, { to: 6 }));
    const lamps = [LAMP.L, LAMP.R].map((e) => [e[0], TY + 0.25, e[2]]);
    // each thread leaves its lantern's post, passes the plate and ends at its pin: cut where it goes through them
    const gaps = [plateGap(PLATE_Z), rodGap(FIX[0], FIX[2]), rodGap(far[0], far[2]), rodGap(LAMP.L[0], LAMP.L[2], 0.09), rodGap(LAMP.R[0], LAMP.R[2], 0.09)];
    out.push(threads('lt-th', cutSegs(lamps.flatMap((e) => [[e, [FIX[0], TY + 0.25, FIX[2]]], [e, [far[0], TY + 0.25, far[2]]]]), gaps), { to: 6 }));
    const marks = [LAMP.L, LAMP.R].flatMap((e) => [atPlate(e, FIX), atPlate(e, far)]);
    out.push({ id: 'lt-marks', kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, points: marks, g: 90, to: 6 });
  } else {
    out.push(...pins3.map((p, i) => pin(`lt-p${i}`, p, { from: 6 })));
    const segs = [LAMP.L, LAMP.R].flatMap((e) => pins3.map((p) => [[e[0], TY + 0.06, e[2]], [p[0] + (p[0] - e[0]) * 0.25, TY + 0.06, p[2] + (p[2] - e[2]) * 0.25]]));
    const gaps3 = [plateGap(PLATE_Z), ...pins3.map((q) => rodGap(q[0], q[2])), rodGap(LAMP.L[0], LAMP.L[2], 0.09), rodGap(LAMP.R[0], LAMP.R[2], 0.09)];
    out.push(threads('lt-th3', cutSegs(segs, gaps3), { from: 6, g: 160 }));
    const pts = []; pins3.forEach((a, i) => pins3.forEach((b, j) => { if (i !== j) pts.push(crossing(a, b)); }));
    out.push({ id: 'lt-false', kind: 'spheres', material: 'glass', channel: 2, radius: 0.08, points: pts, g: 60, from: 6 });
    out.push({ id: 'lt-true', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: pins3.map((p) => [p[0], TY + 0.06, p[2]]), g: 40, from: 6 });
  }
  out.push(...slateOn('lt-sl', [0, 1.0, -4.8], [
    'γ(Z) = 2·atan(I/2Z) ≈ I/Z',
    'δ = I/Z − I/(Z+ΔZ)',
    'δ = I·ΔZ / (Z(Z+ΔZ))   exact',
    `= ${V.e4(V.DISP1.exact)} rad = ${f2(V.DISP1.exactArcmin)}′  ·  I·ΔZ/Z² ≈ ${f2(V.DISP1.approxArcmin)}′`,
    `Z = 2 m: ${f3(V.DISP2.exactArcmin)}′, ${f2(V.QUARTER)}× smaller`,
    `n = 3: ${V.C3.total} crossings, ${V.C3.correct} true, ${V.C3.false} false`,
  ], { h: 0.2, from: 1, froms: [1, 2, 3, 4, 5, 6] }));
  return out;
}, (l, end) => [
  lab('eyes', 'two lanterns: the eyes, I apart (drawn wider than 6.5 cm)', [0, TY + 1.15, 1.5], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('plate', 'the plate: where the threads cross it, the offsets', [1.9, TY + 0.6, PLATE_Z], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 12.8, 13.2) }),
  lab('approx', `exact ${f2(V.DISP1.exactArcmin)}′; ${f2(V.DISP1.approxArcmin)}′ is the approximation I·ΔZ/Z², 1% high`, [0, TY + 1.0, -1.5], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('quarter', `the far pin slides to 2 m: ${f3(V.DISP2.exactArcmin)}′`, [0.9, TY + 0.8, -2.4], { tone: 'gold', size: 'xs', alpha: win(l, 23.0, 23.6, 26.4, 26.8) }),
  lab('nine', 'gold: the 3 true crossings · glass: 6 false ones, in front and behind', [0, TY + 0.9, -0.3], { tone: 'gold', size: 'xs', alpha: end(27.6) }),
  lab('brk', 'the analogy breaks: real eyes converge and rotate; the formula holds near the fixation point only', [0, FLOOR_Y - 0.25, 2.6], { tone: 'dim', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
]);

// =============================================== line-of-sight ==============================================================
const GX = (x) => 1.5 * (x - 1); const GY = (d) => 0.35 + 0.75 * d; const GZ = 0;
const losSegs = () => {
  const segs = [];
  for (let i = 0; i < 3; i += 1) segs.push([[GX(i + 1.3), GY(-2.6), GZ], [GX(i - 1.3), GY(2.6), GZ]]); // left: x = i - d/2
  return segs;
};
const rosSegs = () => { const segs = []; for (let j = 0; j < 3; j += 1) segs.push([[GX(j - 1.3), GY(-2.6), GZ], [GX(j + 1.3), GY(2.6), GZ]]); return segs; };
const lineOfSight = set('ls', (l) => {
  const out = [
    floor('ls-floor'),
    // a dark board standing on the floor; the threads are pinned flat on its face, the beads strung on them
    block('ls-back', 0, -0.1, GY(0) + 1.95, 6.6, 0.12, { tint: '#1f1d22' }),
    threads('ls-left', losSegs(), { tint: '#9fd7f0', g: 140 }),
    threads('ls-right', rosSegs(), { tint: '#f0c38a', g: 140 }),
  ];
  const act = l >= 18.2; const solid = l >= 27.0;
  V.TR.matches.forEach((m, k) => {
    const s = V.TR.strength[k]; const keep = V.TR.keep[k]; const a = V.TR.activity[k];
    const glow = act ? clamp01(0.15 + a / 0.5) : 1;
    out.push({ id: `ls-b${k}`, kind: 'spheres', material: keep ? 'gold' : 'glass', channel: keep ? 3 : 2, radius: 0.08 + 0.045 * (l >= 9.2 ? s : 1), points: [[GX(m.x), GY(m.d), GZ + 0.1]], g: 24, alpha: solid && !keep ? 0 : glow });
    out.push({ ...txt(String(s), [GX(m.x) + 0.32, GY(m.d) + 0.2, GZ + 0.15], { h: 0.18, ink: 'chalk', from: 3, to: 6 }), id: `ls-s${k}` });
  });
  [0, 4, 8].forEach((k, i) => { const m = V.TR.matches[k]; out.push({ id: `ls-bar${i}`, kind: 'slab', material: 'glass', channel: 2, pos: [GX(m.x), GY(m.d), GZ + 0.1], size: [0.9, 0.1, 0.1], g: 50, from: 6 }); });
  // two slates on the ledges of one wooden shelf beside the board (an easel each would put one's posts through the other)
  const SZ = 0.45; const cH = 2 * 0.16 * 1.6 + 0.35; const nH = 3 * 0.16 * 1.6 + 0.35;
  out.push(...woodShelf('ls-shelf', { x: [4.1 - 1.45, 4.1 + 1.45], ys: [0.2 - nH / 2, 1.8 - cH / 2], z: SZ, d: 0.14, top: 1.8 + cH / 2 - 0.08, floorY: FT, from: 3 }));
  out.push(...slateOn('ls-c', [4.1, 1.8, SZ], ['Phase 2: true 2 · false 1', 'corrected: 3 · 2 · 1'], { h: 0.16, from: 3, froms: [3, 3], w: 2.9, stand: false }));
  out.push({ ...strike('ls-strike', [4.1, 1.8 + 0.13, SZ + 0.07 + 0.02], 'Phase 2: true 2 · false 1', 0.16, { from: 3 }) });
  out.push(...slateOn('ls-n', [4.1, 0.2, SZ], [`true  ${f3(V.TR_TRUE)} ${f3(V.TR_MID)}`, `false ${f3(V.TR_ONE)} · ${f3(V.TR_TWO)}`, `all equal: ${f2(V.TIE)} each`], { h: 0.16, from: 4, froms: [4, 4, 5], w: 2.9, stand: false }));
  out.push({ ...txt('near', [-2.9, GY(2), 0.1], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'ls-near' });
  out.push({ ...txt('far', [-2.9, GY(-2), 0.1], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'ls-far' });
  out.push({ ...txt('d', [-2.9, GY(0), 0.1], { h: 0.2, ink: 'gold' }), id: 'ls-d' });
  return out;
}, (l, end) => [
  lab('lt', 'left lines of sight: x + d/2 fixed', [-1.7, GY(2.6), 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.8, 13.2) }),
  lab('rt', 'right lines of sight: x − d/2 fixed', [1.7, GY(3.1), 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 12.8, 13.2) }),
  lab('neck', 'a necklace in one depth plane: three beads support each other', [0, GY(0) - 0.45, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('win', 'on every thread the heaviest bead stays', [0, GY(-2.6), 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('v2', 'V2 layer 2/3: the same interneurons as bipole grouping (Cao and Grossberg 2005)', [0, GY(-2.6), 0.4], { tone: 'light', size: 'xs', alpha: win(l, 27.2, 27.8, 31.4, 31.8) }),
  lab('brk', 'the analogy breaks: two equal beads on one thread both stay; the filter encourages uniqueness, never enforces it', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

export const SETS1 = Object.freeze({ relief, trays, 'lanterns-threads': lanternsThreads, 'line-of-sight': lineOfSight });
