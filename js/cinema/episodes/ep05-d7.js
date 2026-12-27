/**
 * Episode 5, deep dive 7: "Stacks of keys, verbs and nouns" (plan s2.dv8; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the scene "network". A ship sails a water map between harbours G and D with two lanterns on its mast, home
 * and current: a gigue's key plan as a stack. A rack of brass bowler hats holds the verbs a nested sentence still owes, lifted
 * in reverse as they arrive; a listener with a short rack drops one. A gold bead walks nested stone frames of FANCY NOUN,
 * words falling into a tray as it goes, down into a smaller copy and back. Every key, pending verb, push and walk is
 * computed here; the phrase is our own, not the book's.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { solidity, settle } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { NOTE, rng } from '../../core/geb/recursion-cinema.js';
import { rod, opened } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

// ---- the gigue's key plan ------------------------------------------------------------------------------------------------
/** A section moves the current key: 'A' goes from home to its dominant (push), 'B' from the dominant home (pop). A repeat of
 *  A jumps back to the start, home, first. Returns the stack after each section. */
export function keyPlan(form, home) {
  const dom = (home + 7) % 12; let st = [home]; const out = [];
  for (const s of form) { if (s === 'A') st = [home, dom]; else st = st.length > 1 ? st.slice(0, -1) : st; out.push(st); }
  return out;
}
const FORMS = Object.freeze(['AABB', 'AB', 'ABB', 'AA']);
const restsAtEnd = (form, home) => { const st = keyPlan(form, home).at(-1); return st.length === 1 && st[0] === home; };
const HOME = 7; // the gigue in G

// ---- the nested sentence ----------------------------------------------------------------------------------------------------
/** A sentence nested d deep, verbs at the end (our own words): subjects first, then verbs in reverse. */
const SUBJ = ['the man', 'the dog', 'the boy', 'the cat', 'the girl', 'the fox'];
const VERB = ['limped', 'bit', 'fed', 'chased', 'saw', 'found'];
export const nestedSentence = (d) => [...Array.from({ length: d }, (_, i) => ({ w: SUBJ[i % 6] + (i < d - 1 ? ' that' : ''), open: i })), ...Array.from({ length: d }, (_, i) => ({ w: VERB[(d - 1 - i) % 6], close: d - 1 - i }))];
export const flatSentence = (d) => Array.from({ length: d }, (_, i) => [{ w: SUBJ[i % 6], open: i }, { w: VERB[i % 6], close: i }]).flat();
/** The verbs still owed after each word, and the most at any moment. */
export const pending = (words) => { let n = 0; let peak = 0; const out = words.map((x) => { if (x.open !== undefined) n += 1; if (x.close !== undefined) n -= 1; peak = Math.max(peak, n); return n; }); return { out, peak }; };
const SENT = nestedSentence(3);

// ---- FANCY NOUN, walked ---------------------------------------------------------------------------------------------------
/** Our phrase, word by word with the level of FANCY NOUN it is read in (1 is the outer call). */
const PHRASE = Object.freeze([['the', 1], ['round', 1], ['loaves', 1], ['that', 1], ['the', 2], ['green', 2], ['goat', 2], ['with', 2], ['no', 3], ['bell', 3], ['nibbled', 1]].map(([w, lv]) => Object.freeze({ w, lv })));
/** A random walk of FANCY NOUN: after its ORNATE NOUN it takes the relative door with chance p, the preposition door with
 *  chance q, else it ends. Returns how many FANCY NOUN calls the walk made, or null past the cap. */
export function fancyWalk(r, p = 0.25, q = 0.25, cap = 10000) {
  let calls = 0; const go = (d) => { calls += 1; if (calls > cap) return false; const u = r(); if (u < p + q) return go(d + 1); return true; };
  return go(1) ? calls : null;
}
const levelTrace = (phrase) => { let d = 1; let peak = 1; let pushes = 0; let pops = 0; for (const x of phrase) { while (x.lv > d) { d += 1; pushes += 1; } while (x.lv < d) { d -= 1; pops += 1; } peak = Math.max(peak, d); } return { pushes, pops, peak }; };

// ---- scenery: gigue -----------------------------------------------------------------------------------------------------------
const SEA = Object.freeze({ id: 'sea', kind: 'water', material: 'water', channel: 1, pos: [0, -1.2, 0], radius: 5.0 });
const HARB = { G: [-2.8, -1.15, 0.8], D: [2.6, -1.15, -0.4] };
const PIERS = Object.freeze(Object.entries(HARB).map(([k, p]) => Object.freeze({ id: `pier${k}`, kind: 'slab', material: 'stone', channel: 2, pos: [p[0], p[1] + 0.05, p[2] - 0.6], size: [1.4, 0.3, 0.5] })));
/** Each pier stands on two thin piles down through the water. */
const PILES = Object.freeze(PIERS.flatMap((p) => [-0.5, 0.5].map((dx, i) => rod(`${p.id}-pile${'LR'[i]}`, [p.pos[0] + dx, p.pos[1] - p.size[1] / 2, p.pos[2]], { thick: 0.03 }))));
const AFLOAT = 'the ship floats on the water, which is drawn as grains';
/** The ship's place at local time: G until 4, sails to D by 9, jumps back to G at 10.6 (the repeat), to D by 14.6, home by 20. */
const SHIP_PLAN = [[0, 'G'], [4, 'G'], [9, 'D'], [10.6, 'D'], [10.7, 'G'], [11.2, 'G'], [14.6, 'D'], [16, 'D'], [20.4, 'G']];
function shipAt(local) {
  let i = 0; while (i + 1 < SHIP_PLAN.length && SHIP_PLAN[i + 1][0] <= local) i += 1;
  const [t0, a] = SHIP_PLAN[i]; const [t1, b] = SHIP_PLAN[Math.min(i + 1, SHIP_PLAN.length - 1)];
  const u = t1 > t0 ? Math.max(0, Math.min(1, (local - t0) / (t1 - t0))) : 1; const e = u * u * (3 - 2 * u);
  return HARB[a].map((x, d) => x + (HARB[b][d] - x) * e + (d === 0 ? 0.9 : d === 2 ? 0.6 : 0));
}
/** Which sections have been played by local time, and the stack of keys. */
const SECTION_AT = [4, 10.7, 16];
const keysAt = (local) => { const k = SECTION_AT.filter((t) => t <= local).length + (local >= 20.4 ? 1 : 0); const plan = keyPlan('AABB', HOME); return k ? plan[Math.min(3, k - 1)] : [HOME]; };
const shipBodies = (p, s, cur, homeDim) => [
  { id: 'hull', kind: 'slab', material: 'wax', channel: 3, tint: '#6b4a2e', pos: [p[0], p[1] + 0.12, p[2]], size: [1.2, 0.26, 0.42] },
  { id: 'mast', kind: 'bar', material: 'brass', channel: 3, a: [p[0], p[1] + 0.25, p[2]], b: [p[0], p[1] + 1.6, p[2]], thick: 0.03 },
  { id: 'home', kind: 'spheres', material: 'glass', channel: 3, tint: homeDim ? '#3a3020' : '#ffd36b', radius: 0.11, points: [[p[0] + 0.18, p[1] + 1.35, p[2]]] },
  { id: 'cur', kind: 'spheres', material: 'glass', channel: 3, tint: cur, radius: 0.11, points: [[p[0] - 0.18, p[1] + 1.0, p[2]]] },
].map((b) => on(b, s, { float: AFLOAT }));
const SCORE = Object.freeze({ id: 'score', kind: 'band', material: 'thread', channel: 2, path: Array.from({ length: 30 }, (_, i) => [-4.2 + i * 0.29, 2.0 + 0.12 * Math.sin(i * 0.7), -0.6]), width: 0.4, twist: 0, float: 'a diagram: the score drawn as a ribbon over the voyage' });

// ---- scenery: the rack of hats ----------------------------------------------------------------------------------------------
const RACK = Object.freeze({ id: 'rack', kind: 'bar', material: 'iron', channel: 1, a: [-3.4, 0.6, 0], b: [1.4, 0.6, 0], thick: 0.06 });
const POSTS = Object.freeze([[-3.4, 0.6, 0], [1.4, 0.6, 0]].map((p, i) => Object.freeze({ id: `post${i}`, kind: 'bar', material: 'iron', channel: 1, a: [p[0], -1.9, 0], b: p, thick: 0.06 })));
const PEG = (j) => [-2.6 + j * 1.2, 0.6, 0];
// a hat hangs in front of the rack on a short peg that runs forward and up into its crown
const HAT_Z = 0.5;
const HAT = (j, y = 0, id = `hat${j}`) => ({ id, kind: 'bowl', material: 'brass', channel: 2, tint: ['#5a4632', '#3d4a5a', '#5a3d3d', '#3d5a44'][j % 4], pos: [PEG(j)[0], PEG(j)[1] - 0.05 + y, HAT_Z], radius: 0.42, depth: 0.32, rot: [Math.PI, 0, 0] });
const PEGS = Object.freeze([0, 1, 2].map((j) => Object.freeze({ id: `rack-peg${j}`, kind: 'bar', material: 'iron', channel: 1, a: [PEG(j)[0], 0.6, 0.06], b: [PEG(j)[0], 0.82, HAT_Z], thick: 0.025 })));
const SMALL_RACK = Object.freeze({ id: 'small', kind: 'bar', material: 'iron', channel: 1, a: [2.4, -0.4, 0], b: [4.2, -0.4, 0], thick: 0.05 });
const SMALL_POSTS = Object.freeze([2.4, 4.2].map((x, i) => rod(`small-post${'LR'[i]}`, [x, -0.45, 0], { thick: 0.05, tint: undefined })));
const SMALL_X = (j) => 2.8 + j * 0.65 - (j === 2 ? 0.3 : 0); const SMALL_Z = 0.36;
const SMALL_PEGS = Object.freeze([0, 1, 2].map((j) => Object.freeze({ id: `small-peg${j}`, kind: 'bar', material: 'iron', channel: 1, a: [SMALL_X(j), -0.4, 0.05], b: [SMALL_X(j), -0.25, SMALL_Z], thick: 0.02 })));
const WORD_T0 = 3.0; const WORD_DT = 1.6;

// ---- scenery: FANCY NOUN ------------------------------------------------------------------------------------------------------
const FRAME = (k) => { const w = 9.0 - 2.6 * (k - 1); const h = 4.2 - 1.3 * (k - 1); const c = [0.0 + 0.4 * (k - 1), 0.5 - 0.45 * (k - 1)]; return { c, w, h }; };
// the sides run between the top and the bottom, so the stones of a frame meet and never overlap
const walls = (k) => { const { c, w, h } = FRAME(k); const t = 0.12; return [[c[0], c[1] + h / 2, w, t], [c[0], c[1] - h / 2, w, t], [c[0] - w / 2, c[1], t, h - t], [c[0] + w / 2, c[1], t, h - t]].map(([x, y, sw, sh], i) => Object.freeze({ id: `w${k}${i}`, kind: 'slab', material: 'stone', channel: 1, pos: [x, y, 0], size: [sw, sh, 0.35] })); };
const WALLS = Object.freeze([1, 2, 3].flatMap(walls));
/** The outer frame stands on two rods to the floor; each copy rests on two short posts on the bottom of the frame around it. */
const FRAME_POSTS = Object.freeze([1, 2, 3].flatMap((k) => { const { c, w, h } = FRAME(k); const y = c[1] - h / 2 - 0.06; const below = k === 1 ? -1.9 : FRAME(k - 1).c[1] - FRAME(k - 1).h / 2 + 0.06;
  return [-0.3, 0.3].map((f, i) => rod(`frame${k}-post${'LR'[i]}`, [c[0] + f * w, y, 0], { floorY: below, thick: 0.03, material: 'stone', tint: '#4a4640' })); }));
const WALKER = 'a diagram: the walker drawn as a bead on the network';
const STATION = (() => { const xs = {}; return PHRASE.map((x) => { const f = FRAME(x.lv); xs[x.lv] = (xs[x.lv] ?? 0) + 1; return [f.c[0] - f.w / 2 + 0.55 + (xs[x.lv] - 1) * (x.lv === 1 ? 0.75 : 0.7), f.c[1] + f.h / 2 - 0.45, 0.25]; }); })();
STATION[STATION.length - 1] = [FRAME(1).c[0] + FRAME(1).w / 2 - 0.6, FRAME(1).c[1] + FRAME(1).h / 2 - 0.45, 0.25];
const W_T0 = 3.4; const W_DT = 1.9;
const beadAt = (local) => { const k = Math.max(0, Math.min(PHRASE.length - 1, Math.floor((local - W_T0) / W_DT))); const u = Math.max(0, Math.min(1, (local - W_T0 - k * W_DT) / 0.8)); const a = STATION[Math.max(0, k - 1)]; const b = STATION[k]; const e = u * u * (3 - 2 * u); return local < W_T0 ? STATION[0] : a.map((x, d) => x + (b[d] - x) * e + (d === 2 ? 0.3 * Math.sin(Math.PI * e) : 0)); };
const wordsAt = (local) => (local < W_T0 ? 0 : Math.min(PHRASE.length, 1 + Math.floor((local - W_T0) / W_DT)));
const THREAD = Object.freeze({ id: 'thread', kind: 'tubes', material: 'thread', channel: 3, paths: [STATION.map((p) => [p[0], p[1] - 0.2, 0.2])], thick: 0.025, float: 'a diagram: the path the walk took, drawn as a thread' });
const TRAY = Object.freeze({ id: 'tray', kind: 'slab', material: 'stone', channel: 2, tint: '#4a4640', pos: [0.4, -2.25, 0.3], size: [8.6, 0.12, 0.8] });
const PROSE = (n) => ({ id: `prose${n}`, kind: 'text', text: PHRASE.slice(0, n).map((x) => x.w).join(' '), pos: [0.4, -1.95, 0.45], height: 0.27, font: 'serif', material: 'chalk', channel: 3 });

// ---- forms --------------------------------------------------------------------------------------------------------------------
const SETS = {
  gigue: (b) => { b.prop(SEA, 1600, { k: 0.5 }); for (const p of PIERS) b.prop(p, 300, { k: 0.6 }); b.prop(SCORE, 700, { k: 0.8 }); for (const s of shipBodies(HARB.G.map((x, d) => x + (d === 0 ? 0.9 : d === 2 ? 0.6 : 0)), 1, '#fff', false)) b.prop(s, 70, { k: 0.6 }); },
  hats: (b) => { b.prop(RACK, 300); for (const p of POSTS) b.prop(p, 200); b.prop(SMALL_RACK, 200); for (let j = 0; j < 3; j += 1) b.prop(HAT(j), 260, { k: 0.7 }); },
  ornate: (b) => { for (const w of WALLS) b.prop(w, 90, { k: 0.6 }); b.prop(TRAY, 400, { k: 0.5 }); b.prop(THREAD, 500, { k: 0.8 }); b.prop({ id: 'bead', kind: 'spheres', material: 'gold', channel: 2, radius: 0.13, points: [STATION[0]] }, 200, { k: 1 }); b.text(PROSE(PHRASE.length), 30); },
};

// ---- the screenplay -------------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep05d7',
  title: 'Stacks of keys, verbs and nouns',
  scenes: [
    {
      id: 'gigue', dur: 28, title: 'A gigue\'s voyage',
      beats: [
        { at: 0.4, say: 'A gigue in G: two lanterns on the mast, home key and current key.' },
        { at: 4.6, say: 'The first half sails from G to D: home stays G, current is D.' },
        { at: 10.0, say: 'The repeat jumps straight back to G, and sails to D again.' },
        { at: 14.8, say: 'The second half sails from D home; the two lanterns merge.', concept: 'push and pop' },
        { at: 19.8, say: 'Only then can the piece rest. The ear keeps two lanterns, no more.' },
        { at: 24.6, say: 'In quick modulations home is lost; the score finds it again.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(0, 2.4, 10.6, 0, -0.6, 9.6) }, { at: 14, ...cam(0.6, 2.2, 10.0, 0.4, -0.4, 9.2) }, { at: 28, ...cam(-0.2, 2.6, 10.4, -0.2, -0.3, 9.6) }],
        [[0, [-0.2, 0.0, 0], 7.4]]),
      shots: [{ at: 0.4, key: 'gigue', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'hats', dur: 30, title: 'Verbs at the end',
      beats: [
        { at: 0.4, say: 'A sentence whose verbs come at the end, as in German.' },
        { at: 4.8, say: 'Each clause opened hangs a hat: a verb still owed.' },
        { at: 9.4, say: 'At the end the verbs arrive in reverse, each lifting its own hat.', concept: 'stack' },
        { at: 14.4, say: 'Grammar allows any depth; a listener holds only a few.' },
        { at: 19.0, say: 'A short rack overflows, and a hat falls: the sentence is lost.' },
        { at: 23.8, say: 'Said flat, one verb at a time, it needs one peg.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(-0.4, 0.6, 10.0, -0.6, 0.0, 8.8) }, { at: 30, ...cam(0.2, 0.8, 9.8, -0.2, 0.0, 8.8) }],
        [[0, [-1.0, 0.6, 0], 6.0], [15.2, [0.6, 0.2, 0], 8.2], [24.6, [-0.6, 0.0, 0], 7.2]]),
      shots: [{ at: 0.4, key: 'hats', dur: 2.8, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'ornate', dur: 30, title: 'FANCY NOUN, walked',
      beats: [
        { at: 0.4, say: 'A network for nouns: article, adjectives, noun. That is ORNATE NOUN.' },
        { at: 5.2, say: 'FANCY NOUN may add a clause or a phrase, made of FANCY NOUN.', concept: 'recursive transition network' },
        { at: 10.2, say: 'The bead walks, and each word it passes falls into the tray.' },
        { at: 15.0, say: 'At a door it enters a smaller copy, its way back noted.' },
        { at: 20.6, say: 'Two pushes, two pops: back out, the last word lands.' },
        { at: 25.2, say: 'A walk that always takes the door would never say a word.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0.4, 0.6, 11.4, 0.4, 0.1, 9.8) }, { at: 30, ...cam(0.6, 0.8, 11.0, 0.4, 0.1, 9.8) }],
        [[0, [0.2, 0.6, 0], 9.6]]),
      shots: [{ at: 0.4, key: 'ornate', dur: 2.8, stagger: 0.5, lift: 0.5 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Gigue, Modulation (music), Center embedding and Recursive transition network, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Center_embedding',
  note: 'A deep dive of episode 5. Captions, sentences and the phrase are our own; every key, pending verb, push and walk on screen is computed.',
});

// ---- the cast and its proofs -----------------------------------------------------------------------------------------------
const WALKS = Array.from({ length: 200 }, (_, s) => fancyWalk(rng(7000 + s)));
export const PROOFS = Object.freeze({
  'recursion.gigue': P('for 4 section orders in all 12 keys, a piece rests at its end exactly when the stack of keys is back to home alone', () => every(FORMS.flatMap((f) => Array.from({ length: 12 }, (_, h) => [f, h])), ([f, h]) => { const st = keyPlan(f, h).at(-1); return (restsAtEnd(f, h) === (st.length === 1) && st[0] === h && (f === 'AA' ? !restsAtEnd(f, h) : restsAtEnd(f, h))) || `${f} in ${NOTE[h]}`; }), { cases: 48, domain: 'section orders AABB, AB, ABB and AA (stopping half way) in each of 12 keys' }),
  'recursion.verbs': P('a sentence nested d deep owes d verbs at its peak, for d = 1 to 24, and the same said flat owes only one', () => every(Array.from({ length: 24 }, (_, d) => d + 1), (d) => (pending(nestedSentence(d)).peak === d && pending(flatSentence(d)).peak === 1 && pending(nestedSentence(d)).out.at(-1) === 0) || `d = ${d}`)),
  'recursion.ornate': P('walking the phrase pushes as often as it pops and peaks three deep; 200 seeded random walks of FANCY NOUN all halt, averaging near the expected 1 / (1 - p - q) = 2 calls', () => {
    const t = levelTrace(PHRASE); if (t.pushes !== t.pops || t.peak !== 3) return { ok: false, cases: 1, fault: JSON.stringify(t) };
    const r = every(WALKS, (c) => c !== null || 'did not halt'); if (!r.ok) return r;
    const mean = WALKS.reduce((a, b) => a + b, 0) / WALKS.length; return Math.abs(mean - 2) < 0.4 ? { ok: true, cases: 201 } : { ok: false, cases: 201, fault: `mean ${mean}` };
  }),
});
export const CAST = Object.freeze([
  part('the score that leads home', 'thread', 'thread', 'gigue', 'the written score keeps the home key when the ear loses it', 'a thread unwound on the way in leads back out',
    'recursion.gigue', 'a thread is followed backwards; the score is read forwards to the home key'),
  part('verbs still owed', 'bowl', 'brass', 'hats', 'each opened clause leaves a verb owed, paid back in reverse order', 'bowls set on a pile come off last first',
    'recursion.verbs', 'real listeners rephrase and recover from disorder; a strict stack cannot'),
  part('FANCY NOUN calling itself', 'labyrinth', 'stone', 'ornate', 'a door of the network leads into a smaller copy of the same network', 'a room that opens onto rooms of the same plan',
    'recursion.ornate', 'a labyrinth has a fixed number of rooms; the copies exist only when the walker reaches a door'),
  part('ORNATE NOUN, which calls nothing', 'pebble', 'stone', 'ornate', 'the innermost network reads words and makes no call: the floor', 'a solid pebble at the bottom that does not open',
    'recursion.ornate', 'a pebble is the end of nesting by size; ORNATE NOUN is the end because it has no door'),
]);

// ---- labels and bodies ---------------------------------------------------------------------------------------------------------
const TINTS = ['#e07a4a', '#7ae0a8', '#7aa8e0', '#e07ad0'];
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'gigue') {
    const st = keysAt(local); const p = shipAt(local);
    L('G', 'harbour G', [HARB.G[0], HARB.G[1] - 0.45, HARB.G[2]], { alpha: end(1.0, 1.8) }); L('D', 'harbour D', [HARB.D[0], HARB.D[1] - 0.45, HARB.D[2]], { alpha: end(1.0, 1.8) });
    L('keys', `home ${NOTE[st[0]]} · current ${NOTE[st.at(-1)]} · ${st.length === 1 ? 'at rest' : 'tension'}`, [p[0], p[1] + 2.0, p[2]], { tone: st.length === 1 ? 'gold' : 'ember', size: 'sm', alpha: end(1.0, 1.8) });
    L('sec', ['', 'A: G → D', 'A again: back to G, to D', 'B: D → G', 'B again'][Math.min(4, SECTION_AT.filter((t) => t <= local).length + (local >= 20.4 ? 1 : 0))], [0, 2.75, 0], { alpha: end(4.6, 5.4) });
    L('pitch', 'perfect pitch names keys; it is not what keeps the stack', [0, -2.55, 0.8], { tone: 'dim', alpha: fade(local, 20.0, 20.8, 24.0, 24.4) });
    L('quick', 'quick modulations: the current lantern flickers, home fades', [0, -2.55, 0.8], { tone: 'ember', alpha: end(24.8, 25.6) });
  }
  if (scene.id === 'hats') {
    const k = Math.max(-1, Math.min(SENT.length - 1, Math.floor((local - WORD_T0) / WORD_DT))); const { out: owe, peak } = pending(SENT);
    L('sent', SENT.slice(0, k + 1).map((x) => x.w).join(' '), [-1.0, 2.4, 0], { size: 'sm', alpha: end(WORD_T0, WORD_T0 + 0.4) });
    L('owe', k < 0 ? '' : `verbs owed: ${owe[k]} · most at once: ${peak}`, [-1.0, 1.85, 0], { tone: 'gold', alpha: end(WORD_T0, WORD_T0 + 0.4) });
    L('short', 'a listener with two pegs', [3.3, -0.05, 0], { tone: 'dim', alpha: end(15.0, 15.8) });
    L('flat', `flat: ${flatSentence(3).map((x) => x.w).join(' ')} · owed at most ${pending(flatSentence(3)).peak}`, [-1.0, -2.35, 0.3], { alpha: end(24.2, 25.0) });
    L('wrong', 'verbs out of order lift a hat from the middle: the rack topples', [-1.0, -2.35, 0.3], { tone: 'ember', alpha: fade(local, 19.4, 20.2, 23.4, 23.8) });
  }
  if (scene.id === 'ornate') {
    const n = wordsAt(local); const lv = n ? PHRASE[n - 1].lv : 1; const t = levelTrace(PHRASE.slice(0, Math.max(1, n)));
    // each frame is named in its own clear corner (the outer at its foot, copy 2 at its top right, copy 3 at its foot), so on a phone no two names touch
    const place = { 1: (f) => [f.c[0] - f.w / 2 + 1.3, f.c[1] - f.h / 2 + 0.3], 2: (f) => [f.c[0] + f.w / 2 - 1.2, f.c[1] + f.h / 2 - 0.25], 3: (f) => [f.c[0] + 0.7, f.c[1] - f.h / 2 + 0.3] };
    [1, 2, 3].forEach((k) => { const f = FRAME(k); L(`f${k}`, k === 3 ? 'FANCY NOUN, copy 3 (only its ORNATE NOUN)' : `FANCY NOUN${k > 1 ? `, copy ${k}` : ''}`, [...place[k](f), 0.3], { tone: 'dim', alpha: end(2.0 + k * 0.6, 2.8 + k * 0.6) }); });
    L('stack', `depth ${lv} · pushes ${t.pushes} · pops ${t.pops}`, [3.2, 3.1, 0], { tone: 'gold', size: 'sm', alpha: fade(local, 3.4, 4.2, 25.0, 25.6) });
    // neighbouring words are written above and below the walk in turn, so they never touch
    PHRASE.forEach((x, i) => L(`w${i}`, x.w, [STATION[i][0], STATION[i][1] + (i % 2 ? -0.4 : 0.05), 0.3], { tone: i < n ? 'light' : 'dim', size: 'xs', alpha: end(2.4, 3.2) * (i < n ? 1 : 0.5) }));
    const mean = WALKS.reduce((a, b) => a + b, 0) / WALKS.length;
    L('walks', `200 random walks: all stop, ${mean.toFixed(2)} calls on average`, [-2.2, 3.25, 0], { alpha: end(25.6, 26.4) });
    L('never', 'always through the door: depth d with chance (1/2)ᵈ⁻¹, never zero', [-2.2, 2.75, 0], { tone: 'ember', alpha: end(26.4, 27.2) });
  }
  return out;
}
function bodiesAt(scene, local) {
  if (scene.id === 'gigue') {
    const s = solidity(local, 2.6, scene.dur + 0.05); const st = keysAt(local); const quick = local > 24.8;
    const cur = quick ? TINTS[Math.floor(local * 3) % 4] : st.length === 1 ? '#ffd36b' : '#e07a4a';
    return [on(SEA, s, { ripple: [shipAt(local)[0], shipAt(local)[2], local, 0.4] }), ...PIERS.map((p) => on(p, s)), ...PILES.map((p) => on(p, s)), on(SCORE, solidity(local, 24.6, scene.dur + 0.05)), ...shipBodies(shipAt(local), s, cur, quick && local > 26)];
  }
  if (scene.id === 'hats') {
    const s = solidity(local, 2.6, scene.dur + 0.05);
    const out = [on(RACK, s), ...POSTS.map((p) => on(p, s)), ...PEGS.map((p) => on(p, s)), on(SMALL_RACK, s), ...SMALL_POSTS.map((p) => on(p, s)), ...SMALL_PEGS.map((p) => on(p, s * solidity(local, 15.2, scene.dur + 0.05)))];
    SENT.forEach((x, i) => { if (x.open === undefined) return; const hungAt = WORD_T0 + i * WORD_DT; const lift = SENT.findIndex((y) => y.close === x.open); const liftAt = WORD_T0 + lift * WORD_DT; const up = local > liftAt ? settle(0, 1.4, local - liftAt, 3) : 0; out.push(on(HAT(x.open, up), s * solidity(local, hungAt, liftAt + 1.6), up > 0.01 ? { float: 'a hat lifted off its peg by the verb that pays it' } : {})); });
    // the short rack: two hats hung, the third falls
    [0, 1, 2].forEach((j) => { const t0 = 15.2 + j * 1.4; const fall = j === 2 && local > t0 + 0.6 ? settle(0, -2.0, local - t0 - 0.6, 2.4) : 0; out.push(on({ ...HAT(j, 0, `s${j}`), pos: [SMALL_X(j), -0.45 + fall, SMALL_Z], radius: 0.28, depth: 0.22 }, s * solidity(local, t0, scene.dur + 0.05), fall < -0.01 && fall > -1.4 ? { float: 'a hat falling from the short rack' } : {})); });
    return out;
  }
  if (scene.id === 'ornate') {
    const s = solidity(local, 2.6, scene.dur + 0.05); const n = wordsAt(local);
    return [...WALLS.map((w) => on(w, s)), ...FRAME_POSTS.map((w) => on(w, s)), on(TRAY, s), on({ id: 'bead', kind: 'spheres', material: 'gold', channel: 2, radius: 0.13, points: [beadAt(local)], float: WALKER }, s), on(THREAD, solidity(local, 21.0, scene.dur + 0.05)), on(PROSE(Math.max(1, n)), n ? s : 0)];
  }
  return [];
}

const filmOf = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  hats: "our own sentences",
  ornate: "our own phrase",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);
