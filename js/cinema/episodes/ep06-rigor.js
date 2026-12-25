/**
 * The rigor of episode 6, "Canons and fugues" (pure; docs/rebuild/cinema/02-MATTER.md). The music is Bach's own (the
 * Musical Offering, 1747, public domain): the line of the crab canon from examples/geb/scores (tests/cinema-ep06.test.mjs
 * checks the copy below against that file), read by js/core/geb/canon.js. The laws that place a note on screen live here,
 * and the film draws with them (ep06-forms.js, ep06-film.js), so each proof checks the very drawing:
 *   a ripple and the ring behind it    the follower is the leader shifted in time (and octave), note for note
 *   a mirror laid flat                  the inversion is the leader reflected in the mirror's plane
 *   a small gear and one twice its size the rims run together, the big wheel turns half as fast: every length doubled
 *   a pane of glass turned round        seen from behind, the line runs backwards: the retrograde
 *   three strands of a braid            each voice of the fugue is the subject moved in time and pitch
 *
 *   BACH · LINE · THEME · SUBJECT · layouts · noteBar(note, L) · pitchY · beatX · mirrorY · paneTurn · gearState · fugueVoices
 *   strandPath(voice, L, phase) · PROOFS
 */
import { canon } from '../../core/geb/index.js';

/** The first voice of Bach's Canon a 2 cancrizans, as examples/geb/scores/bwv1079-canon-cancrizans.json gives it. */
export const BACH = Object.freeze({
  start: 48,
  line: "c'2 ees | g aes | b, r4 g'2 fis f e ees d4 des c | b g c f | ees2 d | c ees | g8 f g c g ees d ees | f g a b c ees, f g | aes d, ees f g f ees d | ees f g aes bes aes g f | g aes bes c des bes aes g | a b c d ees c b a | b c d ees f d g, d' | c d ees f ees d c b | c4 g ees c",
});
export const LINE = Object.freeze(canon.parseRelative(BACH.line, { start: BACH.start }));
/** The king's theme: the line's first eight and a half bars, up to its first return to c (34 beats). */
export const THEME = Object.freeze(LINE.filter((x) => x.at < 34));
/** The fugue's subject: the theme's opening rise and the first steps of its fall (19 beats). */
export const SUBJECT = Object.freeze(THEME.filter((x) => x.at < 19));
/** The fragment the gears stretch: the theme's first five notes (10 beats). */
export const FRAGMENT = Object.freeze(THEME.slice(0, 5));

/** A layout: a note's onset is x (x0 + beat * dx), its pitch is y (y0 + (midi - m0) * dy), in the plane z. */
const LAYOUT = (x0, dx, y0, m0, dy, z = 0) => Object.freeze({ x0, dx, y0, m0, dy, z });
export const LAYOUTS = Object.freeze({
  theme: LAYOUT(-4.42, 0.26, 0.75, 61.5, 0.2),
  canon: LAYOUT(-4.41, 0.21, 1.75, 61.5, 0.15),
  mirror: LAYOUT(-4.42, 0.26, 0.2, 54.5, 0.13),
  lead: LAYOUT(-4.2, 0.42, 0.45, 63.5, 0.13),
  aug: LAYOUT(-4.2, 0.42, -1.1, 63.5, 0.13),
  pane: LAYOUT(-4.42, 0.26, 1.15, 61.5, 0.16, 0.07),
  crab1: LAYOUT(-4.32, 0.12, 2.0, 66, 0.095),
  crab2: LAYOUT(-4.32, 0.12, -0.6, 66, 0.095),
  fugue: LAYOUT(-4.38, 0.25, 0.45, 59, 0.1),
  riddle: LAYOUT(-4.2, 0.22, 2.0, 61.5, 0.1),
  answer: LAYOUT(-4.2, 0.22, -0.4, 56.5, 0.1),
});
export const DELAY = 8;            // the canon's follower enters two bars later ...
export const OCTAVE = -12;         // ... an octave lower
export const ABOUT = 54.5;         // the inversion's axis: just under the theme's lowest note, so the mirror lies between
export const FUGUE_DELAY = 8;
export const FUGUE_MOVES = Object.freeze([0, 7, -12]); // subject, answer a fifth up, subject an octave down

export const beatX = (beat, L) => L.x0 + beat * L.dx;
export const pitchY = (midi, L) => L.y0 + (midi - L.m0) * L.dy;
const GAP = 0.035;
/** The bar a sounding note is drawn as: from its onset to its end, at its pitch (a small gap keeps repeated notes apart). */
export function noteBar(note, L) {
  const y = pitchY(note.midi, L);
  return { a: [beatX(note.at, L) + GAP, y, L.z], b: [beatX(note.at + note.beats, L) - GAP, y, L.z] };
}
export const sounding = (line) => line.filter((x) => !x.rest);

/** A mirror laid flat at height h: a point at y is seen at 2h - y. */
export const mirrorY = (y, h) => 2 * h - y;

/** The pane turned by angle th about the vertical line x = cx (z = 0): a point painted on it, where it is now. */
export function paneTurn([x, y, z], cx, th) {
  const u = x - cx; const c = Math.cos(th); const s = Math.sin(th);
  return [cx + u * c + z * s, y, -u * s + z * c];
}

/**
 * Two meshed gears driving two cursors as racks: the small gear (radius r) and one of radius 2r turn with equal rim
 * speed, so both racks travel the same distance (the same tempo), while the big wheel turns half as fast.
 * travel is in beats of the drawing; returns the angles and each cursor's x in its row.
 */
export const GEARS = Object.freeze({ small: Object.freeze({ r: 0.55, teeth: 8, c: [-0.55, 2.6, 0] }), big: Object.freeze({ r: 1.1, teeth: 16, c: [1.13, 2.6, 0] }) });
export function gearState(beats, L = LAYOUTS.lead) {
  const travel = beats * L.dx; // world units along the row
  return { small: travel / GEARS.small.r, big: -travel / GEARS.big.r, leadX: beatX(beats, L), augX: beatX(beats, LAYOUTS.aug) };
}
/** The note a line sounds at a beat (null where it rests or has ended). */
export const noteAt = (line, beat) => line.find((x) => x.at <= beat && beat < x.at + x.beats && !x.rest) ?? null;

/** The fugue's exposition: each voice the subject moved by its interval, entering FUGUE_DELAY beats after the last. */
export const fugueVoices = (subject = SUBJECT) => FUGUE_MOVES.map((by, k) => canon.derive(subject, { delay: k * FUGUE_DELAY, transpose: by }));
/**
 * A voice as a strand: through the start and end of every note at its pitch, weaving in depth (phase) so the three
 * strands pass over and under one another like the strands of a braid.
 */
export function strandPath(voice, L, phase) {
  const pts = [];
  for (const x of sounding(voice)) {
    const { a, b } = noteBar(x, L);
    for (const p of [a, [(a[0] + b[0]) / 2, a[1], 0], b]) pts.push([p[0], p[1], 0.32 * Math.sin(p[0] * 0.9 + phase)]);
  }
  return pts;
}

/** Two-voice consonances, as intervals in semitones modulo the octave: unison, thirds, fifth, sixths. */
export const CONSONANT = Object.freeze([0, 3, 4, 7, 8, 9]);
/** Where two voices meet: every moment either voice changes while both sound; consonant or not. */
export function meetings(upper, lower) {
  return canon.verticals({ upper, lower }).filter((v) => v.interval !== null).map((v) => ({ ...v, consonant: CONSONANT.includes(v.interval) }));
}
export const tally = (ms) => ({ consonant: ms.filter((m) => m.consonant).length, all: ms.length });
/** The rod drawn for a meeting of violin 1 (crab1) and violin 2 (crab2). */
export const meetingRod = (m) => [[beatX(m.at, LAYOUTS.crab1), pitchY(m.upper, LAYOUTS.crab1), 0], [beatX(m.at, LAYOUTS.crab2), pitchY(m.lower, LAYOUTS.crab2), 0]];

/**
 * The Endlessly Rising Canon (Canon per tonos): each time round it ends a whole tone higher. Pitch class is an angle and
 * the octave a height, so key k (from C) stands at angle 2 semitones * k of a turn of 12, and one octave up per full turn.
 */
export const RISING = Object.freeze({ step: 2, rounds: 6, r: 2.3, octave: 2.6, y0: -1.0 });
export const KEY_NAMES = Object.freeze(['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']);
export const risingKeys = () => Array.from({ length: RISING.rounds + 1 }, (_, k) => k * RISING.step);
/** Where a pitch (in semitones above the start) stands on the helix. */
export function helixAt(semitones) {
  const a = (semitones / 12) * Math.PI * 2 + Math.PI; // C at the far side, so from above it stands clear of the captions
  return [RISING.r * Math.sin(a), RISING.y0 + (semitones / 12) * RISING.octave, RISING.r * Math.cos(a)];
}

/** Each copy undone: the rule that brings the copy back to the leader. Nothing of the theme is lost (an isomorphism). */
export const UNDO = Object.freeze({
  delayed: (line, d) => line.slice(1).map((x) => ({ ...x, at: x.at - d })),
  inverted: (line, about) => canon.invert(line, about),
  stretched: (line) => canon.augment(line, 0.5),
  backwards: (line) => canon.retrograde(line),
});

/** The riddle: a follower made by a hidden rule; the learner names the rule (invert? stretch? reverse?). */
export const RIDDLE = Object.freeze({ leader: SUBJECT, about: 60, rule: Object.freeze({ inv: true, aug: true, retro: false }) });
export const ruleOf = ({ inv, aug, retro }) => ({ retro, about: inv ? RIDDLE.about : null, factor: aug ? 2 : 1 });
export const riddleTarget = () => canon.derive(RIDDLE.leader, ruleOf(RIDDLE.rule));
export const stateOf = (s) => ({ inv: s.includes('i'), aug: s.includes('a'), retro: s.includes('r') });
export const keyOfState = ({ inv, aug, retro }) => `${inv ? 'i' : '-'}${aug ? 'a' : '-'}${retro ? 'r' : '-'}`;
export const solves = (s) => canon.imitates(RIDDLE.leader, riddleTarget(), ruleOf(stateOf(s)));

/** The interval the two violins of the crab canon sound at beat t (null where either rests), modulo the octave. */
export function chordAt(t) {
  const u = noteAt(LINE, t); const l = noteAt(canon.retrograde(LINE), t);
  return u && l ? Math.abs(u.midi - l.midi) % 12 : null;
}
export const MIDDLE = canon.totalBeats(LINE) / 2;
/** The sample beats the fold is checked at: the middle of every sixteenth of the canon. */
export const foldSamples = () => Array.from({ length: canon.totalBeats(LINE) * 4 }, (_, k) => k * 0.25 + 0.125);

// ---- proofs ---------------------------------------------------------------------------------------------------------
const near = (a, b) => a.every((v, d) => Math.abs(v - b[d]) < 1e-9);
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 80)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
// exhaustive: { cases, domain } for a proof that covers its whole finite domain (it may then run fewer than 20 cases).
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const LINES = [['theme', THEME], ['subject', SUBJECT], ['fragment', FRAGMENT], ['line', LINE]];

export const PROOFS = Object.freeze({
  'canons.fold': P('folded at its middle, the crab canon lays every chord on its twin: the chord at beat t is the chord at 72 - t', () => {
    const cases = foldSamples();
    return every(cases, (t) => chordAt(t) === chordAt(2 * MIDDLE - t) || `beat ${t}: ${chordAt(t)} against ${chordAt(2 * MIDDLE - t)}`);
  }),
  'canons.consonance': P('a meeting of the violins is consonant exactly when its interval is a unison, third, fifth or sixth, and the meetings fold onto each other', () => {
    const ms = meetings(LINE, canon.retrograde(LINE));
    const r = every(ms, (m) => (m.consonant === CONSONANT.includes(Math.abs(m.upper - m.lower) % 12)) || 'misjudged');
    if (!r.ok) return r;
    const t = tally(ms); const back = tally(meetings(canon.retrograde(LINE), LINE));
    return t.consonant === back.consonant && t.all === back.all ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases, fault: 'the voices exchanged count differently' };
  }),
  'canons.delay': P('the follower is the leader shifted in time and pitch, note for note: the same shape, later', () => {
    const cases = [];
    for (const [name, line] of LINES) for (let delay = 1; delay <= 12; delay += 1) for (const by of [0, -12, 7]) cases.push({ name, line, delay, by });
    return every(cases, ({ line, delay, by }) => {
      const f = canon.follow(line, { delay, transpose: by });
      if (!canon.followsLeader(line, f, { delay, transpose: by })) return 'not a follower';
      const L = LAYOUTS.canon; const lead = sounding(line); const fol = sounding(f);
      return lead.every((x, k) => { const p = noteBar(x, L); const q = noteBar(fol[k], L); return near(q.a, [p.a[0] + delay * L.dx, p.a[1] + by * L.dy, p.a[2]]) && near(q.b, [p.b[0] + delay * L.dx, p.b[1] + by * L.dy, p.b[2]]); }) || 'the drawing is not the shifted shape';
    });
  }),
  'canons.mirror': P('the inversion about a pitch is the leader reflected in a mirror laid flat at that pitch', () => {
    const cases = [];
    for (const [name, line] of LINES) for (let about = 50; about <= 70; about += 0.5) cases.push({ name, line, about });
    return every(cases, ({ line, about }) => {
      const inv = canon.invert(line, about); const L = LAYOUTS.mirror; const h = pitchY(about, L);
      if (!canon.explains(line, inv, 'inversion')) return 'not an inversion';
      const a = sounding(line); const b = sounding(inv);
      for (let k = 0; k < a.length; k += 1) {
        if (Math.abs(noteBar(b[k], L).a[1] - mirrorY(noteBar(a[k], L).a[1], h)) > 1e-9) return `note ${k} is not the image`;
        if (k > 0 && b[k].midi - b[k - 1].midi !== -(a[k].midi - a[k - 1].midi)) return `step ${k} is not turned over`;
      }
      return true;
    });
  }),
  'canons.gears': P('meshed gears of radius r and 2r: the racks run at one speed, the big wheel turns half as fast, and the stretched line sounds at each moment the leader note of half that moment', () => {
    const cases = [];
    for (const [name, line] of LINES) for (let beat = 0; beat < 2 * canon.totalBeats(line); beat += 0.25) cases.push({ name, line, beat });
    return every(cases, ({ line, beat }) => {
      const g = gearState(beat); const aug = canon.augment(line, 2);
      if (Math.abs(GEARS.small.r * g.small + GEARS.big.r * g.big) > 1e-9) return 'the rims slip';
      if (Math.abs(g.big + g.small / 2) > 1e-9 || GEARS.big.teeth !== 2 * GEARS.small.teeth) return 'not half as fast';
      if (Math.abs((g.leadX - LAYOUTS.lead.x0) - (g.augX - LAYOUTS.aug.x0)) > 1e-9) return 'the racks do not keep one tempo';
      const a = noteAt(aug, beat); const l = noteAt(line, beat / 2);
      return (a === null && l === null) || (a && l && a.midi === l.midi) || 'the stretched line is out of step';
    });
  }),
  'canons.crab': P('turned round, the pane shows the retrograde, and Bach\'s line against its retrograde is a palindrome', () => {
    const cases = LINES.map(([name, line]) => ({ name, line }));
    const r = every(cases, ({ line }) => {
      const L = LAYOUTS.pane; const cx = beatX(canon.totalBeats(line) / 2, L);
      const back = canon.retrograde(line); const a = sounding(line); const b = sounding(back);
      for (let k = 0; k < a.length; k += 1) {
        const src = noteBar(a[a.length - 1 - k], L); const dst = noteBar(b[k], L);
        const ta = paneTurn(src.b, cx, Math.PI); const tb = paneTurn(src.a, cx, Math.PI);
        if (!near([ta[0], ta[1]], [dst.a[0], dst.a[1]]) || !near([tb[0], tb[1]], [dst.b[0], dst.b[1]])) return `note ${k} is not where the turned pane shows it`;
      }
      return true;
    });
    if (!r.ok) return r;
    return canon.isCrabPalindrome(canon.crab(LINE)) ? { ok: true, cases: r.cases + LINE.length } : { ok: false, cases: r.cases, fault: 'Bach\'s canon is not a palindrome' };
  }),
  'canons.fugue': P('each voice of the fugue is the subject moved in time and pitch, and its strand passes through every one of its notes', () => {
    const subjects = [['subject', SUBJECT], ['fragment', FRAGMENT], ['theme', THEME]];
    const cases = subjects.flatMap(([name, s]) => fugueVoices(s).map((voice, k) => ({ name, s, voice, k })));
    return every(cases, ({ s, voice, k }) => {
      if (!canon.imitates(s, voice, { delay: k * FUGUE_DELAY, transpose: FUGUE_MOVES[k] })) return 'not the subject';
      if (k > 0 && !canon.explains(s, voice, 'transposition')) return 'not a transposition';
      const path = strandPath(voice, LAYOUTS.fugue, k * 2.1);
      return sounding(voice).every((x) => { const { a, b } = noteBar(x, LAYOUTS.fugue); return path.some((p) => near([p[0], p[1]], [a[0], a[1]])) && path.some((p) => near([p[0], p[1]], [b[0], b[1]])); }) || 'the strand misses a note';
    });
  }, {cases: 9,domain: "every voice (3) of each of the three subjects shown"}),
});
