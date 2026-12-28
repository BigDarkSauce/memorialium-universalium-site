/**
 * The sets of film c03's first six scenes (tubes, pie, derive-1 .. derive-4) for the shared dive kit: each scene is a list of
 * pieces at a moment (bodies the kit also turns into grains) and labels. Every number drawn or written comes from
 * js/core/cmrb/shunting.js: uncoupled cells (Fig. 2.20), the feedforward shunting network (Fig. 2.23), reflectance shares
 * (Fig. 2.17-2.18). Heights move as closed forms of scene time, so every frame stays a pure function of t.
 */
import { uncoupled, equilibrium, reflectanceShare } from '../../../../core/cmrb/shunting.js';
import { set, lab, win, f, txt, standSlate as slate, theatreOn as theatre, logLerp, tremble, clamp01, seatX, rowY, rowZ, FRONT_X, BACK_X, SEATS, floor, mercuryJar as kitMercuryJar, jarLevelY, pedestal, chalkBoard, easel, FLOOR_TOP } from './c03-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARC = 'wiring threads arc between rows';
/** The kit's mercury jar, its glass clear and its column silver, so it reads as mercury and not water (c03-kit is shared; its look is left alone). */
const mercuryJar = (...a) => { const j = kitMercuryJar(...a); return { ...j, pieces: j.pieces.map((p) => (/-glass$/.test(p.id) ? { ...p, tint: '#aeb3b8' } : /-fill$/.test(p.id) ? { ...p, tint: '#e6eaee' } : p)) }; };

export const P = Object.freeze({ A: 1, B: 1 });
/** The derivation's worked pattern (phase3 ch02.P): θ = (0.5, 0.3, 0.2). */
export const THETA = Object.freeze([0.5, 0.3, 0.2]);

// ---- tubes: twelve uncoupled cells ----------------------------------------------------------------------------------------
const RAW = [1, 2, 4, 7, 4, 2, 2, 3, 6, 9, 5, 2];
const RSUM = RAW.reduce((a, b) => a + b, 0);
/** Our two-peaked pattern on twelve cells (ratios summing to one). */
export const PATTERN = Object.freeze(RAW.map((r) => r / RSUM));
export const LEVELS = Object.freeze({ low: 0.3, mid: 8, high: 2000 });
const TX = (i) => -3.0 + i * 0.55; const TY0 = -1.6; const TH = 2.6;
/** Total input of the tubes scene at scene time l. */
export function tubesInput(l) {
  if (l < 7.6) return LEVELS.low;
  if (l < 11.2) return logLerp(LEVELS.low, LEVELS.mid, (l - 7.6) / 1.6);
  if (l < 18.4) return logLerp(LEVELS.mid, LEVELS.high, (l - 11.2) / 1.4);
  return logLerp(LEVELS.high, LEVELS.mid, (l - 18.4) / 1.6);
}
/** Each tube's level (0..1 of the ceiling) at scene time l: the uncoupled equilibrium plus a small tremble of noise (ours). */
export function tubesLevels(l) {
  const I = tubesInput(l); const x = uncoupled(PATTERN.map((t) => t * I), P);
  return x.map((v, i) => clamp01(v + tremble(l, i, 0.035)));
}
const levelsAt = (I) => uncoupled(PATTERN.map((t) => t * I), P);

const TB_BASE = -1.62; // the bench's upper face: the jars stand on it
const tubes = set('tb', (l) => {
  const lv = tubesLevels(l); const mid = levelsAt(LEVELS.mid);
  const out = [
    floor('tb'),
    { id: 'tb-bench', kind: 'slab', material: 'stone', channel: 1, pos: [0, (TB_BASE + FLOOR_TOP) / 2, 0], size: [7.4, TB_BASE - FLOOR_TOP, 0.9], g: 260, k: 0.45 },
    ...lv.flatMap((h, i) => mercuryJar(`tb-jar${i}`, [TX(i), TB_BASE, 0], h, { height: TH, radius: 0.17 }).pieces),
    ...slate('tb', [0, 1.85, -0.8], ['uncoupled:  xᵢ = B·Iᵢ / (A + Iᵢ)  →  B'], { h: 0.24 }),
    ...chalkBoard('tb-card', [4.6, -0.2, 0], [1.5, 1.1]),
    { id: 'tb-pattern', kind: 'band', material: 'gold', channel: 2, width: 0.05, path: PATTERN.map((t, i) => [4.0 + i * 0.11, -0.6 + 0.8 * (t / PATTERN[9]), 0.08]), g: 120 },
    { id: 'tb-mid', kind: 'band', material: 'gold', channel: 2, width: 0.07, float: 'a line drawn through the levels the pattern reaches, not an object', path: mid.map((v, i) => [TX(i), jarLevelY(TB_BASE, TH, v) + 0.04, 0.24]), from: 1, to: 2, g: 200 },
  ];
  for (let i = 0; i + 1 < PATTERN.length; i += 1) {
    const a = TX(i) + 0.15; const b = TX(i + 1) - 0.15; const m = (a + b) / 2;
    out.push({ id: `tb-thread${i}`, kind: 'tubes', material: 'thread', channel: 1, paths: [[[a, 0.1, 0], [m - 0.04, 0.1, 0]], [[m + 0.04, 0.1, 0], [b, 0.1, 0]]], thick: 0.012, from: 3, g: 30 });
  }
  return out;
}, (l, end) => {
  const I = tubesInput(l); const x = levelsAt(I); const lo = Math.min(...x); const hi = Math.max(...x);
  const state = l < 7.6 ? 'below the noise' : l < 11.2 ? 'the pattern shows' : l < 18.4 ? 'every column at B' : 'the pattern shows';
  return [
    lab('in', `total input I = ${I < 10 ? f(I, 1) : Math.round(I)}`, [0, 2.95, 0], { tone: 'gold', size: 'sm', alpha: end(1.2) }),
    lab('x', `x from ${f(lo)} to ${f(hi)}: ${state}`, [0, 2.6, 0], { tone: 'light', size: 'sm', alpha: end(1.6) }),
    lab('card', 'the input pattern θᵢ', [4.6, 0.55, 0], { tone: 'dim', size: 'xs', alpha: end(2.0) }),
    lab('noise', 'internal noise swamps it', [-1.5, -0.9, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.4, 5.0, 7.4, 7.8) }),
    lab('ceil', 'ceiling B: saturated', [0, 1.25, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 12.6, 13.2, 18.2, 18.6) }),
    lab('thr', 'real cells are coupled: interaction, not better tubes, is the cure', [0, -2.3, 0.6], { tone: 'light', size: 'xs', alpha: end(19.6) }),
  ];
});

// ---- pie: shares under a lamp, and the disk on its ring ---------------------------------------------------------------------
const PIE = [-2.4, -1.15, 0]; const PIE_R = 1.55;
/** The lamp's intensity on the pie at scene time l: dims to a tenth and brightens tenfold between 4.2 s and 11.8 s. */
export const lampAt = (l) => (l < 4.2 || l > 11.8 ? 1 : 10 ** Math.sin((2 * Math.PI * (l - 4.2)) / 7.6));
const grey = (v) => { const c = Math.round(255 * clamp01(v)); const h = c.toString(16).padStart(2, '0'); return `#${h}${h}${h}`; };
const tone = (hexA, k) => { const n = parseInt(hexA.slice(1), 16); const ch = [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(Math.min(255, c * k)).toString(16).padStart(2, '0')); return `#${ch.join('')}`; };
/** The three wall displays: (reflectance of disk, of ring, light on the disk). */
export const DISPLAYS = Object.freeze([{ Rd: 0.5, Ra: 0.4, Ld: 1 }, { Rd: 0.5, Ra: 0.2, Ld: 1 }, { Rd: 0.5, Ra: 0.4, Ld: 2 }]);
const DX = [0.9, 2.6, 4.3];
const wallLight = (l, k) => (k === 0 ? 1 + 9 * win(l, 13.0, 14.0, 15.0, 15.6) : 1);

const DISH_BOTTOM = PIE[1] + 0.03 - 0.28; const GAL_X = PIE[0] - 2.0; const GAL_Y = 2.75;
const pie = set('pi', (l) => {
  const L = lampAt(l); const shine = 0.5 + 0.7 * clamp01((Math.log10(L) + 1) / 2);
  let a = 0.3; const rim = PIE[1] + 0.03; const out = [
    floor('pi'),
    // the dish stands on a stone pedestal; the lamp hangs from a gallows beside it
    ...pedestal('pi-ped', PIE[0], PIE[2], DISH_BOTTOM - 0.01, { radius: 0.22 }),
    { id: 'pi-dish', kind: 'bowl', material: 'brass', channel: 1, pos: [PIE[0], rim, PIE[2]], radius: PIE_R + 0.08, depth: 0.28, g: 260, k: 0.45 },
    { id: 'pi-honey', kind: 'water', material: 'honey', channel: 2, pos: PIE, radius: PIE_R, tint: tone('#f0a530', shine), g: 420 },
    { id: 'pi-gal-post', kind: 'bar', material: 'wood', channel: 1, a: [GAL_X, FLOOR_TOP, 0], b: [GAL_X, GAL_Y + 0.05, 0], thick: 0.06, g: 30 },
    { id: 'pi-gal-foot', kind: 'slab', material: 'wood', channel: 1, pos: [GAL_X, FLOOR_TOP + 0.03, 0], size: [0.4, 0.06, 0.4], g: 14 },
    { id: 'pi-gal-arm', kind: 'bar', material: 'wood', channel: 1, a: [GAL_X, GAL_Y, 0], b: [PIE[0] + 0.06, GAL_Y, 0], thick: 0.05, g: 24 },
    { id: 'pi-gal-rod', kind: 'bar', material: 'iron', channel: 1, a: [PIE[0], GAL_Y - 0.04, 0], b: [PIE[0], 1.97, 0], thick: 0.02, g: 30 },
    { id: 'pi-gal-lamp', kind: 'spheres', material: 'glass', channel: 2, radius: 0.22, points: [[PIE[0], 1.75, 0]], g: 90 },
    { kind: 'cloud', material: 'fire', body: false, g: 160, k: 1.4, points: (j) => { const u = (j * 0.618034) % 1; const b = j * 2.4; return [PIE[0] + 0.07 * Math.cos(b) * (1 - u), 1.62 + 0.24 * u, 0.07 * Math.sin(b)]; } },
    { kind: 'cloud', material: 'light', body: false, g: 360, k: 0.5, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const w = (j * 0.5698403) % 1; const r = PIE_R * u * Math.sqrt(v); const ang = w * Math.PI * 2; return [PIE[0] + r * Math.cos(ang), 1.5 - (1.5 - PIE[1]) * u, r * Math.sin(ang)]; } },
  ];
  // three brass wires across the dish, from its centre to its rim, divide the honey into the shares
  THETA.forEach((t, i) => {
    const R = PIE_R + 0.06;
    out.push({ id: `pi-div-w${i}`, kind: 'bar', material: 'brass', channel: 1, a: [PIE[0], rim + 0.045, PIE[2]], b: [PIE[0] + R * Math.cos(a), rim + 0.045, PIE[2] + R * Math.sin(a)], thick: 0.03, g: 50 });
    a += t * 2 * Math.PI;
  });
  DISPLAYS.forEach((d, k) => {
    const La = wallLight(l, k); const Ld = d.Ld * wallLight(l, k);
    out.push(...easel(`pi-d${k}-ez`, { x: [DX[k] - 0.72, DX[k] + 0.72], y: [-0.2, 1.2], z: -0.2, d: 0.1, from: 1 }));
    out.push({ id: `pi-d${k}-ring`, kind: 'disc', material: 'stone', channel: 1, pos: [DX[k], 0.5, -0.2], radius: 0.7, thick: 0.1, tint: grey(0.12 + 0.8 * Math.min(1, d.Ra * La)), from: 1, g: 140 });
    out.push({ id: `pi-d${k}-disk`, kind: 'disc', material: 'stone', channel: 1, pos: [DX[k], 0.5, -0.1], radius: 0.32, thick: 0.1, tint: grey(0.12 + 0.8 * Math.min(1, d.Rd * Ld)), from: 1, g: 80 });
  });
  out.push(txt('?', [PIE[0], 0.55, 0.2], { h: 1.0, ink: 'gold', from: 2, g: 260 }));
  return out;
}, (l, end) => {
  let a = 0.3; const out = [];
  THETA.forEach((t, i) => { const m = a + t * Math.PI; out.push(lab(`s${i}`, `θ = ${f(t, 2)}`, [PIE[0] + 0.62 * PIE_R * Math.cos(m), PIE[1] + 0.1, PIE[2] + 0.62 * PIE_R * Math.sin(m)], { tone: 'ink', size: 'sm', alpha: end(2.6) })); a += t * 2 * Math.PI; });
  const L = lampAt(l);
  out.push(lab('lamp', `lamp × ${L < 1 ? f(L, 2) : f(L, 1)}  ·  shares 0.50 + 0.30 + 0.20 = 1`, [PIE[0], 2.45, 0], { tone: 'gold', size: 'sm', alpha: end(4.6) }));
  DISPLAYS.forEach((d, k) => {
    const th = reflectanceShare(d);
    const say = k === 0 ? (wallLight(l, 0) > 1.05 ? `all lit × ${f(wallLight(l, 0), 1)}: disk share ${f(reflectanceShare({ ...d, Ld: wallLight(l, 0), La: wallLight(l, 0) }))}` : `disk share ${f(th)}`)
      : k === 1 ? `darker ring: disk share ${f(th)}` : `disk lit × 2: disk share ${f(th)}`;
    out.push(lab(`d${k}`, say, [DX[k], -0.45 - 0.35 * (k % 2), 0], { tone: k === 2 ? 'ember' : 'gold', size: 'xs', alpha: end(13.4 + k * 1.2) }));
  });
  out.push(lab('q', 'the pie is given here; a cell must compute its own share', [PIE[0], -0.2, 0.4], { tone: 'light', size: 'xs', alpha: end(21.0) }));
  return out;
});

// ---- the theatre: derive-1, derive-2, derive-3 ------------------------------------------------------------------------------
const BOARD = [2.7, 0.15, 0];
const rowLabels = (occ, end, from = 1.4) => occ.map((v, i) => lab(`r${i}`, `x${'₀₁₂₃₄₅₆₇₈₉'[i + 1]} = ${f(v)}`, [seatX(SEATS - 1) + 0.1, rowY(i) + 0.55 + (i === 2 ? 0.3 : 0), rowZ(i)], { tone: 'gold', size: 'xs', alpha: end(from) }));
const crowdLabel = (I, end) => lab('I', `crowd I = ${I < 10 ? f(I, 1) : Math.round(I)}  ·  θ = 0.5, 0.3, 0.2`, [-2.9, 2.05, 0], { tone: 'light', size: 'sm', alpha: end(1.0) });

/** Total crowd of derive-1 at scene time l: 1, then a hundredfold. */
export const crowd1 = (l) => (l < 16.5 ? 1 : logLerp(1, 100, (l - 16.5) / 4.5));
const derive1 = set('d1', (l) => {
  const I = crowd1(l); const occ = uncoupled(THETA.map((t) => t * I), P);
  return [
    floor('d1'), ...theatre('d1-th', occ),
    ...slate('d1', BOARD, ['dx/dt = −A·x + (B − x)·Iᵢ', '0 = −A·x + (B − x)·Iᵢ', 'x = B·Iᵢ / (A + Iᵢ)', '  = B·θᵢ·I / (A + θᵢ·I)  →  B'], { h: 0.24, froms: [0, 1, 1, 2], w: 5.0 }),
  ];
}, (l, end) => {
  const I = crowd1(l); const occ = uncoupled(THETA.map((t) => t * I), P);
  const lo = uncoupled(THETA.map((t) => t * 1), P); const hi = uncoupled(THETA.map((t) => t * 100), P);
  return [
    crowdLabel(I, end), ...rowLabels(occ, end),
    lab('fill', 'front door: fills empty seats at (B − x)·Iᵢ', [FRONT_X + 0.3, rowY(2) + 1.25, rowZ(2)], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 11.4, 11.8) }),
    lab('decay', 'guests drift out at A·x', [seatX(3), rowY(0) - 0.45, rowZ(0) + 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.6, 9.2, 15.2, 15.6) }),
    lab('nums', `I = 1: ${lo.map((v) => f(v)).join('  ')}   ·   I = 100: ${hi.map((v) => f(v)).join('  ')}`, [BOARD[0], -1.55, 0.2], { tone: 'gold', size: 'xs', alpha: end(21.0) }),
    lab('slip', 'the book (p. 73) says "converge to zero": it means to equilibrium', [BOARD[0], -1.95, 0.2], { tone: 'dim', size: 'xs', alpha: end(24.0) }),
  ];
});

const wire = (i, k) => [[FRONT_X + 0.45, rowY(i) + 0.3, rowZ(i)], [FRONT_X + 0.95, (rowY(i) + rowY(k)) / 2 + 0.35, (rowZ(i) + rowZ(k)) / 2], [FRONT_X + 0.15, rowY(k) + 0.5, rowZ(k)]];
const own = (i) => [[FRONT_X + 0.45, rowY(i) + 0.56, rowZ(i)], [seatX(6), rowY(i) + 0.7, rowZ(i)], [seatX(2), rowY(i) + 0.45, rowZ(i)]];
const derive2 = set('d2', () => {
  const occ = uncoupled(THETA, P);
  const others = []; for (let i = 0; i < 3; i += 1) for (let k = 0; k < 3; k += 1) if (k !== i) others.push(wire(i, k));
  return [
    floor('d2'), ...theatre('d2-th', occ),
    ...slate('d2', BOARD, ['θᵢ = Iᵢ / (I₁ + I₂ + I₃)', 'Iᵢ above and below: θᵢ rises', 'Iₖ only below:  θᵢ falls', 'own row +,  every other row −'], { h: 0.24, froms: [0, 1, 2, 3], w: 5.0, inks: ['gold', 'gold', 'gold', 'gold'] }),
    { id: 'd2-own', kind: 'tubes', material: 'thread', channel: 1, tint: '#ffd36b', paths: [0, 1, 2].map(own), thick: 0.025, from: 1, g: 150, float: 'a wiring diagram: each row\'s excitation of itself, drawn as a thread' },
    { id: 'd2-others', kind: 'tubes', smooth: SMOOTH_ARC, material: 'thread', channel: 1, tint: '#e0603a', paths: others, thick: 0.02, from: 2, g: 200, float: 'a wiring diagram: each row\'s inhibition of the others, drawn as threads' },
  ];
}, (l, end) => [
  ...rowLabels(uncoupled(THETA, P), end),
  lab('ex', 'excites its own row', [seatX(5), rowY(2) + 0.95, rowZ(2)], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
  lab('in', 'inhibits every other row', [FRONT_X + 1.3, rowY(1) + 0.2, 0.3], { tone: 'ember', size: 'xs', alpha: end(12.6) }),
  lab('oc', 'on-centre, off-surround', [BOARD[0], -1.6, 0.2], { tone: 'gold', size: 'sm', alpha: end(16.0) }),
  lab('nec', 'a necessary sign pattern, not yet a proof that it suffices', [BOARD[0], -2.0, 0.2], { tone: 'dim', size: 'xs', alpha: end(19.0) }),
]);

/** Total crowd of derive-3 at scene time l. */
export const crowd3 = (l) => (l < 19.6 ? 1 : logLerp(1, 100, (l - 19.6) / 3.6));
const usher = (i, k) => [[FRONT_X + 0.2, rowY(k) + 0.62, rowZ(k)], [(FRONT_X + BACK_X) / 2, Math.max(rowY(i), rowY(k)) + 0.95, (rowZ(i) + rowZ(k)) / 2], [BACK_X, rowY(i) + 0.5, rowZ(i)]];
const derive3 = set('d3', (l) => {
  const I = crowd3(l); const occ = equilibrium(THETA.map((t) => t * I), P).x;
  const arcs = []; for (let i = 0; i < 3; i += 1) for (let k = 0; k < 3; k += 1) if (k !== i) arcs.push(usher(i, k));
  return [
    floor('d3'), ...theatre('d3-th', occ, { back: true }),
    { id: 'd3-arcs', kind: 'tubes', smooth: SMOOTH_ARC, material: 'thread', channel: 1, tint: '#e0603a', paths: arcs, thick: 0.015, g: 220, float: 'a wiring diagram: the other crowds\' pull on each row\'s back door, drawn as threads' },
    ...slate('d3', BOARD, ['Jᵢ = sum of Iₖ, k ≠ i  (the other crowds)', 'dx/dt = −A·x + (B − x)·Iᵢ − x·Jᵢ', '0 = −(A + Iᵢ + Jᵢ)·x + B·Iᵢ', 'Iᵢ + Jᵢ = I', 'xᵢ = B·Iᵢ / (A + I)', '    = θᵢ · B·I / (A + I)'], { h: 0.22, froms: [0, 0, 1, 2, 3, 3], w: 5.2 }),
  ];
}, (l, end) => {
  const I = crowd3(l); const eq = equilibrium(THETA.map((t) => t * I), P);
  const un = uncoupled(THETA.map((t) => t * 100), P);
  return [
    crowdLabel(I, end), ...rowLabels(eq.x, end),
    lab('usher', 'no usher: a leaving rate x·Jᵢ, set by the other crowds', [BACK_X + 0.3, rowY(2) + 1.15, rowZ(2)], { tone: 'ember', size: 'xs', alpha: win(l, 1.4, 2.0, 11.2, 11.8) }),
    lab('tot', `total ${f(eq.total)} < B  ·  settles in 1/(A + I) = ${f(1 / eq.rate)}`, [BOARD[0], -1.7, 0.2], { tone: 'gold', size: 'xs', alpha: end(16.4) }),
    lab('un', `uncoupled at I = 100 it was ${un.map((v) => f(v)).join('  ')}`, [BOARD[0], -2.05, 0.2], { tone: 'light', size: 'xs', alpha: end(24.0) }),
    lab('slip', 'the book\'s prose drops this B; its figure keeps it', [BOARD[0] + 1.2, -1.05, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 16.4, 17.0, 23.0, 23.4) }),
  ];
});

// ---- derive-4: the bounded total in mercury, and the membrane equation -------------------------------------------------------
const JX = [-3.6, -2.8, -2.0]; const TOTX = -0.9; const JY0 = -1.6; const JH = 2.6;
/** Brightness of derive-4 at scene time l (a thousandfold) and the shares (one row boosted between 8 s and 11.8 s). */
export const bright4 = (l) => logLerp(1, 1000, (l - 1.5) / 12);
export function shares4(l) {
  const u = win(l, 8.2, 9.2, 10.8, 11.6); const b = [0.7, 0.2, 0.1];
  return THETA.map((t, i) => t + (b[i] - t) * u);
}
const D4_BASE = JY0 - 0.02; // the bench's upper face
const DIAL = [-2.8, 1.85, -0.35];
const derive4 = set('d4', (l) => {
  const I = bright4(l); const eq = equilibrium(shares4(l).map((t) => t * I), P);
  const tot = mercuryJar('d4-tot', [TOTX, D4_BASE, 0], eq.total, { height: JH, radius: 0.22 });
  return [
    floor('d4'),
    { id: 'd4-bench', kind: 'slab', material: 'stone', channel: 1, pos: [-2.3, (D4_BASE + FLOOR_TOP) / 2, 0], size: [3.9, D4_BASE - FLOOR_TOP, 0.9], g: 160, k: 0.45 },
    ...eq.x.flatMap((v, i) => mercuryJar(`d4-jar${i}`, [JX[i], D4_BASE, 0], v, { height: JH, radius: 0.15 }).pieces),
    ...tot.pieces,
    // the ceiling B: a rust ring round the total's jar at the level a full share would reach
    { id: 'd4-tot-ceil', kind: 'ring', material: 'rust', channel: 1, pos: [TOTX, jarLevelY(D4_BASE, JH, 1), 0], radius: 0.235, thick: 0.02, rot: [Math.PI / 2, 0, 0], g: 40 },
    { id: 'd4-dial-post', kind: 'bar', material: 'wood', channel: 1, a: [DIAL[0], D4_BASE, DIAL[2]], b: [DIAL[0], DIAL[1], DIAL[2]], thick: 0.04, g: 30 },
    { id: 'd4-dial-gear', kind: 'gear', material: 'brass', channel: 1, pos: [DIAL[0], DIAL[1], DIAL[2] + 0.1], radius: 0.38, teeth: 12, angle: 0.6 * Math.log(I), thick: 0.12, g: 140 },
    ...slate('d4', [3.5, 0.35, -0.2], ['C·dV/dt = (V⁺ − V)·g⁺ + (V⁻ − V)·g⁻ + (Vₚ − V)·gₚ', 'V = xᵢ,  C = 1,  V⁺ = B,  V⁻ = Vₚ = 0', 'g⁺ = Iᵢ,  g⁻ = Jᵢ,  gₚ = A', 'dx/dt = (B − x)·Iᵢ − x·Jᵢ − A·x'], { h: 0.22, froms: [1, 2, 2, 2], from: 1 }),
  ];
}, (l, end) => {
  const I = bright4(l); const th = shares4(l); const eq = equilibrium(th.map((t) => t * I), P);
  return [
    lab('dial', `brightness I = ${Math.round(I)}`, [-2.8, 2.5, 0], { tone: 'gold', size: 'sm', alpha: end(1.2) }),
    ...eq.x.map((v, i) => lab(`c${i}`, f(v), [JX[i], D4_BASE + JH + 0.25, 0.2], { tone: 'light', size: 'xs', alpha: end(1.6) })),
    lab('tot', `total ${f(eq.total, 4)}`, [TOTX, D4_BASE + JH + 0.25, 0.2], { tone: 'gold', size: 'sm', alpha: end(1.6) }),
    lab('B', 'B: never reached', [TOTX + 1.35, jarLevelY(D4_BASE, JH, 1), 0.2], { tone: 'ember', size: 'xs', alpha: end(4.8) }),
    lab('cap', `shares ${th.map((t) => f(t, 2)).join(' · ')}: one up, the others down`, [-2.3, -2.15, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 8.4, 9.0, 11.6, 12.0) }),
    lab('prob', 'read as probabilities: 0.50 · 0.30 · 0.20, at any brightness', [-2.3, -2.15, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 16.0, 16.6, 19.2, 19.6) }),
    lab('hg', 'mercury is conserved; this total only approaches B', [-2.3, -2.45, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 19.0, 19.6) }),
    lab('same', 'the network of step 3, derived from the membrane', [3.5, -1.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(25.0) }),
  ];
});

export const SETS_A = { tubes, pie, 'derive-1': derive1, 'derive-2': derive2, 'derive-3': derive3, 'derive-4': derive4 };
