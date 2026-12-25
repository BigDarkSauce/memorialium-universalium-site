/**
 * Canons, computed. A line is a list of notes { midi, beats, at, rest?, tie? } (a quarter note is one beat).
 * The reader takes the small part of LilyPond's \relative notation that public-domain scores on Wikipedia use.
 * Pure.
 */

const STEP = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6 };
const SEMI = [0, 2, 4, 5, 7, 9, 11];
const TOKEN = /^([a-gr])((?:is|es|s)*)([',]*)(\d+)?(\.*)(~?)$/;

const diatonicOf = (midi) => { // the c of midi's octave, as a diatonic number
  const oct = Math.floor(midi / 12) - 1; const pc = ((midi % 12) + 12) % 12;
  const step = SEMI.reduce((best, s, i) => (s <= pc ? i : best), 0);
  return oct * 7 + step;
};

/** Notes from \relative notation; start is the reference pitch as MIDI (60 for c'). */
export function parseRelative(src, { start = 60 } = {}) {
  let prev = diatonicOf(start); let beats = 1; let at = 0; const out = [];
  for (const raw of src.split(/[\s|]+/).filter((t) => t && !t.startsWith('%'))) {
    const m = TOKEN.exec(raw);
    if (!m) { if (/^\d+$/.test(raw)) continue; throw new SyntaxError(`cannot read the note ${raw}`); }
    const [, letter, acc, marks, len, dots, tie] = m;
    if (len) { beats = 4 / Number(len); for (let i = 0, add = beats / 2; i < dots.length; i += 1, add /= 2) beats += add; }
    if (letter === 'r') { out.push({ rest: true, beats, at }); at += beats; continue; }
    const s = STEP[letter];
    let dia = prev + ((s - (((prev % 7) + 7) % 7) + 10) % 7) - 3;
    for (const c of marks) dia += c === "'" ? 7 : -7;
    prev = dia;
    const alter = (acc.match(/is/g) ?? []).length - (acc.match(/es|(?<![ei])s/g) ?? []).length;
    const midi = 12 * (Math.floor(dia / 7) + 1) + SEMI[s] + alter;
    out.push({ midi, dia, alter, beats, at, ...(tie ? { tie: true } : {}) });
    at += beats;
  }
  return out;
}

export const totalBeats = (notes) => notes.reduce((sum, n) => sum + n.beats, 0);

const retime = (notes) => { let at = 0; return notes.map((n) => { const o = { ...n, at }; at += n.beats; return o; }); };

/** The retrograde: the line played backwards; a tie moves to the note that now comes first. */
export function retrograde(line) {
  const n = line.length;
  return retime(line.map((_, j) => {
    const { tie, ...note } = line[n - 1 - j];
    return line[n - 2 - j]?.tie ? { ...note, tie: true } : note;
  }));
}

/** A crab canon: the line against its own retrograde. */
export const crab = (line) => ({ upper: retime(line), lower: retrograde(line) });

const sounding = (notes) => notes.map((n) => (n.rest ? `r${n.beats}` : `${n.midi}:${n.beats}`));
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The texture reversed in time is itself with the two voices exchanged. */
export function isCrabPalindrome({ upper, lower }) {
  if (totalBeats(upper) !== totalBeats(lower)) return false;
  return same(sounding(upper).reverse(), sounding(lower)) && same(sounding(lower).reverse(), sounding(upper));
}

const noteAt = (notes, t) => notes.find((n) => n.at <= t && t < n.at + n.beats);

/** The interval (semitones mod 12) wherever either voice changes; null where a voice rests. */
export function verticals({ upper, lower }) {
  const times = [...new Set([...upper, ...lower].map((n) => n.at))].sort((a, b) => a - b);
  return times.map((at) => {
    const u = noteAt(upper, at), l = noteAt(lower, at);
    const interval = !u || !l || u.rest || l.rest ? null : Math.abs(u.midi - l.midi) % 12;
    return { at, upper: u?.midi ?? null, lower: l?.midi ?? null, interval };
  });
}

/** A follower: a rest of `delay` beats, then the leader moved by `transpose` semitones. */
export const follow = (line, { delay, transpose = 0 }) =>
  retime([{ rest: true, beats: delay }, ...line.map(({ at, ...n }) => (n.rest ? n : { ...n, midi: n.midi + transpose }))]);

export function followsLeader(leader, follower, { delay, transpose = 0 }) {
  return same(sounding(follower), sounding(follow(leader, { delay, transpose })));
}

// --- transformations of a leader (lesson 5): a follower is the leader moved by a rule ------------------------------
// A moved note drops its old spelling (dia, alter): only its pitch and length are certain; a drawing spells it anew.
const moved = (n, midi) => { const { dia, alter, ...rest } = n; return { ...rest, midi }; };

/** The line moved by a number of semitones. */
export const transpose = (line, semitones) => retime(line.map((n) => (n.rest ? { ...n } : moved(n, n.midi + semitones))));

/** The inversion about a pitch: where the leader goes down an interval, the inversion goes up the same interval. */
export const invert = (line, about) => retime(line.map((n) => (n.rest ? { ...n } : moved(n, 2 * about - n.midi))));

/** The augmentation: every length multiplied by a factor (2 doubles). */
export const augment = (line, factor = 2) => retime(line.map((n) => ({ ...n, beats: n.beats * factor })));

/**
 * A follower by its rule: the leader read backwards (retro), inverted about a pitch (about), its lengths multiplied
 * (factor), moved by semitones (transpose), and entering after a rest of `delay` beats.
 */
export function derive(leader, { delay = 0, retro = false, about = null, factor = 1, transpose: by = 0 } = {}) {
  let line = retro ? retrograde(leader) : retime(leader);
  if (about !== null) line = invert(line, about);
  if (factor !== 1) line = augment(line, factor);
  if (by !== 0) line = transpose(line, by);
  return delay > 0 ? retime([{ rest: true, beats: delay }, ...line]) : line;
}

/** The follower is exactly what the rule makes from the leader (pitches, lengths and rests). */
export const imitates = (leader, follower, rule = {}) => same(sounding(follower), sounding(derive(leader, rule)));

const firstPitch = (line) => line.find((n) => !n.rest)?.midi;
const lastPitch = (line) => [...line].reverse().find((n) => !n.rest)?.midi;
const leadRest = (line) => (line[0]?.rest ? line[0].beats : 0);
const body = (line) => (line[0]?.rest ? retime(line.slice(1)) : line);

/**
 * Whether one named transformation (with the delay and the pitch move its first notes fix) turns the leader into the
 * follower: 'transposition' (at any interval, the unison included), 'inversion', 'retrograde', 'augmentation' (lengths
 * doubled).
 */
export function explains(leader, follower, name) {
  const lead = body(leader); const f = body(follower); const delay = leadRest(follower);
  const f0 = firstPitch(f);
  if (f0 === undefined || firstPitch(lead) === undefined) return false;
  const rule = {
    transposition: { transpose: f0 - firstPitch(lead) },
    inversion: { about: (f0 + firstPitch(lead)) / 2 },
    retrograde: { retro: true, transpose: f0 - lastPitch(lead) },
    augmentation: { factor: 2, transpose: f0 - firstPitch(lead) },
  }[name];
  return rule !== undefined && imitates(lead, f, rule) && delay >= 0;
}

// --- writing a line as LilyPond \relative notation (the reverse of parseRelative) ---------------------------------
const LETTERS = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
// a pitch class spelled in C minor: [staff step, alteration]
const SPELL_MINOR = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [3, 1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
const LENGTHS = new Map([[4, '1'], [3, '2.'], [2, '2'], [1.5, '4.'], [1, '4'], [0.75, '8.'], [0.5, '8'], [0.25, '16']]);

/** A line as \relative text from `start`, notes spelled as written (dia, alter) or else in C minor; a bar every four beats. */
export function toRelative(line, { start = 60 } = {}) {
  let prev = diatonicOf(start); let len = null; const words = [];
  for (const n of line) {
    if (!LENGTHS.has(n.beats)) throw new RangeError(`a length of ${n.beats} beats cannot be written`);
    if (n.at > 0 && n.at % 4 === 0) words.push('|');
    const dur = n.beats === len ? '' : LENGTHS.get(n.beats); len = n.beats;
    if (n.rest) { words.push(`r${dur}`); continue; }
    const [step, alter] = Number.isInteger(n.dia) && Number.isInteger(n.alter) ? [((n.dia % 7) + 7) % 7, n.alter] : SPELL_MINOR[((n.midi % 12) + 12) % 12];
    const dia = Number.isInteger(n.dia) ? n.dia : (Math.floor(n.midi / 12) - 1) * 7 + step;
    const near = prev + ((step - (((prev % 7) + 7) % 7) + 10) % 7) - 3;
    const shift = (dia - near) / 7;
    const acc = alter > 0 ? 'is'.repeat(alter) : alter < 0 ? (step === 2 || step === 5 ? 'es' : 'es').repeat(-alter) : '';
    words.push(`${LETTERS[step]}${acc}${shift > 0 ? "'".repeat(shift) : ','.repeat(-shift)}${dur}`);
    prev = dia;
  }
  return words.join(' ');
}
