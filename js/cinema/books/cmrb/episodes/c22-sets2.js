/**
 * Film c22 (book cmrb): its last four scenes as sets for the shared dive kit: the Hydra grafts, the self-adjusting balance,
 * the scale with tools and a mirror, and the hold scene (a flag of cells above a fire of the same tissue) with the coda.
 * Every printed number comes from ./c22-values.js (js/core/cmrb).
 */
import { set, lab, win, floor, FLOOR_Y, slate, plaque, balance, dial, toolScale, clamp, clamp01, flame } from './c22-kit.js';
import { flagPieces, START } from './c22-hold.js';
import * as V from './c22-values.js';

const { f2 } = V;

// =============================================== hydra-heads =============================================================
// Five polyps, one per experiment (data: Wilby and Webster 1970; Wolpert and colleagues 1971). A host column 4-3-2-1 from the
// foot; a graft is a branch leaving section 1 sideways; a crown of tentacles marks a head.
const SH_ = 0.42; const sy = (i) => FLOOR_Y + 0.1 + SH_ * (i + 0.5);
const seg = (id, pos, tint, o) => ({ id, kind: 'slab', material: 'glass', channel: 2, tint, pos, size: [0.36, SH_ - 0.05, 0.36], g: 30, ...o });
const crown = (id, at, dir, o) => ({ id, kind: 'tubes', material: 'leaf', channel: 3, paths: [-0.5, -0.17, 0.17, 0.5].map((a) => [at, [at[0] + dir[0] * 0.3 + a * dir[1] * 0.5, at[1] + dir[1] * 0.3 + a * dir[0] * 0.5, at[2]], [at[0] + dir[0] * 0.2 + a * dir[1] * 0.9, at[1] + dir[1] * 0.2 + a * dir[0] * 0.9, at[2] + 0.05]]), thick: 0.03, g: 40, ...o });
const CASES = [
  { x: -4.2, graft: [], hostHead: true, branchHead: false, name: 'cut: regrows' },
  { x: -2.1, graft: ['1'], hostHead: true, branchHead: false, name: '+1: one head' },
  { x: 0.0, graft: ['2', '1'], hostHead: true, branchHead: true, name: '+12: two heads' },
  { x: 2.1, graft: ['2', '1', 'H'], hostHead: false, branchHead: true, name: '+H12: none at 1' },
  { x: 4.2, graft: ['3', '2', '1', 'H'], hostHead: true, branchHead: true, name: '+H123: head at 1' },
];
const TINT = { 4: '#5d7f52', 3: '#6f9562', 2: '#86ac74', 1: '#a6c98e', H: '#d9c27a' };
const hydraHeads = set('hh', (l) => {
  const out = [floor('hh-floor')];
  CASES.forEach((c, k) => {
    const o = { from: Math.min(k, 3) }; const grow = win(l, 0.6 + 4.2 * Math.min(k, 3), 2.4 + 4.2 * Math.min(k, 3));
    ['4', '3', '2', '1'].forEach((s, i) => out.push(seg(`hh${k}-s${i}`, [c.x, sy(i), 0], TINT[s], o)));
    c.graft.forEach((s, j) => out.push(seg(`hh${k}-g${j}`, [c.x + 0.3 * (j + 1), sy(3) + 0.36 * (j + 1), 0], TINT[s], o)));
    if (c.hostHead) out.push(crown(`hh${k}-hc`, [c.x, sy(3) + SH_ / 2, 0], [0, 1], { ...o, alpha: k === 0 || k === 4 ? grow : 1 }));
    if (c.branchHead) { const j = c.graft.length; out.push(crown(`hh${k}-bc`, [c.x + 0.3 * j + 0.15, sy(3) + 0.36 * j + 0.2, 0], [0.7, 0.7], { ...o, alpha: c.graft.at(-1) === 'H' ? 1 : grow })); }
    out.push(...plaque(`hh${k}-p`, [c.x, -1.6, 1.0], c.name, { h: 0.14, ...o }));
  });
  if (l > 17.0) out.push({ id: 'hh-inh', kind: 'band', material: 'glass', channel: 1, path: [[-4.6, 1.4, -0.4], [0, 1.9, -0.4], [4.6, 1.4, -0.4]], width: 0.4, g: 60, from: 4 });
  return out;
}, (l, end) => [
  lab('data', 'data: Wilby and Webster 1970; Wolpert and colleagues 1971 (our drawings)', [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 16.8, 17.2) }),
  lab('early', 'a head grafted to the far end early blocks a second head: inhibition takes time', [0, 2.35, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.2) }),
  lab('slip', 'the book names panels d and c where e and d are meant', [0, 2.75, 0], { tone: 'ember', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('inh', 'inhibition reaches farther than excitation, and takes time to build', [0, 2.15, -0.2], { tone: 'light', size: 'xs', alpha: end(17.8) }),
  lab('gain', 'reaction-diffusion lacks bounded variables and automatic gain control', [0, 2.75, 0], { tone: 'gold', size: 'xs', alpha: end(21.6) }),
]);

// =============================================== balance =================================================================
const CL = [V.CASCADE.stm, V.CASCADE.mtm, V.CASCADE.ltm];
const CLN = ['STM', 'MTM', 'LTM'];
const tiltAt = (l) => { const kick = (t0) => (l > t0 ? 0.35 * Math.exp(-(l - t0) * 0.6) * Math.cos((l - t0) * 3) : 0); return kick(0.6) + kick(9.0) * 0.8 + kick(17.4) * 0.6; };
const balanceSet = set('bl', (l) => {
  const t = Math.max(0, l - 8.8);
  return [
    floor('bl-floor'),
    ...balance('bl-b', 0, tiltAt(l), { L: 1.7, top: 0.9, weight: 1 }),
    { id: 'bl-eye', kind: 'lens', material: 'glass', channel: 3, pos: [-1.7 * Math.cos(clamp(tiltAt(l), -0.5, 0.5)), 0.9 + 1.7 * Math.sin(clamp(tiltAt(l), -0.5, 0.5)) - 0.45, 0], radius: 0.28, thick: 0.1, g: 30 },
    ...plaque('bl-pl', [-2.2, 2.3, -0.3], 'measurer', { h: 0.18 }),
    ...plaque('bl-pr', [2.2, 2.3, -0.3], 'measured', { h: 0.18 }),
    // three clocks: needles approach their rest at their own rates (time scaled ×0.02 for LTM so its motion is seen)
    ...CL.flatMap((c, i) => dial(`bl-d${i}`, [2.0 + 1.2 * i, -1.25, 0.6], -1 + 2 * (1 - Math.exp(-c.rate * t * [0.2, 2, 50][i] / 10)), { r: 0.42, from: 2 })),
    ...slate('bl-sl', [3.6, -0.15, 0.4], CL.map((c, i) => ({ text: `${CLN[i]} 90% in ${f2(c.t)}` })), { h: 0.16, from: 2 }),
    ...slate('bl-bind', [-3.4, 1.2, -0.3], [{ text: 'light · sound · pressure' }, { text: 'heat · body chemistry' }, { text: '→ one moment, one self' }], { h: 0.16, from: 3, to: 5 }),
    ...slate('bl-phys', [-3.4, 1.2, -0.3], [{ text: 'Bohr: complementarity' }, { text: 'Heisenberg: uncertainty' }, { text: 'brain: boundary | surface,' }, { text: 'end cuts, surface-shroud' }], { h: 0.15, from: 5 }),
  ];
}, (l, end) => [
  lab('pl', 'Planck\'s law: one spectrum whatever the material', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('few', 'near the quantum limit: a few photons, sounds near thermal noise', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('brk', 'analogies to quantum physics are the author\'s open questions, not established links', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 21.6, 22.2, 25.4, 25.8) }),
  lab('col', 'lesion and stimulation perturb brains too: the contrast is relative', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: end(25.9) }),
]);

// =============================================== tools-mirror ============================================================
const toolsMirror = set('tm', (l) => [
  floor('tm-floor'),
  ...toolScale('tm-s', 0, -0.32 + 0.22 * win(l, 21.6, 25.0)),
  ...plaque('tm-p0', [-1.6, 2.2, -0.3], 'the outer world', { h: 0.18 }),
  ...plaque('tm-p1', [1.6, 2.2, -0.3], 'our own minds', { h: 0.18 }),
  ...slate('tm-sl', [-3.3, -0.7, 0.5], [{ text: 'CELEST · NSF · 2004' }, { text: 'free web modules' }, { text: 'maths via brain models' }], { h: 0.16, from: 2, to: 5 }),
  ...slate('tm-pl', [3.2, -0.7, 0.5], [{ text: 'example → law' }, { text: '→ algebra → numbers' }, { text: '→ where it breaks' }], { h: 0.16, from: 5 }),
], (l, end) => [
  lab('att', 'attribution widely repeated, not securely sourced: referenced, not quoted', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.4, 8.8) }),
  lab('brk', 'knowledge is not weight; the image shows proportion only', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('hope', 'a warning and a hope, not a prediction of the models', [0, 3.0, 0], { tone: 'light', size: 'xs', alpha: end(21.8) }),
]);

// =============================================== your-flag ===============================================================
export const FLAG_STATE_AT = (l) => ({ ...START, grow: l < 6.0 ? 0 : l < 9.0 ? 1 : 2 });
const yourFlag = set('yf', (l) => [floor('yf-floor'), ...flagPieces('yf', FLAG_STATE_AT(l))], (l, end) => [
  lab('slime', 'the dives: French flag, gastrula, Rhodnius, slime mold; values; arrows of time', [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('fg', 'Figure and Ground · the last station of the palace', [0, 2.75, 0], { tone: 'gold', size: 'xs', alpha: end(21.6) }),
]);

export const SETS2 = Object.freeze({ 'hydra-heads': hydraHeads, balance: balanceSet, 'tools-mirror': toolsMirror, 'your-flag': yourFlag });
export { flame, clamp01 };
