/**
 * Episode 3, deep dive 5: "Gold letters, roots and two voices" (plan s1.dv20, docs/rebuild/geb-study/coverage/s1.json;
 * Chapter III, parts E to G, in our words). It branches from the island. A chalk blob lifted from its sheet leaves a ring,
 * gold squares lifted from a checkered sheet leave squares, and a swapped dictionary of shapes flips every verdict (20 of
 * our own figures, computed). An engineered sheet whose holes read FIGURE and whose gold reads FIGURE is filled exactly by
 * its own gold shifted seven cells; holes FIGURE with gold GROUND are not (cells counted). A theorem tree of roots grows on
 * the land of truths and never reaches q, while its mirror in the lake never reaches not-q (a toy theory, every sentence
 * to size 6 sorted). One tap drips into two bowls: close in pitch one voice, far apart two (our stream tracker).
 */
import { span } from '../../core/cinema/timeline.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';
import { FIGURES, DICT_A, DICT_B, verdict, pieces, normal, wordPixels, clearShift, sheet, boxMismatch, LETTERS, sortToy, sentences, toyTheorems, streams, ALTERNATING, SPLIT_AT } from '../../core/geb/figure-dives-cinema.js';
import { makeDive, indexOf, part, P, fail, textWidth, FLOOR } from '../dive-kit.js';
import { set, lab, at, cloud, trail } from './ep01-parts.js';
import { pixelSlabs } from './ep03-parts.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROOT = 'roots grow in curves';

const up = (l, a, b) => span(l, a, b);
/** Ids by object (scene-thing-part), so scene-check sees each moving thing on its own. */
const named = (prefix, list, more = {}) => list.map((p, i) => ({ ...p, id: `${prefix}${i}`, ...more }));
/** Two back legs from the floor to the foot of an upright sheet (an easel), parts of the sheet's object. */
const easel = (obj, xs, top, z, mat = 'iron') => xs.map((x, i) => ({ id: `${obj}-leg${i}`, kind: 'bar', material: mat, channel: 1, a: [x, FLOOR, z - 0.12], b: [x, top, z], thick: 0.05, g: 40 }));
/** The phone follows the camera's own zoom into the coast: each key from `from` on frames what the key itself frames. */
const zoomPhone = (keys, from) => keys.map((k) => (k.at >= from ? { ...k, phone: { look: k.look, span: Math.max(0.3, k.span * 0.9) } } : k));
const LIFTED = 'lifted off its sheet and held out to show the hole it leaves, then set back';
const down = (l, a, b) => 1 - span(l, a, b);

// ---- scene 1: gold ------------------------------------------------------------------------------------------------------
const PX = 0.16;
const BLOB = FIGURES.find((f) => f.id === 'blob 2'); const CHECK = FIGURES.find((f) => f.id === 'check 2');
const FLIP = FIGURES.filter((f) => verdict(f, DICT_A) !== verdict(f, DICT_B)).length;

// ---- scene 2: words -----------------------------------------------------------------------------------------------------
const V = clearShift(wordPixels('FIGURE'));
const SHEET1 = sheet('FIGURE', 'FIGURE', V); const SHEET2 = sheet('FIGURE', 'GROUND', V);
const WX = -1.75; const WY = 0.0; const WC = 0.1;

// ---- scene 3: roots -----------------------------------------------------------------------------------------------------
const LAND_Y = -1.0;
const TOY = sortToy(6);
/** A deterministic branching of roots from the trunk toward the coast: polylines. */
function rootPaths() {
  const out = [];
  const grow = (p, ang, len, depth) => {
    const q = [p[0] + len * Math.cos(ang), LAND_Y + 0.02, p[2] + len * Math.sin(ang)];
    const mid = [(p[0] + q[0]) / 2 + 0.05 * Math.sin(depth * 3.1 + ang * 5), LAND_Y + 0.02, (p[2] + q[2]) / 2 + 0.05 * Math.cos(depth * 2.3 + ang * 4)];
    out.push([p, mid, q]);
    if (depth < 4) for (const d of [-0.42, 0.38]) grow(q, ang + d * (1 + 0.15 * Math.sin(depth + ang * 3)), len * 0.68, depth + 1);
  };
  for (const a of [-0.55, 0, 0.55]) grow([-2.7, LAND_Y + 0.02, 0], a, 0.85, 1);
  return out;
}
const ROOTS = rootPaths();
const SEED = [-0.55, LAND_Y + 0.08, 1.05];
/** The coastline: a curve between land and lake, refined eight times by a deterministic midpoint shift. */
const COAST = (() => {
  let pts = [[0, -1.8], [0, 1.8]];
  for (let d = 0; d < 8; d += 1) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i += 1) { const a = pts[i - 1]; const b = pts[i]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.sin(i * 12.9898 + d * 78.233) * 0.28; next.push([(a[0] + b[0]) / 2 + k * len, (a[1] + b[1]) / 2], b); }
    pts = next;
  }
  return pts.map(([x, z]) => [x, LAND_Y + 0.03, z]);
})();
const rect = (x0, z0, x1, z1, y) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]];

// ---- scene 4: tap -------------------------------------------------------------------------------------------------------
const NEAR = ALTERNATING.find((a) => a.low === 60 && a.gap === 2); const FAR = ALTERNATING.find((a) => a.low === 60 && a.gap === 9);
const BOWL_X = 0.62; const SPOUT_Y = 1.0;
const levels = (l) => { const u = span(l, 9.4, 11.2); return { hi: -0.62 + 0.52 * u, lo: -0.78 - 0.32 * u }; };
const drop = (l, phase, x, to) => { const u = (((l + phase) % 1) + 1) % 1; return [x, SPOUT_Y - 0.08 - (SPOUT_Y - 0.08 - to) * u * u, 0]; };
const wave = (y0, amp, z, n = 24, x0 = -2.2, x1 = 2.2, zig = false) => Array.from({ length: n + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / n, y0 + (zig ? (k % 2 ? amp : -amp) : amp * Math.sin(k * 0.8)), z]);
const MATCHES = Object.freeze([
  { text: 'EVERY LINE A TUNE', ok: true, why: 'both sides forms: matches' },
  { text: 'ATTENTION PICKS', ok: true, why: 'any ground, once pointed at: matches' },
  { text: 'NO UNLISTABLE GROUND', ok: false, why: 'no musical r.e. set without a listable ground' },
]);

export const PLAY = Object.freeze({
  id: 'ep03d5',
  title: 'Gold letters, roots and two voices',
  scenes: [
    {
      id: 'gold', dur: 30, title: 'What a cut leaves',
      beats: [
        { at: 0.4, say: 'Cut a shape from a sheet, and the sheet keeps a hole.' },
        { at: 5.6, say: 'A paper blob leaves a ring: a leftover, no shape of its own.' },
        { at: 11.0, say: 'Gold squares cut from a checkered sheet leave squares: copies.' },
        { at: 16.4, say: 'Re means drawn twice: recursive when the ground is a shape too.', concept: 'cursive and recursive figures' },
        { at: 21.8, say: 'Recognized by whose eye? Swap the dictionary, and every verdict flips.' },
        { at: 26.6, say: 'So the drawing claim is a picture, not a proof.' },
      ],
      camera: phonedAt([at(3, [0, 0.5, 5.6], [0, 0.0, 0], 4.6), at(12, [0.6, 0.6, 5.0], [0.6, 0.1, 0], 4.2), at(20, [0, 0.8, 5.4], [0, 0.0, 0], 4.6), at(30, [-0.4, 0.6, 5.6], [0, 0.0, 0], 4.8)], [[0, [0, 0.0, 0], 4.7], [6.4, [-1.2, 0.0, 0.3], 3.2], [11.8, [0, -0.1, 0], 4.7]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }],
    },
    {
      id: 'words', dur: 30, title: 'A word in the gaps',
      beats: [
        { at: 0.4, say: 'Holes that read FIGURE, and gold that reads FIGURE too.' },
        { at: 5.8, say: 'The gold is the leftover, and also a shifted copy of the holes.' },
        { at: 11.2, say: 'Lift the gold, move it down seven cells: it fills every hole.' },
        { at: 16.6, say: 'Here the two descriptions coincide. Most pictures are not so kind.' },
        { at: 21.8, say: 'Holes FIGURE, gold GROUND: the leftover is no shifted copy.' },
        { at: 26.6, say: 'A figure that names its own ground: a cousin of self-reference.' },
      ],
      camera: phonedAt([at(3, [0, 0.2, 5.0], [0, 0.0, 0], 4.2), at(14, [0.3, 0.5, 4.6], [0, -0.1, 0], 4.2), at(22, [-0.3, 0.2, 5.0], [0, 0.0, 0], 4.2), at(30, [0, 0.3, 5.0], [0, 0.0, 0], 4.2)], [[0, [0, 0.0, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 20.8, dur: 2.4, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'roots', dur: 36, title: 'Roots and their mirror',
      beats: [
        { at: 0.4, say: 'A map of number theory: strings, then formulas, then sentences.' },
        { at: 5.6, say: 'Sentences split into truths and falsehoods along a coastline.' },
        { at: 10.8, say: 'Theorems grow like roots from axioms, always inside the truths.' },
        { at: 16.0, say: 'They never fill the land: a true sentence stays unreached.' },
        { at: 21.2, say: 'Negation mirrors the roots into the lake: all false, never filling it.' },
        { at: 26.4, say: 'The unreached truth\'s mirror is false, yet no negated theorem.', concept: 'incompleteness' },
        { at: 31.4, say: 'Zoom into the coast: new detail each time. A picture, not a theorem.' },
      ],
      camera: zoomPhone(phonedAt([at(3, [0, 3.6, 4.6], [0, LAND_Y, 0], 6.6), at(16, [-0.6, 3.2, 4.2], [-0.4, LAND_Y, 0.2], 6.4), at(27, [0.3, 3.4, 4.4], [0.2, LAND_Y, 0.2], 6.4), at(31.6, [0.1, 2.2, 2.6], [0.05, LAND_Y, 0.1], 3.0), at(33.8, [0.05, 0.9, 1.0], [0.02, LAND_Y, 0.15], 1.0), at(36, [0.03, 0.3, 0.45], [0.02, LAND_Y, 0.18], 0.35)], [[0, [0.1, -1.0, 0.0], 6.6], [27.2, [0.0, -1.0, 1.0], 5.0], [32.2, [0.1, -1.0, 0.1], 2.6]]), 33.0),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 10.6, dur: 2.4, stagger: 0.5, lift: 0.4 }, { at: 21.0, dur: 2.0, stagger: 0.4, lift: 0.4 }],
    },
    {
      id: 'tap', dur: 30, title: 'One tap, two voices',
      beats: [
        { at: 0.4, say: 'One tap, one stream of drops, falling by turns into two bowls.' },
        { at: 5.6, say: 'Close in pitch, the ear hears one voice that zigzags.' },
        { at: 10.8, say: 'Far apart, the line splits: two voices weave, on and off the beat.' },
        { at: 16.0, say: 'One line holding two: a figure that carries its own ground.' },
        { at: 21.0, say: 'In Bach every line can be a figure, high, low or middle.' },
        { at: 25.8, say: 'But music has nothing like a listable set with an unlistable ground.' },
      ],
      camera: phonedAt([at(3, [0, 0.6, 7.6], [0, 0.35, 0], 4.6), at(12, [0.4, 0.5, 7.4], [0, 0.35, 0], 4.6), at(22, [0, 1.3, 8.2], [0, 0.8, 0], 4.8), at(30, [-0.3, 1.3, 8.2], [0, 0.8, 0], 4.8)], [[0, [0, 0.1, 0], 4.6], [21.8, [0, 0.7, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 10.6, dur: 1.8, lift: 0.4 }, { at: 20.4, dur: 2.0, stagger: 0.5, lift: 0.5 }],
    },
  ],
});

const SETS = {
  gold: set('gl', (l) => {
    const blobLift = up(l, 6.0, 7.6) * down(l, 13.4, 14.6); const checkLift = up(l, 11.4, 13.0) * down(l, 19.4, 20.6);
    return [
      { id: 'gl-sheet-slab', kind: 'slab', material: 'stone', channel: 1, tint: '#23201d', pos: [0, 0.0, -0.12], size: [4.4, 2.4, 0.1], g: 260 },
      ...easel('gl-sheet', [-1.8, 1.8], -1.2, -0.12),
      ...named('gl-sheet-blob', pixelSlabs(BLOB.ground, { origin: [-2.0, 0.8, 0], cell: PX, mat: 'chalk', tint: '#857a68', g: 10 })),
      ...named('gl-blob-p', pixelSlabs(BLOB.px, { origin: [-2.0, 0.8, 0], cell: PX, mat: 'chalk', tint: '#f4efe4', g: 10, lift: [0, 0.25 * blobLift, 0.55 * blobLift] }), { float: LIFTED }),
      ...named('gl-sheet-check', pixelSlabs(CHECK.ground, { origin: [0.4, 0.8, 0], cell: PX, mat: 'gold', tint: '#8a6a2a', g: 10 })),
      ...named('gl-check-p', pixelSlabs(CHECK.px, { origin: [0.4, 0.8, 0], cell: PX, mat: 'gold', g: 10, lift: [0, 0.25 * checkLift, 0.55 * checkLift] }), { float: LIFTED }),
    ];
  }, (l, end) => [
    lab('blob', `ground: ${pieces(BLOB.ground).length} piece, a ring · cursive`, [-1.2, -1.05, 0.2], { tone: 'light', size: 'sm', alpha: up(l, 8.0, 8.6) * down(l, 21.4, 22.0) }),
    lab('check', `ground: ${pieces(CHECK.ground).length} squares, each a copy · recursive`, [1.2, -1.4, 0.2], { tone: 'gold', size: 'sm', alpha: up(l, 13.2, 13.8) * down(l, 21.4, 22.0) }),
    lab('swap', `mapmaker's dictionary of rings: blob recursive, checks cursive · ${FLIP} of ${FIGURES.length} figures flip`, [0, -1.05, 0.2], { tone: 'gold', size: 'xs', alpha: up(l, 22.2, 22.8) * end(0) }),
    lab('model', `our own 20 figures, 10 x 10 cells; dictionary A: the shapes of their pieces`, [0, 1.15, 0.2], { tone: 'dim', size: 'xs', alpha: up(l, 16.8, 17.4) * down(l, 21.4, 22.0) }),
  ]),
  words: set('wd', (l) => {
    const lift1 = up(l, 11.4, 12.2) * down(l, 13.8, 14.6); const shift1 = up(l, 12.2, 13.8);
    const lift2 = up(l, 23.0, 23.8) * down(l, 25.2, 26.0); const shift2 = up(l, 23.8, 25.2);
    const o = { origin: [WX, WY, 0], cell: WC, g: 8 };
    return [
      { id: 'wd-sheet-slab', kind: 'slab', material: 'stone', channel: 1, tint: '#1b1917', pos: [0, 0.0, -0.1], size: [4.4, 2.2, 0.08], g: 200 },
      ...easel('wd-sheet', [-1.8, 1.8], -1.1, -0.1),
      ...named('wd-sheet-ha', pixelSlabs(SHEET1.holes, { ...o, origin: [WX, WY, -0.03], mat: 'stone', tint: '#b9a88f', depth: 0.06, to: 1 })),
      ...named('wd-gold1-p', pixelSlabs(SHEET1.gold, { ...o, origin: [WX, WY, 0.03], mat: 'gold', to: 1, lift: [0, V[1] * WC * shift1, 0.3 * lift1] }), { float: LIFTED }),
      ...named('wd-sheet-hb', pixelSlabs(SHEET2.holes, { ...o, origin: [WX, WY, -0.03], mat: 'stone', tint: '#b9a88f', depth: 0.06, from: 1 })),
      ...named('wd-gold2-p', pixelSlabs(SHEET2.gold, { ...o, origin: [WX, WY, 0.03], mat: 'gold', from: 1, lift: [0, V[1] * WC * shift2, 0.3 * lift2 + 0.06 * shift2] }), { float: LIFTED }),
    ];
  }, (l, end) => [
    lab('h', 'holes', [WX - 0.45, WY - 0.35, 0.2], { tone: 'light', size: 'sm', alpha: up(l, 2.4, 3.0) * down(l, 10.8, 11.4) }),
    lab('g', 'gold', [WX - 0.45, WY + 0.35, 0.2], { tone: 'gold', size: 'sm', alpha: up(l, 2.4, 3.0) * down(l, 10.8, 11.4) }),
    lab('fit', `shifted ${-V[1]} cells: ${SHEET1.mismatch} cells differ · leftover = shifted copy`, [0, -1.0, 0.2], { tone: 'gold', size: 'sm', alpha: up(l, 15.0, 15.6) * down(l, 20.2, 20.8) }),
    lab('box', `in a plain frame the leftover and the copy differ in ${boxMismatch('FIGURE', V)} cells`, [0, 1.0, 0.2], { tone: 'light', size: 'xs', alpha: up(l, 17.2, 17.8) * down(l, 20.2, 20.8) }),
    lab('miss', `GROUND shifted onto FIGURE: ${SHEET2.mismatch} cells differ`, [0, -1.0, 0.2], { tone: 'ember', size: 'sm', alpha: up(l, 25.6, 26.2) * end(0) }),
    lab('eng', 'an engineered sheet: its frame is the holes and the gold together', [0, 1.0, 0.2], { tone: 'dim', size: 'xs', alpha: up(l, 6.4, 7.0) * down(l, 10.8, 11.4) }),
  ]),
  roots: set('rt', (l) => {
    const mirror = ([x, y, z]) => [-x, y + 0.01, z];
    return [
      { id: 'rt-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#2a241e', pos: [0.12, LAND_Y - 0.13, 0], size: [7.9, 0.1, 4.6], g: 300 },
      ...[[-3.7, -2.1], [3.95, -2.1], [-3.7, 2.1], [3.95, 2.1]].map(([x, z], i) => ({ id: `rt-table-leg${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#2a241e', a: [x, FLOOR, z], b: [x, LAND_Y - 0.18, z], thick: 0.12, g: 40 })),
      { id: 'rt-table-land', kind: 'slab', material: 'stone', channel: 1, tint: '#3b3127', pos: [-1.75, LAND_Y - 0.06, 0], size: [3.5, 0.1, 3.6], g: 300 },
      { kind: 'water', material: 'water', channel: 1, pos: [1.85, LAND_Y - 0.03, 0], radius: 1.95, g: 400 },
      { kind: 'tubes', material: 'chalk', channel: 2, paths: [COAST], thick: 0.012, g: 300 },
      { kind: 'band', material: 'chalk', channel: 2, path: rect(-3.7, -2.15, 3.95, 2.15, LAND_Y), width: 0.04, g: 120 },
      { kind: 'band', material: 'chalk', channel: 2, path: rect(-3.55, -2.0, 3.8, 2.0, LAND_Y), width: 0.03, g: 100 },
      { kind: 'band', material: 'chalk', channel: 2, path: rect(-3.4, -1.85, 3.65, 1.85, LAND_Y), width: 0.025, g: 100 },
      { id: 'rt-tree-trunk', kind: 'bar', material: 'root', channel: 2, a: [-2.7, LAND_Y - 0.01, 0], b: [-2.7, LAND_Y + 0.5, 0], thick: 0.09, from: 1, g: 60 },
      { id: 'rt-tree-roots', kind: 'tubes', smooth: SMOOTH_ROOT, material: 'root', channel: 2, paths: ROOTS, thick: 0.034, from: 1, g: 700 },
      { kind: 'spheres', material: 'gold', channel: 3, points: [SEED], radius: 0.09, g: 60 },
      { kind: 'text', text: 'q', font: 'mono', height: 0.26, material: 'gold', channel: 3, pos: [SEED[0], SEED[1] + 0.3, SEED[2]], g: 120, alpha: down(l, 31.4, 32.0) },
      cloud('light', mirror(SEED), [0.16, 0.06, 0.16], { g: 220, k: 1.3 }),
      { kind: 'text', text: '~q', font: 'mono', height: 0.26, material: 'glass', channel: 3, pos: [-SEED[0], SEED[1] + 0.3, SEED[2]], g: 160, alpha: down(l, 31.4, 32.0) },
      ...ROOTS.map((p) => trail('light', p.map(mirror), { g: 22, k: 1.0, from: 2, jitter: 0.02 })),
    ];
  }, (l, end) => [
    lab('r1', 'strings', [-3.0, LAND_Y + 0.05, -2.35], { tone: 'dim', size: 'xs', alpha: up(l, 1.2, 1.8) * down(l, 30.8, 31.4) }),
    lab('r2', 'well-formed formulas', [-0.4, LAND_Y + 0.05, -2.1], { tone: 'light', size: 'xs', alpha: up(l, 2.4, 3.0) * down(l, 30.8, 31.4) }),
    lab('r3', 'sentences', [2.4, LAND_Y + 0.05, -1.85], { tone: 'light', size: 'xs', alpha: up(l, 3.6, 4.2) * down(l, 30.8, 31.4) }),
    lab('t', 'truths', [-1.8, LAND_Y + 0.05, -1.3], { tone: 'gold', size: 'sm', alpha: up(l, 6.0, 6.6) * down(l, 30.8, 31.4) }),
    lab('f', 'falsehoods', [1.8, LAND_Y + 0.05, -1.3], { tone: 'light', size: 'sm', alpha: up(l, 6.0, 6.6) * down(l, 30.8, 31.4) }),
    lab('toy', `a toy theory (axiom p, rules for &): ${TOY.count} sentences to size 6 · ${TOY.theorems} theorems, ${TOY.negated} negated`, [0, LAND_Y + 0.05, 2.45], { tone: 'gold', size: 'xs', alpha: up(l, 11.2, 11.8) * down(l, 20.8, 21.4) }),
    lab('unr', `q is true, never derived; ${TOY.unreachedTrue} truths unreached in all`, [-1.0, LAND_Y + 0.05, 1.55], { tone: 'gold', size: 'xs', alpha: up(l, 16.4, 17.0) * down(l, 30.8, 31.4) }),
    lab('neg', '~q is false, and no theorem\'s negation', [1.0, LAND_Y + 0.05, 2.0], { tone: 'light', size: 'xs', alpha: up(l, 26.8, 27.4) * down(l, 30.8, 31.4) }),
  ]),
  tap: set('tp', (l) => {
    const { hi, lo } = levels(l);
    return [
      { id: 'tp-stand-base', kind: 'slab', material: 'stone', channel: 1, tint: '#4b4540', pos: [0, -1.665, 0], size: [3.2, 0.47, 1.4], g: 260 },
      { id: 'tp-stand-post', kind: 'bar', material: 'brass', channel: 1, a: [0, -1.45, -0.55], b: [0, 1.45, -0.55], thick: 0.06, g: 40 },
      { id: 'tp-stand-arm', kind: 'bar', material: 'brass', channel: 1, a: [0, 1.45, -0.55], b: [0, 1.45, 0], thick: 0.05, g: 30 },
      { id: 'tp-stand-pipe', kind: 'bar', material: 'brass', channel: 1, a: [-BOWL_X, 1.4, 0], b: [BOWL_X, 1.4, 0], thick: 0.04, g: 30 },
      { id: 'tp-stand-spoutL', kind: 'bar', material: 'brass', channel: 1, a: [-BOWL_X, 1.4, 0], b: [-BOWL_X, SPOUT_Y, 0], thick: 0.035, g: 20 },
      { id: 'tp-stand-spoutR', kind: 'bar', material: 'brass', channel: 1, a: [BOWL_X, 1.4, 0], b: [BOWL_X, SPOUT_Y, 0], thick: 0.035, g: 20 },
      { id: 'tp-hi-ped', kind: 'bar', material: 'stone', channel: 1, tint: '#6a625a', a: [-BOWL_X, -1.43, 0], b: [-BOWL_X, hi - 0.12, 0], thick: 0.07, g: 30 },
      { id: 'tp-lo-ped', kind: 'bar', material: 'stone', channel: 1, tint: '#6a625a', a: [BOWL_X, -1.43, 0], b: [BOWL_X, lo - 0.14, 0], thick: 0.07, g: 30 },
      { id: 'tp-hi-dish', kind: 'lens', material: 'glass', channel: 2, pos: [-BOWL_X, hi - 0.05, 0], radius: 0.32, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 80 },
      { id: 'tp-lo-dish', kind: 'bowl', material: 'brass', channel: 2, pos: [BOWL_X, lo, 0], radius: 0.32, depth: 0.14, g: 80 },
      { id: 'tp-dropA', kind: 'spheres', material: 'water', channel: 3, points: [drop(l, 0, -BOWL_X, hi)], radius: 0.075, g: 20, float: 'a drop in free fall from the spout' },
      { id: 'tp-dropB', kind: 'spheres', material: 'water', channel: 3, points: [drop(l, 0.5, BOWL_X, lo)], radius: 0.075, g: 20, float: 'a drop in free fall from the spout' },
      { id: 'tp-score-zig', kind: 'band', material: 'thread', channel: 2, path: wave(1.95, 0.14, -0.7, 24, -2.0, 2.0, true), width: 0.05, to: 1, g: 200, float: 'a drawn score: pitch against time' },
      { id: 'tp-score-hi', kind: 'band', material: 'gold', channel: 2, path: wave(2.25, 0.06, -0.7), width: 0.05, from: 1, to: 2, g: 160, float: 'a drawn score: pitch against time' },
      { id: 'tp-score-lo', kind: 'band', material: 'thread', channel: 2, path: wave(1.55, 0.06, -0.7), width: 0.05, from: 1, to: 2, g: 160, float: 'a drawn score: pitch against time' },
      ...MATCHES.flatMap((m, i) => [
        { id: `tp-slate-m${i}`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a36', pos: [0, 3.0 - i * 0.48, -0.75], size: [textWidth(m.text, 0.2) + 0.4, 0.38, 0.08], from: 2, g: 50 },
        { kind: 'text', text: m.text, font: 'mono', height: 0.2, material: m.ok ? 'gold' : 'rust', channel: 3, pos: [0, 3.0 - i * 0.48, -0.58], from: 2, g: 160 },
      ]),
    ];
  }, (l, end) => [
    lab('near', `gap ${NEAR.gap} semitones: ${streams(NEAR.notes)} voice`, [0, 2.6, -0.7], { tone: 'light', size: 'sm', alpha: up(l, 5.8, 6.4) * down(l, 10.2, 10.8) }),
    lab('far', `gap ${FAR.gap} semitones: ${streams(FAR.notes)} voices`, [0, 2.6, -0.7], { tone: 'gold', size: 'sm', alpha: up(l, 12.0, 12.6) * down(l, 19.8, 20.4) }),
    lab('rule', `our tracker: a note joins a voice within ${SPLIT_AT} semitones · ${ALTERNATING.length} lines checked`, [0, -1.95, 0.6], { tone: 'dim', size: 'xs', alpha: up(l, 13.0, 13.6) * down(l, 19.8, 20.4) }),
    ...MATCHES.map((m, i) => lab(`m${i}`, m.why, [0, 3.0 - i * 0.48 - 0.27, -0.5], { tone: m.ok ? 'light' : 'ember', size: 'xs', alpha: up(l, 22.0 + i * 0.6, 22.6 + i * 0.6) * end(0) })),
  ]),
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Figure-ground (perception); Tarski\'s undefinability theorem; Auditory scene analysis, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Figure%E2%80%93ground_(perception)',
  note: 'A deep dive of episode 3, told in our own words. The twenty figures, the letter face and its engineered sheets, the toy theory and the stream tracker are models of our own; no drawing from the book is copied. Every count is computed.',
});

const PAIRS20 = LETTERS.flatMap((a) => LETTERS.map((b) => a + b)).filter((w) => w[0] !== w[1]).slice(0, 20);
export const PROOFS = Object.freeze({
  'shapes.verdict': P('each of 20 figures of our own is judged by the pieces of its ground: with the dictionary of figure pieces the 10 tilings are recursive and the 10 blobs cursive, and with the mapmaker\'s dictionary of rings every verdict flips', () => {
    let cases = 0;
    for (const f of FIGURES) {
      cases += 1; const a = verdict(f, DICT_A); const b = verdict(f, DICT_B);
      if (a !== (f.kind === 'tiling' ? 'recursive' : 'cursive') || a === b) return fail(cases, f.id);
      if (f.kind === 'silhouette' && pieces(f.ground).length !== 1) return fail(cases, `${f.id} ground pieces`);
      if (f.kind === 'tiling' && !pieces(f.ground).every((p) => pieces(f.px).some((q) => normal(q) === normal(p)))) return fail(cases, `${f.id} copies`);
    }
    return { ok: true, cases };
  }, { cases: 20, domain: 'the 20 figures of our own (10 tilings, 10 blobs)' }),
  'words.shift': P('for 20 two-letter words, on a sheet made of the word\'s holes and its own copy shifted clear, the leftover equals the shifted copy on every cell, while inside a plain rectangle they differ', () => {
    let cases = 0;
    for (const w of PAIRS20) {
      cases += 1; const v = clearShift(wordPixels(w)); const sh = sheet(w, w, v);
      if (!v || !sh || sh.mismatch !== 0 || !(boxMismatch(w, v) > 0)) return fail(cases, w);
    }
    if (SHEET2.mismatch === 0) return fail(cases, 'FIGURE/GROUND should differ');
    return { ok: true, cases };
  }),
  'toy.sort': P('every sentence over p, q, not and and up to size 6 is sorted: theorems are all true, negated theorems all false, and each unreached truth up to size 5 has a false negation that is no negated theorem', () => {
    let cases = 0; const byS = new Map(TOY.rows.map((r) => [r.s, r]));
    for (const r of TOY.rows) {
      cases += 1;
      if (r.place === 'theorem' && !r.v) return fail(cases, `unsound ${r.s}`);
      if (r.place === 'negated theorem' && r.v) return fail(cases, `true negation ${r.s}`);
      if (r.place === 'neither' && r.v && r.size <= 5) { const n = byS.get(`~${r.s}`); if (!n || n.v || n.place !== 'neither') return fail(cases, `mirror of ${r.s}`); }
    }
    if (!TOY.thm.has('p') || TOY.thm.has('q') || byS.get('q').place !== 'neither') return fail(cases, 'q');
    return { ok: true, cases };
  }, { cases: sentences(6).length, domain: 'every sentence over p, q, ~, & with at most 6 symbols' }),
  'tap.streams': P('24 alternating lines (low notes 60 and 67, gaps 1 to 12 semitones) are run through the tracker: one voice below the threshold of 5 semitones, two at or above it', () => {
    let cases = 0;
    for (const a of ALTERNATING) { cases += 1; if (streams(a.notes) !== (a.gap >= SPLIT_AT ? 2 : 1)) return fail(cases, `${a.low}+${a.gap}`); }
    return { ok: true, cases };
  }, { cases: 24, domain: 'the 24 alternating lines of the model' }),
});

export const ANCHORS = Object.freeze({ domain: 'Leaf, root and basin', anchors: Object.freeze([
  Object.freeze({ noun: 'gold', shares: 'beaten thin and cut, the piece and the hole keep one outline' }),
  Object.freeze({ noun: 'slate', shares: 'shows through wherever a cut-out letter has been lifted' }),
  Object.freeze({ noun: 'root', shares: 'grows outward from a trunk, filling ground it never fully covers' }),
  Object.freeze({ noun: 'bowl', shares: 'catches drops at its own height, so two bowls ring two notes' }),
]) });

export const CAST = Object.freeze([
  part('cursive and recursive figures', 'gold', 'gold', 'gold', 'a figure is recursive when the pieces of its ground are recognizable shapes', 'gold squares lifted from a checkered sheet leave square holes; a chalk blob leaves a ring', 'shapes.verdict',
    'most grounds are unrecognizable; and recognizable depends on the dictionary of the eye, as the swap shows'),
  part('the ground as a shifted copy', 'slate', 'stone', 'words', 'the black regions are both the negative space and a shifted copy of the white', 'slate holes reading FIGURE filled exactly by their own gold shifted seven cells', 'words.shift',
    'this is an engineered sheet; in most pictures the shifted copy and the negative space would not coincide'),
  part('theorems and their negations', 'root', 'root', 'roots', 'theorems grow inside the truths and their negations mirror them in the falsehoods; neither fills its side', 'roots from a trunk on the land, mirrored as light in the lake, both missing a glowing seed', 'toy.sort',
    'this is the author\'s symbolism over a toy theory; a reflection wavers while negation is exact'),
  part('two voices in one line', 'bowl', 'brass', 'tap', 'alternating notes far apart in pitch are heard as two melodies', 'one tap dripping by turns into a high and a low bowl', 'tap.streams',
    'calling music recursive is an analogy; nothing in music is a set generated while its ground cannot be'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
