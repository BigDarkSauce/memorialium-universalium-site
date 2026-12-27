/**
 * Film c01, deep dive 2: "Flat pictures, deep scenes" (plan: coverage/s1.json c01d2, clusters ch01.B, ch00.G). It branches
 * from the scene "illusion".
 *   pictures-seen            paper cut-outs rising from a flat print: occlusion, completion, stratification (ch01.B.1-B.3)
 *   transparency             three panels of one geometry and three greys: bistable, one in front, opaque (ch01.B.4)
 *   complementary-computing  two half-maps on frosted glass, outline and colour, and a six-layered cake (ch00.G.1-G.3)
 * Every number is computed by js/core/cmrb (boundary, filling, shunting, c01-overture); toys are labelled ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, shots, shadowThread, cloud, chart, plot, FLAT, standFor, phonedAt } from './c01-kit.js';
import { f3 } from './c01-values.js';
import { PROOFS as ALL } from './c01-rigor.js';
import { bipole } from '../../../../core/cmrb/boundary.js';
import { singleCell } from '../../../../core/cmrb/shunting.js';
import { junction, leak } from '../../../../core/cmrb/c01-overture.js';

const BIP = { w: 1, v: 1, a: 0.1, theta: 0.3 };
const ONE = bipole(1, 0, BIP); const TWO = bipole(1, 1, BIP);
const PANELS = [{ bg: 0.9, p: 0.6, q: 0.5, pq: 0.3 }, { bg: 0.9, p: 0.5, q: 0.7, pq: 0.6 }, { bg: 0.9, p: 0.6, q: 0.5, pq: 0.95 }].map((g) => ({ g, ...junction(g) }));
const SAY = (r) => (r.kind === 'bistable' ? 'bistable transparency' : r.kind === 'front' ? `${r.front} seen in front` : 'opaque, flat');
const N = 20; const SRC = [8, 9, 10, 11];
const SHUT = leak(N, SRC, [6, 12], 0.05); const OPEN = leak(N, SRC, [6], 0.05);
const VMAX = Math.max(...SHUT);
const PRIMED = singleCell({ A: 1, B: 1, C: 1, E: 1, J: 1 }); const DRIVEN = singleCell({ A: 1, B: 1, C: 1, E: 2, J: 1 });

export const PLAY = Object.freeze({
  id: 'c01d2',
  title: 'Flat pictures, deep scenes',
  scenes: [
    {
      id: 'pictures-seen', dur: 26, title: 'Paper cut-outs on a lightbox',
      beats: [
        { at: 0.4, say: 'Two rectangles abut on flat paper; we see one bar behind another.' },
        { at: 4.6, say: 'Border ownership: the shared edge belongs to the bar in front.' },
        { at: 8.8, say: `The hidden bar is completed: bipole ${f3(TWO.u)} with both ends, ${f3(ONE.u)} with one.` },
        { at: 13.0, say: 'A cross and a square: bistable, the cross usually in front.' },
        { at: 17.2, say: 'In one picture the cross is behind near the lines, in front elsewhere.' },
        { at: 21.4, say: 'Seeing and recognising disagree; V2 and V4 settle the conflict.' },
      ],
      camera: phonedAt([cam(0, [1.6, 1.6, 9.0], [0, -0.2, 0], 10.5), cam(13, [-1.2, 1.8, 9.0], [0, -0.2, 0], 10.5), cam(26, [1.0, 1.6, 9.2], [0, -0.2, 0], 10.5)], [[0, [2.4, 1.25, -0.8], 3.4], [4.6, [-2.0, -0.6, 0.3], 4.2], [8.8, [-2.0, -0.2, 0.3], 4.2], [13.0, [2.4, -0.5, 0.2], 3.4]]),
      shots: shots(6),
      model: { text: `our toy bipole: w = v = 1, a = 0.1, threshold ${BIP.theta}`, up: 0.86 },
    },
    {
      id: 'transparency', dur: 22, title: 'Panes turned glassy or opaque by their greys',
      beats: [
        { at: 0.4, say: 'Same geometry, three percepts: only the four greys differ.' },
        { at: 4.6, say: `Left: ${SAY(PANELS[0])}; middle: ${SAY(PANELS[1])}; right: ${SAY(PANELS[2])}.` },
        { at: 8.8, say: 'Polarity kept across both borders: either square may be the glass.' },
        { at: 13.0, say: 'Kept across one border only: that square floats in front.' },
        { at: 17.2, say: 'Reversed on both: no glass at all, just four flat patches.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.6], [0, 0.3, 0], 10.5), cam(11, [0.0, 0.8, 9.0], [0, 0.3, 0], 10), cam(22, [0.0, 0.6, 9.6], [0, 0.3, 0], 10.5)], [[0, [0, 0.4, -0.5], 10], [8.8, [-3.2, 0.1, -0.5], 3.4], [13.0, [0, 0.4, -0.5], 3.6], [17.2, [3.2, 0.1, -0.5], 3.4]]),
      shots: shots(5),
      model: { text: 'Adelson and Anandan\'s X-junction rule, read as our toy', up: 0.86 },
    },
    {
      id: 'complementary-computing', dur: 26, title: 'Two half-maps on frosted glass',
      beats: [
        { at: 0.4, say: 'Parallel streams compute complementary halves: outlines without colour, colour without outlines.' },
        { at: 4.6, say: 'Form and motion, brightness and depth interact: the streams are not independent.' },
        { at: 8.8, say: `A closed outline holds the colour: outside reads ${f3(SHUT[15])}; through a gap, ${f3(OPEN[15])}.` },
        { at: 13.0, say: 'Several stages clear each other\'s fog: hierarchical resolution of uncertainty.' },
        { at: 17.2, say: 'One six-layered design for development, learning, grouping and attention.' },
        { at: 21.4, say: `Laminar computing: from above, layer 4 is primed to ${f3(PRIMED)}, never fired.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5), cam(13, [0.6, 1.0, 9.0], [0.4, 0.2, 0], 10.5), cam(26, [0.0, 0.8, 9.6], [0, 0.2, 0], 10.5)], [[0, [-1.7, 0.7, -0.2], 6.6], [8.8, [-1.8, -0.6, 0.3], 4.6], [13.0, [2.6, 1.4, -0.8], 3.6], [17.2, [3.0, 0.4, 0.2], 4.0]]),
      shots: shots(6),
      model: { text: 'our toys: filling-in on 20 cells, decay 0.05; layer 4 with A = B = C = 1, Eₜ = Jₜ = 1', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Preface and Chapter 1; on Wikipedia, amodal perception, transparency (optics of perception) and cerebral cortex layers (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Amodal_perception',
  note: 'Our own words and drawings; the figures are redrawn from their geometry, never copied. Every number is computed by js/core/cmrb (boundary, shunting, filling, c01-overture); the junction rule (after Adelson and Anandan, 1990) and the filling-in line are our toys, labelled on screen.',
});

export const ANCHORS = G('Lightbox and glass', A('paper', 'cut-outs that lie one over another'), A('pane', 'tinted glass that looks clear or smoky by its greys'), A('cake', 'six layers stacked in one round'));

export const CAST = Object.freeze([
  part('amodal completion behind an occluder', 'paper', 'chalk', 'pictures-seen', 'a boundary completed behind the front bar only when both visible ends support it', 'a paper bar slid under another, its hidden part traced in shadow',
    'c01d2.occluded', 'Paper lies in depth on the box; the depth of the percept exists only in the brain, the print stays flat.'),
  part('transparency decided by contrast', 'pane', 'glass', 'transparency', 'the signs of contrast across the two borders at an X-junction', 'tinted panes that look glassy, in front or opaque with the same outline',
    'c01d2.transparency', 'Real glass filters light; here the greys are paint, and the glass is the brain\'s reading.'),
  part('boundaries control filling-in', 'ink', 'ink', 'complementary-computing', 'surface colour spreading only within the boundary stream\'s outline', 'ink washes on one pane held by the outline drawn on the other',
    'c01d2.ink', 'Stacking panes adds them; in the brain the boundaries decide where the colour may spread.'),
  part('one laminar design', 'cake', 'wax', 'complementary-computing', 'six cortical layers in which top-down attention can prime layer 4 but not fire it', 'a cake of six wax layers, its icing pressed from above',
    'c01d2.cake', 'A cake\'s layers lie still; cortical layers signal up, down and sideways all the time.'),
]);
export const PROOFS = ALL;

const PY = 1.25; // the print hangs above the cross-and-square stand
// ---- pictures-seen ------------------------------------------------------------------------------------------------------------
const pictures = set('ps', (l) => {
  const rise = ease((l - 4.8) / 2.0); const swap = l > 13.0 ? (Math.floor((l - 13.0) / 2.4) % 2) : 0;
  const out = [floor('ps-floor'),
    { id: 'ps-box', kind: 'slab', material: 'glass', channel: 1, tint: '#f4f1e6', pos: [-2.0, FLOOR_Y + 0.25, 0.3], size: [3.6, 0.5, 2.4], g: 120 },
    { ...cloud('light', [-2.0, FLOOR_Y + 0.55, 0.3], [3.2, 0.05, 2.0], { g: 200, k: 0.7 }), id: 'ps-glow' },
    { id: 'ps-print', kind: 'slab', material: 'chalk', channel: 1, tint: '#efeae0', pos: [2.4, PY, -0.8], size: [2.4, 1.6, 0.05], g: 80 },
    ...standFor('ps-pe', [2.4, PY, -0.8], [2.4, 1.6, 0.05]),
    { id: 'ps-pr1', kind: 'slab', material: 'stone', channel: 2, tint: '#3d3a40', pos: [2.4, PY, -0.76], size: [1.8, 0.35, 0.02], g: 30 },
    { id: 'ps-pr2', kind: 'slab', material: 'stone', channel: 2, tint: '#7a7680', pos: [2.4, PY + 0.48, -0.75], size: [0.35, 0.62, 0.02], g: 30 },
  ];
  const y0 = FLOOR_Y + 0.55;
  out.push({ id: 'ps-back', kind: 'slab', material: 'chalk', channel: 1, tint: '#a8a3ae', pos: [-2.0, y0 + 0.05 + 0.3 * rise, 0.3], rot: FLAT, size: [0.5, 2.0, 0.02], g: 50 });
  out.push({ id: 'ps-front', kind: 'slab', material: 'chalk', channel: 1, tint: '#6a6570', pos: [-2.0, y0 + 0.08 + 0.75 * rise, 0.6], rot: FLAT, size: [2.2, 0.5, 0.02], g: 50 });
  // each cut-out rises on two brass wires from the lightbox's top
  const boxTop = FLOOR_Y + 0.5; const yb = y0 + 0.05 + 0.3 * rise - 0.01; const yf = y0 + 0.08 + 0.75 * rise - 0.01;
  [[-2.0, -0.45, yb], [-2.0, 1.05, yb], [-2.9, 0.6, yf], [-1.1, 0.6, yf]].forEach(([x, z, y], k) => out.push({ id: `ps-w${k}`, kind: 'bar', material: 'brass', channel: 1, a: [x, boxTop, z], b: [x, y, z], thick: 0.02, g: 8 }));
  out.push({ ...shadowThread('ps-am', [[-2.0, y0 + 0.12 + 0.3 * rise, 0.3], [-2.0, y0 + 0.12 + 0.3 * rise, 0.9]], { g: 200, ph: l, from: 2 }), id: 'ps-am' });
  out.push(word('ps-b', `both ends: ${f3(TWO.u)} > ${BIP.theta}`, [-2.0, 1.35, 0.4], { h: 0.14, ink: 'gold', from: 2 }));
  out.push(word('ps-o', `one end: ${f3(ONE.u)}, silent`, [-2.0, 1.05, 0.4], { h: 0.13, ink: 'chalk', from: 2 }));
  // the stratification cross and square: their order swaps every few seconds
  // on a stand: the cross rests on the ledge, the square on two pegs, each at its own depth
  const cz = swap ? 0.0 : 0.25; const sz = 0.1 + (swap ? 0.25 : 0); const CY = -0.4;
  out.push(...standFor('ps-ce', [2.4, CY, 0.22], [1.8, 1.8, 0.3], { from: 3 }));
  out.push({ id: 'ps-sq', kind: 'slab', material: 'chalk', channel: 1, tint: '#d9d2c2', pos: [2.4, CY, sz], size: [1.0, 1.0, 0.03], g: 40, from: 3 });
  [2.0, 2.8].forEach((x, k) => out.push({ id: `ps-sp${k}`, kind: 'bar', material: 'brass', channel: 1, a: [x, CY - 0.9, sz], b: [x, CY - 0.5, sz], thick: 0.025, g: 8, from: 3 }));
  out.push({ id: 'ps-cx', kind: 'slab', material: 'chalk', channel: 2, tint: '#b0302a', pos: [2.4, CY, 0.1 + cz], size: [1.8, 0.22, 0.03], g: 30, from: 3 });
  out.push({ id: 'ps-cy', kind: 'slab', material: 'chalk', channel: 2, tint: '#b0302a', pos: [2.4, CY, 0.1 + cz], size: [0.22, 1.8, 0.03], g: 30, from: 3 });
  out.push(word('ps-sw', swap ? 'square in front' : 'cross in front', [2.4, -1.6, 0.5], { h: 0.13, ink: 'chalk', from: 3 }));
  return out;
}, (l, end) => [
  lab('flat', 'the print: flat paper', [2.4, PY + 0.95, -0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.6) }),
  lab('brk', 'only the print exists on the page; the depth is the brain\'s', [2.4, 2.45, 0], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- transparency -------------------------------------------------------------------------------------------------------------
const tone = (v) => { const c = Math.round(30 + 200 * v).toString(16).padStart(2, '0'); return `#${c}${c}${c}`; };
const trans = set('tr', (l) => {
  const out = [floor('tr-floor')];
  PANELS.forEach((pn, i) => {
    const x = -3.2 + i * 3.2; const y = 0.55; const { g } = pn;
    out.push({ id: `tr-bg${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: tone(g.bg), pos: [x, y, -0.5], size: [2.6, 2.6, 0.06], g: 60 }, ...standFor(`tr-e${i}`, [x, y, -0.5], [2.6, 2.6, 0.06]));
    out.push(word(`tr-pn${i}`, 'P', [x - 1.12, y + 0.95, -0.4], { h: 0.16, ink: 'iron', from: 1 }), word(`tr-qn${i}`, 'Q', [x + 1.12, y - 0.95, -0.4], { h: 0.16, ink: 'iron', from: 1 }));
    out.push({ id: `tr-p${i}`, kind: 'slab', material: 'chalk', channel: 2, tint: tone(g.p), pos: [x - 0.3, y + 0.3, -0.44], size: [1.3, 1.3, 0.02], g: 30 });
    out.push({ id: `tr-q${i}`, kind: 'slab', material: 'chalk', channel: 2, tint: tone(g.q), pos: [x + 0.3, y - 0.3, -0.43], size: [1.3, 1.3, 0.02], g: 30 });
    out.push({ id: `tr-o${i}`, kind: 'slab', material: 'glass', channel: 3, tint: tone(g.pq), pos: [x, y, -0.41], size: [0.7, 0.7, 0.02], g: 20 });
    out.push(word(`tr-k${i}`, SAY(pn), [x, -1.05, 0.0], { h: 0.14, ink: 'gold', from: 1 }));
    out.push(word(`tr-g${i}`, `greys ${g.bg} ${g.p} ${g.q} ${g.pq}`, [x, -1.35, 0.0], { h: 0.11, ink: 'chalk', from: 1 }));
  });
  out.push(...board('tr-b1', [0, 2.35, -0.8], ['kept on both borders: bistable', 'on one: Q in front · on none: opaque'], { h: 0.13, from: 2 }));
  return out;
}, (l, end) => [
  lab('geo', 'one outline, three greys', [0, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.2, 4.8) }),
  lab('brk', 'no glass here: the greys are paint, the glass is a reading', [3.2, -1.75, 0.6], { tone: 'dim', size: 'xs', alpha: end(18.4) }),
]);

// ---- complementary-computing --------------------------------------------------------------------------------------------------
const OUTLINE = [[-0.9, -0.6], [0.9, -0.6], [0.9, 0.6], [-0.9, 0.6], [-0.9, -0.6]];
const comp = set('cc', (l) => {
  const slide = ease((l - 9.0) / 3.0); const fog = 1 - clamp01((l - 13.2) / 3);
  const out = [floor('cc-floor'),
    ...standFor('cc-ez', [-1.8, 0.9, -0.45], [5.6, 1.6, 0.14]),
    { id: 'cc-pa', kind: 'slab', material: 'glass', channel: 1, tint: '#dfe8ee', pos: [-3.4 + 1.6 * slide, 0.9, -0.4], size: [2.2, 1.6, 0.04], g: 60 },
    { id: 'cc-ol', kind: 'tubes', material: 'thread', tint: '#1f2a5c', channel: 2, paths: [OUTLINE.map(([x, y]) => [-3.4 + 1.6 * slide + x * 0.8, 0.9 + y * 0.8, -0.36])], thick: 0.025, g: 60, straight: true },
    { id: 'cc-pb', kind: 'slab', material: 'glass', channel: 1, tint: '#efe4d0', pos: [-0.2 - 1.6 * slide, 0.9, -0.5], size: [2.2, 1.6, 0.04], g: 60 },
    { id: 'cc-iw', kind: 'bowl', material: 'iron', channel: 1, pos: [-4.4, FLOOR_Y + 0.05, 0.6], radius: 0.3, depth: 0.18, g: 30 },
    { id: 'cc-ik', kind: 'water', material: 'ink', channel: 2, pos: [-4.4, FLOOR_Y + 0.03, 0.6], radius: 0.26, ripples: 1, g: 60 },
    { id: 'cc-wash', kind: 'disc', material: 'wax', tint: '#e0a040', channel: 2, pos: [-0.2 - 1.6 * slide, 0.9, -0.46], radius: 0.75, thick: 0.02, g: 50 },
  ];
  if (fog > 0.05) {
    out.push({ ...cloud('smoke', [-3.0 + 1.6 * slide, 1.2, -0.3], [0.9, 0.6, 0.1], { g: Math.round(160 * fog), k: 0.5 }), id: 'cc-f1' });
    out.push({ ...cloud('smoke', [-0.6 - 1.6 * slide, 0.5, -0.4], [0.9, 0.6, 0.1], { g: Math.round(160 * fog), k: 0.5 }), id: 'cc-f2' });
  }
  // filling-in on a line: walls closed (gold) and with one wall missing (chalk)
  const ch = chart('cc-ch', [-1.8, -0.95, 0.3], 4.0, 1.5, { T: N - 1, vmax: VMAX, from: 2 });
  out.push(...ch.pieces, plot('cc-sh', ch.map, Array.from(SHUT, (v, i) => [i, v]), { mat: 'gold', from: 2 }), plot('cc-op', ch.map, Array.from(OPEN, (v, i) => [i, v]), { mat: 'chalk', from: 2 }));
  out.push(word('cc-cl', 'closed outline (gold) · a gap (chalk)', [-1.8, -0.05, 0.42], { h: 0.12, ink: 'chalk', from: 2 }));
  // the six-layered cake
  for (let k = 0; k < 6; k += 1) out.push({ id: `cc-k${k}`, kind: 'disc', material: 'wax', channel: 1, tint: ['#e9d3a6', '#d9b07a', '#f0deb5', '#c99a5c', '#e2c48e', '#b98a50'][k], pos: [3.3, FLOOR_Y + 0.12 + k * 0.2, 0.2], rot: FLAT, radius: 1.0, thick: 0.18, g: 40, from: 4 });
  out.push(word('cc-l4', `layer 4 primed ${f3(PRIMED)} · driven ${f3(DRIVEN)}`, [3.3, 0.0, 0.6], { h: 0.13, ink: 'gold', from: 5 }));
  out.push(...board('cc-b1', [2.6, 1.8, -0.8], ['hierarchical resolution', 'of uncertainty'], { h: 0.14, from: 3, to: 4 }));
  out.push(...board('cc-b2', [2.6, 1.8, -0.8], ['laminar computing: six layers,', 'feedforward and feedback at once'], { h: 0.13, from: 4 }));
  return out;
}, (l, end) => [
  lab('two', 'outline pane · colour pane', [-1.8, 1.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 9.0) }),
  lab('brk', 'not an overlay: boundaries decide where colour may spread', [3.0, 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'pictures-seen': pictures, transparency: trans, 'complementary-computing': comp }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
