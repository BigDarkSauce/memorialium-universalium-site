/**
 * Turing's test and its neighbours in small, computed (pure; for episode 15's deep dive 9, js/cinema/episodes/ep15-d9.js).
 *
 *   GAMES · tally(games) -> { man, machine }   forty scripted games (scripted data, not an experiment): how often the judge errs
 *   addWithDrops(a, b, drops) -> the column sum when the carries out of the columns in `drops` are lost
 *   whichDrops(a, b, shown) -> every set of dropped carries that gives the shown sum
 *   binomialTail(n, p, k) -> P(X ≥ k) · zScore(hits, n, p)
 *   respond(line, memory?) -> a keyword-template reply · converse(a, b, turns, opener) -> the lines, each word tagged stored or copied
 */

// ---- forty scripted games: in each, did the judge name the wrong player? (a fixed script, made up for the film) ----------
const pick = (i, salt, p) => { let x = Math.imul((i + 1) ^ Math.imul(salt, 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296 < p; };
export const GAMES = Object.freeze(Array.from({ length: 40 }, (_, i) => Object.freeze({ game: i + 1, a: i < 20 ? 'man' : 'machine', wrong: pick(i, i < 20 ? 3 : 5, 0.3) })));
export const tally = (games) => ({ man: games.filter((g) => g.a === 'man' && g.wrong).length, machine: games.filter((g) => g.a === 'machine' && g.wrong).length });

// ---- the dropped carry ----------------------------------------------------------------------------------------------------
/** Column addition from the right; a carry out of column c (0 = units) is lost when c is in drops. */
export function addWithDrops(a, b, drops = []) {
  const A = String(a).split('').reverse().map(Number); const B = String(b).split('').reverse().map(Number);
  const n = Math.max(A.length, B.length); let carry = 0; const out = []; const carries = [];
  for (let c = 0; c < n; c += 1) {
    const s = (A[c] ?? 0) + (B[c] ?? 0) + carry; out.push(s % 10);
    carry = s >= 10 && !drops.includes(c) ? 1 : 0; carries.push(s >= 10);
  }
  if (carry) out.push(carry);
  return { sum: Number(out.reverse().join('')), carries };
}
/** Every subset of the columns that carry, dropped, and which of them give the shown sum. */
export function whichDrops(a, b, shown) {
  const cols = addWithDrops(a, b).carries.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
  const all = []; for (let m = 0; m < 2 ** cols.length; m += 1) { const d = cols.filter((_, j) => (m >> j) & 1); all.push({ drops: d, sum: addWithDrops(a, b, d).sum }); }
  return { tried: all.length, cols, giving: all.filter((x) => x.sum === shown) };
}

// ---- cards ---------------------------------------------------------------------------------------------------------------
export function binomialTail(n, p, k) {
  let logC = 0; let tail = 0;
  for (let i = 0; i <= n; i += 1) { if (i > 0) logC += Math.log((n - i + 1) / i); if (i >= k) tail += Math.exp(logC + i * Math.log(p) + (n - i) * Math.log(1 - p)); }
  return tail;
}
export const zScore = (hits, n, p) => (hits - n * p) / Math.sqrt(n * p * (1 - p));

// ---- a keyword-and-template talker ------------------------------------------------------------------------------------------
/** Its whole stock: keywords, each with a template whose blank (*) takes the rest of the partner's line after the keyword. */
export const RULES = Object.freeze([
  ['i feel', 'why do you feel *?'], ['i am', 'how long have you been *?'], ['you', 'we were talking about you, not me.'],
  ['because', 'is that the real reason?'], ['why', 'why do you ask?'], ['mother', 'tell me more about your family.'],
  ['people', 'what do you think people want from you?'], ['afraid', 'what frightens you about *?'], ['think', 'do you really think *?'],
].map(Object.freeze));
const SWAP = { i: 'you', me: 'you', my: 'your', am: 'are', you: 'I', your: 'my', are: 'am' };
export const STOCK = new Set(RULES.flatMap(([, t]) => t.replace('*', '').split(/\s+/)).concat(['please', 'go', 'on.']).map((w) => w.toLowerCase()).filter(Boolean));
export function respond(line) {
  const low = line.toLowerCase().replace(/[.?!]/g, '');
  for (const [key, tmpl] of RULES) {
    const k = low.indexOf(key);
    if (k >= 0) { const rest = low.slice(k + key.length).trim().split(/\s+/).filter(Boolean).map((w) => SWAP[w] ?? w).join(' '); return tmpl.replace('*', rest || 'that'); }
  }
  return 'please go on.';
}
/** Two talkers facing each other for some turns: the lines, and every word tagged as stored (in the stock) or copied. */
export function converse(opener, turns) {
  const lines = [opener]; for (let t = 0; t < turns; t += 1) lines.push(respond(lines.at(-1)));
  const seenBefore = (w, i) => lines.slice(0, i).some((l) => l.toLowerCase().replace(/[.?!,]/g, '').split(/\s+/).includes(w));
  const tags = lines.slice(1).map((l, j) => l.toLowerCase().replace(/[.?!,]/g, '').split(/\s+/).filter(Boolean).map((w) => (STOCK.has(w) || STOCK.has(`${w}.`) || STOCK.has(`${w}?`) ? 'stored' : seenBefore(w, j + 1) || Object.values(SWAP).includes(w) ? 'copied' : 'new')));
  return { lines, tags };
}
