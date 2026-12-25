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

// ---- the density pass of chapter XVI's dives (ep14d5, d6, d8, d9) ---------------------------------------------------------
/**
 * Our toy resolver of a demonstrative sentence (a model of the reader's hidden work, not a parser): scan the words up to
 * and including the pointer "this sentence", list every sentence on the page as a candidate referent, keep the one that
 * encloses the pointer, then test the claim. A sentence with no pointer returns null: it reaches itself by description.
 */
export function resolveSteps(sentence, page) {
  const w = sentence.replace(/[.,]/g, '').split(/\s+/).filter(Boolean);
  const at = w.findIndex((x, i) => /^this$/i.test(x) && /^sentence$/i.test(w[i + 1] ?? ''));
  if (at < 0) return null;
  const scanned = at + 2; const candidates = page.length;
  return { scanned, candidates, steps: scanned + candidates + 2 };
}
/** Python's % formatting for the two directives a classic quine uses: %r (a string's repr, here one with no quote or
 *  backslash inside, so repr is the string in single quotes) and %% (a literal percent sign). */
export function pyPercent(fmt, arg) {
  let out = ''; for (let i = 0; i < fmt.length; i += 1) {
    if (fmt[i] === '%' && fmt[i + 1] === 'r') { out += `'${arg}'`; i += 1; } else if (fmt[i] === '%' && fmt[i + 1] === '%') { out += '%'; i += 1; } else out += fmt[i];
  }
  return out;
}
/** A real-language quine (Python): s holds the template, print(s%s) the instruction to apply it to itself. */
export const PY_QUINE = "s='s=%r;print(s%%s)';print(s%s)";
/** What a program of the shape s='X';print(s%s) (an optional comment after) prints: X formatted with itself. */
export function runPy(src) {
  const m = /^s='([^'\\]*)';print\(s%s\)(#.*)?$/.exec(src);
  return m ? pyPercent(m[1], m[1]) : '';
}

/** Triads as pitch classes (C = 0), for our own solo line in the manner of an unaccompanied violin. */
export const TRIADS = Object.freeze({ C: [0, 4, 7], Dm: [2, 5, 9], Em: [4, 7, 11], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4] });
/** A twenty-bar progression of our own (the harpsichord part that is never played). */
export const PROGRESSION = Object.freeze(['C', 'Am', 'F', 'G', 'C', 'Em', 'Am', 'Dm', 'G', 'C', 'F', 'Dm', 'G', 'Em', 'Am', 'F', 'Dm', 'G', 'G', 'C']);
const SCALE = [0, 2, 4, 5, 7, 9, 11];
/** The solo line: bar k arpeggiates its chord in four notes from the root (MIDI pitches); every third bar ends on a
 *  passing note one scale step above its fifth. */
export function soloLine(prog = PROGRESSION) {
  return prog.map((ch, k) => {
    const [r, t, f] = TRIADS[ch]; const root = 60 + r; const up = (pc, from) => { let p = from; while (((p % 12) + 12) % 12 !== pc) p += 1; return p; };
    const third = up(t, root); const fifth = up(f, third);
    const last = k % 3 === 2 ? up(SCALE[(SCALE.indexOf(f) + 1) % 7], fifth + 1) : [third + 12 - 12 * (k % 2), fifth][k % 2];
    return [root, [third, fifth][k % 2], [fifth, third][k % 2], last];
  });
}
/** The harmony a listener hears in a bar: the triad covering the most distinct pitch classes, half a point more when the
 *  bar's first note is its root (the bass a violinist plays first). */
export function impliedChord(bar) {
  const pcs = new Set(bar.map((p) => p % 12)); let best = null; let score = -1;
  for (const [name, tri] of Object.entries(TRIADS)) {
    const s = tri.filter((x) => pcs.has(x)).length + (bar[0] % 12 === tri[0] ? 0.5 : 0);
    if (s > score) { score = s; best = name; }
  }
  return best;
}
/** How many four-note bars over the chord's tones in two octaves, starting on a root, imply that chord: the line fixes
 *  the harmony, but the harmony never fixes the line. */
export function barsImplying(chord) {
  const [r, t, f] = TRIADS[chord]; const pitches = [r, t, f].flatMap((pc) => [60 + pc, 72 + pc]);
  let n = 0;
  for (const a of pitches.filter((p) => p % 12 === r)) for (const b of pitches) for (const c of pitches) for (const d of pitches) if (impliedChord([a, b, c, d]) === chord) n += 1;
  return n;
}

/**
 * Provability in small: Kripke frames of the provability logic GL (finite strict partial orders; a world sees the worlds
 * beyond it), where "provable X" holds at a world when X holds at every world it sees. Solovay's theorem (1976, outside
 * the book) ties these frames to what PA proves; here they are our picture.
 */
export function glFrames(n) {
  const pairs = []; for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (i !== j) pairs.push([i, j]);
  const out = [];
  for (let m = 0; m < 2 ** pairs.length; m += 1) {
    const R = Array.from({ length: n }, () => new Set()); pairs.forEach(([i, j], b) => { if (m & (1 << b)) R[i].add(j); });
    let ok = true; for (let i = 0; i < n && ok; i += 1) for (const j of R[i]) for (const k of R[j]) if (!R[i].has(k)) { ok = false; break; }
    if (ok && R.every((s, i) => !s.has(i))) out.push(R.map((s) => [...s].sort()));
  }
  return out;
}
/** Worlds (a bitmask) where "provable V" holds: every world seen lies in V. */
export const boxOf = (frame, V) => frame.reduce((m, succ, w) => (succ.every((u) => V & (1 << u)) ? m | (1 << w) : m), 0);
/** Every set of worlds V with V = step(V): the possible truth sets of a sentence defined by its own provability. */
export function fixedPoints(frame, step) { const out = []; for (let V = 0; V < 2 ** frame.length; V += 1) if (step(V) === V) out.push(V); return out; }
export const henkinStep = (frame) => (V) => boxOf(frame, V);
export const godelStep = (frame) => (V) => (2 ** frame.length - 1) & ~boxOf(frame, V);
/** Löb's principle at every world of a frame for a truth set P of p: provable(provable p → p) → provable p. */
export function lobAt(frame, P) {
  const all = 2 ** frame.length - 1; const imp = (a, b) => (all & ~a) | b;
  return imp(boxOf(frame, imp(boxOf(frame, P), P)), boxOf(frame, P)) === all;
}
/** The order in which the worlds settle (height above the last worlds): a world's truth is fixed once those it sees are. */
export function heights(frame) { const h = []; const of = (w) => (h[w] ??= frame[w].length ? 1 + Math.max(...frame[w].map(of)) : 0); frame.forEach((_, w) => of(w)); return h; }

/** A radio turned down when too loud: each step the knob moves by half the excess of loudness over comfort. Only the
 *  signal's level enters; its words play no part (the signal is mentioned, not used). */
export function knobTrail(level, steps = 12, comfort = 0.35) {
  const out = [1]; for (let s = 1; s < steps; s += 1) { const v = out[s - 1]; out.push(Math.max(0, v - 0.5 * Math.max(0, v * level - comfort))); }
  return out;
}
/** A broadcast read as symbols (used): the parts it names, in order, are what the listener builds. */
export const buildFrom = (message) => message.split(/[,;]\s*/).map((x) => x.trim()).filter(Boolean);
