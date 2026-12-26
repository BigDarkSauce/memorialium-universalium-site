/**
 * Film c05, deep dive 4: "Monet, glare and anchoring white" (plan: coverage/s2.json c05d4, clusters ch03.T, ch03.U, ch03.V). It
 * branches from the scene "depth-webs".
 *   plein-air            a red and a green lamp on a wall and a dimmer: luminance contrast to zero while colour contrast stays;
 *                        then our own meadow of poppies, swaying where the boundaries are weak
 *   boundary-webs        four equal pale tiles ringed by ash graded more and more steeply (glare); a vase whose graded highlight
 *                        makes it glossy and whose abrupt highlight does not
 *   lightness-anchoring  sand heaps in a trough and a rake of fixed width: HLAW against BHLAW, computed by filling.js anchor
 * Every number is computed (c05-surface.js relLum, lumContrast; filling.js anchor) and rounded half up. Monet's canvases are
 * named, never copied: the meadow is our rendering of the principle.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { floor, set, lab, win, cam, every, hash, FLOOR_Y } from './c05-parts.js';
import { A, G } from '../palettes/kit.js';
import { anchor } from '../../../../core/cmrb/filling.js';
import { f2, f3, RED, GREEN, LUM, dimmer, BALANCE, ANCHOR, GLARE } from './c05-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const hex = (rgb) => `#${rgb.map((v) => Math.round(Math.min(1, v) ** (1 / 2.2) * 255).toString(16).padStart(2, '0')).join('')}`;

export const ANCHORS = G('Fire and sand', A('ember', 'a coal that glows from within its own ash'), A('sand', 'heaps that a rake smooths to a common level'));

export const PLAY = Object.freeze({
  id: 'c05d4',
  title: 'Monet, glare and anchoring white',
  scenes: [
    {
      id: 'plein-air', dur: 30, title: 'A dimmer that matches two lamps',
      beats: [
        { at: 0.4, say: 'Hawthorne and Hensche taught: colour spots in relation; let colour make form.' },
        { at: 5.0, say: 'Dim the green lamp until its luminance matches the red one.' },
        { at: 9.6, say: `At ${f2(BALANCE)} of its strength, luminance contrast is zero; colour contrast stays.` },
        { at: 14.2, say: `Monet's poppy red: Y ${f3(LUM.red)}; the green, ${f3(LUM.green)}; contrast ${f3(LUM.rg)}.` },
        { at: 18.8, say: 'Weak boundaries wander with attention, and the poppies seem to sway.' },
        { at: 23.4, say: 'Fuzzy grouping links his loose strokes; many scales show strokes and scene.' },
      ],
      camera: [cam(0, [0.0, 0.6, 9.2], [0.0, 0.3, 0], 9), cam(14, [0.0, 1.6, 8.6], [0.0, -0.4, 0], 9), cam(30, [0.6, 2.0, 8.2], [0.2, -0.6, 0], 9)],
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 14.4, dur: 1.8, stagger: 0.4, lift: 0.4 }],
      model: { text: 'our meadow, not the painting · relative luminance, BT.709', up: 0.86 },
    },
    {
      id: 'boundary-webs', dur: 30, title: 'Embers glowing through ash',
      beats: [
        { at: 0.4, say: 'Four identical pale tiles, each ringed by ash graded more steeply.' },
        { at: 5.0, say: 'The steeper the gradient, the more the tile seems to glow: glare.' },
        { at: 9.6, say: 'The gradient makes a boundary web; inhibition across it lets lightness spread in.', concept: 'boundary webs' },
        { at: 14.2, say: 'aFILM, an anchored filling-in model, simulates Bressan\'s double brilliant illusion.' },
        { at: 18.8, say: 'One graded highlight makes a whole matte vase look glossy.' },
        { at: 23.4, say: 'Make it abrupt or turn it: the gloss vanishes, the webs no longer join.' },
      ],
      camera: [cam(2, [0.0, 0.8, 9.0], [0.0, 0.0, 0], 9), cam(30, [0.6, 0.6, 8.4], [0.4, 0.0, 0], 8.5)],
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.4, stagger: 0.3 }, { at: 23.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our tiles: equal centres, ramps of four steepnesses', up: 0.86 },
    },
    {
      id: 'lightness-anchoring', dur: 30, title: 'Sand spread by a rake of fixed width',
      beats: [
        { at: 0.4, say: 'Which patch looks white? Wallach\'s rule: the highest luminance (HLAW).' },
        { at: 5.0, say: 'It fails on some displays: the Gelb effect, the area effect in a dome.' },
        { at: 9.6, say: 'BHLAW: blur with a fixed kernel; the blurred maximum becomes white.', concept: 'lightness anchoring' },
        { at: 14.2, say: `A width-1 patch of 10 on 1: blurred peak ${f2(ANCHOR.narrow.anchor)}, lightness ${f2(ANCHOR.narrow.lightness[6])}: it glows.` },
        { at: 18.8, say: `As wide as the kernel: blurred peak ${f2(ANCHOR.wide.anchor)}, lightness ${f2(ANCHOR.wide.lightness[6])}: exactly white.` },
        { at: 23.4, say: 'HLAW calls both white. Bleckner\'s glowing points add contrast and webs.' },
      ],
      camera: [cam(2, [0.2, 0.6, 9.0], [0.2, -0.3, 0], 9), cam(30, [0.0, 0.8, 8.6], [0.0, -0.3, 0], 9)],
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.8, dur: 1.6, stagger: 0.3 }, { at: 14.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'the synthesis\'s example: box kernel of width 4', up: 0.86 },
    },
  ],
});

// =============================================== plein-air =================================================================
const gAt = (l) => (l < 5.0 ? 2.0 : l < 9.6 ? 2.0 + (BALANCE - 2.0) * ((l - 5.0) / 4.6) : BALANCE);
const POPPIES = Array.from({ length: 40 }, (_, i) => [-3.6 + 7.2 * hash(i, 1), FLOOR_Y + 0.12, -1.4 + 2.8 * hash(i, 2)]);
const plein = set('pa', (l) => {
  const g = gAt(l); const c = Math.abs(dimmer(g));
  const wob = 0.06 * Math.max(0, 1 - c / 0.15) * Math.sin(5.1 * l);
  const out = [floor('pa-floor')];
  out.push({ id: 'pa-red', kind: 'slab', material: 'chalk', channel: 1, tint: hex(RED), pos: [-1.3 + wob / 2, 0.6, -0.4], size: [2.6 + wob, 2.2, 0.04], g: 120, to: 1 });
  out.push({ id: 'pa-green', kind: 'slab', material: 'chalk', channel: 1, tint: hex(GREEN.map((v) => v * g)), pos: [1.3 + wob / 2, 0.6, -0.4], size: [2.6 - wob, 2.2, 0.04], g: 120, to: 1 });
  out.push({ id: 'pa-beamR', kind: 'cloud', material: 'light', body: false, g: 260, k: 0.9, to: 1, points: (j) => [-1.3 + (hash(j, 1) - 0.5) * 2.2, 2.4 - 1.6 * hash(j, 2), 0.2] });
  out.push({ id: 'pa-dial', kind: 'disc', material: 'brass', channel: 2, pos: [0, -1.2, 0.1], radius: 0.4, thick: 0.08, g: 80, to: 1 });
  const ang = Math.PI * (0.5 - (g - BALANCE) / 2.2);
  out.push({ id: 'pa-needle', kind: 'bar', material: 'iron', channel: 2, a: [0, -1.2, 0.18], b: [0.35 * Math.cos(ang), -1.2 + 0.35 * Math.sin(ang), 0.18], thick: 0.02, g: 20, to: 1 });
  // our meadow: poppies (glass beads tinted red) on a green field; weak boundaries make them sway with the wandering gaze
  out.push({ id: 'pa-field', kind: 'slab', material: 'stone', channel: 1, tint: hex(GREEN), pos: [0, FLOOR_Y + 0.05, 0], size: [8, 0.04, 3.2], g: 160, from: 1 });
  const sway = 0.05 * Math.max(0, 1 - Math.abs(LUM.rg) / 0.15);
  out.push({ id: 'pa-poppies', kind: 'spheres', material: 'glass', channel: 2, tint: hex(RED), radius: 0.1, points: POPPIES.map(([x, y, z], i) => [x + sway * Math.sin(1.3 * l + i), y, z + sway * Math.cos(1.1 * l + 2 * i)]), g: 260, from: 1 });
  const gz = [2.6 * Math.sin(0.37 * l), FLOOR_Y + 0.4, 1.0 * Math.cos(0.53 * l)];
  out.push({ id: 'pa-gaze', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: [gz], g: 40, from: 1 });
  return out;
}, (l, end) => {
  const g = gAt(l);
  return [
    lab('lc', `green at ${f2(g)} · luminance contrast ${f3(dimmer(g))}`, [0, 2.25, 0], { tone: 'gold', size: 'sm', alpha: win(l, 5.4, 6.0, 13.8, 14.2) }),
    lab('rw', `red against white: ${f3(LUM.rw)}`, [-1.3, -0.95, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 10.2, 10.8, 13.8, 14.2) }),
    lab('y', 'Y = 0.2126 R + 0.7152 G + 0.0722 B', [0, -1.85, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 6.0, 6.6, 13.8, 14.2) }),
    lab('poppy', `red ${f3(LUM.red)} · green ${f3(LUM.green)} · contrast ${f3(LUM.rg)}`, [0, -0.4, -1.6], { tone: 'gold', size: 'sm', alpha: win(l, 14.8, 15.4, 29.2, 30) }),
    lab('repro', 'reproductions that break equiluminance lose the sway', [0, -0.75, -1.6], { tone: 'light', size: 'xs', alpha: win(l, 19.4, 20.0, 29.2, 30) }),
    lab('brk', 'the sway is ours: in the painting only the boundary is weak', [0, FLOOR_Y + 0.3, 2.0], { tone: 'dim', size: 'xs', alpha: end(24.0) }),
  ];
});

// =============================================== boundary-webs =============================================================
const TILE = 0.85; const TX = (k) => -3.6 + k * 1.75; const TY = 0.9;
const ramp = (k, r) => (k === 0 ? 0.15 : 0.15 + (TILE - 0.15) * Math.max(0, 1 - r * (4 - k) / 3)); // ash shade at ring r (0 nearest) of tile k
const gray = (v) => { const c = Math.round(v * 255).toString(16).padStart(2, '0'); return `#${c}${c}${c}`; };
const webs = set('bw', (l) => {
  const out = [floor('bw-floor'), { id: 'bw-ground', kind: 'slab', material: 'stone', channel: 1, tint: '#1a181c', pos: [-1.0, TY, -0.5], size: [7.6, 1.9, 0.04], g: 120 }];
  for (let k = 0; k < 4; k += 1) {
    for (let r = 3; r >= 0; r -= 1) out.push({ id: `bw-ash${k}-${r}`, kind: 'slab', material: 'stone', channel: 1, tint: gray(ramp(k, r)), pos: [TX(k), TY, -0.46 + (3 - r) * 0.01], size: [0.7 + 0.22 * (r + 1), 0.7 + 0.22 * (r + 1), 0.01], g: 14 });
    out.push({ id: `bw-tile${k}`, kind: 'slab', material: 'chalk', channel: 1, tint: gray(TILE), pos: [TX(k), TY, -0.4], size: [0.6, 0.6, 0.02], g: 30 });
    out.push({ id: `bw-glow${k}`, kind: 'cloud', material: 'ember', body: false, g: 40 + 90 * k, k: 1.2, from: 1, points: (j) => [TX(k) + (hash(j, k) - 0.5) * 0.55, TY + (hash(j, k + 9) - 0.5) * 0.55, -0.3] });
  }
  // the vase: a pale lens with a highlight that is graded (shot 2) or abrupt (shot 3)
  out.push({ id: 'bw-vase', kind: 'lens', material: 'glass', channel: 3, tint: '#cbbfa8', pos: [2.9, -0.9, 0], radius: 0.75, thick: 0.5, g: 200, from: 2 });
  out.push({ id: 'bw-sheen', kind: 'cloud', material: 'light', body: false, g: 500, k: 1.0, from: 2, to: 3, points: (j) => { const a = hash(j, 1) * Math.PI * 2; const r = 0.7 * Math.sqrt(hash(j, 2)); return [2.9 + r * Math.cos(a), -0.9 + r * Math.sin(a) * 1.2, 0.42]; } });
  out.push({ id: 'bw-spot', kind: 'cloud', material: 'light', body: false, g: 200, k: 1.4, from: 3, points: (j) => [3.15 + (hash(j, 1) - 0.5) * 0.12, -0.6 + (hash(j, 2) - 0.5) * 0.12, 0.48] });
  return out;
}, (l, end) => [
  lab('ph', `photometer: every tile ${f2(TILE)}`, [-1.0, TY + 1.25, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1.6, 2.2, 18.4, 18.8) }),
  ...GLARE.map((g, k) => lab(`s${k}`, k === 0 ? 'no ramp' : `ramp ${f2(g.slope)}`, [TX(k), TY - 0.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 2.4 + 0.3 * k, 3.0 + 0.3 * k, 29.2, 30) })),
  lab('zav', 'Zavagno 1999: the glow grows as the ramps steepen', [-1.0, TY + 1.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 19.0, 19.6, 29.2, 30) }),
  lab('gloss', 'graded highlight: glossy (Beck and Prazdny 1981)', [2.9, 0.2, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 19.6, 20.2, 23.2, 23.6) }),
  lab('matte', 'abrupt highlight: matte again', [2.9, 0.2, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 24.2, 24.8, 29.2, 30) }),
  lab('brk', 'embers emit light; the tiles do not', [-1.0, -0.6, 0.3], { tone: 'dim', size: 'xs', alpha: end(10.2) }),
]);

// =============================================== lightness-anchoring =======================================================
const NC = 16; const CX = (i) => -3.75 + i * 0.5; const BASE = -1.6; const HS = 0.11;
const blurOf = (L) => L.map((_, i) => { let s = 0; let n = 0; for (let j = i - 1; j <= i + 2; j += 1) if (j >= 0 && j < L.length) { s += L[j]; n += 1; } return s / n; });
const heap = (L, x0) => (j) => { const i = Math.floor(hash(j, 1) * L.length); const h = L[i] * HS * hash(j, 2); return [x0 + (CX(i) + (hash(j, 3) - 0.5) * 0.48) * 0.45, BASE + 0.05 + h, (hash(j, 4) - 0.5) * 0.5]; };
const rake = set('la', (l) => {
  const out = [floor('la-floor')];
  [['narrow', -2.2], ['wide', 2.2]].forEach(([k, x0]) => {
    const L = ANCHOR.lum[k];
    out.push({ id: `la-trough-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a4a3a', pos: [x0, BASE - 0.05, 0], size: [3.9, 0.1, 0.7], g: 80 });
    out.push({ id: `la-sand-${k}`, kind: 'cloud', material: 'sand', body: false, g: 1300, k: 1.0, points: heap(L, x0) });
    const B = blurOf(L);
    out.push({ id: `la-smooth-${k}`, kind: 'tubes', material: 'chalk', channel: 2, paths: [B.map((v, i) => [x0 + CX(i) * 0.45, BASE + 0.05 + v * HS, 0.4])], thick: 0.02, g: 80, from: 1 });
    const top = ANCHOR[k].anchor;
    out.push({ id: `la-white-${k}`, kind: 'bar', material: 'gold', channel: 3, a: [x0 - 1.8, BASE + 0.05 + top * HS, 0.42], b: [x0 + 1.8, BASE + 0.05 + top * HS, 0.42], thick: 0.015, g: 60, from: 1 });
  });
  const rx = -4.2 + 8.4 * win(l, 9.8, 13.6);
  out.push({ id: 'la-rake', kind: 'bar', material: 'brass', channel: 2, a: [rx, BASE + 1.4, 0.5], b: [rx, BASE + 0.1, 0.5], thick: 0.04, g: 40, from: 1, alpha: 1 - win(l, 13.6, 14.4) });
  out.push({ id: 'la-glow', kind: 'cloud', material: 'ember', body: false, g: 300, k: 1.3, from: 2, points: (j) => [-2.2 + CX(6) * 0.45 + (hash(j, 1) - 0.5) * 0.25, BASE + 0.05 + 10 * HS * hash(j, 2), 0] });
  out.push({ id: 'la-chalk', kind: 'slab', material: 'chalk', channel: 1, pos: [2.2 + (CX(6) + CX(9)) / 2 * 0.45, BASE + 0.05 + 5 * HS, 0], size: [4 * 0.5 * 0.45, 10 * HS, 0.4], g: 160, from: 2 });
  return out;
}, (l, end) => [
  lab('hl', 'HLAW: white = the highest luminance (10 here)', [0, 0.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 9.2, 9.6) }),
  lab('fail', 'Gelb: a black paper in a spotlight looks white, till whiter paper joins it', [0, 0.55, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.6) }),
  lab('n', `blurred peak ${f2(ANCHOR.narrow.anchor)} → lightness ${f2(ANCHOR.narrow.lightness[6])}`, [-2.2, BASE + 1.6, 0.4], { tone: 'ember', size: 'sm', alpha: win(l, 14.6, 15.2, 29.2, 30) }),
  lab('w', `blurred peak ${f2(ANCHOR.wide.anchor)} → lightness ${f2(ANCHOR.wide.lightness[6])}`, [2.2, BASE + 1.6, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 19.2, 19.8, 29.2, 30) }),
  lab('hlaw', `HLAW: ${f2(ANCHOR.narrow.hlaw[6])} and ${f2(ANCHOR.wide.hlaw[6])}, both white`, [0, 0.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 23.8, 24.4, 29.2, 30) }),
  lab('brk', 'the rake only sets where white is anchored; the heaps keep their heights', [0, -2.3, 0.6], { tone: 'dim', size: 'xs', alpha: end(15.6) }),
]);

const SETS = Object.freeze({ 'plein-air': plein, 'boundary-webs': webs, 'lightness-anchoring': rake });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; on Wikipedia, relative luminance, Claude Monet and lightness (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Relative_luminance',
  note: 'Our own words and drawings; the meadow is our rendering of Monet\'s principle, not the painting. Luminances by BT.709 weights (c05-surface.js); BHLAW by js/core/cmrb/filling.js anchor; the tiles\' ramps are ours.',
});

export const PROOFS = Object.freeze({
  'c05d4.plein-air': P('The dimmer: for 20 strengths g of the green lamp, the luminance contrast of red against green·g falls as g grows, crosses zero exactly at g* = Y_red / Y_green, and stays within ±0.05 of zero for g within 10% of g*, while the colours still differ.',
    () => { let prev = Infinity; return every(Array.from({ length: 20 }, (_, i) => 0.3 + i * 0.15), (g) => {
      const c = dimmer(g); if (!(c < prev)) return 'contrast did not fall'; prev = c;
      if (Math.abs(dimmer(BALANCE)) > 1e-12) return 'no zero at the balance';
      if (Math.abs(g / BALANCE - 1) <= 0.1 && Math.abs(c) > 0.05) return `contrast ${c} near the balance`;
      return Math.abs(RED[0] - GREEN[0] * g) + Math.abs(RED[1] - GREEN[1] * g) > 0.1 ? true : 'colours merged';
    }); }),
  'c05d4.boundary-webs': P('The glare tiles differ only in their surrounds: for 20 surrounds (4 steepnesses, 5 rings) the tile\'s own shade is the same, and the ash steps toward it rise more steeply with each tile.',
    () => every(grid([0, 1, 2, 3], [0, 1, 2, 3, 4]), ([k, r]) => {
      if (TILE !== 0.85) return 'tiles differ';
      if (k > 0 && r < 3 && ramp(k, r) < ramp(k, r + 1)) return 'ash darkens toward the tile';
      if (k > 1 && ramp(k, 1) < ramp(k - 1, 1) - 1e-12) return 'steeper ramp is darker near the tile';
      return true;
    })),
  'c05d4.lightness-anchoring': P('BHLAW against HLAW (filling.js anchor, box of width 4): for 20 patches (widths 1 to 5, luminances 2 to 20 on 1), a patch narrower than the kernel gets lightness above 1 and glows, one at least as wide is exactly 1, and HLAW calls every patch exactly 1.',
    () => every(grid([1, 2, 3, 4, 5], [2, 5, 10, 20]), ([w, v]) => {
      const L = new Array(16).fill(1); for (let i = 6; i < 6 + w; i += 1) L[i] = v; const a = anchor(L, { width: 4 });
      if (a.hlaw[6] !== 1) return 'HLAW not white';
      return w < 4 ? (a.lightness[6] > 1 ? true : 'a narrow patch did not glow') : (Math.abs(a.lightness[6] - 1) < 1e-12 ? true : 'a wide patch is not white');
    })),
  'c05d4.white': P('Where every bright patch is at least the kernel\'s width, nothing exceeds white: for 20 layouts of wide patches the BHLAW lightness never passes 1 and its maximum is exactly 1.',
    () => every(grid([4, 5, 6, 8], [1, 3, 6, 9, 12]), ([w, at]) => {
      const L = new Array(24).fill(1); for (let i = at; i < Math.min(24, at + w); i += 1) L[i] = 7; const a = anchor(L, { width: 4 });
      return Math.max(...a.lightness) === 1 ? true : `max ${Math.max(...a.lightness)}`;
    })),
});

export const CAST = Object.freeze([
  part('equiluminance', 'lantern', 'light', 'plein-air', 'luminance contrast (Y1 - Y2)/(Y1 + Y2) brought to zero while colour contrast remains', 'a red and a green lamp, the green dimmed until their border weakens and wobbles',
    'c05d4.plein-air', 'Lamps make a laboratory display; the painting needs it beside it, and on the canvas nothing actually moves.'),
  part('glow from boundary webs', 'ember', 'ember', 'boundary-webs', 'lightness spreading into a region through inhibition across a graded boundary web', 'a pale tile that seems to glow like an ember within ever steeper ash',
    'c05d4.boundary-webs', 'Embers emit light; the tiles do not, and a photometer reads every tile the same.'),
  part('blurred highest luminance as white', 'sand', 'sand', 'lightness-anchoring', 'the luminance pattern blurred by a fixed kernel, its maximum taken as white', 'sand heaps smoothed by a rake of fixed width',
    'c05d4.lightness-anchoring', 'The rake only sets where white is anchored; the original luminances are kept, not flattened.'),
  part('a patch anchored to white', 'chalk', 'chalk', 'lightness-anchoring', 'a patch at least as wide as the kernel, renormalised exactly to white', 'a wide heap that hardens into a block of white chalk',
    'c05d4.white', 'Chalk is white in itself; a patch is white only relative to the anchor of its scene.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
