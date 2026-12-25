/**
 * The location of meaning, computed (pure; for the cinema's episode 2 deep dives on Chapter VI, js/cinema/episodes/ep02-d*.js).
 * No DOM, no clock, no Math.random: every sequence comes from a fixed seed.
 *
 * Decipherment (a toy bilingual, our own model, not Egyptian):
 *   LETTERS (12, most frequent first) · NAMES (the names framed in ovals, known from the readable band) · KEY (sign -> letter)
 *   stele(seed, length) -> { body: [letters], names, signs: [sign per letter of body], framed: [[signs of each name]] }
 *   byFrequency(text) -> key from counting the body's signs against the language's letter ranking (names are skipped)
 *   byNames(text) -> key from aligning each framed group with the known name of its length (null when inconsistent)
 *   disagreements(a, b) -> signs on which two keys differ
 * Three layers:
 *   scriptOf(s) -> 'latin' | 'greek' | 'japanese' | null (recognised by character set, without reading)
 *   caesar(s, k) · headerTrials(msg) -> { withHeader, without } trials to find the shift of a message whose header names it
 * Crystals:
 *   periodic(unit, n) · prose(seed, n) · noise(seed, n): strings over ACGT
 *   lzPhrases(s) -> LZ78 phrase count (a compressor's measure: few phrases, compressible) · distinct(s, k) · smallestPeriod(s)
 *   grooveMetres(minutes) -> length of an LP groove unwound (33 1/3 rpm, radius 14.6 cm in to 6 cm)
 */

// ---- decipherment ---------------------------------------------------------------------------------------------------
export const LETTERS = Object.freeze(['A', 'E', 'O', 'I', 'S', 'T', 'L', 'N', 'R', 'P', 'K', 'M']);
export const NAMES = Object.freeze(['PTOLEMAIOS', 'KLEOPATRA', 'ANTIOKOS']);
/** The secret: sign j stands for KEY[j]. Fixed, so every film and test sees the same script. */
export const KEY = Object.freeze(['T', 'K', 'A', 'M', 'O', 'R', 'E', 'P', 'N', 'S', 'L', 'I']);
const SIGN_OF = Object.freeze(Object.fromEntries(KEY.map((l, j) => [l, j])));
const RATIO = 0.78;
const WEIGHTS = (() => { const w = LETTERS.map((_, i) => RATIO ** i); const s = w.reduce((a, b) => a + b, 0); return w.map((x) => x / s); })();
const PHI = (Math.sqrt(5) - 1) / 2;

/** A generated text: body letters from the language's weights (a low-discrepancy draw, so counts track the weights), names framed. */
export function stele(seed, length) {
  const body = [];
  for (let j = 0; j < length; j += 1) {
    const u = (seed * 0.137 + j * PHI) % 1; let c = 0; let i = 0;
    while (i < LETTERS.length - 1 && u >= c + WEIGHTS[i]) { c += WEIGHTS[i]; i += 1; }
    body.push(LETTERS[i]);
  }
  return Object.freeze({ body: Object.freeze(body), names: NAMES, signs: Object.freeze(body.map((l) => SIGN_OF[l])), framed: Object.freeze(NAMES.map((n) => Object.freeze([...n].map((l) => SIGN_OF[l])))) });
}

/** Frequency: the k-th commonest sign is read as the k-th commonest letter (ties by first appearance). */
export function byFrequency(text) {
  const count = new Map(); const first = new Map();
  text.signs.forEach((s, i) => { count.set(s, (count.get(s) ?? 0) + 1); if (!first.has(s)) first.set(s, i); });
  const all = KEY.map((_, j) => j).sort((a, b) => (count.get(b) ?? 0) - (count.get(a) ?? 0) || (first.get(a) ?? 1e9) - (first.get(b) ?? 1e9) || a - b);
  const key = Array(KEY.length).fill(null); all.forEach((s, k) => { key[s] = LETTERS[k]; });
  return key;
}

/** Names: each framed group is matched with the known name of its length; a sign must always meet the same letter. */
export function byNames(text) {
  const key = Array(KEY.length).fill(null);
  for (const group of text.framed) {
    const name = text.names.find((n) => n.length === group.length); if (!name) return null;
    for (let i = 0; i < group.length; i += 1) {
      const s = group[i]; const l = name[i];
      if (key[s] !== null && key[s] !== l) return null;
      if (key.some((x, j) => x === l && j !== s)) return null;
      key[s] = l;
    }
  }
  return key;
}

export const disagreements = (a, b) => a.map((x, j) => (x === b[j] ? -1 : j)).filter((j) => j >= 0);
export const decode = (signs, key) => signs.map((s) => key[s]).join('');

// ---- three layers ---------------------------------------------------------------------------------------------------
export function scriptOf(s) {
  const cps = [...s].filter((c) => c.trim()).map((c) => c.codePointAt(0));
  if (!cps.length) return null;
  const all = (lo, hi) => cps.every((c) => (c >= lo[0] && c <= hi[0]) || (lo[1] && c >= lo[1] && c <= hi[1]) || (c >= 0x20 && c <= 0x40));
  if (cps.every((c) => (c >= 0x3040 && c <= 0x30ff) || (c >= 0x4e00 && c <= 0x9fff) || c === 0x3002)) return 'japanese';
  if (all([0x0370], [0x03ff])) return 'greek';
  if (all([0x41, 0x61], [0x5a, 0x7a])) return 'latin';
  return null;
}

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const caesar = (s, k) => [...s].map((c) => { const i = AZ.indexOf(c); return i < 0 ? c : AZ[(i + k + 26) % 26]; }).join('');
const HEADER = (k) => `KEY IS ${AZ[k]}`;
/** A message: a header naming its own shift, and a body, both shifted by k. */
export const message = (k, body) => Object.freeze({ k, header: caesar(HEADER(k), k), body: caesar(body, k) });
/** Trials to find the shift, trying 0, 1, 2 ...: with the header (stop when it reads "KEY IS x" with x the shift tried) and without (stop when the body reads). */
export function headerTrials(msg, plain, readable = (t) => t === plain) {
  let withHeader = null; let without = null; const readsAt = [];
  for (let s = 0; s < 26; s += 1) {
    const h = caesar(msg.header, -s);
    if (/^KEY IS [A-Z]$/.test(h)) readsAt.push(s);
    if (withHeader === null && h === HEADER(s)) withHeader = s + 1;
    if (without === null && readable(caesar(msg.body, -s))) without = s + 1;
  }
  return { withHeader, without, readsAt };
}

// ---- crystals -------------------------------------------------------------------------------------------------------
const BASES = 'ACGT';
const lcg = (seed) => { let a = (seed * 2654435761 + 12345) % 4294967296; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; };
export const periodic = (unit, n) => Array.from({ length: n }, (_, i) => unit[i % unit.length]).join('');
/** Words of a small four-letter language, the commoner first; prose draws them by a Zipf law. */
export const WORDS = Object.freeze(['GAT', 'TACA', 'CCG', 'ATGCA', 'GGTA', 'TTAG', 'CAGTC', 'AAC', 'GCTTA', 'TGG', 'ACCAT', 'CTA']);
export function prose(seed, n) {
  const r = lcg(seed + 1000); const w = WORDS.map((_, i) => 1 / (i + 1)); const tot = w.reduce((a, b) => a + b, 0); let s = '';
  while (s.length < n) { let u = r() * tot; let i = 0; while (u > w[i] && i < w.length - 1) { u -= w[i]; i += 1; } s += WORDS[i]; }
  return s.slice(0, n);
}
export function noise(seed, n) { const r = lcg(seed + 7); return Array.from({ length: n }, () => BASES[Math.floor(r() * 4)]).join(''); }
export function lzPhrases(s) {
  const dict = new Set(); let cur = ''; let n = 0;
  for (const c of s) { cur += c; if (!dict.has(cur)) { dict.add(cur); n += 1; cur = ''; } }
  return n + (cur ? 1 : 0);
}
export function distinct(s, k) { const set = new Set(); for (let i = 0; i + k <= s.length; i += 1) set.add(s.slice(i, i + k)); return set.size; }
export function smallestPeriod(s) {
  for (let p = 1; p <= s.length; p += 1) { let ok = true; for (let i = p; i < s.length && ok; i += 1) ok = s[i] === s[i - p]; if (ok) return p; }
  return s.length;
}
/** An LP side unwound: turns at 33 1/3 rpm, each turn 2 pi times the mean radius (14.6 cm in to 6 cm). */
export const grooveMetres = (minutes) => (minutes * 100 / 3) * 2 * Math.PI * ((0.146 + 0.06) / 2);

// ---- is the meaning in the message? (smelter, acorn, tapestry) --------------------------------------------------------
/** Decoders and what they cost: a decoder's size is the length of the description it needs (our measure, after Kolmogorov). */
const RLE_RULE = 'count, letter: repeat it';
const PHRASES = Object.freeze(['THE SHIP SAILS AT DAWN', 'BRING WATER TO THE WELL', 'THE KING IS DEAD', 'SAND COVERS THE ROAD', 'LIGHT THE SIGNAL FIRE', 'THE BRIDGE IS OUT', 'SEND THE GRAIN NORTH', 'WAIT FOR THE TIDE']);
export const rle = (s) => s.replace(/(.)\1*/g, (m, c) => `${m.length}${c}`);
export const unrle = (m) => m.replace(/(\d+)(\D)/g, (_, n, c) => c.repeat(Number(n)));
export function decoders() {
  const out = [];
  for (let i = 0; i < 8; i += 1) {
    const r = lcg(40 + i); let s = '';
    while (s.length < 80) s += 'ABCD'[Math.floor(r() * 4)].repeat(4 + Math.floor(r() * 12));
    out.push(Object.freeze({ kind: 'run-length', message: rle(s), decoder: RLE_RULE.length, output: unrle(rle(s)) }));
  }
  for (let i = 0; i < 8; i += 1) {
    const plain = `${PHRASES[i]} ${PHRASES[(i + 3) % 8]} ${PHRASES[(i + 5) % 8]}`;
    out.push(Object.freeze({ kind: 'Caesar', message: caesar(plain, i + 1), decoder: 26, output: caesar(caesar(plain, i + 1), -(i + 1)) }));
  }
  const table = PHRASES.reduce((a, p) => a + p.length + 1, 0);
  for (let i = 0; i < 8; i += 1) out.push(Object.freeze({ kind: 'lookup table', message: String(i), decoder: table, output: PHRASES[i] }));
  return out;
}

/** An L-system genotype: the rule for F, grown from F. */
export const grow = (rule, n) => { let s = 'F'; for (let i = 0; i < n; i += 1) s = s.replace(/F/g, rule); return s; };
/** The form a string draws: a turtle that steps on F, turns on + and -, saves and returns on [ ]. Segments, rounded. */
export function draw(s, deg = 25.7) {
  let x = 0; let y = 0; let a = Math.PI / 2; const stack = []; const segs = [];
  const t = (deg * Math.PI) / 180;
  for (const c of s) {
    if (c === 'F') { const nx = x + Math.cos(a); const ny = y + Math.sin(a); segs.push([x, y, nx, ny]); x = nx; y = ny; }
    else if (c === '+') a += t; else if (c === '-') a -= t;
    else if (c === '[') stack.push([x, y, a]); else if (c === ']' && stack.length) [x, y, a] = stack.pop();
  }
  return segs;
}
export const formKey = (segs) => segs.map((g) => g.map((v) => v.toFixed(3)).join(',')).sort().join(';');
const BRANCH = ['[+F]', '[-F]', '[+F-F]', '[-F+F]', '[++F]'];
export const GENOTYPES = Object.freeze(BRANCH.flatMap((a) => BRANCH.map((b) => `F${a}F${b}F`)).slice(0, 24));
/** One symbol changed: the first turn flipped. */
export const mutate = (g) => { const i = g.search(/[+-]/); return g.slice(0, i) + (g[i] === '+' ? '-' : '+') + g.slice(i + 1); };

/** A toy map from eight genes (bits) to four traits; the nose is the second trait. */
export const TRAITS = Object.freeze([
  Object.freeze({ name: 'skin', of: (g) => g[0] ^ g[3] }),
  Object.freeze({ name: 'nose', of: (g) => Number(g[1] + g[4] + g[6] >= 2) }),
  Object.freeze({ name: 'eyes', of: (g) => g[2] & g[5] }),
  Object.freeze({ name: 'height', of: (g) => g[7] | g[0] }),
]);
export const genotype = (n) => Array.from({ length: 8 }, (_, i) => (n >> i) & 1);
/** The genes a trait depends on: flipping one changes the trait for some genotype (all 256 checked). */
export function dependsOn(trait) {
  const out = new Set();
  for (let n = 0; n < 256; n += 1) for (let i = 0; i < 8; i += 1) if (trait.of(genotype(n)) !== trait.of(genotype(n ^ (1 << i)))) out.add(i);
  return [...out].sort((a, b) => a - b);
}
