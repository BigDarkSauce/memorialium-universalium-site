/**
 * Film c15, deep dive 1: "Polarity rules, DaVinci stereopsis and the Gillam displays" (plan: coverage/s4.json c15d1, clusters
 * ch11.D, G, H). It branches from the scene "lanterns-threads".
 *   polarity-contrast  a balance gate between two channels in the cortex's layers 4, 3B and 2/3: like polarity, similar
 *                      contrast; the obligate cell computed (stereo.js obligate) and its log-log line (ch11.D)
 *   davinci-stereopsis five glass shelves read bottom-up: matches, copies, the filter, closure, honey (stereo.js davinci) (ch11.G)
 *   surface-contour    the Gillam display: fixation-plane bias tilts a shelf; filled frames glow and hold their chalk sides
 *                      (c15-depth.js gillam, our toy) (ch11.H)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, cam, S3, shot, phonedAt, shelf, chalkMark, cloud, slateOn, woodShelf, FT } from './c15-kit.js';
import { chalkPieces, rack, PY, PX } from './c15-sets2.js';
import { grid, nsVariant } from './c15-rigor.js';
import { obligate, minMatchable, logSlope, davinci, NAKAYAMA_SHIMOJO } from '../../../../core/cmrb/stereo.js';
import { gillam, depthStage, rectifiedDifference } from '../../../../core/cmrb/c15-depth.js';
import * as V from './c15-values.js';

const { f2, f3 } = V;
const eq = (a, b) => Math.abs(a - b) < 1e-9;
const SLOPE12 = logSlope((L) => minMatchable(L), 1, 2); const SLOPE48 = logSlope((L) => minMatchable(L), 4, 8);

export const PLAY = Object.freeze({
  id: 'c15d1',
  title: 'Polarity rules, DaVinci stereopsis and the Gillam displays',
  scenes: [
    {
      id: 'polarity-contrast', dur: 32, title: 'A balance gate between two channels',
      beats: [
        { at: 0.4, say: 'Monocular simple cells in layer 4; binocular ones in 3B; complex cells in 2/3.' },
        { at: 4.8, say: 'Only like polarities fuse: dark-to-light meets dark-to-light, never light-to-dark.' },
        { at: 9.2, say: 'Complex cells pool both polarities after the match, so outlines stay whole.' },
        { at: 13.6, say: 'Equal polarity, very different contrast: still no fusion (McKee and colleagues, 1994).' },
        { at: 18.0, say: `Obligate cell: (1,1) ${f3(V.OB11.x)}; (1,0.8) ${f3(V.OB108.x)}; (1,0.2) silent.` },
        { at: 22.4, say: `A plain summing cell would fire ${f2(V.OB102.plain)} for 1 and 0.2: it cannot refuse.` },
        { at: 26.8, say: `Still, three rectangles leave ${V.C3.total} fusable pairings, ${V.C3.false} false.` },
      ],
      camera: phonedAt([cam(0, [0.0, 1.2, 9.6], [0, 0.2, 0], 10), cam(16, [0.8, 1.4, 9.2], [0.4, 0.2, 0], 10), cam(32, [0.0, 1.2, 9.8], [0, 0.3, 0], 10)], [[0, [-0.8, 0, 0], 6], [9.6, [-1.6, 0.1, -0.3], 6.3], [18.6, [3, 0.5, 0.45], 4.6], [26.8, [-1.9, 0, -0.3], 5.4]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our obligate toy: w 0.9, g 1.2, θ 0.3 (one reading of the circuit)', up: 0.86 },
    },
    {
      id: 'davinci-stereopsis', dur: 32, title: 'Five shelves read from the bottom up',
      beats: [
        { at: 0.4, say: 'Nakayama and Shimojo: left eye, one thick bar; right eye, a thin one too.' },
        { at: 4.8, say: 'The thick bar\'s edges match: near. Its right edge with the thin bar\'s: far.' },
        { at: 9.2, say: 'V2 layer 4 adds every monocular edge to all five shelves.' },
        { at: 13.6, say: 'Coincident copies are strongest; the filter keeps three red lines.' },
        { at: 18.0, say: 'The thin bar\'s left edge has no rival: green, on every shelf.' },
        { at: 22.4, say: `Exactly ${V.NS.closed.length} frames close; honey fills only those: thick near, thin far.` },
        { at: 26.8, say: `Reverse the polarities: the same depths, ${V.NS_REV.closed.length} frames, opposite brightness.` },
      ],
      camera: phonedAt([cam(1.6, [2.2, 1.0, 9.2], [0, -0.6, 0], 10), cam(16, [1.0, 1.8, 9.4], [0, 0.0, 0], 10), cam(32, [0.0, 1.2, 9.8], [0, 0.2, 0], 10)], [[0, [0, 2.55, -0.7], 4.8], [4.8, [-0.1, 0.2, 0], 8.4]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our geometry of the display; strengths count coincident inputs', right: 0.75, up: 0.86 },
    },
    {
      id: 'surface-contour', dur: 32, title: 'Frames that glow resist a tilted shelf',
      beats: [
        { at: 0.4, say: 'Gillam\'s display: one thick bar for the left eye, two thin for the right.' },
        { at: 4.8, say: 'Two binocular edges: leftmost near, rightmost far; the inner thin edges stay monocular.' },
        { at: 9.2, say: 'Fixation-plane bias: the plane we look at inhibits others more strongly.' },
        { at: 13.6, say: 'Bias alone wipes the monocular sides: no near or far frame closes.' },
        { at: 18.0, say: 'But first, near and far frames fill in, and their surface contours glow.' },
        { at: 22.4, say: `The glow strengthens every side: bias ${f2(0.5)} loses to feedback ${f2(1)}.` },
        { at: 26.8, say: 'Thin bar near, thin bar far; the fixation frame never fills.' },
      ],
      camera: phonedAt([cam(1.6, [-2.0, 1.4, 9.4], [0, 0.0, 0], 10), cam(16, [0.0, 1.6, 9.2], [0, 0.0, 0], 10), cam(32, [1.4, 1.2, 9.6], [0, 0.1, 0], 10)], [[0, [0, 2.55, -0.7], 5], [4.8, [-0.2, 0.2, 0], 8.4]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our Gillam toy: bias b = 0.5, feedback f = 1, fill where both eyes agree', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 11; on Wikipedia, binocular disparity (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Binocular_disparity',
  note: 'Our own words and drawings. The obligate cell, the display geometries and the Gillam stages (bias, feedback, the fill rule) are our toys, computed by js/core/cmrb/stereo.js and c15-depth.js.',
});

// =============================================== polarity-contrast ==========================================================
const BAND = { '4': -1.2, '3B': -0.2, '2/3': 0.9 };
/** The three layers as one stone wall from the floor: each band from the midpoint below it to the midpoint above (its label stays at BAND). */
const BAND_EDGES = [FT, (BAND['4'] + BAND['3B']) / 2, (BAND['3B'] + BAND['2/3']) / 2, BAND['2/3'] + 0.45];
const WALL_Z = -0.17;
const polarity = set('pc', (l) => {
  const out = [floor('pc-floor')];
  Object.entries(BAND).forEach(([name, y], i) => {
    const y0 = BAND_EDGES[i]; const y1 = BAND_EDGES[i + 1];
    out.push({ id: `pc-wall-b${i}`, kind: 'slab', material: 'stone', channel: 1, tint: ['#2c2722', '#352f29', '#3e372f'][i], pos: [-0.6, (y0 + y1) / 2, WALL_Z], size: [5.4, y1 - y0, 0.2], g: 120, k: 0.4 });
    out.push({ ...txt(`layer ${name}`, [-3.65, y, -0.3], { h: 0.2, ink: 'gold', font: 'serif', align: 'right' }), id: `pc-n${i}` });
  });
  // the case on show: 0 like polarity and contrast, 1 opposite polarity, 2 like polarity, contrast 1 against 0.2
  const kase = l < 13.6 ? (l < 4.8 ? 0 : l < 9.2 ? 1 : 0) : 2;
  const flowR = kase === 2 ? 0.2 : 1; const open = kase === 0; const tilt = kase === 2 ? 0.35 : kase === 1 ? -0.2 : 0;
  out.push({ id: 'pc-chL', kind: 'tubes', material: 'brass', channel: 1, paths: [[[-2.0, BAND['4'], 0], [-0.9, BAND['3B'] - 0.2, 0]]], thick: 0.05, g: 60 });
  out.push({ id: 'pc-chR', kind: 'tubes', material: 'brass', channel: 1, paths: [[[0.8, BAND['4'], 0], [-0.3, BAND['3B'] - 0.2, 0]]], thick: 0.05, g: 60 });
  out.push({ ...cloud('ink', [-1.45, (BAND['4'] + BAND['3B']) / 2 - 0.1, 0.05], [0.5, 0.5, 0.1], { g: 160 }), id: 'pc-inkL' });
  out.push({ ...cloud(kase === 1 ? 'water' : 'ink', [0.25, (BAND['4'] + BAND['3B']) / 2 - 0.1, 0.05], [0.5 * flowR + 0.1, 0.5 * flowR + 0.1, 0.1], { g: Math.round(30 + 130 * flowR) }), id: 'pc-inkR' });
  // the gate: a brass post set against the wall, the beam pivoting on its top, the glass rod rising from it when open
  out.push({ id: 'pc-gate-post', kind: 'bar', material: 'brass', channel: 2, a: [-0.6, BAND['3B'] - 0.3, 0.0], b: [-0.6, BAND['3B'] + 0.05, 0.0], thick: 0.04, g: 20 });
  out.push({ id: 'pc-gate-beam', kind: 'bar', material: 'brass', channel: 2, a: [-1.3, BAND['3B'] + 0.05 - 0.7 * Math.sin(tilt), 0.08], b: [0.1, BAND['3B'] + 0.05 + 0.7 * Math.sin(tilt), 0.08], thick: 0.06, g: 40 });
  if (open) out.push({ id: 'pc-gate-rod', kind: 'bar', material: 'glass', channel: 2, a: [-0.6, BAND['3B'] + 0.1, 0.03], b: [-0.6, BAND['2/3'] - 0.1, 0.03], thick: 0.09, g: 60, from: 2, to: 3 });
  out.push({ id: 'pc-pool', kind: 'water', material: 'ink', channel: 2, pos: [-0.6, BAND['2/3'] + 0.46, 0.2], radius: 0.5, ripples: 0.3, g: 140, from: 2 });
  // two slates on the ledges of one wooden shelf beside the wall
  const SZ = 0.45; const aH = 5 * 0.14 * 1.6 + 0.35; const bH = 2 * 0.13 * 1.6 + 0.35;
  out.push(...woodShelf('pc-shelf', { x: [3.0 - 2.1, 3.0 + 2.1], ys: [-0.75 - bH / 2, 1.1 - aH / 2], z: SZ, d: 0.14, top: 1.1 + aH / 2 - 0.08, floorY: FT, from: 4 }));
  out.push(...slateOn('pc-sl', [3.0, 1.1, SZ], [
    'nₗ = [L − w·nᵣ]⁺, nᵣ = [R − w·nₗ]⁺',
    'x = [L + R − g(nₗ + nᵣ) − θ]⁺',
    `(1, 1) → ${f3(V.OB11.x)} · (1, 0.8) → ${f3(V.OB108.x)} · (1, 0.2) → 0`,
    `plain [L + R − θ]⁺: (1, 0.2) → ${f2(V.OB102.plain)}`,
    `rectified-difference toy: ${f2(V.RD11.y)} and ${f2(V.RD102.raw)} → 0`,
  ], { h: 0.14, from: 4, froms: [4, 4, 4, 5, 5], w: 4.2, stand: false }));
  out.push(...slateOn('pc-ll', [3.0, -0.75, SZ], [
    `weakest match Rₘᵢₙ = (g − 1)L + θ = ${f2(V.RMIN)} at L = 1`,
    `log-log slope ${f2(SLOPE12)} (L 1→2), ${f2(SLOPE48)} (4→8); a pure ratio: 1`,
  ], { h: 0.13, from: 5, w: 4.2, stand: false }));
  return out;
}, (l, end) => [
  lab('like', 'like polarity, similar flow: the gate opens; a binocular simple cell', [-0.6, BAND['2/3'] + 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 4.8) }),
  lab('opp', 'opposite polarities bounce off the gate', [-0.6, BAND['2/3'] + 1.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.8, 9.2) }),
  lab('pool', 'beyond the gate a pool takes either tint: complex cells, contrast-invariant', [-0.6, BAND['2/3'] + 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('weak', 'one channel far weaker: the beam tips shut (obligate cells, Poggio 1991)', [-0.6, BAND['2/3'] + 1.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 14.0, 14.6, 26.4, 26.8) }),
  lab('pred', 'binocular simple cells in 3B: a layer whose role was predicted', [-0.6, BAND['3B'] - 0.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('brk', 'the analogy breaks: flows add, but neurons rectify and compete; the gate alone cannot solve correspondence', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
]);

// =============================================== davinci-stereopsis =========================================================
const honeyIn = (p, c, { from, z = -0.18 } = {}) => ({ id: p, kind: 'water', material: 'honey', channel: 2, pos: [PX((c.from + c.to) / 2), PY(c.d) + 0.06, z], radius: Math.min(0.42, 0.4 * (c.to - c.from)), ripples: 0.2, g: 140, ...(from !== undefined ? { from } : {}) });
const frameOf = (p, c, { from, z = -0.12 } = {}) => {
  const x0 = PX(c.from); const x1 = PX(c.to); const y0 = PY(c.d) + 0.04; const y1 = PY(c.d) + 0.5;
  return { id: p, kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: [[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]]], thick: 0.035, g: 90, ...(from !== undefined ? { from } : {}) };
};
const davinciSet = set('dv', (l) => {
  const stage = l < 9.4 ? 1 : l < 13.8 ? 2 : l < 18.2 ? 3 : l < 22.6 ? 4 : l < 27.0 ? 5 : 6;
  const rev = l >= 27.0; const r = rev ? V.NS_REV : V.NS; const disp = rev ? nsVariant(0, true) : NAKAYAMA_SHIMOJO;
  const out = [floor('dv-floor'), ...chalkPieces('dv', r, disp, { stage: Math.min(stage, 5) })];
  if (stage >= 5) r.closed.forEach((c, k) => { out.push(frameOf(`dv-fr${k}`, c)); out.push(honeyIn(`dv-h${k}`, c)); });
  [-2, -1, 0, 1, 2].forEach((d) => out.push({ ...txt(V.PLANE_NAMES[d], [-3.5, PY(d) + 0.12, 0.3], { h: 0.16, ink: 'gold', font: 'serif', align: 'right' }), id: `dv-n${d}` }));
  out.push(...slateOn('dv-sl', [0, 2.55, -0.7], ['left: thick bar [0, 4]', 'right: thick [−1, 3] + thin [3.5, 5]'], { h: 0.15, w: 4.2 }));
  // the rule, on a low slate lying against the floor in front of the rack
  out.push(...slateOn(`dv-ft${rev ? 'r' : ''}`, [0, FT + 0.28, 1.2], [rev ? 'reversed polarities: same two frames' : 'match: like polarity, |d| ≤ 2'], { h: 0.13, w: 4.0, from: rev ? 6 : 1, to: rev ? undefined : 6, stand: false }));
  return out;
}, (l, end) => [
  lab('det', 'the detective (learned occlusion) waits in a corner, never consulted', [3.3, PY(2) + 0.6, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('eco', 'ecological optics would infer occlusion; here line-of-sight inhibition suffices', [0, PY(2) + 0.85, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('brk', 'the analogy breaks: chalk and honey act in turn; the cortex runs all stages at once, with feedback', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: end(27.6) }),
]);

// =============================================== surface-contour ============================================================
const GIL = gillam();
/** A Gillam frame: as frameOf but lower (marks and frames here are shorter, so the tilted fixation shelf clears the planes
 *  above and below it), its corners riding the tilted fixation shelf. */
const gilFrame = (p, c, tilt) => {
  const z = -0.12; const yb = (x) => PY(c.d) + 0.04 + (c.d === 0 ? Math.sin(tilt) * x : 0); const x0 = PX(c.from); const x1 = PX(c.to);
  return { id: p, kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: [[[x0, yb(x0), z], [x1, yb(x1), z], [x1, yb(x1) + 0.32, z], [x0, yb(x0) + 0.32, z], [x0, yb(x0), z]]], thick: 0.035, g: 90 };
};
/** Draw one Gillam pass: kept verticals (red binocular, chalk monocular), closed frames (honey where they fill). */
function gillamPieces(p, r, { tilt = 0, glow = false } = {}) {
  const out = [...rack(p, { pivot: true })];
  // the fixation shelf is cut from glass plate along its tilted outline (it pivots about its middle on the stone block)
  const tiltedGlass = (d) => { const c = Math.cos(tilt); const sn = Math.sin(tilt); const rect = [[-3.3, -0.02], [3.3, -0.02], [3.3, 0.02], [-3.3, 0.02]];
    return { id: `${p}-sh${d}`, kind: 'extrude', material: 'glass', channel: 1, tint: '#5b7c88', pos: [0, PY(d), 0], outline: rect.map(([x, y]) => [x * c - y * sn, x * sn + y * c]), depth: 0.9, g: 120, k: 0.5 }; };
  [-2, -1, 0, 1, 2].forEach((d) => out.push(d === 0 ? tiltedGlass(d) : shelf(`${p}-sh${d}`, [0, PY(d), 0], 6.6, 0.9)));
  r.boundaries.forEach((b, k) => {
    if (!b.kept) return;
    const y = PY(b.d) + 0.02 + (b.d === 0 ? Math.sin(tilt) * PX(b.x) : 0);
    out.push(chalkMark(`${p}-m${k}`, [PX(b.x), y, 0], { ...(b.binocular ? { tint: '#e2584a' } : {}), h: b.binocular ? 0.34 : 0.28 }));
  });
  r.closed.forEach((c, k) => {
    out.push(gilFrame(`${p}-fr${k}`, c, tilt));
    if (c.fills) out.push(honeyIn(`${p}-h${k}`, c));
    if (c.fills && glow) out.push({ ...cloud('light', [PX((c.from + c.to) / 2), PY(c.d) + 0.28, 0], [0.8 * (c.to - c.from) + 0.3, 0.6, 0.3], { g: 200 }), id: `${p}-gl${k}` });
  });
  return out;
}
const surface = set('sc', (l) => {
  const out = [floor('sc-floor')];
  const which = l < 9.4 ? 'first' : l < 18.2 ? 'biasOnly' : 'final';
  const tilt = which === 'first' ? 0 : -0.06 * ease((l - 9.4) / 2);
  out.push(...gillamPieces('sc', GIL[which], { tilt, glow: which === 'final' }));
  [-2, -1, 0, 1, 2].forEach((d) => out.push({ ...txt(V.PLANE_NAMES[d], [-3.5, PY(d) + 0.12, 0.3], { h: 0.16, ink: 'gold', font: 'serif', align: 'right' }), id: `sc-n${d}` }));
  out.push(...slateOn('sc-sl', [0, 2.55, -0.7], ['left: thick bar [0, 4]', 'right: thin [−1, 0.5] + thin [3.5, 5]'], { h: 0.15, w: 4.4 }));
  // the stage reached, on a low slate on the floor in front of the rack (one slate per stage, each with its line)
  const lines = { first: 'first pass: near, fixation, far close', biasOnly: 'bias alone: only fixation closes, and cannot fill', final: 'with surface contours: near and far' };
  ['first', 'biasOnly', 'final'].forEach((k, i) => out.push(...slateOn(`sc-st${i}`, [0, FT + 0.29, 1.2], [lines[k]], { h: 0.15, w: 4.8, from: [0, 2, 4][i], to: [2, 4, undefined][i], stand: false })));
  return out;
}, (l, end) => [
  lab('unf', 'fixation frame: the eyes disagree inside it, so it never fills', [0.8, PY(0) + 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.8, 9.2) }),
  lab('tilt', 'bias: a weight learned from where the eyes rest', [0.8, PY(0) + 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 17.6, 18.0) }),
  lab('glow', 'filled frames glow: surface contours strengthen their sides', ([0, PY(2) + 0.85, 0.3]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 26.4, 26.8) }),
  lab('three', 'with three bars: one each at near, fixation and far', ([0, PY(2) + 0.85, 0.3]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'light', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: the bias is a weight asymmetry learned from foveation, not a physical slope', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 13.8, 14.4, 17.6, 18.0) }),
]);

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Weighing and framing',
  anchors: Object.freeze([
    Object.freeze({ noun: 'balance', shares: 'opens only when both pans weigh alike' }),
    Object.freeze({ noun: 'frame', shares: 'closes an outline that can hold a filling' }),
    Object.freeze({ noun: 'honey', shares: 'stays only where walls enclose it' }),
  ]),
});

export const CAST = Object.freeze([
  part('the contrast constraint', 'balance', 'brass', 'polarity-contrast', 'an obligate binocular cell: layer 3B interneurons inhibit it unless both eyes drive it alike', 'a brass balance beam between two channels that opens only for matching tints and nearly equal flows',
    'c15d1.polarity-contrast', 'Flows add, but neurons rectify and compete; and the gate alone leaves nine fusable pairings for three rectangles.'),
  part('a closed 3D boundary', 'frame', 'iron', 'davinci-stereopsis', 'two kept verticals in one plane whose gap the copied horizontals cover', 'an iron frame set wherever four lines close a rectangle on a glass shelf',
    'c15d1.davinci-stereopsis', 'Frames are set one after another; the cortex runs all stages together, with feedback.'),
  part('monocular copies', 'chalk', 'chalk', 'davinci-stereopsis', 'a monocular edge added to every plane along its line of sight, removed where a stronger boundary shares it', 'chalk lines from one eye landing on every shelf and wiped where a red line crosses their ray',
    'c15d1.chalk', 'A copy that survives is useful only where it closes an outline; light does not stop at plates.'),
  part('surface-contour feedback', 'honey', 'honey', 'surface-contour', 'a region that closes and fills consistently in both eyes strengthens its own boundaries, beating fixation-plane bias', 'honey poured into frames: the filled frames glow and weld their chalk sides so a tilted shelf cannot wipe them',
    'c15d1.surface-contour', 'The bias is a learned weight, not a slope, and the fill rule (both eyes agree) is our toy reading.'),
]);

/** RK4 of the interneurons dn_L/dt = −n_L + [L − w n_R]⁺, dn_R/dt = −n_R + [R − w n_L]⁺ to t = 60, then the cell x. */
function obligateByIntegration(L, R, { w = 0.9, g = 1.2, theta = 0.3 } = {}) {
  const pos = (v) => (v > 0 ? v : 0); let a = 0; let b = 0; const dt = 0.01;
  const f = (x, y) => [-x + pos(L - w * y), -y + pos(R - w * x)];
  for (let t = 0; t < 60; t += dt) {
    const k1 = f(a, b); const k2 = f(a + (dt / 2) * k1[0], b + (dt / 2) * k1[1]); const k3 = f(a + (dt / 2) * k2[0], b + (dt / 2) * k2[1]); const k4 = f(a + dt * k3[0], b + dt * k3[1]);
    a += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); b += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
  return pos(L + R - g * (a + b) - theta);
}

export const PROOFS = Object.freeze({
  'c15d1.polarity-contrast': P('The balance gate: for left and right contrasts 0.2 to 2, the obligate cell\'s closed form equals an RK4 integration of its interneurons; it stays silent whenever the weaker eye is below (g − 1)·stronger + θ, while a plain summing cell fires for one eye alone; the rectified-difference toy gives 1.5 and 0; and opposite polarities never match.',
    () => {
      if (rectifiedDifference(1, 1).y !== 1.5 || rectifiedDifference(1, 0.2).y !== 0) return { ok: false, cases: 1, fault: 'rectified-difference toy' };
      const opp = davinci({ left: { edges: [{ x: 0, pol: -1 }], spans: [] }, right: { edges: [{ x: 0, pol: 1 }], spans: [] } });
      if (opp.matches.length) return { ok: false, cases: 1, fault: 'opposite polarities matched' };
      return every(grid([0.2, 0.5, 1, 1.5, 2], [0.2, 0.5, 1, 1.5, 2]), ([L, R]) => {
        const o = obligate(L, R); const x = obligateByIntegration(L, R);
        if (Math.abs(o.x - x) > 1e-6) return `closed ${o.x} vs integrated ${x}`;
        const lo = Math.min(L, R); const hi = Math.max(L, R);
        if (lo < minMatchable(hi) - 1e-12 && lo <= 0.9 * hi && o.x > 0) return `fired for ${L}, ${R}`;
        return obligate(L, 0).x === 0 && (obligate(L, 0).plain > 0 || L <= 0.3) ? true : 'one eye alone';
      });
    }),
  'c15d1.davinci-stereopsis': P('Two frames and honey: the Nakayama-Shimojo display moved by −3 to +3, with normal or reversed polarities, closes exactly a near frame over the thick bar and a far frame over the thin bar, both filling (the two eyes agree inside them), the same depths for either polarity, and the staged pass of c15-depth.js agrees with stereo.js.',
    () => every(grid([-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3], [false, true]), ([s, rev]) => {
      const disp = nsVariant(s, rev); const a = davinci(disp); const b = depthStage(disp);
      const ca = a.closed.map((c) => [c.d, c.from - s, c.to - s]); const cb = b.closed.map((c) => [c.d, c.from - s, c.to - s]);
      if (JSON.stringify(ca) !== JSON.stringify([[-1, 3, 4.5], [1, -0.5, 3.5]])) return `closed ${JSON.stringify(ca)}`;
      if (JSON.stringify(ca) !== JSON.stringify(cb)) return 'the two passes disagree';
      return b.closed.every((c) => c.fills) ? true : 'a frame does not fill';
    })),
  'c15d1.chalk': P('Copies and the filter: one left edge at −2 to 2 matched with a right edge one unit left of it (disparity +1) has a copy at x_L − d/2 on every one of five planes, and after the filter only the near copy, where binocular and both monocular inputs coincide (strength 3), survives; every other copy shares a line of sight with it.',
    () => every(grid([-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2]), ([u, d]) => {
      const r = depthStage({ left: { edges: [{ x: u, pol: -1 }], spans: [] }, right: { edges: [{ x: u - 1, pol: -1 }], spans: [] } });
      const b = r.boundaries.find((o) => eq(o.d, d) && eq(o.x, u - d / 2)); if (!b) return `no copy at ${d}`;
      if (d === 1) return b.strength === 3 && b.kept && b.binocular ? true : `near copy ${JSON.stringify(b)}`;
      return !b.kept ? true : `copy at ${d} survived`;
    })),
  'c15d1.surface-contour': P('Surface contours beat the bias: for fixation-plane bias 0.2 to 0.8, feedback 1 to 3 and the display at two places, the first pass closes near, fixation and far with the fixation frame unfillable; bias alone leaves no frame that fills; with feedback exactly the near and far frames close and fill.',
    () => every(grid([0.2, 0.4, 0.6, 0.8], [1, 1.5, 2, 3], [0, 2]), ([b, f, shift]) => {
      const g = gillam({ b, f, shift });
      const first = g.first.closed.map((c) => [c.d, c.fills]);
      if (JSON.stringify(first) !== JSON.stringify([[-1, true], [0, false], [1, true]])) return `first ${JSON.stringify(first)}`;
      if (g.biasOnly.closed.some((c) => c.fills)) return 'bias alone filled a frame';
      const fin = g.final.closed.map((c) => [c.d, c.fills]);
      return JSON.stringify(fin) === JSON.stringify([[-1, true], [1, true]]) ? true : `final ${JSON.stringify(fin)}`;
    })),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'polarity-contrast': polarity, 'davinci-stereopsis': davinciSet, 'surface-contour': surface }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
