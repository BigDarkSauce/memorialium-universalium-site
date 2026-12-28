/**
 * Episode 10, deep dive 15: "Two minds, two webs" (plan s4.dv9; Chapter XII, sections A to C: mapping minds, comparing
 * semantic networks, Jabberwocky; docs/rebuild/geb-study/phase3/ch12.md §1-3). Branches from the scene "state".
 *   webs      two dewy webs of one species: no map of six junctions onto six keeps every thread (720 tried), yet hub,
 *             radii and spiral match in kind.
 *   villon    a line carved in 1461 travels five centuries to a reader: of two 40-symbol webs, many nodes and fewer links
 *             are shared; no number says how much of a poem arrived.
 *   ant-hawk  an ant counts threads at each junction, a hawk sees only outlines: over 25 webs their verdicts on which
 *             are alike disagree on many pairs.
 *   same-node three ponds (English, French, German) and a tray of pebbles: which word wakes slithy's neighbourhood? Real
 *             words have one clear partner, invented ones several near ties; a present-tense stone stirs a whole pond.
 */
import { rng } from '../../core/geb/atlas-cinema.js';
import { automorphisms } from '../../core/geb/lift-cinema.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { stood, legs, stems, rod, floated, phonedPlay } from './ep10-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Webs and ponds',
  anchors: Object.freeze([
    Object.freeze({ noun: 'spider web', shares: 'a species\' style without two alike thread for thread' }),
    Object.freeze({ noun: 'dew', shares: 'beads that mark where threads meet' }),
    Object.freeze({ noun: 'silhouette', shares: 'the whole outline with none of the detail' }),
    Object.freeze({ noun: 'pebble', shares: 'stirs the water near where it lands' }),
    Object.freeze({ noun: 'parchment', shares: 'carries a poem across centuries' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
/** Is there a bijection of n nodes keeping every link of A as a link of B (A and B with as many links)? Tries all n!. */
export function isoCount(n, A, B) {
  if (A.length !== B.length) return { count: 0, tried: 0, all: factorial(n) };
  const has = new Set(B.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)); let count = 0; let tried = 0; const p = [...Array(n).keys()];
  const rec = (k) => { if (k === n) { tried += 1; if (A.every(([a, b]) => has.has(`${Math.min(p[a], p[b])}-${Math.max(p[a], p[b])}`))) count += 1; return; } for (let i = k; i < n; i += 1) { [p[k], p[i]] = [p[i], p[k]]; rec(k + 1); [p[k], p[i]] = [p[i], p[k]]; } };
  rec(0); return { count, tried, all: tried };
}
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
// Six junctions from each web, with the threads between them (same count, different arrangement).
const SIX_A = Object.freeze([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3]]);
const SIX_B = Object.freeze([[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3]]);
const ISO = isoCount(6, SIX_A, SIX_B);
const COARSE = Object.freeze([['hub', 'radius'], ['radius', 'spiral'], ['spiral', 'frame'], ['radius', 'frame']]);

/** A web: radii from a hub, a spiral crossing them; jitter makes no two alike. */
function web(seed, { radii, turns, cx, cy, size = 1.25, squash = 1 }) {
  const r = rng(seed); const ang = Array.from({ length: radii }, (_, i) => (i / radii) * Math.PI * 2 + (r() - 0.5) * 0.25);
  const len = ang.map(() => size * (0.85 + 0.3 * r()));
  const radiusPaths = ang.map((a, i) => [[cx, cy, 0], [cx + len[i] * Math.cos(a), cy + squash * len[i] * Math.sin(a), 0]]);
  const spiral = []; const steps = radii * turns;
  for (let k = 0; k <= steps; k += 1) { const i = k % radii; const t = 0.18 + (0.8 * k) / steps; spiral.push([cx + t * len[i] * Math.cos(ang[i]), cy + squash * t * len[i] * Math.sin(ang[i]), 0]); }
  const dew = spiral.filter((_, k) => k % 2 === 0);
  // local and global statistics: mean threads per junction; outline ratio (height / width of the frame)
  const xs = radiusPaths.map((p) => p[1][0]); const ys = radiusPaths.map((p) => p[1][1]);
  const meanDegree = (2 * (radii + steps)) / (1 + steps + radii);
  return { radiusPaths, spiral, dew, meanDegree, outline: (Math.max(...ys) - Math.min(...ys)) / (Math.max(...xs) - Math.min(...xs)) };
}
const WEB_A = web(3, { radii: 9, turns: 4, cx: -1.9, cy: 0.4 }); const WEB_B = web(8, { radii: 11, turns: 5, cx: 1.9, cy: 0.4 });
const WEBS = Array.from({ length: 25 }, (_, k) => { const r = rng(100 + k); return web(200 + k, { radii: 6 + Math.floor(r() * 8), turns: 2 + Math.floor(r() * 5), cx: 0, cy: 0, size: 0.5, squash: 0.6 + 0.8 * r() }); });
let DISCORD = 0; let PAIRS = 0;
for (let i = 0; i < 25; i += 1) for (let j = i + 1; j < 25; j += 1) { PAIRS += 1; const a = Math.sign(WEBS[i].meanDegree - WEBS[j].meanDegree); const b = Math.sign(WEBS[i].outline - WEBS[j].outline); if (a * b < 0) DISCORD += 1; }

// Villon: a writer's and a reader's 40-symbol webs (the reader's drawn from the writer's with losses and additions).
const WRITER = (() => { const r = rng(1461); const e = []; for (let i = 0; i < 40; i += 1) for (let j = i + 1; j < 40; j += 1) if (r() < 0.09) e.push([i, j]); return e; })();
const READER_NODES = (() => { const r = rng(1999); return new Set([...Array(40).keys()].filter(() => r() < 0.75)); })();
const READER = (() => { const r = rng(2001); return WRITER.filter(([a, b]) => READER_NODES.has(a) && READER_NODES.has(b) && r() < 0.6); })();
const SHARED_NODES = READER_NODES.size; const SHARED_LINKS = READER.length;

// Jabberwocky: neighbourhoods as English glosses (our guesses, not measurements).
const SLITHY = Object.freeze(['slimy', 'slither', 'slippery', 'lithe', 'sly']);
export const CANDIDATES = Object.freeze({
  lubricilleux: ['slippery', 'slimy', 'oily', 'lubricious', 'learned'],
  huilasse: ['oily', 'slimy', 'slippery', 'greasy', 'lithe'],
  glissant: ['slippery', 'sliding', 'smooth'],
  visqueux: ['slimy', 'sticky', 'viscous'],
  souple: ['lithe', 'supple', 'bendy'],
  rusé: ['sly', 'cunning', 'crafty'],
});
const jac = (a, b) => { const A = new Set(a); const B = new Set(b); const i = [...A].filter((x) => B.has(x)).length; return i / (A.size + B.size - i); };
const SCORE = Object.fromEntries(Object.entries(CANDIDATES).map(([w, s]) => [w, jac(SLITHY, s)]));
const ORDINARY = Object.freeze({ slippery: 'glissant', slimy: 'visqueux', lithe: 'souple', sly: 'rusé' });
const bestFor = (word) => { const sc = Object.entries(CANDIDATES).map(([w, s]) => [w, s.includes(word) ? 1 / s.length : 0]).sort((a, b) => b[1] - a[1]); return sc; };

// ---- scene 1: two webs --------------------------------------------------------------------------------------------------
const SIXPOS = (cx) => Array.from({ length: 6 }, (_, i) => [cx + 0.75 * Math.cos((i / 6) * Math.PI * 2 + 0.5), -1.25 + 0.45 * Math.sin((i / 6) * Math.PI * 2 + 0.5), 0.4]);
const websSet = {
  layout: () => {
    const draw = (W, p) => [
      { id: `${p}r`, kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.008, paths: W.radiusPaths, g: 260 },
      { id: `${p}s`, kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.006, paths: [W.spiral], g: 300 },
      { id: `${p}d`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.035, points: W.dew, g: 200 },
    ];
    const six = (E, cx, p) => [
      { id: `${p}6`, kind: 'spheres', material: 'glass', tint: '#cfe8ff', channel: 3, radius: 0.08, points: SIXPOS(cx), g: 80, from: 1 },
      { id: `${p}6e`, kind: 'tubes', material: 'thread', tint: '#e8c46a', channel: 2, straight: true, thick: 0.014, paths: E.map(([a, b]) => [SIXPOS(cx)[a], SIXPOS(cx)[b]]), g: 120, from: 1 },
    ];
    return [
      ...draw(WEB_A, 'a'), ...draw(WEB_B, 'b'),
      ...six(SIX_A, -1.9, 'a'), ...six(SIX_B, 1.9, 'b'),
      ...plate('co', 'hub · radii · spiral · frame', [0, 2.2, 0], { height: 0.26, slab: 'stone', from: 2 }),
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'n', text: 'neurons: no map. anatomy: yes, trivially. symbols and their links: the real question', at: [0, 2.3, 0], tone: 'light', alpha: L(1.0, 10.0) },
      { id: 'i', text: `six junctions each, seven threads each: of ${ISO.tried} maps, ${ISO.count} keep every thread`, at: [0, -2.15, 0.4], tone: 'gold', alpha: L(11.0, 29.4) },
      { id: 'c', text: 'coarser: the same parts in kind, linked the same way: a functional match', at: [0, 1.75, 0], fixed: true, tone: 'gold', alpha: end(20.0) },
      { id: 'b', text: 'webs match by instinct; minds, if at all, by a shared world', at: [0, 1.35, 0], tone: 'dim', alpha: end(23.4) },
    ];
  },
};

// ---- scene 2: Villon -------------------------------------------------------------------------------------------------------
const NODE = (i) => { const a = (i / 40) * Math.PI * 2; return [1.6 + 1.25 * Math.cos(a), 0.15 + 1.25 * Math.sin(a), 0]; };
const villonSet = {
  layout: (local) => {
    const u = ease((local - 3.0) / 7.0); const year = Math.round(1461 + u * (2026 - 1461));
    const slab = lerp3([-3.4, -0.4, 0], [-1.3, -0.4, 0], u);
    return [
      { id: 'time', kind: 'bar', material: 'brass', channel: 2, a: [-3.6, -1.35, 0], b: [-0.4, -1.35, 0], thick: 0.03, g: 80 },
      ...[0, 1, 2, 3, 4, 5].map((k) => ({ id: `tk${k}`, kind: 'bar', material: 'brass', channel: 2, a: [-3.4 + k * 0.42, -1.32, 0], b: [-3.4 + k * 0.42, -1.15, 0], thick: 0.02, g: 10 })),
      { id: 'stone', kind: 'slab', material: 'stone', channel: 2, pos: slab, size: [1.5, 1.0, 0.16], grains: false },
      { id: 'year', kind: 'text', text: `${year}`, pos: [slab[0], slab[1] + 0.15, 0.24], height: 0.3, font: 'mono', material: 'gold', channel: 3, grains: false },
      { id: 'who', kind: 'text', text: 'Villon', pos: [slab[0], slab[1] - 0.25, 0.24], height: 0.22, font: 'mono', material: 'chalk', channel: 3, grains: false },
      { id: 'links', kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.006, paths: WRITER.map(([a, b]) => [NODE(a), NODE(b)]), g: 200, to: 1 },
      { id: 'lit', kind: 'tubes', material: 'thread', tint: '#f0c060', channel: 2, straight: true, thick: 0.014, paths: READER.map(([a, b]) => [NODE(a), NODE(b)]), g: 200, from: 1 },
      { id: 'dark', kind: 'tubes', material: 'thread', tint: '#3a3a4a', channel: 2, straight: true, thick: 0.006, paths: WRITER.filter((e) => !READER.includes(e)).map(([a, b]) => [NODE(a), NODE(b)]), g: 100, from: 1 },
      { id: 'on', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, points: [...READER_NODES].map(NODE), g: 120, from: 1 },
      { id: 'off', kind: 'spheres', material: 'stone', channel: 3, radius: 0.05, points: [...Array(40).keys()].filter((i) => !READER_NODES.has(i)).map(NODE), g: 60, from: 1 },
      { id: 'all', kind: 'spheres', material: 'glass', channel: 3, radius: 0.05, points: [...Array(40).keys()].map(NODE), g: 120, to: 1 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'v', text: 'written in prison, under sentence; read five centuries on, in translation', at: [0, 1.85, 0], tone: 'light', alpha: L(1.0, 10.6) },
      { id: 's', text: `the reader's web: ${SHARED_NODES} of 40 symbols shared, ${SHARED_LINKS} of ${WRITER.length} links (a seeded model)`, at: [0, 1.85, 0], tone: 'gold', alpha: L(11.6, 21.4) },
      { id: 'b', text: 'no number measures how much of a poem arrived', at: [0, -1.95, 0.4], tone: 'dim', alpha: end(15.0) },
    ];
  },
};

// ---- scene 3: the ant and the hawk -------------------------------------------------------------------------------------
const ROW = [0, 6, 12, 18, 24];
const shiftWeb = (W, dx, dy) => ({ radiusPaths: W.radiusPaths.map((p) => p.map((q) => [q[0] + dx, q[1] + dy, q[2]])), spiral: W.spiral.map((q) => [q[0] + dx, q[1] + dy, q[2]]) });
const hawkSet = {
  layout: (local) => {
    const ant = WEBS[ROW[0]].spiral[Math.floor(((local * 3) % WEBS[ROW[0]].spiral.length))];
    const hawkA = local * 0.6;
    return [
      ...ROW.flatMap((w, k) => { const S = shiftWeb(WEBS[w], -3.0 + k * 1.5, -0.2); return [
        { id: `r${k}`, kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.006, paths: S.radiusPaths, g: 120 },
        { id: `s${k}`, kind: 'tubes', material: 'thread', channel: 2, straight: true, thick: 0.005, paths: [S.spiral], g: 140 },
        { id: `dg${k}`, kind: 'text', text: WEBS[w].meanDegree.toFixed(2), pos: [-3.0 + k * 1.5, -1.05, 0.1], height: 0.2, font: 'mono', material: 'gold', channel: 3, from: 1 },
        { id: `ol${k}`, kind: 'text', text: WEBS[w].outline.toFixed(2), pos: [-3.0 + k * 1.5, 0.75, 0.1], height: 0.2, font: 'mono', material: 'chalk', channel: 3, from: 1 },
      ]; }),
      { id: 'ant', kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, points: [[ant[0] - 3.0, ant[1] - 0.2, 0.05]], grains: false },
      { id: 'hawk', kind: 'lens', material: 'glass', tint: '#b08850', channel: 2, pos: [0.8 * Math.cos(hawkA), 1.9, 0.5 * Math.sin(hawkA)], radius: 0.35, thick: 0.05, rot: [Math.PI / 2, 0, 0], grains: false },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'a', text: 'the ant, one junction at a time: threads per junction (gold, below)', at: [0, -1.6, 0.3], tone: 'gold', alpha: L(3.0, 27.4) },
      { id: 'h', text: 'the hawk, the whole without detail: height to width of the outline (above)', at: [0, 1.35, 0.3], tone: 'light', alpha: L(6.0, 27.4) },
      { id: 'd', text: `over 25 webs, the two rank ${DISCORD} of ${PAIRS} pairs in opposite order`, at: [0, 2.3, 0], tone: 'gold', size: 'md', alpha: L(12.0, 27.4) },
      { id: 'b', text: 'the chapter leaves local against global open; later it prefers centrality', at: [0, 2.75, 0], tone: 'dim', alpha: end(18.0) },
    ];
  },
};

// ---- scene 4: the same node in three ponds ---------------------------------------------------------------------------------
const PX = [-2.5, 0, 2.5]; const LANG = ['English', 'French', 'German'];
const TRAY = Object.keys(CANDIDATES);
const pondsSet = {
  layout: (local) => {
    const drop = ease((local - 20.0) / 1.0);
    return [
      ...PX.map((x, k) => ({ id: `p${k}`, kind: 'water', material: 'water', channel: 1, pos: [x, -1.1, 0.2], radius: 0.95, g: 260 })),
      ...PX.flatMap((x, k) => plate(`l${k}`, LANG[k], [x, -0.6, -1.1], { height: 0.26, slab: 'stone' })),
      ...plate('sl', 'slithy: slimy · slither · slippery · lithe · sly', [0, 2.35, -0.6], { height: 0.22, slab: 'stone', from: 1 }),
      ...TRAY.map((w, k) => ({ id: `tw${k}`, kind: 'text', text: `${w} ${SCORE[w].toFixed(2)}`, pos: [-3.3, 1.75 - k * 0.3, 0], align: 'left', height: 0.22, font: 'mono', material: k < 2 ? 'gold' : 'chalk', channel: 3, from: 1 })),
      { id: 'tense', kind: 'spheres', material: 'stone', channel: 3, radius: 0.16, points: [[0, 1.0 - 2.1 * drop, 0.2]], grains: false, from: 2, alpha: local < 21.0 ? 1 : 0 },
      { id: 'tt', kind: 'text', text: 'present tense', pos: [0, 1.35, 0.2], height: 0.22, font: 'mono', material: 'chalk', channel: 3, from: 2, grains: false, alpha: local < 21.0 ? 1 : 0 },
    ];
  },
  labels: (local, end) => {
    const L = live(local); const ord = Object.entries(ORDINARY).every(([e, f]) => bestFor(e)[0][0] === f && bestFor(e)[0][1] > bestFor(e)[1][1]);
    return [
      { id: 'q', text: 'a nonsense word has no node to match: find a word that wakes the same neighbourhood', at: [0, 2.9, 0], tone: 'light', alpha: L(1.0, 8.6) },
      { id: 'o', text: `ordinary words: one clear partner each (slippery → glissant, sly → rusé${ord ? '' : '?'})`, at: [0, 2.9, 0], tone: 'light', alpha: L(9.4, 14.4) },
      { id: 't', text: `invented: lubricilleux ${SCORE.lubricilleux.toFixed(2)} and huilasse ${SCORE.huilasse.toFixed(2)}, near ties (overlap with slithy's five)`, at: [0, 2.9, 0], tone: 'gold', alpha: L(14.6, 19.6) },
      { id: 'g', text: 'the neighbourhoods are our guesses about associations, not measurements', at: [0, 3.35, 0], tone: 'dim', alpha: L(14.8, 19.6) },
      { id: 'p', text: 'French moves the poem into the present: the whole pond shifts', at: [0, 2.9, 0], tone: 'light', alpha: L(20.4, 24.8) },
      { id: 'm', text: 'Tumtum → Té-té (T.T. said in French?); manxome → manchsam, manscant: overtones lost', at: [0, 2.9, 0], tone: 'gold', alpha: L(25.0, 30) },
      { id: 'r', text: 'rough equivalence from rough isomorphism: an explanation only once centrality is added', at: [0, 3.35, 0], tone: 'dim', alpha: L(25.4, 30) },
    ];
  },
};

// What holds it all up (ep10-stand-e.js): thin iron stems and legs on the channel and timing of what they hold.
const fix = (rules) => (ps) => { const out = []; const extra = [];
  for (const p of ps) { const r = rules[p.id]; if (!r) { out.push(p); continue; } const s = r(p); if (typeof s === 'string') out.push(floated(p, s)); else { out.push(p); extra.push(...s); } }
  return [...out, ...extra]; };
const SIX = 'a diagram: six junctions picked from the web above, with the threads between them';
const websStood = stood(websSet, fix({
  ar: (p) => stems('webs-a', p.paths, p), br: (p) => stems('webs-b', p.paths, p),
  a6: () => SIX, a6e: () => SIX, b6: () => SIX, b6e: () => SIX,
  'co-plate': (p) => legs('webs-co', p, { back: true, spread: 0.06 }),
}));
const NET = 'a diagram: the writer\'s web of 40 symbols drawn as a ring of nodes and links';
const villonStood = stood(villonSet, fix({
  time: (p) => legs('villon-time', p, { spread: 0.4 }),
  stone: (p) => [rod('villon-stone-pin', [p.pos[0], p.pos[1] - 0.5, -0.06], p, { floorY: -1.32 })],
  links: () => NET, all: () => NET, lit: () => NET, dark: () => NET, on: () => NET, off: () => NET,
}));
const hawkStood = stood(hawkSet, fix({
  ...Object.fromEntries(ROW.map((_, k) => [`r${k}`, (p) => stems(`ant-hawk-web${k}`, p.paths, p).slice(0, 1)])),
  hawk: () => 'the hawk\'s eye: a lens circling over the webs, a point of view rather than a thing',
}));
const pondsStood = stood(pondsSet, fix({
  ...Object.fromEntries(PX.map((_, k) => [`l${k}-plate`, (p) => legs(`same-node-l${k}`, p, { back: true, spread: 0.3 })])),
  'sl-plate': (p) => legs('same-node-sl', p, { back: true, spread: 0.136 }),
  tense: () => 'a pebble falling into the pond',
}));
const SETS = { webs: websStood, villon: villonStood, 'ant-hawk': hawkStood, 'same-node': pondsStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  webs: [[0, [0, 0.2, 0], 7.4]],
  villon: [[0, [-0.2, 0.2, 0], 8.2]],
  'ant-hawk': [[0, [0, 0.3, 0], 7.6]],
  'same-node': [[0, [0, 0.6, 0], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d15',
  title: 'Two minds, two webs',
  scenes: [
    { id: 'webs', dur: 30, title: 'Two webs of one species',
      beats: [
        { at: 0.4, say: 'Is one brain isomorphic to another? At which level?' },
        { at: 5.4, say: 'Cell for cell: never. Organ for organ: yes, and it says little.' },
        { at: 10.6, say: 'Map six junctions onto six: no map keeps every thread.' },
        { at: 15.6, say: 'A full match would need the same memories: the same life.' },
        { at: 20.0, say: 'Yet hub, radii and spiral match in kind: a functional match.' },
        { at: 25.0, say: 'Even you now and you five minutes ago differ.' },
      ],
      camera: [VIEW(0, [0, 0.4, 8.0], [0, 0.3, 0], 7.4), VIEW(30, [0.2, 0.3, 7.8], [0, 0.3, 0], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 9.8, dur: 1.6, lift: 0.4, stagger: 0.3 }, { at: 19.4, dur: 1.6, lift: 0.4, stagger: 0.3 }] },
    { id: 'villon', dur: 22, title: 'A poem across five centuries',
      beats: [
        { at: 0.4, say: 'Villon wrote in prison in the fifteenth century.' },
        { at: 4.6, say: 'Language, circumstance and culture all stand between him and us.' },
        { at: 10.4, say: 'Still much gets through: some threads light, others stay dark.' },
        { at: 15.0, say: 'Not isomorphic software, but partial: people who think alike.' },
      ],
      camera: [VIEW(0, [0.2, 0.3, 7.8], [0, 0.3, 0], 7.4), VIEW(22, [0, 0.3, 7.6], [0, 0.2, 0], 7.4)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 10.6, dur: 1.6, lift: 0.4, stagger: 0.3 }] },
    { id: 'ant-hawk', dur: 28, title: 'The ant and the hawk',
      beats: [
        { at: 0.4, say: 'How would we tell that two webs come from one species?' },
        { at: 5.0, say: 'An ant sees junctions: local properties, like threads per joint.' },
        { at: 9.6, say: 'A hawk sees the outline only: global properties.' },
        { at: 14.0, say: 'Their verdicts on which webs are alike often disagree.' },
        { at: 19.0, say: 'And a coloured drawing would still miss each symbol\'s mode.' },
        { at: 23.6, say: 'Symbols are not simply on or off.' },
      ],
      camera: [VIEW(0, [0, 0.3, 7.6], [0, 0.2, 0], 7.4), VIEW(28, [0, 0.6, 7.6], [0, 0.4, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 11.6, dur: 1.4, lift: 0.3, stagger: 0.3 }] },
    { id: 'same-node', dur: 30, title: 'Three ponds at noon',
      beats: [
        { at: 0.4, say: 'Three readers of Jabberwocky: in English, French and German.' },
        { at: 5.0, say: 'Slithy wakes slimy, slither, slippery, lithe and sly.' },
        { at: 9.6, say: 'Which French pebble stirs that neighbourhood? Lubricilleux, or huilasse?' },
        { at: 14.6, say: 'One sounds learned, the other earthy. No sure winner.' },
        { at: 20.0, say: 'The French version moves to the present tense.' },
        { at: 25.0, say: 'Exact translation is impossible; yet all three read one poem.' },
      ],
      camera: [VIEW(0, [0, 0.6, 7.6], [0, 0.4, 0], 7.6), VIEW(6, [0, 1.6, 7.6], [0, 0.0, 0], 7.6), VIEW(30, [0.2, 1.4, 7.6], [0, 0.2, 0], 7.6)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 9.4, dur: 1.4, lift: 0.4, stagger: 0.3 }, { at: 19.0, dur: 0.8, lift: 0.2, stagger: 0.2 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('two minds as webs', 'spider web', 'thread', 'webs', 'two symbol networks compared by their links', 'two webs of one species, no junction map keeping every thread', 'webs.iso',
    'webs match by instinct; minds by a shared world; and a web is still, where symbols act'),
  part('meaning across time', 'parchment', 'stone', 'villon', 'a reader\'s web lit in part by an old poem', 'a carved line travelling five centuries to a reader\'s web', 'webs.villon',
    'no number measures how much of a poem arrived; the overlap is a seeded model'),
  part('global properties', 'silhouette', 'glass', 'ant-hawk', 'seeing a network\'s overall shape', 'a hawk\'s glass shape circling over webs, seeing outlines', 'webs.discord',
    'the observer\'s nature does not matter, only the scale observed; the chapter later prefers centrality'),
  part('a word that stirs a neighbourhood', 'pebble', 'water', 'same-node', 'a word chosen for the associations it wakes', 'pebbles for three ponds, scored by overlap with slithy\'s set', 'webs.jabber',
    'the pads are guesses about associations, not measurements'),
]);

export const PROOFS = Object.freeze({
  'webs.iso': P('all 720 maps of one six-junction web onto the other are tried and none keeps every thread, though both have six junctions and seven threads', () => (ISO.tried === 720 && ISO.count === 0 && automorphisms(6, SIX_A).count >= 1 ? { ok: true, cases: 720 } : fail(ISO.tried, `${ISO.count}`)), { cases: 720, domain: 'every bijection of six junctions' }),
  'webs.villon': P('for each of the writer\'s links, it is shared exactly when the reader kept both its symbols and the link; shared links never exceed shared-node pairs', () => {
    let cases = 0; for (const e of WRITER) { cases += 1; if (READER.includes(e) && !(READER_NODES.has(e[0]) && READER_NODES.has(e[1]))) return fail(cases, `${e}`); }
    return cases >= 20 && SHARED_LINKS < WRITER.length && SHARED_NODES < 40 ? { ok: true, cases } : fail(cases, 'sizes');
  }),
  'webs.discord': P('over all 300 pairs of 25 webs, the ant\'s and the hawk\'s orderings are compared; they disagree on some pairs and agree on others', () => (PAIRS === 300 && DISCORD > 30 && DISCORD < 270 ? { ok: true, cases: PAIRS } : fail(PAIRS, `${DISCORD}`)), { cases: 300, domain: 'every pair of the 25 webs' }),
  'webs.jabber': P('each of 4 ordinary words has one best French partner by overlap, while the two invented candidates score within 0.2 of each other against slithy\'s five; all 6 candidates scored', () => {
    let cases = 0;
    for (const [e, f] of Object.entries(ORDINARY)) { cases += 1; const b = bestFor(e); if (b[0][0] !== f || !(b[0][1] > b[1][1])) return fail(cases, e); }
    for (const w of TRAY) { cases += 1; if (!(SCORE[w] >= 0 && SCORE[w] <= 1)) return fail(cases, w); }
    return Math.abs(SCORE.lubricilleux - SCORE.huilasse) <= 0.2 ? { ok: true, cases } : fail(cases, 'tie');
  }, { cases: 10, domain: 'the 4 ordinary words and 6 candidates on the tray' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'François Villon, Jabberwocky and Multiple realizability, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Jabberwocky',
  note: 'Captions are original; no line of the poem or its translations is quoted beyond single coined words. Webs, symbol networks and neighbourhoods are seeded models or our guesses, computed and labelled as such.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
