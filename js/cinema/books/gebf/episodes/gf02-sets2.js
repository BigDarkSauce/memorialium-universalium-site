/**
 * Film gf02 (book gebf): scenes seven to twelve as sets for the shared dive kit. The horses' row breaks where the computed
 * overlap is empty; the 2^n > n^2 row falls as far as js/core/gebf/gf02-cinema.js chain says; the dolls open and close by the
 * bracket string's own counts (depths); the Catalan counts, the readings and their truth values are computed (./gf02-values.js).
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, slate, wordSlate, strike, stone, stoneAt, FLOOR_Y, domino, ease, dominoRow, doll, hourglass, staircase, walker, clamp01 } from './gf02-kit.js';

import * as V from './gf02-values.js';

const pad = (lines) => { const w = Math.max(...lines.map((s) => s.length)); return lines.map((s) => s.padEnd(w)); };

// ================================================ horses =================================================================
const HX0 = -2.4;
const horses = set('ho', (l) => {
  const h = dominoRow('ho-h', { claim: V.CLAIMS.horses, base: 1, n0: 1, n1: 7, x0: HX0, start: 9.6, l, to: 1 });
  const p = dominoRow('ho-p', { claim: V.CLAIMS.pow2sq, base: 0, n0: 0, n1: 9, x0: HX0 - 0.8, start: 18.6, l, from: 1 });
  return [
    floor('ho-floor'), ...h.pieces, ...p.pieces,
    // two horses, two colours: the groups of one horse each share nobody
    stone('ho-a', [h.xs[0], FLOOR_Y + 0.19, 0.55], { tint: '#3a3430', r: 0.16, to: 1 }),
    stone('ho-b', [h.xs[1], FLOOR_Y + 0.19, 0.55], { tint: '#e9dcc4', r: 0.16, to: 1 }),
    ...wordSlate('ho-sl', [0.4, 2.0, -0.6], pad(['n horses, one colour?', `overlap at 1 → 2: ${V.HORSE_OVERLAP[0]}`, `overlap at 2 → 3: ${V.HORSE_OVERLAP[1]}`, 'two colours: P(2) false']).map((text, i) => ({ text, alpha: win(l, 1.0 + i * 3.2, 1.6 + i * 3.2) })), { to: 1, ink: 'chalk', lit: l > 8.8 ? 1 : -1 }),
    ...wordSlate('ho-sl2', [0.4, 2.0, -0.6], pad(['claim: 2^n > n²', `false at n = ${V.POW2SQ_FALSE.join(', ')}`, 'n = 4: 16 = 16']).map((text) => ({ text })), { from: 1, ink: 'chalk', lit: 2 }),
  ];
}, (l, end) => [
  lab('hb', 'base: one horse', [HX0 - 1.05, FLOOR_Y + 0.55, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 17.0, 17.4) }),
  lab('hg', 'the gap: no horse in both groups', [HX0 + 0.75, FLOOR_Y + 1.25, 0.4], { tone: 'ember', size: 'sm', alpha: win(l, 9.2, 9.8, 17.0, 17.4) }),
  lab('h2', 'drop the first: {second} · drop the second: {first}', [HX0 + 2.2, FLOOR_Y + 1.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 17.0, 17.4) }),
  lab('hm', 'our model: horses in two colours', [1.6, 0.6, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 1.4, 2.0, 17.0, 17.4) }),
  lab('pf', `rust: P(n) false, n = ${V.POW2SQ_FALSE.join(', ')}`, [HX0 - 0.8 + 3 * 0.62 + 0.9, FLOOR_Y - 0.36, 0.6], { tone: 'ember', size: 'xs', alpha: end(18.0) }),
  lab('pg', 'the gap: P(1) holds, P(2) fails', [HX0 - 0.8 + 1 * 0.62 + 0.45, FLOOR_Y + 1.35, 0.4], { tone: 'gold', size: 'xs', alpha: end(19.6) }),
]);

// ================================================ stairs =================================================================
const ST = staircase('stp', -1.9, 6, { run: 0.62, rise: 0.38 });
const stairs = set('st', (l) => {
  const u = clamp01((l - 2.0) / 9.0) * (ST.treads.length - 1); const i = Math.min(ST.treads.length - 2, Math.floor(u)); const v = ease(u - i);
  const a = ST.treads[i]; const b = ST.treads[i + 1];
  const foot = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + Math.sin(Math.PI * v) * 0.18, 0.1];
  return [
    floor('st-floor'), ...ST.pieces,
    ...walker('st-w', foot).map((p) => (foot[1] > Math.min(a[1], b[1]) + 0.02 && v > 0.02 && v < 0.98 ? { ...p, float: 'the walker mid-stride, between two treads' } : p)),
    ...wordSlate('st-sl', [0.3, 2.1, -0.8], pad(['strong:  all P(k), k < n ⇒ P(n)', 'least element in every A ≠ ∅', 'no endless descent in ℕ']).map((text, i) => ({ text, alpha: win(l, 0.8 + i * 4.1, 1.4 + i * 4.1) })), { ink: 'chalk', lit: l > 8.6 ? 2 : l > 4.4 ? 1 : 0, h: 0.22 }),
  ];
}, (l, end) => [
  lab('fl', 'the floor: 0', [ST.treads.at(-1)[0] + 0.6, FLOOR_Y + 0.25, 0.6], { tone: 'gold', size: 'sm', alpha: end(9.0) }),
]);

// ================================================ dolls ==================================================================
const WORD = '(()())'; const CX = (i) => -2.4 + i * 0.95; const READ0 = 14.4; const READ_DT = 0.95;
const DEPTHS = V.C.depths(WORD);
/** The doll each '(' opens, with the index of the ')' that closes it (matched by the counts). */
const PAIRS = (() => { const st = []; const out = []; [...WORD].forEach((c, i) => { if (c === '(') st.push(i); else out.push([st.pop(), i]); }); return out.sort((x, y) => x[0] - y[0]); })();
const TINTS = ['#b8423a', '#3f6fa0', '#5f8a3a'];
const dolls = set('dl', (l) => {
  const cur = Math.floor((l - READ0) / READ_DT); const reading = l >= READ0;
  const depthNow = reading ? (cur >= 0 ? DEPTHS[Math.min(WORD.length - 1, cur)] : 0) : 0;
  return [
    floor('dl-floor'),
    ...wordSlate('dl-miu', [0, 1.1, -0.4], pad(['base:  MI           #I = 1', 'each rule keeps  #I mod 3 ≠ 0', `theorems within 5 steps: ${V.MIU5.length}, all pass`]).map((text, i) => ({ text, alpha: win(l, 5.0 + i * 2.2, 5.6 + i * 2.2) })), { to: 1, ink: 'chalk', lit: l > 9.2 ? 1 : 0 }),
    ...[...WORD].map((c, i) => ({ id: `dl-c${i}`, kind: 'text', text: c, pos: [CX(i), 1.75, 0.2], height: 0.7, material: reading && i === Math.min(cur, WORD.length - 1) ? 'gold' : 'chalk', channel: 3, g: 120, from: 1 })),
    { id: 'dl-cursor', float: 'a pointer under the bracket being read, part of the written word', kind: 'bar', material: 'brass', channel: 2, a: [CX(Math.max(0, Math.min(WORD.length - 1, cur))) - 0.22, 1.25, 0.2], b: [CX(Math.max(0, Math.min(WORD.length - 1, cur))) + 0.22, 1.25, 0.2], thick: 0.03, g: 80, from: 1 },
    ...PAIRS.flatMap(([o, c], k) => {
      const d = DEPTHS[o] - 1; const s = 1.0 - 0.22 * d;
      const open = cur >= o && cur < c ? ease((l - (READ0 + o * READ_DT)) / 0.5) : cur >= c ? 1 - ease((l - (READ0 + c * READ_DT)) / 0.5) : 0;
      return doll(`dl-d${k}`, [CX(o), FLOOR_Y + 0.03, 0.1 - d * 0.1], s, open, { tint: TINTS[k % 3], from: 1, alpha: ease((l - (READ0 + o * READ_DT) + 0.6) / 0.5) }).map((p) => (open > 0.02 && /-[lh]$/.test(p.id) ? { ...p, float: 'the doll\'s lid lifted to show the doll inside' } : p));
    }),
    ...wordSlate('dl-cnt', [0, 0.45, -0.3], [{ text: `open dolls: ${depthNow}` }], { from: 1, ink: 'gold', h: 0.3 }),
  ];
}, (l, end) => [
  lab('d0', 'S → ε · S → (S) · S → SS', [0, 2.65, 0], { tone: 'gold', size: 'sm', alpha: end(13.8) }),
  lab('dc', `counts: ${DEPTHS.join(' ')}`, [0, -0.15, 0.3], { tone: 'light', size: 'xs', alpha: end(20.0) }),
]);

// ================================================ catalan ================================================================
const C3 = V.CATALAN[3]; const SPLIT = [0, 1, 2].map((i) => `${V.CATALAN[i]}·${V.CATALAN[2 - i]}`).join(' + ');
const BAD = '())(';
const shard = (j, l) => { const u = clamp01((l - 14.4) / 1.6); const a = (j * 2.39996) % (Math.PI * 2); const r = 0.1 + u * (0.5 + ((j * 0.618) % 1) * 0.6);
  return [-0.5 + r * Math.cos(a), FLOOR_Y + 0.35 + r * Math.sin(a) * 0.7 - u * u * 0.3, 0.3 + ((j * 0.7548) % 1) * 0.3]; };
const catalan = set('ct', (l) => [
  floor('ct-floor'),
  ...wordSlate('ct-five', [-3.4, 0.7, -0.4], [...V.BAL3.map((text) => ({ text })), { text: `C: ${V.CATALAN.join(' ')}`, h: 0.2, alpha: win(l, 4.8, 5.4) }], { ink: 'chalk', h: 0.3 }),
  ...wordSlate('ct-rec', [2.6, 1.7, -0.4], pad(['w = ( u ) v', 'C(n) = Σ C(i)·C(n−1−i)', `C(3) = ${SPLIT} = ${C3}`]).map((text) => ({ text })), { from: 1, ink: 'chalk', lit: 2, h: 0.22 }),
  { id: 'ct-bad', kind: 'text', text: BAD, pos: [-0.5, 0.6, 0.3], height: 0.5, material: 'rust', channel: 3, g: 100, from: 2 },
  ...doll('ct-doll', [-0.5, FLOOR_Y + 0.03, 0.3], 0.9, 0, { from: 2, alpha: 1 - ease((l - 14.2) / 0.4) }),
  { id: 'ct-shards', float: 'shards of a doll that cannot be built, flying apart', kind: 'spheres', material: 'glass', channel: 2, points: Array.from({ length: 24 }, (_, j) => shard(j, l)), radius: 0.05, g: 140, from: 2, alpha: ease((l - 14.0) / 0.4) },
  ...wordSlate('ct-read', [2.6, -0.5, -0.4], pad([`${V.READINGS[0]} = ${V.READ_TRUTH[0] ? 'T' : 'F'}`, `${V.READINGS[1]} = ${V.READ_TRUTH[1] ? 'T' : 'F'}`]).map((text) => ({ text })), { from: 3, ink: 'chalk', h: 0.26 }),
], (l, end) => [
  lab('c5', `${V.BAL3.length} strings of three pairs`, [-3.4, 2.35, 0], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
  lab('cb', `prefix "())": count ${V.C.depths(BAD)[2]}`, [-0.5, 1.25, 0.4], { tone: 'ember', size: 'sm', alpha: end(13.8) }),
  lab('cr', 'p = T, q = F, r = F', [2.6, -1.35, 0.3], { tone: 'light', size: 'xs', alpha: end(18.0) }),
  lab('cs', 'real dolls differ in size; brackets are identical', [-0.5, -0.1, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 15.0, 15.6, 17.2, 17.6) }),
]);

// ================================================ bottom =================================================================
const bottom = set('bt', (l) => [
  floor('bt-floor'),
  ...hourglass('bt-g', [0, FLOOR_Y + 0.03, 0], 1 - 0.85 * clamp01((l - 2.5) / 11), { s: 1.25, g: 700 }),
  ...wordSlate('bt-sl', [0, 1.75, -0.6], pad(['measure m ∈ ℕ', 'm(next) < m(now)', 'so it must stop']).map((text, i) => ({ text, alpha: win(l, 1.0 + i * 2.6, 1.6 + i * 2.6) })), { ink: 'chalk', h: 0.24 }),
], (l, end) => [
  lab('bq', 'some rules: no measure known', [1.6, -0.6, 0.3], { tone: 'ember', size: 'xs', alpha: end(9.6) }),
]);

// ================================================ coda ===================================================================
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...[0, 1, 2].map((i) => stone(`cd-s${i}`, stoneAt(-4.0, i))),
  ...Array.from({ length: 5 }, (_, k) => domino(`cd-d${k}`, -2.6 + k * 0.62, ease((l - (2.0 + k * 0.3)) / 0.45) * (k === 4 ? 1.42 : 0.478), null)).flat(),
  ...doll('cd-doll', [1.4, FLOOR_Y + 0.03, 0], 1, 0.4 + 0.4 * Math.sin(l * 0.8) ** 2).map((p) => (/-[lh]$/.test(p.id) ? { ...p, float: 'the doll\'s lid lifted to show the doll inside' } : p)),
  ...hourglass('cd-g', [3.4, FLOOR_Y + 0.03, 0], 0.5, { s: 0.9, g: 300 }),
  ...wordSlate('cd-sl', [0, 1.6, -0.4], [{ text: 'GEB: cinema.html#ep01  #ep05  #ep08', h: 0.22 }, { text: 'next here: gf03 truth', h: 0.22 }], { ink: 'chalk', lit: 0 }),
], (l, end) => [
  lab('cf', 'Figure', [-3.0, 2.6, 0], { tone: 'gold', size: 'sm', alpha: win(l, 0.6, 1.2, 3.8, 4.2) }),
  lab('cg', 'Ground', [3.0, 2.6, 0], { tone: 'light', size: 'sm', alpha: win(l, 4.2, 4.8, 7.6, 8.0) }),
]);

export const SETS2 = { horses, stairs, dolls, catalan, bottom, coda };

