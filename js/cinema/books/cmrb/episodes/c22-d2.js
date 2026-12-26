/**
 * Film c22, deep dive 2: "Form under growth: French flag, gastrula, Rhodnius and slime mold" (plan: coverage/s6.json c22d2,
 * clusters ch17.I, J, K, L). It branches from the scene "hillside-fire".
 *   french-flag        a flag on a stretching rubber sheet: the shunting steady state derived (ch17.I.1-I.3)
 *   blastula-gastrula  vines and sticky posts: pseudopod counting gives an LTM law; the slips struck (ch17.J.1-J.3)
 *   rhodnius-folds     floats on a sloping lake: a moved cell holds, then drifts; reset each cycle (ch17.K.1-K.3)
 *   slime-mold         campfires at dusk: a sigmoid from scattered thresholds; acrasin and its enzyme (ch17.L.1-L.3)
 * Every number is computed by js/core/cmrb (morph, shunting); every parameter is ours and the model badge says so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, FLOOR_Y, slate, strike, curve, trace, flagSheet, bars, cam, shots, clamp, clamp01, flame, cloud } from './c22-kit.js';
import { strikeTerm } from './c22-sets.js';
import * as V from './c22-values.js';
import { PROOFS as ALL } from './c22-rigor.js';

const { f3, f2, f0 } = V;
const shares3 = V.RATIO3.theta.map(f2).join(', ');
const mid6 = V.RATIO6.theta[2] + V.RATIO6.theta[3];
const bandsOf = (b) => b.join('-');

export const PLAY = Object.freeze({
  id: 'c22d2',
  title: 'Form under growth: French flag, gastrula, Rhodnius and slime mold',
  scenes: [
    {
      id: 'french-flag', dur: 30, title: 'A flag on a stretching sheet',
      beats: [
        { at: 0.4, say: 'Wolpert\'s French flag, 1969: three equal bands, whatever the size of the tissue.' },
        { at: 4.6, say: 'A cell must know its relative position, from signals where it stands.' },
        { at: 8.8, say: 'Each cell is excited by its own input and inhibited by all the others.' },
        { at: 13.0, say: `Rest: x_i = B I_i/(A + I); inputs 1-2-1 share ${shares3}.` },
        { at: 17.2, say: `Double the field to six inputs: the middle third still holds ${f2(mid6)}.` },
        { at: 21.4, say: `Bands ${V.FLAGS.map((f) => bandsOf(f.bands)).join(', ')}; fixed thresholds give ${bandsOf(V.ABS[1].bands)} and ${bandsOf(V.ABS[2].bands)}.` },
        { at: 25.6, say: 'Gierer-Meinhardt manages only roughly; a sigmoid suppresses noise yet stays bounded.' },
      ],
      camera: [cam(0, [0, 0.4, 10.6], [0, 0.2, 0], 10.5), cam(15, [0.3, 0.5, 10.2], [0.1, 0.2, 0], 10.5), cam(30, [0, 0.5, 10.8], [0, 0.2, 0], 11)],
      shots: shots(7),
      model: { text: V.FLAG_MODEL, up: 0.86 },
    },
    {
      id: 'blastula-gastrula', dur: 30, title: 'Vines and sticky posts',
      beats: [
        { at: 0.4, say: 'Gustafson and Wolpert, 1967: a ball of cells folds inward to make a gut.' },
        { at: 4.6, say: 'Pseudopods explore at random; some wall cells turn sticky; pseudopods then contract.' },
        { at: 8.8, say: 'Contacts reaching cell j: S_ij = p₁ᵢ c_ij, pseudopods sent times nearness.' },
        { at: 13.0, say: 'Stick at rate S_ij p₂ⱼ, break at rate b_ij: an LTM law with decay.' },
        { at: 17.2, say: `Held constant, w rises to ${f0(V.GAS_SUM.equilibrium)}: half by ${f2(V.GAS_SUM.halfTime)}, ${f2(V.GAS_W10)} by t = 10.` },
        { at: 21.4, say: 'The printed c_1j means c_ij; the process makes the gastrula, not the blastula.' },
        { at: 25.6, say: 'The same law as LGN-to-V1 learning, so learning can refine what growth wired.' },
      ],
      camera: [cam(1.6, [0, 0.5, 10.6], [0, 0.2, 0], 10.5), cam(15, [-0.3, 0.5, 10.2], [-0.2, 0.2, 0], 10.5), cam(30, [0, 0.6, 10.8], [0, 0.2, 0], 11)],
      shots: shots(7),
      model: { text: V.GAS_MODEL, up: 0.86 },
    },
    {
      id: 'rhodnius-folds', dur: 30, title: 'Floats that remember their depth',
      beats: [
        { at: 0.4, say: 'Rhodnius: cuticle folds run along a segment\'s gradient, like contour lines.' },
        { at: 4.6, say: 'Lawrence, Crick and Munro, 1972: no source and sink; every cell holds its level.' },
        { at: 8.8, say: `Move the ${f2(V.RHOD.start[4])} cell to a ${f2(V.RHOD.start[16])} site: at first it keeps its level.` },
        { at: 13.0, say: `Then it drifts: ${f2(V.RHOD_AT[1])} at t = 25, ${f2(V.RHOD_AT[2])} at 100, ${f2(V.RHOD_AT[3])} at 200.` },
        { at: 17.2, say: `Neighbours give a little, ${f2(V.RHOD.right[0])} to ${f2(V.RHOD.right.at(-1))}. Uncoupled, it stays ${f2(V.RHOD_FREE.moved.at(-1))}.` },
        { at: 21.4, say: 'Each cell a gated dipole: ON and OFF keep their ratio, coupled to neighbours.' },
        { at: 25.6, say: 'A reset each cell cycle erases it: STM, not LTM, like FIDO fields.' },
      ],
      camera: [cam(1.6, [0, 0.4, 10.4], [0, 0.0, 0], 10.5), cam(15, [0.6, 0.4, 9.8], [0.6, 0.0, 0], 10), cam(30, [0, 0.5, 10.6], [0, 0.1, 0], 10.5)],
      shots: shots(7),
      model: { text: V.RHOD_MODEL, up: 0.86 },
    },
    {
      id: 'slime-mold', dur: 30, title: 'Campfires on a plain at dusk',
      beats: [
        { at: 0.4, say: 'Starving amoebas spread evenly, then stream into a few centres (Keller and Segel).' },
        { at: 4.6, say: 'Each makes cAMP; a little more draws more: contrast enhancement in a pond.' },
        { at: 8.8, say: 'Sites switch on above scattered thresholds: S(w) = N Φ((w − μ)/σ).' },
        { at: 13.0, say: `S at w = 3, 4, 5, 6, 7: ${V.SITE_S.map(f2).join(', ')}.` },
        { at: 17.2, say: `Output per unit activity peaks at w = ${f2(V.PEAK.w)}: ${f2(V.PEAK.perUnit)} sites per unit.` },
        { at: 21.4, say: 'Acrasin is the on-centre; acrasinase, which destroys it, the off-surround.' },
        { at: 25.6, say: 'A slower inhibitor makes pulses, as centres pulse cAMP (Van Haastert, 1983).' },
      ],
      camera: [cam(1.6, [0, 1.6, 10.6], [0, -0.1, 0], 11), cam(15, [0.4, 1.4, 10.2], [0.2, -0.1, 0], 11), cam(30, [0, 1.6, 10.8], [0, -0.1, 0], 11)],
      shots: shots(7),
      model: { text: `${V.SLIME_MODEL}; fire sizes S(w), the gathering drawn, not simulated`, up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 17 (in our words); on Wikipedia, French flag model, gastrulation, Rhodnius and Dictyostelium discoideum (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/French_flag_model',
  note: 'Our own words and drawings; no figure of the book is reproduced. The shunting steady state, the gastrula law and S = N Φ((w − μ)/σ) are the book\'s; every parameter, the flag gradient, the Rhodnius field and the fires are our toys (morph.js), labelled so. Slips shown corrected: c_1j for c_ij; blastula for gastrula; acrasinase named a pterin deaminase (the cAMP enzyme is a cAMP phosphodiesterase, uncertain); pulses tied to diffusion speed where the stated condition is a slower-reacting inhibitor.',
});

export const ANCHORS = G('Wells and plains', A('cistern', 'a basin that holds its own water level'), A('honey', 'a coat that makes whatever touches it stay'));

export const CAST = Object.freeze([
  part('form invariant under growth', 'rubber sheet', 'ink', 'french-flag',
    'shunting activities x_i = B I_i/(A + I) read as ratios, so each cell knows its relative position at any size', 'a tricolour inked on a rubber sheet that keeps its three bands as it stretches',
    'c22d2.french-flag', 'Chip: the sheet is passive; real cells compute the ratio through shunting interactions.'),
  part('pseudopod counting as an LTM law', 'vine', 'leaf', 'blastula-gastrula',
    'contacts formed at rate c p₁ p₂ and broken at rate b: dw/dt = −b w + c p₁ p₂', 'tendrils that hold where posts are sticky and slip away elsewhere',
    'c22d2.blastula-gastrula', 'Chip: vines seek light; pseudopods explore randomly, and stickiness feedback is the book\'s proposal.'),
  part('each cell a homeostatic unit', 'cistern', 'water', 'rhodnius-folds',
    'a cell\'s ON/OFF ratio held by intracellular feedback, nudged by neighbours, reset each cycle', 'floats that hold their depth on a sloping lake',
    'c22d2.rhodnius-folds', 'Chip: buoyancy stands for chemical balance inside cells.'),
  part('slime mold aggregation by contrast enhancement', 'campfire', 'fire', 'slime-mold',
    'cAMP signals S(w) = N Φ((w − μ)/σ), faster than linear below the mean, enhance small differences into a few centres', 'small fires at dusk, the brighter drawing wanderers and wood',
    'c22d2.slime-mold', 'Chip: amoebas do not choose; they move up chemical gradients.'),
]);
export const PROOFS = ALL;

// ---- french-flag --------------------------------------------------------------------------------------------------------
const nAt = (l) => (l < 17.2 ? 0 : l < 21.4 ? 1 : 2);
const DV = ['dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k', 'rest: −A x_i + B I_i − x_i I = 0  →  x_i = B I_i/(A + I)', 'x_i = θ_i · B I/(A + I),  θ_i = I_i/I', 'Σ x = B I/(A + I) < B;   x_i / Σ x = θ_i'];
const frenchFlag = set('ff', (l) => {
  const g = nAt(l); const f = V.FLAGS[g]; const n = V.FLAG_NS[g]; const w = 2.4 * 2 ** g;
  const out = [
    floor('ff-floor'),
    ...flagSheet('ff-fl', [0, 1.75, 0], f.colours, { w, hgt: 1.0 }),
    { id: 'ff-well', kind: 'water', material: 'ink', channel: 2, pos: [-4.4, FLOOR_Y + 0.3, 1.0], radius: 0.45, g: 120 },
    { id: 'ff-ink', ...cloud('ink', [0, 1.75, 0.15], [w, 1.0, 0.1], { g: 220, k: 0.5 }) },
    ...bars('ff-x', Array.from({ length: n }, (_, i) => -w / 2 + (w / n) * (i + 0.5)), f.x.map((v) => v / f.max), { y0: 0.25, h: 0.7, w: Math.max(0.05, (w / n) * 0.7), z: 0, material: 'gold' }),
    ...slate('ff-dv', [-2.0, -0.75, 0.4], DV.map((t, i) => ({ text: t, from: 2 + Math.min(i, 1) + (i > 1 ? 1 : 0) })), { h: 0.15, from: 2 }),
    ...slate('ff-r', [3.4, -0.75, 0.4], [
      { text: `1, 2, 1 → ${V.RATIO3.x.map(f3).join(' ')}` },
      { text: `shares ${V.RATIO3.theta.map(f2).join(' ')}` },
      { text: `1,1,2,2,1,1: ${V.RATIO6.theta.map(f3).join(' ')}`, from: 4 },
    ], { h: 0.13, from: 3 }),
  ];
  if (l > 21.4) out.push(...flagSheet('ff-ab', [0, 0.05, 0.6], V.ABS[2].colours, { w: 9.6, hgt: 0.25, from: 5 }));
  return out;
}, (l, end) => [
  lab('n', `${V.FLAG_NS[nAt(l)]} cells: bands ${bandsOf(V.FLAGS[nAt(l)].bands)} (×10 input: ${bandsOf(V.FLAGS10[nAt(l)].bands)})`, [0, 2.65, 0], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6) }),
  lab('ab', 'thresholds fixed for 12 cells, applied to 48: the flag is lost', [0, -0.25, 0.8], { tone: 'ember', size: 'xs', alpha: end(21.8) }),
  lab('brk', 'the sheet is passive; real cells compute the ratio by shunting', [0, -1.75, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('nd', 'normalisation is necessary for form under growth, not sufficient', [0, -1.75, 1.2], { tone: 'light', size: 'xs', alpha: end(25.8) }),
]);

// ---- blastula-gastrula --------------------------------------------------------------------------------------------------
const BC = [-2.4, 0.2]; const BR_ = 1.55;
const ringPath = (dent) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2 - Math.PI / 2; const u = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2)); const d = dent * Math.exp(-(u * u) / 0.25); const r = BR_ - d; return [BC[0] + r * Math.cos(a), BC[1] + r * Math.sin(a), 0]; });
const POSTS = [-0.9, -0.45, 0, 0.45, 0.9].map((dx) => [BC[0] + dx, BC[1] + Math.sqrt(BR_ * BR_ - dx * dx) - 0.12]);
const STICKY = [0.12, 0.3, 1, 0.3, 0.12];
const tAt = (l) => clamp((l - 17.2) * 10, 0, 40);
const tx = (t) => 1.0 + t * 0.09; const ty = (w) => -1.5 + w * 0.19;
const gastrula = set('bg', (l) => {
  const contract = win(l, 25.8, 28.5); const reach = win(l, 4.8, 8.8);
  const cells = [-0.6, -0.2, 0.2, 0.6].map((dx) => [BC[0] + dx * (1 - 0.5 * contract), BC[1] - BR_ + 0.35 + 0.9 * contract * 0.0]);
  const t = tAt(l);
  return [
    floor('bg-floor'),
    { id: 'bg-wall', kind: 'band', material: 'wax', channel: 1, path: ringPath(0.9 * contract), width: 0.22, closed: true, g: 200 },
    { id: 'bg-cells', kind: 'spheres', material: 'glass', channel: 3, radius: 0.13, points: cells.map(([x, y]) => [x, y, 0.1]), g: 30 },
    { id: 'bg-posts', kind: 'bar', material: 'root', channel: 2, a: [POSTS[0][0], POSTS[0][1], 0.1], b: [POSTS[4][0], POSTS[4][1] + 0.05, 0.1], thick: 0.06, g: 40 },
    { id: 'bg-pods', kind: 'tubes', material: 'leaf', channel: 2, paths: cells.flatMap(([x, y], i) => POSTS.filter((_, j) => (i + j) % 2 === 0 || STICKY[j] > 0.5).map(([px, py]) => [[x, y, 0.1], [x + (px - x) * 0.5, y + (py - y) * 0.5 * reach + 0.1, 0.15], [x + (px - x) * reach, y + (py - y) * reach * (1 - 0.6 * contract), 0.1]])), thick: 0.02, g: 160, from: 1 },
    { id: 'bg-honey', ...cloud('honey', [BC[0], POSTS[2][1], 0.2], [0.5, 0.25, 0.2], { g: 120, from: 1 }) },
    { id: 'bg-ax', kind: 'bar', material: 'iron', channel: 1, a: [tx(0), ty(0), 0.2], b: [tx(40), ty(0), 0.2], thick: 0.02, g: 20, from: 4 },
    { id: 'bg-asym', kind: 'bar', material: 'chalk', channel: 1, a: [tx(0), ty(V.GAS_SUM.equilibrium), 0.2], b: [tx(40), ty(V.GAS_SUM.equilibrium), 0.2], thick: 0.012, g: 20, from: 4 },
    trace('bg-w', V.GAS_W, { x0: 0, x1: 40, xNow: t, n: 40, map: (u, w) => [tx(u), ty(w), 0.25], from: 4 }),
    ...slate('bg-dv', [2.6, 1.75, -0.3], [
      { text: 'S_ij = p₁ᵢ c_ij', from: 2 },
      { text: 'dw_ij/dt = S_ij p₂ⱼ  →  w = ∫ S_ij p₂ⱼ dv', from: 3 },
      { text: 'dw_ij/dt = −b_ij w_ij + c_ij p₁ᵢ p₂ⱼ', from: 3 },
      { text: `w(t) = (c p₁ p₂/b)(1 − e^(−bt)) → ${f0(V.GAS_SUM.equilibrium)}`, from: 4 },
    ], { h: 0.15, from: 2, to: 5 }),
    ...slate('bg-sl', [2.6, 1.75, -0.3], [{ text: 'printed: c_1j(t)' }, { text: 'read: c_ij(t)' }, { text: 'printed: LTM gives a blastula' }, { text: 'read: it gives the gastrula' }], { h: 0.16, from: 5 }),
    strike('bg-x1', [2.6, 1.75 + 1.5 * 0.16 * 1.55, -0.3 + 0.18], 'printed: c_1j(t)', 0.16, { from: 5, thick: 0.007 }),
    strike('bg-x2', [2.6, 1.75 - 0.5 * 0.16 * 1.55, -0.3 + 0.18], 'printed: LTM gives a blastula', 0.16, { from: 5, thick: 0.007 }),
  ];
}, (l, end) => [
  lab('w', `w(${f0(tAt(l))}) = ${f2(V.GAS_W(tAt(l)))}`, [tx(tAt(l)), ty(V.GAS_W(tAt(l))) + 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  lab('h', `half of ${f0(V.GAS_SUM.equilibrium)} at ln 2/b = ${f2(V.GAS_SUM.halfTime)}`, [tx(V.GAS_SUM.halfTime), ty(5) - 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.4) }),
  lab('order', 'order matters: explore, then stick, then pull', [BC[0], 2.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
  lab('fb', 'contact raises stickiness, stickiness wins contact: a syncytium focuses', [0, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('gut', 'the fold: the primitive gut', [BC[0], BC[1] - 0.2, 0.4], { tone: 'gold', size: 'xs', alpha: end(27.0) }),
  lab('brk', 'vines seek light; pseudopods explore at random', [0, -1.8, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
]);

// ---- rhodnius-folds -----------------------------------------------------------------------------------------------------
const RX = (i) => -4.5 + 0.45 * i; const RY = (s) => -1.25 + 2.3 * s;
const rtAt = (l) => clamp(Math.round((l - 8.8) * 16.7), 0, 200);
const rhod = set('rf', (l) => {
  const t = rtAt(l); const reset = win(l, 25.8, 27.0); const R = V.RHOD; const S = R.start;
  const moved = (l < 8.8 ? S[4] : R.moved[t]) * (1 - reset) + S[16] * reset;
  const lev = S.map((s, i) => (i === 15 ? R.left[t] : i === 17 ? R.right[t] : s)).map((s, i) => (i === 15 || i === 17 ? s * (1 - reset) + S[i] * reset : s));
  const pos = l < 8.8 ? 4 : 16;
  return [
    floor('rf-floor'),
    { id: 'rf-bed', kind: 'bar', material: 'stone', channel: 1, a: [-4.8, -1.55, -0.2], b: [4.8, -0.85, -0.2], thick: 0.14, g: 80 },
    { id: 'rf-lake', kind: 'water', material: 'water', channel: 2, pos: [0, -1.5, 0.6], radius: 3.2, g: 200 },
    ...S.map((_, i) => ({ id: `rf-p${i}`, kind: 'bar', material: 'iron', channel: 1, a: [RX(i), -1.5, 0], b: [RX(i), RY(1.0), 0], thick: 0.012, g: 6 })),
    { id: 'rf-f', kind: 'spheres', material: 'water', channel: 3, radius: 0.12, points: lev.map((s, i) => [RX(i), RY(s), 0.05]).filter((_, i) => i !== pos && !(l < 8.8 && i === 16) && i !== 4), g: 80 },
    { id: 'rf-m', kind: 'spheres', material: 'gold', channel: 3, radius: 0.17, points: [[RX(pos), RY(moved), 0.08]], g: 20 },
    ...slate('rf-sl', [-2.2, 2.25, -0.4], [{ text: `t = ${t}: moved cell ${f3(l < 8.8 ? S[4] : R.moved[t])}` }, { text: `neighbours ${f3(R.left[t])}  ${f3(R.right[t])}` }, { text: `its u + v = ${f2(R.total[t])}` }], { h: 0.16, from: 2 }),
    ...slate('rf-dp', [2.6, 2.25, -0.4], [{ text: 'du/dt = u(B − A − u − v)' }, { text: 'dv/dt = v(B − A − u − v)' }, { text: 'so u/v is kept' }], { h: 0.16, from: 5 }),
  ];
}, (l, end) => [
  lab('gr', 'each float: one cell\'s ratio u/(u + v) along the segment', [0, -1.95, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.4, 8.8) }),
  lab('oth', 'other cells drawn at their starting level (the toy slowly flattens them too)', [0, -1.95, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
  lab('cyc', 'reset to the ambient level at one stage of the cell cycle (when: our guess, mitosis)', [0, -1.95, 1.2], { tone: 'gold', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'buoyancy stands for chemical balance inside cells', [0, 3.0, 0], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
]);

// ---- slime-mold ---------------------------------------------------------------------------------------------------------
const CAMPS = [[-4.2, 0.6], [-3.1, -0.4], [-2.3, 0.9], [-1.2, -0.2], [-0.3, 1.0], [0.6, 0.1], [1.5, 0.9], [2.4, -0.3], [3.2, 0.7], [4.1, 0.0], [-3.6, 1.4], [3.7, 1.5]];
const W0 = [3.3, 3.0, 3.6, 3.1, 3.4, 3.9, 3.2, 3.5, 3.0, 3.7, 2.9, 3.3];
const wAt = (l, i) => W0[i] + 2.4 * win(l, 4.8, 12.6);
const CENTRES = [5, 9, 2];
const nearest = (i) => CENTRES.reduce((b, c) => (Math.hypot(CAMPS[c][0] - CAMPS[i][0], CAMPS[c][1] - CAMPS[i][1]) < Math.hypot(CAMPS[b][0] - CAMPS[i][0], CAMPS[b][1] - CAMPS[i][1]) ? c : b), CENTRES[0]);
const sx = (w) => -4.4 + 0.42 * w; const syS = (s) => 1.0 + s * 0.011;
const slime = set('sm', (l) => {
  const gather = win(l, 21.6, 25.0); const pulse = l > 25.6 ? 0.5 + 0.5 * Math.sin(4 * l) : 1;
  const out = [floor('sm-floor', { tint: '#3a3024' })];
  CAMPS.forEach(([x, z], i) => {
    const c = nearest(i); const big = CENTRES.includes(i);
    const px = x + (CAMPS[c][0] - x) * gather * (big ? 0 : 0.85); const pz = z + (CAMPS[c][1] - z) * gather * (big ? 0 : 0.85);
    const s = V.sitesAt(wAt(l, i)) / V.SITES.N * (big ? 1 + gather : 1 - 0.7 * gather) * (big ? pulse : 1);
    out.push({ id: `sm-f${i}`, ...flame([px, FLOOR_Y + 0.05, pz], { g: Math.round(40 + 220 * s), h: 0.15 + 1.0 * s, w: 0.08 + 0.18 * s }) });
    out.push({ id: `sm-e${i}`, kind: 'spheres', material: 'stone', channel: 1, radius: 0.08, points: [[px - 0.15, FLOOR_Y + 0.08, pz + 0.1], [px + 0.15, FLOOR_Y + 0.08, pz + 0.1]], g: 6 });
  });
  out.push({ id: 'sm-smoke', ...cloud('smoke', [0, 0.6, -1.4], [9, 0.8, 0.4], { g: 140 }) });
  out.push({ id: 'sm-ax', kind: 'bar', material: 'iron', channel: 1, a: [sx(0), syS(0), -1.6], b: [sx(10), syS(0), -1.6], thick: 0.02, g: 20, from: 2 });
  out.push(curve('sm-S', V.sitesAt, { x0: 0, x1: 10, n: 40, map: (w, s) => [sx(w), syS(s), -1.6], material: 'chalk', from: 2 }));
  out.push(curve('sm-per', (w) => (w > 0.3 ? V.sitesAt(w) / w : 0), { x0: 0.3, x1: 10, n: 40, map: (w, s) => [sx(w), syS(s * 3), -1.55], material: 'brass', from: 4 }));
  out.push({ id: 'sm-pk', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: [[sx(V.PEAK.w), syS(V.PEAK.perUnit * 3), -1.5]], g: 10, from: 4 });
  out.push(...slate('sm-sl', [2.3, 2.85, -1.8], [{ text: `S(3..7) = ${V.SITE_S.map(f2).join(' ')}` }], { h: 0.16, from: 3, to: 5 }));
  out.push(...slate('sm-sk', [2.3, 2.85, -1.8], [
    { text: 'book: pulses as acrasin outruns acrasinase', ink: 'chalk' }, { text: 'read: the inhibitor reacts more slowly' },
    { text: 'book: acrasinase, a pterin deaminase', ink: 'chalk' }, { text: 'cAMP → 5′-AMP: a cAMP phosphodiesterase (unc.)' },
  ], { h: 0.13, from: 5 }));
  out.push(strike('sm-x1', [2.3, 2.85 + 1.5 * 0.13 * 1.55, -1.8 + 0.18], 'book: pulses as acrasin outruns acrasinase', 0.13, { from: 6, thick: 0.006 }));
  out.push(strike('sm-x2', [2.3, 2.85 - 0.5 * 0.13 * 1.55, -1.8 + 0.18], 'book: acrasinase, a pterin deaminase', 0.13, { from: 6, thick: 0.006 }));
  return out;
}, (l, end) => [
  lab('S', 'S(w): sites on (chalk); S(w)/w ×3 (brass)', [sx(2), syS(80), -1.5], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 21.0, 21.4) }),
  lab('q', 'below the quenching threshold: no enhancement, fed amoebas stay apart', [0, -1.7, 1.6], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('n', 'how many slugs: spacing against the enzyme\'s range', [0, -1.7, 1.6], { tone: 'gold', size: 'xs', alpha: win(l, 21.8, 22.4, 25.2, 25.6) }),
  lab('brk', 'amoebas do not choose; they climb chemical gradients', [0, -1.7, 1.6], { tone: 'dim', size: 'xs', alpha: end(25.9) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'french-flag': frenchFlag, 'blastula-gastrula': gastrula, 'rhodnius-folds': rhod, 'slime-mold': slime }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { strikeTerm, clamp01 };
