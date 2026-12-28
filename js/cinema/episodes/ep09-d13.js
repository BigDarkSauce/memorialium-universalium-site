/**
 * Episode 9, deep dive 13: "Blocks, names and motives (the SHRDLU mechanisms)" (plan s5.dv21; docs/rebuild/geb-study/
 * phase3/dl-shrdlu.md). The plan was made for an AI station that has no episode; it is hosted here, after the analogy
 * dives, branching from "Chunks on a chessboard", because SHRDLU is a program whose top level is goals, objects and words.
 * Winograd's transcript is not reproduced: the blocks world, the sentences and the requests are our own, and every answer
 * is computed by our own small model of the mechanisms (js/core/geb/shrdlu-cinema.js).
 *   keyboard  a brass typesetting keyboard whose first two columns spell ETAOIN and SHRDLU (11 of the 12 commonest letters);
 *             the commentator's name plate shuffles into the designer's: the same letters.
 *   pointer   a beam lights every candidate for each of our phrases; a thread ties phrase to block, or a question comes back.
 *   knots     a thread tree of goals under an oak beam: why climbs one knot, how fans down; a loaded question finds no
 *             knot; twenty moves undone rebuild every past scene.
 *   sand      ownership rules on wax tablets checked on every object; can a pyramid hold a pyramid? search finds no example,
 *             so "I don't know", while the hand's own code forbids it and a trial topples.
 *   mould     a brass steeple mould fits no stack, then guides a build; a name pinned to the biggest block; word roots.
 *   bottle    the whole world in a glass bottle: what is inside counted, twenty requests, the ones it cannot take.
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import * as S from '../../core/geb/shrdlu-cinema.js';
import { plate, words, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { lab, set, cloud, trail, flame, tiles, every } from './ep01-parts.js';
import { stood, legs, rod, bar, floated } from './ep09-stand-f.js';
import { phonedPlay } from './ep07-stand.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a hanging thread sags';

const FLOOR = -1.9;
// ---- the numbers ------------------------------------------------------------------------------------------------------
const W = S.WORLD;
const PLAN = S.stackPlan(W, ['G1', 'G2', 'P1']);
const SHOWN = [1, 2, 0, 5, 17, 6, 7, 9].map((k) => S.PHRASES[k]);
// a history of twenty legal moves (our own), with snapshots, for undoing
const HIST = (() => { const r = seeded(21); let w = W.map((o) => ({ ...o })); const snaps = [w]; const ev = [];
  while (ev.length < 20) { const free = w.filter((o) => o.shape !== 'box' && !S.supported(w, o.id).length); const x = free[Math.floor(r() * free.length)];
    const spots = ['table', 'box', ...w.filter((o) => o.id !== x.id && o.shape === 'block' && !S.supported(w, o.id).length).map((o) => o.id)]; const to = spots[Math.floor(r() * spots.length)];
    if (to === x.on) continue; ev.push({ t: ev.length + 1, x: x.id, from: x.on, to }); w = w.map((o) => (o.id === x.id ? { ...o, on: to } : o)); snaps.push(w); }
  return { ev, snaps, end: w }; })();
const OWNED = W.filter((o) => S.owns(W, o.id)).map((o) => o.id);
const TAKEN = S.REQUESTS.filter(S.takes);

// ---- drawing a world ---------------------------------------------------------------------------------------------------
const TINT = { red: '#b23a2a', green: '#3f8a4a', blue: '#3a5ab0' };
// Y1 at 0.38, not 0.4: the scene check samples the table's top thinly, and 2 cm puts a sample under the gold block's foot
const COLX = { R1: -2.6, R2: -1.6, G1: -0.6, Y1: 0.38, BOX: 1.8 };
/** Pieces for a world: blocks as tinted wax (gold as gold), pyramids as three stepped slabs, the box as a brass tray. */
function drawWorld(w, { u = 0.34, base = [0, -1.4, 0], tag = 'w', lift = {} } = {}) {
  const out = []; const pos = new Map();
  const place = (o) => {
    if (pos.has(o.id)) return pos.get(o.id);
    let x; let y;
    if (o.on === 'table') { x = COLX[o.id] ?? 3.0 + 0.45 * w.filter((q) => q.on === 'table' && COLX[q.id] === undefined).findIndex((q) => q.id === o.id); y = 0; }
    else if (o.on === 'box') { const b = place(S.byId(w, 'BOX')); const k = S.supported(w, 'box').indexOf(o.id); x = b.x - 0.3 + k * 0.6; y = b.y + 0.1; }
    else { const b = place(S.byId(w, o.on)); x = b.x; y = b.y + S.byId(w, o.on).size[1] * u; }
    const p = { x: x + (lift[o.id]?.[0] ?? 0), y: y + (lift[o.id]?.[1] ?? 0) }; pos.set(o.id, p); return p;
  };
  for (const o of w) {
    const p = place(o); const [sw, sh] = o.size; const cx = base[0] + p.x * (u / 0.34); const cy = base[1] + p.y; const z = base[2];
    if (o.shape === 'block') out.push({ id: `${tag}-${o.id}`, kind: 'slab', material: o.colour === 'gold' ? 'gold' : 'wax', ...(TINT[o.colour] ? { tint: TINT[o.colour] } : {}), channel: 2, pos: [cx, cy + (sh * u * 0.98) / 2, z], size: [sw * u * 0.95, sh * u * 0.98, u * 0.95], g: 30 });
    else if (o.shape === 'pyramid') [0, 1, 2].forEach((k) => out.push({ id: `${tag}-${o.id}-${k}`, kind: 'slab', material: 'wax', tint: TINT[o.colour], channel: 2, pos: [cx, cy + ((sh * u) / 3) * (k + 0.5), z], size: [sw * u * (0.9 - k * 0.3), (sh * u) / 3, u * (0.9 - k * 0.3)], g: 12 }));
    else {
      out.push({ id: `${tag}-boxb`, kind: 'slab', material: 'brass', channel: 1, pos: [cx, cy + 0.03, z + 0.0125], size: [sw * u - 0.05, 0.06, u * 1.4 - 0.025], g: 30 });
      out.push({ id: `${tag}-boxl`, kind: 'slab', material: 'brass', channel: 1, pos: [cx - (sw * u) / 2, cy + (sh * u) / 2, z], size: [0.05, sh * u, u * 1.4], g: 20 });
      out.push({ id: `${tag}-boxr`, kind: 'slab', material: 'brass', channel: 1, pos: [cx + (sw * u) / 2, cy + (sh * u) / 2, z], size: [0.05, sh * u, u * 1.4], g: 20 });
      out.push({ id: `${tag}-boxk`, kind: 'slab', material: 'brass', channel: 1, pos: [cx, cy + (sh * u) / 2, z - u * 0.7], size: [sw * u - 0.05, sh * u, 0.05], g: 20 });
    }
  }
  return { out, where: (id) => { const p = pos.get(id); const o = S.byId(w, id); return [base[0] + p.x * (u / 0.34), base[1] + p.y + o.size[1] * u, base[2]]; } };
}
const table = (y = -1.4, extra = {}) => ({ kind: 'slab', material: 'wax', tint: '#6b4a2c', channel: 1, pos: [0, y - 0.1, 0], size: [8.2, 0.2, 2.6], g: 260, ...extra });

// ---- scene 1: the keyboard and the names ---------------------------------------------------------------------------------
const FROM = 'DRTONYEARRWIG'; const TO = 'TERRYWINOGRAD';
const PERM = (() => { const used = new Set(); return [...TO].map((c) => { const k = [...FROM].findIndex((d, i) => d === c && !used.has(i)); used.add(k); return k; }); })();
function keyboard(l) {
  const typed = Math.max(0, Math.min(12, Math.floor((l - 3) / 0.7))); const mix = fadeIn(l, 17, 21);
  const keyAt = (k) => [-2.6 + Math.floor(k / 6) * 0.7, 0.9 - (k % 6) * 0.42, 0];
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, pos: [-2.25, -0.15, -0.2], size: [1.8, 2.8, 0.2], g: 200, to: 1 },
    ...[...S.LINOTYPE].flatMap((c, k) => { const p = keyAt(k); const down = k === typed - 1 ? -0.08 : 0; return [
      { id: `key${k}`, kind: 'disc', material: 'brass', channel: 2, pos: [p[0], p[1], 0.05 + down], radius: 0.18, thick: 0.08, g: 30, to: 1 },
      { id: `kl${k}`, kind: 'text', text: c, pos: [p[0], p[1], 0.22 + down], height: 0.22, material: 'iron', channel: 3, to: 1 }]; }),
    ...[...S.LINOTYPE.slice(0, typed)].map((c, k) => ({ id: `slug${k}`, kind: 'text', text: c, pos: [0.0 + (k % 6) * 0.42, k < 6 ? 0.7 : -0.1, 0.1], height: 0.38, material: 'iron', channel: 3, grains: false, to: 1 })),
    // the name plate: letters slide from the commentator's order into the designer's
    { id: 'plate', kind: 'slab', material: 'stone', channel: 1, pos: [0, -0.3, -0.1], size: [7.6, 0.8, 0.12], g: 200, from: 1 },
    ...[...TO].map((c, i) => { const a = -3.3 + PERM[i] * 0.55; const b = -3.3 + i * 0.55; const x = a + (b - a) * mix; return { id: `nm${i}`, kind: 'text', text: c, pos: [x, -0.3 + 0.25 * Math.sin(Math.PI * mix) * (i % 2 ? 1 : -1), 0.15], height: 0.42, material: 'gold', channel: 3, grains: false, from: 1 }; }),
    { id: 'case', kind: 'slab', material: 'glass', channel: 2, pos: [0, -1.35, 0], size: [3.2, 0.8, 1.0], g: 160, from: 1 },
    ...drawWorld(W, { u: 0.12, base: [0, -1.72, 0], tag: 'mini' }).out.map((p) => ({ ...p, from: 1, g: 6 })),
  ];
  return out;
}

// ---- scene 2: the pointer ----------------------------------------------------------------------------------------------------
const phraseAt = (l) => SHOWN[Math.max(0, Math.min(SHOWN.length - 1, Math.floor((l - 3) / 3.1)))];
const LAMP = [0.4, 1.2, 1.0];
function pointer(l) {
  const f = phraseAt(l); const r = S.resolve(W, f.phrase, f.focus); const d = drawWorld(W, { tag: 'p' });
  const face = (id) => { const p = d.where(id); return [p[0], p[1] - (S.byId(W, id).size[1] * 0.34) / 2, 0.18]; };
  return [
    table(),
    ...d.out,
    { kind: 'bowl', material: 'brass', channel: 1, pos: LAMP, radius: 0.25, depth: 0.15, rot: [Math.PI, 0, 0], g: 30 },
    cloud('light', LAMP, [0.5, 0.3, 0.5], { g: 300, k: 1.2 }),
    ...[0, 1, 2, 3].map((k) => { const id = r.candidates[k]; const b = id ? face(id) : [LAMP[0], LAMP[1] - 0.35, LAMP[2]]; return { id: `beam${k}`, kind: 'bar', material: 'glass', channel: 3, a: [LAMP[0], LAMP[1] - 0.1, LAMP[2]], b: [b[0], b[1] + 0.05, b[2]], thick: 0.03, alpha: id ? 1 : 0, grains: false }; }),
    { id: 'tie', kind: 'tubes', material: 'thread', channel: 3, paths: [[[0, -1.38, 1.32], r.pick ? face(r.pick) : [0, 1.0, 0.3]]], thick: 0.02, alpha: r.pick ? 1 : 0, grains: false },
  ];
}

// ---- scene 3: the knots -----------------------------------------------------------------------------------------------------
const T = PLAN.tree; const depthOf = (n) => (T[n].parent === null ? 0 : 1 + depthOf(T[n].parent));
const knotAt = (() => { const byD = new Map(); T.forEach((n) => { const d = depthOf(n.id); byD.set(d, [...(byD.get(d) ?? []), n.id]); });
  const m = new Map(); for (const [d, ids] of byD) ids.forEach((id, k) => m.set(id, [-3.0 + ((k + 0.5) / ids.length) * 6.0, 1.3 - d * 0.95, 0])); return (id) => m.get(id); })();
const LEAF = T.findIndex((n) => n.say === 'put P3 on table');
const focusAt = (l) => { const chain = [LEAF]; while (T[chain.at(-1)].parent !== null) chain.push(T[chain.at(-1)].parent); const k = Math.floor((l - 4) / 2.2); return k < 0 ? null : k < chain.length ? chain[k] : 0; };
function knots(l) {
  const f = focusAt(l); const howMode = l > 13.6 && l < 18.6;
  return [
    { kind: 'bar', material: 'root', channel: 1, a: [-3.6, 2.0, 0], b: [3.6, 2.0, 0], thick: 0.12, g: 120 },
    { kind: 'tubes', material: 'thread', channel: 2, paths: [[[0, 1.88, 0], knotAt(0)], ...T.filter((n) => n.parent !== null).map((n) => [knotAt(n.parent), knotAt(n.id)])], thick: 0.02, g: 400 },
    { kind: 'spheres', material: 'gold', channel: 2, points: T.map((n) => knotAt(n.id)), radius: 0.09, g: 200 },
    { id: 'focus', kind: 'spheres', material: 'brass', channel: 3, points: howMode ? T[0].kids.map(knotAt).map((p) => [p[0], p[1], 0.12]) : [f === null ? knotAt(LEAF) : knotAt(f)].map((p) => [p[0], p[1], 0.12]), radius: 0.15, grains: false },
    // the loaded question: a knot that is not on the tree
    { kind: 'cloud', material: 'light', body: false, g: 200, from: 1, points: (j, n) => { const a = (j / n) * Math.PI * 2; return [2.8 + 0.18 * Math.cos(a), -1.6 + 0.18 * Math.sin(a), 0]; } },
  ];
}

// ---- scene 4: the sand tray -----------------------------------------------------------------------------------------------------
function sand(l) {
  const k = Math.max(0, Math.min(W.length - 1, Math.floor((l - 3) / 0.9))); const d = drawWorld(W, { tag: 's', base: [0.3, -1.4, 0] });
  const tip = d.where(W[k].id); const topple = Math.min(1, Math.max(0, (l - 21) / 1.2));
  const p1 = d.where('P1');
  return [
    cloud('sand', [0.3, -1.45, 0], [7.4, 0.05, 2.2], { g: 700, k: 0.6 }),
    ...d.out,
    { kind: 'bar', material: 'brass', channel: 3, a: [tip[0] + 0.5, tip[1] + 1.0, 0.4], b: [tip[0], tip[1] + 0.05, 0.2], thick: 0.025, grains: false },
    ...OWNED.map((id) => { const p = d.where(id); return { id: `own-${id}`, kind: 'disc', material: 'gold', channel: 3, pos: [p[0], p[1] + 0.06, 0.2], radius: 0.07, thick: 0.03, alpha: fadeIn(l, 3 + W.findIndex((o) => o.id === id) * 0.9, 3.6 + W.findIndex((o) => o.id === id) * 0.9), grains: false }; }),
    ...plate('rule1', 'the blue pyramid is mine', [-2.0, 1.0, -0.6], { height: 0.18 }),
    ...plate('rule2', 'mine: every block not red\nthat supports no pyramid', [1.9, 0.95, -0.6], { height: 0.18 }),
    // the trial: a pyramid set on a pyramid tilts and falls
    ...[0, 1, 2].map((q) => ({ id: `try${q}`, kind: 'slab', material: 'wax', tint: '#b23a2a', channel: 3, pos: [p1[0] + 0.5 * topple, p1[1] + 0.12 + q * 0.11 - 0.4 * topple * topple, 0.3], size: [0.3 - q * 0.09, 0.11, 0.3 - q * 0.09], rot: [0, 0, -1.2 * topple], alpha: fadeIn(l, 19.6, 20.2), grains: false })),
  ];
}

// ---- scene 5: the mould ---------------------------------------------------------------------------------------------------------
const STACKS = S.stacksOf3(W);
const EV = PLAN.events; const BUILD_T0 = 12; const STEP = 2.2;
function worldAt(l) { const k = Math.max(0, Math.min(EV.length, Math.floor((l - BUILD_T0) / STEP) + 1)); let w = W; for (const e of EV.slice(0, k)) w = w.map((o) => (o.id === e.x ? { ...o, on: e.to } : o)); return w; }
const mouldPath = (x, y, u = 0.34) => { const h1 = 2 * u; const h2 = u; const h3 = u; const w = 2 * u;
  return [[[x - w / 2, y, 0.25], [x - w / 2, y + h1, 0.25], [x - u / 2, y + h1, 0.25], [x - u / 2, y + h1 + h2, 0.25], [x, y + h1 + h2 + h3, 0.25], [x + u / 2, y + h1 + h2, 0.25], [x + u / 2, y + h1, 0.25], [x + w / 2, y + h1, 0.25], [x + w / 2, y, 0.25]]]; };
function mould(l) {
  const w = worldAt(l); const d = drawWorld(w, { tag: 'm' });
  const over = l < BUILD_T0 ? (Math.floor((l - 2) / 4) % 2 ? 'G1' : 'R1') : 'G1'; const p = d.where(over); const base = [p[0], -1.4];
  const big = d.where(S.biggest(W));
  return [
    table(),
    ...d.out,
    { id: 'mould', kind: 'tubes', material: 'brass', channel: 3, paths: mouldPath(base[0], base[1] + 0.25 * (1 - fadeIn(l, 2, 3.5))), thick: 0.025, grains: false },
    { id: 'tag', kind: 'slab', material: 'iron', channel: 3, pos: [big[0], big[1] - 0.35, 0.177], size: [0.4, 0.14, 0.03], alpha: fadeIn(l, 22, 23), grains: false },
  ];
}

// ---- scene 6: the bottle ----------------------------------------------------------------------------------------------------------
function bottle(l) {
  const flick = 0.5 + 0.5 * Math.sin(l * 13) * Math.sin(l * 3.1);
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, FLOOR - 0.15, 0], size: [8.4, 0.3, 2.6], g: 200 },
    { kind: 'slab', material: 'glass', channel: 2, pos: [-1.0, -0.7, 0], size: [3.4, 2.2, 1.6], g: 300 },
    { kind: 'bar', material: 'glass', channel: 2, a: [0.7, -0.7, 0], b: [1.6, -0.7, 0], thick: 0.35, g: 80 },
    table(-1.7, { pos: [-1.0, -1.75, 0], size: [3.0, 0.08, 1.3] }),
    ...drawWorld(W, { u: 0.16, base: [-1.0, -1.7, 0], tag: 'b' }).out.map((p) => ({ ...p, g: 8 })),
    { kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, paths: [[[-2.66, -0.74, 0], [-2.4, -0.6, 0], [-1.0, 0.25, 0], [0.4, -0.6, 0], [0.66, -0.74, 0]]], thick: 0.01, g: 60 },
    // outside the glass: a flickering bulb and its chain of chores running off
    flame([2.6, 0.9, 0], { g: 260, h: 0.3, w: 0.18 }),
    { kind: 'spheres', material: 'glass', channel: 2, points: [[2.6, 1.0, 0]], radius: 0.22, alpha: 0.4 + 0.6 * flick, g: 60 },
    { kind: 'tubes', material: 'iron', channel: 2, paths: Array.from({ length: 7 }, (_, k) => Array.from({ length: 9 }, (_, q) => { const a = (q / 8) * Math.PI * 2; return [2.4 + k * 0.32 + 0.14 * Math.cos(a), 0.45 - k * 0.26 + 0.08 * Math.sin(a), (k % 2) * 0.08 * Math.sin(a)]; })), thick: 0.018, g: 200 },
  ];
}

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({keyboard: [[0, [-0.53, 0.36, -0.03], 6.86], [8, [-0.25, -0.31, -0.02], 7.25], [16.9, [-0.01, -0.93, 0.02], 7.6]], pointer: [[0, [-0.01, 0.32, -0.29], 7.0], [6.2, [0.06, -0.17, -0.13], 7.0]], knots: [[0, [0.02, 1.01, -0.02], 7.8], [5.2, [0.02, 0.05, -0.01], 7.8]], sand: [[0, [0.13, 0.37, -0.25], 7.72], [7.9, [0, -0.18, -0.12], 7.43]], mould: [[0, [-0.06, 0.21, -0.14], 7.6], [5.8, [-0.14, -0.93, 0.12], 7.6], [22.5, [-0.6, -0.99, 0.1], 7.6]], bottle: [[0, [0.4, 0.55, -0.1], 7.6], [5.6, [0.7, -0.55, -0.01], 7.6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d13',
  title: 'Blocks, names and motives (the SHRDLU mechanisms)',
  scenes: [
    {
      id: 'keyboard', dur: 28, title: 'Two halves of a string',
      beats: [
        { at: 0.5, say: 'A typesetter\'s keyboard: its first columns spell ETAOIN, then SHRDLU.' },
        { at: 5.2, say: `Roughly the commonest letters of English: ${S.topOverlap(12)} of the top 12.` },
        { at: 10.0, say: 'The program took one half for its name; the visitor, the other.' },
        { at: 14.8, say: 'The commentator\'s name, Tony Earrwig, rearranges into the designer\'s.' },
        { at: 20.4, say: 'Its world is a toy: blocks on a table, under glass.' },
        { at: 24.4, say: 'Every sentence here is our own; the mechanisms are what we model.' },
      ],
      camera: [VIEW(1, [-0.6, 0.3, 7.6], [-0.6, 0.1, 0], 6.8), VIEW(14, [0, 0.2, 8.0], [0, -0.3, 0], 7.6), VIEW(28, [0, 0.2, 8.0], [0, -0.6, 0], 7.6)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 14.4, dur: 1.6, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'pointer', dur: 30, title: 'Which one?',
      beats: [
        { at: 0.5, say: 'The beam lights every object a phrase could mean.' },
        { at: 4.4, say: '"The pyramid": three candidates, no focus. It asks which.' },
        { at: 8.8, say: 'Once one has just been mentioned, focus picks it, and says so.' },
        { at: 13.4, say: '"A small one" after "the big red block": the contrast fills the noun.' },
        { at: 18.0, say: 'Recency can guess wrong; saying the guess aloud lets you correct it.' },
        { at: 23.0, say: 'There are no eyes here: the beam is a search through a list.' },
      ],
      camera: [VIEW(1, [0, 1.6, 7.0], [0, -0.6, 0], 7.6), VIEW(15, [0.4, 1.8, 6.8], [0, -0.6, 0], 7.6), VIEW(30, [0, 1.6, 7.0], [0, -0.5, 0], 7.6)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'knots', dur: 30, title: 'Why and how',
      beats: [
        { at: 0.5, say: 'Each request grows a tree of goals: subgoals hang below, knotted.' },
        { at: 4.4, say: 'Why move the red pyramid? To clear a block. Why that? One knot up.' },
        { at: 9.0, say: 'The chain of whys ends at the top: because you asked.' },
        { at: 13.8, say: 'How? Read the knots one level down.' },
        { at: 18.8, say: 'Why did you drop the gold block? No knot: it never happened.' },
        { at: 23.8, say: 'Undo twenty recorded moves, and every past scene comes back exactly.' },
      ],
      camera: [VIEW(1, [0, 0.2, 8.2], [0, 0.0, 0], 7.8), VIEW(15, [0, 0.2, 8.2], [0, -0.1, 0], 7.8), VIEW(30, [0.4, 0.2, 8.4], [0.2, -0.3, 0], 8.0)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }, { at: 18.4, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'sand', dur: 30, title: 'What it knows, what it can find',
      beats: [
        { at: 0.5, say: 'Told what you own, it turns the sentences into procedures and tests.' },
        { at: 5.0, say: 'The stylus walks every object: a non-red block holding no pyramid.' },
        { at: 10.4, say: `So you own ${OWNED.length}: two blocks and the blue pyramid.` },
        { at: 14.6, say: 'Can a pyramid hold a pyramid? No example anywhere: "I don\'t know."' },
        { at: 19.6, say: 'Told to try, it fails: the hand\'s code knew what reasoning could not.' },
        { at: 24.8, say: 'And a table cannot pick up blocks: only agents act.' },
      ],
      camera: [VIEW(1, [0.3, 1.6, 7.0], [0.3, -0.4, 0], 7.8), VIEW(15, [0.6, 1.4, 6.6], [0.4, -0.6, 0], 7.6), VIEW(30, [0.3, 1.6, 7.0], [0.3, -0.4, 0], 7.8)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'mould', dur: 30, title: 'A word, a name',
      beats: [
        { at: 0.5, say: 'An unknown word stops the parse. So the visitor defines "steeple".' },
        { at: 5.0, say: 'Two green blocks and a pyramid: as a test, no stack fits.' },
        { at: 10.0, say: 'The same definition as a goal: clear, lift, stack. A steeple.' },
        { at: 15.0, say: 'One description serves to recognise and to build.' },
        { at: 20.4, say: 'Naming the biggest block superblock pins a name to one thing.' },
        { at: 25.0, say: 'Littlest: little plus est. Worst has no root to find.' },
      ],
      camera: [VIEW(1, [0, 1.2, 7.4], [0, -0.5, 0], 7.6), VIEW(15, [0, 1.2, 7.2], [-0.3, -0.5, 0], 7.6), VIEW(30, [0, 1.2, 7.4], [-0.6, -0.6, 0], 7.6)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'bottle', dur: 30, title: 'A world in a bottle',
      beats: [
        { at: 0.5, say: 'Everything about the table is known; nothing else exists.' },
        { at: 4.8, say: `Ten objects, four properties, ${S.VOCAB.size} words. A ship in a bottle.` },
        { at: 9.8, say: 'Outside, a bulb flickers, and its chores run off without end.' },
        { at: 14.4, say: `Of twenty requests of our own, it takes ${TAKEN.length}; tea and tiredness, never.` },
        { at: 19.4, say: 'A polite question, will you stack them, is a command.' },
        { at: 24.2, say: 'The bottle is a chosen domain; whether the methods scale came later.' },
      ],
      camera: [VIEW(1, [0, 0.2, 7.6], [0.2, -0.5, 0], 7.6), VIEW(15, [0.6, 0.3, 7.2], [0.8, -0.2, 0], 7.6), VIEW(30, [0, 0.4, 8.0], [0.4, -0.4, 0], 7.8)],
      shots: [{ at: 0.3, dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// ---- what holds it up (ep09-stand-f.js) ---------------------------------------------------------------------------------------
// Rods behind the keyboard and the name plate, a stem behind every key, legs under the tables, a lamp on a post and arm, posts under
// the oak beam, a lamp stand for the bulb. The glass case and the bottle become hollow: thin panes of glass (their grains are the
// same as before), so the little world stands inside them on the glass floor. What lies on the sand stands on grains.
const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
const SAND = 'stands on the sand, which is grains';
/** A hollow glass box of thin panes in place of a solid slab (floor, front and sides; no lid or back, so the eye meets as many
 *  glass faces as the solid slab showed and the glass is no brighter): the slab keeps its grains (still marked as its channel's, so they
 *  hand over to the panes as before) but draws no body (alpha 0); the panes are the body. */
const WALL = 0.6; // thin panes read milkier than the solid block did; at 0.6 the glass is as light as before
function panes(name, p, floorId, t = 0.03) {
  const [x, y, z] = p.pos; const [w, h, d] = p.size; const G = { kind: 'slab', material: 'glass', channel: p.channel, grains: false, ...Object.fromEntries(['from', 'to', 'alpha', 'delay'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]])) };
  const y0 = y - h / 2 + t; const y1 = y + h / 2 - t; const ym = (y0 + y1) / 2; const hh = y1 - y0;
  return [{ ...p, alpha: 0 },
    { ...G, id: floorId, pos: [x, y - h / 2 + t / 2, z], size: [w, t, d] },
    { ...G, alpha: (G.alpha ?? 1) * WALL, id: `${name}-front`, pos: [x, ym, z + d / 2 - t / 2], size: [w, hh, t] },
    { ...G, alpha: (G.alpha ?? 1) * WALL, id: `${name}-left`, pos: [x - w / 2 + t / 2, ym, z], size: [t, hh, d - 2 * t] }, { ...G, alpha: (G.alpha ?? 1) * WALL, id: `${name}-right`, pos: [x + w / 2 - t / 2, ym, z], size: [t, hh, d - 2 * t] }];
}
const fixKeyboard = (ps) => { const m = byId(ps); const out = ps.flatMap((p) => (p.id === 'case' ? panes('case', p, 'case') : [p]));
  const kb = m.get('keyboard0');
  if (kb) { out.push(...legs('keyboard-frame', kb, { back: true, spread: 0.36 }));
    for (const k of ps.filter((q) => /^key\d+$/.test(q.id))) out.push(bar(`keyboard-${k.id}-stem`, [k.pos[0], k.pos[1], kb.pos[2] + kb.size[2] / 2], [k.pos[0], k.pos[1], k.pos[2] - k.thick / 2], k, { thick: 0.025 })); }
  if (m.has('plate')) out.push(...legs('keyboard-plate', m.get('plate'), { back: true, spread: 0.34 }));
  const fl = out.find((q) => q.id === 'case' && q.alpha !== 0); if (fl) out.push(...legs('keyboard-case', fl, { spread: 0.42 }));
  return out; };
const fixPointer = (ps) => { const m = byId(ps); const out = ps.map((p) => (/^beam\d$/.test(p.id) ? floated(p, 'a beam of light from the lamp') : p));
  const t = m.get('pointer0'); if (t) out.push(...legs('pointer-table', t, { spread: 0.42, thick: 0.035 }));
  const lamp = m.get('pointer20');
  if (lamp && t) out.push(rod('pointer-lamp-post', [LAMP[0], 1.42, -1.2], lamp, { floorY: t.pos[1] + t.size[1] / 2 + 0.002, thick: 0.025 }), bar('pointer-lamp-arm', [LAMP[0], 1.42, -1.2], [LAMP[0], 1.42, LAMP[2]], lamp, { thick: 0.02 }));
  return out; };
const fixKnots = (ps) => { const m = byId(ps); const out = [...ps]; const b = m.get('knots0');
  if (b) out.push(...[-3.45, 3.45].map((x, i) => rod(`knots-beam-post${i ? 'R' : 'L'}`, [x, b.a[1] - b.thick - 0.002, 0], b, { thick: 0.035 })));
  return out; };
const fixSand = (ps) => { const m = byId(ps); const out = ps.map((p) => (/^(s-|own-|try)/.test(p.id) ? floated(p, SAND) : p.id === 'sand20' ? floated(p, 'the stylus walking over the objects, held by the search') : p));
  for (const id of ['rule1-plate', 'rule2-plate']) if (m.has(id)) out.push(...legs(`sand-${id.replace('-plate', '')}`, m.get(id), { back: true, spread: 0.34 }));
  return out; };
const fixMould = (ps, l) => { const m = byId(ps); const out = ps.map((p) => (p.id === 'mould' && fadeIn(l, 2, 3.5) < 1 ? floated(p, 'the mould being lowered onto the table') : p));
  const t = m.get('mould0'); if (t) out.push(...legs('mould-table', t, { spread: 0.42, thick: 0.035 }));
  return out; };
const fixBottle = (ps) => { const m = byId(ps); const out = ps.flatMap((p) => (p.id === 'bottle1' ? panes('bottle-glass', { ...p, pos: [p.pos[0], p.pos[1] - 0.01, p.pos[2]], size: [p.size[0], p.size[1] + 0.02, p.size[2]] }, 'bottle1') : p.id === 'bottle26' ? [floated(p, 'the bulb\'s chores running off without end (a diagram, not a hung chain)')] : [p]));
  const bulb = m.get('bottle25'); if (bulb) out.push(rod('bottle-bulb-stand', [2.6, 0.9, -0.2], bulb, { thick: 0.025 }));
  return out; };

const SETS0 = {
  keyboard: set('keyboard', keyboard, (l, end) => [
    lab('fq', `commonest letters: ${S.FREQ_ORDER.slice(0, 12)}`, [0.9, 1.5, 0], { tone: 'gold', size: 'sm', alpha: window(l, 5.4, 6.2, 13.8, 14.2) }),
    lab('eq', `${S.letters('Dr Tony Earrwig')} = ${S.letters('Terry Winograd')}`, [0, 0.55, 0], { tone: 'gold', size: 'sm', alpha: window(l, 21.2, 22.0) * end(0) }),
    lab('brk', 'the keyboard explains the names, not the program', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(24.6) }),
  ]),
  pointer: set('pointer', pointer, (l, end) => {
    const f = phraseAt(l); const r = S.resolve(W, f.phrase, f.focus);
    return [
      lab('ph', `"${f.text}"`, [0, -1.95, 1.0], { tone: 'light', alpha: window(l, 3, 3.6) * end(0) }),
      lab('rs', r.said === 'which?' ? `${r.candidates.length} candidates: which one?` : `${r.said}: ${r.pick}${f.wrong ? ' (wrong guess, said aloud)' : ''}`, [0, -2.3, 1.0], { tone: f.wrong ? 'ember' : 'gold', size: 'sm', alpha: window(l, 3.4, 4.0) * end(0) }),
      lab('brk', 'no eyes: the beam is a search of a list', [0, 1.9, 0], { tone: 'dim', size: 'xs', alpha: end(23.2) }),
    ];
  }),
  knots: set('knots', knots, (l, end) => {
    const f = focusAt(l); const howMode = l > 13.6 && l < 18.6;
    return [
      lab('n', howMode ? `how: ${S.how(T, 0).join(' · ')}` : f === null ? 'a request' : `${T[f].say} · why? ${S.why(T, f)}`, [0, -1.95, 0.6], { tone: 'gold', size: 'sm', alpha: window(l, 4.2, 4.8, 18.2, 18.6) }),
      lab('ld', 'why did you drop it? no event recorded: it never happened', [1.2, -2.3, 0.6], { tone: 'ember', size: 'sm', alpha: window(l, 19, 19.8, 23.2, 23.6) }),
      lab('undo', `${HIST.ev.length} moves undone: all ${HIST.snaps.length} past scenes rebuilt`, [0, -2.3, 0.6], { tone: 'gold', size: 'sm', alpha: end(24.2) }),
    ];
  }),
  sand: set('sand', sand, (l, end) => {
    const k = Math.max(0, Math.min(W.length - 1, Math.floor((l - 3) / 0.9))); const o = W[k];
    return [
      lab('o', `${o.id}: ${S.owns(W, o.id) ? 'yours' : 'not yours'}`, [0.3, 1.75, 0], { tone: S.owns(W, o.id) ? 'gold' : 'light', size: 'sm', alpha: window(l, 4, 4.6, 13.6, 14.0) }),
      lab('q', `block holding pyramid: ${S.canSupport(W, 'block', 'pyramid').answer} (${S.canSupport(W, 'block', 'pyramid').example}) · pyramid holding pyramid: ${S.canSupport(W, 'pyramid', 'pyramid').answer}`, [0.3, 1.75, 0], { tone: 'light', size: 'sm', alpha: window(l, 14.8, 15.6, 24.4, 24.8) }),
      lab('t', `can the table pick up? ${S.canPickUp('table') ? 'yes' : 'no'} · can you? ${S.canPickUp('you') ? 'yes' : 'no'}`, [0.3, 1.75, 0], { tone: 'gold', size: 'sm', alpha: end(25.0) }),
      lab('brk', 'an empty search is not an impossibility proof', [0.3, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: window(l, 16, 16.8, 24.4, 24.8) }),
    ];
  }),
  mould: set('mould', mould, (l, end) => [
    lab('fit', `stacks of three on the table: ${STACKS.map((s) => s.join('-')).join(', ')} · steeple? ${STACKS.some((s) => S.isSteeple(W, s)) ? 'yes' : 'no'}`, [0, 1.4, 0], { tone: 'light', size: 'sm', alpha: window(l, 5.2, 6.0, 9.6, 10.0) }),
    lab('ev', `${worldAt(l) === W ? 'plan' : 'step'}: ${EV.map((e) => `${e.x}→${e.to}`).join(' · ')}`, [0, 1.4, 0], { tone: 'gold', size: 'xs', alpha: window(l, 10.2, 11.0, 19.8, 20.2) }),
    lab('sb', `superblock = ${S.biggest(W)}`, [S.byId(W, S.biggest(W)) && -2.6, 0.2, 0.5], { tone: 'gold', size: 'sm', alpha: window(l, 20.8, 21.6) * end(0) }),
    lab('rt', `${S.WORDS[Math.max(0, Math.floor((l - 25) / 0.6)) % S.WORDS.length]} → ${S.rootOf(S.WORDS[Math.max(0, Math.floor((l - 25) / 0.6)) % S.WORDS.length])?.root ?? 'no root: unknown word'}`, [0, 1.4, 0], { tone: 'light', size: 'sm', alpha: end(25.2) }),
    lab('brk', 'the mould fixes sizes the definition does not', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: window(l, 15.2, 16, 19.8, 20.2) }),
  ]),
  bottle: set('bottle', bottle, (l, end) => {
    const q = S.REQUESTS[Math.max(0, Math.floor((l - 14.4) / 0.48)) % S.REQUESTS.length];
    return [
      lab('rq', `"${q}": ${S.takes(q) ? 'taken' : 'outside the bottle'}`, [0.6, 1.6, 0], { tone: S.takes(q) ? 'gold' : 'ember', size: 'sm', alpha: window(l, 14.6, 15.2, 19.0, 19.4) }),
      lab('cmd', `"will you please stack the red blocks?" → ${S.asCommand('will you please stack the red blocks?')}`, [0.6, 1.6, 0], { tone: 'gold', size: 'sm', alpha: window(l, 19.6, 20.4, 23.8, 24.2) }),
      lab('brk', 'the bottle is a chosen domain, not a wall in the program; scaling is judged with later knowledge', [0, -2.3, 1.0], { tone: 'dim', size: 'xs', alpha: end(24.4) }),
    ];
  }),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The toy workshop', anchors: Object.freeze([
  Object.freeze({ noun: 'typewriter', shares: 'keys laid out by how often letters are used' }),
  Object.freeze({ noun: 'beam', shares: 'a light that sweeps until it falls on one thing' }),
  Object.freeze({ noun: 'sand', shares: 'a tray to trace in, where marks show what was found' }),
  Object.freeze({ noun: 'mould', shares: 'one shape that tests a casting and makes one' }),
  Object.freeze({ noun: 'bottle', shares: 'holds a small complete world that cannot sail' }),
]) });
export const CAST = Object.freeze([
  part('the names', 'typewriter', 'brass', 'keyboard', 'ETAOIN SHRDLU and an anagram of the designer', 'a brass keyboard and a name plate whose letters shuffle', 'ai.names',
    'the keyboard explains the names, not the program'),
  part('reference', 'beam', 'glass', 'pointer', 'a phrase resolved by candidates, focus and contrast', 'glass beams from a lamp to every candidate, a thread to the one chosen', 'ai.refer',
    'the program has no eyes; the beam is a search of a list'),
  part('the goal tree', 'knot', 'thread', 'knots', 'why is the parent goal, how the children', 'a thread tree of knots under an oak beam', 'ai.goals',
    'the tree is recorded, not felt, and cannot read the code that made it'),
  part('rules and search', 'sand', 'sand', 'sand', 'ownership deduced by rules; existence answered by search', 'a sand tray traced with a stylus', 'ai.know',
    'an empty search is not an impossibility proof'),
  part('a definition both ways', 'mould', 'brass', 'mould', 'one description used to test stacks and to build one', 'a brass steeple mould lowered over stacks', 'ai.words',
    'the mould fixes sizes the definition does not'),
  part('a closed domain', 'bottle', 'glass', 'bottle', 'a world of ten objects and a small vocabulary, fully known', 'a block world rigged inside a glass bottle', 'ai.bottle',
    'the bottle is a chosen domain, not a wall in the program'),
]);

export const PROOFS = Object.freeze({
  'ai.names': P('the letters of DR TONY EARRWIG and TERRY WINOGRAD are the same multiset, the shuffle is a permutation of all 13, and 11 of the Linotype\'s first 12 letters are among the 12 commonest', () => {
    let cases = 0;
    for (let i = 0; i < TO.length; i += 1) { cases += 1; if (FROM[PERM[i]] !== TO[i]) return fail(cases, `letter ${i}`); }
    cases += 1; if (new Set(PERM).size !== 13 || S.letters('Dr Tony Earrwig') !== S.letters('Terry Winograd')) return fail(cases, 'anagram');
    for (let n = 1; n <= 12; n += 1) { cases += 1; if (S.topOverlap(n) > n) return fail(cases, `top ${n}`); }
    return S.topOverlap(12) === 11 ? { ok: true, cases } : fail(cases, 'overlap');
  }),
  'ai.refer': P('each of our twenty phrases resolves as declared: a unique candidate is picked, an ambiguous one is asked about unless focus picks the last mentioned (said aloud), and the one declared wrong guess is the only mismatch', () => every(S.PHRASES, (p) => {
    const r = S.resolve(W, p.phrase, p.focus);
    if (p.want === null) return r.said === 'which?' || 'should ask';
    return ((r.pick === p.want) !== p.wrong && (r.said !== 'assumed' || p.focus.length > 0)) || `${r.pick}`;
  })),
  'ai.goals': P('in the goal tree of our stacking task why is the parent of every node and how its children; twenty recorded moves undone one by one rebuild each of the 21 past scenes exactly', () => {
    let cases = 0;
    for (const n of T) { cases += 1; if ((n.parent === null ? S.why(T, n.id) !== 'because you asked' : S.why(T, n.id) !== T[n.parent].say) || S.how(T, n.id).length !== n.kids.length) return fail(cases, n.say); }
    for (let t = 0; t <= HIST.ev.length; t += 1) { cases += 1; const w = S.sceneAt(HIST.end, HIST.ev, t); if (w.some((o, i) => o.on !== HIST.snaps[t][i].on)) return fail(cases, `t = ${t}`); }
    return { ok: true, cases };
  }),
  'ai.know': P('the ownership rules decide every object of the world (three yours); a block holding a pyramid is found by search, a pyramid holding a pyramid is not, so the answer is "I don\'t know", while the hand refuses every pyramid as a base; only agents pick up', () => {
    const r = every(W, (o) => (S.owns(W, o.id) === OWNED.includes(o.id) && (o.shape !== 'pyramid' || !S.handAllows(W, 'P2', o.id))) || o.id);
    if (!r.ok) return r;
    const extra = [S.canSupport(W, 'block', 'pyramid').answer === 'yes', S.canSupport(W, 'pyramid', 'pyramid').answer === "I don't know", !S.canPickUp('table'), S.canPickUp('you'), OWNED.length === 3,
      ...W.filter((o) => o.shape === 'block').map((o) => S.handAllows(W, 'P2', o.id))];
    return extra.every(Boolean) ? { ok: true, cases: r.cases + extra.length } : fail(r.cases, 'answers');
  }),
  'ai.words': P('the steeple test fits no stack of the first scene and fits the built one; the plan\'s moves are legal; 17 of our 20 words give their root and the three irregular ones give none; a polite question yields its command', () => {
    let cases = 0;
    for (const s of STACKS) { cases += 1; if (S.isSteeple(W, s)) return fail(cases, s.join()); }
    cases += 1; if (!S.isSteeple(PLAN.world, ['G1', 'G2', 'P1'])) return fail(cases, 'built');
    let w = W; for (const e of EV) { cases += 1; if (!S.handAllows(w, e.x, e.to) || S.supported(w, e.x).length) return fail(cases, `${e.x}`); w = w.map((o) => (o.id === e.x ? { ...o, on: e.to } : o)); }
    for (const x of S.WORDS) { cases += 1; if (Boolean(S.rootOf(x)) === ['worst', 'better', 'kicked'].includes(x)) return fail(cases, x); }
    cases += 1; if (S.asCommand('Would you kindly stack both red blocks?') !== 'stack both red blocks' || S.biggest(W) !== 'R1') return fail(cases, 'command');
    return { ok: true, cases };
  }),
  'ai.bottle': P('each of twenty requests is taken exactly when every word is in the closed vocabulary: the nine about the table, never tea, bulbs, tiredness or the Moon', () => every(S.REQUESTS, (q) => (S.takes(q) === q.split(' ').every((x) => S.VOCAB.has(x))) || q), { cases: 20, domain: 'our twenty requests' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'SHRDLU; Etaoin shrdlu; Letter frequency; Jesu, Joy of Man\'s Desiring, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/SHRDLU',
  note: 'A deep dive planned for an AI station that has no episode, hosted on episode 9 after the analogy dives, branching from "Chunks on a chessboard". Winograd\'s transcript is not reproduced: the world, phrases and requests are our own, and every answer comes from our own small model of the mechanisms.',
});

const SETS = { keyboard: stood(SETS0.keyboard, fixKeyboard), pointer: stood(SETS0.pointer, fixPointer), knots: stood(SETS0.knots, fixKnots), sand: stood(SETS0.sand, fixSand), mould: stood(SETS0.mould, fixMould), bottle: stood(SETS0.bottle, fixBottle) };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
