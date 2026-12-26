/**
 * Film c22 (book cmrb): its first five scenes as sets for the shared dive kit: the bell tower of one bronze, the bridge and
 * its lamp, the library and the tailor, the mosaic under a dimmer, and the hillside fire. Every printed number comes from
 * ./c22-values.js (js/core/cmrb).
 */
import { set, lab, win, floor, FLOOR_Y, slate, strike, curve, plaque, bell, tower, bridge, lantern, mosaic, fireRow, bars, dial, clamp, clamp01, flame, cloud, txt } from './c22-kit.js';
import { textWidth } from '../../../dive-kit.js';
import { gmBand } from '../../../../core/cmrb/morph.js';
import * as V from './c22-values.js';

const { f3, f2, f0 } = V;
const mat = (J) => `[[${J[0].map(f0).join(', ')}], [${J[1].map(f0).join(', ')}]]`.replace(/-/g, '−');

/** A rust strike through one term of a slate line centred at x (h the text height, z the text plane). */
export function strikeTerm(id, line, term, [x, y, z], h, o = {}) {
  const i = line.indexOf(term); const W = textWidth(line, h);
  const cx = x - W / 2 + textWidth(line.slice(0, i), h) + textWidth(term, h) / 2;
  return strike(id, [cx, y, z], term, h, { thick: 0.008, ...o });
}

// =============================================== one-bronze ==============================================================
const BX = [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75];
const BR = [0.5, 0.42, 0.46, 0.38, 0.34, 0.52];
const BN = ['see', 'know', 'hear', 'voice', 'words', 'feel'];
const told = (i) => (i < 3 ? 4.8 + i * 1.2 : 9.0 + (i - 3) * 1.2);
const oneBronze = set('ob', (l) => {
  const sync = l > 17.2; const ring = (i) => (sync ? 0.22 * Math.sin(5 * l) : 0.22 * win(l, told(i), told(i) + 0.3, told(i) + 1.8, told(i) + 2.6) * Math.sin(5 * l + i * 1.7));
  const newBell = win(l, 21.6, 22.6);
  return [
    floor('ob-floor'),
    ...tower('ob-t', BX, BR, { swing: ring }),
    ...BN.map((n, i) => plaque(`ob-p${i}`, [BX[i], 0.8, 0], n, { h: 0.18 })).flat(),
    { id: 'ob-nb', kind: 'bar', material: 'iron', channel: 1, a: [-0.6, 0.35, 0.6], b: [0.6, 0.35, 0.6], thick: 0.05, g: 30, from: 5, alpha: newBell },
    ...bell('ob-d', [0, 0.3, 0.6], { r: 0.3, swing: sync ? 0.22 * Math.sin(5 * l) : 0, yoke: false, from: 5, alpha: newBell }),
    ...slate('ob-sl', [-2.4, -0.95, 0.5], [
      { text: `prime alone      ${f3(V.MATCH.prime.x)}  cannot fire` },
      { text: `input + prime    ${f3(V.MATCH.match.x)}  fires` },
      { text: `mismatched cell  ${f3(V.MATCH.mismatch.x)}  suppressed` },
    ], { h: 0.17, from: 3 }),
    ...slate('ob-s2', [2.5, -0.95, 0.5], [
      { text: `old bells: ${V.BELLS_OLD.categories.map((c) => c.members.join('')).join(' ')}` },
      { text: `after D: ${V.BELLS_NEW.categories.map((c) => c.members.join('')).join(' ')}` },
      { text: `kept unchanged: ${V.BELLS_KEPT} of ${V.BELLS_OLD.categories.length}` },
    ], { h: 0.17, from: 5 }),
  ];
}, (l, end) => [
  lab('t14', 'six resonances of awareness (Table 1.4)', [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 12.6, 13.0) }),
  lab('focus', 'each with its focus: spatial, object or motivated attention', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.8, 17.2) }),
  lab('sync', 'synchronised: one moment, many kinds of awareness', [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  lab('brk', 'neural resonance is mutual reinforcement of activity patterns, not sound', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: end(21.6) }),
]);

// =============================================== signal-lamp ============================================================
const cartX = (l, tip) => (l < 13.2 ? -5.2 : l < 21.6 ? Math.min(-5.2 + (l - 13.2) * 1.4, tip - 0.4) : -5.2 + (l - 21.6) * 2.4);
const signalLamp = set('sl', (l) => {
  const left = win(l, 0.6, 16.6); const right = win(l, 0.6, 17.0); const lit = win(l, 17.2, 18.0);
  const tip = -3 + 3 * left; const cx = cartX(l, tip); const cy = -0.1;
  return [
    { id: 'sl-river', kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.05, 0], radius: 2.9, g: 260 },
    ...bridge('sl-br', left, right, lit),
    { id: 'sl-cart', kind: 'slab', material: 'iron', channel: 2, pos: [cx, cy + 0.18, 0.2], size: [0.6, 0.3, 0.45], g: 40, from: 3 },
    { id: 'sl-wh', kind: 'spheres', material: 'brass', channel: 3, radius: 0.1, points: [[cx - 0.2, cy, 0.45], [cx + 0.2, cy, 0.45]], g: 12, from: 3 },
    ...slate('sl-pairs', [-3.6, 2.1, -0.6], [
      { text: 'boundary  |  surface' }, { text: 'where, how  |  what' }, { text: 'action  |  perception' },
    ], { h: 0.18, from: 1, to: 5 }),
    ...slate('sl-t13', [3.4, 2.1, -0.6], [
      { text: 'see → look and reach' }, { text: 'hear → speak' }, { text: 'feel → act' },
    ], { h: 0.18, from: 5 }),
  ];
}, (l, end) => [
  lab('lb', 'boundary stream: where, how', [-4.3, 0.3, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('rb', 'surface stream: what', [4.3, 0.3, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('gap', 'the deck is not whole: no resonance, no crossing', [-1.5, 0.7, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
  lab('lamp', 'complete, stable, context-sensitive: the lamp is the resonance', [0, 1.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('brk', 'no watchman lights the lamp; the lamp is the resonance itself', [0, 2.9, 0], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== library-tailor ==========================================================
const SHELF = ['AH', 'C', 'E'];
const books = ['A', 'C', 'E', 'H'];
const vamAt = (l) => {
  if (l < 13.2) return { z: V.VAM.z[0], k: 1, D: V.VAM.D[0], n: 0 };
  if (l < 17.4) { const n = clamp(Math.floor((l - 13.2) / 0.45), 0, V.VAM.D.length - 1); return { z: V.VAM.z[n + 1], k: 1, D: V.VAM.D[n], n: n + 1 }; }
  const n = clamp(Math.floor((l - 17.4) / 0.45), 0, V.VAM2.D.length - 1); return { z: V.VAM2.z[n + 1], k: 1.4, D: V.VAM2.D[n], n: n + 1 };
};
const LX = -2.6; const TX = 2.6;
const libraryTailor = set('lt', (l) => {
  const dIn = win(l, 4.8, 6.6); const v = vamAt(l); const out = [floor('lt-floor')];
  // library: uprights, five shelves; the fifth (D) appears with its book
  [-1.2, 1.2].forEach((dx, i) => out.push({ id: `lt-up${i}`, kind: 'bar', material: 'iron', channel: 1, a: [LX + dx, FLOOR_Y + 0.05, -0.3], b: [LX + dx, 2.0, -0.3], thick: 0.06, g: 40 }));
  [0, 1, 2, 3, 4].forEach((k) => out.push({ id: `lt-sh${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6f655b', pos: [LX, -1.3 + 0.7 * k, -0.2], size: [2.5, 0.08, 0.5], g: 40, ...(k === 4 ? { from: 1, alpha: dIn } : {}) }));
  books.forEach((b, k) => out.push(...plaque(`lt-b${k}`, [LX - 0.6 + 0.4 * (k % 2), -1.0 + 0.7 * k, 0.1], b, { h: 0.2 })));
  out.push(...plaque('lt-bd', [LX + 2.4 - 2.4 * dIn, -1.0 + 0.7 * 4 + 0.6 * (1 - dIn), 0.1], 'D', { h: 0.2, ink: 'gold', from: 1 }));
  // tailor: dress form (wax discs sized by the target gain k) and the suit (thread rings sized by the learned gain z)
  [0, 1, 2].forEach((k) => out.push({ id: `lt-f${k}`, kind: 'disc', material: 'wax', channel: 2, pos: [TX, -0.9 + 0.6 * k, 0], rot: [Math.PI / 2, 0, 0], radius: 0.3 * v.k * (k === 1 ? 0.8 : 1), thick: 0.45, g: 40 }));
  out.push({ id: 'lt-stand', kind: 'bar', material: 'iron', channel: 1, a: [TX, FLOOR_Y + 0.05, 0], b: [TX, -1.2, 0], thick: 0.05, g: 20 });
  out.push({ id: 'lt-suit', kind: 'tubes', material: 'thread', channel: 3, paths: [0, 1, 2].map((k) => Array.from({ length: 17 }, (_, j) => { const a = (j / 16) * Math.PI * 2; const r = 0.33 * v.z * (k === 1 ? 0.8 : 1) + 0.02; return [TX + r * Math.cos(a), -0.9 + 0.6 * k, r * Math.sin(a)]; })), thick: 0.02, g: 90, from: 3 });
  const Ds = l < 17.4 ? V.VAM.D : V.VAM2.D;
  out.push(...bars('lt-d', Ds.map((_, i) => TX + 1.1 + 0.16 * i), Ds.map((d, i) => (i < v.n ? Math.min(1, Math.abs(d) * 2) : 0)), { y0: -1.7, h: 1.2, w: 0.1, z: 0.3, material: 'gold', from: 3 }));
  out.push(...slate('lt-sl', [TX - 0.2, 1.95, -0.4], [
    { text: `trial ${v.n}: mismatch ${f3(v.D)}` }, { text: `gain z ${f3(v.z)} → target ${f2(v.k)}` },
  ], { h: 0.18, from: 3 }));
  out.push(...slate('lt-ls', [LX, 2.45, -0.4], [{ text: `${V.BELLS_NEW.categories.length} shelves · ${V.BELLS_KEPT} kept unchanged` }], { h: 0.18, from: 1 }));
  return out;
}, (l, end) => [
  lab('wh', 'what: excitatory matching, match learning, resonance', [LX, -1.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 8.9, 9.5, 21.0, 21.4) }),
  lab('wr', 'where, how: inhibitory matching, mismatch learning (VAM)', [TX, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.3, 13.9, 21.0, 21.4) }),
  lab('cause', 'blocked cues teach nothing; a surprise unblocks them (CogEM)', [0, 2.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  lab('dep', 'under- or overaroused: autism, schizophrenia in this theory', [0, 2.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
  lab('brk', 'books and cloth are images for update rules, not stored objects', [0, -1.75, 1.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== mosaic-workshop =========================================================
const kAt = (l) => (l < 8.8 ? 1 : Math.exp(Math.log(1000) * clamp01((l - 9.0) / 3.0)));
const mosaicWorkshop = set('mw', (l) => {
  const k = kAt(l); const m = V.mosaicAt(k); const u = Math.log10(k) / 3;
  const si = l < 8.8 ? 0 : 3;
  return [
    floor('mw-floor'),
    ...mosaic('mw-a', [-2.5, 0.9, 0], 6, m.shunt),
    ...mosaic('mw-b', [2.5, 0.9, 0], 6, m.alone, { from: 3 }),
    ...plaque('mw-pa', [-2.5, 2.25, 0], 'shunting tiles', { h: 0.18 }),
    ...plaque('mw-pb', [2.5, 2.25, 0], 'on-centre alone', { h: 0.18, from: 3 }),
    ...dial('mw-dl', [0, -0.25, 0.2], -1 + 2 * u, { r: 0.45 }),
    ...slate('mw-sl', [-2.5, -0.95, 0.4], [
      { text: `light ×${f0(k)}` },
      { text: `1, 2, 1 → ${V.TRIO[si].x.map(f3).join(', ')}` },
      { text: `total ${V.fmt5(m.total)} < B = 1` },
    ], { h: 0.17, from: 1 }),
    ...slate('mw-s2', [2.5, -0.95, 0.4], [
      { text: 'alone: flank / middle' },
      { text: `×1 ${f3(V.TRIO_ALONE[0][0] / V.TRIO_ALONE[0][1])}  ×100 ${f3(V.TRIO_ALONE[2][0] / V.TRIO_ALONE[2][1])}` },
    ], { h: 0.17, from: 3 }),
    // the time ribbon: glaze (STM), weathering (MTM), kiln (LTM) at log10 of their settling times
    { id: 'mw-rib', kind: 'bar', material: 'brass', channel: 1, a: [-3.6, -1.75, 1.0], b: [3.6, -1.75, 1.0], thick: 0.03, g: 40, from: 4 },
    ...[V.CASCADE.stm, V.CASCADE.mtm, V.CASCADE.ltm].map((c, i) => ({ id: `mw-m${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[-3.0 + 2.2 * (Math.log10(c.t) + 1), -1.75, 1.05]], g: 12, from: 4 })),
    ...(l > 17.4 ? [{ id: 'mw-kiln', ...flame([-3.0 + 2.2 * (Math.log10(V.CASCADE.ltm.t) + 1), -1.65, 1.05], { g: 160, h: 0.5, w: 0.14, from: 4 }) }] : []),
  ];
}, (l, end) => [
  lab('noise', 'the noise-saturation dilemma, solved by the off-surround', [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 16.8, 17.2) }),
  lab('g', 'glaze: STM', [-3.0 + 2.2 * (Math.log10(V.CASCADE.stm.t) + 1), -1.45, 1.1], { tone: 'light', size: 'xs', alpha: end(17.6) }),
  lab('w', 'weathering: MTM', [-3.0 + 2.2 * (Math.log10(V.CASCADE.mtm.t) + 1), -1.45, 1.1], { tone: 'light', size: 'xs', alpha: end(17.8) }),
  lab('k', 'kiln: LTM', [-3.0 + 2.2 * (Math.log10(V.CASCADE.ltm.t) + 1), -1.25, 1.1], { tone: 'gold', size: 'xs', alpha: end(18.0) }),
  lab('cal', 'a calculus of patterns within and between cells (Grossberg 1978, Progress in Theoretical Biology)', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
  lab('brk', 'no artisan: tiles adjust themselves by local rules', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
]);

// =============================================== hillside-fire ===========================================================
const P1 = 'dx/dt = −A_x x + B_x y⁻¹ f(x) + D_x ∂²x/∂w² + I(w)';
const P2 = 'dy/dt = −A_y x + B_y g(x) + D_y ∂²y/∂w² + I(w)';
const EQ = [-1.9, 2.05, -0.4]; const EH = 0.16;
const dyAt = (l) => 4 + 16 * clamp01((l - 21.6) / 3.2);
const growAt = (l) => clamp(Math.floor((l - 25.8) / 0.7), 0, V.GM_GROW.length - 1);
const qx = (q) => 1.6 + 3.0 * q; const qy = (d) => 0.0 + 0.16 * clamp(d, -2.5, 6);
const hillsideFire = set('hf', (l) => {
  const run = l < 25.6 ? null : V.GM_GROW[growAt(l)];
  const flat = new Array(60).fill(2); const Dy = dyAt(l); const band = gmBand({ ...V.GM, Dy });
  const out = [
    floor('hf-floor'),
    ...fireRow('hf-r', run ? run.x : flat, run ? run.y : flat, { base: -1.3, to: 7 }),
    ...slate('hf-eq', EQ, [
      { text: P1, h: EH }, { text: P2, h: EH },
      { text: 'read: dy/dt = −A_y y + B_y g(x) + D_y ∂²y/∂w² + I(w)', h: EH, from: 2 },
      { text: 'one source I(w) in both lines; the text says f(x), the line g(x)', h: EH * 0.85, from: 2, ink: 'chalk' },
    ], { h: EH, from: 1, to: 7 }),
    strikeTerm('hf-x', P2, '−A_y x', [EQ[0], EQ[1] + 0.5 * EH * 1.55, EQ[2] + 0.06 + 0.12], EH, { from: 2, to: 7 }),
    ...slate('hf-dv', [-1.9, 0.1, -0.2], [
      { text: `printed J = ${mat(V.GM_JP.J)}: trace +${f0(V.GM_JP.trace)}, unstable`, from: 3 },
      { text: `corrected J = ${mat(V.GM_J.J)}: trace ${f0(V.GM_J.trace)}, det ${f0(V.GM_J.det)}`, from: 3 },
      { text: `x* = A_y/A_x = ${f0(V.GM_STEADY.x)},  y* = A_y/A_x² = ${f0(V.GM_STEADY.y)}`, from: 4 },
      { text: 'det(q) = D_x D_y q² − (A_x D_y − A_y D_x) q + A_x A_y', from: 5 },
      { text: `< 0 needs D_y > D_x A_y (3 + 2√2)/A_x = ${f2(V.GM_CRIT)}`, from: 5 },
    ], { h: 0.15, from: 3, to: 7 }),
    // det(q) chart: axis, zero line, the curve for the current D_y, the unstable band
    { id: 'hf-ax', kind: 'bar', material: 'iron', channel: 1, a: [qx(0), qy(0), 0.2], b: [qx(1.05), qy(0), 0.2], thick: 0.02, g: 20, from: 5, to: 7 },
    curve('hf-det', (q) => V.GM_DET(q, Dy), { x0: 0, x1: 1, n: 40, map: (q, d) => [qx(q), qy(d), 0.25], material: 'chalk', from: 5, to: 7 }),
    ...(band ? [{ id: 'hf-band', kind: 'bar', material: 'gold', channel: 3, a: [qx(band.qLo), qy(0), 0.3], b: [qx(Math.min(1, band.qHi)), qy(0), 0.3], thick: 0.05, g: 20, from: 5, to: 7 }] : []),
    { id: 'hf-qa', ...txt('det(q)', [qx(0) - 0.35, qy(4), 0.3], { h: 0.13, from: 5, to: 7 }) },
    { id: 'hf-qb', ...txt('q', [qx(1.05) + 0.2, qy(0), 0.3], { h: 0.13, from: 5, to: 7 }) },
    { id: 'hf-dy', ...txt(`D_y = ${f1d(Dy)}  ${band ? `band λ ${f2(band.lambdaShort)}-${f2(band.lambdaLong)}` : 'no band: flat stays flat'}`, [qx(0.5), qy(-2.5) - 0.3, 0.3], { h: 0.15, from: 5, to: 7 }) },
  ];
  if (l > 29.6) V.GM_RUNS.forEach((r, i) => out.push(...fireRow(`hf-g${i}`, r.x, r.y, { base: 1.4 - 1.25 * i, scale: 0.3, smoke: false, from: 7 }), { id: `hf-n${i}`, ...txt(`${V.GM_SIZES[i]} cells: ${r.count}`, [-5.2, 1.25 - 1.25 * i, 0.3], { h: 0.17, from: 7 }) }));
  return out;
}, (l, end) => [
  lab('turing', 'Turing 1952: diffusion that destabilises', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.4, 8.8) }),
  lab('div', 'inhibition divides here; in shunting it multiplies', [-1.9, 1.15, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('slip', 'book slip corrected: −A_y x is a misprint for −A_y y', [-1.9, 2.95, 0], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 16.8, 17.2) }),
  lab('rk', 'RK4, dt 0.01; halving the step changes no count', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: end(30.0) }),
  lab('brk', 'fire can grow without limit; cells are bounded, which shunting adds', [0, -1.85, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 26.0, 26.6, 29.4, 29.8) }),
]);
function f1d(x) { return V.f1(x); }

export const SETS1 = Object.freeze({ 'one-bronze': oneBronze, 'signal-lamp': signalLamp, 'library-tailor': libraryTailor, 'mosaic-workshop': mosaicWorkshop, 'hillside-fire': hillsideFire });
export { SHELF, lantern, cloud };
