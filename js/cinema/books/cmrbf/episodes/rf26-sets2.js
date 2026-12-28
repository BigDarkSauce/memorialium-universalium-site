/**
 * Film rf26 (book cmrbf): its last seven scenes as sets for the shared dive kit (sluice, pathways, sticks, time, space, coda,
 * next). The sluice's gate lifts by the toy's thalamus [E − 2g]⁺ and its weight hangs by the striatum's pull s, from
 * brainmap.gate; the bead running along each route carries the product of the signs it has passed (gold +, stone −), computed
 * link by link; the stripes' crossings are found by rf26-film.stripeCrossings and the gears turn by the rack's whole teeth; the
 * path back has one stone for each of the book's twenty-six films, lit board by board.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, slate, SL, say, sluice, SLX, node, nodeW, hourglass, bell, stripes, gearOn, rack, stone, lock, house, TW, canal, basin, hash } from './rf26-kit.js';
import { metronome } from './rf25-kit.js';
import { lighthouse } from './rf24-kit.js';
import { T4, T5, T6, PLAY } from './rf26-play.js';
const sayY = say;
import { beatOf, onSlate } from './rf26-sets.js';
import * as V from './rf26-values.js';

const fmt = V.fmt; const BM = V.BM;
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const ink = (on) => (on ? 'gold' : 'chalk');
const brk = (text, pos, l, a = 1.0) => lab('brk', text, pos, { tone: 'light', size: 'xs', alpha: win(l, a, a + 0.8) });

// ================================================ sluice: the gate ==========================================================================
/** Cortex drive E and striatal pull s at moment l of the sluice scene. */
export function caseAt(l) {
  const b = beatOf(l, T6);
  if (b === 0) return [1, 0];
  if (b === 1) return [1, ease((l - T6[1] - 0.6) / 1.2)];
  if (b === 2) return [1, 1];
  if (b === 3) return V.CASES[Math.min(2, Math.floor((l - T6[3]) / 1.13))];
  if (b === 4) return [1, 1];
  return [1, l - T6[5] < 1.7 ? 0.5 : 0.75];
}
/** The sluice for a cortical drive E, striatal pull s and the output nucleus's tonic drive g0 (brainmap.gate). */
export function sluiceFor(id, E, s, l, o = {}) {
  const g0 = o.g0 ?? 1; const { g, thalamus } = BM.gate(E, s, { g0 });
  const up = g > 1e-9 && o.stuck ? 0 : clamp01(s / g0); // the rope lifts the weight as far as the pull carries it; a stuck weight stays
  return { g, thalamus, pieces: sluice(id, E, thalamus, o.stuck ? 0 : up, thalamus, l, { weight: Math.cbrt(g0) }) };
}
const TAGS = (id, g, th, E, s, show = true, g0 = null) => (show ? [
  sayY(`${id}-tE`, `cortex E = ${fmt(E, 0)}`, [-3.1, TOP + 0.75, 0.2], { h: 0.16, ink: 'chalk' }),
  sayY(`${id}-tg`, g0 === null ? `GPi g = ${fmt(g, 2)}` : `GPi g = ${fmt(g, 2)}, g₀ = ${fmt(g0, 1)}`, [SLX.gx + 1.15, SLX.head + 0.4, 0.1], { h: 0.16, ink: 'chalk' }),
  sayY(`${id}-ts`, `striatum s = ${fmt(s, 2)}`, [SLX.gx - 1.35, SLX.head + 0.0, 0.25], { h: 0.16, ink: 'chalk' }),
  sayY(`${id}-tt`, `thalamus ${fmt(th, 2)}`, [-0.45, TOP + 0.75, 0.6], { h: 0.18, ink: ink(th > 0.001) }),
] : []);
const sluiceSet = set('sl', (l) => {
  const [E, s] = caseAt(l); const S = sluiceFor('sl-s', E, s, l); const sl = onSlate('sluice', l);
  return [
    floor('sl-floor'), ...S.pieces, ...TAGS('sl', S.g, S.thalamus, E, s, !sl),
    ...slate('sl-pf', l, T6, [[2, 'g = [1 − s]⁺'], [2, 'thalamus = [E − 2g]⁺'], [3, 'E s → g → thalamus'], ...V.CASES.slice(0, 3).map(([e, ss], k) => [3, `${e} ${ss} → ${fmt(BM.gate(e, ss).g, 0)} → ${fmt(V.GATE[k], 0)}`])]),
  ];
}, (l) => [brk('real outputs are graded rates, not on or off', [-1.75, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ pathways: two signs ======================================================================
const ROWS = Object.freeze({
  direct: { y: TOP + 1.55, names: ['striatum', 'GPi', 'thalamus'], xs: [-4.0, -1.55, 0.6], signs: [-1, -1] },
  indirect: { y: TOP + 0.62, names: ['striatum', 'GPe', 'STN', 'GPi', 'thalamus'], xs: [-4.0, -2.65, -1.65, -0.65, 0.6], signs: [-1, -1, 1, -1] },
});
/** The sign carried after k links of a row (computed link by link, rf26-film.chainEffect). */
export const carried = (row, k) => (k === 0 ? 1 : Math.round(V.F.chainEffect(ROWS[row].signs.slice(0, k))));
function rowPieces(id, row, on, l, t0, o = {}) {
  const R = ROWS[row]; const z = 0; const h = 0.17; const n = R.names.length;
  const edges = R.names.map((w, i) => [R.xs[i] - nodeW(w, h) / 2, R.xs[i] + nodeW(w, h) / 2]);
  const pulse = on ? clamp01((l - t0 - 0.4) / 2.4) * (n - 1) : -1; const k = Math.floor(Math.max(0, pulse)); const u = pulse - k;
  const at = k >= n - 1 ? R.xs[n - 1] : edges[k][1] + (edges[k + 1][0] - edges[k][1]) * u;
  const sign = carried(row, Math.min(n - 1, pulse >= n - 1 ? n - 1 : k + (u > 0.5 ? 1 : 0)));
  return [
    ...R.names.flatMap((w, i) => node(`${id}-n${i}`, R.xs[i], R.y, z, w, { h, ink: on && i === n - 1 ? 'gold' : 'chalk' })),
    ...R.signs.flatMap((sg, i) => [
      { id: `${id}-rod${i}`, kind: 'bar', material: 'brass', channel: 1, a: [edges[i][1] + 0.02, R.y, z], b: [edges[i + 1][0] - 0.02, R.y, z], thick: 0.035, g: 16, float: 'a rod pinned between two plates' },
      say(`${id}-sg${i}`, sg > 0 ? '+' : '−', [(edges[i][1] + edges[i + 1][0]) / 2, R.y + 0.22, z + 0.05], { h: 0.24, ink: sg > 0 ? 'gold' : 'chalk' }),
    ]),
    ...(pulse >= 0 ? [{ id: `${id}-bead`, kind: 'spheres', material: sign > 0 ? 'gold' : 'stone', channel: 3, points: [[at, R.y + (k >= n - 1 ? 0.32 : 0), z + 0.12]], radius: 0.07, g: 20, float: 'a bead carried along the rod' }] : []),
    ...(o.result ? [say(`${id}-res`, `${R.signs.map((x) => (x > 0 ? '(+)' : '(−)')).join('')} = ${V.SIGN[row] > 0 ? '+' : '−'}`, [R.xs[n - 1], R.y - 0.4, z + 0.05], { h: 0.19, ink: ink(V.SIGN[row] > 0) })] : []),
  ];
}
const pathwaysSet = set('pw', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('pw-floor'),
    ...rowPieces('pw-d', 'direct', b === 1 || b >= 3, l, b === 1 ? T5[1] : -99, { result: b >= 1 }),
    ...rowPieces('pw-i', 'indirect', b >= 2, l, b === 2 ? T5[2] : -99, { result: b >= 2 }),
    say('pw-rd', 'direct', [-4.0, ROWS.direct.y + 0.38, 0.05], { h: 0.15, ink: 'chalk' }), say('pw-ri', 'indirect', [-4.0, ROWS.indirect.y + 0.38, 0.05], { h: 0.15, ink: 'chalk' }),
    ...(b >= 3 ? [say('pw-d1', 'D1: dopamine excites', [-2.2, ROWS.direct.y - 0.42, 0.1], { h: 0.19, ink: 'gold' }), say('pw-d2', 'D2: dopamine inhibits', [-2.2, ROWS.indirect.y - 0.42, 0.1], { h: 0.19, ink: 'chalk' })] : []),
  ];
}, (l) => [brk('signs multiply only for small, linear changes', [-1.55, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ sticks: too shut, too open ===============================================================
export const stuckAt = (l) => { const b = beatOf(l, T4); return b <= 1 ? { E: 1, s: 1, g0: V.STUCK.pd.g0, stuck: true, name: 'Parkinson\'s: too shut' } : b === 2 ? { E: 1, s: 0, g0: V.STUCK.hd.g0, stuck: false, name: 'chorea: too open' } : { E: 1, s: 1, g0: 1, stuck: false, name: 'a working gate' }; };
const sticksSet = set('st', (l) => {
  const c = stuckAt(l); const S = sluiceFor('st-s', c.E, c.s, l, { g0: c.g0, stuck: c.stuck });
  return [floor('st-floor'), ...S.pieces, ...TAGS('st', S.g, S.thalamus, c.E, c.s, true, c.g0)];
}, (l) => [brk('the diseases are far richer than one weight', [-1.75, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ time: hourglasses =========================================================================
const HGS = Object.freeze([0.55, 0.7, 0.85, 1.0, 1.15]);
const timeSet = set('tm', (l) => {
  const b = beatOf(l, T4); const tl = l - T4[1] - 0.3;
  return [
    floor('tm-floor'),
    ...HGS.flatMap((h, i) => hourglass(`tm-h${i}`, { foot: [-3.9 + 0.85 * i, TOP, 0], height: h, done: b >= 1 ? clamp01(tl / (2.2 * h)) : 0 }).pieces),
    ...bell('tm-bell', { top: [0.75, TOP + 1.35, -0.1], height: 0.45, swing: b === 0 ? 0.25 * Math.sin(3 * l) : 0, floorY: TOP }).pieces,
    say('tm-r0', ['tone, then a puff: the blink comes on time', 'fast glasses empty soon, slow ones late', 'longer intervals, wider spread', 'dive one: clocks of sand'][b], [-1.6, TOP + 1.75, -0.3], { h: 0.17 }),
  ];
}, (l) => [brk('cells peak smoothly; an hourglass stops abruptly', [-1.6, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ space: stripes and gears ==================================================================
const PATCH = Object.freeze({ c: [-3.25, 0.1], R: 0.95, s: 0.4 }); // 20 cm drawn as 0.4 units
export const CROSS = Object.freeze(V.F.stripeCrossings(PATCH.s, [0, 60, 120], PATCH.R * 0.98));
const GM = 0.008; const GX = [-1.35, -0.35, 0.7];
const spaceSet = set('sp', (l) => {
  const b = beatOf(l, T5); const fam = b < 2 ? 0 : 1 + Math.min(2, Math.floor((l - T5[2] - 0.3) / 0.9)); const d = b >= 3 ? Math.floor(Math.max(0, l - T5[3] - 0.5) * 6) : 0;
  const ang = [0, 60, 120].slice(0, fam);
  return [
    floor('sp-floor'),
    { id: 'sp-patch', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4640', pos: [PATCH.c[0], TOP + 0.02, PATCH.c[1]], size: [2 * PATCH.R, 0.02, 2 * PATCH.R], g: 60 },
    ...(b === 0 ? [{ id: 'sp-place', kind: 'cloud', material: 'light', body: false, g: 160, k: 0.9, points: (j) => { const a = 6.283 * hash(j, 11); const r = 0.22 * Math.sqrt(hash(j, 12)); return [PATCH.c[0] + 0.35 + r * Math.cos(a), TOP + 0.08 + 0.1 * hash(j, 13), PATCH.c[1] - 0.2 + r * Math.sin(a)]; } }] : []),
    ...(b === 1 || b === 2 ? [{ id: 'sp-grid', kind: 'spheres', material: 'gold', channel: 3, points: CROSS.map(([x, z]) => [PATCH.c[0] + x, TOP + 0.08, PATCH.c[1] + z]), radius: 0.05, g: 8 * CROSS.length, float: 'chalked firing marks lying on the floor' }] : []),
    ...(ang.length ? [stripes('sp-st', PATCH.c, PATCH.s, ang, PATCH.R)] : []),
    ...(b >= 3 ? [...V.GEARS.flatMap((n, i) => gearOn(`sp-g${i}`, GX[i], n, d, { mod: GM })), ...rack('sp-rk', -1.75, 1.7, d, { mod: GM })] : []),
    say('sp-r0', ['a place cell: one field', 'a grid cell: triangles', `crossings ${V.HEX20} cm apart`, `moved ${d} cm; the marks meet at ${V.LCM.big}`, 'dive two: gears of space'][b], [-1.6, TOP + 1.65, -0.3], { h: 0.19 }),
  ];
}, (l) => [brk('real grids are noisy; whole teeth meet exactly', [-1.6, TOP + 2.45, -1.8], l, 1.2)]);

// ================================================ coda: the path back =======================================================================
/** The 26 stepping stones along an S-curve from left to right, and which board (0..5) each film belongs to. */
export const PATH = Object.freeze(range(26).map((i) => { const u = i / 25; return [-4.3 + 4.75 * u, 0.85 * Math.sin(2 * Math.PI * u * 1.25) * 0.9]; }));
export const BOARD = Object.freeze([5, 4, 4, 4, 4, 5].reduce((a, n, k) => [...a, ...Array(n).fill(k)], [])); // rates 1-5, dynamics 6-9, nonlinear 10-13, signals 14-17, neuron 18-21, brain 22-26
export const BOARDS = Object.freeze(['rates', 'dynamics', 'nonlinear', 'signals', 'neuron', 'brain']);
function pathPieces(id, lit, l) {
  const [lx, lz] = [PATH[25][0] + 0.5, PATH[25][1] - 0.1];
  return [
    ...PATH.flatMap(([x, z], i) => [stone(`${id}-s${i}`, x, z, { s: 0.36, tint: i < lit ? '#e2b04a' : '#7d7568' })]),
    ...basin(`${id}-tank`, PATH[3][0], PATH[3][1] - 0.6, { r: 0.24, H: 0.3, level: 0.7 }),
    ...metronome(`${id}-mt`, PATH[10][0], PATH[10][1] - 0.55, l, { floorY: TOP }),
    ...lighthouse(`${id}-lh`, PATH[23][0] - 0.05, PATH[23][1] - 0.55, 0.62).pieces,
    ...lock(`${id}-lock`, lx, lz, { r: 0.3 }),
  ];
}
const codaSet = set('cd', (l) => {
  const b = beatOf(l, T6); const lit = BOARD.filter((k) => k <= b).length;
  const mid = (k) => { const idx = BOARD.map((x, i) => (x === k ? i : -1)).filter((i) => i >= 0); const x = idx.reduce((s, i) => s + PATH[i][0], 0) / idx.length; return x; };
  return [
    floor('cd-floor'), ...pathPieces('cd', lit, l),
    ...BOARDS.slice(0, b + 1).map((w, k) => say(`cd-b${k}`, w, [mid(k), TOP + 1.2 + (k % 2) * 0.3, -0.9], { h: 0.23, ink: ink(k === b) })),
  ];
});
const nextSet = set('nx', (l) => {
  const b = beatOf(l, T4);
  return [
    floor('nx-floor'), ...pathPieces('nx', 26, l),
    ...BOARDS.map((w, k) => say(`nx-b${k}`, w, [((BOARD.map((x, i) => (x === k ? PATH[i][0] : null)).filter((x) => x !== null)).reduce((s, x, _, a) => s + x / a.length, 0)), TOP + 1.08 + (k % 2) * 0.28, -0.9], { h: 0.21, ink: 'chalk' })),
    say('nx-r0', ['twenty-six films, one path', 'next: reward and emotion', 'vigilance · the gate · timing · space', 'the foundations end here'][b], [-1.6, TOP + 1.78, -0.9], { h: 0.19 }),
  ];
});

export const SETS2 = { sluice: sluiceSet, pathways: pathwaysSet, sticks: sticksSet, time: timeSet, space: spaceSet, coda: codaSet, next: nextSet };
void T5; void SL; void txt; void house; void TW; void canal; void PLAY;
