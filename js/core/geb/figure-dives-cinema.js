/**
 * The computed truths behind episode 3's planned deep dives d3 to d6 (plans s1.dv18 to s1.dv21,
 * docs/rebuild/geb-study/coverage/s1.json): the unheard voice of the Sonata, the chapter's typographical toolbox, the
 * tq- and C-systems, figure and ground in pixels, a toy theory sorted into theorems and their mirror, voices split from one
 * line, listing against deciding, the Figure-Figure stair and the DND/DF/P ladder. Pure: no DOM, no clock, no randomness.
 * Everything a label of those films states is computed here; models of our own are named as models.
 */
import { tq, tqTheorems, cTheorems, pTheorems, figureFigure, derivePrime, dndTheorems } from './figure-cinema.js';
import { derivable as miuDerivable, search as miuSearch } from './miu.js';

const H = (k) => '-'.repeat(k);
export const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
export const isComposite = (n) => n >= 4 && !isPrime(n);

// ---- d3, snow: one voice heard, the other inferred (our model) ---------------------------------------------------------
/** The unheard side's possible lines: every mix of three features (2 x 3 x 2 = 12), a model of our own. */
export const HIDDEN = Object.freeze(['ask', 'tell'].flatMap((kind) => ['aches', 'picture', 'puzzle'].flatMap((topic) => ['glad', 'sore'].map((tone) => Object.freeze({ kind, topic, tone })))));
const r = (say, need) => Object.freeze({ say, need: Object.freeze(need) });
/** Twenty-four replies of our own Figure on the telephone; need = what the unheard line before it must have been. */
export const REPLIES = Object.freeze([
  r('Hello! Yes, it is me.', { kind: 'ask' }),
  r('A stiff neck? I am sorry.', { kind: 'tell', topic: 'aches', tone: 'sore' }),
  r('Since this morning? That is long.', { kind: 'tell', topic: 'aches' }),
  r('What were you staring at?', { kind: 'tell' }),
  r('A whole wall of creatures!', { kind: 'tell', topic: 'picture' }),
  r('Yes.', {}),
  r('Black ones and white ones?', { topic: 'picture' }),
  r('That is exactly it.', { kind: 'tell' }),
  r('And now a headache too?', { topic: 'aches', tone: 'sore' }),
  r('Counting sheep did not help?', { tone: 'sore' }),
  r('A puzzle keeps you awake!', { kind: 'tell', topic: 'puzzle' }),
  r('I know one too, about HE.', { kind: 'ask', topic: 'puzzle' }),
  r('HE itself? That is cheating!', { kind: 'tell', topic: 'puzzle', tone: 'glad' }),
  r('Clever, though.', { tone: 'glad' }),
  r('Yes, that is the one.', { kind: 'tell', topic: 'puzzle' }),
  r('Your turn. I will write it down.', { kind: 'tell' }),
  r('A, D, A, C, in a row?', { kind: 'tell', topic: 'puzzle' }),
  r('Abracadabra! Backwards, you say?', { kind: 'tell', topic: 'puzzle', tone: 'glad' }),
  r('Mm-hm.', {}),
  r('Think of my print? Why?', { kind: 'tell', topic: 'picture' }),
  r('The white shapes are creatures too.', { topic: 'picture' }),
  r('Go on.', {}),
  r('Inside and outside... a headache!', { topic: 'puzzle', tone: 'glad' }),
  r('Goodbye, then. Rest your neck.', { kind: 'tell' }),
]);
export const fits = (reply, h) => Object.entries(reply.need).every(([k, v]) => h[k] === v);
/** For each reply: how many unheard lines fit it, and the bits it gives (log2 of 12 over that count). */
export const FIT = Object.freeze(REPLIES.map((rep) => { const n = HIDDEN.filter((h) => fits(rep, h)).length; return Object.freeze({ say: rep.say, n, bits: Math.log2(HIDDEN.length / n) }); }));

// ---- d3, violin: basses that fit one line (our model) -------------------------------------------------------------------
/** Sixteen notes of our own melody (MIDI numbers, C major), four bars of four. */
export const MELODY = Object.freeze([72, 74, 76, 74, 81, 79, 84, 79, 77, 76, 81, 79, 76, 74, 72, 72]);
export const CHORDS = Object.freeze({ I: [0, 4, 7], ii: [2, 5, 9], IV: [5, 9, 0], V: [7, 11, 2], vi: [9, 0, 4] });
export const ROOT = Object.freeze({ I: 48, ii: 50, IV: 53, V: 55, vi: 57 });
const tone = (m) => ((m % 12) + 12) % 12;
/** A chord fits a bar when the notes on beats one and three are its chord tones (the others pass between). */
export const barFits = (bar, chord) => [bar[0], bar[2]].every((m) => CHORDS[chord].includes(tone(m)));
/** A bass line fits: every bar fits, it starts and ends on I, and no chord repeats from one bar to the next. */
export function bassFits(line, melody = MELODY) {
  if (line[0] !== 'I' || line.at(-1) !== 'I') return false;
  for (let b = 0; b < line.length; b += 1) { if (!barFits(melody.slice(b * 4, b * 4 + 4), line[b])) return false; if (b && line[b] === line[b - 1]) return false; }
  return true;
}
export function allBasses(bars = 4) {
  const names = Object.keys(CHORDS); let lines = [[]];
  for (let b = 0; b < bars; b += 1) lines = lines.flatMap((l) => names.map((c) => [...l, c]));
  return lines;
}
export const BASSES = Object.freeze(allBasses().filter((l) => bassFits(l)).map((l) => Object.freeze(l)));

// ---- d3, word: a list of 200 English words, scanned ---------------------------------------------------------------------
export const WORDS = Object.freeze(`he headache heartache abracadabra cadaver head ache the she niche cliche heathen hello help hear heart heat heavy height
heap hedge hero herb here hence heel helmet heron hexagon adapt academy adore address adult advice arcade arcadia cascade decade facade lemonade
blockade comrade crusade parade barricade escapade grenade cicada canada nomad salad ballad dad mad sad bad lad glad add odd dead lead read bread
thread tread spread instead ready steady already tide ride side wide bride guide inside outside beside decide divide provide abide stride
child chide shade spade blade grade trade made fade wade jade ace face lace race pace place space grace trace brace mace dance chance glance lance
trance acid placid rapid vapid valid candid lucid timid humid arc march parch arch starch search reach teach beach peach each bleach breach preach
match catch batch hatch latch patch watch snatch scratch dash cash crash flash splash smash wash data date late gate hate mate plate state
crate skate alpha delta camera drama panda sofa idea area banana cobra zebra opera agenda arena aroma comma dilemma gamma karma lava mantra
pasta pizza plaza quota saga sauna soda stanza tuba umbrella vodka yoga figure ground shadow window yellow`.split(/\s+/).filter(Boolean));
export const scanWords = (words = WORDS) => ({
  heHe: words.filter((w) => w.length >= 2 && w.startsWith('he') && w.endsWith('he')),
  adac: words.filter((w) => w.includes('adac')),
  cada: words.filter((w) => w.includes('cada')),
});

// ---- d3, hands: our own two-creature tiling of 24 cells --------------------------------------------------------------
export const TILE_COLS = 6; export const TILE_ROWS = 4;
/** The bend of every edge (the episode's tiling curve, gentle at the corners). */
export const bend6 = (t) => 0.13 * Math.sin(2 * Math.PI * t) - 0.035 * Math.sin(4 * Math.PI * t);
export const cellAt = ([x, y]) => [Math.floor(x - bend6(y)), Math.floor(y - bend6(x))];
export const creatureTone = (p) => { const [i, j] = cellAt(p); return ((i + j) % 2 + 2) % 2; };
/** Every inner edge of the 6 x 4 tiling: { a: [i, j], b: [i, j], mid: [x, y], normal } (20 upright, 18 level). */
export function tilingEdges(cols = TILE_COLS, rows = TILE_ROWS) {
  const out = [];
  for (let i = 1; i < cols; i += 1) for (let j = 0; j < rows; j += 1) { const y = j + 0.5; out.push({ a: [i - 1, j], b: [i, j], mid: [i + bend6(y), y], normal: [1, 0] }); }
  for (let j = 1; j < rows; j += 1) for (let i = 0; i < cols; i += 1) { const x = i + 0.5; out.push({ a: [i, j - 1], b: [i, j], mid: [x, j + bend6(x)], normal: [0, 1] }); }
  return out;
}

// ---- d4, the scribe's desk: the six moves and a traced derivation --------------------------------------------------------
export const MOVES = Object.freeze(['recognize', 'write', 'copy', 'erase', 'compare', 'look up']);
const DND = /^(-+)DND(-+)$/; const DF = /^(-+)DF(-+)$/; const PP = /^P(-+)$/;
/** Which of the six moves a line of the P-system uses, and whether it follows from the ledger by its rule. */
export function traceLine(line, ledger) {
  let m = DND.exec(line);
  if (m) {
    const x = m[1].length; const y = m[2].length;
    if (x > y) return { rule: 'DND axiom', moves: ['write'], ok: true };
    return { rule: 'DND rule', moves: ['look up', 'recognize', 'copy', 'write'], ok: ledger.includes(`${H(x)}DND${H(y - x)}`) };
  }
  m = DF.exec(line);
  if (m) {
    const z = m[1].length; const x = m[2].length;
    if (x === 2) return { rule: 'DF begins', moves: ['look up', 'recognize', 'copy', 'write'], ok: ledger.includes(`--DND${H(z)}`) };
    return { rule: 'DF climbs', moves: ['look up', 'compare', 'copy', 'write'], ok: ledger.includes(`${H(z)}DF${H(x - 1)}`) && ledger.includes(`${H(x)}DND${H(z)}`) };
  }
  m = PP.exec(line);
  if (m) { const z = m[1].length; return { rule: 'prime rule', moves: ['look up', 'compare', 'write'], ok: z === 2 || ledger.includes(`${H(z)}DF${H(z - 1)}`) }; }
  return { rule: 'none', moves: [], ok: false };
}
export function trace(z) {
  const lines = derivePrime(z); const ledger = []; const out = [];
  for (const { line } of lines) { const t = traceLine(line, ledger); out.push({ line, ...t }); ledger.push(line); }
  return out;
}
export const TRACE5 = Object.freeze(trace(5).map((x) => Object.freeze(x)));
export const moveUses = (tr) => Object.fromEntries(MOVES.map((mv) => [mv, tr.filter((l) => l.moves.includes(mv)).length]));

// ---- d4, tq and C ---------------------------------------------------------------------------------------------------------
/** Top-down test for x t y q z: strip a copy of x from the end of z and a hyphen from y until y is one hyphen. */
export function tqDecide(s) {
  let p = tq.parse(s); if (!p) return false;
  let { y, z } = p; const { x } = p;
  while (y > 1) { if (z < x) return false; z -= x; y -= 1; }
  return z === x;
}
/** The unbuilding of a tq string, top-down: the strings passed through on the way to the axiom. */
export function tqUnbuild(s) { const out = [s]; let p = tq.parse(s); while (p && p.y > 1 && p.z > p.x) { p = { x: p.x, y: p.y - 1, z: p.z - p.x }; out.push(`${H(p.x)}t${H(p.y)}q${H(p.z)}`); } return out; }
export const tqDerivation = (x, y) => { const out = [tq.axiom(x)]; while (out.length < y) out.push(tq.step(out.at(-1))); return out; };
/** C-theorems in the order a plain schedule makes them: first factor 2 with every second factor, then 3, ... (Z <= max). */
export function cSchedule(max) {
  const out = [];
  for (let a = 2; a * 2 <= max; a += 1) for (let b = 2; a * b <= max; b += 1) out.push(a * b);
  return out;
}

// ---- d5, pixels: letters, sheets and grounds -----------------------------------------------------------------------------
const GLYPHS = {
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  G: ['.####', '#....', '#....', '#..##', '#...#', '#...#', '.###.'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
};
export const LETTERS = Object.freeze(Object.keys(GLYPHS));
const key2 = (x, y) => `${x},${y}`;
/** The pixels of a word in the 5 x 7 face, one column between letters: a Set of "x,y" (y down). */
export function wordPixels(word, x0 = 0, y0 = 0) {
  const out = new Set();
  [...word].forEach((ch, i) => GLYPHS[ch].forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') out.add(key2(x0 + i * 6 + x, y0 + y)); })));
  return out;
}
const parse2 = (k) => k.split(',').map(Number);
export const shiftSet = (s, [dx, dy]) => new Set([...s].map((k) => { const [x, y] = parse2(k); return key2(x + dx, y + dy); }));
const disjoint = (a, b) => [...a].every((k) => !b.has(k));
/** The smallest shift (by length, then reading order) that moves a word clear of itself. */
export function clearShift(px) {
  const c = [];
  for (let dy = -8; dy <= 8; dy += 1) for (let dx = -6; dx <= 6; dx += 1) if (dx || dy) c.push([dx, dy]);
  c.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0]);
  return c.find((v) => disjoint(px, shiftSet(px, v)));
}
/** An engineered sheet: holes are the word `hole`, gold is the word `gold` shifted by v; the frame is their union. */
export function sheet(hole, gold, v) {
  const holes = wordPixels(hole); const g = shiftSet(wordPixels(gold), v);
  if (!disjoint(holes, g)) return null;
  const frame = new Set([...holes, ...g]);
  const ground = new Set([...frame].filter((k) => !holes.has(k)));
  const shifted = shiftSet(holes, v);
  const mismatch = [...new Set([...ground, ...shifted])].filter((k) => ground.has(k) !== shifted.has(k)).length;
  return { holes, gold: g, frame, ground, mismatch };
}
/** The ground inside the bounding rectangle of a word, against its shifted copy: cells that differ. */
export function boxMismatch(word, v) {
  const px = wordPixels(word); const pts = [...px].map(parse2); const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  const ground = new Set();
  for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x += 1) for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y += 1) if (!px.has(key2(x, y))) ground.add(key2(x, y));
  const shifted = shiftSet(px, v);
  return [...new Set([...ground, ...shifted])].filter((k) => ground.has(k) !== shifted.has(k)).length;
}
/** Merges a pixel set into horizontal runs: [{ x, y, w }] (so a sheet is a few dozen slabs, not hundreds). */
export function runs(px) {
  const rows = new Map();
  for (const k of px) { const [x, y] = parse2(k); if (!rows.has(y)) rows.set(y, []); rows.get(y).push(x); }
  const out = [];
  for (const [y, xs] of [...rows].sort((a, b) => a[0] - b[0])) {
    xs.sort((a, b) => a - b); let s = xs[0]; let p = xs[0];
    for (const x of [...xs.slice(1), Infinity]) { if (x === p + 1) { p = x; continue; } out.push({ x: s, y, w: p - s + 1 }); s = x; p = x; }
  }
  return out;
}
/** 4-connected pieces of a pixel set. */
export function pieces(px) {
  const left = new Set(px); const out = [];
  while (left.size) {
    const first = left.values().next().value; left.delete(first); const piece = [first]; const stack = [first];
    while (stack.length) { const [x, y] = parse2(stack.pop()); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key2(x + dx, y + dy); if (left.has(k)) { left.delete(k); piece.push(k); stack.push(k); } } }
    out.push(new Set(piece));
  }
  return out;
}
/** A shape's normal form under translation and quarter turns (the smallest of its four encodings). */
export function normal(px) {
  let pts = [...px].map(parse2); let best = null;
  for (let t = 0; t < 4; t += 1) {
    const mx = Math.min(...pts.map((p) => p[0])); const my = Math.min(...pts.map((p) => p[1]));
    const enc = pts.map(([x, y]) => key2(x - mx, y - my)).sort().join(';');
    if (best === null || enc < best) best = enc;
    pts = pts.map(([x, y]) => [-y, x]);
  }
  return best;
}
const FRAME = 10;
const square = (cond) => { const s = new Set(); for (let x = 0; x < FRAME; x += 1) for (let y = 0; y < FRAME; y += 1) if (cond(x, y)) s.add(key2(x, y)); return s; };
/** Twenty figures of our own in a 10 x 10 frame: ten tilings (checks and stripes) and ten silhouettes (blobs). */
export const FIGURES = Object.freeze([
  ...[1, 2, 5].map((b) => ({ id: `check ${b}`, kind: 'tiling', px: square((x, y) => (Math.floor(x / b) + Math.floor(y / b)) % 2 === 0) })),
  ...[1, 2, 5].flatMap((w) => [{ id: `stripes ${w} upright`, kind: 'tiling', px: square((x) => Math.floor(x / w) % 2 === 0) }, { id: `stripes ${w} level`, kind: 'tiling', px: square((_, y) => Math.floor(y / w) % 2 === 0) }]),
  { id: 'bricks 2 by 5', kind: 'tiling', px: square((x, y) => (Math.floor(x / 5) + Math.floor(y / 2)) % 2 === 0) },
  ...[[4.5, 4.5, 2.2, 2.2], [4.5, 4.5, 3.2, 3.2], [4.5, 4.5, 3.4, 2.1], [4.0, 5.0, 2.1, 3.3], [5.0, 4.0, 2.6, 2.6], [4.5, 5.5, 3.0, 2.0], [5.5, 4.5, 2.0, 3.0], [4.5, 4.5, 3.6, 3.0], [4.2, 4.8, 2.8, 3.4], [4.8, 4.2, 3.3, 2.4]]
    .map(([cx, cy, rx, ry], i) => ({ id: `blob ${i + 1}`, kind: 'silhouette', px: square((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) })),
].map((f) => Object.freeze({ ...f, ground: square((x, y) => !f.px.has(key2(x, y))) })));
/** Dictionary A knows the pieces of the figures (squares and bars); dictionary B, a mapmaker's, knows the leftover rings. */
export const DICT_A = Object.freeze(new Set(FIGURES.flatMap((f) => pieces(f.px).map(normal))));
export const DICT_B = Object.freeze(new Set(FIGURES.filter((f) => f.kind === 'silhouette').flatMap((f) => pieces(f.ground).map(normal))));
/** Recursive (by a dictionary): every piece of the ground is a shape the dictionary knows. */
export const verdict = (f, dict) => (pieces(f.ground).every((p) => dict.has(normal(p))) ? 'recursive' : 'cursive');

// ---- d5, roots: a toy theory, its theorems and their mirror ----------------------------------------------------------
/** Sentences over p, q, ~ and & (size = number of symbols), every one up to size max. */
export function sentences(max = 6) {
  const by = [[], [{ s: 'p', v: true, size: 1 }, { s: 'q', v: true, size: 1 }]];
  for (let n = 2; n <= max; n += 1) {
    const out = by[n - 1].map((a) => ({ s: `~${a.s}`, v: !a.v, size: n, neg: a.s }));
    for (let i = 1; i <= n - 2; i += 1) for (const a of by[i]) for (const b of by[n - 1 - i]) out.push({ s: `(${a.s}&${b.s})`, v: a.v && b.v, size: n, and: [a.s, b.s] });
    by.push(out);
  }
  return by.flat();
}
/** The toy theory: axiom p; rules: join two theorems with &, and take either side of a theorem joined by &. Run to a size. */
export function toyTheorems(all) {
  const bySize = new Map(all.map((x) => [x.s, x])); const thm = new Set(['p']); let grew = true;
  while (grew) {
    grew = false;
    for (const x of all) {
      if (thm.has(x.s)) { if (x.and) for (const part of x.and) if (!thm.has(part)) { thm.add(part); grew = true; } continue; }
      if (x.and && thm.has(x.and[0]) && thm.has(x.and[1]) && bySize.has(x.s)) { thm.add(x.s); grew = true; }
    }
  }
  return thm;
}
export function sortToy(max = 6) {
  const all = sentences(max); const thm = toyTheorems(all);
  const neg = new Set(all.filter((x) => x.neg && thm.has(x.neg)).map((x) => x.s));
  const rows = all.map((x) => ({ ...x, place: thm.has(x.s) ? 'theorem' : neg.has(x.s) ? 'negated theorem' : 'neither' }));
  return { rows, count: rows.length, theorems: rows.filter((x) => x.place === 'theorem').length, negated: rows.filter((x) => x.place === 'negated theorem').length,
    unreachedTrue: rows.filter((x) => x.place === 'neither' && x.v).length, unreachedFalse: rows.filter((x) => x.place === 'neither' && !x.v).length, thm, neg };
}

// ---- d5, tap: one line heard as one voice or two (our model of stream splitting) ---------------------------------------
export const SPLIT_AT = 5; // semitones, at eight notes a second (a stated threshold of our model)
/** Notes alternate low, high, low, high...; a tracker puts each note into the stream whose last note lies within the threshold. */
export function streams(notes, threshold = SPLIT_AT) {
  const last = [];
  for (const m of notes) { const i = last.findIndex((p) => Math.abs(p - m) < threshold); if (i >= 0) last[i] = m; else last.push(m); }
  return last.length;
}
export const ALTERNATING = Object.freeze([60, 67].flatMap((low) => Array.from({ length: 12 }, (_, g) => Object.freeze({ low, gap: g + 1, notes: Object.freeze(Array.from({ length: 16 }, (_, k) => (k % 2 ? low + g + 1 : low))) }))));

// ---- d6, walkers: listing the ground from a test, and dovetailing machines ------------------------------------------------
/** Every well-formed MIU string M[IU]* of length 2 to max, in order of length then reading. */
export function miuStrings(max = 7) {
  let layer = ['M']; const out = [];
  for (let n = 2; n <= max; n += 1) { layer = layer.flatMap((s) => [`${s}I`, `${s}U`]); out.push(...layer); }
  return out;
}
/** The ground lister made from the decision test: walk the strings in order, keep the ones the test refuses. */
export const miuGround = (max = 7) => miuStrings(max).filter((s) => !miuDerivable(s));
/** Twenty toy machines of our own: machine m starts at m + 1 and steps x -> (x * x + m) mod 23; it halts on reaching 0. */
export const MACHINES = 20; const MOD = 23;
export const machineStep = (m, x) => (x * x + m) % MOD;
/** Runs all machines a step at a time in turn (dovetailing): the ids in the order they halt, after `rounds` rounds. */
export function dovetail(rounds = 40) {
  const x = Array.from({ length: MACHINES }, (_, m) => m + 1); const done = new Set(); const out = [];
  for (let k = 0; k < rounds; k += 1) for (let m = 0; m < MACHINES; m += 1) { if (done.has(m)) continue; x[m] = machineStep(m, x[m]); if (x[m] === 0) { done.add(m); out.push(m); } }
  return out;
}
/** Outside the system: a machine that has not halted after 23 steps has repeated a value, so it runs for ever. */
export function haltsWithin(m, steps = MOD + 1) { let x = m + 1; for (let k = 0; k < steps; k += 1) { x = machineStep(m, x); if (x === 0) return true; } return false; }

// ---- d6, order: an ordered list decides, a shuffled one does not -----------------------------------------------------------
/** Decides n against a list that comes in increasing order: wait until the list reaches n or passes it. */
export function decideFromIncreasing(n, list) { for (const m of list) { if (m === n) return true; if (m > n) return false; } return null; }
/** The composites 4..100 in a fixed shuffle of our own (a multiplicative step through them), and what is still unknown at each stop. */
export const COMPOSITES = Object.freeze(Array.from({ length: 100 }, (_, i) => i + 1).filter(isComposite));
export const SHUFFLED = Object.freeze(COMPOSITES.map((_, i) => COMPOSITES[(i * 29 + 11) % COMPOSITES.length]));
export const STOPS = Object.freeze(Array.from({ length: 20 }, (_, k) => {
  const seen = new Set(SHUFFLED.slice(0, (k + 1) * 3)); const waiting = COMPOSITES.find((c) => !seen.has(c));
  return Object.freeze({ after: (k + 1) * 3, waiting, max: Math.max(...seen) });
}));

// ---- d6, the stair and a married variant -----------------------------------------------------------------------------------
export const FF = Object.freeze(figureFigure(100));
/** A set fixed by its own image: n is in A when n has an even number of factors 2; its complement is exactly 2A. */
export const evenTwos = (n) => { let k = 0; while (n % 2 === 0) { n /= 2; k += 1; } return k % 2 === 0; };

// ---- d6, rod and rungs ---------------------------------------------------------------------------------------------------
/** The DND derivation of x DND y by the axiom and rule, or the backward trace that dead-ends: { ok, lines }. */
export function dndRun(x, y) {
  const r0 = y % x;
  if (r0 !== 0) { const lines = []; for (let v = r0; v <= y; v += x) lines.push(`${H(x)}DND${H(v)}`); return { ok: true, lines }; }
  const back = []; for (let v = y; v > 0; v -= x) back.push(`${H(x)}DND${H(v)}`);
  return { ok: false, lines: back };
}
export const DND_SET = Object.freeze(new Set(dndTheorems(40).map(([a, b]) => `${a},${b}`)));
export const P_UP_TO_100 = Object.freeze(pTheorems(100));
/** MIU targets of length 4 to 6 whose shortest derivation passes through a string longer than the target itself. */
export function miuDetours() {
  const targets = miuStrings(6).filter((s) => s.length >= 4 && miuDerivable(s)); const out = [];
  for (const t of targets) { const path = miuSearch('MI', t, { maxLength: 14 }); if (path) out.push({ t, path, peak: Math.max(...path.map((s) => s.length)) }); }
  return out;
}

export { tq, tqTheorems, cTheorems, pTheorems, figureFigure, derivePrime, dndTheorems };
