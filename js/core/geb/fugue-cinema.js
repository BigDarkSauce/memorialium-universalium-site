/**
 * Voices of a fugue, computed (pure): the core of episode 10's deep dive "Four voices about to enter" (ep10-d3.js).
 *
 *   ROUND: the public-domain round "Frere Jacques" in C, eighth-note grid; voices enter every two bars and loop.
 *   validLine(line) -> bool            a line that makes sense alone: in one octave and a half, no leap over an octave, starts and ends on C
 *   roundAt(t, v, { lines? })           pitch of voice v at eighth t (null before it enters)
 *   consonance(lines, { from, to })     share of sounding voice pairs, over every eighth of [from, to), whose interval is consonant
 *   randomLine(seed)                    a valid line with the round's rhythm, steps chosen at random in C major
 *   FUGUE: an original four-voice exposition and its devices as data (entries, stretto, fermata, organ point)
 *   voiceAt(v, t) -> midi | null · checkFugue() -> [faults]
 */

// ---- the round --------------------------------------------------------------------------------------------------
const C4 = 60;
const N = (name) => ({ C3: 48, G3: 55, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69 })[name];
// [note, eighths]: eight bars of 4/4, two bars for each phrase, each phrase sung twice.
const PHRASES = [
  [['C4', 2], ['D4', 2], ['E4', 2], ['C4', 2]],
  [['E4', 2], ['F4', 2], ['G4', 4]],
  [['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 2], ['C4', 2]],
  [['C4', 2], ['G3', 2], ['C4', 4]],
];
const MELODY = PHRASES.flatMap((p) => [...p, ...p]).map(([n, d]) => Object.freeze({ midi: N(n), dur: d }));
export const BAR = 8; export const LENGTH = 64; export const ENTRY = 16; export const VOICES = 4;
/** The melody as one pitch per eighth (64 eighths). */
export const unroll = (notes) => notes.flatMap((x) => Array(x.dur).fill(x.midi));
export const ROUND = Object.freeze({ notes: Object.freeze(MELODY), eighths: Object.freeze(unroll(MELODY)) });

export function validLine(line) {
  const ps = Array.isArray(line[0]) ? line : line; const p = ps.map((x) => (typeof x === 'number' ? x : x.midi));
  if (p[0] % 12 !== 0 || p.at(-1) % 12 !== 0) return false;
  if (Math.max(...p) - Math.min(...p) > 18) return false;
  for (let i = 1; i < p.length; i += 1) if (Math.abs(p[i] - p[i - 1]) > 12) return false;
  return true;
}

/** Pitch of voice v at eighth t: each voice enters ENTRY eighths after the one before and loops its line. */
export function roundAt(t, v, { lines = null } = {}) {
  const s = t - v * ENTRY; if (s < 0) return null;
  const line = lines ? lines[v] : ROUND.eighths; return line[s % line.length];
}
const CONSONANT = new Set([0, 3, 4, 5, 7, 8, 9]);
export const isConsonant = (a, b) => CONSONANT.has(Math.abs(a - b) % 12);
/** Share of consonant voice pairs over the eighths of [from, to) (all four voices sound from 48 on). */
export function consonance(lines = null, { from = 48, to = 112 } = {}) {
  let ok = 0; let all = 0;
  for (let t = from; t < to; t += 1) {
    const p = Array.from({ length: VOICES }, (_, v) => roundAt(t, v, { lines })).filter((x) => x !== null);
    for (let i = 0; i < p.length; i += 1) for (let j = i + 1; j < p.length; j += 1) { all += 1; if (isConsonant(p[i], p[j])) ok += 1; }
  }
  return all ? ok / all : 0;
}
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const SCALE = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72];
/** A valid line with the round's rhythm: a random walk on the C major scale by steps of at most a third, ending on C. */
export function randomLine(seed) {
  for (let k = 0; ; k += 1) { const line = walk(seed + k * 7919); if (validLine(line)) return line; }
}
function walk(seed) {
  const r = rng(seed); let k = 7; const out = [];
  MELODY.forEach((x, i) => {
    if (i === 0) k = 7; else if (i === MELODY.length - 1) k = 7; else k = Math.max(0, Math.min(SCALE.length - 1, k + Math.floor(r() * 5) - 2));
    out.push({ midi: SCALE[k], dur: x.dur });
  });
  return unroll(out);
}

// ---- an original exposition and its devices ----------------------------------------------------------------------
/** The subject (our own): semitones above its first note, one per beat. */
export const SUBJECT = Object.freeze([0, 2, 4, 0, 7, 5, 4, 2, 4, 0]);
const COUNTER = Object.freeze([7, 5, 4, 5, 4, 2, 0, 2, 4, 5]); // a countersubject, sung against the next entry
export const FUGUE = Object.freeze({
  length: 74,
  entries: Object.freeze([
    Object.freeze({ voice: 0, at: 0, base: 72, says: 'subject' }),
    Object.freeze({ voice: 1, at: 10, base: 79, says: 'answer, a fifth up' }),
    Object.freeze({ voice: 2, at: 20, base: 67, says: 'answer, a fifth down' }),
    Object.freeze({ voice: 3, at: 30, base: 60, says: 'subject, an octave below the first' }),
  ]),
  stretto: Object.freeze([Object.freeze({ voice: 0, at: 44, base: 72 }), Object.freeze({ voice: 1, at: 46, base: 67 }), Object.freeze({ voice: 2, at: 48, base: 64 }), Object.freeze({ voice: 3, at: 50, base: 60 })]),
  fermata: Object.freeze({ at: 60, len: 3 }),
  organ: Object.freeze({ voice: 3, from: 63, to: 74, midi: 48 }),
});
/** Pitch of voice v at beat t (null when it is silent). Entries sing the subject, then the countersubject, then hold. */
export function voiceAt(v, t) {
  const F = FUGUE; if (t < 0 || t >= F.length) return null;
  if (v === F.organ.voice && t >= F.organ.from) return F.organ.midi;
  const fz = F.fermata; if (t >= fz.at && t < fz.at + fz.len) return voiceAt(v, fz.at - 1);
  const st = F.stretto.find((e) => e.voice === v);
  if (t >= st.at && t < st.at + SUBJECT.length) return st.base + SUBJECT[t - st.at];
  if (t >= st.at + SUBJECT.length) return st.base + SUBJECT.at(-1);
  const e = F.entries.find((x) => x.voice === v); if (t < e.at) return null;
  const s = t - e.at;
  if (s < SUBJECT.length) return e.base + SUBJECT[s];
  if (s < SUBJECT.length * 2) return e.base + COUNTER[s - SUBJECT.length] - 12 * (v === 1 ? 1 : 0);
  return e.base + COUNTER[s % SUBJECT.length] - 12 * (v === 1 ? 1 : 0) - (s % (2 * SUBJECT.length) < SUBJECT.length ? 0 : 5);
}
/** Every device, checked against the data: each entry states the subject (same intervals), entries come in order, the
 *  fourth an octave below the first, stretto entries overlap, the organ point holds, the fermata holds every voice. */
export function checkFugue() {
  const F = FUGUE; const faults = []; let cases = 0;
  const shape = (base, at) => SUBJECT.map((_, k) => voiceAt(F.entries.concat(F.stretto).find((e) => e.at === at && e.base === base).voice, at + k) - base);
  for (const e of [...F.entries, ...F.stretto]) { cases += 1; if (JSON.stringify(shape(e.base, e.at)) !== JSON.stringify(SUBJECT)) faults.push(`entry of voice ${e.voice} at ${e.at} does not state the subject`); }
  cases += 1; if (!F.entries.every((e, i) => i === 0 || e.at > F.entries[i - 1].at)) faults.push('entries out of order');
  cases += 1; if (F.entries[3].base !== F.entries[0].base - 12) faults.push('the fourth entry is not an octave below the first');
  for (let i = 1; i < F.stretto.length; i += 1) { cases += 1; if (F.stretto[i].at - F.stretto[i - 1].at >= SUBJECT.length) faults.push('stretto entries do not overlap'); }
  for (let i = 1; i < F.entries.length; i += 1) { cases += 1; if (F.entries[i].at - F.entries[i - 1].at < SUBJECT.length) faults.push('exposition entries overlap'); }
  for (let t = F.organ.from; t < F.organ.to; t += 1) { cases += 1; if (voiceAt(F.organ.voice, t) !== F.organ.midi) faults.push(`organ point breaks at ${t}`); }
  for (let v = 0; v < 4; v += 1) for (let t = F.fermata.at; t < F.fermata.at + F.fermata.len; t += 1) { cases += 1; if (voiceAt(v, t) !== voiceAt(v, F.fermata.at - 1)) faults.push(`fermata: voice ${v} moves at ${t}`); }
  return { faults, cases };
}
export const ENTRY_ORDER = Object.freeze([
  Object.freeze({ voice: 1, word: 'MU', octave: 0 }), Object.freeze({ voice: 2, word: 'HOLISM', octave: 0 }),
  Object.freeze({ voice: 3, word: 'REDUCTIONISM', octave: 0 }), Object.freeze({ voice: 4, word: 'MU', octave: -1 }),
]);
export { C4 };
