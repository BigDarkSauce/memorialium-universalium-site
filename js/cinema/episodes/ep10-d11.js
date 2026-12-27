/**
 * Episode 10, deep dive 11: "The atlas in your head" (plan s4.dv10; Chapter XII, sections D and E: ASUs, and how much
 * language and culture channel thought; docs/rebuild/geb-study/phase3/ch12.md §4-5). Branches from the scene "whole".
 *   asu    a wordless relief map; Figure fills in core cities and freeways, then the rest, inventing towns where memory
 *          runs out; Ground's atlas hovers above as a glass sheet and gold threads join the cities both hold: all of the
 *          core, some of the middle, almost none of the edge (30 seeded pairs of fillings). A symbol is not a point.
 *   tour   a brass car drives Ground's land reading Figure's atlas: freeways between core cities all work (45 of 45);
 *          a back road to an outer town ends where the land has no such town; on an unlike terrain nothing aligns.
 *   wells  one aquifer, three village wells: the chapter's pairs sorted by what they show (word frequency, culture), the
 *          shared world as the water; three 50-place atlases share their core and little else.
 * All toy models, computed (js/core/geb/atlas-cinema.js).
 */
import { country, fill, overlapByBand, freeways, path, drive, positionMatch } from '../../core/geb/atlas-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, relief, flat, live, VIEW, ease, lerp3, LAND_Y } from './ep10-parts.js';
import { stood, holdUp, corners, under, rod, phonedPlay } from './ep10-stand-d.js';

export const ANCHORS = Object.freeze({
  domain: 'Maps and wells',
  anchors: Object.freeze([
    Object.freeze({ noun: 'map', shares: 'places and roads drawn from what one knows' }),
    Object.freeze({ noun: 'compass', shares: 'finds the way by fixed reference points' }),
    Object.freeze({ noun: 'river', shares: 'a fixed feature every mapmaker must draw' }),
    Object.freeze({ noun: 'well', shares: 'draws one shared water through a local shaft' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const LAND = country(); const OTHER = country({ seed: 11, terrain: 'other' });
const HOME = [1.8, 1.0, 0.8];
const PAIRS = Array.from({ length: 30 }, (_, s) => [fill(LAND, 2 * s + 2, { home: HOME }), fill(LAND, 2 * s + 3, { home: HOME })]);
const OVER = PAIRS.map(([a, b]) => overlapByBand([a, b], LAND));
const mean = (k) => OVER.reduce((s, o) => s + o[k], 0) / OVER.length;
const pct = (x) => `${Math.round(100 * x)}%`;
const [A, B] = PAIRS[0];
const FREE = freeways(LAND); const CORE = LAND.cities.slice(0, 10);
const CORE_ROUTES = []; for (let i = 0; i < 10; i += 1) for (let j = i + 1; j < 10; j += 1) CORE_ROUTES.push(path(10, FREE, i, j));
const coreOk = (r, a, b) => r && r.every((k) => a.known.has(CORE[k].id) && b.known.has(CORE[k].id));
const OUTER = PAIRS.flatMap(([a, b]) => a.towns.map((t, k) => [t, k]).filter(([t]) => t.band === 'outer' || t.id === null).map(([, k]) => drive(a, b, 0, k)));
const OUTER_FAIL = OUTER.filter((d) => !d.ok).length / OUTER.length;
const UNLIKE = Array.from({ length: 20 }, (_, s) => positionMatch(CORE, country({ seed: 101 + s, terrain: 'other' }).cities.slice(0, 10)));
const TRIPLES = Array.from({ length: 20 }, (_, s) => [0, 1, 2].map((k) => fill(LAND, 300 + 3 * s + k, { home: [-1.6 + k * 1.6, 0.2, 0.7] })));
const SHARED3 = TRIPLES.map((t) => overlapByBand(t, LAND));
const mean3 = (k) => SHARED3.reduce((s, o) => s + o[k], 0) / SHARED3.length;

// ---- scene 1: filling in the atlas ------------------------------------------------------------------------------------
const R = { core: 0.15, middle: 0.1, outer: 0.075 };
const SHEET = 0.95; // Ground's glass sheet, this far above the land
const roadPaths = (towns, edges, y) => edges.map(([i, j]) => [flat(towns[i].x, towns[i].z, y + 0.03), flat(towns[j].x, towns[j].z, y + 0.03)]);
const balls = (towns, band, y) => towns.filter((t) => t.band === band && t.id !== null).map((t) => flat(t.x, t.z, y + 0.06));
const asuSet = {
  layout: () => {
    const coreTowns = A.towns.filter((t) => t.band === 'core');
    const rest = A.towns.filter((t) => t.band !== 'core');
    const restIdx = A.roads.filter(([i, j]) => A.towns[i].band !== 'core' || A.towns[j].band !== 'core');
    const shared = A.towns.filter((t) => t.id !== null && B.known.has(t.id));
    const bT = B.towns;
    return [
      ...relief('a', 'home', { to: 5 }),
      { id: 'core', kind: 'spheres', material: 'gold', channel: 3, radius: R.core, points: coreTowns.map((t) => flat(t.x, t.z, LAND_Y + 0.08)), g: 220, from: 1, to: 5 },
      { id: 'free', kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.035, paths: FREE.map(([i, j]) => [flat(CORE[i].x, CORE[i].z, LAND_Y + 0.04), flat(CORE[j].x, CORE[j].z, LAND_Y + 0.04)]), g: 260, from: 1, to: 5 },
      { id: 'mid', kind: 'spheres', material: 'gold', channel: 3, radius: R.middle, points: balls(rest, 'middle', LAND_Y), g: 160, from: 2, to: 5 },
      { id: 'out', kind: 'spheres', material: 'gold', channel: 3, radius: R.outer, points: balls(rest, 'outer', LAND_Y), g: 80, from: 2, to: 5 },
      { id: 'inv', kind: 'spheres', material: 'glass', tint: '#e8743c', channel: 3, radius: 0.085, points: A.invented.map((t) => flat(t.x, t.z, LAND_Y + 0.05)), g: 120, from: 2, to: 5 },
      { id: 'back', kind: 'tubes', material: 'chalk', channel: 2, straight: true, thick: 0.02, paths: roadPaths(A.towns, restIdx, LAND_Y), g: 200, from: 2, to: 5 },
      { id: 'sheet', kind: 'slab', material: 'glass', channel: 1, pos: [0, LAND_Y + SHEET, 0], size: [7.6, 0.04, 4.2], g: 260, from: 3, to: 5, alpha: 0.45 },
      { id: 'bTowns', kind: 'spheres', material: 'ice', channel: 3, radius: 0.09, points: bT.map((t) => flat(t.x, t.z, LAND_Y + SHEET + 0.06)), g: 200, from: 3, to: 5 },
      { id: 'links', kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.012, paths: shared.map((t) => [flat(t.x, t.z, LAND_Y + 0.1), flat(t.x, t.z, LAND_Y + SHEET)]), g: 180, from: 3, to: 5 },
      { id: 'spread', kind: 'cloud', material: 'light', body: false, g: 500, from: 4, points: (j, n) => { const a = j * 2.399; const r = 0.15 + 0.9 * Math.sqrt(j / n); return flat(CORE[0].x + r * Math.cos(a), CORE[0].z + 0.6 * r * Math.sin(a), LAND_Y + 0.12 + 0.3 * ((j * 0.37) % 1)); } },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'given', text: 'given: rivers, lakes, a ridge; not one word', at: [0, 1.4, 0], tone: 'light', alpha: L(1.0, 6.8) },
      { id: 'big', text: 'big cities and freeways first', at: [0, 1.4, 0], tone: 'gold', alpha: L(7.6, 12.8) },
      { id: 'inv', text: `then some real towns (gold) and ${A.invented.length} invented ones (copper glass) in the local flavour`, at: [0, 1.4, 0], tone: 'gold', alpha: L(13.6, 19.8) },
      { id: 'b', text: 'Ground\'s atlas on glass above; brass threads join the cities both hold', at: [0, 1.6, 0], tone: 'light', alpha: L(20.6, 33.4) },
      { id: 'ov', text: `shared, 30 pairs: core ${pct(mean('core'))} · middle ${pct(mean('middle'))} · edge ${pct(mean('outer'))}`, at: [0, 1.15, 0], tone: 'gold', size: 'md', alpha: L(22.4, 27.4) },
      { id: 'pt', text: 'model only: a symbol is spread out and active, not a dot on a map', at: [0, 1.15, 0], tone: 'light', alpha: end(27.6) },
    ];
  },
};

// ---- scene 2: the tour -------------------------------------------------------------------------------------------------
const TOUR = CORE_ROUTES.reduce((a, b) => (b.length > a.length ? b : a)).map((k) => flat(CORE[k].x, CORE[k].z, LAND_Y + 0.12));
const BACK = (() => {
  // Figure's back road: from the last freeway stop to a town of Figure's atlas that Ground's land lacks.
  const end = TOUR.at(-1); const ia = A.towns.findIndex((t) => Math.abs(t.x - end[0]) < 1e-9 && Math.abs(t.z - end[2]) < 1e-9);
  let best = null;
  A.towns.forEach((t, k) => { if (t.id === null || !B.known.has(t.id)) { const p = path(A.towns.length, A.roads, ia, k); if (p && p.length >= 3 && (!best || p.length < best.length)) best = p; } });
  return (best ?? [ia]).map((k) => flat(A.towns[k].x, A.towns[k].z, LAND_Y + 0.12));
})();
const along = (pts, u) => {
  const L = [0]; for (let i = 1; i < pts.length; i += 1) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const want = Math.min(1, Math.max(0, u)) * L.at(-1); let i = 1; while (i < L.length - 1 && L[i] < want) i += 1;
  return lerp3(pts[i - 1], pts[i], (want - L[i - 1]) / Math.max(1e-9, L[i] - L[i - 1]));
};
const carAt = (local) => (local < 13.5 ? along(TOUR, ease((local - 3.6) / 8.5)) : along(BACK, ease((local - 14.6) / 6.0)));
const car = (pos, rest) => [
  { id: 'car', kind: 'slab', material: 'brass', channel: 2, pos: [pos[0], pos[1] + 0.07, pos[2]], size: [0.34, 0.12, 0.2], g: 60, ...rest },
  { id: 'cab', kind: 'slab', material: 'glass', channel: 2, pos: [pos[0] - 0.02, pos[1] + 0.17, pos[2]], size: [0.18, 0.09, 0.16], g: 30, ...rest },
];
const tourSet = {
  layout: (local) => [
    ...relief('t', 'home', { to: 2 }),
    { id: 'land', kind: 'spheres', material: 'ice', channel: 3, radius: 0.09, points: B.towns.map((t) => flat(t.x, t.z, LAND_Y + 0.06)), g: 200, to: 2 },
    { id: 'roads', kind: 'tubes', material: 'chalk', channel: 2, straight: true, thick: 0.018, paths: roadPaths(B.towns, B.roads, LAND_Y), g: 200, to: 2 },
    { id: 'free', kind: 'tubes', material: 'brass', channel: 2, straight: true, thick: 0.035, paths: FREE.map(([i, j]) => [flat(CORE[i].x, CORE[i].z, LAND_Y + 0.05), flat(CORE[j].x, CORE[j].z, LAND_Y + 0.05)]), g: 240, to: 2 },
    { id: 'atlas', kind: 'tubes', material: 'thread', tint: '#e0503a', channel: 2, straight: true, thick: 0.03, paths: [BACK.map((p) => [p[0], p[1] - 0.07, p[2]])], g: 120, from: 1, to: 2 },
    { id: 'ghost', kind: 'cloud', material: 'ember', body: false, g: 260, from: 1, to: 2, points: (j, n) => { const e = BACK.at(-1); const a = j * 2.399; const r = 0.22 * Math.sqrt(j / n); return [e[0] + r * Math.cos(a), e[1] + 0.25 + 0.5 * (j / n), e[2] + r * Math.sin(a)]; } },
    ...car(carAt(local), { to: 2 }),
    ...relief('o', 'other', { from: 2 }),
    { id: 'oCities', kind: 'spheres', material: 'ice', channel: 3, radius: 0.13, points: OTHER.cities.slice(0, 10).map((c) => flat(c.x, c.z, LAND_Y + 0.08)), g: 160, from: 2 },
    { id: 'aCore', kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: CORE.map((c) => flat(c.x, c.z, LAND_Y + 0.7)), g: 160, from: 2 },
  ],
  labels: (local, end) => {
    const L = live(local); const ok = CORE_ROUTES.filter((r) => coreOk(r, A, B)).length;
    return [
      { id: 'ok', text: `freeways: ${ok} of ${CORE_ROUTES.length} routes between the 10 core cities work in both`, at: [0, 1.3, 0], tone: 'gold', alpha: L(5.0, 13.6) },
      { id: 'back', text: 'Figure\'s atlas (red thread) names a town; Ground\'s land has none there', at: [0, 1.3, 0], tone: 'ember', alpha: L(16.0, 23.4) },
      { id: 'fail', text: `trips to edge or invented towns that fail, 30 pairs: ${pct(OUTER_FAIL)}`, at: [0, 0.8, 0], tone: 'light', alpha: L(17.6, 23.4) },
      { id: 'where', text: 'a stranger\'s town is placed by its nearest shared big city', at: [0, -2.0, 1.5], tone: 'dim', alpha: L(18.8, 23.4) },
      { id: 'fr', text: `unlike terrain: core cities that land near one of the other's, 20 maps: at most ${Math.max(...UNLIKE)} of 10, by chance`, at: [0, 1.4, 0], tone: 'light', alpha: end(24.6) },
    ];
  },
};

// ---- scene 3: one aquifer, three wells --------------------------------------------------------------------------------
const WX = [-2.6, 0, 2.6]; const TINT = ['#e9e4d6', '#c98a5e', '#9fc7a0'];
const COLS = [['language', 'fetch/get', 'quite/very'], ['culture', 'chaise/fauteuil', 'pickup/truck'], ['world', 'gravity', 'faces, rain']];
const wellsSet = {
  layout: () => [
    { id: 'aquifer', kind: 'water', material: 'water', channel: 1, pos: [0, -1.55, 0], radius: 4.4, g: 420, to: 2 },
    ...WX.flatMap((x, k) => [
      { id: `well${k}`, kind: 'disc', material: 'stone', channel: 2, pos: [x, -0.75, 0], radius: 0.5, thick: 0.55, rot: [Math.PI / 2, 0, 0], g: 200, to: 1 },
      { id: `shaft${k}`, kind: 'bar', material: 'glass', channel: 2, a: [x, -1.03, 0], b: [x, -1.55, 0], thick: 0.16, g: 60, to: 1 },
      { id: `cup${k}`, kind: 'bar', material: 'glass', tint: TINT[k], channel: 3, a: [x + 0.75, -1.0, 0.35], b: [x + 0.75, -0.55, 0.35], thick: 0.13, g: 60, to: 1 },
      ...plate(`v${k}`, ['English', 'French', 'Hebrew'][k], [x, 0.0, 0], { height: 0.3, to: 1 }),
    ]),
    ...COLS.flatMap((c, k) => plate(`c${k}`, `${c[0]}: ${c[1]}, ${c[2]}`, [0, 1.5 - k * 0.95, 0], { height: 0.3, slab: k === 2 ? 'stone' : 'iron', from: 1, to: 2 })),
    ...['core', 'middle', 'outer'].map((b, k) => ({ id: `rod${k}`, kind: 'bar', material: 'brass', channel: 2, a: [-1.6 + k * 1.6, -0.8, 0], b: [-1.6 + k * 1.6, -0.8 + 1.7 * mean3(b) + 0.03, 0], thick: 0.16, g: 120, from: 2 })),
    { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.92, 0], size: [5.2, 0.2, 1.2], g: 240, from: 2 },
    ...['core', 'middle', 'edge'].flatMap((b, k) => plate(`b${k}`, b, [-1.6 + k * 1.6, -1.35, 0.65], { height: 0.28, slab: 'stone', from: 2 })),
  ],
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'aq', text: 'one aquifer: the shared world; the minerals: each culture; the shaft: the language', at: [0, 1.0, 0], tone: 'light', alpha: L(1.0, 9.6) },
      { id: 'heb', text: 'fluent modern Hebrew draws on the Hebrew Bible\'s phrases', at: [0, -2.15, 0.8], tone: 'dim', alpha: L(5.0, 9.6) },
      { id: 'srt', text: 'learners overuse once-common words; vocabulary follows what matters to people', at: [0, 2.3, 0], tone: 'light', alpha: L(11.0, 19.6) },
      { id: 'sh', text: `held by all three of three atlases, 20 triples: core ${pct(mean3('core'))} · middle ${pct(mean3('middle'))} · edge ${pct(mean3('outer'))}`, at: [0, 2.15, 0], tone: 'gold', size: 'md', alpha: L(20.6, 29.4) },
      { id: 'brk', text: 'the chapter rejects strong shaping by language but does not test it; later studies find modest effects (Russian blues)', at: [0, 1.35, 0], tone: 'dim', alpha: end(24.2) },
    ];
  },
};

// What holds it all up (ep10-stand-d.js): thin iron rods under each land, base, well, cup and plate, on the channel of what they hold.
const WELL_TOP = -0.75 + 0.55 / 2;
const asuStood = stood(asuSet, (ps) => holdUp(ps, { aland: (p) => corners('asu-land', p) }));
const tourStood = stood(tourSet, (ps) => holdUp(ps, {
  tland: (p) => corners('tour-land', p),
  oland: (p) => corners('tour-other', p),
  aCore: () => 'Figure\'s core cities held over the unlike land to compare positions: a diagram',
}));
const wellsStood = stood(wellsSet, (ps) => holdUp(ps, {
  ...Object.fromEntries(WX.flatMap((x, k) => [
    [`well${k}`, (p) => under(`wells-well${k}`, p, { spread: 0.32 })],
    [`cup${k}`, (p) => [rod(`wells-cup${k}-pin`, [x + 0.75, -0.7, 0.35 - 0.155], p)]],
    [`v${k}-plate`, (p) => under(`wells-v${k}`, p, { spread: 0.18, floorY: WELL_TOP })],
  ])),
  ...Object.fromEntries([0, 1, 2].flatMap((k) => [
    [`c${k}-plate`, (p) => under(`wells-c${k}`, p, { back: true })],
    [`b${k}-plate`, (p) => under(`wells-b${k}`, p)],
  ])),
  base: (p) => corners('wells-base', p),
}));
const SETS = { asu: asuStood, tour: tourStood, wells: wellsStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  asu: [[0, [0.02, -0.02, -0.7], 8.6], [7.6, [0.07, -1.12, 0.27], 8.6]],
  tour: [[0, [0.17, -0.17, -0.7], 8.12], [5.8, [0.39, -1.13, 0.19], 7.82], [20.4, [0.03, -1.12, 0.31], 8.16]],
  wells: [[0, [0.06, 0.38, -0.35], 8.37], [6.2, [0, -1.26, 0.18], 7.67], [11.4, [0, -0.77, 0.09], 7.9], [21.2, [-0.02, 0.55, 0], 7.06], [26.2, [0.07, -0.64, 0.03], 7.01]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d11',
  title: 'The atlas in your head',
  scenes: [
    { id: 'asu', dur: 34, title: 'A self-made atlas',
      beats: [
        { at: 0.4, say: 'An atlas with rivers, lakes and mountains, but not one word.' },
        { at: 6.8, say: 'Fill it from memory: the big cities and freeways first.' },
        { at: 12.8, say: 'Where knowledge runs out, invent towns in the local flavour.' },
        { at: 19.8, say: 'Ground fills one too. Both hold every core city.' },
        { at: 24.6, say: 'Toward the edge they share less and less: centrality decides.' },
        { at: 29.0, say: 'Cities are symbols, roads are paths; a symbol is no dot.' },
      ],
      camera: [VIEW(0, [0, 4.4, 6.4], [0, -0.9, 0], 8.2), VIEW(19, [0.3, 4.0, 6.8], [0, -0.6, 0], 8.2), VIEW(34, [-0.3, 3.6, 7.0], [0, -0.5, 0], 8.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 7.0, dur: 2.2, lift: 0.4, stagger: 0.3 }, { at: 13.0, dur: 2.4, lift: 0.4, stagger: 0.4 }, { at: 20.0, dur: 2.4, lift: 0.5, stagger: 0.4 }, { at: 27.0, dur: 1.8, lift: 0.3, stagger: 0.3 }] },
    { id: 'tour', dur: 32, title: 'Driving the other atlas',
      beats: [
        { at: 0.4, say: 'Ground\'s land is real now. Figure drives it with Figure\'s atlas.' },
        { at: 5.0, say: 'On the freeways all goes well: every core route works.' },
        { at: 10.6, say: 'Talk about big shared things runs smoothly between two minds.' },
        { at: 14.6, say: 'A back road to a small town ends somewhere else.' },
        { at: 19.6, say: 'Private byways mislead; place them by shared big cities.' },
        { at: 24.6, say: 'Give one a blank France, the other Germany: nothing aligns.' },
      ],
      camera: [VIEW(0, [0, 4.6, 6.0], [0, -0.9, 0], 8.2), VIEW(14, [0.8, 3.6, 5.6], [0.5, -0.9, 0], 7.6), VIEW(24, [0, 4.2, 6.6], [0, -0.6, 0], 8.2), VIEW(32, [-0.3, 4.0, 6.8], [0, -0.5, 0], 8.2)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 14.2, dur: 1.6, lift: 0.3, stagger: 0.3 }, { at: 24.2, dur: 2.6, lift: 0.6, stagger: 0.4 }] },
    { id: 'wells', dur: 30, title: 'One aquifer, three wells',
      beats: [
        { at: 0.4, say: 'Three villages draw one aquifer; each glass tastes of its minerals.' },
        { at: 5.4, say: 'Fluency is more than words: it is a whole culture.' },
        { at: 10.6, say: 'Fetch for get, quite for very: right meaning, odd frequency.' },
        { at: 15.0, say: 'Chaise and fauteuil, pickup and truck: culture, not grammar, sorts them.' },
        { at: 20.4, say: 'One world forces one core; agreement thins in the details.' },
        { at: 25.4, say: 'Language tunes the edges; whether more, the chapter leaves untested.' },
      ],
      camera: [VIEW(0, [-0.3, 3.9, 6.9], [0, -0.5, 0], 8.3), VIEW(5, [0, 1.6, 8.6], [0, -0.6, 0], 8.4), VIEW(11, [0, 0.9, 8.4], [0, 0.4, 0], 7.2), VIEW(30, [0.4, 0.6, 8.4], [0, 0.1, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 10.4, dur: 2.2, lift: 0.5, stagger: 0.4 }, { at: 20.2, dur: 2.2, lift: 0.5, stagger: 0.4 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('one person\'s symbol network', 'map', 'stone', 'asu', 'cities as symbols, roads as triggering paths, filled in from memory', 'a wordless relief map filled with cities and roads, some invented', 'atlas.overlap',
    'a symbol is spread out and active, not a point; a thought is not a drive on fixed roads'),
  part('understanding another in one\'s own terms', 'compass', 'brass', 'tour', 'talking with someone using one\'s own network', 'a brass car driving Ground\'s land by Figure\'s atlas', 'atlas.routes',
    'two people can talk about the misreading; a car cannot ask the locals what they mean'),
  part('the shared external world', 'river', 'glass', 'tour', 'the facts of the world that force the same core symbols', 'rivers and a ridge every mapmaker is given', 'atlas.terrain',
    'the world is always met through a culture, so even the geology is partly drawn by the mapmakers'),
  part('language and culture over a shared world', 'well', 'stone', 'wells', 'a language and culture drawing on one world', 'village wells on one aquifer, each glass tinted by local minerals', 'atlas.core3',
    'tasting is passive, fluency is a skill used in time; and the chapter does not test strong shaping by language'),
]);

export const PROOFS = Object.freeze({
  'atlas.overlap': P('in each of 30 seeded pairs of hand-filled atlases, both hold every core city, and the shared share falls from core to middle to edge', () => {
    let cases = 0; for (const o of OVER) { cases += 1; if (!(o.core === 1 && o.core > o.middle && o.middle > o.outer)) return fail(cases, JSON.stringify(o)); }
    return { ok: true, cases };
  }),
  'atlas.routes': P('all 45 freeway routes between the 10 core cities use only cities both atlases hold, in every one of 30 pairs; more than half of the trips to edge or invented towns fail', () => {
    let cases = 0;
    for (const [a, b] of PAIRS) for (const r of CORE_ROUTES) { cases += 1; if (!coreOk(r, a, b)) return fail(cases, 'core'); }
    return OUTER_FAIL > 0.5 ? { ok: true, cases } : fail(cases, `${OUTER_FAIL}`);
  }),
  'atlas.terrain': P('on the same terrain all 10 core cities of two atlases coincide; on 20 unlike terrains at most 3 of 10 land near one by chance', () => {
    let cases = 0; for (const m of UNLIKE) { cases += 1; if (m > 3) return fail(cases, `${m}`); }
    return positionMatch(CORE, CORE) === 10 ? { ok: true, cases } : fail(cases, 'same');
  }),
  'atlas.core3': P('in 20 seeded triples of atlases with different homes, all three hold the whole core, and share less of the middle and least of the edge', () => {
    let cases = 0; for (const o of SHARED3) { cases += 1; if (!(o.core === 1 && o.middle < 1 && o.outer <= o.middle)) return fail(cases, JSON.stringify(o)); }
    return { ok: true, cases };
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Linguistic relativity, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Linguistic_relativity',
  note: 'Captions are original. The country, the atlases, the routes and the overlaps are a seeded toy model (js/core/geb/atlas-cinema.js), not data about real minds.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
