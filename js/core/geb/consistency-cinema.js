/**
 * Computed truths for the planned deep dives of episode 4 (consistency and geometry; docs/rebuild/geb-study/coverage
 * s1.dv22, s2.dv1..dv4, s5.dv6). Pure: no DOM, no clock, no random. Every number a dive shows comes from here.
 *
 *   players, records: a finite model of phonographs (a band of sounds it can reproduce, a note of its own) and records
 *   omega: a self-rebuilding player whose rebuilder is fixed; the record computed from its recipe card
 *   swing: a driven glass; letters -> notes -> hertz for B-A-C-H
 *   pq strings, readings, truth tables, cycles of b, hyperbolic triangles, elliptic POINTS and LINES, stairs, spherical
 *   excess on the Earth, screen-in-screen maps
 */

// ---- glasses and notes ------------------------------------------------------------------------------------------------
/** Steady swing of a glass of own note f0 driven at f (a damped oscillator; damping as a fraction of f0). */
export const DAMPING = 0.02;
export const LIMIT = 30;
export const swing = (f, f0, damping = DAMPING) => (f0 * f0) / Math.sqrt((f0 * f0 - f * f) ** 2 + (damping * f0 * f) ** 2);
export const breaks = (f, f0) => swing(f, f0) > LIMIT;
/** Equal temperament from A4 = 440 Hz; semitones counted from C4. */
export const hertz = (semi) => Math.round(440 * 2 ** ((semi - 9) / 12) * 100) / 100;
/** German letter names: B is B flat, H is B natural. */
export const GERMAN = Object.freeze({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 10, H: 11 });
export const ENGLISH = Object.freeze({ 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 10: 'B♭', 11: 'B' });
/** B-A-C-H as notes: the C is the one above the A, so the line runs 10, 9, 12, 11. */
export function bach() {
  const semis = [10, 9, 12, 11];
  return ['B', 'A', 'C', 'H'].map((l, i) => ({ letter: l, semi: semis[i], name: ENGLISH[semis[i] % 12], hz: hertz(semis[i]) }));
}

// ---- players and records ----------------------------------------------------------------------------------------------
/** 24 players: a band [lo, hi] of sounds it reproduces and its own note (the sound that shakes it apart). */
export const PLAYERS = Object.freeze(Array.from({ length: 24 }, (_, i) => {
  const note = 300 + ((i * 37) % 24) * 25; const wide = i % 3 !== 0; // every third player is low fidelity
  const lo = wide ? 100 : 380 + (i % 5) * 20; const hi = wide ? 1200 : lo + 160 + (i % 4) * 30;
  return Object.freeze({ id: i + 1, lo, hi, note: wide ? note : (note >= lo && note <= hi ? hi + 40 : note) });
}));
export const SOUNDS = Object.freeze(Array.from({ length: 45 }, (_, i) => 100 + i * 25));
/** The record cut from a player's blueprint: one sound, its own note. */
export const recordFor = (p) => Object.freeze({ title: `cannot be played on player ${p.id}`, sound: p.note });
/** Playing a record: a sound outside the band comes out muffled (missed); a sound at the note breaks the player. */
export function play(p, rec) {
  if (rec.sound < p.lo || rec.sound > p.hi) return 'missed';
  return breaks(rec.sound, p.note) ? 'broken' : 'played';
}
/** Every player either breaks on its own record or misses a sound: none is perfect. */
export function verdictOf(p) {
  const own = play(p, recordFor(p)); const missed = SOUNDS.filter((s) => s < p.lo || s > p.hi).length;
  return { own, missed, perfect: own === 'played' && missed === 0 };
}

// ---- Record Player Omega ----------------------------------------------------------------------------------------------
/** The recipe card: the rebuilder's own note (fixed, never rebuilt) and the rule by which it retunes the glass. */
export const RECIPE = Object.freeze({ furnace: 740, step: 35, start: 500 });
/** Before playing, Omega retunes the glass to the lowest note at least `step` away from every sound of the record. */
export function rebuildFor(sounds, recipe = RECIPE) {
  let g = recipe.start;
  while (sounds.some((s) => Math.abs(s - g) < recipe.step)) g += 5;
  return g;
}
/** Play a record (several sounds) on Omega: the glass is safe after its rebuild; the furnace is not rebuilt. */
export function playOmega(sounds, recipe = RECIPE) {
  const glass = rebuildFor(sounds, recipe);
  const glassBreaks = sounds.some((s) => breaks(s, glass)); const furnaceBreaks = sounds.some((s) => breaks(s, recipe.furnace));
  return { glass, accepted: !glassBreaks, survives: !glassBreaks && !furnaceBreaks };
}
/** Twenty records of three sounds each (none at the furnace note), and the twenty-first, read off the recipe card. */
export const OMEGA_RECORDS = Object.freeze(Array.from({ length: 20 }, (_, i) => Object.freeze([300 + ((i * 53) % 400), 320 + ((i * 97) % 380), 350 + ((i * 29) % 300)])));
export const recipeRecord = (recipe = RECIPE) => Object.freeze([recipe.start, recipe.furnace]);

// ---- the pq-system and its readings -----------------------------------------------------------------------------------
export const pqTheorem = (x, y, z) => x >= 1 && y >= 1 && z === x + y; // the original system
export const pq2Theorem = (x, y, z) => x >= 1 && y >= 1 && (z === x + y || z === x + y - 1); // with Schema II
export const hy = (n) => '-'.repeat(n);
export const pqString = (x, y, z) => `${hy(x)}p${hy(y)}q${hy(z)}`;
/** Strings x p y q z for x, y, z in 1..n. */
export const strings = (n) => { const out = []; for (let x = 1; x <= n; x += 1) for (let y = 1; y <= n; y += 1) for (let z = 1; z <= n; z += 1) out.push([x, y, z]); return out; };
export const READ = Object.freeze({
  equals: (x, y, z) => x + y === z,
  atLeast: (x, y, z) => x + y >= z,
  equalsOrOne: (x, y, z) => x + y === z || x + y === z + 1,
});
/** Derivation of x p y q z in the modified system: the axiom it starts from, then the rule y − 1 times. */
export function derive(x, y, z) {
  if (!pq2Theorem(x, y, z)) return null;
  const schema = z === x + y ? 'I' : 'II'; const z0 = schema === 'I' ? x + 1 : x;
  const lines = [{ s: pqString(x, 1, z0), why: `axiom, Schema ${schema}` }];
  for (let k = 2; k <= y; k += 1) lines.push({ s: pqString(x, k, z0 + k - 1), why: 'rule' });
  return lines;
}
/** Toy system with a missing rule: only Schema I axioms (y = 1). */
export const axiomsOnly = (x, y, z) => y === 1 && z === x + 1;

// ---- the triangle TbZ, ZbE, EbT ---------------------------------------------------------------------------------------
/** How many of T>Z, Z>E, E>T hold, for every T, Z, E in 0..n. */
export function cycleCounts(n = 10) {
  const counts = [0, 0, 0, 0];
  for (let T = 0; T <= n; T += 1) for (let Z = 0; Z <= n; Z += 1) for (let E = 0; E <= n; E += 1) counts[(T > Z) + (Z > E) + (E > T)] += 1;
  return counts;
}
/** Rock, paper, scissors: a cyclic "always beats" relation exists. */
export const CHESS = Object.freeze({ T: 'Z', Z: 'E', E: 'T' });

// ---- truth tables -----------------------------------------------------------------------------------------------------
const V = (s, v) => s.split('').every((c) => (c === c.toUpperCase() ? v[c] : !v[c.toUpperCase()]));
/** A clause is a string of literals, all to hold: 'P' P, 'p' not P. A set is consistent if some valuation makes all true. */
export function consistent(set) {
  for (let m = 0; m < 8; m += 1) { const v = { P: !!(m & 1), Q: !!(m & 2), R: !!(m & 4) }; if (set.every((c) => c.split('|').some((alt) => V(alt, v)))) return true; }
  return false;
}
export const SETS = Object.freeze([
  ['G', 'g'], ['P', 'Q'], ['P', 'p'], ['P|Q', 'p'], ['P|Q', 'p', 'q'], ['PQ', 'q|R'], ['p|q', 'PQ'], ['P', 'p|Q', 'q'], ['P|Q|R', 'pqr'],
  ['P|Q|R', 'p', 'q'], ['Pq', 'pQ'], ['P|q', 'p|Q', 'PQ'], ['P|q', 'p|Q', 'pq'], ['PR', 'r|Q', 'q'], ['P', 'Q', 'R'], ['p', 'q', 'r'],
  ['P|Q', 'P|q', 'p|Q', 'p|q'], ['P|Q', 'P|q', 'p|Q'], ['PQR', 'r'], ['P|R', 'Q|R', 'r'], ['Pq|pQ', 'PQ'], ['Pq|pQ', 'P'], ['QR|qr', 'Qr'], ['P|Q', 'pR', 'r|q'],
].map((s) => Object.freeze(s.map((c) => c.replace(/G/g, 'P').replace(/g/g, 'p')))));

// ---- hyperbolic triangles (hyperboloid model) -------------------------------------------------------------------------
const mink = (a, b) => -a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A point of the hyperbolic plane from the Poincaré disc (|u| < 1). */
export const fromDisc = ([u, v]) => { const r = u * u + v * v; return [(1 + r) / (1 - r), (2 * u) / (1 - r), (2 * v) / (1 - r)]; };
export const toDisc = (X) => [X[1] / (1 + X[0]), X[2] / (1 + X[0])];
export const hdist = (A, B) => Math.acosh(Math.max(1, -mink(A, B)));
/** Angle at A of triangle ABC (hyperbolic law of cosines). */
export function hangle(A, B, C) {
  const c = hdist(A, B); const b = hdist(A, C); const a = hdist(B, C);
  return Math.acos(Math.min(1, Math.max(-1, (Math.cosh(b) * Math.cosh(c) - Math.cosh(a)) / (Math.sinh(b) * Math.sinh(c))))) * (180 / Math.PI);
}
export const hsum = (A, B, C) => hangle(A, B, C) + hangle(B, C, A) + hangle(C, A, B);
/** A point of the geodesic BC (u in 0..1). */
export const onGeodesic = (B, C, u) => { const p = B.map((x, i) => (1 - u) * x + u * C[i]); const n = Math.sqrt(-mink(p, p)); return p.map((x) => x / n); };
export const HTRIS = Object.freeze(Array.from({ length: 24 }, (_, i) => {
  const r = 0.25 + 0.55 * (((i * 7) % 11) / 10); const a0 = i * 0.7;
  return Object.freeze([0, 1, 2].map((k) => { const a = a0 + k * (2.0 + 0.15 * ((i + k) % 3)); const rr = r * (0.8 + 0.2 * ((i + 2 * k) % 3) / 2); return fromDisc([rr * Math.cos(a), rr * Math.sin(a)]); }));
}));

// ---- elliptic POINTS and LINES on the sphere --------------------------------------------------------------------------
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(...a);
const unit = (a) => { const n = norm(a); return a.map((x) => x / n); };
/** The 13 axes of a cube: 3 through faces, 6 through edges, 4 through corners. Each is a POINT (two opposite spots). */
export const AXES = Object.freeze([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].map((v) => Object.freeze(unit(v))));
const sameAxis = (a, b) => norm(cross(a, b)) < 1e-9;
/** A LINE is a plane through the centre, kept by its unit normal up to sign. */
export function linesOf(axes = AXES) {
  const lines = [];
  for (let i = 0; i < axes.length; i += 1) for (let j = i + 1; j < axes.length; j += 1) { const n = unit(cross(axes[i], axes[j])); if (!lines.some((l) => sameAxis(l, n))) lines.push(n); }
  return lines;
}
/** How many LINES contain both POINTS a and b, among the lines given. */
export const linesThrough = (a, b, lines) => lines.filter((n) => Math.abs(n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) < 1e-9 && Math.abs(n[0] * b[0] + n[1] * b[1] + n[2] * b[2]) < 1e-9).length;
/** Where two LINES meet: one POINT (the axis along the cross product of their normals), or null if they are the same. */
export const meet = (m, n) => { const c = cross(m, n); return norm(c) < 1e-9 ? null : unit(c); };

// ---- stairs that close (the Escher-like loop) --------------------------------------------------------------------------
/** Heights of landings along an open chain of flights: always possible. Around a closed loop: only if the rises add to 0. */
export const openChain = (rises) => rises.reduce((h, r) => [...h, h.at(-1) + r], [0]);
export const loopCloses = (rises) => Math.abs(rises.reduce((a, b) => a + b, 0)) < 1e-12;

// ---- spherical excess on the Earth -------------------------------------------------------------------------------------
export const EARTH_KM = 6371;
/** Excess (arc seconds) of a geodesic triangle with sides a, b, c (km) on a sphere of radius R: L'Huilier's theorem. */
export function excessArcsec(a, b, c, R = EARTH_KM) {
  const [x, y, z] = [a / R, b / R, c / R]; const s = (x + y + z) / 2;
  const t = Math.sqrt(Math.max(0, Math.tan(s / 2) * Math.tan((s - x) / 2) * Math.tan((s - y) / 2) * Math.tan((s - z) / 2)));
  return 4 * Math.atan(t) * (180 / Math.PI) * 3600;
}
/** The same triangle's flat area (Heron) over R², in arc seconds: the excess is the area divided by R². */
export function areaArcsec(a, b, c, R = EARTH_KM) { const s = (a + b + c) / 2; return (Math.sqrt(s * (s - a) * (s - b) * (s - c)) / (R * R)) * (180 / Math.PI) * 3600; }
export const GAUSS_KM = Object.freeze([69, 85, 107]);

// ---- a camera looking at its own screen --------------------------------------------------------------------------------
/** Screen k of the corridor: scale s^k, turned k·θ degrees. */
export const nested = (k, s, theta) => ({ scale: s ** k, turn: k * theta });
/** Fixed point of z -> c + s·e^{iθ}·z (the point the corridor recedes to). */
export function fixedPoint(c, s, thetaDeg) {
  const t = (thetaDeg * Math.PI) / 180; const ar = 1 - s * Math.cos(t); const ai = -s * Math.sin(t);
  const d = ar * ar + ai * ai; return [(c[0] * ar + c[1] * ai) / d, (c[1] * ar - c[0] * ai) / d];
}
export const apply = (c, s, thetaDeg, z) => { const t = (thetaDeg * Math.PI) / 180; return [c[0] + s * (Math.cos(t) * z[0] - Math.sin(t) * z[1]), c[1] + s * (Math.sin(t) * z[0] + Math.cos(t) * z[1])]; };
/** The camera frames a square of half-width h centred at w (the screen is the square of half-width 1): how many nested
 * copies of the screen still show on it, at least in part, before one has run wholly off it (capped at the resolution). */
export function depth(w, h, cap = 50) {
  if (h <= 1) return 0; // framing only part of the screen: the copy is larger than its place
  let c = [0, 0]; let half = 1; let k = 0;
  while (k < cap) { c = [(c[0] - w[0]) / h, (c[1] - w[1]) / h]; half /= h; if (Math.abs(c[0]) - half >= 1 || Math.abs(c[1]) - half >= 1) break; k += 1; }
  return k;
}
/** The visual echo: delay per level times levels. */
export const echo = (perLevel, levels) => Math.round(perLevel * levels * 1000) / 1000;

// ---- a ship rebuilt at sea, a hive and its guards ---------------------------------------------------------------------
/** Twenty rounds of rebuilding: planks change every round (a fingerprint of the hull), the rule that rebuilds stays. */
export function rebuildRounds(n = 20, rule = 'bench') {
  const out = []; let hull = 7;
  for (let k = 0; k < n; k += 1) { hull = (hull * 31 + 17 + k) % 1009; out.push({ round: k + 1, hull, invariant: rule }); }
  return out;
}
/** Guard bees admit a record if it carries the label and is in the hive's own style. */
export const LABELS = Object.freeze([true, false]);
export const STYLES = Object.freeze(['hive', 'tortoise', 'plain']);
export const INTENTS = Object.freeze(['harmless', 'breaking', 'loud', 'silent']);
export const admit = (r) => r.label && r.style === 'hive';
export const HIVE_RECORDS = Object.freeze(LABELS.flatMap((label) => STYLES.flatMap((style) => INTENTS.map((intent) => Object.freeze({ label, style, intent })))));
