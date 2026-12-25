/**
 * From signature to symbol, computed toy models (pure) for episode 10's deep dive "From signature to symbol" (ep10-d10.js).
 *
 *   UNITS = 20: one unit per concept (20 concepts) against patterns of three units (1140 concepts); lose(code, k)
 *   grow(scene, seed) -> a dish where two crystal kinds compete; support decides, a tie is decided by chance
 *   modules(): two 30-node modules interleaved on an 8x8 lattice, four nodes shared; sameNeighbourShare(node)
 *   TOWER: bells and a triggering table; ringTrace(bell, strength) at the symbol level and at the neuron level
 *   fan(k) -> how many different sets of targets k outputs can address · STROKES_LIST: units sorted by size
 */
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// ---- one bell per face, or chords ----------------------------------------------------------------------------------
export const UNITS = 20;
export const LOCAL = Object.freeze(Array.from({ length: UNITS }, (_, k) => Object.freeze([k])));
export const CHORDS = Object.freeze((() => { const out = []; for (let a = 0; a < UNITS; a += 1) for (let b = a + 1; b < UNITS; b += 1) for (let c = b + 1; c < UNITS; c += 1) out.push(Object.freeze([a, b, c])); return out; })());
/** After unit k is lost: how many concepts can no longer be told apart from every other (or vanish entirely)? */
export function lose(code, k) {
  const left = code.map((c) => c.filter((u) => u !== k).join(','));
  const count = new Map(); for (const s of left) count.set(s, (count.get(s) ?? 0) + 1);
  return left.filter((s) => s === '' || count.get(s) > 1).length;
}

// ---- crystals in brine ------------------------------------------------------------------------------------------------
export const FEATURES = 12;
export const GRANNY = Object.freeze([1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0]);
export const OTHER = Object.freeze([0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]);
/** 24 scenes: 20 different views of Granny (her five features plus random others), and 4 of something else. */
export const SCENES = Object.freeze((() => { const r = rng(21); return Array.from({ length: 24 }, (_, s) => Object.freeze(Array.from({ length: FEATURES }, (_, f) => (s < 20 ? (GRANNY[f] || (f >= 5 && f < 7 && r() < 0.6) ? 1 : 0) : (OTHER[f] || (f >= 5 && f < 7 && r() < 0.6) ? 1 : 0))))); })());
/** The two-reading scene: as much of one as of the other. */
export const AMBIGUOUS = Object.freeze([1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1]);
const support = (scene, tpl) => scene.reduce((a, v, i) => a + v * tpl[i], 0);
export const DISH = 14;
/** Crystals A (Granny) and B nucleate at the dish's two ends and grow cell by cell, each with chance set by its support; the dish ends all one kind or split. */
export function grow(scene, seed = 1) {
  const r = rng(seed); const sa = support(scene, GRANNY); const sb = support(scene, OTHER); const g = new Int8Array(DISH * DISH);
  if (sa) g[0] = 1; if (sb) g[DISH * DISH - 1] = 2;
  const frames = [g.slice()];
  for (let t = 0; t < 60 && g.includes(0); t += 1) {
    const h = g.slice();
    for (let i = 0; i < g.length; i += 1) {
      if (g[i]) continue; const x = i % DISH; const y = Math.floor(i / DISH); let na = 0; let nb = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + dx; const v = y + dy; if (u < 0 || v < 0 || u >= DISH || v >= DISH) continue; const w = g[v * DISH + u]; if (w === 1) na += 1; if (w === 2) nb += 1; }
      const pa = na * sa * 0.06; const pb = nb * sb * 0.06; const roll = r();
      if (roll < pa) h[i] = 1; else if (roll < pa + pb) h[i] = 2;
    }
    g.set(h); frames.push(g.slice());
  }
  const a = [...g].filter((v) => v === 1).length; const b = [...g].filter((v) => v === 2).length;
  return { frames, a, b, winner: a > 0.75 * (a + b) ? 'A' : b > 0.75 * (a + b) ? 'B' : 'split' };
}

// ---- modules passing through each other -------------------------------------------------------------------------------
export const SIDE = 8;
export function modules() {
  const A = new Set(); const B = new Set(); const r = rng(33);
  const cells = Array.from({ length: SIDE * SIDE }, (_, i) => i); for (let i = cells.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  cells.slice(0, 26).forEach((c) => A.add(c)); cells.slice(26, 52).forEach((c) => B.add(c)); cells.slice(52, 56).forEach((c) => { A.add(c); B.add(c); });
  return { A, B };
}
export function sameNeighbourShare(M, i) {
  const x = i % SIDE; const y = Math.floor(i / SIDE); const mine = M.A.has(i) ? M.A : M.B; let same = 0; let all = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + dx; const v = y + dy; if (u < 0 || v < 0 || u >= SIDE || v >= SIDE) continue; const j = v * SIDE + u; if (!M.A.has(j) && !M.B.has(j)) continue; all += 1; if (mine.has(j)) same += 1; }
  return all ? same / all : null;
}

// ---- a tower of bells ---------------------------------------------------------------------------------------------
export const BELLS = Object.freeze(['storm', 'rain', 'wind', 'shutter', 'flood', 'boat']);
/** Which bells each bell wakes: a soft strike wakes the first only, a hard strike all listed. */
export const TABLE = Object.freeze({ storm: ['rain', 'wind'], rain: ['flood'], wind: ['shutter'], shutter: [], flood: ['boat'], boat: [] });
export const NEURONS_PER = 6; export const WAKE = 3;
/** The symbol-level trace: bells in the order they wake. */
export function ringTrace(bell, strength) {
  const out = [bell]; const q = [[bell, strength]];
  while (q.length) { const [b, s] = q.shift(); const next = s === 'hard' ? TABLE[b] : TABLE[b].slice(0, 1); for (const n of next) if (!out.includes(n)) { out.push(n); q.push([n, s]); } }
  return out;
}
/** The same run, neuron by neuron: each bell is six neurons; a woken bell sends 3 (soft) or 4 (hard) firings down each wire it uses; a bell wakes when 3 or more of its neurons fire. */
export function neuronTrace(bell, strength) {
  const fired = Object.fromEntries(BELLS.map((b) => [b, new Array(NEURONS_PER).fill(0)])); const order = [];
  const kick = (b, n) => { for (let k = 0; k < n; k += 1) fired[b][k] = 1; };
  kick(bell, strength === 'hard' ? 6 : 3); const q = [bell];
  while (q.length) {
    const b = q.shift(); if (order.includes(b)) continue; if (fired[b].reduce((a, v) => a + v, 0) < WAKE) continue; order.push(b);
    const wires = strength === 'hard' ? TABLE[b] : TABLE[b].slice(0, 1); for (const n of wires) { kick(n, strength === 'hard' ? 4 : 3); q.push(n); }
  }
  return { order, firings: Object.values(fired).flat() };
}

// ---- sizes ------------------------------------------------------------------------------------------------------------
export const fan = (k) => 2 ** k;
export const STROKES_LIST = Object.freeze([
  ['waterfall', 'word'], ['Niagara Falls', 'name'], ['-ed', 'affix'], ['to catch up with', 'idiom'], ['grandmother', 'word'], ['bell', 'word'], ['un-', 'affix'],
  ['to give up', 'idiom'], ['Paris', 'name'], ['tide', 'word'], ['-ness', 'affix'], ['the whole plot of a film', 'plot'], ['a city\'s flavour', 'impression'],
  ['a lovers\' quarrel', 'situation'], ['a year abroad', 'situation'], ['crystal', 'word'], ['to run into', 'idiom'], ['the history of a war', 'plot'],
  ['a long friendship', 'situation'], ['frost', 'word'], ['re-', 'affix'], ['a novel\'s argument', 'plot'], ['Bach', 'name'], ['a market at dawn', 'impression'], ['echo', 'word'],
].map(([text, kind]) => Object.freeze({ text, kind })));
export const oneStroke = (item) => ['word', 'name', 'affix', 'idiom'].includes(item.kind);
