/**
 * Film c05, deep dive 5: "Colour fields, stripes, protractors and first impressions" (plan: coverage/s2.json c05d5, clusters
 * ch03.W, ch03.X, ch03.Y). It branches from the scene "depth-webs".
 *   colour-fields  coloured smoke in a glass room (sprayed colour with no closed contours) beside painted slats whose close
 *                  neighbours merge under a lantern of attention and step forward (our stripe studies)
 *   perspective-t  woven ribbons: at each crossing the stronger top boundary breaks the stem (boundaryContrast); a lantern
 *                  follows one ribbon, tires by a habituating gate (gate.js) and jumps to another
 *   monet-gist     a sand painting laid coarse to fine; the coarse throws already correlate with the finished picture
 * Every number is computed (c05-surface.js, boundary.js, gate.js) and rounded half up. Olitski, Gene Davis and Stella are
 * named only; the smoke, slats and ribbons are our own studies of the principle, not copies.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { floor, set, lab, win, cam, every, hash, FLOOR_Y, FLOOR_TOP } from './c05-parts.js';
import { easel } from './c09-kit.js';
import { phonedAt } from './c04-parts.js';
import { A, G } from '../palettes/kit.js';
import { boundaryContrast } from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c05-surface.js';
import { f2, f3, STRIPES, stripeContrasts, TJUNC, DWELL } from './c05-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const hex = (rgb) => `#${rgb.map((v) => Math.round(Math.min(1, v) ** (1 / 2.2) * 255).toString(16).padStart(2, '0')).join('')}`;

export const ANCHORS = G('Smoke, ribbons and sand', A('smoke', 'colour hanging at many depths with no surface'), A('ribbon', 'bands woven over and under each other'), A('sand', 'thrown broad first, then sifted fine'));

// ---- the cathedral and its gist [ours]: a facade in shades, block-averaged -------------------------------------------------
const GW = 16; const GH = 16;
/** Our facade [ours]: towers, a rose window, a portal, lit from the side by `sun` (0 sunset .. 1 noon). */
export function facade(x, y, sun = 1) {
  const u = x / (GW - 1); const v = y / (GH - 1);
  let s = 0.25; // sky
  const tower = (u > 0.12 && u < 0.32) || (u > 0.68 && u < 0.88); const body = u > 0.2 && u < 0.8 && v > 0.35;
  if (tower && v > 0.1) s = 0.6 + 0.25 * sun * (u < 0.5 ? 1 : -1);
  if (body) s = 0.55 + 0.2 * sun * (0.5 - u);
  if (body && Math.hypot(u - 0.5, v - 0.55) < 0.1) s = 0.2;
  if (body && Math.abs(u - 0.5) < 0.08 && v > 0.78) s = 0.1;
  return s;
}
export function gist(block, sun = 1) {
  const full = []; const coarse = [];
  for (let y = 0; y < GH; y += 1) for (let x = 0; x < GW; x += 1) {
    full.push(facade(x, y, sun));
    const bx = Math.floor(x / block) * block; const by = Math.floor(y / block) * block; let s = 0; let n = 0;
    for (let j = by; j < Math.min(GH, by + block); j += 1) for (let i = bx; i < Math.min(GW, bx + block); i += 1) { s += facade(i, j, sun); n += 1; }
    coarse.push(s / n);
  }
  const m = (a) => a.reduce((p, q) => p + q, 0) / a.length; const mf = m(full); const mc = m(coarse);
  let num = 0; let df = 0; let dc = 0; for (let i = 0; i < full.length; i += 1) { num += (full[i] - mf) * (coarse[i] - mc); df += (full[i] - mf) ** 2; dc += (coarse[i] - mc) ** 2; }
  return { r: num / Math.sqrt(df * dc), full, coarse };
}
const GIST = gist(2, 1);

export const PLAY = Object.freeze({
  id: 'c05d5',
  title: 'Colour fields, stripes, protractors and first impressions',
  scenes: [
    {
      id: 'colour-fields', dur: 30, title: 'Coloured smoke beside painted slats',
      beats: [
        { at: 0.4, say: 'Olitski sprayed colour: no discrete units, no sharp closed contours.' },
        { at: 5.0, say: 'Closed boundaries pin surfaces to depth planes; without them, colour hangs throughout.' },
        { at: 9.6, say: 'Gene Davis painted stripes; where neighbours differ little, boundaries are weak.' },
        { at: 14.2, say: `Our close stripes differ by at most ${f2(Math.max(...stripeContrasts(STRIPES.close)))}: colour assimilates across several.` },
        { at: 18.8, say: 'A grouped band is a larger unit: larger scales respond, and it looks nearer.' },
        { at: 23.4, say: 'A shroud of attention covers the group: a surface-shroud resonance.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 9.4], [0.0, 0.2, 0], 9.5), cam(30, [0.6, 0.6, 9.0], [0.3, 0.2, 0], 9)], [[0, [-2.6, 0.3, -0.4], 4.4], [9.6, [3.0, 0.3, -0.4], 5.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our studies of the principle, not the paintings', up: 0.86 },
    },
    {
      id: 'perspective-t', dur: 30, title: 'Woven ribbons of brass and copper',
      beats: [
        { at: 0.4, say: 'Perspective drives receptive fields of many sizes, as real depth would.' },
        { at: 5.0, say: 'At a T, the strong top boundary breaks the stem near the junction.' },
        { at: 9.6, say: `Stem 0.4, top 1, k = 0.5: stem ${f2(TJUNC.weak)}, top ${f2(TJUNC.strong)}: an end gap.` },
        { at: 14.2, say: 'Stella\'s protractors weave: only unoccluded parts are seen, whole arcs recognised.' },
        { at: 18.8, say: 'A shroud follows one arc, tires and lets go: attention moves on.' },
        { at: 23.4, say: `Our habituating shroud holds ${f2(DWELL[1].dwell)} time units at strength 2, then jumps.` },
      ],
      camera: phonedAt([cam(2, [0.0, 1.0, 8.8], [0.0, 0.0, 0], 8.5), cam(30, [1.2, 1.4, 8.2], [0.0, 0.0, 0], 8.5)], [[0, [0, 0.0, 0], 7.6], [5.0, [-2.9, 1.0, -0.5], 3.2], [14.2, [0, 0.1, 0], 7.9]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.2, stagger: 0.3 }, { at: 23.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our weave and shroud: A = B = 1, threshold 1.2', up: 0.86 },
    },
    {
      id: 'monet-gist', dur: 30, title: 'Sand painting from coarse to fine',
      beats: [
        { at: 0.4, say: 'Monet laid strokes an inch apart first; the subject came with closer strokes.' },
        { at: 5.0, say: 'Gist: a coarse, global texture category grasped at a glance.' },
        { at: 9.6, say: `Our coarse throws already match the finished facade: correlation ${f2(GIST.r)}.` },
        { at: 14.2, say: 'Finer shrouds classify finer textures; their votes with the gist raise accuracy.' },
        { at: 18.8, say: 'In Rouen, strokes within a form are near equiluminant; forms differ more.' },
        { at: 23.4, say: 'Full sun adds sharp webs and T-junctions: more depth than at sunset.' },
      ],
      camera: phonedAt([cam(2, [0.0, 3.8, 7.6], [0.0, -0.6, 0], 9.5), cam(20, [0.0, 1.2, 9.2], [0.0, 0.2, 0], 9.5), cam(30, [0.3, 1.0, 9.2], [0.0, 0.2, 0], 9.5)], [[0, [0, 0.3, -0.4], 4.6], [18.8, [0.1, -0.1, -0.4], 7.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.6, stagger: 0.3 }, { at: 14.4, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our facade: 16 × 16 shades, throws of 2 × 2', up: 0.86 },
    },
  ],
});

// =============================================== colour-fields =============================================================
const ROOM = [-2.6, 0.3, -0.4]; const SLAT0 = 0.9; const SW = 0.42;
const SLATS = [...STRIPES.close, ...STRIPES.isolated];
const fields = set('cf', (l) => {
  const out = [floor('cf-floor')];
  [[0, -0.9, 3.2, 0.04], [-1.6, 0, 0.04, 1.8], [1.6, 0, 0.04, 1.8]].forEach(([dx, dz, w, d], i) => out.push({ id: `cf-wall${i}`, kind: 'slab', material: 'glass', channel: 3, pos: [ROOM[0] + dx, (FLOOR_TOP + ROOM[1] + 1.5) / 2, ROOM[2] + dz], size: [w, ROOM[1] + 1.5 - FLOOR_TOP, d], g: 60, k: 0.4 }));
  ['smoke', 'pollen', 'ash'].forEach((mat, k) => out.push({ id: `cf-${mat}`, kind: 'cloud', material: mat, body: false, g: 500, k: 0.9, points: (j) => [ROOM[0] + (hash(j, k) - 0.5) * 3.0, ROOM[1] + (hash(j, k + 3) - 0.5) * 2.6, ROOM[2] + (hash(j, k + 6) - 0.5) * 1.6] }));
  const pick = l >= 19.0 ? win(l, 19.0, 21.0) : 0;
  SLATS.forEach((c, i) => {
    const grouped = i >= 1 && i <= 4; const x = SLAT0 + i * SW;
    out.push({ id: `cf-slat${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: hex(c), pos: [x, (FLOOR_TOP + 1.7) / 2, -0.4 + (grouped ? 0.35 * pick : 0)], size: [SW - 0.02, 1.7 - FLOOR_TOP, 0.04], g: 40, from: 1 });
  });
  out.push({ id: 'cf-shroud', kind: 'cloud', material: 'light', body: false, g: 500, k: 0.8, from: 2, points: (j) => { const u = hash(j, 1); const y = 2.4 - 2.2 * hash(j, 2); return [SLAT0 + SW * 0.6 + u * SW * 3.8 * (0.5 + 0.5 * (2.4 - y) / 2.2), y, 0.3]; } });
  return out;
}, (l, end) => [
  lab('ol', 'sprayed colour: no closed contour, no depth plane', [ROOM[0], 2.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 9.2, 9.6) }),
  lab('cl', `close stripes: neighbour contrasts ${stripeContrasts(STRIPES.close).map((x) => f2(x)).join(' ')}`, [SLAT0 + 2.4, 2.6, 0], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.0, 29.2, 30) }),
  lab('is', `isolated bright stripes: ${stripeContrasts(STRIPES.isolated).map((x) => f2(x)).join(' ')}`, [SLAT0 + 2.4, 2.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 29.2, 30) }),
  lab('nb', 'Black Popcorn: weak boundaries · Flamingo: less stable layers', [SLAT0 + 2.4, -2.55, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 15.0, 15.6, 18.8, 19.2) }),
  lab('brk', 'smoke and steps are stand-ins; the beam is attention, not light', [SLAT0 + 2.4, -2.55, 1.2], { tone: 'dim', size: 'xs', alpha: end(19.4) }),
]);

// =============================================== perspective-t =============================================================
const arcPath = (c, r, a0, a1, z0, z1, n = 30) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); const a = a0 + (a1 - a0) * u; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), z0 + (z1 - z0) * Math.sin(Math.PI * u)]; });
const RIB = [
  { c: [-1.0, -1.2, 0], r: 2.0, a0: -0.33, a1: Math.PI + 0.33, mat: 'brass' },
  { c: [1.0, -1.2, 0], r: 2.0, a0: -0.33, a1: Math.PI + 0.33, mat: 'rust' },
  { c: [0.0, -1.2, 0], r: 2.9, a0: -0.23, a1: Math.PI + 0.23, mat: 'gold' },
];
const weave = set('pt', (l) => {
  const out = [floor('pt-floor'), { id: 'pt-ground', kind: 'slab', material: 'stone', channel: 1, tint: '#1c1b20', pos: [0, 0.2, -0.6], size: [7.6, 3.8, 0.04], g: 120 }];
  RIB.forEach((rb, k) => out.push({ id: `pt-rib${k}`, kind: 'band', material: rb.mat === 'rust' ? 'brass' : rb.mat, channel: 2, ...(rb.mat === 'rust' ? { tint: '#b8592e' } : {}), path: arcPath(rb.c, rb.r, rb.a0, rb.a1, -0.2 + 0.2 * k, 0.25 - 0.15 * k), width: 0.22, twist: 0, g: 120 }));
  // a T on the left: top bar strong, the stem broken near the junction once competition acts (shot 1)
  out.push({ id: 'pt-top', kind: 'bar', material: 'chalk', channel: 1, a: [-3.6, 1.5, -0.55], b: [-2.2, 1.5, -0.55], thick: 0.06, g: 40 });
  out.push({ id: 'pt-stem0', kind: 'bar', material: 'chalk', channel: 1, a: [-2.9, 1.47, -0.55], b: [-2.9, 0.5, -0.55], thick: 0.035, g: 40, to: 1 });
  out.push({ id: 'pt-stem1', kind: 'bar', material: 'chalk', channel: 1, a: [-2.9, 1.25, -0.55], b: [-2.9, 0.5, -0.55], thick: 0.035, g: 40, from: 1 });
  // the lantern of attention: on ribbon 0 until the shroud tires, then on ribbon 2
  const onTwo = l >= 23.6; const k = onTwo ? 2 : 0; const rb = RIB[k]; const u = 0.2 + 0.6 * ((l * 0.08) % 1);
  const a = rb.a0 + (rb.a1 - rb.a0) * u; const rr = rb.r + 0.12; const p = [rb.c[0] + rr * Math.cos(a), rb.c[1] + rr * Math.sin(a), -0.2 + 0.2 * k + (0.25 - 0.15 * k - (-0.2 + 0.2 * k)) * Math.sin(Math.PI * u)];
  out.push({ id: 'pt-lamp', kind: 'spheres', material: 'glass', channel: 3, tint: '#fff2c8', radius: 0.16, points: [p], g: 60, from: 2 });
  out.push({ id: 'pt-glow', kind: 'cloud', material: 'light', body: false, g: 300, k: 1.0, from: 2, points: (j) => { const rb2 = RIB[j % 2 ? 0 : 2]; const aa = rb2.a0 + (rb2.a1 - rb2.a0) * hash(j, 1); return [rb2.c[0] + rb2.r * Math.cos(aa), rb2.c[1] + rb2.r * Math.sin(aa), 0.4]; } });
  return out;
}, (l, end) => [
  lab('t', `stem ${f2(TJUNC.weak)} · top ${f2(TJUNC.strong)}: an end gap`, [-2.9, 1.9, -0.4], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 13.8, 14.2) }),
  lab('pers', 'Mona Lisa: perspective, T-junctions, chiaroscuro', [1.8, 2.2, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.6, 5.0) }),
  lab('stella', 'Firuzabad, Khurasan Gate Variation I: no arc on top of all', [1.8, 2.2, 0], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 18.4, 18.8) }),
  lab('dw', `shroud dwell: ${DWELL.map((d) => `S ${f2(d.S)} → ${f2(d.dwell)}`).join(' · ')}`, [1.8, 2.2, 0], { tone: 'gold', size: 'xs', alpha: win(l, 19.4, 20.0, 29.2, 30) }),
  lab('brk', 'the painting is flat: depth from end gaps, motion from attention', [0, -2.0, 0.6], { tone: 'dim', size: 'xs', alpha: end(24.4) }),
]);

// =============================================== monet-gist ================================================================
const GC = [0, 0.3, -0.4]; const GS = 0.2;
const cellAt = (i, y0 = 0) => [GC[0] + ((i % GW) - (GW - 1) / 2) * GS, GC[1] + y0 - (Math.floor(i / GW) - (GH - 1) / 2) * GS, GC[2]];
const toneOf = (v) => { const c = Math.round(v * 255).toString(16).padStart(2, '0'); return `#${c}${c}${Math.round(v * 200).toString(16).padStart(2, '0')}`; };
const sandOf = (img, k, from, to) => ({ id: `mg-sand${k}`, kind: 'cloud', material: 'sand', body: false, g: 1500, k: 1.0, from, to, points: (j) => {
  // grains land in proportion to the shade of each cell (a coarse or a full image)
  const tot = img.reduce((a, b) => a + b, 0); let u = hash(j, 1) * tot; let i = 0; while (i < img.length - 1 && u > img[i]) { u -= img[i]; i += 1; }
  const p = cellAt(i); return [p[0] + (hash(j, 2) - 0.5) * GS, p[1] + (hash(j, 3) - 0.5) * GS, p[2] + 0.06];
} });
const NOON = gist(1, 1).full; const DUSK = gist(1, 0.15).full;
const gistSet = set('mg', (l) => {
  const out = [floor('mg-floor'), { id: 'mg-board', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [GC[0], GC[1], GC[2] - 0.06], size: [GW * GS + 0.3, GH * GS + 0.3, 0.06], g: 120, to: 3 }, ...easel('mg-ez', { x: [GC[0] - (GW * GS + 0.3) / 2, GC[0] + (GW * GS + 0.3) / 2], y: [GC[1] - (GH * GS + 0.3) / 2, GC[1] + (GH * GS + 0.3) / 2], z: GC[2] - 0.06, d: 0.06, floorY: FLOOR_TOP, to: 3 })];
  [-2.0, 2.0].forEach((dx, k) => out.push({ id: `mg-wall${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [dx + 0.1, (FLOOR_TOP + 1.6) / 2, -0.45], size: [2.7, 1.6 - FLOOR_TOP, 0.04], g: 60, from: 3 }));
  out.push(sandOf(GIST.coarse, 0, 0, 2), sandOf(GIST.full, 1, 2, 3));
  // two facades: noon (stone tiles in deep relief) and sunset (flatter)
  [[NOON, -2.0, 0.12], [DUSK, 2.0, 0.03]].forEach(([img, dx, relief], k) => img.forEach((v, i) => {
    if (i % 2 === 1 || Math.floor(i / GW) % 2 === 1) return; // a 8 x 8 relief of 2 x 2 blocks
    const p = cellAt(i); out.push({ id: `mg-f${k}-${i}`, kind: 'slab', material: 'stone', channel: 1, tint: toneOf(v), pos: [p[0] * 0.75 + dx + 0.1, p[1] * 0.75 + 0.1, -0.43 + (0.06 + 1.5 * relief * v * 3) / 2], size: [0.3, 0.3, 0.06 + 1.5 * relief * v * 3], g: 10, from: 3 });
  }));
  return out;
}, (l, end) => [
  lab('perry', 'Perry 1927: once painted, strokes an inch apart; twice, the subject emerges', [0, 2.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 9.2, 9.6) }),
  lab('r', `coarse 2 × 2 throws against full: r = ${f2(GIST.r)}`, [0, 2.25, 0], { tone: 'gold', size: 'sm', alpha: win(l, 10.0, 10.6, 18.4, 18.8) }),
  lab('noon', 'noon: sharp webs, deep relief', [-2.0, 1.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.2, 20.8, 29.2, 30) }),
  lab('dusk', 'sunset: near equiluminant, flatter', [2.0, 2.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 20.6, 21.2, 29.2, 30) }),
  lab('rouen', 'Rouen Cathedral, over thirty canvases in the 1890s', [0, 2.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 19.4, 20.0, 29.2, 30) }),
  lab('brk', 'the brain does not paint: gist is a fast coarse classification', [0, -1.95, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 14.6, 15.2, 18.4, 18.8) }),
]);

const SETS = Object.freeze({ 'colour-fields': fields, 'perspective-t': weave, 'monet-gist': gistSet });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; on Wikipedia, Jules Olitski, Gene Davis, Frank Stella and Rouen Cathedral (Monet series) (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Rouen_Cathedral_(Monet_series)',
  note: 'Our own words and drawings: the smoke, slats, ribbons and facade are our studies of the visual principles, not copies; the works are named only. Stripe contrasts, the T-junction toy and the shroud dwell are computed by js/core/cmrb (c05-surface, boundary, gate).',
});

export const PROOFS = Object.freeze({
  'c05d5.colour-fields': P('Stripe boundaries depend on luminance ratios: for 20 overall brightness scalings of our two stripe studies, every neighbour contrast is unchanged, the close stripes stay below 0.1 and the isolated bright ones above 0.5 wherever bright meets dark.',
    () => every(grid([0.2, 0.4, 0.6, 0.8, 1.0], [[1, 1, 1], [1, 0.8, 0.9], [0.9, 1, 0.8], [1, 0.95, 1]]), ([s, tint]) => {
      const sc = (set) => set.map((c) => c.map((v, d) => v * s * tint[d] / Math.max(...tint)));
      const base = (set) => stripeContrasts(set); const close = base(sc(STRIPES.close)); const iso = base(sc(STRIPES.isolated));
      if (tint.every((t) => t === 1)) for (let i = 0; i < close.length; i += 1) if (Math.abs(close[i] - base(STRIPES.close)[i]) > 1e-12) return 'contrast changed with brightness';
      if (!close.every((c) => c < 0.1)) return 'close stripes too distinct';
      return iso.filter((c) => c > 0.5).length >= 4 ? true : 'isolated stripes not distinct';
    })),
  'c05d5.shroud': P('The shroud\'s dwell is the habituative gate\'s: for 20 strengths and thresholds the closed form t = ln((B − y*)/(θ/S − y*))/(A + S) matches the RK4 run of gate.js within 0.002, and a threshold at or below the floor S·y* never releases.',
    () => every(grid([1.5, 2, 2.5, 3, 4], [0.8, 1.0, 1.2, 1.4]), ([S, theta]) => {
      const d = C.shroudDwell({ S, theta });
      if (theta <= d.floor) return d.dwell === Infinity ? true : 'released below the floor';
      if (theta >= d.start) return d.dwell === 0 ? true : 'held above the start';
      return Math.abs(d.dwell - C.shroudDwellRun({ S, theta })) <= 0.002 ? true : `closed ${d.dwell} against the run`;
    })),
  'c05d5.perspective-t': P('At a T-junction the stem is broken, not the top: for 24 stem and top strengths and k, the stem loses at least as much as the top, and the least k that opens the end gap, found by bisection on boundaryContrast, equals the hand-solved stem/top (to 1e-12), the gap open exactly for k at or above it; a rule that breaks the top instead is rejected.',
    () => every([...grid([0.2, 0.4, 0.6], [1, 0.8], [0.3, 0.5, 0.7, 0.9]), 'control'], (c) => {
      if (c === 'control') return boundaryContrast({ strong: 0.4, weak: 1, k: 0.5 }).weak > 0 ? true : 'the top broke';
      const [stem, top, k] = c; const r = boundaryContrast({ strong: top, weak: stem, k });
      if (!(stem - r.weak >= top - r.strong - 1e-12)) return 'the top lost more';
      let lo = 0; let hi = 1; for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (boundaryContrast({ strong: top, weak: stem, k: m }).weak === 0) hi = m; else lo = m; }
      if (Math.abs(hi - stem / top) > 1e-12) return `gap opens at ${hi}, not ${stem / top}`;
      return (r.weak === 0) === (k >= hi - 1e-12) ? true : 'gap rule broken';
    })),
  'c05d5.monet-gist': P('The coarse throws carry the gist: for 20 lightings of our facade (sunset to noon), the picture averaged in 2 × 2 throws correlates with the full one above 0.85, and averaging in 3 × 3 and 4 × 4 throws never matches better (detail is lost as throws widen).',
    () => every(Array.from({ length: 20 }, (_, i) => i / 19), (sun) => {
      const [r2, r3, r4] = [2, 3, 4].map((b) => gist(b, sun).r);
      if (!(r2 > 0.85)) return `2 x 2 r ${r2}`;
      return r3 <= r2 + 1e-12 && r4 <= r3 + 1e-12 ? true : 'wider throws matched better';
    })),
});

export const CAST = Object.freeze([
  part('colour without closed contours', 'smoke', 'smoke', 'colour-fields', 'sprayed colour captured at several depths by webs with no closed boundary', 'coloured smoke hanging throughout a glass room',
    'c05d5.colour-fields', 'The smoke really is at many depths; in the canvas the depth is only perceived.'),
  part('an attentional shroud', 'lantern', 'light', 'colour-fields', 'spatial attention fitted to a surface by surface-shroud resonance', 'a pale lantern beam covering a band of similar slats that steps forward',
    'c05d5.shroud', 'The beam is attention, not light; it strengthens the boundaries it covers rather than illuminating them.'),
  part('T-junctions and weaving', 'ribbon', 'brass', 'perspective-t', 'end gaps that separate the stem\'s surface from the top\'s, signalling occlusion', 'brass and copper ribbons woven over and under, each crossing cutting the lower edge',
    'c05d5.perspective-t', 'The ribbons have real depth; the paintings are flat, their depth made by end gaps and their motion by attention.'),
  part('gist from coarse to fine', 'sand', 'sand', 'monet-gist', 'a coarse global texture category computed before finer ones', 'a sand painting thrown in broad handfuls, then sifted fine',
    'c05d5.monet-gist', 'The brain does not paint: gist is a fast coarse classification, and no plan chooses where to refine.'),
  part('relief in full sun', 'stone', 'stone', 'monet-gist', 'multiple-scale webs and T-junctions in strong light, giving depth', 'a facade carved in deep stone relief at noon, flatter at sunset',
    'c05d5.monet-gist', 'Stone relief is physical; the cathedral canvases are flat and their depth is perceived.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
