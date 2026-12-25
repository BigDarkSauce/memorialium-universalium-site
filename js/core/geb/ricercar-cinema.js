/**
 * Computations for the Six-Part Ricercar deep dive (js/cinema/episodes/ep06-d9.js): the asides the Phase 4 audit found
 * only named (docs/rebuild/geb-study/phase4/audit.md, gap 10: dl-six-part-ricercar.A.3, B.3, C.3). Pure: no DOM, no
 * clock, no randomness. Every line of text here is our own; no line of the dialogue is quoted.
 *
 *   pairings(players) -> every way to split an even set of players into games of two
 *   KNIGHT_THEME, knightLegal(a, b), chessFugue() -> three knights entering one theme of moves, as fugue voices
 *   ROUND, roundLines(), roundSquare() -> a three-voice round of one sentence with its pronouns rotated
 *   reversed(s), abbreviates(abbr, words) -> Madstop and Potsdam; one abbreviation, two names
 *   TITLES, titleInitials(title), SENSES -> two translations of a title: one keeps letters, one keeps meaning
 *   MACHINE: run(program, steps) -> the same small machine running two decks of cards (DULL and PI)
 */

// ---- the chess fugue ----------------------------------------------------------------------------------------------
/** All ways to split an even list of players into pairs (perfect matchings), each a list of [a, b] games. */
export function pairings(players) {
  if (players.length === 0) return [[]];
  const [a, ...rest] = players; const out = [];
  rest.forEach((b, i) => { const left = rest.filter((_, j) => j !== i); for (const m of pairings(left)) out.push([[a, b], ...m]); });
  return out;
}
/** A theme of knight moves on files a-h, ranks 1-8 (squares as [file 0-7, rank 0-7]): a path of ten hops. */
export const KNIGHT_THEME = Object.freeze([[1, 0], [2, 2], [4, 3], [6, 2], [7, 4], [5, 5], [3, 4], [1, 5], [0, 3], [1, 1], [3, 0]].map((s) => Object.freeze(s)));
export const knightLegal = (a, b) => { const dx = Math.abs(a[0] - b[0]); const dy = Math.abs(a[1] - b[1]); return (dx === 1 && dy === 2) || (dx === 2 && dy === 1); };
const onBoard = (s) => s[0] >= 0 && s[0] < 8 && s[1] >= 0 && s[1] < 8;
/**
 * Three subprograms, three voices: each plays the theme's hops on its board, entering one bar after the last (a fugue's
 * entries), the second voice mirrored left to right, the third transposed two ranks up. Returns per voice its board
 * (inner: the two subprograms playing each other; outer: the one facing the host), its entry, and its squares.
 */
export const VOICES3 = Object.freeze([
  Object.freeze({ id: 'first', board: 'inner', entry: 0, map: (s) => s }),
  Object.freeze({ id: 'second', board: 'inner', entry: 2, map: (s) => [7 - s[0], 7 - s[1]] }),
  Object.freeze({ id: 'third', board: 'outer', entry: 4, map: (s) => [s[0], s[1] + 2] }),
]);
export function chessFugue(theme = KNIGHT_THEME) {
  return VOICES3.map((v) => ({ id: v.id, board: v.board, entry: v.entry, squares: theme.map(v.map) }));
}
/** Where voice v stands at beat b (before its entry it waits on its first square). */
export const squareAt = (voice, beat) => voice.squares[Math.max(0, Math.min(voice.squares.length - 1, Math.floor(beat) - voice.entry))];

// ---- the round of pronouns ----------------------------------------------------------------------------------------
/** Three speakers; our own sentence, with a doer and a knower to fill. */
export const ROUND = Object.freeze({ speakers: Object.freeze(['Author', 'Host', 'Guest']), frame: (doer, knower) => `${doer} had to close the bracket, as ${knower} knew` });
/** The three pronouns a line can use: I (the speaker), you (the next on the round), he (the third). */
export const PRONOUNS = Object.freeze(['he', 'I', 'you']);
const personOf = (k, pronoun) => ROUND.speakers[(k + { I: 0, you: 1, he: 2 }[pronoun]) % 3];
/**
 * Speaker k says the one sentence with the doer's pronoun PRONOUNS[k] and the knower's PRONOUNS[k + 1]: each line turns
 * the pronouns one place, as three voices pass one phrase round a circle.
 */
export function roundLines() {
  return ROUND.speakers.map((sp, k) => {
    const dw = PRONOUNS[k]; const kw = PRONOUNS[(k + 1) % 3];
    return { speaker: sp, doer: personOf(k, dw), knower: personOf(k, kw), text: ROUND.frame(dw === 'I' ? 'I' : dw, kw) };
  });
}
/** Rows: speakers; columns: speaker, doer, knower. Each row and each column holds all three people once. */
export const roundSquare = () => roundLines().map((r) => [r.speaker, r.doer, r.knower]);

// ---- names reversed and abbreviated ------------------------------------------------------------------------------
export const reversed = (s) => [...s].reverse().join('');
/** An abbreviation like "Ba. Ch." fits words when each piece begins one word in turn (case aside). */
/** Or a contraction: the pieces, run together, spell the one word ("Ba. Ch." -> "Bach"). */
export const contracts = (abbr, word) => abbr.split(/[.\s]+/).filter(Boolean).join('').toLowerCase() === word.toLowerCase();
export function abbreviates(abbr, words) {
  const pieces = abbr.split(/[.\s]+/).filter(Boolean);
  return pieces.length === words.length && pieces.every((p, i) => words[i].toLowerCase().startsWith(p.toLowerCase()));
}

// ---- two translations of one title -------------------------------------------------------------------------------
/** The original's six key words, and our two retitlings (our own words, not the dialogue's). */
export const ORIGINAL = Object.freeze(['Gödel', 'Escher', 'Bach', 'Eternal', 'Golden', 'Braid']);
export const TITLES = Object.freeze({
  letters: Object.freeze(['Granite', 'Ebony', 'Basalt', 'Embers', 'Glass', 'Bronze']),
  meaning: Object.freeze(['Logician', 'Printmaker', 'Organist', 'Undying', 'Aureate', 'Plait']),
});
/** What each retitling's word stands for, paired with the original's word; the meaning-keeping one keeps the sense. */
export const SENSES = Object.freeze([
  ['Gödel', 'a logician'], ['Escher', 'a printmaker'], ['Bach', 'an organist'], ['Eternal', 'undying'], ['Golden', 'aureate'], ['Braid', 'a plait'],
].map(([w, s]) => Object.freeze({ w, s })));
export const titleInitials = (words) => words.map((w) => w.normalize('NFD').replace(/[^A-Za-z]/g, '')[0].toUpperCase()).join('');

// ---- the smart-stupid: one machine, two decks of cards -----------------------------------------------------------
/**
 * A small machine with seven registers of whole numbers (BigInt) and eight kinds of card: set, add, sub, mul, div
 * (floor), emit, jump-if-less and jump. A deck is a list of cards; the machine reads them in order. The same machine,
 * given a dull deck, prints threes; given a clever deck (Gibbons' unbounded spigot, 2006), it prints the digits of pi.
 *   card: ['set', r, n] · ['add'|'mul'|'div'|'sub', r, a, b] (r = a op b; a, b registers or numbers) · ['emit', r]
 *         ['jlt', a, b, to] (jump to card `to` when a < b) · ['jmp', to]
 */
export function run(deck, digits, maxSteps = 200000) {
  const R = new Map(); const val = (x) => (typeof x === 'string' ? R.get(x) ?? 0n : BigInt(x));
  const out = []; let pc = 0; let steps = 0;
  while (out.length < digits && steps < maxSteps && pc < deck.length) {
    const [op, a, b, c] = deck[pc]; steps += 1; pc += 1;
    if (op === 'set') R.set(a, BigInt(b));
    else if (op === 'add') R.set(a, val(b) + val(c));
    else if (op === 'sub') R.set(a, val(b) - val(c));
    else if (op === 'mul') R.set(a, val(b) * val(c));
    else if (op === 'div') { const n = val(b); const d = val(c); let q = n / d; if ((n % d !== 0n) && ((n < 0n) !== (d < 0n))) q -= 1n; R.set(a, q); }
    else if (op === 'emit') out.push(Number(val(a)));
    else if (op === 'jlt') { if (val(a) < val(b)) pc = c; }
    else if (op === 'jmp') pc = a;
    else throw new RangeError(`no card "${op}"`);
  }
  return { digits: out, steps };
}
/** The dull deck: ten divided by three, again and again: 3, 3, 3, ... */
export const DULL = Object.freeze([['set', 'x', 10], ['div', 'q', 'x', 3], ['emit', 'q'], ['jmp', 1]].map((c) => Object.freeze(c)));
/** The clever deck: Gibbons' spigot, q r t k n l, card by card. */
export const PI = Object.freeze([
  ['set', 'q', 1], ['set', 'r', 0], ['set', 't', 1], ['set', 'k', 1], ['set', 'n', 3], ['set', 'l', 3],
  // 6: if 4q + r - t < n t, emit n and shift; else take the next term.
  ['mul', 'a', 'q', 4], ['add', 'a', 'a', 'r'], ['sub', 'a', 'a', 't'], ['mul', 'b', 'n', 't'], ['jlt', 'a', 'b', 26],
  // 11: next term: n = (7 k q + 2 + r l) / (t l); r = (2q + r) l; q = q k; t = t l; l = l + 2; k = k + 1
  ['mul', 'a', 'k', 7], ['mul', 'a', 'a', 'q'], ['add', 'a', 'a', 2], ['mul', 'b', 'r', 'l'], ['add', 'a', 'a', 'b'],
  ['mul', 'b', 't', 'l'], ['div', 'n', 'a', 'b'], ['mul', 'a', 'q', 2], ['add', 'a', 'a', 'r'], ['mul', 'r', 'a', 'l'],
  ['mul', 'q', 'q', 'k'], ['mul', 't', 't', 'l'], ['add', 'l', 'l', 2], ['add', 'k', 'k', 1], ['jmp', 6], // 25
  // 26: emit n; then n = (10 (3q + r)) / t - 10 n; r = 10 (r - n t); q = 10 q
  ['emit', 'n'], ['mul', 'a', 'q', 3], ['add', 'a', 'a', 'r'], ['mul', 'a', 'a', 10], ['div', 'a', 'a', 't'],
  ['mul', 'b', 'n', 10], ['sub', 'c', 'a', 'b'], ['mul', 'b', 'n', 't'], ['sub', 'b', 'r', 'b'], ['mul', 'r', 'b', 10],
  ['mul', 'q', 'q', 10], ['set', 'n', 0], ['add', 'n', 'c', 0], ['jmp', 6],
].map((c) => Object.freeze(c)));
/** The digits the dialogue's screen shows (3.14159265358979323846264), which are correct; we check against them. */
export const PI_SHOWN = '314159265358979323846264';
