/**
 * Episode 9, deep dive 12: "Almost" (plan s6.dv6; docs/rebuild/geb-study/phase3/ch19.md, clusters A to C). The plan was
 * made for an analogy station that has no episode; it is hosted here, branching from "A law for each level", because the
 * chapter's constants, parameters and variables are levels of description of a situation.
 *   river   a glass river over sand with side channels at a swarm of bees: near replays run beside the river and rejoin,
 *           absurd ones spread into the sand and dry; a twin channel kept by one stone. A toy history of eight yes/no
 *           features: 255 variants ranked by how many features changed and by how late the first change came, and the
 *           two orders disagree on thousands of pairs. A female Leonardo is a dashed channel with no fork at all.
 *   loom    an iron loom: frame (constant), warp (parameter), weft (variable); freezing frame and warp while the weft
 *           varies over 24 values gives one family of cloths; changing the warp under a gripped shuttle gives unrelated
 *           cloth: a snarl.
 *   chests  soft wax chests of drawers: a frame opens into frames, defaults fill what is not said, a person squashed into
 *           a football game's slot comes out a player; two ladders disagree about the ball's shape and the drawer cracks:
 *           nothing in the chapter settles it.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 9's piece helpers.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { HISTORY, byChanges, byEarliest, disagreements, popcount, firstChange, cloth, sameUpToShift, FRAMES, fill, governs, LADDERS } from '../../core/geb/analogy-cinema.js';
import { plate, words, window, fadeIn, VIEW } from './ep09-parts.js';
import { lab, set, cloud, trail, every } from './ep01-parts.js';
import { stood, legs, pin, bar, floated } from './ep09-stand-f.js';
import { phonedPlay } from './ep07-stand.js';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const VARIANTS = Array.from({ length: 255 }, (_, k) => k + 1);
const DIS = disagreements();
const FAMILY = Array.from({ length: 24 }, (_, v) => cloth(1, 2, v));
const OTHERS = []; for (let c = 0; c < 4; c += 1) for (let p = 0; p < 4; p += 1) if (!(c === 1 && p === 2)) OTHERS.push(cloth(c, p, 0));
const UNRELATED = OTHERS.filter((o) => !sameUpToShift(FAMILY[0], o)).length;
const SITUATIONS = ['football game', 'river bank'].flatMap((f) => [{}, { weather: 'drought' }, { weather: 'rain' }, { 'merry-go-round': 'merry-go-round' }, { ball: 'clear' }, { players: 'clear' },
  { 'players.role': 'player' }, { 'players.clothes': 'clear' }, { water: 'clear' }, { ground: 'clear' }, { 'ball.shape': 'round' }, { 'field.surface': 'sand' }].map((o) => ({ f, o })));

// ---- scene 1: the river ---------------------------------------------------------------------------------------------------
const RIV = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [-4 + 8 * u, FLOOR + 0.02, 0.6 * Math.sin(u * 5.2)]; });
const at = (u) => RIV[Math.round(u * 24)];
const branch = (u0, u1, off) => Array.from({ length: 9 }, (_, i) => { const v = i / 8; const a = at(u0 + (u1 - u0) * v); return [a[0], a[1] + 0.01, a[2] + off * Math.sin(Math.PI * v)]; });
/** A channel as a chain of small pools (water bodies), each rippling on its own. */
const pool = (id, pts, r, alpha) => pts.map((p, i) => ({ id: `${id}${i}`, kind: 'water', material: 'water', channel: 2, pos: p, radius: r, alpha, grains: false }));
function river(l) {
  const fill = Math.min(1, Math.max(0, (l - 6) / 3)); const dry = Math.min(1, Math.max(0, (l - 12) / 3));
  return [
    cloud('sand', [0, FLOOR - 0.02, 0], [8.6, 0.03, 3.4], { g: 900, k: 0.7 }),
    trail('water', RIV, { g: 500, jitter: 0.3 }),
    ...pool('main', RIV.filter((_, i) => i % 2 === 0), 0.34, 1),
    ...pool('near1', branch(0.35, 0.55, 0.55), 0.15, fill),
    ...pool('near2', branch(0.38, 0.62, -0.5), 0.14, fill),
    ...pool('far', branch(0.42, 0.5, 1.3).slice(0, 6), 0.13, fill * (1 - dry)),
    cloud('pollen', [at(0.4)[0], -0.9, at(0.4)[2]], [0.9, 0.6, 0.9], { g: 400, k: 1.3 }),
    // the twin channel kept beside the river until one stone turns it
    ...pool('twin', RIV.slice(14).map((p, i) => [p[0], p[1] + 0.01, p[2] - 0.45 - (i > 6 ? (i - 6) * 0.12 : 0)]), 0.12, 1).map((x) => ({ ...x, from: 1 })),
    { kind: 'spheres', material: 'stone', channel: 1, points: [[RIV[20][0], FLOOR + 0.06, RIV[20][2] - 0.45]], radius: 0.09, g: 40, from: 1 },
    // Leonardo: a channel drawn dashed, with no fork anywhere
    { kind: 'cloud', material: 'light', body: false, g: 300, k: 0.8, from: 1, points: (j, n) => { const u = (j / n); return (Math.floor(u * 20) % 2) ? [-4 + 8 * u, FLOOR + 0.05, 1.5] : [-4 + 8 * (u - 1 / 40), FLOOR + 0.05, 1.5]; } },
  ];
}

// ---- scene 2: the loom ---------------------------------------------------------------------------------------------------------
const CW = 10; const CH = 6; const TILE = 0.34;
const PAL = ['gold', 'brass', 'stone', 'glass'];
const cellAt = (x, y) => [-1.55 + x * TILE, -1.3 + y * TILE, 0.05];
function loom(l) {
  const v = Math.max(0, Math.floor((l - 4) / 2.2)); const snarl = l > 18;
  const c = snarl ? 3 : 1; const p = snarl ? 1 : 2;
  const rows = Math.min(CH, 1 + Math.floor((l % 2.2) * 3));
  const cl = cloth(c, p, v, CW, CH);
  const pts = PAL.map((_, k) => cl.map((col, i) => (col === k && Math.floor(i / CW) < rows ? cellAt(i % CW, Math.floor(i / CW)) : null)).filter(Boolean));
  const sx = -1.6 + 3.4 * ((l * 0.45) % 1);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200 },
    { kind: 'bar', material: 'iron', channel: 1, a: [-1.9, FLOOR, 0], b: [-1.9, 1.6, 0], thick: 0.09, g: 60 },
    { kind: 'bar', material: 'iron', channel: 1, a: [1.85, FLOOR, 0], b: [1.85, 1.6, 0], thick: 0.09, g: 60 },
    { kind: 'bar', material: 'iron', channel: 1, a: [-1.9, 1.6, 0], b: [1.85, 1.6, 0], thick: 0.09, g: 60 },
    { kind: 'bar', material: 'iron', channel: 1, a: [-1.9, -1.55, 0], b: [1.85, -1.55, 0], thick: 0.07, g: 50 },
    { kind: 'tubes', material: 'thread', channel: 2, paths: Array.from({ length: CW }, (_, x) => [[cellAt(x, 0)[0], -1.47, 0], [cellAt(x, 0)[0], 1.52, 0]]), thick: 0.012, g: 200 },
    ...pts.map((pp, k) => ({ id: `cloth${k}`, kind: 'spheres', material: PAL[k], channel: 2, points: pp.length ? pp : [cellAt(0, 0)], alpha: pp.length ? 1 : 0, radius: 0.15, grains: false })),
    { id: 'shuttle', kind: 'slab', material: 'brass', channel: 2, pos: [sx, -1.3 + rows * TILE, 0.25], size: [0.5, 0.12, 0.16], g: 30 },
    { kind: 'tubes', material: 'thread', channel: 2, from: 1, thick: 0.015, g: 300, paths: Array.from({ length: 6 }, (_, k) => Array.from({ length: 12 }, (_, i) => [0.3 + 0.5 * Math.sin(i * 1.7 + k), 0.4 + 0.35 * Math.cos(i * 2.3 + k * 0.7), 0.05 + 0.1 * Math.sin(i + k)])) },
    // the second, small loom
    { kind: 'bar', material: 'iron', channel: 1, a: [2.9, FLOOR, 0], b: [2.9, -0.46, 0], thick: 0.06, g: 30 },
    { kind: 'bar', material: 'iron', channel: 1, a: [3.7, FLOOR, 0], b: [3.7, -0.46, 0], thick: 0.06, g: 30 },
    { kind: 'bar', material: 'iron', channel: 1, a: [2.9, -0.4, 0], b: [3.7, -0.4, 0], thick: 0.06, g: 30 },
  ];
}

// ---- scene 3: the chests ---------------------------------------------------------------------------------------------------------
const CHESTS = [{ name: 'football game', x: -2.3 }, { name: 'person', x: 0 }, { name: 'river bank', x: 2.3 }];
function chests(l) {
  const push = Math.min(1, Math.max(0, (l - 6) / 3)); const crack = Math.min(1, Math.max(0, (l - 20) / 1.5));
  const out = [{ kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200 }];
  CHESTS.forEach((c, k) => {
    const slots = Object.keys(FRAMES[c.name]); const isPerson = c.name === 'person';
    const pz = isPerson ? 1.02 * Math.min(1, push * 3) : 0; const x = isPerson ? -2.3 * push : c.x; const y = isPerson ? -0.5 + 0.9 * push : -0.5; const sq = isPerson ? 1 - 0.55 * push : 1;
    out.push({ id: `chest${k}`, kind: 'slab', material: 'wax', channel: 1, pos: [x, y, pz], size: [1.7 * sq, 2.1 * sq, 1.0 * sq], tint: '#c9a46a', g: 260 });
    slots.forEach((s, i) => {
      const open = c.name === 'river bank' && s === 'merry-go-round' ? fadeIn(l, 13, 14.5) : 0;
      out.push({ id: `dr${k}-${i}`, kind: 'slab', material: 'wax', channel: 2, pos: [x, y + (0.7 - i * 0.46) * sq, (0.5 + 0.5 * open) * sq + 0.05 + pz], size: [1.4 * sq, 0.36 * sq, 0.12], tint: '#e8cf9a', g: 40 });
    });
  });
  // the drawer two ladders push both ways: it cracks
  out.push({ id: 'crackA', kind: 'slab', material: 'wax', channel: 2, pos: [0.0 - 0.12 * crack, 1.35, 0.3], size: [0.7, 0.3, 0.12], tint: '#e8cf9a', rot: [0, 0, 0.12 * crack], g: 30, from: 1 });
  out.push({ id: 'crackB', kind: 'slab', material: 'wax', channel: 2, pos: [0.72 + 0.12 * crack, 1.35, 0.3], size: [0.7, 0.3, 0.12], tint: '#e8cf9a', rot: [0, 0, -0.12 * crack], g: 30, from: 1 });
  return out;
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({river: [[0, [0.06, -1.32, -0.7], 8.45], [6.2, [0.34, -2.08, 0.31], 7.58], [10.8, [0.59, -2.02, 0.3], 6.64], [21.3, [0.37, -1.83, -0.09], 7.22], [25.4, [0.18, -1.85, -0.14], 8.08]], loom: [[0, [0.1, 0.27, 0.01], 6.8], [6, [0.1, -0.27, -0.04], 6.8], [24.4, [0.79, -0.26, -0.03], 7.34]], chests: [[0, [-0.06, 0.74, -0.09], 8], [5.6, [-0.04, -0.4, 0.06], 6.6], [20.9, [0.14, -0.34, 0.06], 7.68]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d12',
  title: 'Almost',
  scenes: [
    {
      id: 'river', dur: 32, title: 'Near misses',
      beats: [
        { at: 0.5, say: 'His uncle nearly became President: his boat\'s number was one below Kennedy\'s.' },
        { at: 5.4, say: 'In the world nothing almost happens. The almost is in the mind.' },
        { at: 10.0, say: 'Bees hit the car: window open? on a bicycle? a deer instead?' },
        { at: 15.0, say: 'Near replays rejoin the river; absurd ones, bees of concrete, run dry.' },
        { at: 19.8, say: `Rank variants by how many changed, or by how late: ${DIS} pairs disagree.` },
        { at: 24.6, say: 'A dead professor would have enjoyed a book: nobody scoffs.' },
        { at: 28.4, say: 'A female Leonardo: a feature that never forked in time.' },
      ],
      camera: [VIEW(1, [0, 4.6, 5.2], [0, FLOOR, 0], 8.6), VIEW(16, [1.0, 2.8, 4.0], [0.6, FLOOR, 0.2], 6.4), VIEW(32, [0, 4.8, 5.4], [0, FLOOR, 0.3], 8.6)],
      shots: [{ at: 0.3, dur: 2.2, lift: 0.4, stagger: 0.3 }, { at: 18.8, dur: 1.6, lift: 0.3 }],
    },
    {
      id: 'loom', dur: 30, title: 'Constant, parameter, variable',
      beats: [
        { at: 0.5, say: 'A dentist varies the tooth within a patient, never the patient within a tooth.' },
        { at: 5.2, say: 'Frame, warp, weft: constant, parameter, variable.' },
        { at: 9.4, say: `Freeze frame and warp, vary the weft ${FAMILY.length} ways: one family of cloth.` },
        { at: 14.0, say: 'Below the variables lie parameters, then constants, then constant constants.' },
        { at: 18.6, say: `Slide the warp while gripping the shuttle: ${UNRELATED} unrelated cloths, a snarl.` },
        { at: 23.6, say: 'A half-flat ball is weft in a backyard, warp on television.' },
      ],
      camera: [VIEW(1, [0, 0.0, 7.8], [0, -0.3, 0], 6.8), VIEW(16, [0.3, 0.1, 7.4], [0.2, -0.2, 0], 6.8), VIEW(30, [0.8, 0.0, 8.2], [0.8, -0.4, 0], 7.4)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 18.2, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'chests', dur: 30, title: 'Chests of drawers',
      beats: [
        { at: 0.5, say: 'A frame is a context made computational: a chest of drawers.' },
        { at: 4.8, say: 'Each drawer is a slot, and a slot may hold a whole chest.' },
        { at: 9.6, say: 'A person pushed into a game\'s slot squashes into a player.' },
        { at: 13.8, say: 'Defaults fill what is not said. A drought pulls out the merry-go-round.' },
        { at: 19.2, say: 'Two frames push one drawer opposite ways: ball shape fixed, or loose?' },
        { at: 24.8, say: 'The chapter admits it cannot say how such collisions are settled.' },
      ],
      camera: [VIEW(1, [0, 0.4, 8.6], [0, -0.3, 0], 8.0), VIEW(14, [0.3, 0.6, 8.2], [0, 0.0, 0], 8.0), VIEW(30, [0, 0.8, 7.6], [0.3, 0.6, 0], 7.4)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 18.6, dur: 1.4, lift: 0.3 }],
    },
  ],
}, PHONE));

// ---- what holds it up (ep09-stand-f.js): the thrown shuttle flies; legs under the chests (the person's lengthen as it rises);
// a thin post under each half of the cracked drawer
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const fixLoom = (ps) => ps.map((p) => (p.id === 'shuttle' ? floated(p, 'the shuttle thrown across the warp') : p));
const fixChests = (ps) => { const m = byId(ps); const out = [...ps];
  [0, 1, 2].forEach((k) => { const c = m.get(`chest${k}`); if (c) out.push(...legs(`chests-chest${k}`, c, { spread: 0.36, thick: 0.03 })); });
  for (const id of ['crackA', 'crackB']) if (m.has(id)) out.push(pin(`chests-${id}`, m.get(id), { thick: 0.02, up: 0.02 }));
  // a drawer pulled out runs on two thin rails from its chest's face
  for (const d of ps) { const q = /^dr(\d)-\d$/.exec(d.id ?? ''); const c = q && m.get(`chest${q[1]}`); if (!c) continue;
    const face = c.pos[2] + c.size[2] / 2; const back = d.pos[2] - d.size[2] / 2; if (back - face < 0.03) continue;
    const y = d.pos[1] - d.size[1] / 2 - 0.016; out.push(...[-1, 1].map((s) => bar(`chests-${d.id}-rail${s < 0 ? 'L' : 'R'}`, [d.pos[0] + s * d.size[0] * 0.4, y, face], [d.pos[0] + s * d.size[0] * 0.4, y, back], d, { thick: 0.016 }))); }
  return out; };

const SETS0 = {
  river: set('river', river, (l, end) => [
    lab('n1', 'window open', [at(0.45)[0], -1.4, at(0.45)[2] + 0.55], { tone: 'light', size: 'sm', alpha: window(l, 10.2, 11, 18.4, 18.8) }),
    lab('n2', 'five seconds earlier', [at(0.5)[0], -1.4, at(0.5)[2] - 0.55], { tone: 'light', size: 'sm', alpha: window(l, 11, 11.8, 18.4, 18.8) }),
    lab('f', 'bees of concrete', [at(0.46)[0], -1.4, at(0.46)[2] + 1.3], { tone: 'ember', size: 'sm', alpha: window(l, 15.2, 16, 18.4, 18.8) }),
    lab('ord', `${VARIANTS.length} variants of ${HISTORY.length} features · fewest changes vs latest first change`, [0, -0.6, -1.2], { tone: 'gold', size: 'sm', alpha: window(l, 20, 20.8) * end(0) }),
    lab('leo', 'female Leonardo: no fork in time (dashed)', [0, -1.5, 1.8], { tone: 'dim', size: 'sm', alpha: end(28.6) }),
  ]),
  loom: set('loom', loom, (l, end) => [
    lab('v', l > 18 ? 'warp changed: not a shift of the old cloth' : `weft ${Math.max(0, Math.floor((l - 4) / 2.2))}: the same cloth, every colour moved`, [0, 1.95, 0], { tone: l > 18 ? 'ember' : 'gold', size: 'sm', alpha: window(l, 4.2, 5.0) * end(0) }),
    lab('two', 'a second loom: here the ball\'s shape is shuttle', [2.4, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(23.8) }),
  ]),
  chests: set('chests', chests, (l, end) => [
    ...CHESTS.map((c, k) => lab(`c${k}`, c.name, [k === 1 ? -2.3 * fadeIn(l, 6, 9) : c.x, 0.85 + (k === 1 ? 0.9 * fadeIn(l, 6, 9) : 0), 0.6], { tone: 'light', size: 'sm', alpha: end(1) * (k === 1 ? 1 - fadeIn(l, 8, 9) : 1) })),
    lab('player', 'a player: numbered, padded, a role', [-2.3, 1.2, 0.9], { tone: 'gold', size: 'sm', alpha: window(l, 9.8, 10.6, 18.0, 18.4) }),
    lab('depth', `drawers opened by depth: ${fill('football game', 3).counts.join(' · ')}`, [0, -2.3, 1.0], { tone: 'light', size: 'xs', alpha: window(l, 5, 5.8, 18.0, 18.4) }),
    lab('mgr', 'merry-go-round: a default no one had in mind', [2.3, 1.2, 0.9], { tone: 'gold', size: 'sm', alpha: window(l, 14, 14.8, 18.0, 18.4) }),
    lab('lad', `ball shape: ${Object.entries(LADDERS).map(([k, v]) => `${v['ball shape']} on ${k.split(' ')[0]}`).join(', ')} → ${governs('ball shape') ?? 'unresolved'}`, [0.36, 1.85, 0.3], { tone: 'ember', size: 'sm', alpha: end(19.6) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'River, loom and chests', anchors: Object.freeze([
  Object.freeze({ noun: 'river', shares: 'one course with side channels that rejoin or dry' }),
  Object.freeze({ noun: 'bee', shares: 'a swarm that meets the road and starts the branching' }),
  Object.freeze({ noun: 'boulder', shares: 'one stone that turns a twin course aside' }),
  Object.freeze({ noun: 'loom', shares: 'a frame that holds while warp and weft change' }),
  Object.freeze({ noun: 'shuttle', shares: 'flies on every pass, the loosest part of the weave' }),
  Object.freeze({ noun: 'honeycomb', shares: 'wax cells that hold smaller cells of their own' }),
]) });
export const CAST = Object.freeze([
  part('near misses', 'river', 'water', 'river', 'variants of an event ranked by nearness to what happened', 'side channels of water that rejoin or dry', 'analogy.history',
    'the river covers slips that branch in time, not a timeless feature like Leonardo\'s sex'),
  part('the triggering event', 'bee', 'pollen', 'river', 'an event already surrounded by unchosen alternatives', 'a swarm crossing the river at one bend', 'analogy.history',
    'pollen drifts by chance; the order of replays is set by the mind, not by the wind'),
  part('a small difference', 'boulder', 'stone', 'river', 'two histories almost alike until one feature differs', 'one stone diverting a twin channel', 'analogy.history',
    'a stone diverts by force; in the mind the difference is a judgement of nearness'),
  part('nested stability', 'loom', 'iron', 'loom', 'constants fix parameters, which fix variables', 'an iron frame, a warp and a flying weft', 'analogy.weave',
    'a loom cannot show one thread being warp in one game and shuttle in another'),
  part('a variable', 'shuttle', 'brass', 'loom', 'the loosest feature, slipped without thought', 'a brass shuttle flying on every pass', 'analogy.weave',
    'the shuttle moves on schedule; a mind slips variables when the context invites it'),
  part('frames within frames', 'honeycomb', 'wax', 'chests', 'a slot of a frame holds a whole frame, squashed to fit', 'soft wax chests pushed into each other\'s drawers', 'analogy.frames',
    'drawers have sharp edges; real frames blur, and nothing here shows how a frame hands over'),
]);

// An independent count of drawers by depth, for the proof.
function countDrawers(frame, depth, o) { const out = Array(depth).fill(0); (function go(n, d, path) { if (d >= depth || !FRAMES[n]) return; for (const s of Object.keys(FRAMES[n])) { out[d] += 1; go(o[`${path}${s}`] ?? FRAMES[n][s], d + 1, `${path}${s}.`); } })(frame, 0, ''); return out; }
export const PROOFS = Object.freeze({
  'analogy.history': P('all 255 variants of eight features are ordered by both rules into total orders that rank the one-change late variant first, and the two orders disagree on thousands of pairs', () => {
    const a = [...VARIANTS].sort(byChanges); const b = [...VARIANTS].sort(byEarliest);
    const r = every(VARIANTS, (v) => (a.includes(v) && b.includes(v) && popcount(v) >= 1 && firstChange(v) >= 0) || 'variant');
    if (!r.ok) return r;
    return a[0] === 1 && b[0] === 128 && DIS > 1000 ? r : fail(r.cases, `orders ${a[0]} ${b[0]} ${DIS}`);
  }),
  'analogy.weave': P('freezing frame and warp, the 24 weft values give cloths that are all one cloth with every colour moved; each of the other 15 frame and warp settings gives a cloth outside that family', () => {
    let cases = 0;
    for (const c of FAMILY) { cases += 1; if (!sameUpToShift(FAMILY[0], c)) return fail(cases, 'family'); }
    for (const o of OTHERS) { cases += 1; if (sameUpToShift(FAMILY[0], o)) return fail(cases, 'other'); }
    return { ok: true, cases };
  }, { cases: 39, domain: '24 weft values and the 15 other frame and warp settings' }),
  'analogy.frames': P('in 24 situations (two frames, twelve qualifiers) filling to depth 3 opens drawers exactly as an independent count does; the ball\'s shape is fixed in one ladder, loose in the other, and left unresolved', () => {
    const r = every(SITUATIONS, ({ f, o }) => (fill(f, 3, o).counts.join() === countDrawers(f, 3, o).join()) || 'count');
    return r.ok && governs('ball shape') === null && governs('weather') === 'parameter' ? r : fail(r.cases, 'ladders');
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Counterfactual thinking; Frame (artificial intelligence); Weaving, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Frame_(artificial_intelligence)',
  note: 'A deep dive planned for an analogy station that has no episode, hosted on episode 9 and branching from "A law for each level". The history, weave and chests are our own models; every ranking, family and drawer count is computed; how frame conflicts are settled is left open, as in the chapter.',
});

const SETS = { ...SETS0, loom: stood(SETS0.loom, fixLoom), chests: stood(SETS0.chests, fixChests) };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
