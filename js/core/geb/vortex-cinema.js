/**
 * Computations for the Chapter XX deep dives of episode 16 (docs/rebuild/geb-study/coverage/s6.json, dives s6.dv11, dv12,
 * dv14, dv15, dv17). Pure: no DOM, no clock, no randomness. Every number a dive shows comes from here.
 *
 *   slate: a toy derivation system with numeric instances P(n) as axioms and no rule that generalizes
 *   excite / readWord / riseRule: pebbles under a code wheel, a rule that reads its own pattern's word (two causes agree)
 *   hill: a marble over bumps, fixed by its start yet unpredictable to any finite precision
 *   lcg / chessGame: a seeded move-picker; reset the seed and the same game recurs
 *   selfModel: a model a quarter the size of its holder, nested until nothing is left
 */
import { sqrt2Digits, turnsOf, predictors, contrarian } from './strange-cinema.js';

export { sqrt2Digits, turnsOf, predictors, contrarian };

// ---- the slate: instances without the general claim (a toy system, a model) -----------------------------------------
/** A derivation is coded by a number read in base 4, lowest digit first: 0 writes the axiom ~S0=0, 1 writes the axiom
 *  P(i) for the line's own index i, 2 joins the last two lines with &, 3 tries to generalize (no such rule: the
 *  derivation is invalid). The toy system has the instances P(n) as axioms because each one is a checked fact about one
 *  number; it has no rule that passes from instances to "for all n". G is the string "∀n:P(n)". */
export const G = '∀n:P(n)';
export const NOT_G = '~∀n:P(n)';
export function decode(code, maxLines = 12) {
  const lines = []; let c = code;
  for (let i = 0; i < maxLines && (i === 0 || c > 0); i += 1) {
    const d = c % 4; c = Math.floor(c / 4);
    if (d === 0) lines.push('~S0=0');
    else if (d === 1) lines.push(`P(${i})`);
    else if (d === 2) { if (lines.length < 2) return { valid: false, lines }; lines.push(`(${lines.at(-2)}&${lines.at(-1)})`); }
    else return { valid: false, lines, tried: 'generalize' };
  }
  return { valid: true, lines };
}
/** Does code n prove s? (valid and its last line is s) */
export const proves = (n, s) => { const d = decode(n); return d.valid && d.lines.at(-1) === s; };
/** The decidable instance "n is not the code of a proof of G", checked for one n. */
export const instance = (n) => !proves(n, G);
/** Every string some code below `limit` proves. */
export function theorems(limit) {
  const out = new Set();
  for (let n = 0; n < limit; n += 1) { const d = decode(n); if (d.valid) d.lines.forEach((l) => out.add(l)); }
  return out;
}

// ---- two causes: pebbles under a code wheel ---------------------------------------------------------------------------
export const PEBBLES = 6;
export const count = (x) => { let c = 0; for (let v = x; v; v >>= 1) c += v & 1; return c; };
/** The high-level word the code wheel reads off a pattern of pebbles. */
export const WORDS = Object.freeze(['still', 'stirring', 'waking', 'full', 'crowded', 'jammed', 'packed']);
export const readWord = (x) => WORDS[count(x)];
/** The physical rule: the row shifts one place round; then, if fewer than three pebbles sit, one drops into the first
 *  empty hollow, else the last pebble rolls away. The rule consults the pattern's own count: the top steers the bottom. */
export function excite(x) {
  const n = PEBBLES; const mask = (1 << n) - 1;
  let y = ((x << 1) | (x >> (n - 1))) & mask;
  if (count(y) < 3) { for (let i = 0; i < n; i += 1) if (!(y & (1 << i))) { y |= 1 << i; break; } }
  else { for (let i = n - 1; i >= 0; i -= 1) if (y & (1 << i)) { y &= ~(1 << i); break; } }
  return y;
}
/** The same event told on the high level: a pattern below three rises by one, at three or more it falls by one. */
export const riseRule = (c) => (c < 3 ? c + 1 : c - 1);
export const bits = (x) => Array.from({ length: PEBBLES }, (_, i) => (x >> i) & 1);
export function trajectory(x0, steps) { const out = [x0]; for (let i = 0; i < steps; i += 1) out.push(excite(out.at(-1))); return out; }

// ---- the marble on the hill ---------------------------------------------------------------------------------------------
/** Each bump doubles the marble's offset from its crest and folds it back into the lane (the doubling map on 0..1, a
 *  standard model of sensitive dependence). At the foot it turns left below one half, right above. */
export function hill(x0, bumps = 30) {
  const xs = [x0]; for (let k = 0; k < bumps; k += 1) { const x = xs.at(-1) * 2; xs.push(x >= 1 ? x - 1 : x); }
  return { xs, turn: xs.at(-1) < 0.5 ? 'L' : 'R' };
}

// ---- chess programs that repeat ---------------------------------------------------------------------------------------
/** A linear congruential generator (Numerical Recipes constants), the random source of a chess program. */
export const lcg = (s) => (Math.imul(s, 1664525) + 1013904223) >>> 0;
/** A game of `moves` picks among `options` legal replies, driven by the generator from `seed`. */
export function chessGame(seed, moves = 20, options = 30) { const out = []; let s = seed >>> 0; for (let i = 0; i < moves; i += 1) { s = lcg(s); out.push(s % options); } return out; }

// ---- a self-model that cannot hold itself -----------------------------------------------------------------------------
/** A system of `size` cells keeps a model of itself a quarter its size, which keeps a model a quarter of that, and so
 *  on while a model still has a cell: the depths it can read itself to. Never the whole: each model is smaller. */
export function selfModel(size, ratio = 4) { const out = [size]; while (Math.floor(out.at(-1) / ratio) >= 1) out.push(Math.floor(out.at(-1) / ratio)); return out; }

// ---- dive 9: who licenses the rule ------------------------------------------------------------------------------------
/** The Tortoise's regress: each level's tablet quotes the tablet below twice ("if this, and if this then that") and adds
 *  three symbols of its own, so it grows 9, 21, 45, 93, ... and no level ever writes the conclusion. */
export function regress(levels, first = 9) { const out = [first]; while (out.length < levels) out.push(out.at(-1) * 2 + 3); return out; }
/** A fixed interpreter: a program is a list of [op, k] run on a number; op 'w' rewrites another program (as data). */
export function interpret(progs, i, x) {
  const p = progs[i]; let v = x; let out = progs;
  for (const [op, k] of p) {
    if (op === 'a') v += k; else if (op === 'm') v *= k; else if (op === 's') v -= k;
    else if (op === 'w') out = out.map((q, j) => (j === k ? q.map(([o, c]) => [o, c + 1]) : q));
  }
  return { v, progs: out };
}
const OPS = ['a', 'm', 's'];
/** Twenty-four rule sets, all different; set 7 rewrites set 8. */
export const PROGRAMS = Object.freeze(Array.from({ length: 24 }, (_, i) => Object.freeze(i === 7 ? [['a', 1], ['w', 8]] : [[OPS[i % 3], 1 + (i % 5)], [OPS[(i + 1) % 3], 2 + ((i * 7) % 4)], ['a', i]])));
/** FNV-1a hash of a text, as eight hex digits. */
export function hashText(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
/** Play all 24 sets in turn through the one interpreter, carrying any rewrites. */
export function playAll(x0 = 1) {
  let progs = PROGRAMS.map((p) => p.map((s) => [...s])); const vals = [];
  for (let i = 0; i < progs.length; i += 1) { const r = interpret(progs, i, x0); vals.push(r.v); progs = r.progs; }
  return { vals, progs };
}
export const INTERPRETER_TEXT = interpret.toString();

/** The generalized knight leaps m then n; a turn may instead change m or n by one, within 0..5. */
export const KNIGHT_SEQ = Object.freeze([[1, 2], [1, 3], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5]]);
export const oneChange = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
export function changesOf([m, n], max = 5) { const out = []; for (const [dm, dn] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [m + dm, n + dn]; if (p[0] >= 0 && p[1] >= 0 && p[0] <= max && p[1] <= max) out.push(p); } return out; }
/** One board read two ways: a leap by (m, n), and the square landed on rewrites the rule (light: m, dark: n). */
export function collapsed(steps, s0 = { x: 0, y: 0, m: 1, n: 2 }) {
  const out = [s0];
  for (let i = 0; i < steps; i += 1) {
    const s = out.at(-1); const x = (s.x + s.m) % 6; const y = (s.y + s.n) % 6;
    const f = (x + y) % 2 === 0 ? 'm' : 'n'; const v = s[f] < 5 ? s[f] + 1 : s[f] - 1;
    out.push({ x, y, m: s.m, n: s.n, [f]: v, changed: f });
  }
  return out;
}

// ---- dive 10: drawn hands, vines and courts ---------------------------------------------------------------------------
/** Z exists only in a novel by T, T only in one by E, E only in one by Z. An assignment says which of Z, T, E are real,
 *  and whether an outside author H exists. Whoever exists only in a novel is fictional, so a real one breaks the riddle;
 *  three fictional authors need a real novel to hold them, which only H can write. */
export function authorship({ Z, T, E, H }) {
  if (Z || T || E) return { ok: false, why: 'a real person cannot exist only in a novel' };
  if (!H) return { ok: false, why: 'three fictions with no real novel to hold them' };
  return { ok: true, why: 'all three are characters in H\'s novel' };
}
export function allAuthorships() { const out = []; for (let k = 0; k < 16; k += 1) { const a = { Z: !!(k & 1), T: !!(k & 2), E: !!(k & 4), H: !!(k & 8) }; out.push({ ...a, ...authorship(a) }); } return out; }

/** Three nodes: a root (level 0) and two vines (level 1). Of the six possible "holds up" edges, a graph takes any subset
 *  (64 graphs). Edges up are the presumed order; between the vines, plain feedback; down, a vine holding up its own root,
 *  violates the levels: the strange kind. */
export const NODE_LEVEL = Object.freeze([0, 1, 1]);
export const EDGES = Object.freeze([[0, 1], [0, 2], [1, 2], [2, 1], [1, 0], [2, 0]]);
export function classify(code) {
  const es = EDGES.filter((_, i) => code & (1 << i));
  if (es.some(([a, b]) => NODE_LEVEL[a] > NODE_LEVEL[b])) return 'violating';
  if (es.some(([a, b]) => NODE_LEVEL[a] === NODE_LEVEL[b])) return 'feedback';
  return 'levelled';
}
export function graphCounts() { const c = { levelled: 0, feedback: 0, violating: 0 }; for (let k = 0; k < 64; k += 1) c[classify(k)] += 1; return c; }

/** Twenty cases climb "who reviews whom": court i is reviewed by REVIEW[i]; null is a top court. Cases 15 to 19 sit in a
 *  ring where the top branch reviews itself through others. */
export const REVIEW = Object.freeze([1, 3, 3, 6, 6, 7, 9, 9, 10, 12, 12, 13, 14, null, null, 16, 17, 18, 19, 15]);
export function climb(i) { const seen = [i]; let c = REVIEW[i]; while (c !== null && !seen.includes(c)) { seen.push(c); c = REVIEW[c]; } return { path: seen, top: c === null ? seen.at(-1) : null, loop: c !== null }; }
/** An ideal gas, pV = nRT (R = 8.314 J/(mol K)): the pressure a calm state has. */
export const R_GAS = 8.314;
export const pressure = (n, T, V) => (n * R_GAS * T) / V;

/** Evidence about evidence: each link checks the one before, and none is a terminus. With a fixed starting rule (the
 *  hand's sense by eye) the chain stops at once. Confidence after k links if each link is trusted at 0.95: 0.95^k. */
export function evidenceChain(links, start = null) { if (start) return { steps: 0, ends: start }; return { steps: links, ends: null }; }
export const confidence = (k, each = 0.95) => each ** k;
/** A self-image fed round the levels: each circuit blends evidence e with the wish w, amplified by the person's own gain. */
export function selfImage(gain, rounds = 12, e = 0.4, w = 0.9, s0 = 0.5) { const out = [s0]; for (let i = 0; i < rounds; i += 1) { const s = out.at(-1); out.push(Math.max(0, Math.min(1, s + gain * (w - s) * 0.5 + (1 - gain) * (e - s) * 0.5))); } return out; }

// ---- dive 11: pipes, cages and a dry stone ----------------------------------------------------------------------------
/** Put a string in quotation marks k times; take them off again. Depth 0 is used, 1 mentioned, 2 the mention mentioned. */
export const quote = (s, k = 1) => (k <= 0 ? s : quote(`“${s}”`, k - 1));
export function unquote(q) { let s = q; let k = 0; while (s.startsWith('“') && s.endsWith('”') && s.length >= 2) { s = s.slice(1, -1); k += 1; } return { s, depth: k }; }
export const QUOTED = Object.freeze(['sound', 'paint', 'pipe', 'tree', 'silence', 'noise', 'chord', 'radio', 'fire', 'frame', 'crate', 'smoke', 'period', 'ism', 'flag', 'target', 'fruit', 'easel', 'window', 'cloud', 'canvas', 'string', 'bell', 'stone']);
/** The smoke's message says "this is not a message". Read as a message, it is one and says it is not: false. Not read,
 *  it is smoke: true that it is no message, but nobody is told. Both readings tried. */
export const SMOKE_READINGS = Object.freeze([
  Object.freeze({ read: true, isMessage: true, says: false, why: 'a message that says it is no message' }),
  Object.freeze({ read: false, isMessage: false, says: true, why: 'smudges: no message, and nothing said' }),
]);
export const smokeConsistent = (r) => (r.read ? r.isMessage && r.says === false : !r.isMessage);
/** The crate is the same object in or out of the gallery: its description hashes the same; only the frame differs. */
export const CRATE = Object.freeze({ wood: 'pine', boards: 6, nails: 24, size: [0.9, 0.6, 0.6] });
export const crateHash = (where) => hashText(JSON.stringify(CRATE)) + (where ? '' : '');

/** A loop of "is inside" relations, each of one of three kinds; k markers make a k-step loop that comes back to the
 *  gallery. */
export const IN_KINDS = Object.freeze(['includes', 'depicts', 'represents']);
const PLACES = ['gallery', 'town', 'print', 'mind', 'frame', 'arcade', 'building', 'harbour'];
export function insideLoop(k) {
  const name = (i) => (i < PLACES.length ? PLACES[i] : `place ${i + 1}`);
  const steps = Array.from({ length: k }, (_, i) => ({ from: name(i), to: name((i + 1) % k), kind: IN_KINDS[i % 3] }));
  let at = steps[0].from; for (const st of steps) { if (st.from !== at) return { steps, back: false }; at = st.to; }
  return { steps, back: at === steps[0].from, selfIn: k === 1 };
}
/** The self-similar map scales by about 256 per turn (Lenstra and de Smit): the radius of the k-th copy of the centre. */
export const copyRadius = (k, R = 1, scale = 256) => R / scale ** k;

/** Keys of the Endlessly Rising Canon, a whole tone apart: after six steps, the same key an octave up. */
export const KEYS = Object.freeze(['C minor', 'D minor', 'E minor', 'F♯ minor', 'G♯ minor', 'A♯ minor', 'C minor']);

// ---- dive 12: characters, Author and the return -----------------------------------------------------------------------
/** A toy language of one statement: `print @other from "<template>"`. Its interpreter fills the template with the other
 *  name and with the template quoted, so Turing's program prints Babbage's and Babbage's prints Turing's: a mutual quine. */
const TPL = 'program @N: print @O from @T';
const OTHER = Object.freeze({ Turing: 'Babbage', Babbage: 'Turing' });
export const sourceOf = (name) => TPL.replace('@N', name).replace('@O', OTHER[name]).replace('@T', JSON.stringify(TPL));
export function runToy(src) {
  const m = /^program (\w+): print (\w+) from (".*")$/.exec(src); if (!m) return null;
  const tpl = JSON.parse(m[3]); const name = m[2];
  return tpl.replace('@N', name).replace('@O', OTHER[name]).replace('@T', JSON.stringify(tpl));
}
/** Who sits behind screens X and Y: all four assignments, and which judge's verdict names which. */
export const ASSIGN = Object.freeze([['Turing', 'Turing'], ['Turing', 'Babbage'], ['Babbage', 'Turing'], ['Babbage', 'Babbage']]);
export const VERDICTS = Object.freeze([
  Object.freeze({ judge: 'Crab', says: 'Y is Turing, X is Babbage', fits: [['Babbage', 'Turing']] }),
  Object.freeze({ judge: 'Tortoise', says: 'Turing on both screens', fits: [['Turing', 'Turing']] }),
  Object.freeze({ judge: 'Achilles', says: 'X is mechanical, and so is Turing', fits: [['Turing', 'Turing'], ['Turing', 'Babbage']] }),
  Object.freeze({ judge: 'Author', says: 'both inscrutable programs', fits: [['Turing', 'Turing'], ['Turing', 'Babbage'], ['Babbage', 'Turing'], ['Babbage', 'Babbage']] }),
]);
/** A host running guest processes: each guest is a pattern of cells in the host's memory; stopping the host leaves every
 *  byte where it was and no guest running. */
export function host(guests = 24, cells = 8) {
  const memory = Array.from({ length: guests * cells }, (_, i) => (i * 37 + 11) % 256);
  return { memory, running: guests, stop() { return { memory: [...memory], running: 0 }; } };
}
/** Self-reference built two ways: by quotation, and by a numeric code (each character's code, three digits). */
export const encode = (s) => [...s].map((c) => String(c.codePointAt(0)).padStart(3, '0')).join('');
export const decodeCode = (n) => String.fromCodePoint(...(n.match(/\d{3}/g) ?? []).map(Number));
export const byQuote = (s) => `${s} “${s}”`;
export const byCode = (s) => `${s} ${encode(s)}`;
export const readQuote = (t) => { const m = /^(.*) “(.*)”$/.exec(t); return m ? [m[1], m[2]] : null; };
export const readCode = (t) => { const i = t.lastIndexOf(' '); return [t.slice(0, i), decodeCode(t.slice(i + 1))]; };
