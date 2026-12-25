/**
 * Self-reference in small (pure; for the cinema's episode 14): the quine press and pairing. The typogenetics the episode
 * films is js/core/geb/typogenetics-cinema.js.
 *
 *   PAIR · partner(s) -> base by base partner · reversePartner(s) -> the partner read the other way (as a parted strand)
 *   anticodon(codon) -> the tRNA anticodon that pairs with it (RNA_PAIR, read the other way)
 *   press(program) -> what the episode's printing press prints: the quoted part in quotes, then bare (a quine's run)
 */
import { quote, split } from './quine.js';

export const PAIR = Object.freeze({ A: 'T', T: 'A', C: 'G', G: 'C' });
export const partner = (s) => [...s].map((b) => PAIR[b]).join('');
export const reversePartner = (s) => [...partner(s)].reverse().join('');

/** The press runs a program '"D" D': it prints its quoted part in quotes, then the same part bare. */
export function press(program) {
  const p = split(program);
  if (!p) return '';
  return `${quote(p.quoted)} ${p.quoted}`;
}

/** RNA pairing (A with U, C with G): a tRNA's anticodon is the codon's partner, read the other way (5′ to 3′). */
export const RNA_PAIR = Object.freeze({ A: 'U', U: 'A', C: 'G', G: 'C' });
export const anticodon = (codon) => [...codon].reverse().map((b) => RNA_PAIR[b]).join('');

// ---- the real cell, computed (deep dives of episode 14) ---------------------------------------------------------------
import { CODE as GENETIC } from './genetic.js';
/** Hydrogen bonds across a pair: A–T two, C–G three, anything else does not pair (0). */
export const bondsOf = (a, b) => (PAIR[a] === b ? (a === 'A' || a === 'T' ? 2 : 3) : 0);
/** Twist of a helix: degrees per pair and full turns for n pairs at p pairs per turn. */
export const twist = (n, perTurn = 10) => ({ degrees: 360 / perTurn, turns: n / perTurn });
/** Transcription read base by base: the mRNA that pairs with a DNA template (A→U, T→A, C→G, G→C), same order. */
export const pairRna = (template) => [...template].map((b) => ({ A: 'U', T: 'A', C: 'G', G: 'C' })[b]).join('');
/** An mRNA read in a frame (0, 1 or 2): the amino acids of every whole codon, stops written 'Stop'. */
export const readFrame = (rna, frame = 0) => { const out = []; for (let i = frame; i + 3 <= rna.length; i += 3) out.push(GENETIC[rna.slice(i, i + 3)]); return out; };
/** The 64 codons grouped by what they code: { amino: [codons] } and the counts of codons per amino acid. */
export function degeneracy() {
  const groups = {}; for (const [c, a] of Object.entries(GENETIC)) (groups[a] ??= []).push(c);
  const sizes = {}; for (const [a, cs] of Object.entries(groups)) if (a !== 'Stop') (sizes[cs.length] ??= []).push(a);
  return { groups, sizes };
}
/** A deterministic mRNA, from a seed, whose frames 0 and 1 both read through n codons with no stop (overlapping genes). */
export function overlapping(n = 6, seed = 7) {
  let x = seed;
  for (let tries = 0; tries < 100000; tries += 1) {
    let s = 'AUG'; while (s.length < 3 * n + 1) { x = (x * 1103515245 + 12345) % 2147483648; s += 'ACGU'[(x >>> 16) % 4]; }
    if (!readFrame(s, 0).includes('Stop') && !readFrame(s, 1).includes('Stop')) return s;
  }
  return null;
}

// ---- self-reference and self-reproduction in small (deep dive ep14d5) ---------------------------------------------------
/** ENIUQ, quining in reverse order: print the template bare, then bracketed and quoted, then a period. */
export const eniuq = (template) => `${template} ['${template}'].`;
/** Run a program of the form `T ['X'].` whose T defines ENIUQ: it prints eniuq(X); anything else prints nothing. */
export function runEniuq(program, definition) {
  const m = /^([\s\S]*) \['([\s\S]*)'\]\.$/.exec(program);
  if (!m || m[1] !== definition) return '';
  return eniuq(m[2]);
}
/** The asterisk convention: a program that begins with * is copied before it is run. */
export const runAsterisk = (program) => (program.startsWith('*') ? program : '');
/** Characters in which two strings differ (position by position, the longer one's extra characters counted). */
export const diffCount = (a, b) => { let n = Math.abs(a.length - b.length); for (let i = 0; i < Math.min(a.length, b.length); i += 1) if (a[i] !== b[i]) n += 1; return n; };
/** Decimal digits of the Gödel number of a string of k symbols under three-digit codons (the first codon nonzero). */
export const godelDigits = (k) => 3 * k;
/** Symbols of the TNT numeral for the smallest such number: 10^(3k-1) S's and a 0, as a BigInt. */
export const numeralSymbols = (k) => 10n ** BigInt(3 * k - 1) + 1n;

// ---- copies and originals (deep dive ep14d6) -----------------------------------------------------------------------------
/** Three-digit codons: each character as its code point, three digits (the program's 'Gödel number' as a digit string). */
export const toCodons = (s) => [...s].map((c) => String(c.codePointAt(0)).padStart(3, '0')).join('');
export const fromCodons = (d) => (d.match(/.../g) ?? []).map((c) => String.fromCodePoint(Number(c))).join('');
/** A toy compiler: a line it cannot parse gets an error naming its first word. */
export function compile(line) {
  const first = line.trim().split(/\s+/)[0] ?? '';
  return /^(PRINT|LOOP|SET)$/.test(first) ? 'OK' : `ERROR AT 1: UNKNOWN WORD ${first}`;
}
/** The slowed family: generation k prints itself with its loop count doubled (speed halves each generation). */
export const familyMember = (k) => `LOOP ${2 ** k} TIMES; PRINT ME WITH LOOP ${2 ** (k + 1)}`;

// ---- context, canons and support (deep dive ep14d7) ------------------------------------------------------------------------
/**
 * A toy of our own for context-dependence: a chain of residues, each H (it binds its neighbours) or P. A residue is held
 * when both its neighbours are H; the chain's "function" is how many residues are held. Changing one residue changes
 * the function by an amount that depends on its neighbours, not on the residue alone.
 */
export const held = (chain) => { let n = 0; for (let i = 1; i + 1 < chain.length; i += 1) if (chain[i - 1] === 'H' && chain[i + 1] === 'H') n += 1; return n; };
export const effectAt = (chain, i) => held(chain) - held(chain.slice(0, i) + (chain[i] === 'H' ? 'P' : 'H') + chain.slice(i + 1));
/** Start times of a two-tier molecular canon: polymerase p starts at p·d, ribosome r on its message at p·d + r·e. */
export const canon = (polymerases, ribosomes, d, e) => Array.from({ length: polymerases }, (_, p) => Array.from({ length: ribosomes }, (_, r) => p * d + r * e));
/** A cycle in a dependency graph ({ node: [needs] }), or null. */
export function cycleIn(graph) {
  const state = {}; const stack = [];
  const visit = (v) => { state[v] = 1; stack.push(v); for (const w of graph[v] ?? []) { if (state[w] === 1) return [...stack.slice(stack.indexOf(w)), w]; if (!state[w]) { const c = visit(w); if (c) return c; } } stack.pop(); state[v] = 2; return null; };
  for (const v of Object.keys(graph)) if (!state[v]) { const c = visit(v); if (c) return c; }
  return null;
}
/** Semi-conservative copying of a double strand [top, bottom]: unzip, give each strand its partner; two double strands. */
export const replicate = ([top, bottom]) => [[top, partner(top)], [partner(bottom), bottom]];

// ---- levels, the Dogmap, regulation, the first candle (deep dive ep14d8) -------------------------------------------------
/** The twenty symbols of austere TNT. */
export const AUSTERE = Object.freeze(['0', 'S', '=', '+', '·', '(', ')', '<', '>', '[', ']', 'a', '′', '∧', '∨', '⊃', '~', '∃', '∀', ':']);
/** Our Gödel Code: the twenty amino acids, alphabetically, onto the twenty austere symbols in order; stops are punctuation. */
export function godelCode() {
  const aminos = [...new Set(Object.values(GENETIC))].filter((a) => a !== 'Stop').sort();
  const symbolOf = Object.fromEntries(aminos.map((a, i) => [a, AUSTERE[i]]));
  return Object.freeze(Object.fromEntries(Object.entries(GENETIC).map(([c, a]) => [c, a === 'Stop' ? 'punctuation' : symbolOf[a]])));
}
/** The operon, our model: the repressor binds when present, with its corepressor (the end product), and no inducer; the
 *  genes are expressed when it is not bound; the product is made when they are expressed and no inhibitor clogs the first enzyme. */
export function operon({ inducer, repressor, product, inhibitor }) {
  const bound = repressor && product && !inducer; const expressed = !bound; return { bound, expressed, made: expressed && !inhibitor };
}
/** Partial sums of 1 − 1/3 + 1/5 − …, and the first n after which every partial sum stays within eps of π/4. */
export const leibniz = (n) => { let s = 0; for (let k = 0; k < n; k += 1) s += (k % 2 ? -1 : 1) / (2 * k + 1); return s; };
export function firstWithin(eps, limit = 100000) {
  let s = 0; let first = null;
  for (let k = 0; k < limit; k += 1) { s += (k % 2 ? -1 : 1) / (2 * k + 1); const ok = Math.abs(s - Math.PI / 4) < eps; if (ok && first === null) first = k + 1; if (!ok) first = null; }
  return first;
}

// ---- jukeboxes, keys and a record in space (deep dive ep14d10) ------------------------------------------------------------
/** A toy record player: each hole of the card sounds its own note (output follows input position by position). */
export const playCard = (card) => [...card].map((h) => (h === '1' ? 'note' : 'rest'));
/** A toy doorbell: any press plays the tune stored inside. */
export const CHIME = Object.freeze(['ding', 'dong', 'ding', 'dong']);
export const ringBell = () => [...CHIME];
/** Normalized autocorrelation of a ±1 signal at a lag. */
export const autocorr = (sig, lag) => { let s = 0; const n = sig.length - lag; for (let i = 0; i < n; i += 1) s += sig[i] * sig[i + lag]; return s / n; };
/** Groove length in metres: turns at rpm for some minutes, at a mean radius in metres. */
export const grooveLength = (rpm, minutes, meanRadius) => 2 * Math.PI * meanRadius * rpm * minutes;
/** All permutations of a list. */
export function permutations(xs) { if (xs.length <= 1) return [xs.slice()]; return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])); }
