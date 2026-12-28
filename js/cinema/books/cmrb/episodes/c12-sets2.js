/**
 * Film c12 (book cmrb): its last four scenes as sets for the shared dive kit. The plaid's bead rides
 * motion.intersectionOfConstraints, the tilted line's dial reads motion.tiltedLineSpeed, the ribbon's arrows are the cycles
 * of motion.capture, and the bowl's hum is c12-motion.primeMatch. Every number is computed in ./c12-values.js.
 */
import * as V from './c12-values.js';
import { floor, slateUp as slate, FY, FT, ownSet as set, lab, win, clamp01, mix, gauge, arrow, arrows, dial, bell, ember, rod, easel, shelf } from './c12-kit.js';

const { f1, f2, f3, vec } = V;
const CAP = V.CAPTURE;

// =============================================== plaid =====================================================================
const PL = [-2.6, 0.4, 0]; const PR = 0.95; const VS = [-2.6, -1.25, 0.3]; const TL = [1.9, 0.5, 0];
/** Where the lenses' iron rods meet their rims (left of the velocity-space tablet), and the board behind the tilted line. */
const rim = (dx) => [PL[0] + dx, PL[1] - Math.sqrt(PR * PR - dx * dx)]; const TB = { x: [0.9, 3.0], y: [-0.35, 1.35], z: -0.02 };
/** Lines of a grating with unit normal at angle a (deg), spacing d, inside a disc of radius R about o, shifted by s along n. */
function grating(o, R, a, d, s, z) {
  const n = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; const t = [-n[1], n[0]]; const out = [];
  for (let k = -4; k <= 4; k += 1) {
    const c = k * d + (((s % d) + d) % d) - d / 2; const half = Math.sqrt(Math.max(0, R * R - c * c)); if (half < 0.06) continue;
    out.push([[o[0] + n[0] * c - t[0] * half, o[1] + n[1] * c - t[1] * half, o[2] + z], [o[0] + n[0] * c + t[0] * half, o[1] + n[1] * c + t[1] * half, o[2] + z]]);
  }
  return out;
}
/** The tilted line's capture share at local time l (from its ends inward), and the dial's perceived speed. */
const tiltCap = (l) => clamp01((l - 21.6) / 6);
const plaidSet = set('pl', (l) => {
  const s = 0.3 * l; const apart = clamp01((l - 17.0) / 1.0) * (1 - clamp01((l - 20.4) / 0.6));
  const bx = ((s * V.PLAID[0] * 0.35) % 1.2) - 0.6; const cap = tiltCap(l); const th = 45;
  const len = 1.6; const dx = 0.45 * ((l * 0.4) % 2) - 0.45; const c = [TL[0] + dx, TL[1], 0];
  const e = [Math.sin((th * Math.PI) / 180) * len / 2, Math.cos((th * Math.PI) / 180) * len / 2];
  const perceived = mix(V.TILT_SPEED[2], 1, clamp01((l - 26.0) / 3));
  return [
    floor('pl-floor', { size: [12, 0.06, 5] }),
    { id: 'pl-g1', kind: 'lens', material: 'glass', channel: 1, pos: [PL[0], PL[1], -0.05 - 0.5 * apart], radius: PR, thick: 0.04, g: 120 },
    { id: 'pl-g2', kind: 'lens', material: 'glass', channel: 1, pos: [PL[0], PL[1], 0.05 + 0.5 * apart], radius: PR, thick: 0.04, g: 120 },
    ...grating(PL, PR - 0.05, 45, 0.3, s, -0.02 - 0.5 * apart).map((p, i) => ({ id: `pl-a${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#161419', a: p[0], b: p[1], thick: 0.022, g: 14 })),
    ...grating(PL, PR - 0.05, -45, 0.3, s, 0.08 + 0.5 * apart).map((p, i) => ({ id: `pl-b${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#2c2a3a', a: p[0], b: p[1], thick: 0.022, g: 14 })),
    ...rod('pl-g1-hold', [...rim(-0.5), -0.05 - 0.5 * apart]), ...rod('pl-g2-hold', [...rim(-0.85), 0.05 + 0.5 * apart]),
    { id: 'pl-hg', kind: 'spheres', material: 'mercury', channel: 3, radius: 0.09, points: [[PL[0] + bx, PL[1], 0.16]], g: 40, alpha: Math.max(0.02, 1 - apart) },
    // velocity space: the two constraint lines meet at the plaid's velocity, drawn on a low dark tablet standing on the floor
    { id: 'pl-vs-face', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [VS[0] + 0.45, (FT - 0.5) / 2, VS[2] - 0.06], size: [2.1, -0.5 - FT, 0.03], g: 120, k: 0.4, from: 1 },
    { id: 'pl-c1', kind: 'bar', material: 'brass', channel: 1, a: [VS[0] + 0.2, VS[1] + 0.6, VS[2]], b: [VS[0] + 1.2, VS[1] - 0.4, VS[2]], thick: 0.018, g: 30, from: 1 },
    { id: 'pl-c2', kind: 'bar', material: 'brass', channel: 1, a: [VS[0] + 0.2, VS[1] - 0.6, VS[2]], b: [VS[0] + 1.2, VS[1] + 0.4, VS[2]], thick: 0.018, g: 30, from: 1 },
    ...arrow('pl-v', [VS[0] - 0.6, VS[1], VS[2]], 0, V.PLAID_SPEED * 0.92, { mat: 'gold', from: 1 }),
    { id: 'pl-vhg', kind: 'spheres', material: 'mercury', channel: 2, radius: 0.07, points: [[VS[0] - 0.6 + V.PLAID_SPEED * 0.92, VS[1], VS[2] + 0.04]], g: 20, from: 1 },
    // the tilted line: ends as mercury beads, middle arrows turning from perpendicular to horizontal as capture spreads, on a board
    { id: 'pl-tb-face', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [(TB.x[0] + TB.x[1]) / 2, (TB.y[0] + TB.y[1]) / 2, TB.z], size: [TB.x[1] - TB.x[0], TB.y[1] - TB.y[0], 0.04], g: 120, k: 0.4, from: 2 },
    ...easel('pl-tb-ez', { x: TB.x, y: TB.y, z: TB.z, d: 0.04, floorY: FT, from: 2 }),
    { id: 'pl-line', kind: 'bar', material: 'chalk', channel: 2, a: [c[0] - e[0], c[1] + e[1], 0.05], b: [c[0] + e[0], c[1] - e[1], 0.05], thick: 0.03, g: 40, from: 2 },
    { id: 'pl-ends', kind: 'spheres', material: 'mercury', channel: 3, radius: 0.07, points: [[c[0] - e[0], c[1] + e[1], 0.1], [c[0] + e[0], c[1] - e[1], 0.1]], g: 20, from: 2 },
    ...arrows('pl-mid', [-0.3, -0.1, 0.1, 0.3].map((u) => ({ p: [c[0] + u * 2 * e[0], c[1] - u * 2 * e[1], 0.14], deg: mix(-45, 0, clamp01(cap * 2 - (0.5 - Math.abs(u)) * 2)), len: 0.26 })), { mat: 'chalk', from: 2 }),
    ...dial('pl-dial', [TL[0] + 1.5, TL[1] - 1.3, -0.2], -1.2 + 2.4 * perceived, { r: 0.4, from: 2 }),
    ...rod('pl-dial-post', [TL[0] + 1.5, TL[1] - 1.7, -0.2], { from: 2 }),
    ...slate('pl-slate', [0.2, 2.3, -0.6], [
      { text: 'n1 = (0.71, 0.71), n2 = (0.71, −0.71)', from: 0 },
      { text: `v · n1 = v · n2 = 1  ⇒  v = ${vec(V.PLAID, 3)}`, from: 1 },
      { text: `θ = ${V.TILTS.join(', ')}°:`, from: 2 },
      { text: `cos θ = ${V.TILT_COS.map(f3).join(', ')}`, from: 2 },
      { text: `(1 + cos θ)/2:  ${V.TILT_SPEED.map(f3).join(', ')}`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('bead', 'the crossing: a mercury bead', [PL[0], PL[1] + 1.15, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 16.6, 17.0) }),
  lab('inc', 'incoherent: two sheets, two motions', [PL[0], PL[1] + 1.15, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 21.0) }),
  lab('vsp', `speed ${f3(V.PLAID_SPEED)} > 1, at 0°`, [VS[0] + 0.45, -0.4, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 12.8, 13.4, 16.8, 17.4) }),
  lab('dial', `perceived ${f3(mix(V.TILT_SPEED[2], 1, clamp01((l - 26.0) / 3)))} v`, [TL[0] + 1.8, TL[1] - 0.45, 0.3], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('cas', 'Castet and colleagues 1993; simulated by Chey, Grossberg and Mingolla 1997', [0.2, -1.6, 0.8], { tone: 'dim', size: 'xs', alpha: end(29.6) }),
  lab('brk', 'the bead is the geometric answer; the brain votes, it does not track crossings', [-2.4, -2.05, 0.9], { tone: 'dim', size: 'xs', alpha: win(l, 12.8, 13.4, 16.4, 16.8) }),
]);

// =============================================== capture ===================================================================
const N = 20; const RX0 = -4.2; const RX1 = 4.2; const RY = -0.2;
const px = (i) => RX0 + ((RX1 - RX0) * i) / (N - 1);
/** Cycle at local time l: 0 until 12.6, then one cycle a second. */
const cycleAt = (l) => Math.max(0, Math.min(CAP.cycles, Math.floor((l - 12.6) / 1.2) + 1));
const capturedAt = (k) => CAP.captured[Math.min(k, CAP.captured.length - 1)] / 2; // per end
const capSet = set('cp', (l) => {
  const k = cycleAt(l); const per = capturedAt(k); const done = k >= CAP.cycles && l > 24.6;
  const isCap = (i) => i < per || i >= N - per;
  const press = 0.5 * (1 - Math.cos((2 * Math.PI * Math.max(0, l - 12.6)) / 1.2)); // the stamps bob once a cycle
  const front = Math.min(per, N / 2 - 0.5);
  return [
    floor('cp-floor', { size: [12, 0.06, 5] }),
    // a press: two iron posts at the ribbon's ends and a rail over it that the seals slide on
    ...[-1, 1].map((s) => ({ id: `cp-press-post${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [s * 4.55, FT, 0.0], b: [s * 4.55, 1.0, 0.0], thick: 0.035, g: 20 })),
    { id: 'cp-press-rail', kind: 'bar', material: 'iron', channel: 1, a: [-4.55, 1.0, 0.2], b: [4.55, 1.0, 0.2], thick: 0.03, g: 40 },
    ...[-1, 1].map((s) => ({ id: `cp-press-arm${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [s * 4.55, 1.0, 0.0], b: [s * 4.55, 1.0, 0.2], thick: 0.03, g: 10 })),
    ...[-1, 1].map((s) => ({ id: `cp-press-foot${s < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'iron', channel: 1, pos: [s * 4.55, FT + 0.02, 0.0], size: [0.3, 0.04, 0.5], g: 12 })),
    { id: 'cp-ribbon', kind: 'band', material: 'chalk', channel: 1, tint: '#e9e1cf', path: [[RX0 - 0.3, RY - 0.05, 0], [RX1 + 0.3, RY - 0.05, 0]], width: 0.75, g: 260 },
    ...arrows('cp-amb', Array.from({ length: N }, (_, i) => i).filter((i) => !isCap(i)).map((i) => ({ p: [px(i) - 0.1, RY + 0.08, 0.06], deg: -45, len: 0.32 })), { mat: 'chalk', tint: '#b0a690', g: 90, thick: 0.03, bead: 0.05 }),
    ...arrows('cp-tru', Array.from({ length: N }, (_, i) => i).filter(isCap).map((i) => ({ p: [px(i) - 0.14, RY, 0.06], deg: 0, len: 0.34 })), { mat: 'brass', g: 90, thick: 0.035, bead: 0.06 }),
    // two wax seals at the fronts, bobbing once a cycle; in the last shot, a seal over every position (in parallel)
    ...[0, 1].flatMap((e) => { const x = px(e ? N - 1 - front : front); const y = RY + 0.85 - 0.45 * press * (k < CAP.cycles ? 1 : 0); const z = 0.17 + 0.14 * e; return [
      { id: `cp-seal${e}-face`, kind: 'disc', material: 'wax', channel: 2, tint: '#9a2f2a', pos: [x, y, z], radius: 0.24, thick: 0.08, g: 60, to: 2 },
      { id: `cp-seal${e}-handle`, kind: 'bar', material: 'wood', channel: 1, a: [x, y + 0.24, z - 0.04], b: [x, 1.0, z - 0.04], thick: 0.025, g: 16, to: 2 },
    ]; }),
    ...Array.from({ length: 10 }, (_, j) => [
      { id: `cp-par${j}-face`, kind: 'disc', material: 'wax', channel: 2, tint: '#9a2f2a', pos: [px(j * 2 + 1), RY + 0.85, 0.2], radius: 0.16, thick: 0.06, g: 30, from: 2, alpha: 0.85 },
      { id: `cp-par${j}-handle`, kind: 'bar', material: 'wood', channel: 1, a: [px(j * 2 + 1), RY + 1.01, 0.13], b: [px(j * 2 + 1), 1.0, 0.13], thick: 0.02, g: 12, from: 2, alpha: 0.85 },
    ]).flat(),
    { id: 'cp-bar', kind: 'bar', material: 'brass', channel: 3, a: [-4.52, RY - 0.65, 0.0], b: [4.52, RY - 0.65, 0.0], thick: 0.06, g: 80, from: 2, alpha: done ? 1 : 0.02 },
    gauge('cp-speed', [RX1 + 0.2, FY, 0.4], CAP.speed[Math.min(k, CAP.speed.length - 1)], { scale: 1.4, mat: 'gold', thick: 0.12 }),
    ...slate('cp-slate', [0, 1.95, -0.6], [
      { text: 'MSTv: sum each direction over 3 neighbours', from: 0 },
      { text: 'feedback: winner × 1.5,  others → 0', from: 0 },
      { text: `captured: ${CAP.captured.join(', ')}`, from: 1 },
      { text: `mean speed: ${f3(CAP.speed[0])} → ${f3(CAP.speed.at(-1))}`, from: 1 },
    ], { h: 0.16 }),
  ];
}, (l, end) => {
  const k = cycleAt(l);
  return [
    lab('cyc', `cycle ${k} · captured ${CAP.captured[Math.min(k, CAP.captured.length - 1)]} of ${N}`, [0, RY - 1.05, 0.6], { tone: 'gold', size: 'sm', alpha: end(12.8) }),
    lab('lbl', 'true arrows: speed label 1 · ambiguous: cos 45° = 0.71', [0, RY - 1.05, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.2, 12.6) }),
    lab('sp', `mean speed ${f3(CAP.speed[Math.min(k, CAP.speed.length - 1)])}`, [RX1 + 0.2, FY + 1.75, 0.4], { tone: 'gold', size: 'xs', alpha: end(13.0) }),
    lab('brk', 'in the circuit every position is pressed at once, in parallel', [0, -2.15, 1.0], { tone: 'dim', size: 'xs', alpha: end(24.8) }),
  ];
});

// =============================================== tuning forks ==============================================================
const BOWL = [0, -0.5, 0]; const FL = [-2.4, -1.9, 0.2]; const FR = [2.4, -1.9, 0.2];
/** A tuning fork standing at base: a stem and two prongs, the prongs apart by the swing. */
function fork(id, base, swing, { from, to } = {}) {
  const s = 0.11 + 0.04 * swing; const top = base[1] + 1.7; const m = base[1] + 0.8;
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { id: `${id}-st`, kind: 'bar', material: 'brass', channel: 2, a: base, b: [base[0], m, base[2]], thick: 0.04, g: 30, ...sh },
    { id: `${id}-pl`, kind: 'bar', material: 'brass', channel: 2, a: [base[0] - s, m, base[2]], b: [base[0] - s, top, base[2]], thick: 0.035, g: 30, ...sh },
    { id: `${id}-pr`, kind: 'bar', material: 'brass', channel: 2, a: [base[0] + s, m, base[2]], b: [base[0] + s, top, base[2]], thick: 0.035, g: 30, ...sh },
    { id: `${id}-u`, kind: 'bar', material: 'brass', channel: 2, a: [base[0] - s, m, base[2]], b: [base[0] + s, m, base[2]], thick: 0.035, g: 16, ...sh },
  ];
}
/** Which truth-table row plays at local time l. */
const rowAt = (l) => (l < 4.4 ? -1 : l < 8.4 ? 0 : l < 12.4 ? 1 : l < 16.4 ? 2 : l < 20.4 ? 3 : 2);
const forkSet = set('tf', (l) => {
  const r = rowAt(l); const a = r < 0 ? 0 : V.TRUTH[r].a; const bu = r === 0 || r === 2 || r === 3; const td = r === 1 || r === 2 || r === 3;
  const w = (on, f) => (on ? Math.sin(l * f) : 0);
  const ringR = 0.75 + 0.25 * ((l * 0.8) % 1);
  return [
    floor('tf-floor', { size: [12, 0.06, 5] }),
    ...fork('tf-fl', FL, w(bu, 30)), ...fork('tf-fr', FR, w(td, r === 3 ? 41 : 30)),
    { id: 'tf-stand', kind: 'slab', material: 'stone', channel: 1, tint: '#4a433c', pos: [BOWL[0], (FT + BOWL[1] + 0.15) / 2, 0], size: [1.1, BOWL[1] + 0.15 - FT, 0.8], g: 120 },
    { id: 'tf-bowl', kind: 'bowl', material: 'brass', channel: 2, pos: [BOWL[0], BOWL[1] + 0.45, 0], radius: 0.62, depth: 0.3, g: 200 },
    { id: 'tf-hum', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd27a', radius: 0.05 + 0.12 * a, points: [[BOWL[0], BOWL[1] + 0.15 + 0.05 + 0.12 * a, 0]], g: 30, alpha: Math.max(0.02, Math.min(1, a / 1.5)) },
    { id: 'tf-ring', kind: 'tubes', material: 'brass', channel: 3, paths: [Array.from({ length: 33 }, (_, i) => [BOWL[0] + ringR * Math.cos((i / 32) * 2 * Math.PI), BOWL[1] + 0.25, ringR * Math.sin((i / 32) * 2 * Math.PI)])], thick: 0.025, g: 80, alpha: r === 2 ? 1 : 0.02, float: 'a ring of sound spreading from the bowl, a sign and not a thing' },
    // the shelf of bowls behind (V2, V4–PPC, STS), joining the hum one by one during resonance
    ...shelf('tf-shelf', { x: [-2.1, 2.1], ys: [1.24], z: -1.6, top: 1.5, floorY: FT }),
    ...[0, 1, 2].map((i) => ({ id: `tf-sh${i}`, kind: 'bowl', material: 'brass', channel: 2, pos: [-1.6 + 1.6 * i, 1.4, -1.6], radius: 0.3, depth: 0.16, g: 60, alpha: r === 2 || l > 24 ? Math.max(0.15, clamp01((l - 13.0 - i * 1.0) / 0.8)) : 0.15 })),
    // transparency and MODE: two ice panes drifting apart, a ring of eight mercury wells
    { id: 'tf-ice1', kind: 'slab', material: 'ice', channel: 1, pos: [-3.3 + 0.3 * clamp01((l - 20.8) / 3), 1.0, -0.4 + 0.5 * clamp01((l - 20.8) / 3)], size: [1.0, 0.8, 0.04], g: 60, from: 2 },
    { id: 'tf-ice2', kind: 'slab', material: 'ice', channel: 1, pos: [-3.3 - 0.3 * clamp01((l - 20.8) / 3), 1.0, -0.9], size: [1.0, 0.8, 0.04], g: 60, from: 2 },
    ...rod('tf-ice1-hold', [-3.3 + 0.3 * clamp01((l - 20.8) / 3), 0.6, -0.4 + 0.5 * clamp01((l - 20.8) / 3)], { from: 2 }),
    ...rod('tf-ice2-hold', [-3.3 - 0.3 * clamp01((l - 20.8) / 3), 0.6, -0.9], { from: 2 }),
    { id: 'tf-wells-back', kind: 'disc', material: 'stone', channel: 1, tint: '#26232a', pos: [3.3, 1.0, -0.5], radius: 0.68, thick: 0.04, g: 60, from: 2 },
    ...rod('tf-wells-hold', [3.3, 1.0 - 0.68, -0.5], { from: 2 }),
    { id: 'tf-wells', kind: 'spheres', material: 'mercury', channel: 2, radius: 0.08, points: Array.from({ length: 8 }, (_, i) => [3.3 + 0.45 * Math.cos((i / 8) * 2 * Math.PI), 1.0 + 0.45 * Math.sin((i / 8) * 2 * Math.PI) + (i === 0 ? 0.15 * clamp01((l - 24.6) / 2) : 0), -0.4]), g: 30, from: 2 },
    ...slate('tf-slate', [0, 2.35, -1.2], [
      { text: `bottom-up only      ${f2(V.TRUTH[0].a)}`, from: 0 },
      { text: `top-down only       ${f2(V.TRUTH[1].a)}`, from: 0 },
      { text: `both, matching      ${f2(V.TRUTH[2].a)}`, from: 1 },
      { text: `both, conflicting   ${f2(V.TRUTH[3].a)}`, from: 1 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const r = rowAt(l);
  return [
    lab('fl', 'bottom-up: the moving stimulus', [FL[0] + 0.5, FL[1] + 2.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 20.2, 20.8) }),
    lab('fr', 'top-down: attention\'s prime', [FR[0] - 0.5, FR[1] + 2.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 20.2, 20.8) }),
    lab('row', r < 0 ? '' : `${V.TRUTH[r].row}: MT- activity ${f2(V.TRUTH[r].a)}`, [0, -1.95, 0.8], { tone: 'gold', size: 'sm', alpha: win(l, 4.6, 5.2, 19.8, 20.4) }),
    lab('shelf', 'V2 · V4–PPC · STS', [0, 1.75, -1.4], { tone: 'dim', size: 'xs', alpha: win(l, 12.8, 13.4, 19.8, 20.4) }),
    lab('tr', 'transparency: two depths', [-3.3, 1.6, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 21.0, 21.6, 24.8, 25.4) }),
    lab('md', 'LIP: a ring that stores one choice', [3.3, 1.75, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 24.8, 25.4, 28.8, 29.4) }),
    lab('brk', 'a bowl cannot learn a new note; MSTv\'s weights do', [0, -1.95, 0.8], { tone: 'dim', size: 'xs', alpha: end(28.6) }),
  ];
});

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor', { size: [12, 0.06, 5] }),
  ember('cd-e1', [-2.6, FY + 0.15, 0.2]), ember('cd-e2', [-0.6, FY + 0.15, 0.2]),
  { id: 'cd-bead', kind: 'spheres', material: 'gold', channel: 2, tint: '#ffb04a', radius: 0.09, points: [[-1.6 + Math.sin(l * 1.4), FY + 0.35, 0.2]], g: 20, float: 'the bead of glow is a percept: nothing travels between the embers' },
  // the seal on its iron rod, carved with one brass arrow
  { id: 'cd-seal', kind: 'disc', material: 'wax', channel: 2, tint: '#9a2f2a', pos: [2.2, 0.0, 0], radius: 0.4, thick: 0.1, g: 80 },
  ...rod('cd-seal-hold', [2.2, -0.4, -0.02]),
  ...arrow('cd-ar', [1.95, 0, 0.08], 0, 0.45, { mat: 'brass', bead: 0.045 }),
  ...slate('cd-slate', [0, 1.9, -0.6], [{ text: 'summit glides · ends decide · MST captures' }], { h: 0.18 }),
], (l, end) => [
  lab('nx', 'next: tracking, heading and steering', [0, -1.5, 0.6], { tone: 'gold', size: 'sm', alpha: end(17.6) }),
]);

export const SETS_B = Object.freeze({ plaid: plaidSet, capture: capSet, 'tuning-forks': forkSet, coda: codaSet });
export { f1 };
