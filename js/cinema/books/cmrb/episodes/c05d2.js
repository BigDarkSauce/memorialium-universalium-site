/**
 * Film c05, deep dive 2: "Streams, modules and a new geometry of groupings" (plan: coverage/s2.json c05d2, clusters ch03.K-O).
 * It branches from the scene "banks-and-flood".
 *   complementary-streams  a river delta: one spring (LGN) splits into paired channels (interblob/pale stripe, blob/thin
 *                          stripe) that rejoin at V4; the cascade of splits; what is not yet known
 *   special-purpose        a stone mosaic seen through a keyhole, then whole: tiles of one shade serve as edge and as interior
 *   new-geometry           iron bar magnets in a ring, filings banding through their ends; turned about fixed ends, the band frays
 *   fuzzy-sharp            fog between two nails condensing into one frost line: alignment odds and the square-law loop
 *   invisible-groupings    a snow leopard's spots joined by frost threads; four arrays of vertical pieces and their groupings
 * Every number is computed (js/core/cmrb/boundary.js, c05-surface.js) and rounded half up.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { floor, ring, set, lab, win, cam, every, hash, FLOOR_TOP } from './c05-parts.js';
import { phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { A, G } from '../palettes/kit.js';
import { ccLoop } from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c05-surface.js';
import { f2, f3, ARRAYS, ALIGN, CC } from './c05-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const DEG = Math.PI / 180;

export const ANCHORS = G('Rivers and walls', A('river', 'one stream splitting into channels that carry different loads'), A('mosaic', 'stones whose meaning comes only from their neighbours'), A('snow', 'a white field that hides spotted shapes'));

export const PLAY = Object.freeze({
  id: 'c05d2',
  title: 'Streams, modules and a new geometry of groupings',
  scenes: [
    {
      id: 'complementary-streams', dur: 28, title: 'A river delta splitting into paired channels',
      beats: [
        { at: 0.4, say: 'One spring, the LGN, splits into paired channels that rejoin at V4.' },
        { at: 5.0, say: 'Boundaries: V1 interblobs, then V2 pale stripes. Surfaces: V1 blobs, V2 thin stripes.' },
        { at: 9.8, say: 'Blobs stain dark for cytochrome oxidase; this split was predicted in 1984.' },
        { at: 14.4, say: 'Completion over empty places, and unpainted colour, refute plain colour-versus-orientation streams.' },
        { at: 19.0, say: 'Splits cascade: What and Where; form and motion; tracking and navigating.' },
        { at: 23.6, say: 'How genes and development drive the cascade is not yet understood.' },
      ],
      camera: phonedAt([cam(0, [0.0, 6.8, 5.6], [0.0, -1.6, -0.3], 10), cam(28, [0.4, 6.0, 6.4], [0.2, -1.6, -0.3], 10)], [[0, [0, -1.8, 0], 9.8], [5.0, [0.8, -1.8, -0.3], 6.4], [9.8, [0.4, -1.8, -0.8], 6.4], [19.0, [0, -1.8, 0], 9.8]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'special-purpose', dur: 28, title: 'A mosaic seen through a keyhole',
      beats: [
        { at: 0.4, say: 'Through a keyhole, a mosaic is a jumble of coloured stones.' },
        { at: 4.8, say: 'Step back: edges, shading and texture resolve together into a face.' },
        { at: 9.4, say: 'In natural scenes they share the same places; light keeps changing.' },
        { at: 14.0, say: 'A preprocessor smart enough to sort them would make modules needless.' },
        { at: 18.4, say: 'So cells multiplex, and the pattern across many cells fixes meaning.' },
        { at: 22.8, say: 'The architecture is the algorithm: wider than AI, narrower than a computer.' },
      ],
      camera: phonedAt([cam(2, [0.4, 0.6, 3.6], [0.4, 0.6, 0], 4), cam(9, [0.2, 1.2, 11.2], [0.2, 1.0, 0], 9.5), cam(28, [0.0, 1.2, 11.0], [0.0, 1.0, 0], 9.5)], [[0, [0.4, 0.6, 1.2], 3.4], [4.8, [0, 1.2, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.0, dur: 1.4, stagger: 0.3 }, { at: 9.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'new-geometry', dur: 28, title: 'Iron filings under small bar magnets',
      beats: [
        { at: 0.4, say: 'In classical geometry a line is a set of freely chosen points.' },
        { at: 4.8, say: 'Twelve magnets point at a centre; filings band into a ring through their ends.' },
        { at: 9.4, say: 'Turn each magnet 30° about its fixed end: the ring frays.' },
        { at: 13.8, say: 'The endpoints never moved, so a set of points predicts no change.' },
        { at: 18.2, say: 'A boundary is an emergent grouping: orientation matters, not only position.', concept: 'emergent groupings' },
        { at: 22.6, say: 'Groupings may even pick orientations no single inducer prefers, for the best whole.' },
      ],
      camera: phonedAt([cam(2, [0.0, 6.0, 4.6], [0.0, -1.6, 0.0], 8), cam(28, [0.5, 6.4, 4.2], [0.0, -1.6, 0.0], 8)], [[0, [0, -1.84, 0], 5.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.0, dur: 1.6, stagger: 0.3 }, { at: 9.6, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our tuning: support falls to 0 at 40°', up: 0.86 },
    },
    {
      id: 'fuzzy-sharp', dur: 26, title: 'Fog condensing into one frost line',
      beats: [
        { at: 0.4, say: 'Perfect alignment would almost never occur: grouping fields must be coarse.' },
        { at: 4.8, say: `Accept ±5° of a ±10° jitter: one inducer ${f2(ALIGN.fuzzy1)}, two ${f2(ALIGN.fuzzy2)}; exact, ${f2(ALIGN.sharp)}.` },
        { at: 9.4, say: 'So the first groupings are fuzzy webs: broad bands of fog.' },
        { at: 13.8, say: 'Cooperation and competition, looped, favour the path with most support.' },
        { at: 18.2, say: `Shares 0.400, 0.350, 0.250 become ${f3(CC.cycles[3][0])}, ${f3(CC.cycles[3][1])}, ${f3(CC.cycles[3][2])} in three cycles.` },
        { at: 22.4, say: 'Fuzzy to sharp: a second resolution of uncertainty, within milliseconds.' },
      ],
      camera: phonedAt([cam(2, [0.3, 0.6, 8.4], [0.0, 0.3, 0], 8), cam(26, [-0.3, 0.8, 8.0], [0.0, 0.3, 0], 8)], [[0, [0, 0.5, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.6, dur: 1.6, stagger: 0.3 }, { at: 14.0, dur: 1.6, stagger: 0.3 }, { at: 18.4, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our square-law loop: each pass squares and renormalises', up: 0.86 },
    },
    {
      id: 'invisible-groupings', dur: 30, title: 'Snow leopard spots joined by frost threads',
      beats: [
        { at: 0.4, say: 'Spots on snow hide a leopard until they group into its outline.' },
        { at: 5.0, say: 'The outline is recognised but never seen: its threads are amodal.' },
        { at: 9.6, say: 'Upright Ts group with Ls, not tilted Ts: shared strokes, before letters.' },
        { at: 14.4, say: 'Squares closer sideways group into rows; between, diagonal groupings emerge.' },
        { at: 19.2, say: 'Only vertical pieces, yet four layouts group vertically, both ways, horizontally, diagonally.' },
        { at: 24.4, say: 'Our proximity links reproduce all four from positions alone.' },
      ],
      camera: phonedAt([cam(2, [0.0, 3.6, 8.0], [0.0, -1.0, 0], 9.5), cam(30, [0.3, 4.2, 7.4], [0.0, -1.2, 0], 9.5)], [[0, [-2.4, -1.6, 0.2], 4.8], [9.6, [2.1, -1.6, -0.1], 5.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 19.4, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our proximity toy: links within 5% of the nearest spacing', up: 0.86 },
    },
  ],
});

// =============================================== complementary-streams =====================================================
const W = -1.82; // water height on the floor
const CH = Object.freeze({
  trunk: [[-4.6, W, 0], [-3.0, W, 0]],
  where: [[-3.0, W, 0], [-1.6, W, 1.6], [0.6, W, 2.0]],
  what: [[-3.0, W, 0], [-1.8, W, -0.3]],
  bound: [[-1.8, W, -0.3], [-0.4, W, -1.2], [1.4, W, -1.3], [3.2, W, -0.6]],
  surf: [[-1.8, W, -0.3], [-0.4, W, 0.5], [1.4, W, 0.6], [3.2, W, -0.4]],
  v4: [[3.2, W, -0.5], [4.4, W, -0.5]],
});
const flow = (path, mat, { g = 220, from, to } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k: 1.0, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), points: (j, n) => {
  const u = (j + 0.5) / n; const f = u * (path.length - 1); const i = Math.min(path.length - 2, Math.floor(f)); const v = f - i;
  return path[i].map((x, d) => x + (path[i + 1][d] - x) * v + (d === 1 ? 0.05 : (hash(j, d) - 0.5) * 0.22));
} });
const streams = set('cs', (l) => {
  const out = [floor('cs-floor', { size: [13, 0.06, 7], tint: '#3b4a30' })];
  for (const [k, path] of Object.entries(CH)) out.push({ id: `cs-${k}`, kind: 'band', material: 'glass', channel: 3, tint: k === 'bound' ? '#9fd6f5' : k === 'surf' ? '#c9a86a' : '#62bcdc', path, width: k === 'trunk' || k === 'v4' ? 0.5 : 0.32, twist: 0, g: 70, from: k === 'where' ? 2 : 0 });
  out.push({ id: 'cs-spring', kind: 'water', material: 'water', channel: 2, pos: [-4.7, W + 0.02, 0], radius: 0.45, ripples: 2, g: 80 });
  out.push({ id: 'cs-estuary', kind: 'water', material: 'water', channel: 2, pos: [4.5, W + 0.02, -0.5], radius: 0.5, ripples: 2, g: 80 });
  out.push(flow(CH.bound, 'water', { from: 1 }), flow(CH.surf, 'sand', { from: 1 }), flow([...CH.trunk, ...CH.what.slice(1)], 'water', { g: 160 }));
  out.push(flow(CH.where, 'water', { from: 2, g: 160 }));
  return out;
}, (l, end) => [
  lab('lgn', 'LGN', [-4.7, W + 0.5, 0], { tone: 'light', size: 'sm', alpha: win(l, 1.2, 1.8, 4.6, 5.0) }),
  lab('v4', 'V4', [4.5, W + 0.5, -0.5], { tone: 'light', size: 'sm', alpha: win(l, 1.6, 2.2, 4.6, 5.0) }),
  lab('bd', 'boundary: V1 interblob → V2 pale stripe', [0.6, W + 0.4, -1.8], { tone: 'light', size: 'xs', alpha: end(5.8) }),
  lab('sf', 'surface: V1 blob → V2 thin stripe', [0.6, W + 0.4, 1.0], { tone: 'gold', size: 'xs', alpha: end(6.4) }),
  lab('co', 'blobs: dense cytochrome oxidase (Wong-Riley 1979)', [0, W + 0.4, -2.5], { tone: 'dim', size: 'xs', alpha: win(l, 10.2, 10.8, 18.8, 19.2) }),
  lab('test', 'decisive recordings over empty places: not yet made', [0, W + 0.4, -3.1], { tone: 'dim', size: 'xs', alpha: win(l, 15.0, 15.6, 18.8, 19.2) }),
  lab('where', 'Where (spatial action)', [0.6, W + 0.4, 2.4], { tone: 'light', size: 'xs', alpha: end(19.8) }),
  lab('casc', 'What / Where · V2 form / MT motion', [0, W + 0.4, -2.5], { tone: 'gold', size: 'xs', alpha: end(20.4) }),
  lab('casc2', 'MT− tracking / MT+ navigation', [0, W + 0.4, -3.6], { tone: 'gold', size: 'xs', alpha: end(20.8) }),
  lab('brk', 'streams trade signals all along, not only at the mouth', [2.6, W + 0.4, 1.6], { tone: 'dim', size: 'xs', alpha: end(24.2) }),
]);

// =============================================== special-purpose ===========================================================
const MX = 12; const MY = 14; const MS = 0.3; const MC = [0, 0.5, -0.3];
/** A face in shades 0..1 [ours]: dark ground, an oval of skin lit from the left, eyes, brows, nose shadow, mouth, textured hair. */
export function face(x, y, light = 1) {
  const u = (x - (MX - 1) / 2) / (MX / 2); const v = (y - (MY - 1) / 2) / (MY / 2);
  if (u * u / 0.62 + v * v / 0.86 > 1) return 0.15;
  if (v < -0.55) return 0.25 + 0.2 * (((x * 7 + y * 3) % 3) / 2);
  let s = 0.55 + 0.25 * light * (-u);
  if (Math.abs(v + 0.18) < 0.09 && Math.abs(Math.abs(u) - 0.35) < 0.14) s = 0.1;
  if (Math.abs(v + 0.32) < 0.05 && Math.abs(Math.abs(u) - 0.35) < 0.2) s = 0.2;
  if (Math.abs(u - 0.08) < 0.08 && v > -0.1 && v < 0.25) s -= 0.2;
  if (Math.abs(v - 0.45) < 0.06 && Math.abs(u) < 0.3) s = 0.15;
  return Math.max(0, Math.min(1, s));
}
export const shadeOf = (x, y, Q = 6, light = 1) => Math.round(face(x, y, light) * (Q - 1));
/** Tiles whose shade differs from a 4-neighbour: edge tiles. */
const isEdge = (x, y, Q, light) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < MX && y + dy < MY && shadeOf(x + dx, y + dy, Q, light) !== shadeOf(x, y, Q, light));
const TINT = ['#2a2420', '#5e4936', '#8f6f50', '#bd966d', '#e2bd8f', '#fbe3bd'];
// one shade shown in two roles: an edge tile and an interior tile of the same shade (computed)
const SAME = (() => { for (let s = 1; s < 6; s += 1) { const e = []; const i = []; for (let y = 0; y < MY; y += 1) for (let x = 0; x < MX; x += 1) if (shadeOf(x, y) === s) (isEdge(x, y, 6, 1) ? e : i).push([x, y]); if (e.length && i.length) return { shade: s, edge: e[Math.floor(e.length / 2)], inner: i[Math.floor(i.length / 2)] }; } return null; })();
const tileAt = (x, y) => [MC[0] + (x - (MX - 1) / 2) * MS, MC[1] - (y - (MY - 1) / 2) * MS, MC[2]];
const mosaic = set('sp', (l) => {
  const out = [floor('sp-floor')];
  for (let y = 0; y < MY; y += 1) for (let x = 0; x < MX; x += 1) out.push({ id: `sp-t${x}-${y}`, kind: 'slab', material: 'stone', channel: 1, tint: TINT[shadeOf(x, y)], pos: tileAt(x, y), size: [MS - 0.03, MS - 0.03, 0.08], g: 14, k: 0.6 });
  const slide = win(l, 5.0, 7.0) * 4.5;
  const kh = [MC[0] + 0.4 + slide, MC[1] + 0.1, 1.2];
  [[-1.4, 0, 2.2, 3.6], [1.4, 0, 2.2, 3.6], [0, 1.25, 0.6, 1.1], [0, -1.25, 0.6, 1.1]].forEach(([dx, dy, w, h], i) => out.push({ id: `sp-plate${i}`, kind: 'slab', material: 'brass', channel: 2, pos: [kh[0] + dx, kh[1] + dy, kh[2]], size: [w, h, 0.06], g: 40, to: 2 }));
  [-1.4, 1.4].forEach((dx, i) => out.push({ id: `sp-leg${i}`, kind: 'bar', material: 'brass', channel: 1, a: [kh[0] + dx, FLOOR_TOP, kh[2]], b: [kh[0] + dx, kh[1] - 1.8 + 0.02, kh[2]], thick: 0.06, g: 16, to: 2 }, { id: `sp-foot${i}`, kind: 'slab', material: 'brass', channel: 1, pos: [kh[0] + dx, FLOOR_TOP + 0.02, kh[2]], size: [0.5, 0.04, 0.5], g: 12, to: 2 }));
  if (SAME) [SAME.edge, SAME.inner].forEach(([x, y], i) => out.push({ id: `sp-ring${i}`, kind: 'band', material: 'gold', channel: 3, path: ring([tileAt(x, y)[0], tileAt(x, y)[1], MC[2] + 0.08], 0.19, 24), closed: true, width: 0.03, twist: 0, g: 40, from: 2 }));
  return out;
}, (l, end) => [
  lab('jumble', 'through the keyhole: loose stones', [MC[0] + 0.4, MC[1] + 0.9, 1.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.6, 5.0) }),
  SAME ? lab('same', `shade ${SAME.shade} of 5: an edge here, an interior there`, [MC[0], MC[1] + 2.45, 0], { tone: 'gold', size: 'xs', alpha: end(10.2) }) : null,
  lab('mod', 'a sorter for modules would already solve it', [MC[0], MC[1] + 2.8, 0], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 27.2, 28) }),
  lab('modal', 'modal: one modality whole · not any program', [MC[0], MC[1] + 3.5, 0], { tone: 'gold', size: 'xs', alpha: end(23.2) }),
  lab('brk', 'cells are not tiles: context is computed', [MC[0], MC[1] + 3.15, 0], { tone: 'dim', size: 'xs', alpha: end(19.0) }),
].filter(Boolean));

// =============================================== new-geometry ==============================================================
const RC = [0, -1.84, 0]; const RR = 1.0; const ML = 0.9; const TILT = 30;
const tiltAt = (l) => TILT * win(l, 9.6, 11.4);
const endOf = (i) => { const a = (i * 30) * DEG; return [RC[0] + RR * Math.cos(a), RC[1], RC[2] + RR * Math.sin(a)]; };
const magnets = set('ng', (l) => {
  const out = [floor('ng-floor', { size: [13, 0.06, 7] }), { id: 'ng-board', kind: 'slab', material: 'stone', channel: 1, tint: '#1d1c21', pos: [0, -1.88, 0], size: [5.2, 0.04, 5.2], g: 120 }];
  for (let i = 0; i < 12; i += 1) {
    const e = endOf(i); const a = (i * 30 + tiltAt(l)) * DEG;
    out.push({ id: `ng-m${i}`, kind: 'bar', material: 'iron', channel: 2, tint: i % 2 ? '#a64a3a' : '#93a0ad', a: e, b: [e[0] + ML * Math.cos(a), e[1], e[2] + ML * Math.sin(a)], thick: 0.06, g: 30 });
  }
  out.push({ id: 'ng-dots', kind: 'spheres', material: 'gold', channel: 3, radius: 0.045, points: Array.from({ length: 12 }, (_, i) => [endOf(i)[0], endOf(i)[1] + 0.06, endOf(i)[2]]), g: 80 });
  // filings: a tight band through the ends while radial; frayed (wider, sparser) once tilted, by the support tuning(30, 40)
  const filings = (support, k) => ({ id: `ng-fil${k}`, kind: 'cloud', material: 'iron', body: false, g: 900, k: 0.9, from: k, to: k + 1, points: (j) => {
    const a = hash(j, 1) * Math.PI * 2; const spread = 0.04 + (1 - support) * 0.5; const r = RR + (hash(j, 2) - 0.5) * 2 * spread;
    return [RC[0] + r * Math.cos(a), RC[1] + 0.04, RC[2] + r * Math.sin(a)];
  } });
  out.push(filings(1, 1), filings(C.tuning(TILT, 40), 2));
  out.push({ id: 'ng-ring', kind: 'band', material: 'iron', channel: 1, path: ring([RC[0], RC[1] + 0.05, RC[2]], RR, 48, { flat: true }), closed: true, width: 0.06, twist: 0, g: 120, from: 1, to: 2 });
  return out;
}, (l, end) => {
  const t = tiltAt(l);
  return [
    lab('pts', 'a line as points: each free, no coherence', [0, -1.2, -2.6], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.6, 5.0) }),
    lab('tilt', `tilt ${f2(t)}° · support ${f2(C.tuning(t, 40))}`, [0, -1.2, -2.6], { tone: 'gold', size: 'sm', alpha: win(l, 5.6, 6.2, 27.2, 28) }),
    lab('ends', 'endpoints moved: 0.00', [2.2, -1.5, 1.6], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 27.2, 28) }),
    lab('brk', 'a magnet acts alone; grouping needs both sides', [0, -1.5, 2.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.6, 19.2, 27.2, 28) }),
  ];
});

// =============================================== fuzzy-sharp ===============================================================
const NAIL = [[-2.4, 0.3, 0.1], [2.4, 0.3, 0.1]];
const PATHS = [0.0, 0.42, -0.4]; // three candidate paths between the nails (offsets in y)
const fog = set('fs', (l) => {
  const out = [floor('fs-floor'), { id: 'fs-pane', kind: 'slab', material: 'glass', channel: 3, pos: [0, 0.3, -0.1], size: [6.4, 2.8, 0.05], g: 200, k: 0.4 }, ...easel('fs-ez', { x: [-3.2, 3.2], y: [-1.1, 1.7], z: -0.1, d: 0.05, floorY: FLOOR_TOP })];
  NAIL.forEach((p, i) => out.push({ id: `fs-nail${i}`, kind: 'bar', material: 'iron', channel: 2, a: [p[0], p[1] + 0.25, -0.04], b: [p[0], p[1] - 0.25, -0.04], thick: 0.06, g: 30 }));
  const band = (k, widths) => ({ id: `fs-fog${k}`, kind: 'cloud', material: 'smoke', body: false, g: 1200, k: 1.0, from: k, to: k + 1, points: (j) => {
    const p = Math.floor(hash(j, 5) * 3); const w = widths[p]; const u = hash(j, 1);
    return [-2.3 + 4.6 * u, 0.3 + PATHS[p] * Math.sin(Math.PI * u) + (hash(j, 2) - 0.5) * w, 0.05];
  } });
  const shares = CC.cycles;
  out.push(band(0, [0.9, 0.9, 0.9]), band(1, shares[1].map((s) => 0.9 * s / shares[1][0])), band(2, shares[2].map((s) => 0.5 * (s / shares[2][0]) ** 2)));
  out.push({ id: 'fs-frost', kind: 'slab', material: 'ice', channel: 1, pos: [0, 0.3, -0.05], size: [4.6, 0.04, 0.04], g: 160, from: 3 });
  return out;
}, (l, end) => [
  lab('al', `±5° of ±10°: ${f2(ALIGN.fuzzy1)} one, ${f2(ALIGN.fuzzy2)} two, sharp ${f2(ALIGN.sharp)}`, [0, 2.15, 0], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 13.6, 14.0) }),
  ...CC.cycles.map((c, k) => lab(`cy${k}`, `cycle ${k}: ${c.map((x) => f3(x)).join(' · ')}`, [0, 2.15 - 0.0, 0], { tone: k === 3 ? 'gold' : 'light', size: 'xs', alpha: win(l, 14.2 + 2.2 * k, 14.6 + 2.2 * k, 16.2 + 2.2 * k + (k === 3 ? 10 : 0), 16.4 + 2.2 * k + (k === 3 ? 10 : 0)) })),
  lab('rat', `leading ratio ${CC.ratios.map((x) => f2(x)).join(' → ')}: squared each cycle`, [0, -1.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.8, 19.4, 25.2, 26) }),
  lab('brk', 'cells compete, droplets do not · tens of ms', [0, 1.85, 0], { tone: 'dim', size: 'xs', alpha: end(22.8) }),
]);

// =============================================== invisible-groupings =======================================================
const LEO = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; const r = 1.0 + 0.35 * Math.sin(2 * a) + 0.15 * Math.cos(3 * a); return [-2.4 + 1.5 * r * Math.cos(a), -1.82, 0.2 + 0.8 * r * Math.sin(a)]; });
const AX = (k) => 0.9 + (k % 2) * 2.4; const AZ = (k) => -1.7 + Math.floor(k / 2) * 2.0; const ASC = 0.45;
const leopard = set('ig', (l) => {
  const out = [floor('ig-floor', { size: [13, 0.06, 7], tint: '#dfe6ee' })];
  out.push({ id: 'ig-spots', kind: 'spheres', material: 'stone', channel: 2, tint: '#2a2622', radius: 0.11, points: [...LEO, ...Array.from({ length: 14 }, (_, i) => [-4.6 + hash(i, 7) * 4.2, -1.82, -1.8 + hash(i, 8) * 3.8])], g: 200 });
  out.push({ id: 'ig-thread', kind: 'tubes', material: 'thread', channel: 3, tint: '#e9f7ff', paths: [[...LEO, LEO[0]].map(([x, y, z]) => [x, y + 0.06, z])], thick: 0.015, g: 120, from: 1 });
  // four 3 x 3 arrays on a stone table, linked where the proximity toy links them
  out.push({ id: 'ig-table', kind: 'slab', material: 'stone', channel: 1, tint: '#6a645c', pos: [2.1, -1.84, -0.1], size: [5.0, 0.06, 4.6], g: 120, from: 2 });
  ARRAYS.forEach((arr, k) => {
    const pts = arr.pts.map(([x, y]) => [AX(k) + (x - 1) * ASC, -1.76, AZ(k) + (y - 0.8) * ASC]);
    out.push({ id: `ig-obj${k}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#1f1c1a', radius: 0.07, points: pts, g: 70, from: 2 });
    out.push({ id: `ig-link${k}`, kind: 'tubes', material: 'thread', channel: 3, tint: '#e9f7ff', paths: arr.g.links.map(([i, j]) => [pts[i], pts[j]]), thick: 0.012, g: 90, from: 2 });
  });
  return out;
}, (l, end) => [
  lab('rec', 'recognised: a leopard · seen: only spots', [-2.4, -0.8, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 9.2, 9.6) }),
  lab('beck', 'Beck 1966: grouping by orientation, probably V2', [0, 0.6, -2.4], { tone: 'light', size: 'xs', alpha: win(l, 10.0, 10.6, 14.2, 14.6) }),
  lab('bsi', 'Beck et al. 1987: proximity rows, diagonals emerge', [0, 0.6, -2.4], { tone: 'light', size: 'xs', alpha: win(l, 14.8, 15.4, 19.0, 19.4) }),
  ...ARRAYS.map((a, k) => lab(`a${k}`, `${a.g.orientations.map((o) => ({ 0: 'horizontal', 45: 'diagonal', 90: 'vertical', 135: 'diagonal' })[o]).filter((x, i, xs) => xs.indexOf(x) === i).join(' + ')}`, [AX(k), -1.3, AZ(k) - 0.95], { tone: 'gold', size: 'xs', alpha: end(20.2 + 0.4 * k) })),
  lab('brk', 'threads drawn for us: real boundaries have no colour', [2.1, -1.3, 2.4], { tone: 'dim', size: 'xs', alpha: end(25.0) }),
]);

const SETS = Object.freeze({ 'complementary-streams': streams, 'special-purpose': mosaic, 'new-geometry': magnets, 'fuzzy-sharp': fog, 'invisible-groupings': leopard });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; on Wikipedia, blob (visual system) and Gestalt psychology (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Blob_(visual_system)',
  note: 'Our own words and drawings; the arrays, spacings and the face are ours. Alignment odds and the square-law loop come from js/core/cmrb/boundary.js, the proximity links and the tuning from c05-surface.js.',
});

/** Shares after k square-law cycles in closed form: s_i^(2^k) / Σ_j s_j^(2^k) (independent of ccLoop's iteration). */
const closedShares = (s, k) => { const p = 2 ** k; const t = s.reduce((acc, x) => acc + x ** p, 0); return s.map((x) => x ** p / t); };

export const PROOFS = Object.freeze({
  'c05d2.complementary-streams': P('The same stroke is read two ways: for 24 signed contrasts the boundary channel b = |s| cannot tell s from -s, while the surface channel (s+, s-) always can, and s+ - s- gives s back.',
    () => every(Array.from({ length: 24 }, (_, i) => (i - 11.5) / 6), (s) => {
      const a = C.polarity([s]); const b = C.polarity([-s]);
      if (a.pooled[0] !== b.pooled[0]) return 'the boundary channel saw the sign';
      if (s !== 0 && a.plus[0] === b.plus[0] && a.minus[0] === b.minus[0]) return 'the surface channel lost the sign';
      return Math.abs(a.plus[0] - a.minus[0] - s) < 1e-12 ? true : 'the sign is not recoverable';
    })),
  'c05d2.special-purpose': P('A tile\'s shade alone does not say what it is: for 20 quantizations and lightings of the face, some shade occurs both on an edge (a neighbour differs) and in an interior.',
    () => every(grid([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [1, 0.6]), ([Q, light]) => {
      for (let s = 0; s < Q; s += 1) { let e = false; let i = false; for (let y = 0; y < MY; y += 1) for (let x = 0; x < MX; x += 1) if (shadeOf(x, y, Q, light) === s) { if (isEdge(x, y, Q, light)) e = true; else i = true; } if (e && i) return true; }
      return 'every shade is only edge or only interior';
    })),
  'c05d2.new-geometry': P('Turning the magnets about their fixed ends moves no drawn endpoint, yet grouping weakens: for 20 tilts (0° to 57°) of two facing magnets, the bipole rope (c05-surface rope, AND of two tuned poles) holds exactly when the hand-solved condition 2(1 − t/40) > 1.5, that is t < 10°, is met, its pole support never rises with the tilt and is 0 from 40° on; a rope rule blind to tilt would hold at every tilt and is rejected.',
    () => { let prev = Infinity; return every([...Array.from({ length: 20 }, (_, i) => i * 3), 'control'], (t) => {
      if (t === 'control') return [0, 15, 30, 45].every((x) => C.rope({ left: 1, right: 1, tiltL: x, tiltR: x, band: Infinity }).holds) ? true : 'a tilt-blind rope failed to hold';
      for (let i = 0; i < 12; i += 1) { const e = endOf(i); if (Math.hypot(e[0] - (RC[0] + RR * Math.cos(i * 30 * DEG)), e[2] - (RC[2] + RR * Math.sin(i * 30 * DEG))) > 1e-12) return 'an endpoint moved'; }
      const r = C.rope({ left: 1, right: 1, tiltL: t, tiltR: t });
      if (r.holds !== (t < 10)) return `rope ${r.holds} at ${t}°`;
      if (r.poles[0] > prev + 1e-12) return 'support rose'; prev = r.poles[0];
      return t >= 40 ? (r.poles[0] === 0 ? true : 'support beyond the band') : true;
    }); }),
  'c05d2.fuzzy-sharp': P('The loop of cooperation and competition sharpens: for 20 starting share triples, every cycle of ccLoop equals the closed form s^(2^k)/Σ s^(2^k) computed straight from the start (to 1e-12), the leader\'s share grows every cycle, and the film\'s 0.400/0.350/0.250 reach the printed third cycle; a loop that only renormalises (no squaring) is rejected.',
    () => every([...grid([0.36, 0.4, 0.45, 0.5, 0.6], [[0.3, 0.2], [0.33, 0.25], [0.2, 0.1], [0.34, 0.3]]), 'control'], (c) => {
      if (c === 'control') { const flat = [0.4, 0.35, 0.25]; return Math.abs(flat[0] - closedShares(flat, 3)[0]) > 0.05 ? true : 'renormalising alone passed'; }
      const [a, [b, cc]] = c; const r = ccLoop([a, b, cc], 4);
      for (let k = 0; k < r.cycles.length; k += 1) {
        const want = closedShares([a, b, cc], k);
        if (want.some((w, i) => Math.abs(w - r.cycles[k][i]) > 1e-12)) return `cycle ${k} differs from the closed form`;
        if (k > 0 && !(r.cycles[k][0] > r.cycles[k - 1][0])) return 'the leader shrank';
      }
      return CC.cycles[3].every((x, i) => Math.abs(x - closedShares([0.4, 0.35, 0.25], 3)[i]) < 1e-12) ? true : 'the film\'s third cycle differs';
    })),
  'c05d2.invisible-groupings': P('Proximity links reproduce the published groupings from positions alone: for 20 layouts, wider columns give vertical links, wider rows horizontal, equal spacing both, and staggered rows with near-equal diagonals horizontal plus diagonal.',
    () => every(grid([[1.6, 0.8, 0, [90]], [0.8, 1.6, 0, [0]], [1, 1, 0, [0, 90]], [1.2, 1.0, 0.6, [0, 45, 135]], [2, 1, 0, [90]]], [0.5, 1, 1.5, 2]), ([[dx, dy, sh, want], scale]) => {
      const g = C.groupings(C.array3(dx * scale, dy * scale, sh * scale)).orientations;
      return JSON.stringify(g) === JSON.stringify(want) ? true : `got ${g}`;
    })),
});

export const CAST = Object.freeze([
  part('complementary cortical streams', 'river', 'water', 'complementary-streams', 'the LGN splitting into boundary and surface streams that rejoin at V4', 'one spring splitting into paired channels of clear water and silt that meet at an estuary',
    'c05d2.complementary-streams', 'In cortex the streams exchange signals along their length, boundaries feeding surfaces and surfaces feeding back.'),
  part('general-purpose multiplexing', 'mosaic', 'stone', 'special-purpose', 'cells whose meaning is fixed by the pattern across many cells', 'a stone mosaic that is a jumble through a keyhole and a face from afar',
    'c05d2.special-purpose', 'Cells are not static tiles: context is computed by interactions, not by an observer stepping back.'),
  part('emergent grouping', 'iron filings', 'iron', 'new-geometry', 'a coherent boundary that depends on the inducers\' orientations, not only their positions', 'iron filings banding through the ends of bar magnets and fraying when the magnets turn',
    'c05d2.new-geometry', 'A magnetic field would also act outward from a single magnet; perceptual grouping does not.'),
  part('fuzzy to sharp groupings', 'frost', 'ice', 'fuzzy-sharp', 'a coarse web of possible groupings chosen down to one by feedback', 'fog between two nails freezing into the single line with most support',
    'c05d2.fuzzy-sharp', 'The physics is condensation; the brain\'s choice is competition among cells, and droplets do not choose.'),
  part('invisible groupings', 'thread', 'thread', 'invisible-groupings', 'amodal boundaries joining spots into an outline that is recognised, not seen', 'pale threads tied between a leopard\'s spots on snow',
    'c05d2.invisible-groupings', 'The threads are drawn for us; the viewer\'s boundaries have no colour and are known only through the shape.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
