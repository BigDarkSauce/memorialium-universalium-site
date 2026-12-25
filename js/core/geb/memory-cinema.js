/**
 * Where is a memory, and how does a picture reach it? Computed toy models (pure) for episode 10's deep dive
 * "Where is a memory, and how does a picture reach it?" (ep10-d9.js).
 *
 *   store: a 100-site distributed memory (a Hopfield network holding PATTERNS patterns); recall(lesioned, cue) -> error
 *   lesionCurve(): mean error by amount removed (200 random lesion sets) and by place (four regions of 30)
 *   STATIONS: a small exchange; routes(cut) says if a call from A reaches B; copies(cut) if any copy survives
 *   centre(field, kind) -> change of firing for a 3x3 field (on-centre or off-centre) · toBlock(i) maps 8x8 to 4x4x4
 *   cells(stimulus) -> which of a simple, complex and hypercomplex unit respond to a bar (angle, position, length)
 */
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// ---- a distributed store --------------------------------------------------------------------------------------------
export const SITES = 100; export const PATTERNS = 7;
const PAT = (() => { const r = rng(5); return Array.from({ length: PATTERNS }, () => Array.from({ length: SITES }, () => (r() < 0.5 ? -1 : 1))); })();
const W = (() => { const w = Array.from({ length: SITES }, () => new Float64Array(SITES)); for (const p of PAT) for (let i = 0; i < SITES; i += 1) for (let j = 0; j < SITES; j += 1) if (i !== j) w[i][j] += p[i] * p[j] / SITES; return w; })();
export const MEMORY = PAT[0];
/** Recall pattern 0 with `removed` sites gone, from a cue that shows only the sites in `shown` (or a noisy copy). Returns the share of surviving sites wrong. */
export function recall(removed = new Set(), { shown = null, noise = 0.25, seed = 1 } = {}) {
  const r = rng(seed); const alive = []; for (let i = 0; i < SITES; i += 1) if (!removed.has(i)) alive.push(i);
  const s = new Float64Array(SITES);
  for (const i of alive) s[i] = shown ? (shown.has(i) ? MEMORY[i] : 0) : (r() < noise ? -MEMORY[i] : MEMORY[i]);
  for (let sweep = 0; sweep < 8; sweep += 1) for (const i of alive) { let h = 0; for (const j of alive) h += W[i][j] * s[j]; s[i] = h >= 0 ? 1 : -1; }
  let wrong = 0; for (const i of alive) if (s[i] !== MEMORY[i]) wrong += 1;
  return { error: wrong / alive.length, state: Array.from(s) };
}
const pick = (r, k, from) => { const a = from.slice(); for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return new Set(a.slice(0, k)); };
export const AMOUNTS = Object.freeze([0, 10, 20, 30, 40, 50, 60, 70]);
let CURVE = null;
/** 200 random lesion sets (25 at each amount) and 4 regions of 30 sites, each recalled from 5 noisy cues. */
export function lesionCurve() {
  if (CURVE) return CURVE;
  const all = Array.from({ length: SITES }, (_, i) => i); const r = rng(9);
  const byAmount = AMOUNTS.map((k) => { let e = 0; for (let t = 0; t < 25; t += 1) { const cut = pick(r, k, all); for (let c = 0; c < 2; c += 1) e += recall(cut, { seed: t * 7 + c + 1 }).error; } return e / 50; });
  const byPlace = [0, 1, 2, 3].map((q) => { const cut = new Set(all.filter((i) => (q < 2 ? Math.floor((i % 10) / 5) === q : Math.floor(i / 50) === q - 2)).slice(0, 30)); let e = 0; for (let c = 0; c < 10; c += 1) e += recall(cut, { seed: c + 101 }).error; return e / 10; });
  CURVE = Object.freeze({ byAmount: Object.freeze(byAmount), byPlace: Object.freeze(byPlace) });
  return CURVE;
}

// ---- an exchange, and copies --------------------------------------------------------------------------------------
export const STATIONS = 8;
export const CORDS = Object.freeze([[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [2, 6], [1, 5]].map((e) => Object.freeze(e)));
export const CALL = Object.freeze({ from: 0, to: 4 });
export const COPIES = Object.freeze([2, 5, 7]);
/** Does a call from A reach B when the stations in `cut` are out (searching the cords that remain)? */
export function routes(cut) {
  if (cut.has(CALL.from) || cut.has(CALL.to)) return false;
  const seen = new Set([CALL.from]); const q = [CALL.from];
  while (q.length) { const u = q.shift(); for (const [a, b] of CORDS) for (const [x, y] of [[a, b], [b, a]]) if (x === u && !cut.has(y) && !seen.has(y)) { seen.add(y); q.push(y); } }
  return seen.has(CALL.to);
}
/** The route the exchange picks (breadth first), or null. */
export function route(cut) {
  const prev = new Map([[CALL.from, -1]]); const q = [CALL.from];
  while (q.length) { const u = q.shift(); for (const [a, b] of CORDS) for (const [x, y] of [[a, b], [b, a]]) if (x === u && !cut.has(y) && !prev.has(y)) { prev.set(y, u); q.push(y); } }
  if (!prev.has(CALL.to)) return null; const out = []; for (let v = CALL.to; v !== -1; v = prev.get(v)) out.unshift(v); return out;
}
export const copies = (cut) => COPIES.some((c) => !cut.has(c));
/** Every lesion of the six stations other than the two ends (64 sets): where do the two explanations disagree? */
export function compare() {
  const mid = [1, 2, 3, 5, 6, 7]; const out = [];
  for (let m = 0; m < 64; m += 1) { const cut = new Set(mid.filter((_, k) => (m >> k) & 1)); out.push({ cut: [...cut], call: routes(cut), copy: copies(cut) }); }
  return out;
}

// ---- contrast cells -----------------------------------------------------------------------------------------------
/** Change of firing (from cruising) of a 3x3 field (bits, centre = bit 4): on-centre gains with a bright centre and dark ring. */
export function centre(field, kind = 'on') {
  const c = (field >> 4) & 1; let ring = 0; for (let k = 0; k < 9; k += 1) if (k !== 4) ring += (field >> k) & 1;
  const on = 8 * c - ring; return kind === 'on' ? on : -on;
}
/** The 8x8 sheet of the retina to a 4x4x4 block: a one-to-one map that keeps each point's place. */
export const toBlock = (i) => { const x = i % 8; const y = Math.floor(i / 8); return [x % 4, y % 4, (Math.floor(x / 4)) + 2 * Math.floor(y / 4)]; };

// ---- bars --------------------------------------------------------------------------------------------------------
export const ANGLES = 8; export const POSITIONS = 16;
export const PREFERRED = Object.freeze({ angle: 2, position: 8 });
/** A toy hierarchy: the simple unit wants its angle at its place; the complex one its angle anywhere; the hypercomplex its angle anywhere, but only a short bar. */
export function cells({ angle, position, length }) {
  const a = angle === PREFERRED.angle;
  return { simple: a && Math.abs(position - PREFERRED.position) <= 1, complex: a, hyper: a && length === 'short' };
}
export function barCounts() {
  const n = { simple: 0, complex: 0, hyper: 0, all: 0 };
  for (let angle = 0; angle < ANGLES; angle += 1) for (let position = 0; position < POSITIONS; position += 1) for (const length of ['short', 'long']) { n.all += 1; const c = cells({ angle, position, length }); for (const k of ['simple', 'complex', 'hyper']) if (c[k]) n[k] += 1; }
  return n;
}
