/**
 * Film c09 (book cmrb): scenes five to eight as sets for the shared dive kit. The search of the letter D, the prototypes it
 * meets and its match ratios are art.art1 at ρ 0.8 (./c09-values.js D_STEP); the offices' ON and OFF bars are dipole.steady
 * and dipole.arousalStep; the lever tilts by art.vigilance. The lever is exported for the hold (./c09-hold.js).
 */
import * as V from './c09-values.js';
import { floor, slate, FLOOR_Y, set, lab, win, clamp, clamp01, mix, beads, board, key, alarm, stones, bell, gauge, candle, txt, cloud } from './c09-kit.js';

const { f2, f3, sg } = V;
const FY = FLOOR_Y + 0.04;

// =============================================== cycle =====================================================================
const D = V.letter('D'); const nD = V.A.size(D);
const W_BEFORE = (() => { const t = V.RUN08.trace; const w = []; for (const s of t) { if (s.id === 'D') break; w[s.chosen] = s.w; } return w; })();
const RACK = [[-3.9, 0.95], [-3.9, -0.05], [-3.9, -1.05]]; const MAT = [-0.9, -0.1, 0]; const PIV = [2.5, 0.55, 0];
// the search, phase by phase: [start, tried category (-1 none), X*]
const TRY = [V.D_STEP.resets[0].j, V.D_STEP.resets[1].j];
function phase(l) {
  if (l < 9.4) return { k: -1, X: D };
  if (l < 18.2) return { k: TRY[0], X: V.A.and(D, W_BEFORE[TRY[0]]) };
  if (l < 27.0) return { k: TRY[1], X: V.A.and(D, W_BEFORE[TRY[1]]) };
  return { k: 2, X: D };
}
const reset = (l, j) => (j === TRY[0] && l >= 13.8) || (j === TRY[1] && l >= 22.6);
const rung = (l) => { const hits = [13.8, 22.6].filter((t) => l >= t && l < t + 3); return hits.length ? 0.4 * Math.sin((l - hits[0]) * 7) * (1 - (l - hits[0]) / 3) : 0; };
const cycleSet = set('cy', (l) => {
  const p = phase(l); const rho = 0.8; const net = V.A.vigilance(rho, nD, V.A.size(p.X)).net;
  const al = alarm('cy-al', PIV, net, { L: 1.2, k: 0.12 });
  const lift = (j) => (p.k === j && !reset(l, j) ? 0.25 : 0);
  return [
    floor('cy-floor', { size: [12, 0.06, 5] }),
    // the rack: keys and the prototypes they carry (A's, and B ∧ C)
    ...[0, 1].flatMap((j) => [
      ...key(`cy-k${j}`, [RACK[j][0], RACK[j][1] + lift(j), 0], { tint: reset(l, j) ? '#b8592e' : undefined }),
      board(`cy-pb${j}`, [RACK[j][0] + 1.0, RACK[j][1] + lift(j), 0], { cell: 0.13 }),
      beads(`cy-p${j}`, W_BEFORE[j], [RACK[j][0] + 1.0, RACK[j][1] + lift(j), 0.02], { cell: 0.13, mat: 'brass' }),
    ]),
    ...key('cy-k2', [RACK[2][0], RACK[2][1], 0], { from: 4 }),
    board('cy-pb2', [RACK[2][0] + 1.0, RACK[2][1], 0], { cell: 0.13, from: 4 }),
    beads('cy-p2', D, [RACK[2][0] + 1.0, RACK[2][1], 0.02], { cell: 0.13, mat: 'brass', from: 4 }),
    // the mat at F1: X, then X* for the key being tried
    board('cy-mat', MAT, { cell: 0.25, tint: '#3a3028' }),
    beads('cy-X', p.X, [MAT[0], MAT[1], 0.03], { cell: 0.25 }),
    beads('cy-off', D.map((v, i) => (v && !p.X[i] ? 1 : 0)), [MAT[0], MAT[1], 0.03], { cell: 0.25, mat: 'stone', tint: '#9a6a58' }),
    // the alarm: sand for ρ|I| on the left, a stone for each matched feature on the right, the gong above
    ...al.pieces,
    stones('cy-sand', [al.left[0], al.left[1] - 0.3, 0], nD, { tint: '#e9c58f' }),
    stones('cy-st', [al.right[0], al.right[1] - 0.3, 0], V.A.size(p.X)),
    bell('cy-gong', [PIV[0] + 1.6, PIV[1] + 0.7, 0], rung(l), { radius: 0.3, depth: 0.3 }),
    { id: 'cy-gpost', kind: 'bar', material: 'iron', channel: 1, a: [PIV[0] + 1.6, FY, -0.1], b: [PIV[0] + 1.6, PIV[1] + 0.95, -0.1], thick: 0.03, g: 20 },
    ...slate('cy-slate', [0.2, 2.35, -0.6], [
      { text: '(a) I → X at F1, I → A (gain ρ); X ⊣ A; T = S·z chooses Y', from: 0 },
      { text: '(b) Y → V = U·z;  X* = I ∧ V', from: 1 },
      { text: '(c) ρ|I| − |X*| > 0 ⇒ A fires, Y reset', from: 2 },
      { text: '(d) X restored; Y held off; Y* chosen', from: 3 },
    ], { h: 0.17 }),
  ];
}, (l, end) => {
  const p = phase(l); const X = V.A.size(p.X); const net = V.A.vigilance(0.8, nD, X).net;
  return [
    lab('I', `D: |I| = ${nD}`, [MAT[0], MAT[1] - 0.95, 0.3], { tone: 'light', size: 'sm', alpha: end(1.0) }),
    lab('X', p.k < 0 ? `before feedback X = I: net (ρ − 1)|I| = ${sg(net)}` : `|X*| = ${X}, match ${f3(X / nD)}: net ${sg(net)}`, [PIV[0], PIV[1] - 1.55, 0.3], { tone: net > 0 ? 'ember' : 'gold', size: 'sm', alpha: end(5.0) }),
    lab('k0', 'A\'s key', [RACK[0][0] + 1.0, RACK[0][1] + 0.55, 0.2], { tone: 'dim', size: 'xs', alpha: end(1.6) }),
    lab('k1', 'B-and-C key', [RACK[1][0] + 1.0, RACK[1][1] + 0.55, 0.2], { tone: 'dim', size: 'xs', alpha: end(1.8) }),
    lab('k2', 'blank key cut to D', [RACK[2][0] + 1.0, RACK[2][1] - 0.55, 0.2], { tone: 'gold', size: 'xs', alpha: end(27.6) }),
    lab('crash', 'the collapse of X is itself the signal to search', [0.2, -1.45, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 14.4, 15.0, 17.8, 18.2) }),
    lab('orient', 'orienting system: nonspecific thalamus, hippocampal system', [0.2, -1.45, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
    lab('brk', 'keys are not tried by a hand: freed activity flows to the next category', [0.2, -1.45, 0.6], { tone: 'dim', size: 'xs', alpha: end(31.4) }),
  ];
});

// =============================================== crier =====================================================================
const OFF_X = [-3.0, -1.5, 0, 1.5]; const ACTIVE = 1; const HALL_Y = FY;
const ON_STEADY = V.D.steady({ I: V.DIP.I, J: V.DIP.J, A: V.DIP.A, B: V.DIP.B }).on;
const crierSet = set('cr', (l) => {
  const rang = l >= 13.6; const swing = l > 9.6 && l < 16 ? 0.45 * Math.sin((l - 9.6) * 6) : 0;
  const drop = clamp01((l - 14.6) / 1.2);
  return [
    floor('cr-floor', { size: [12, 0.06, 5] }),
    { id: 'cr-hall', kind: 'slab', material: 'stone', channel: 1, tint: '#9a8a76', pos: [-0.75, HALL_Y + 1.2, -0.7], size: [6.6, 2.4, 0.2], g: 200, k: 0.5 },
    ...OFF_X.flatMap((x, i) => {
      const act = i === ACTIVE; const on = act && !rang ? ON_STEADY : 0; const off = act && rang ? V.REBOUND_ACTIVE : V.REBOUND_IDLE;
      return [
        { id: `cr-win${i}`, kind: 'disc', material: 'gold', channel: 2, tint: act && !rang ? '#ffd36b' : '#6a5a3a', pos: [x, HALL_Y + 1.6, -0.55], radius: 0.32, thick: 0.05, g: 40 },
        gauge(`cr-on${i}`, [x - 0.2, HALL_Y, 0.3], on, { scale: 6, thick: 0.12 }),
        gauge(`cr-off${i}`, [x + 0.2, HALL_Y, 0.3], off, { scale: 6, thick: 0.12, mat: 'rust' }),
        { id: `cr-offlamp${i}`, kind: 'disc', material: 'rust', channel: 2, pos: [x + 0.42, HALL_Y + 1.6, -0.5], radius: 0.12, thick: 0.04, g: 14, alpha: act && rang ? 1 : 0.15 },
        ...(act ? [{ id: `cr-file${i}`, kind: 'slab', material: 'chalk', channel: 1, pos: [x, mix(HALL_Y + 0.95, HALL_Y + 0.05, drop), 0.0], rot: [0, 0, 0.6 * drop], size: [0.42, 0.06, 0.3], g: 30 }] : []),
      ];
    }),
    // the watchman's tower and bell
    { id: 'cr-tower', kind: 'bar', material: 'stone', channel: 1, tint: '#7a7068', a: [3.4, FY, -0.4], b: [3.4, FY + 3.1, -0.4], thick: 0.16, g: 50 },
    bell('cr-bell', [3.4, FY + 3.0, -0.1], swing, { radius: 0.3, depth: 0.36 }),
    { id: 'cr-smoke', kind: 'cloud', material: 'smoke', body: false, g: 260, k: 0.7, from: 1, points: (j) => [2.6 + Math.sin(j * 0.7) * 0.2 * ((j % 37) / 37), FY + 1.0 + ((j * 0.618) % 1) * 2.2, -0.9] },
    // the timeline of three bells at the foot: P120, N200, P300
    ...[-1.6, 0, 1.6].map((x, i) => bell(`cr-tl${i}`, [x - 0.4, FY + 0.5, 1.4], 0, { radius: 0.16, depth: 0.2, from: 2 })),
    ...slate('cr-slate', [-0.7, 2.45, -0.8], [
      { text: 'arousal to every dipole: I → I* = I + ΔI', from: 1 },
      { text: 'OFF = f(I*) y₂ − f(I* + J) y₁', from: 1 },
      { text: 'J = 0 (idle):  y₁ = y₂  ⇒  OFF = 0', from: 1 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('att', 'offices: categories, each a gated dipole', [-0.75, HALL_Y + 2.55, -0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.8, 9.2) }),
  lab('or', 'watchman: sees smoke, not its cause', [3.4, FY + 3.6, 0], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 13.2, 13.6) }),
  lab('on', `active office: ON ${f3(ON_STEADY)}`, [OFF_X[ACTIVE], HALL_Y + 1.1, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 2.0, 2.6, 13.4, 13.8) }),
  lab('off', `after the bell: OFF ${f3(V.REBOUND_ACTIVE)} · idle ${f3(V.REBOUND_IDLE)}`, [OFF_X[ACTIVE] + 0.4, HALL_Y + 1.1, 0.6], { tone: 'ember', size: 'xs', alpha: end(14.0) }),
  lab('tl', 'P120 mismatch · N200 arousal · P300 reset', [0, FY + 0.05, 1.6], { tone: 'gold', size: 'xs', alpha: end(23.0) }),
  lab('pn', 'PN: top-down, conditionable, specific, match · N200: the opposite four', [-0.75, -1.2, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 22.6, 23.2, 25.6, 26.0) }),
  lab('brk', 'no clerk knows: the drop is a rebound in habituated dipoles', [-0.75, -1.2, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 22.0, 22.4) }),
]);

// =============================================== vigilance =================================================================
export const LEVER = Object.freeze({ pivot: [-0.2, 0.75, 0], L: 1.6 });
/**
 * The vigilance lever: stones |X*| hang at the right end (arm 1), sand |I| hangs on the left at arm ρ (the slider); the beam
 * tilts by the net torque ρ|I| − |X*|, sand side down when the net is positive.
 */
export function lever(id, rho, nI, nX, { from, to } = {}) {
  const { pivot: p, L } = LEVER; const net = V.A.vigilance(rho, nI, nX).net;
  const al = alarm(id, p, 0, { L, post: 1.6, from, to });
  const d = Math.abs(net) < 1e-9 ? 0 : clamp(Math.sign(net) * 0.06 + net * 0.08, -0.28, 0.28);
  const at = (s) => [p[0] + s * L * Math.cos(d), p[1] + s * L * Math.sin(d), p[2]];
  const le = at(-1); const re = at(1); const sl = at(-rho);
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    ...al.pieces.filter((x) => /-(post|wedge)$/.test(x.id)),
    { id: `${id}-beam2`, kind: 'bar', material: 'brass', channel: 1, a: le, b: re, thick: 0.035, g: 36, ...sh },
    ...Array.from({ length: 11 }, (_, i) => at(-i / 10)).map((q, i) => ({ id: `${id}-tick${i}`, kind: 'bar', material: 'iron', channel: 1, a: [q[0], q[1] - 0.05, 0.04], b: [q[0], q[1] + (i % 5 ? 0.04 : 0.09), 0.04], thick: 0.008, g: 4, ...sh })),
    { id: `${id}-hookL`, kind: 'bar', material: 'iron', channel: 1, a: sl, b: [sl[0], sl[1] - 0.35, 0], thick: 0.012, g: 8, ...sh },
    { id: `${id}-panL`, kind: 'bowl', material: 'brass', channel: 2, pos: [sl[0], sl[1] - 0.38, 0], radius: 0.28, depth: 0.1, g: 40, ...sh },
    { id: `${id}-hookR`, kind: 'bar', material: 'iron', channel: 1, a: re, b: [re[0], re[1] - 0.35, 0], thick: 0.012, g: 8, ...sh },
    { id: `${id}-panR`, kind: 'bowl', material: 'brass', channel: 2, pos: [re[0], re[1] - 0.38, 0], radius: 0.28, depth: 0.1, g: 40, ...sh },
    stones(`${id}-sand`, [sl[0], sl[1] - 0.38, 0], nI, { tint: '#e9c58f', ...sh }),
    stones(`${id}-st`, [re[0], re[1] - 0.38, 0], nX, sh),
    { id: `${id}-slider`, kind: 'slab', material: 'brass', channel: 1, pos: [sl[0], sl[1] + 0.06, 0.02], size: [0.12, 0.16, 0.12], g: 12, ...sh },
  ];
}
const rhoAt = (l) => (l < 13.2 ? 0.65 : l < 17.4 ? mix(0.65, 0.7, (l - 13.2) / 1.2) : l < 22.0 ? mix(0.7, 0.75, (l - 17.4) / 1.0) : l < 24.6 ? 0.8 : mix(0.8, 0.85, (l - 24.6) / 1.0));
const counts = (l) => (l < 22.0 ? [10, 7] : [V.A.size(V.EF.E), V.A.size(V.A.and(V.EF.E, V.EF.F))]);
/** The category row the hold also draws: prototypes of an ART 1 run, each on a small board, at y. */
export function rowOf(id, run, { y = -1.05, from } = {}) {
  const n = run.categories.length; const dx = Math.min(1.0, 7.6 / Math.max(1, n));
  return run.categories.flatMap((c, j) => { const x = (j - (n - 1) / 2) * dx; return [board(`${id}-b${j}`, [x, y, 0.6], { cell: 0.13, ...(from !== undefined ? { from } : {}) }), beads(`${id}-w${j}`, c.w, [x, y, 0.62], { cell: 0.13, mat: 'brass', ...(from !== undefined ? { from } : {}) })]; });
}
const vigSet = set('vg', (l) => {
  const rho = rhoAt(l); const [nI, nX] = counts(l);
  return [
    floor('vg-floor', { size: [12, 0.06, 5] }),
    ...lever('vg-lv', rho, nI, nX),
    bell('vg-gong', [LEVER.pivot[0], LEVER.pivot[1] + 1.5, -0.3], V.A.vigilance(rho, nI, nX).net > 1e-9 ? 0.3 * Math.sin(l * 7) : 0, { radius: 0.3, depth: 0.3 }),
    // E and F on 5 × 3 grids
    board('vg-Eb', [-3.5, 1.1, 0], { cols: 3, rows: 5, cell: 0.16, from: 4, to: 5 }), beads('vg-E', V.EF.E, [-3.5, 1.1, 0.02], { cols: 3, cell: 0.16, from: 4, to: 5 }),
    board('vg-Fb', [-2.7, 1.1, 0], { cols: 3, rows: 5, cell: 0.16, from: 4, to: 5 }), beads('vg-F', V.EF.F, [-2.7, 1.1, 0.02], { cols: 3, cell: 0.16, mat: 'brass', from: 4, to: 5 }),
    ...rowOf('vg-row', V.artRun(0.65, 8), { from: 5 }),
    ...slate('vg-slate', [3.6, 1.95, -0.5], [
      { text: 'net = ρ|I| − |X*|', from: 0 },
      { text: 'resonance ⇔ ρ|I| − |X*| ≤ 0', from: 1 },
      { text: 'search ⇔ ρ > |X*| / |I|', from: 2 },
      { text: 'before feedback X* = I: (ρ − 1)|I| ≤ 0', from: 3 },
    ], { h: 0.18, to: 5 }),
  ];
}, (l, end) => {
  const rho = rhoAt(l); const [nI, nX] = counts(l); const v = V.A.vigilance(rho, nI, nX);
  return [
    lab('n', `ρ = ${f2(rho)} · |I| = ${nI} · |X*| = ${nX} · net ${sg(v.net)}`, [LEVER.pivot[0], LEVER.pivot[1] + 2.15, 0.2], { tone: v.resonance ? 'gold' : 'ember', size: 'sm', alpha: win(l, 1.0, 1.6, 30.2, 30.6) }),
    lab('verdict', v.resonance ? 'resonance' : 'reset and search', [LEVER.pivot[0], LEVER.pivot[1] - 1.6, 0.4], { tone: v.resonance ? 'gold' : 'ember', size: 'sm', alpha: win(l, 13.4, 14.0, 30.2, 30.6) }),
    lab('ef', `E ∧ F = F: ${nX} of ${V.A.size(V.EF.E)} cells`, [-3.1, 0.35, 0.3], { tone: 'light', size: 'xs', alpha: end(22.4) }),
    lab('lever', 'sand hangs at lever arm ρ; stones at arm 1', [-2.0, -0.35, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
    lab('row', 'our 8 letters at ρ 0.65: the hold starts here', [0, -1.7, 0.8], { tone: 'light', size: 'xs', alpha: end(31.0) }),
    lab('brk', 'ρ is a gain set chemically, not a moving weight', [-2.0, -0.35, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 26.4, 27.0, 30.0, 30.4) }),
  ];
});

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor', { size: [12, 0.06, 5] }),
  ...candle('cd-cand', [3.4, FY, 0.8], 1),
  { id: 'cd-ring', kind: 'disc', material: 'gold', channel: 1, pos: [-3.4, 0.3, 0], radius: 0.55, thick: 0.1, g: 100 },
  beads('cd-p', V.RUN05.categories[0].w, [-3.4, 0.3, 0.08], { cell: 0.16, mat: 'brass' }),
  ...lever('cd-lv', 0.7, 10, 7),
  ...slate('cd-slate', [2.9, 1.9, -0.4], [{ text: 'tonic ρ + phasic burst' }, { text: 'nucleus basalis → ACh → layer 5' }], { h: 0.18 }),
], (l, end) => [
  lab('nx', 'next station: c10', [0, -1.5, 0.6], { tone: 'gold', size: 'sm', alpha: end(17.8) }),
]);

export const SETS_B = Object.freeze({ cycle: cycleSet, crier: crierSet, vigilance: vigSet, coda: codaSet });
export { txt, cloud, f2, f3 };
