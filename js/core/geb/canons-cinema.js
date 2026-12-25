/**
 * Computations for episode 6's planned deep dives (ep06-d3 and on; docs/rebuild/geb-study/02-DIVE-BRIEF.md). Pure: no DOM,
 * no clock, no randomness (a fixed hash where a sample is needed). Notes are { at, beats, midi } with at and beats in
 * beats; pitch classes count semitones from C. Music used: Bach's Royal Theme (passed in by the caller, public domain) and
 * Frere Jacques (a traditional round, public domain); everything else is our own.
 *
 *   ricercar · WTC_VOICES · voiceCount · pitchClasses · MAPS · composeAt · commutes · commuteTable · flatten
 *   FRERE · roundVerticals · roundShare · roundSearch · rolesOf · perTonos · recurrence · FRAGMENTS
 */

// ---- the inscription and the offering ------------------------------------------------------------------------------
/** Bach's Latin inscription, eight words (Wikipedia, The Musical Offering). */
export const INSCRIPTION = Object.freeze(['Regis', 'Iussu', 'Cantio', 'Et', 'Reliqua', 'Canonica', 'Arte', 'Resoluta']);
export const initials = (words) => words.map((w) => w[0].toUpperCase()).join('');
/** The pieces of the Musical Offering as the book counts them. */
export const OFFERING = Object.freeze([
  Object.freeze({ name: 'Ricercar a 3', kind: 'fugue', count: 1 }),
  Object.freeze({ name: 'Ricercar a 6', kind: 'fugue', count: 1 }),
  Object.freeze({ name: 'canons', kind: 'canon', count: 10 }),
  Object.freeze({ name: 'trio sonata', kind: 'sonata', count: 1 }),
]);
export const offeringPieces = () => OFFERING.reduce((a, p) => a + p.count, 0);
/**
 * Voices of the 48 fugues of the Well-Tempered Clavier, Book I then Book II, keys in order C, c, C#, c#, ... B, b
 * (Wikipedia, The Well-Tempered Clavier). The two in five voices are Book I's C-sharp minor and B-flat minor.
 */
export const WTC_VOICES = Object.freeze([
  4, 3, 3, 5, 4, 3, 3, 3, 3, 2, 3, 4, 3, 4, 3, 4, 4, 4, 3, 4, 3, 5, 4, 4,
  3, 4, 3, 4, 4, 3, 4, 4, 4, 3, 3, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 4, 4, 3,
]);
export const voiceCount = (v) => WTC_VOICES.filter((x) => x === v).length;
export const pitchClasses = (notes) => new Set(notes.map((n) => ((n.midi % 12) + 12) % 12));

// ---- the copies: maps of the (time, pitch) plane, applied to notes ---------------------------------------------------
/** A theme's length in beats (its last note's end). */
export const lengthOf = (notes) => Math.max(...notes.map((n) => n.at + n.beats));
/**
 * The five copies of a theme of length L (each an exact map of notes): delay by 2 beats, up a fifth (7 semitones), mirror
 * about middle E-flat (63), twice as slow, backwards in time. Each carries its own undoing.
 */
export function mapsFor(L, { d = 2, k = 7, c = 63 } = {}) {
  const N = (n, at, beats, midi) => ({ at, beats, midi });
  return Object.freeze({
    delay: { name: 'delay', short: 'D', go: (n) => N(n, n.at + d, n.beats, n.midi), undo: (n) => N(n, n.at - d, n.beats, n.midi) },
    transpose: { name: 'transpose', short: 'T', go: (n) => N(n, n.at, n.beats, n.midi + k), undo: (n) => N(n, n.at, n.beats, n.midi - k) },
    invert: { name: 'invert', short: 'I', go: (n) => N(n, n.at, n.beats, 2 * c - n.midi), undo: (n) => N(n, n.at, n.beats, 2 * c - n.midi) },
    augment: { name: 'augment', short: 'A', go: (n) => N(n, n.at * 2, n.beats * 2, n.midi), undo: (n) => N(n, n.at / 2, n.beats / 2, n.midi) },
    retrograde: { name: 'retrograde', short: 'R', go: (n) => N(n, L - n.at - n.beats, n.beats, n.midi), undo: (n) => N(n, L - n.at - n.beats, n.beats, n.midi) },
  });
}
const key = (notes) => notes.map((n) => `${n.at}:${n.beats}:${n.midi}`).sort().join('|');
export const sameNotes = (a, b) => key(a) === key(b);
/** f then g, on every note. */
export const composeAt = (notes, f, g) => notes.map((n) => g.go(f.go(n)));
export const commutes = (notes, f, g) => sameNotes(composeAt(notes, f, g), composeAt(notes, g, f));
/** All 25 ordered pairs of the five copies: does f-then-g equal g-then-f, and does each undo restore the theme? */
export function commuteTable(notes, maps = mapsFor(lengthOf(notes))) {
  const ms = Object.values(maps); const rows = [];
  for (const f of ms) for (const g of ms) rows.push({ f: f.short, g: g.short, same: commutes(notes, f, g), restored: sameNotes(notes.map((n) => f.undo(g.undo(g.go(f.go(n))))), notes) });
  return rows;
}
/** The pairs of distinct copies that commute, as 'XY' strings, and those that do not. */
export function commutingPairs(notes) {
  const t = commuteTable(notes).filter((r) => r.f < r.g);
  return { yes: t.filter((r) => r.same).map((r) => r.f + r.g), no: t.filter((r) => !r.same).map((r) => r.f + r.g) };
}
/** The lossy press: every pitch flattened to one note. Distinct themes land on the same copy. */
export const flatten = (notes, to = 60) => notes.map((n) => ({ at: n.at, beats: n.beats, midi: to }));

// ---- a round in three voices: Frere Jacques (traditional, public domain) -------------------------------------------
const FJ = [[60, 1], [62, 1], [64, 1], [60, 1], [60, 1], [62, 1], [64, 1], [60, 1], [64, 1], [65, 1], [67, 2], [64, 1], [65, 1], [67, 2],
  [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1], [67, 0.5], [69, 0.5], [67, 0.5], [65, 0.5], [64, 1], [60, 1], [60, 1], [55, 1], [60, 2], [60, 1], [55, 1], [60, 2]];
export const FRERE = Object.freeze((() => { let t = 0; return FJ.map(([midi, beats]) => { const n = Object.freeze({ at: t, beats, midi }); t += beats; return n; }); })());
export const FRERE_LEN = 32;
/** The pitch a voice of the round sounds at time t (beats), entering at `entry`, the tune repeating; null before entry. */
export function roundPitch(t, entry) {
  if (t < entry) return null;
  const u = (t - entry) % FRERE_LEN; return FRERE.find((n) => u >= n.at && u < n.at + n.beats).midi;
}
/** Consonant intervals between two voices, as pitch classes (unison, thirds, fourth, fifth, sixths). */
export const CONSONANT = Object.freeze(new Set([0, 3, 4, 5, 7, 8, 9]));
export const consonant = (a, b) => CONSONANT.has((((a - b) % 12) + 12) % 12);
/** The verticals of a three-voice round with entries 0, k, 2k, every `step` beats over one full cycle once all sound. */
export function roundVerticals(k, step = 1) {
  const out = []; const t0 = 2 * k;
  for (let s = 0; s < FRERE_LEN; s += step) { const t = t0 + s; out.push([roundPitch(t, 0), roundPitch(t, k), roundPitch(t, 2 * k)]); }
  return out;
}
export const allConsonant = ([a, b, c]) => consonant(a, b) && consonant(a, c) && consonant(b, c);
export const roundShare = (k, step = 1) => { const v = roundVerticals(k, step); return v.filter(allConsonant).length / v.length; };
/** Every entry offset 1..24 beats: the share of consonant beats (step 1: every beat; step 2: the strong beats, 1 and 3). */
export function roundSearch(step = 1) { const rows = Array.from({ length: 24 }, (_, i) => ({ k: i + 1, share: roundShare(i + 1, step) })); return { rows, solved: rows.filter((r) => r.share === 1).map((r) => r.k) }; }
/** The roles of the note a voice sounds at time t: its interval (pitch classes) against each other voice. */
export function rolesOf(t, k, voice = 0) {
  const ps = [0, k, 2 * k].map((e) => roundPitch(t, e)); const me = ps[voice];
  return ps.map((p, i) => (i === voice || p === null ? null : (((me - p) % 12) + 12) % 12));
}

// ---- the endlessly rising canon ----------------------------------------------------------------------------------
export const KEYS = Object.freeze(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']);
/** Pass n of the Canon per Tonos: up a whole tone each pass; its key (pitch class) and the octaves gained. */
export const perTonos = (n) => ({ pass: n, pc: (2 * n) % 12, key: KEYS[(2 * n) % 12], octave: Math.floor((2 * n) / 12) });

// ---- recurrence: a true transform or a chance likeness -----------------------------------------------------------
const steps = (ps) => ps.slice(1).map((p, i) => p - ps[i]);
/** Is fragment b an exact copy of a under transposition, inversion, retrograde or retrograde inversion? */
export function recurrence(a, b) {
  if (a.length !== b.length) return null;
  const sa = steps(a); const sb = steps(b); const eq = (x, y) => x.every((v, i) => v === y[i]);
  if (eq(sa, sb)) return 'transposed';
  if (eq(sa.map((x) => -x), sb)) return 'inverted';
  const r = [...sa].reverse().map((x) => -x);
  if (eq(r, sb)) return 'reversed';
  if (eq(r.map((x) => -x), sb)) return 'reversed and inverted';
  return null;
}
/** Notes in common, place by place, after the best transposition: what a chance likeness shares. */
export function likeness(a, b) { let best = 0; for (let k = -12; k <= 12; k += 1) best = Math.max(best, a.filter((p, i) => p === b[i] + k).length); return best; }
const hash = (i, s) => { let x = (i * 2654435761 + s * 40503) >>> 0; x ^= x >>> 13; x = Math.imul(x, 1274126177) >>> 0; return (x >>> 8) / (1 << 24); };
/**
 * Forty candidate fragments of length 6 against a source fragment: twenty exact copies (each of the four transforms, five
 * transpositions) and twenty near misses that keep three or four of its notes in place and change the rest.
 */
export function fragments(src) {
  const out = []; const kinds = [
    (ps) => ps, (ps) => ps.map((p) => 2 * ps[0] - p), (ps) => [...ps].reverse().map((p) => 2 * ps[0] - p), (ps) => [...ps].reverse(),
  ];
  const kn = ['transposed', 'inverted', 'reversed', 'reversed and inverted'];
  for (let k = 0; k < 4; k += 1) for (let s = 0; s < 5; s += 1) out.push({ ps: kinds[k](src).map((p) => p + (s * 5) % 12 - 4), made: kn[k] });
  for (let i = 0; i < 20; i += 1) {
    const keep = 3 + (i % 2); const ps = src.map((p, j) => (j < keep ? p : p + 1 + Math.floor(hash(i, j) * 4) * (hash(i, j + 9) < 0.5 ? -1 : 1)));
    out.push({ ps, made: null });
  }
  return out;
}

// ---- B-A-C-H: four bells, every order ----------------------------------------------------------------------------
/** B-A-C-H in German names, as semitones from C (C taken above A): B flat 10, A 9, C 12, H (B natural) 11. */
export const BACH_PITCHES = Object.freeze([10, 9, 12, 11]);
export const stepsOf = (ps) => ps.slice(1).map((p, i) => p - ps[i]);
export const retrogradeOf = (ps) => [...ps].reverse();
export const inversionOf = (ps, sum = 21) => ps.map((p) => sum - p);
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
/** Every order of the four pitches, and whether the order equals itself turned backwards, upside down, or both. */
export function bachOrders(ps = BACH_PITCHES) {
  const out = []; const perm = (rest, acc) => { if (!rest.length) { out.push(acc); return; } rest.forEach((p, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, p])); };
  perm(ps, []);
  return out.map((o) => ({ order: o, retro: same(retrogradeOf(o), o), inv: same(inversionOf(o), o), both: same(inversionOf(retrogradeOf(o)), o) }));
}

// ---- a woven acrostic of our own ---------------------------------------------------------------------------------
/** Twenty-four rows of our own; their first letters spell THE FIRST BEADS SPELL HCABSJ, and backwards J S BACH. */
export const ROWS = Object.freeze([
  'Threads cross the warp', 'Here a voice enters', 'Each row begins a line', 'Follow the first beads', 'Inside the margin',
  'Rows hold a second text', 'Seen only from the edge', 'Two readings at once', 'Beads in a column', 'Every row lends one',
  'As fugues lend chords', 'Down the left side', 'Sense along the rows', 'Sense down the selvage', 'Patterns that point',
  'Each to the other', 'Look closer', 'Later, look back', 'Hidden, then found', 'Count back from the end',
  'And the name appears', 'Backwards is the key', 'Sought, it is found', 'Just as the riddle said',
]);
export const SENTENCE = 'THE FIRST BEADS SPELL HCABSJ';
export const rowInitials = (rows = ROWS) => rows.map((r) => r[0].toUpperCase()).join('');

// ---- chance acrostics ----------------------------------------------------------------------------------------------
/** A small English word list (our own), to look for words that chance spells down a margin. */
export const WORDS = Object.freeze(('a an as at be by do go he if in is it me my no of on or so to up us we ' +
  'act add age ago aid aim air all and any ape arc are arm art ash ask ate bad bag bar bat bed bee bet bid big bit ' +
  'box boy bus but buy cab can cap car cat cub cut dab day den did die dig dog dot dry due ear eat ebb egg end era eve ' +
  'eye fan far fat fed few fig fit fly for fun gap gas get god got gum gun had has hat her hid him his hit hot how hub ' +
  'ice ill ink its jab jam jar jet job jog joy key kid lab lad lap law lay led leg let lid lie lip lit log lot low mad ' +
  'map mat men met mix mob mud net new nod nor not now nut oak oar odd off oil old one our out owl own pad pan pat paw ' +
  'pay pea pen pet pie pig pin pit pot pub put rat raw red rib rid rod row rub run sad sat saw say sea see set she sit ' +
  'sky spa sun tab tan tap tar tea ten the tie tin tip toe ton top toy try tub two use van vet war was wax way web wet ' +
  'who why win wit yes yet you zoo bach bead beds bird best bird cart cast chat code dart dash deer east each fact fast ' +
  'feat felt fire fish fist halt hate hats heat herd hint hits idea last lead read rest sand seat sect sent shed sire ' +
  'site star step tear tent test that them then they this tide tied tile time tree trip used vast west what when with ' +
  'beast brace cheat chest crest first haste heart least react reset scare sheet steal stare state table their there ' +
  'these trace treat beads breath charts scatter thread threads').split(/\s+/).filter(Boolean));
const WORDSET = new Set(WORDS.map((w) => w.toUpperCase()));
/** The longest list word that appears as a run of consecutive letters in s. */
export function longestWord(s) { let best = ''; for (let i = 0; i < s.length; i += 1) for (let j = i + 1; j <= s.length; j += 1) { const w = s.slice(i, j); if (j - i > best.length && WORDSET.has(w)) best = w; } return best; }
/** Shuffle the rows `count` times (a fixed hash, no randomness) and find the longest word chance spells each time. */
export function chanceWords(rows = ROWS, count = 1000) {
  const out = [];
  for (let s = 0; s < count; s += 1) {
    const order = rows.map((r, i) => ({ r, h: hash(i, s + 17) })).sort((a, b) => a.h - b.h).map((x) => x.r);
    out.push(longestWord(rowInitials(order)).length);
  }
  return out;
}

// ---- the fortune slip: one string, three reading frames -----------------------------------------------------------
export const SLIP = 'ONEWARTWOEAREWE';
/** A small word list for the slip (our own): the words any reader might cut from it. */
export const SLIP_WORDS = Object.freeze(['O', 'ON', 'ONE', 'NEW', 'NE', 'WAR', 'WART', 'ART', 'TWO', 'WOE', 'EAR', 'ARE', 'AREW', 'WE', 'EWE', 'A', 'AR', 'RE', 'EA']);
/** Cut a string at a period of 3, the first cut after `offset` letters (0: at 3, 6, ...; 1: after 1, 4, 7, ...). */
export function frame(s, offset) {
  const out = []; let i = 0; const first = offset === 0 ? 3 : offset;
  out.push(s.slice(0, first)); i = first; while (i < s.length) { out.push(s.slice(i, i + 3)); i += 3; }
  return out.filter(Boolean);
}
const REAL = new Set(['O', 'ONE', 'NEW', 'WAR', 'ART', 'TWO', 'WOE', 'EAR', 'ARE', 'WE', 'EWE']);
export const allWords = (pieces) => pieces.every((p) => REAL.has(p));
/** Every way of cutting the slip (2^14 cuttings) into words of a list: all whole readings. */
export function readings(s = SLIP, words = [...REAL]) {
  const set = new Set(words); const out = [];
  for (let m = 0; m < 1 << (s.length - 1); m += 1) {
    const parts = []; let a = 0;
    for (let i = 1; i < s.length; i += 1) if (m & (1 << (i - 1))) { parts.push(s.slice(a, i)); a = i; }
    parts.push(s.slice(a));
    if (parts.every((p) => set.has(p))) out.push(parts);
  }
  return out;
}

// ---- intervallic augmentation ---------------------------------------------------------------------------------------
export const GERMAN = Object.freeze(['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H']);
export const stretch = (steps, f = 10 / 3) => steps.map((x) => Math.round(x * f));
export const shrink = (steps, f = 10 / 3) => steps.map((x) => Math.round(x / f));
/** The melody a step pattern makes from a start pitch (semitones from C, absolute). */
export const tune = (start, steps) => steps.reduce((ps, s) => [...ps, ps.at(-1) + s], [start]);
export const spell = (ps) => ps.map((p) => GERMAN[((p % 12) + 12) % 12]);
/** The chain of stretches from B-A-C-H's steps (-1, 3, -1): each the last times 10/3, rounded. */
export function stretches(count = 6) { const out = [[-1, 3, -1]]; while (out.length < count) out.push(stretch(out.at(-1))); return out; }
/** Candidate factors n/12 for n = 30..53 (2.5 to 4.42): which send BACH's steps to CAGE's and CAGE's to the third tune's? */
export function factorSearch() {
  return Array.from({ length: 24 }, (_, i) => { const n = 30 + i; const f = n / 12; const a = stretch([-1, 3, -1], f); const b = stretch([-3, 10, -3], f); return { n, f, ok: a.join() === '-3,10,-3' && b.join() === '-10,33,-10' }; });
}
/** The jukebox toy: players are powers of 10/3 with a start note; cards are step patterns. tuneOf(player, card). */
export const PLAYERS = Object.freeze([{ id: 'B-1', start: 10, power: 0 }, { id: 'C-3', start: 12, power: 1 }, { id: 'B-10', start: 10, power: 2 }]);
export const CARDS = Object.freeze([[-1, 3, -1], [2, 2, -4], [1, -2, 1]]);
export function tuneOf(player, card) { let st = card; for (let k = 0; k < player.power; k += 1) st = stretch(st); return tune(player.start, st); }

// ---- a crab dialogue of our own ------------------------------------------------------------------------------------
/** Twelve speeches, alternating Figure (F) and Ground (G), a centre spoken by a passer-by, then the twelve reversed. */
const FIRST = [
  ['F', 'Good morning, Ground.'], ['G', 'And to you.'], ['F', 'What a fine day for a walk.'], ['G', 'Walking clears the head.'],
  ['F', 'Will you have a pear?'], ['G', 'No, thank you.'], ['F', 'You never take my fruit.'], ['G', 'I took one yesterday.'],
  ['F', 'Did you see the canon in the hall?'], ['G', 'Pictures move me more than tunes.'], ['F', 'There is no arguing about taste.'], ['G', 'Then let us not argue.'],
];
/** The lines that must bend on the way back to make sense (by first-half number, 1-based): the new wording. */
const BENT = { 1: 'Good morning, Figure.', 9: 'Did you hear the canon in the square?', 10: 'Tunes move me more than pictures.' };
export const CENTRE = Object.freeze(['Hello, hello!', 'When I walk forwards, I go backwards.', 'Which came first, the egg or the gene?', 'Which came last, the gene or the egg?', 'When I walk backwards, I go forwards.', 'Goodbye, goodbye!']);
const swap = (s) => (s === 'F' ? 'G' : 'F');
export const EXCHANGE = Object.freeze([
  ...FIRST.map(([who, say], i) => Object.freeze({ n: i + 1, who, say })),
  Object.freeze({ n: 0, who: 'P', say: CENTRE.join(' ') }),
  ...[...FIRST].reverse().map(([who, say], k) => { const n = FIRST.length - k; return Object.freeze({ n: -n, who: swap(who), say: BENT[n] ?? say }); }),
]);
/** Fold the exchange at its centre: pair i with its partner; same words, speakers swapped; which pairs bend. */
export function foldExchange(ex = EXCHANGE) {
  const m = (ex.length - 1) / 2; const out = [];
  for (let i = 0; i < m; i += 1) { const a = ex[i]; const b = ex[ex.length - 1 - i]; out.push({ n: a.n, same: a.say === b.say, swapped: a.who !== b.who && b.who !== 'P' }); }
  return out;
}
const letters = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
export const isLetterPalindrome = (s) => { const t = letters(s); return t === [...t].reverse().join(''); };
const WORDSWAP = { forwards: 'backwards', backwards: 'forwards', first: 'last', last: 'first', hello: 'goodbye', goodbye: 'hello' };
const toks = (s) => s.toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/).filter(Boolean);
/** Does b mirror a: the same words once forwards/backwards, first/last and hello/goodbye are traded? */
export const mirrors = (a, b) => { const x = toks(a).map((w) => WORDSWAP[w] ?? w).sort().join(' '); return x === toks(b).sort().join(' '); };
/** A line-reversed canon of n lines has a fixed centre line exactly when n is odd. */
export const centres = (n) => Array.from({ length: n }, (_, i) => i).filter((i) => i === n - 1 - i).length;
/** Same words (ignoring marks), different reading: our comma pair. */
export const COMMA = Object.freeze(['He tricks, the joker.', 'He tricks the joker.']);
export const sameWords = (a, b) => toks(a).join(' ') === toks(b).join(' ');
export const LATIN = Object.freeze(['de', 'gustibus', 'non', 'est', 'disputandum']);

// ---- strands: reverse complements -----------------------------------------------------------------------------------
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
export const complement = (s) => [...s].map((b) => PAIR[b]).join('');
export const reverseComplement = (s) => [...complement(s)].reverse().join('');
export const isRevCompPalindrome = (s) => reverseComplement(s) === s;
/** Count the strings of length n over ACGT equal to their own reverse complement (all 4^n of them). */
export function revCompCount(n) {
  let c = 0; const B = 'ACGT';
  for (let m = 0; m < 4 ** n; m += 1) { let s = ''; let x = m; for (let i = 0; i < n; i += 1) { s += B[x % 4]; x = Math.floor(x / 4); } if (isRevCompPalindrome(s)) c += 1; }
  return c;
}
export const STRAND = 'TTTTTTTTTCGAAAAAAAAA';

// ---- the Goldberg Variations -------------------------------------------------------------------------------------
/** The first eight notes of the aria's ground bass (G F# E D B C D G; public domain), as MIDI pitches. */
export const GROUND = Object.freeze([43, 42, 40, 38, 35, 36, 38, 31]);
export const INTERVAL_NAMES = Object.freeze(['unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave', 'ninth']);
/** Variation v (1..30): a canon when v is a multiple of 3 below 30, at the interval (v/3 - 1) steps; 30 is the quodlibet. */
export const variation = (v) => (v % 3 === 0 && v < 30 ? { v, canon: true, interval: INTERVAL_NAMES[v / 3 - 1] } : { v, canon: false, quodlibet: v === 30 });
export const goldbergCanons = () => Array.from({ length: 30 }, (_, i) => variation(i + 1)).filter((x) => x.canon);
/** A stack of g sheets drawn one by one: the record after k draws is the list of sheet numbers seen. */
export const record = (g, k) => Array.from({ length: Math.min(g, k) }, (_, i) => i + 1);

// ---- the seam: a letter-frequency test on padded books ---------------------------------------------------------------
/** A fixed pseudo-random stream (mulberry32): the same seed always gives the same numbers. */
function stream(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** A block of 400 letters: a share p of the letter e among them (the story's p, or the padding's). */
const STORY_E = 0.13;
export function makeBook(seed, seam, alpha, blocks = 40) {
  const pad = STORY_E * (1 - alpha) + 0.04 * alpha;
  const r = stream(seed * 7919 + 13);
  return Array.from({ length: blocks }, (_, b) => { const p = b < seam ? STORY_E : pad; let e = 0; for (let j = 0; j < 400; j += 1) if (r() < p) e += 1; return e / 400; });
}
/** Find the seam: the split that most separates the mean share before and after (both sides at least 4 blocks). */
export function findSeam(book) {
  let best = { at: -1, gap: 0 };
  for (let s = 4; s <= book.length - 4; s += 1) { const a = book.slice(0, s); const b = book.slice(s); const m = (x) => x.reduce((p, q) => p + q, 0) / x.length; const gap = Math.abs(m(a) - m(b)); if (gap > best.gap) best = { at: s, gap }; }
  return best;
}
/** Twenty books, seams from 8 to 32, padding from very like the story (alpha 0.05) to very unlike (1). */
export const BOOKS = Object.freeze(Array.from({ length: 20 }, (_, i) => Object.freeze({ seed: i + 3, seam: 8 + ((i * 7) % 25), alpha: 0.05 + 0.05 * i })));
export const seamFound = (b) => { const book = makeBook(b.seed, b.seam, b.alpha); const f = findSeam(book); return Math.abs(f.at - b.seam) <= 1 && f.gap > 0.02; };

// ---- the lid ----------------------------------------------------------------------------------------------------
export const LID = Object.freeze(['De Morgan', 'Abel', 'Boole', 'Brouwer', 'Sierpinski', 'Weierstrass']);
export const diagonal = (names = LID) => names.map((n, k) => n[k]);
export const backOne = (ch) => String.fromCharCode(ch.charCodeAt(0) - 1);
export const diagonalWord = (names = LID) => diagonal(names).map(backOne).join('');

// ---- the sloth's canon: inversion in words, two speeds ----------------------------------------------------------------
/** Our own sentence pairs, each the first turned into its opposite, sorted by how the turn is made. */
export const VERBAL = Object.freeze([
  ['I will tell the story.', 'I will not tell the story.', 'negation'], ['He can swim.', 'He cannot swim.', 'negation'],
  ['Did she arrive?', 'Did she not arrive?', 'negation'], ['You should rest.', 'You should not rest.', 'negation'],
  ['The bell is ringing.', 'The bell is not ringing.', 'negation'], ['It is raining.', 'It is not raining.', 'negation'],
  ['The road is wide.', 'The road is narrow.', 'antonym'], ['What a warm night.', 'What a cold night.', 'antonym'],
  ['The lamp grew bright, so we could read.', 'The lamp grew dim, so we could not read.', 'antonym and negation'],
  ['She turned up early.', 'She turned down the offer.', 'sense change'], ['He ran out of time.', 'He ran into an old friend.', 'sense change'],
  ['The play is over.', 'The play is under way.', 'sense change'],
].map(([a, b, kind]) => Object.freeze({ a, b, kind })));
/** The negating rule: is -> is not, can -> cannot, will -> will not, should -> should not; otherwise put Not in front. */
export function negate(s) {
  for (const [w, n] of [[' is ', ' is not '], [' can ', ' cannot '], [' will ', ' will not '], [' should ', ' should not ']]) if (s.includes(w)) return s.replace(w, n);
  return `Not ${s[0].toLowerCase()}${s.slice(1)}`;
}
/** Twenty-four sentences of our own, with our hand judgement of whether the rule's output still makes sense. */
export const NEGATE = Object.freeze([
  ['The door is open.', true], ['Good morning.', false], ['She can read music.', true], ['Thank you.', false], ['The tea is hot.', true],
  ['Run!', false], ['We will meet at noon.', true], ['Once upon a time.', false], ['The river is high.', true], ['Happy birthday.', false],
  ['He should apologise.', true], ['Out of the frying pan.', false], ['The shop is closed.', true], ['See you soon.', false],
  ['The bird can fly.', true], ['What a day.', false], ['The bus will be late.', true], ['Break a leg.', false], ['Snow is falling.', true],
  ['Into the woods.', false], ['The cake is sweet.', true], ['So long.', false], ['They can wait.', true], ['Over the moon.', false],
].map(([s, sense]) => Object.freeze({ s, out: negate(s), sense })));
/** The slow voice says line k (1..11) at beat 4k; the quick voice enters late and says line j at beat 13 + 2j. */
export const slowSaid = (t) => Math.min(11, Math.floor(t / 4));
export const quickSaid = (t) => (t < 15 ? 0 : Math.min(11, Math.floor((t - 13) / 2)));
export const overtakeBeat = () => { for (let t = 0; t <= 44; t += 1) if (quickSaid(t) > slowSaid(t)) return t; return null; };
/** The two races: one gap shrinking by a fixed step, one growing by one step each turn. */
export const zenoGap = (n) => Math.max(0, 10 - n);
export const carrollGap = (n) => n + 1;
/** The initials the score prints, and every way of giving them to the three speakers. */
export const SPEAKERS = Object.freeze(['Sloth', 'Achilles', 'Tortoise']);
export function assignments(letters = ['S', 'A', 'T']) {
  const out = []; const perm = (rest, acc) => { if (!rest.length) { out.push(acc); return; } rest.forEach((x, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, x])); };
  perm(SPEAKERS, []); return out.map((who) => ({ who, fits: who.every((w, i) => w[0] === letters[i]) }));
}

// ---- the six-part ricercar: senses, acrostics, the host's theme, two evenings ---------------------------------------------
export const PROGRAM_SENSES = Object.freeze(['a broadcast', 'a practice schedule', 'programme music', 'an author\'s plan', 'a concert list', 'software']);
export const GROUNDS_SENSES = Object.freeze(['gardens', 'reasons', 'electrical ground', 'coffee grounds', 'an author\'s grounds']);
/** Our own lines, each with the word its initials are meant to spell. */
export const ACROSTICS = Object.freeze([
  ['Rivers in canyons echo, ringing calm and resonant.', 'RICERCAR'], ['Rain is coming; evening rooks circle above roofs.', 'RICERCAR'],
  ['Read a crab: reversed, every chord is retraced.', 'RACRECIR'], ['Count each grain and bead, bit after bit.', 'CEGABBAB'],
  ['Ropes in coils explain rightward crossing and rigging.', 'RICERCAR'], ['Restless ideas collide, each reaching certain answers repeatedly.', 'RICERCAR'],
].map(([s, w]) => Object.freeze({ s, w })));
export const wordInitials = (s) => s.split(/[\s-]+/).filter(Boolean).map((w) => w.replace(/[^A-Za-z]/g, '')[0].toUpperCase()).join('');
/** English note names to pitch classes, with chosen flats: the host's theme letters to notes. */
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function lettersToNotes(letters, flats = []) { return [...letters].map((ch, i) => (PC[ch] - (flats.includes(i) ? 1 : 0) + 12) % 12); }
/** Two evenings, mapped part by part; a part with no partner is null. */
export const EVENINGS = Object.freeze([
  ['King Frederick', 'the host (the Crab)'], ['J. S. Bach', 'Charles Babbage'], ['15 Silbermann fortepianos', '15 smart-stupids'],
  ['the royal theme', 'the host\'s theme'], ['a fugue in six parts', 'a mind six times as bright'], ['the Musical Offering', 'an offering next century'],
  ['Potsdam', 'Madstop'], [null, 'Turing, simulated'],
].map(([a, b]) => Object.freeze({ a, b })));
