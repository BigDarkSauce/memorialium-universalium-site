/**
 * Film c16 (book cmrb): its last four scenes as sets for the shared dive kit. The continuity rows and curves are runs of the
 * resonance toy (T.continuity); the sieves' holes sit at log2(n p) and their gauges are Au.sieve's scores; the rope's knot
 * is the opponent balance of the Woodworth ITD (T.opponentITD).
 */
import * as V from './c16-values.js';
import { floor, FY, ownSet as set, lab, win, clamp01, mix, hash, txt, ease, sh, plotOn, polyline, logX, stepOf, circle, rod, FT, slateOn, hanger } from './c16-kit.js';
import { bell } from './c09-kit.js';

const { f0, f1, f2, f3 } = V;
const GOLD = '#e8c25a';

// =============================================== continuity ================================================================
const ROWS = [1.3, 0.3, -0.7]; const X0 = -4.5; const N0 = -2.7; const N1 = -1.0; const X1 = 0.3;
const RUNS = [V.COND[0].run, V.COND[1].run, V.COND[2].run];
const CP = { c: [2.85, 0.35, -0.4], w: 3.7, h: 3.0 };
const contSet = set('ct', (l) => {
  const pull = ease((l - 5.4) / 2.4); const P = plotOn('ct-p', CP.c, CP.w, CP.h, [0.6, 2.1], [0, 1], { from: 1, ticksX: [1, 1.3], ticksY: [V.RES.theta] });
  const curve = (i, mat, tint) => polyline(`ct-c${i}`, P.map, Array.from({ length: 76 }, (_, j) => { const t = 0.6 + (j / 75) * 1.5; return [t, V.T.resonanceAt(RUNS[i], t)]; }), { material: mat, tint, from: 1 });
  const golds = Array.from({ length: Math.round(24 * pull) }, (_, j) => { const u = j / 23; return [N1 - u * (N1 - N0), ROWS[0] + (hash(j, 9) - 0.5) * 0.06, 0.12]; });
  return [
    floor('ct-floor', { size: [12, 0.06, 5] }),
    ...ROWS.slice(0, 2).map((y, i) => ({ id: `ct-snow${i}`, kind: 'cloud', material: 'snow', body: false, g: 520, k: 1.1, points: (j) => [N0 + hash(j, 31 + i) * (N1 - N0), y + (hash(j, 37 + i) - 0.5) * 0.45, (hash(j, 41 + i) - 0.5) * 0.5] })),
    { id: 'ct-in', kind: 'tubes', material: 'thread', channel: 2, tint: GOLD, paths: ROWS.map((y) => [[X0, y, 0.1], [N0, y, 0.1]]), thick: 0.03, straight: true, g: 120 },
    { id: 'ct-out', kind: 'tubes', material: 'thread', channel: 2, tint: GOLD, paths: [ROWS[0], ROWS[2]].map((y) => [[N1, y, 0.1], [X1, y, 0.1]]), thick: 0.03, straight: true, g: 80 },
    golds.length > 1 && { id: 'ct-gold', kind: 'spheres', material: 'gold', channel: 3, radius: 0.045, points: golds, g: 60 },
    ...ROWS.map((y, i) => ({ id: `ct-knot${i}`, kind: 'spheres', material: 'glass', channel: 2, radius: 0.07, points: [[X0 - 0.1, y, 0.1]], g: 12 })),
    ...rod('ct-knot-post', [X0 - 0.1, ROWS[0] + 0.07, 0.1]),
    ...rod('ct-out-post', [X1 + 0.03, ROWS[0] + 0.03, 0.1]),
    txt('ct-r1', 'tone · noise · tone', [X0, ROWS[0] + 0.32, 0.1], { h: 0.17, align: 'left' }),
    txt('ct-r2', 'tone · noise', [X0, ROWS[1] + 0.32, 0.1], { h: 0.17, align: 'left' }),
    txt('ct-r3', 'tone · silence · tone', [X0, ROWS[2] + 0.32, 0.1], { h: 0.17, align: 'left' }),
    ...P.pieces,
    { id: 'ct-th', kind: 'tubes', material: 'chalk', channel: 2, paths: [[P.map(0.6, V.RES.theta), P.map(2.1, V.RES.theta)]], thick: 0.01, straight: true, g: 40, from: 1 },
    curve(0, 'brass', '#ffcf4a'), curve(1, 'chalk'), curve(2, 'iron', '#c0584a'),
    txt('ct-tt', `θ = ${f2(V.RES.theta)}`, [CP.c[0] + CP.w / 2 - 0.45, P.map(0, V.RES.theta)[1] + 0.14, CP.c[2] + 0.2], { h: 0.13, ink: 'chalk', from: 1 }),
  ];
}, (l, end) => [
  lab('h1', 'heard: one tone, noise in another stream', [X1 + 0.2, ROWS[0] - 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
  lab('h2', 'heard: the tone stops', [X1 + 0.2, ROWS[1] - 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
  lab('h3', 'heard: silence', [X1 + 0.2, ROWS[2] - 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.2) }),
  lab('pl', 'r(t): gold row 1, chalk row 2, red row 3', [CP.c[0], CP.c[1] + CP.h / 2 + 0.25, CP.c[2]], { tone: 'light', size: 'xs', alpha: end(17.6) }),
  lab('lb', 'awareness lags its causes (compare Libet\'s 150 to 300 ms)', [CP.c[0], CP.c[1] - CP.h / 2 - 0.3, CP.c[2]], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('long', `a noise of 0.6 breaks it: lowest r ${f2(V.LONG.minMid)}`, [CP.c[0], CP.c[1] - CP.h / 2 - 0.3, CP.c[2]], { tone: 'dim', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 29.8) }),
  lab('brk', 'gold beads: flakes selected by the expected tone', [N0 + 0.8, ROWS[0] - 0.55, 0.3], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
]);

// =============================================== harmonic sieve ============================================================
const KX = 2.15; const FX0 = 100; const LX0 = -4.1;
const fx = (f) => logX(f, FX0, LX0, KX);
const TRAY_Y = -1.35; const ROW_Y = (i) => -0.55 + i * 0.42;
const BEADS = [[220, 440, 660], [440, 660, 880], [1020, 1120, 1220]];
const SCORES = [V.SCORES_FULL, V.SCORES_MISS, V.SCORES_MISS];
const SV_STARTS = [0, 21.6, 25.8];
const sieveSet = set('hs', (l) => {
  const k = stepOf(l, SV_STARTS); const sc = SCORES[k]; const win2 = sc.indexOf(Math.max(...sc));
  const fall = ease((l - (k === 0 ? 2.0 : SV_STARTS[k] + 0.6)) / 2.2); const lid = ease((l - 30.4) / 1.4);
  const caught = ROW_Y(win2) + 0.08;
  return [
    floor('hs-floor', { size: [12, 0.06, 5] }),
    { id: 'hs-tray', kind: 'slab', material: 'glass', channel: 1, pos: [0, TRAY_Y, 0], size: [8.6, 0.08, 0.6], g: 160, k: 0.5 },
    ...[-3.6, 3.6].map((x, i) => ({ id: `hs-tray-leg${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a524a', pos: [x, (TRAY_Y - 0.04 + FT) / 2, 0], size: [0.3, TRAY_Y - 0.04 - FT, 0.5], g: 40, k: 0.4 })),
    ...rod('hs-rack-postL', [LX0 - 0.24, ROW_Y(4) + 0.03, -0.05]), ...rod('hs-rack-postR', [fx(1400) + 0.32, ROW_Y(4) + 0.03, -0.05]),
    { id: 'hs-ticks', kind: 'tubes', material: 'chalk', channel: 2, paths: [110, 220, 440, 880].map((f) => [[fx(f), TRAY_Y + 0.05, 0.31], [fx(f), TRAY_Y - 0.12, 0.31]]), thick: 0.012, straight: true, g: 30 },
    ...[110, 220, 440, 880].map((f) => txt(`hs-f${f}`, String(f), [fx(f), TRAY_Y - 0.3, 0.32], { h: 0.14, ink: 'chalk' })),
    ...V.CANDS.flatMap((p, i) => {
      const holes = []; for (let n = 1; n * p <= 1400; n += 1) holes.push([fx(n * p), ROW_Y(i), 0]);
      const won = i === win2 && fall > 0.95;
      return [
        { id: `hs-row${i}`, kind: 'bar', material: 'brass', channel: 1, a: [LX0 - 0.2, ROW_Y(i), -0.05], b: [fx(1400) + 0.29, ROW_Y(i), -0.05], thick: won ? 0.035 : 0.018, g: 40, tint: won ? '#ffd75a' : '#6b5a3a' },
        { id: `hs-holes${i}`, kind: 'spheres', material: 'brass', channel: 2, radius: 0.05, points: holes, g: 40 },
        { id: `hs-g${i}`, kind: 'bar', material: 'gold', channel: 3, a: [fx(1400) + 0.35, ROW_Y(i), 0], b: [fx(1400) + 0.37 + 0.4 * sc[i], ROW_Y(i), 0], thick: 0.06, g: 20 },
        txt(`hs-p${i}`, `${p}`, [LX0 - 0.55, ROW_Y(i), 0.05], { h: 0.13, ink: 'chalk' }),
      ];
    }),
    ...[0, 1, 2].map((s) => ({ id: `hs-bd${s}`, kind: 'spheres', material: 'glass', channel: 2, tint: '#cfeeff', radius: 0.11, from: s === 0 ? 0 : s, to: s + 1, float: 'beads dropped onto the sieves, in the air only while they fall', points: BEADS[s].map((f) => [fx(f), s === 2 ? mix(2.2, TRAY_Y + 0.12, fall) : mix(2.2, caught, fall), 0.12]), g: 40 })),
    { id: 'hs-lid', kind: 'slab', material: 'iron', channel: 1, pos: [0.3, ROW_Y(win2) + 0.25, 0.05 + (1 - lid) * 1.6], size: [7.6, 0.05, 0.4], g: 60, from: 3, float: 'the lid slides in from the front, between two rows, and rests on the winning sieve\'s beads' },
    ...slateOn('hs-sl', [0, 2.25, -1.4], [
      `fₙ = n f₀:  log₂ n = 0, 1, ${f3(V.H220.log2[2])}, 2`,
      'gammatone bank → log spectrum → sieves compete',
      `fₙ = 100 n + 20:  1120/11 = ${f1(V.DEBOER.pitch)} Hz`,
    ], { h: 0.16, from: 0, froms: [0, 0, 2] }),
  ];
}, (l, end) => {
  const k = stepOf(l, SV_STARTS); const sc = SCORES[k];
  return [
    lab('ax', 'log frequency (Hz) →', [fx(1400) - 0.4, TRAY_Y + 0.25, 0.4], { tone: 'dim', size: 'xs', alpha: end(1.2) }),
    lab('sc', `scores: ${V.CANDS.map((p, i) => `${p}: ${f2(sc[i])}`).join(' · ')}`, ([0, TRAY_Y - 0.6, 0.4]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 30.0, 30.4) }),
    lab('mf', 'no bead at 220, yet the 220 sieve still wins: the missing fundamental', [0, TRAY_Y + 0.35, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 22.4, 23.0, 25.4, 25.8) }),
    lab('ps', `no component at ${f1(V.DEBOER.pitch)} or at 100 Hz`, [fx(1120), TRAY_Y + 0.4, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 26.6, 27.2, 29.4, 29.8) }),
    lab('brk', 'an iron lid clamps the learned template: ART, not brass', ([0, TRAY_Y - 0.6, 0.4]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'ember', size: 'xs', alpha: end(30.6) }),
  ];
});

// =============================================== tug of war ================================================================
const POSTL = [-2.2, FY, 1.0]; const POSTR = [2.2, FY, 1.0]; const ROPE_Y = FY + 0.95; const SRC_R = 2.7;
const azAt = (l) => 65 * Math.sin(0.26 * l);
const srcAt = (az, r = SRC_R) => [r * Math.sin(az * V.DEG), FY + 0.45, -r * Math.cos(az * V.DEG)];
const knotAt = (b) => [b * 1.95, ROPE_Y - 0.06 * (1 - b * b), POSTL[2]];
const AZ2 = -35;
const tugSet = set('tw', (l) => {
  const az = azAt(l); const b = V.knotFor(az); const src = srcAt(az); const s2 = srcAt(AZ2, SRC_R + 0.7);
  const rope = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [mix(POSTL[0] + 0.09, POSTR[0] - 0.09, u), ROPE_Y - 0.06 * Math.sin(Math.PI * u), POSTL[2]]; });
  const rr = ((l * 0.9) % 1) * 2.4;
  const shroud = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [src[0] + 0.45 * Math.cos(a), src[1] + 0.35, src[2] + 0.45 * Math.sin(a)]; });
  const gridOn = win(l, 13.4, 14.4, 16.4, 17.2);
  return [
    floor('tw-floor', { size: [12, 0.06, 7] }),
    { id: 'tw-head', kind: 'spheres', material: 'stone', channel: 1, tint: '#8d8679', radius: 0.6, points: [[0, FY + 0.6, 0.0]], g: 80 },
    { id: 'tw-pl', kind: 'bar', material: 'stone', channel: 1, a: POSTL, b: [POSTL[0], ROPE_Y + 0.1, POSTL[2]], thick: 0.09, g: 30 },
    { id: 'tw-pr', kind: 'bar', material: 'stone', channel: 1, a: POSTR, b: [POSTR[0], ROPE_Y + 0.1, POSTR[2]], thick: 0.09, g: 30 },
    { id: 'tw-rope', kind: 'tubes', material: 'thread', channel: 2, paths: [rope], thick: 0.025, g: 80 },
    { id: 'tw-knot', kind: 'spheres', material: 'glass', channel: 3, radius: 0.11, points: [knotAt(b)], g: 20 },
    { id: 'tw-src', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.13, points: [src], g: 20 },
    ...rod('tw-src-stand', [src[0], src[1] - 0.13, src[2]], { mat: 'brass' }),
    { id: 'tw-wave', kind: 'tubes', material: 'chalk', channel: 2, paths: [circle([0, 0, 0], 1, 40).map(([x, y]) => [src[0] + rr * x, FY + 0.04, src[2] + rr * y])], thick: 0.01, g: 60, alpha: 1 - rr / 2.4 },
    { id: 'tw-s2', kind: 'spheres', material: 'brass', channel: 3, radius: 0.12, points: [s2], g: 20, from: 2 },
    ...rod('tw-s2-stand', [s2[0], s2[1] - 0.12, s2[2]], { mat: 'brass', from: 2 }),
    { id: 'tw-k2', kind: 'spheres', material: 'brass', channel: 3, radius: 0.1, points: [knotAt(V.knotFor(AZ2))], g: 20, from: 2 },
    { id: 'tw-grid', kind: 'grid', material: 'iron', channel: 1, pos: [0, FY + 0.03, -1.3], rot: [-Math.PI / 2, 0, 0], xs: [-2, -1, 0, 1, 2], ys: [-0.8, 0, 0.8], thick: 0.015, g: 80, from: 1, to: 2 },
    { id: 'tw-gx', kind: 'bar', material: 'rust', channel: 2, a: [-2.2, FY + 0.1, -0.4], b: [2.2, FY + 0.1, -2.2], thick: 0.04, g: 30, from: 1, to: 2, alpha: gridOn },
    { id: 'tw-shroud', kind: 'band', material: 'gold', channel: 3, path: shroud, width: 0.12, closed: true, g: 40, alpha: win(l, 21.4, 22.4), float: 'attention drawn as a ring round the source, not a thing' },
    ...slateOn('tw-sl', [0, 1.7, -3.6], [
      `ITD = 0.2 m / 343 m/s = ${f3(V.ITD_MS)} ms`,
      `phase unambiguous below 1/(2 ITD) = ${f0(V.PHASE_HZ)} Hz`,
      `Woodworth r(θ + sin θ)/c: ${f3(V.WOOD90)} ms at 90°`,
      `1500 Hz: wavelength ${f3(V.WAVE1500)} m, the head shadows: ILD`,
    ], { h: 0.16, from: 0 }),
  ];
}, (l, end) => {
  const az = azAt(l); const b = V.knotFor(az);
  return [
    lab('kn', `source ${f0(az)}° · knot ${V.mn(b)}`, [knotAt(b)[0], ROPE_Y + 0.4, POSTL[2]], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
    lab('L', 'left ear', [POSTL[0], ROPE_Y + 0.85, POSTL[2]], { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('R', 'right ear', [POSTR[0], ROPE_Y + 0.85, POSTR[2]], { tone: 'light', size: 'xs', alpha: end(1.0) }),
    lab('op', 'opponent ITD cells (Magezi and Krumbholz): no map (Kong et al.)', [0, FY + 0.15, -1.3], { tone: 'dim', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
    lab('brk', 'the grid is crossed out: only the rope\'s balance', [0, FY - 0.25, -1.3], { tone: 'ember', size: 'xs', alpha: win(l, 14.4, 15.0, 16.8, 17.2) }),
    lab('fx', 'Colburn\'s f–τ plane: frequency placed by its delay', [0, FY + 0.15, 2.4], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
    lab('ag', 'What lost, Where kept: heard but not recognised', [0, FY + 0.15, 2.4], { tone: 'light', size: 'xs', alpha: end(29.8) }),
  ];
});

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor', { size: [12, 0.06, 5] }),
  ...slateOn('cd-a', [-0.6, 1.25, -0.4], ['a difference that falls silent'], { h: 0.26, font: 'serif', from: 0 }),
  ...slateOn('cd-b', [0.6, 0.0, -0.1], ['a resonance that rings'], { h: 0.26, font: 'serif', from: 0 }),
  { id: 'cd-post', kind: 'bar', material: 'brass', channel: 1, a: [3.0, FT, 0.2], b: [3.0, 1.8, 0.2], thick: 0.07, g: 30 },
  { id: 'cd-wire', kind: 'tubes', material: 'brass', channel: 2, paths: [[[1.9, 1.25, 0.2], [2.92, 1.25, 0.2]]], thick: 0.02, straight: true, g: 40 },
  { id: 'cd-tip', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[1.9, 1.25, 0.2]], g: 16 },
  bell('cd-bell', [-2.9, 0.35, 0.2], 0.25 * Math.sin(2.5 * l), { radius: 0.3, depth: 0.4 }),
  ...hanger('cd-bell-hg', [-2.9, 0.75, 0.2], { side: -0.7 }),
  { id: 'cd-snow', kind: 'cloud', material: 'snow', body: false, g: 300, k: 1, points: (j) => [(hash(j, 91) - 0.5) * 9, -1.2 + hash(j, 93) * 3.6, -1.5 + hash(j, 97) * 1.0] },
], (l, end) => [
  lab('nx', 'next: c17, working memory, numbers and chunks', [0, -0.9, 0.6], { tone: 'gold', size: 'sm', alpha: end(16.6) }),
]);

export const SETS_B = Object.freeze({ continuity: contSet, 'harmonic-sieve': sieveSet, 'tug-of-war': tugSet, coda: codaSet });
