/**
 * Episode 10, deep dive 16: "Trips and translations" (plan s4.dv11; Chapter XII, sections F and G: thoughts as trips,
 * and styles of translating novels; docs/rebuild/geb-study/phase3/ch12.md §6-7). Branches from the scene "wake".
 *   meadow  paths worn deep or faint between six stone landmarks: every route of up to four legs classed knowledge,
 *           belief or fancy by how often it was walked whole; each splits into single worn legs; a much-walked loop
 *           hardens into a landmark of its own (chunking).
 *   dream   the meadow under starlight: 50 wanderings of 20 steps, every step a known path, almost no stretch a route
 *           ever walked whole.
 *   garden  an iron street sign repainted before one gate, from S. Lane to Carpenter's Lane, the garden behind turning
 *           from Russian snow to an English cottage; a decoder wheel turns 20 idioms word for word into salad.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { rng } from '../../core/geb/atlas-cinema.js';
import { plate, live, VIEW, ease, lerp3 } from './ep10-parts.js';
import { stood, legs, rod, floated, phonedPlay } from './ep10-stand-e.js';

export const ANCHORS = Object.freeze({
  domain: 'Paths, gates and gardens',
  anchors: Object.freeze([
    Object.freeze({ noun: 'path', shares: 'worn deeper by every walk along it' }),
    Object.freeze({ noun: 'starlight', shares: 'enough light to step, not to see the way' }),
    Object.freeze({ noun: 'gate', shares: 'the one entrance whose sign can be repainted' }),
    Object.freeze({ noun: 'gear', shares: 'turns one symbol into another, mechanically' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const TOWNS = Object.freeze(['grass', 'house', 'car', 'rain', 'bell', 'dog']);
const AT = Object.freeze([[-2.6, -0.9], [-0.9, -1.4], [1.0, -1.2], [2.7, -0.6], [1.4, 0.5], [-1.4, 0.5]]);
const LINKS = Object.freeze([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 5], [2, 4], [1, 4]]);
// Routes walked whole, with how often (stock routes): the wear of each leg is the sum over the routes that use it.
const WALKED = Object.freeze([
  { r: [1, 2], n: 9 }, { r: [0, 1], n: 7 }, { r: [1, 4, 5], n: 6 }, { r: [2, 3], n: 4 }, { r: [3, 4], n: 3 },
  { r: [5, 0], n: 3 }, { r: [1, 2, 4, 1], n: 8 }, { r: [2, 4], n: 2 }, { r: [4, 5], n: 2 }, { r: [1, 5], n: 1 },
]);
const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const LINKSET = new Set(LINKS.map(([a, b]) => key(a, b)));
const WEAR = new Map(LINKS.map(([a, b]) => [key(a, b), 0]));
for (const w of WALKED) for (let i = 1; i < w.r.length; i += 1) WEAR.set(key(w.r[i - 1], w.r[i]), WEAR.get(key(w.r[i - 1], w.r[i])) + w.n);
const timesWalked = (route) => WALKED.filter((w) => w.r.join() === route.join() || [...w.r].reverse().join() === route.join()).reduce((s, w) => s + w.n, 0);
export const classify = (route) => { const n = timesWalked(route); return n >= 5 ? 'knowledge' : n >= 2 ? 'belief' : 'fancy'; };
/** Every simple route of 1 to 4 legs along the links (both directions). */
const ROUTES = (() => {
  const out = []; const adj = TOWNS.map((_, i) => LINKS.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0])));
  const rec = (path) => { if (path.length >= 2) out.push([...path]); if (path.length === 5) return; for (const v of adj[path.at(-1)]) if (!path.includes(v) || (v === path[0] && path.length >= 3)) { if (v === path[0]) { out.push([...path, v]); continue; } path.push(v); rec(path); path.pop(); } };
  TOWNS.forEach((_, i) => rec([i])); return out;
})();
const COUNTS = ROUTES.reduce((c, r) => ({ ...c, [classify(r)]: (c[classify(r)] ?? 0) + 1 }), {});
const LOOP = WALKED.find((w) => w.r[0] === w.r.at(-1));
// Dreams: random walks that only ever step along a known link.
const WALKS = Array.from({ length: 50 }, (_, s) => { const r = rng(500 + s); let at = Math.floor(r() * 6); const w = [at]; for (let k = 0; k < 20; k += 1) { const nb = LINKS.filter((e) => e.includes(at)).map((e) => (e[0] === at ? e[1] : e[0])); at = nb[Math.floor(r() * nb.length)]; w.push(at); } return w; });
const STRETCHES = WALKS.flatMap((w) => w.slice(0, -3).map((_, i) => w.slice(i, i + 4)));
const STOCK3 = STRETCHES.filter((s) => timesWalked(s) > 0).length;
// Translations: the street name, from literal to adapted, and 20 idioms word for word.
export const SIGNS = Object.freeze([
  { text: 'S. Lane', keepsInitial: true, keepsRussian: true, translatesName: false, localStreetWord: false },
  { text: 'S. Place', keepsInitial: true, keepsRussian: true, translatesName: false, localStreetWord: true },
  { text: 'Stoliarny Place', keepsInitial: false, keepsRussian: true, translatesName: false, localStreetWord: true },
  { text: 'Carpenter\'s Lane', keepsInitial: false, keepsRussian: false, translatesName: true, localStreetWord: true },
]);
const adapted = (s) => (s.keepsInitial ? 0 : 1) + (s.keepsRussian ? 0 : 1) + (s.translatesName ? 1 : 0) + (s.localStreetWord ? 1 : 0);
export const IDIOMS = Object.freeze([
  ['hang noodles on ears', 'deceive someone'], ['when the crayfish whistles on the hill', 'never'], ['beat wooden blocks', 'idle about'],
  ['a bear\'s service', 'help that harms'], ['like a fish in water', 'perfectly at ease'], ['make an elephant out of a fly', 'exaggerate'],
  ['neither down nor feather', 'good luck'], ['put it in the long box', 'postpone'], ['at the devil\'s Easter cakes', 'very far away'],
  ['like water off a goose', 'unaffected'], ['notch it on your nose', 'remember it well'], ['the cat cried', 'very little'],
  ['with sleeves lowered', 'carelessly'], ['work like an ox', 'work very hard'], ['throw dust in the eyes', 'show off'],
  ['put sticks in the wheels', 'obstruct'], ['sit in a galosh', 'make a fool of oneself'], ['grandmother said it in two', 'nobody knows'],
  ['a tongue without bones', 'talks too much'], ['lead by the nose', 'fool someone'],
]);
const STOP = new Set(['a', 'an', 'the', 'in', 'on', 'of', 'it', 'out', 'off', 'by', 'like', 'nor', 'with', 'when', 'at', 'very', 'your', 'oneself', 'someone']);
const content = (s) => s.toLowerCase().replace(/[^a-z' ]/g, '').split(' ').filter((w) => w && !STOP.has(w));
const SHARED = IDIOMS.map(([lit, sense]) => content(lit).filter((w) => content(sense).includes(w)).length);
const SALAD = SHARED.filter((n) => n === 0).length;

// ---- scene 1: the meadow -----------------------------------------------------------------------------------------------
const Y = -1.0; const W3 = (i) => [AT[i][0], Y, AT[i][1]];
/** A town's name stands above its stone; the bell's stands in front, since two wide paths run in behind it. */
const townAt = (i) => (TOWNS[i] === 'bell' ? [W3(i)[0], Y + 0.22, W3(i)[2] + 0.55] : [W3(i)[0], Y + 0.55, W3(i)[2]]);
const pathPiece = (id, a, b, wear, rest = {}) => ({ id, kind: 'band', material: 'chalk', tint: wear >= 10 ? '#e8d9b0' : wear >= 4 ? '#b8a77e' : '#7a6e58', channel: 2, path: [[W3(a)[0], Y + 0.04, W3(a)[2]], [(W3(a)[0] + W3(b)[0]) / 2, Y + 0.045, (W3(a)[2] + W3(b)[2]) / 2 + 0.05], [W3(b)[0], Y + 0.04, W3(b)[2]]], width: 0.05 + 0.012 * Math.min(wear, 15), flat: true, g: 40, ...rest });
const meadowSet = {
  layout: (local) => {
    const loopOn = local > 19.0;
    return [
      { id: 'meadow', kind: 'slab', material: 'wax', tint: '#3e5a2c', channel: 1, pos: [0, Y - 0.12, -0.4], size: [7.0, 0.2, 3.2], g: 380 },
      ...LINKS.map(([a, b], k) => pathPiece(`l${k}`, a, b, WEAR.get(key(a, b)))),
      { id: 'stones', kind: 'spheres', material: 'stone', channel: 3, radius: 0.2, points: AT.map((_, i) => [W3(i)[0], Y + 0.08, W3(i)[2]]), g: 200 },
      ...TOWNS.map((t, i) => ({ id: `n${i}`, kind: 'text', text: t, pos: townAt(i), height: 0.26, font: 'mono', material: 'gold', channel: 3 })),
      { id: 'walker', kind: 'spheres', material: 'glass', channel: 3, radius: 0.08, points: [lerp3(lerp3(W3(1), W3(2), ease((local % 4) / 2)), W3(4), ease(((local % 4) - 2) / 2)).map((x, d) => x + (d === 1 ? 0.12 : 0))], grains: false, to: 2 },
      { id: 'new', kind: 'spheres', material: 'gold', channel: 3, radius: 0.3, points: [[(W3(1)[0] + W3(2)[0] + W3(4)[0]) / 3, Y + 0.15, (W3(1)[2] + W3(2)[2] + W3(4)[2]) / 3]], g: 120, from: 2, alpha: loopOn ? 1 : 0 },
      { id: 'newt', kind: 'text', text: 'house-car-bell', pos: [(W3(1)[0] + W3(2)[0] + W3(4)[0]) / 3, Y + 1.25, (W3(1)[2] + W3(2)[2] + W3(4)[2]) / 3], height: 0.24, font: 'mono', material: 'brass', channel: 3, from: 2 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'k', text: `routes of 1 to 4 legs: ${ROUTES.length}; knowledge ${COUNTS.knowledge} (walked whole 5+ times) · belief ${COUNTS.belief} · fancy ${COUNTS.fancy}`, at: [0, 1.75, 0], tone: 'gold', alpha: L(6.0, 18.6) },
      { id: 's', text: `every fancy splits into single worn legs: ${ROUTES.every((r) => r.slice(1).every((v, i) => LINKSET.has(key(r[i], v)))) ? 'all' : '?'} ${ROUTES.length} routes`, at: [0, 1.0, 0], tone: 'light', alpha: L(11.0, 18.6) },
      { id: 'c', text: `a loop walked ${LOOP.n} times becomes a landmark of its own: chunking`, at: [0, 1.6, 0], tone: 'gold', alpha: end(19.6) },
      { id: 'b', text: 'some knowledge arrives in one telling, not by wear; and no traveller walks a brain', at: [0, 1.15, 0], tone: 'dim', alpha: end(24.0) },
    ];
  },
};

// ---- scene 2: the dream --------------------------------------------------------------------------------------------------
const SHOWN_WALK = WALKS[0];
const dreamPos = (local) => { const u = Math.min(SHOWN_WALK.length - 1.001, Math.max(0, (local - 3.0) / 0.8)); const i = Math.floor(u); return lerp3(W3(SHOWN_WALK[i]), W3(SHOWN_WALK[i + 1]), ease(u - i)).map((x, d) => x + (d === 1 ? 0.15 : 0)); };
const dreamSet = {
  layout: (local) => [
    { id: 'meadow', kind: 'slab', material: 'wax', tint: '#1c2a24', channel: 1, pos: [0, Y - 0.12, -0.4], size: [7.0, 0.2, 3.2], g: 380 },
    ...LINKS.map(([a, b], k) => pathPiece(`l${k}`, a, b, WEAR.get(key(a, b)))),
    { id: 'stones', kind: 'spheres', material: 'stone', channel: 3, radius: 0.2, points: AT.map((_, i) => [W3(i)[0], Y + 0.08, W3(i)[2]]), g: 200 },
    ...TOWNS.map((t, i) => ({ id: `n${i}`, kind: 'text', text: t, pos: townAt(i), height: 0.26, font: 'mono', material: 'chalk', channel: 3 })),
    { id: 'wanderer', kind: 'spheres', material: 'glass', tint: '#bcd4ff', channel: 3, radius: 0.1, points: [dreamPos(local)], grains: false },
    { id: 'sky', kind: 'cloud', material: 'starlight', body: false, g: 900, points: (j) => [-4 + 8 * ((j * 0.618) % 1), 0.6 + 2.4 * ((j * 0.377) % 1), -2.4 + 0.6 * ((j * 0.271) % 1)] },
    { id: 'trail', kind: 'cloud', material: 'ember', body: false, g: 600, from: 1, points: (j, n) => { const u = (j / n) * (SHOWN_WALK.length - 1.001); const i = Math.floor(u); return lerp3(W3(SHOWN_WALK[i]), W3(SHOWN_WALK[i + 1]), u - i).map((x, d) => x + (d === 1 ? 0.06 : 0) + 0.03 * Math.sin(j * (d + 2))); } },
  ],
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 'w', text: SHOWN_WALK.map((i) => TOWNS[i]).slice(0, 9).join(' → ') + ' …', at: [0, 1.7, 0], tone: 'light', alpha: L(3.0, 19.4) },
      { id: 'p', text: `50 wanderings of 20 steps: every step a known path; only ${STOCK3} of ${STRETCHES.length} three-leg stretches were ever walked whole`, at: [0, 1.25, 0], tone: 'gold', alpha: L(12.6, 24) },
      { id: 'b', text: 'this does not explain why dreams convince: perhaps a checker sleeps', at: [0, 2.15, 0], tone: 'dim', alpha: end(16.4) },
    ];
  },
};

// ---- scene 3: the garden ---------------------------------------------------------------------------------------------------
const signAt = (local) => Math.max(0, Math.min(3, Math.floor((local - 3.0) / 3.2)));
const gardenSet = {
  layout: (local) => {
    const k = signAt(local); const eng = ease((local - 10.0) / 3.0); const wheel = local > 16.6; const idiom = Math.max(0, Math.min(19, Math.floor((local - 18.0) / 0.55)));
    return [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.25, -0.6], size: [7.2, 0.2, 2.6], g: 300 },
      { id: 'gate', kind: 'grid', material: 'iron', channel: 2, xs: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], ys: [-1.15, -0.4, 0.3], z: 0.3, thick: 0.035, g: 200, to: 2 },
      { id: 'post', kind: 'bar', material: 'iron', channel: 2, a: [-1.4, -1.15, 0.4], b: [-1.4, 1.02, 0.4], thick: 0.05, g: 60, to: 2 },
      { id: 'sign', kind: 'slab', material: 'iron', channel: 2, pos: [-1.4, 1.25, 0.45], size: [2.9, 0.46, 0.08], g: 120, to: 2 },
      { id: 'signt', kind: 'text', text: SIGNS[k].text, pos: [-1.4, 1.25, 0.58], height: 0.28, font: 'mono', material: 'gold', channel: 3, grains: false, to: 2 },
      { id: 'birch', kind: 'tubes', material: 'chalk', channel: 2, straight: true, thick: 0.05, paths: [[[1.8, -1.15, -1.2], [1.9, 1.0, -1.2]], [[2.6, -1.15, -1.0], [2.5, 0.8, -1.0]], [[-2.8, -1.15, -1.3], [-2.7, 0.9, -1.3]]], g: 120, to: 1, alpha: 1 - eng },
      { id: 'snow', kind: 'cloud', material: 'snow', body: false, g: 700, to: 1, points: (j) => [-3.6 + 7.2 * ((j * 0.618) % 1), -1.12 + 2.6 * ((j * 0.31) % 1) ** 2, -1.8 + 1.6 * ((j * 0.43) % 1)] },
      { id: 'cottage', kind: 'slab', material: 'wax', tint: '#e8dcc0', channel: 2, pos: [2.3, -0.65, -1.3], size: [1.5, 1.0, 0.8], grains: false, to: 2, alpha: eng },
      { id: 'roof', kind: 'slab', material: 'wax', tint: '#8a4a2a', channel: 2, pos: [2.3, 0.0, -1.3], size: [1.7, 0.3, 0.9], grains: false, to: 2, alpha: eng },
      { id: 'roses', kind: 'spheres', material: 'glass', tint: '#c8344a', channel: 3, radius: 0.1, points: [[1.2, -1.05, -0.6], [1.5, -1.0, -0.5], [-2.2, -1.05, -0.7], [-2.6, -1.0, -0.4], [0.9, -1.05, -0.9]], grains: false, to: 2, alpha: eng },
      { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: [-2.2, 0.2, 0], radius: 0.7, teeth: 14, angle: local * 0.9, thick: 0.18, g: 260, from: 2 },
      { id: 'lit', kind: 'text', text: IDIOMS[idiom][0], pos: [1.0, 0.55, 0], height: 0.26, font: 'mono', material: 'gold', channel: 3, grains: false, from: 2, alpha: wheel ? 1 : 0 },
      { id: 'sense', kind: 'text', text: `= ${IDIOMS[idiom][1]}`, pos: [1.0, -0.05, 0], height: 0.22, font: 'mono', material: 'chalk', channel: 3, grains: false, from: 2, alpha: wheel ? 1 : 0 },
    ];
  },
  labels: (local, end) => {
    const L = live(local);
    return [
      { id: 's', text: 'Dostoevsky names the street only S. Pereulok (lane); readers who know the city work out Stolyarny', at: [0, 2.3, 0], tone: 'light', alpha: L(1.0, 9.6) },
      { id: 'o', text: 'S. Lane → S. Place → Stoliarny Place → Carpenter\'s Lane: literal to adapted', at: [0, 1.85, 0], tone: 'gold', alpha: L(4.0, 16.2) },
      { id: 'd', text: 'push it far enough and read Dickens instead: the reductio', at: [0, 2.3, 0], tone: 'ember', alpha: L(10.4, 16.2) },
      { id: 'i', text: `20 Russian idioms word for word: ${SALAD} share no word with their sense`, at: [0, 1.85, 0], tone: 'gold', alpha: L(17.8, 30) },
      { id: 'w', text: 'Weaver (1947): Russian is English in a strange code. Meaning is layered, not a cipher', at: [0, 2.3, 0], tone: 'light', alpha: L(21.0, 30) },
      { id: 'b', text: 'a text does not die like a plant; it survives by degrees', at: [0, -1.85, 0.6], tone: 'dim', alpha: end(26.0) },
    ];
  },
};

// What holds it all up (ep10-stand-e.js): thin iron legs on the channel and timing of what they hold.
const fix = (rules) => (ps) => { const out = []; const extra = [];
  for (const p of ps) { const r = rules[p.id]; if (!r) { out.push(p); continue; } const s = r(p); if (typeof s === 'string') out.push(floated(p, s)); else { out.push(p); extra.push(...s); } }
  return [...out, ...extra]; };
const meadowStood = stood(meadowSet, fix({ meadow: (p) => legs('meadow-ground', p, { spread: 0.42 }) }));
const dreamStood = stood(dreamSet, fix({ meadow: (p) => legs('dream-ground', p, { spread: 0.42 }) }));
const gardenStood = stood(gardenSet, fix({
  ground: (p) => legs('garden-ground', p, { spread: 0.42 }),
  wheel: (p) => [rod('garden-wheel-stand', [p.pos[0], p.pos[1], p.pos[2] - p.thick / 2 - 0.035], p, { floorY: -1.25 + 0.1 })],
}));
const SETS = { meadow: meadowStood, dream: dreamStood, garden: gardenStood };
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  meadow: [[0, [0, -0.6, -0.3], 7.4]],
  dream: [[0, [0, -0.6, -0.3], 7.4]],
  garden: [[0, [0, 0.2, 0], 7.4]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep10d16',
  title: 'Trips and translations',
  scenes: [
    { id: 'meadow', dur: 30, title: 'Worn paths',
      beats: [
        { at: 0.4, say: 'A thought is a trip: the landmarks passed are symbols woken.' },
        { at: 5.6, say: 'Paths walked again and again are knowledge; less sure ones, belief.' },
        { at: 11.0, say: 'Odd routes are fancies, yet every leg is a worn path.' },
        { at: 15.6, say: 'We can imagine only what is built from what we know.' },
        { at: 19.6, say: 'A loop walked often enough becomes a landmark itself.' },
        { at: 24.6, say: 'Trips go one way at a time; symbols wake many at once.' },
      ],
      camera: [VIEW(0, [0, 3.0, 6.0], [0, -0.8, -0.2], 7.4), VIEW(30, [0.4, 2.6, 6.4], [0, -0.5, -0.2], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 5.0, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 18.6, dur: 1.4, lift: 0.4, stagger: 0.3 }] },
    { id: 'dream', dur: 24, title: 'The meadow at night',
      beats: [
        { at: 0.4, say: 'At night a wanderer zigzags the meadow.' },
        { at: 4.6, say: 'Every step follows a real path.' },
        { at: 9.0, say: 'The whole goes nowhere sensible: locally fine, globally odd.' },
        { at: 14.4, say: 'So dreams may be wanderings. Why we believe them stays open.' },
        { at: 19.6, say: 'Novelty lies in the combination, not in the parts.' },
      ],
      camera: [VIEW(0, [0.4, 2.6, 6.4], [0, -0.5, -0.2], 7.4), VIEW(24, [-0.3, 2.4, 6.6], [0, -0.4, -0.2], 7.4)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 12.0, dur: 1.6, lift: 0.3, stagger: 0.3 }] },
    { id: 'garden', dur: 30, title: 'A sign before a gate',
      beats: [
        { at: 0.4, say: 'Crime and Punishment opens in a lane named by one letter.' },
        { at: 4.6, say: 'Keep the initial, the Russian name, or translate it?' },
        { at: 9.6, say: 'Carpenter\'s Lane moves us from Petersburg toward London.' },
        { at: 14.0, say: 'Borscht becomes canned soup: function kept, world lost.' },
        { at: 18.6, say: 'Idioms word for word come out as salad.' },
        { at: 23.4, say: 'Is a novel a code to crack? Not a cipher: layered meaning.' },
      ],
      camera: [VIEW(0, [-0.3, 2.2, 6.8], [0, -0.3, -0.2], 7.4), VIEW(5, [0, 0.8, 7.6], [0, 0.2, 0], 7.4), VIEW(30, [0.3, 0.7, 7.4], [0, 0.3, 0], 7.4)],
      shots: [{ at: 0.4, dur: 2.4, lift: 0.8, stagger: 0.5 }, { at: 10.0, dur: 0.8, lift: 0.2, stagger: 0.2 }, { at: 16.4, dur: 1.4, lift: 0.4, stagger: 0.3 }] },
  ],
}, PHONE));

export const CAST = Object.freeze([
  part('knowledge, belief and fancy', 'path', 'chalk', 'meadow', 'routes through symbols, sorted by how reliably they are travelled', 'paths worn deep or faint across a meadow', 'trips.classes',
    'some knowledge comes from one telling, not wear; and a brain has no separate traveller'),
  part('a dream as a wandering', 'starlight', 'glass', 'dream', 'a sequence of symbols, each step familiar, the whole new', 'a wanderer stepping along real paths by starlight', 'trips.dream',
    'this does not explain why dreams convince'),
  part('levels of translation', 'gate', 'iron', 'garden', 'choices from literal to adapted', 'a street sign repainted before one gate', 'trips.signs',
    'a text does not die like a plant; the English-novel extreme is a reductio'),
  part('translation as decoding', 'gear', 'brass', 'garden', 'word-for-word substitution', 'a decoder wheel turning idioms into salad', 'trips.idioms',
    'machine translation today does better than word for word, yet still stumbles on such layered choices'),
]);

export const PROOFS = Object.freeze({
  'trips.classes': P('every route of 1 to 4 legs along the links is classed by how often it was walked whole, and every one splits into single legs that are worn paths', () => {
    let cases = 0; for (const r of ROUTES) { cases += 1; if (!r.slice(1).every((v, i) => LINKSET.has(key(r[i], v)) && WEAR.get(key(r[i], v)) > 0)) return fail(cases, r.join()); }
    return COUNTS.knowledge > 0 && COUNTS.belief > 0 && COUNTS.fancy > COUNTS.knowledge ? { ok: true, cases } : fail(cases, JSON.stringify(COUNTS));
  }, { cases: ROUTES.length, domain: 'every simple route of up to four legs' }),
  'trips.dream': P('in 50 seeded wanderings of 20 steps every step follows a link, and fewer than a fifth of their three-leg stretches are routes ever walked whole', () => {
    let cases = 0; for (const w of WALKS) { cases += 1; if (!w.slice(1).every((v, i) => LINKSET.has(key(w[i], v)))) return fail(cases, w.join()); }
    return STOCK3 < STRETCHES.length / 5 ? { ok: true, cases } : fail(cases, `${STOCK3}`);
  }),
  'trips.signs': P('the four renderings of the street, scored by how much each adapts (drops the initial, drops the Russian name, translates it, uses a local street word), rise strictly from S. Lane to Carpenter\'s Lane', () => {
    let cases = 0; for (let i = 1; i < SIGNS.length; i += 1) { cases += 1; if (!(adapted(SIGNS[i]) > adapted(SIGNS[i - 1]))) return fail(cases, SIGNS[i].text); }
    return { ok: true, cases: SIGNS.length };
  }, { cases: 4, domain: 'the renderings the chapter reports, plus the literal S. Lane' }),
  'trips.idioms': P('rendered word for word, 20 Russian idioms are checked against their sense: all but one or two share no content word with it', () => {
    let cases = 0; for (const n of SHARED) cases += 1;
    return cases === 20 && SALAD >= 18 ? { ok: true, cases } : fail(cases, `${SALAD}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Stolyarny Lane, Warren Weaver and Russian idioms, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Stolyarny_Lane',
  note: 'Captions are original. The meadow, its routes and the dream walks are a toy model, computed; the idioms are common Russian sayings with our own literal glosses; the street renderings are those the chapter reports.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
