/**
 * Film c22 (book cmrb): its first five scenes as sets for the shared dive kit: the bell tower of one bronze, the bridge and
 * its lamp, the library and the tailor, the mosaic under a dimmer, and the hillside fire. Every printed number comes from
 * ./c22-values.js (js/core/cmrb). Every object stands on the floor or on what stands there; slates stand on easels.
 */
import { set, lab, win, floor, FLOOR_Y, FT, curve, plaqueOn, bellIn, tower, bridge, lantern, mosaic, fireRow, bars, dialOn, board, strikeTermOn, boardBehind, clamp, clamp01, flame, cloud, txt, easel } from './c22-kit.js';
import { hanger } from './c18-kit.js';
import { shelf } from './c12-kit.js';
import { gmBand } from '../../../../core/cmrb/morph.js';
import * as V from './c22-values.js';

const { f3, f2, f0 } = V;
const mat = (J) => `[[${J[0].map(f0).join(', ')}], [${J[1].map(f0).join(', ')}]]`.replace(/-/g, '−');

// =============================================== one-bronze ==============================================================
const BX = [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75];
const BR = [0.5, 0.42, 0.46, 0.38, 0.34, 0.52];
const BN = ['see', 'know', 'hear', 'voice', 'words', 'feel'];
const told = (i) => (i < 3 ? 4.8 + i * 1.2 : 9.0 + (i - 3) * 1.2);
const DX = 0.95; // the new bell D hangs in front, between the two slates
const oneBronze = set('ob', (l) => {
  const sync = l > 17.2; const ring = (i) => (sync ? 0.22 * Math.sin(5 * l) : 0.22 * win(l, told(i), told(i) + 0.3, told(i) + 1.8, told(i) + 2.6) * Math.sin(5 * l + i * 1.7));
  return [
    floor('ob-floor'),
    ...tower('ob-t', BX, BR, { swing: ring }),
    ...BN.flatMap((n, i) => plaqueOn(`ob-p${i}`, [BX[i], 0.6, -0.1], n, { h: 0.24 })),
    ...bellIn('ob-d', [DX, -0.3, 0.15], { r: 0.3, swing: sync ? 0.22 * Math.sin(5 * l) : 0, from: 5 }),
    ...hanger('ob-d-hg', [DX, -0.18, 0.15], { side: -0.6, from: 5 }),
    ...board('ob-sl', [-2.4, -0.95, 0.5], [
      { text: `prime alone      ${f3(V.MATCH.prime.x)}  cannot fire` },
      { text: `input + prime    ${f3(V.MATCH.match.x)}  fires` },
      { text: `mismatched cell  ${f3(V.MATCH.mismatch.x)}  suppressed` },
    ], { h: 0.17, from: 3, to: 4 }),
    ...board('ob-s2', [2.9, -0.95, 0.5], [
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
const cartX = (l, tip) => Math.min(4.5, l < 13.2 ? -4.6 : l < 21.6 ? Math.min(-4.6 + (l - 13.2) * 1.4, tip - 0.4) : -4.6 + (l - 21.6) * 2.4);
const signalLamp = set('sl', (l) => {
  const left = win(l, 0.6, 16.6); const right = win(l, 0.6, 17.0); const lit = win(l, 17.2, 18.0);
  const tip = -3 + 3 * left; const cx = cartX(l, tip); const cy = -0.1;
  return [
    { id: 'sl-river', kind: 'water', material: 'water', channel: 2, pos: [0, FLOOR_Y + 0.05, 0], radius: 2.9, g: 260 },
    ...bridge('sl-br', left, right, lit),
    { id: 'sl-cart-box', kind: 'slab', material: 'iron', channel: 2, pos: [cx, cy + 0.2, 0.2], size: [0.6, 0.3, 0.45], g: 40, from: 3 },
    { id: 'sl-cart-wh', kind: 'spheres', material: 'brass', channel: 2, radius: 0.1, points: [[cx - 0.2, cy, 0.45], [cx + 0.2, cy, 0.45], [cx - 0.2, cy, -0.05], [cx + 0.2, cy, -0.05]], g: 16, from: 3 },
    ...board('sl-pairs', [-3.6, 1.9, -1.0], ['boundary  |  surface', 'where, how  |  what', 'action  |  perception'], { h: 0.26, from: 1, to: 3 }),
    ...board('sl-t13', [3.4, 1.9, -1.0], ['see → look and reach', 'hear → speak', 'feel → act'], { h: 0.26, from: 5 }),
  ];
}, (l, end) => [
  lab('lb', 'boundary stream: where, how', [-4.3, 0.3, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('rb', 'surface stream: what', [4.3, 0.3, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
  lab('gap', 'the deck is not whole: no resonance, no crossing', [-1.5, 0.7, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
  lab('lamp', 'complete, stable, context-sensitive: the lamp is the resonance', [0, 1.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('brk', 'no watchman lights the lamp; the lamp is the resonance itself', [3.4, 3.2, -1.0], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== library-tailor ==========================================================
const SHELF = ['AH', 'C', 'E'];
const books = ['A', 'C', 'E', 'H'];
const vamAt = (l) => {
  if (l < 13.2) return { z: V.VAM.z[0], k: 1, D: V.VAM.D[0], n: 0 };
  if (l < 17.4) { const n = clamp(Math.floor((l - 13.2) / 0.45), 0, V.VAM.D.length - 1); return { z: V.VAM.z[n + 1], k: 1, D: V.VAM.D[n], n: n + 1 }; }
  const n = clamp(Math.floor((l - 17.4) / 0.45), 0, V.VAM2.D.length - 1); return { z: V.VAM2.z[n + 1], k: 1.4, D: V.VAM2.D[n], n: n + 1 };
};
const LX = -2.6; const TX = 2.6; const LY = (k) => -1.3 + 0.7 * k; const LZ = -0.2;
/** The dress form: one turned body, its widths the target gain k (shoulders, waist, hips). */
const formProfile = (k) => { const a = 0.3 * k; const b = 0.24 * k; return [[0, 0], [a, 0], [a, 0.45], [b, 0.6], [b, 1.05], [a, 1.2], [a, 1.65], [0, 1.65]]; };
const FORM_Y = -1.125;
const libraryTailor = set('lt', (l) => {
  const dIn = win(l, 4.8, 6.6); const v = vamAt(l); const out = [floor('lt-floor')];
  // library: a wooden case of shelves; the fifth (D) appears with its book
  out.push(...shelf('lt-case', { x: [LX - 1.25, LX + 1.25], ys: [0, 1, 2, 3].map(LY), z: LZ, d: 0.3, top: 2.0 }));
  out.push({ id: 'lt-case-ledge4', kind: 'slab', material: 'wood', channel: 1, pos: [LX, LY(4) - 0.025, LZ + 0.0025], size: [2.62, 0.05, 0.505], g: 40, from: 1, alpha: dIn });
  books.forEach((b, k) => out.push(...plaqueBook(`lt-b${k}`, [LX - 0.6 + 0.4 * (k % 2), LY(k), LZ], b)));
  out.push(...plaqueBook('lt-bd', [LX + 0.2, LY(4), LZ], 'D', { from: 1, alpha: dIn }));
  // tailor: the dress form (target gain k) on an iron stand, the suit (thread rings sized by the learned gain z) around it
  out.push({ id: 'lt-form-body', kind: 'lathe', material: 'wax', channel: 2, pos: [TX, FORM_Y, 0], profile: formProfile(v.k), g: 120 });
  out.push({ id: 'lt-form-stand', kind: 'bar', material: 'iron', channel: 1, a: [TX, FT, 0], b: [TX, FORM_Y, 0], thick: 0.05, g: 20 });
  out.push({ id: 'lt-form-foot', kind: 'slab', material: 'iron', channel: 1, pos: [TX, FT + 0.02, 0], size: [0.5, 0.04, 0.5], g: 12 });
  out.push({ id: 'lt-form-suit', kind: 'tubes', material: 'thread', channel: 3, paths: [0, 1, 2].map((k) => Array.from({ length: 17 }, (_, j) => { const a = (j / 16) * Math.PI * 2; const r = 0.33 * v.z * (k === 1 ? 0.8 : 1) + 0.02; return [TX + r * Math.cos(a), FORM_Y + 0.225 + 0.6 * k, r * Math.sin(a)]; })), thick: 0.02, g: 90, from: 3 });
  const Ds = l < 17.4 ? V.VAM.D : V.VAM2.D;
  out.push(...bars('lt-d', Ds.map((_, i) => TX + 1.1 + 0.16 * i), Ds.map((d, i) => (i < v.n ? Math.min(1, Math.abs(d) * 2) : 0)), { h: 1.2, w: 0.1, z: 0.3, material: 'gold', from: 3 }));
  out.push(...board('lt-sl', [TX - 0.2, 1.95, -0.5], [`trial ${v.n}: mismatch ${f3(v.D)}`, `gain z ${f3(v.z)} → target ${f2(v.k)}`], { h: 0.18, from: 3 }));
  out.push(...board('lt-ls', [LX, 2.55, -0.55], [`${V.BELLS_NEW.categories.length} shelves · ${V.BELLS_KEPT} kept unchanged`], { h: 0.18, from: 1 }));
  return out;
}, (l, end) => [
  lab('wh', 'what: excitatory matching, match learning, resonance', [LX, -1.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 8.9, 9.5, 13.0, 13.4) }),
  lab('wr', 'where, how: inhibitory matching, mismatch learning (VAM)', [TX, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.3, 13.9, 21.0, 21.4) }),
  lab('cause', 'blocked cues teach nothing; a surprise unblocks them (CogEM)', [TX + 0.3, 2.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  lab('dep', 'under- or overaroused: autism, schizophrenia in this theory', [TX + 0.3, 2.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
  lab('brk', 'books and cloth are images for update rules, not stored objects', [TX + 0.3, -1.75, 1.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);
/** A book: a stone block with its letter, standing on a shelf whose upper face is at y. */
function plaqueBook(id, [x, y, z], letter, o = {}) {
  const s = { ...(o.from !== undefined ? { from: o.from } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) };
  return [
    { id: `${id}-pq`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos: [x, y + 0.22, z], size: [0.36, 0.44, 0.2], g: 40, k: 0.45, ...s },
    { id: `${id}-tx`, ...txt(letter, [x, y + 0.22 - 0.07, z + 0.23], { h: 0.2, ink: 'gold', ...s }) },
  ];
}

// =============================================== mosaic-workshop =========================================================
const kAt = (l) => (l < 8.8 ? 1 : Math.exp(Math.log(1000) * clamp01((l - 9.0) / 3.0)));
const ribX = (t) => -2.6 + 1.9 * (Math.log10(t) + 1);
const RIB_Y = FT + 0.03;
const mosaicWorkshop = set('mw', (l) => {
  const k = kAt(l); const m = V.mosaicAt(k); const u = Math.log10(k) / 3;
  const si = l < 8.8 ? 0 : 3;
  return [
    floor('mw-floor'),
    ...mosaic('mw-a', [-2.5, 0.9, 0], 6, m.shunt),
    ...mosaic('mw-b', [2.5, 0.9, 0], 6, m.alone, { from: 3 }),
    ...plaqueTop('mw-pa', [-2.5, 0.9 + 1.09, 0], 'shunting tiles'),
    ...plaqueTop('mw-pb', [2.5, 0.9 + 1.09, 0], 'on-centre alone', { from: 3 }),
    ...dialOn('mw-dl', [0, -0.35, 0.2], -1 + 2 * u, { r: 0.45 }),
    ...board('mw-sl', [-2.5, -1.0, 0.4], [`light ×${f0(k)}`, `1, 2, 1 → ${V.TRIO[si].x.map(f3).join(', ')}`, `total ${V.fmt5(m.total)} < B = 1`], { h: 0.17, from: 1, to: 4 }),
    ...board('mw-s2', [2.5, -1.0, 0.4], ['alone: flank / middle', `×1 ${f3(V.TRIO_ALONE[0][0] / V.TRIO_ALONE[0][1])}  ×100 ${f3(V.TRIO_ALONE[2][0] / V.TRIO_ALONE[2][1])}`], { h: 0.17, from: 3, to: 4 }),
    // the time ribbon on the floor: glaze (STM), weathering (MTM), kiln (LTM) at log10 of their settling times
    { id: 'mw-rib-bar', kind: 'bar', material: 'brass', channel: 1, a: [-3.0, RIB_Y, 1.0], b: [3.4, RIB_Y, 1.0], thick: 0.03, g: 40, from: 4 },
    ...[V.CASCADE.stm, V.CASCADE.mtm, V.CASCADE.ltm].map((c, i) => ({ id: `mw-rib-m${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [[ribX(c.t), RIB_Y + 0.08, 1.0]], g: 12, from: 4 })),
    ...(l > 17.4 ? [{ id: 'mw-kiln', ...flame([ribX(V.CASCADE.ltm.t), RIB_Y + 0.12, 1.0], { g: 160, h: 0.5, w: 0.14, from: 4 }) }] : []),
  ];
}, (l, end) => [
  lab('noise', 'the noise-saturation dilemma, solved by the off-surround', [0, 3.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 16.8, 17.2) }),
  lab('g', 'glaze: STM', [ribX(V.CASCADE.stm.t), RIB_Y + 0.45, 1.1], { tone: 'light', size: 'xs', alpha: end(17.6) }),
  lab('w', 'weathering: MTM', [ribX(V.CASCADE.mtm.t), RIB_Y + 0.75, 1.1], { tone: 'light', size: 'xs', alpha: end(17.8) }),
  lab('k', 'kiln: LTM', [ribX(V.CASCADE.ltm.t), RIB_Y + 0.95, 1.1], { tone: 'gold', size: 'xs', alpha: end(18.0) }),
  lab('cal', 'a calculus of patterns within and between cells (Grossberg 1978, Progress in Theoretical Biology)', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 30) }),
  lab('brk', 'no artisan: tiles adjust themselves by local rules', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
]);
/** Brass letters on a stone plaque resting on the top edge (at y) of the frame below it. */
function plaqueTop(id, [x, y, z], text, o = {}) {
  const h = 0.18; const w = text.length * h * 0.6 + 0.35; const s = o.from !== undefined ? { from: o.from } : {};
  return [
    { id: `${id}-pq`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos: [x, y + 0.2, z - 0.08], size: [w, 0.4, 0.08], g: 40, k: 0.45, ...s },
    { id: `${id}-tx`, ...txt(text, [x, y + 0.2 - h * 0.36, z + 0.1], { h, ink: 'gold', ...s }) },
  ];
}

// =============================================== hillside-fire ===========================================================
const P1 = 'dx/dt = −Aₓ x + Bₓ y⁻¹ f(x) + Dₓ ∂²x/∂w² + I(w)';
const P2 = 'dy/dt = −A_y x + B_y g(x) + D_y ∂²y/∂w² + I(w)';
const dyAt = (l) => 4 + 16 * clamp01((l - 21.6) / 3.2);
const growAt = (l) => clamp(Math.floor((l - 25.8) / 0.7), 0, V.GM_GROW.length - 1);
const CZ = -0.5; // the det(q) chart's plane, just in front of its board
const qx = (q) => 1.6 + 3.0 * q; const qy = (d) => 0.0 + 0.16 * clamp(d, -2.5, 6);
const RUN_LEDGE = [1.0, -0.25, -1.5]; const RUN_X = [-3.3, 4.6];
const hillsideFire = set('hf', (l) => {
  const run = l < 25.6 ? null : V.GM_GROW[growAt(l)];
  const flat = new Array(60).fill(2); const Dy = dyAt(l); const band = gmBand({ ...V.GM, Dy });
  const eq = board('hf-eq', [-1.9, 2.05, -0.8], [
    P1, P2,
    { text: 'read: dy/dt = −A_y y + B_y g(x) + D_y ∂²y/∂w² + I(w)', from: 2 },
    { text: 'one source I(w) in both lines; the text says f(x), the line g(x)', from: 2, ink: 'chalk' },
  ], { h: 0.16, from: 1, to: 6 });
  const out = [
    floor('hf-floor'),
    ...fireRow('hf-r', run ? run.x : flat, run ? run.y : flat, { base: -1.3, to: 7 }),
    ...eq,
    strikeTermOn(eq, P2, '−A_y x', 'hf-eq-slate-x', { from: 2, to: 6 }),
    ...board('hf-dv', [-2.1, 0.0, -0.45], [
      { text: `printed J = ${mat(V.GM_JP.J)}: trace +${f0(V.GM_JP.trace)}, unstable`, from: 3 },
      { text: `corrected J = ${mat(V.GM_J.J)}: trace ${f0(V.GM_J.trace)}, det ${f0(V.GM_J.det)}`, from: 3 },
      { text: `x* = A_y/Aₓ = ${f0(V.GM_STEADY.x)},  y* = A_y/Aₓ² = ${f0(V.GM_STEADY.y)}`, from: 4 },
      { text: 'det(q) = Dₓ D_y q² − (Aₓ D_y − A_y Dₓ) q + Aₓ A_y', from: 5 },
      { text: `< 0 needs D_y > Dₓ A_y (3 + 2√2)/Aₓ = ${f2(V.GM_CRIT)}`, from: 5 },
    ], { h: 0.15, from: 3, to: 6 }),
    // det(q) chart on its board: axis, the curve for the current D_y, the unstable band
    ...boardBehind('hf-chart', { x: [1.0, 5.45], y: [-0.95, 1.2], z: CZ - 0.08, from: 5, to: 6 }),
    { id: 'hf-chart-ax', kind: 'bar', material: 'iron', channel: 1, a: [qx(0), qy(0), CZ], b: [qx(1.05), qy(0), CZ], thick: 0.02, g: 20, from: 5, to: 6 },
    curve('hf-chart-det', (q) => V.GM_DET(q, Dy), { x0: 0, x1: 1, n: 40, map: (q, d) => [qx(q), qy(d), CZ + 0.01], material: 'chalk', from: 5, to: 6 }),
    ...(band ? [{ id: 'hf-chart-band', kind: 'bar', material: 'gold', channel: 3, a: [qx(band.qLo), qy(0), CZ + 0.02], b: [qx(Math.min(1, band.qHi)), qy(0), CZ + 0.02], thick: 0.04, g: 20, from: 5, to: 6 }] : []),
    { id: 'hf-chart-qa', ...txt('det(q)', [qx(0) - 0.3, qy(4), CZ + 0.05], { h: 0.13, from: 5, to: 6 }) },
    { id: 'hf-chart-qb', ...txt('q', [qx(1.05) + 0.15, qy(0), CZ + 0.05], { h: 0.13, from: 5, to: 6 }) },
    { id: 'hf-chart-dy', ...txt(`D_y = ${f1d(Dy)}  ${band ? `band λ ${f2(band.lambdaShort)}-${f2(band.lambdaLong)}` : 'no band: flat stays flat'}`, [qx(0.5), qy(-2.5) - 0.3, CZ + 0.05], { h: 0.15, from: 5, to: 6 }) },
  ];
  if (l > 29.6) {
    out.push(...shelf('hf-runs', { x: [RUN_X[0] - 0.25, RUN_X[1] + 0.25], ys: RUN_LEDGE, z: 0, d: 0.4, top: RUN_LEDGE[0] + 0.05, from: 7 }));
    V.GM_RUNS.forEach((r, i) => out.push(...fireRow(`hf-g${i}`, r.x, r.y, { x0: RUN_X[0], x1: RUN_X[1], base: RUN_LEDGE[i] + 0.12, y0: RUN_LEDGE[i], depth: 0.3, lineZ: 0.3, scale: 0.3, smoke: false, from: 7 }), { id: `hf-g${i}-n`, ...txt(`${V.GM_SIZES[i]} cells: ${r.count}`, [-4.6, RUN_LEDGE[i] + 0.25, 0.3], { h: 0.26, from: 7 }) }));
  }
  return out;
}, (l, end) => [
  lab('turing', 'Turing 1952: diffusion that destabilises', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.4, 8.8) }),
  lab('div', 'inhibition divides here; in shunting it multiplies', [-1.9, 1.15, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('slip', 'book slip corrected: −A_y x is a misprint for −A_y y', [-1.9, 3.3, -0.8], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 16.8, 17.2) }),
  lab('rk', 'RK4, dt 0.01; halving the step changes no count', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: end(30.0) }),
  lab('brk', 'fire can grow without limit; cells are bounded, which shunting adds', [0, -1.85, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 26.0, 26.6, 29.4, 29.8) }),
]);
function f1d(x) { return V.f1(x); }

export const SETS1 = Object.freeze({ 'one-bronze': oneBronze, 'signal-lamp': signalLamp, 'library-tailor': libraryTailor, 'mosaic-workshop': mosaicWorkshop, 'hillside-fire': hillsideFire });
export { SHELF, lantern, cloud, easel };
