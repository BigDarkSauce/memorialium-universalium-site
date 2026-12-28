/**
 * Film w02 (book gw): the numbers it shows, all computed by js/core/gw/shares.js; nothing here is typed in by hand but the settings.
 * Four bells, four traces, one mosaic of twenty tiles in four colours: a colour's part of the tiles is its bell's part of the chord.
 */
import { sharesOf, gapOf, fade, star, ring, melody, litAtTime, TUNE } from '../../../../core/gw/shares.js';
import { BASE, SILENCE } from '../../../../core/gw/laws.js';
import { fmt } from '../../../../core/cmrb/round.js';

export const U = BASE.u; export const T = SILENCE;
/** The picture, tile by tile, from the top: a sail (0), sky (1), a hull (2), the sea (3). */
export const TILES = Object.freeze([[1, 1, 0, 1, 1], [1, 0, 0, 0, 1], [1, 2, 2, 3, 1], [3, 3, 3, 3, 3]]);
export const COUNT = Object.freeze([0, 1, 2, 3].map((c) => TILES.flat().filter((t) => t === c).length));
export const THETA = Object.freeze(sharesOf(COUNT));

/** The lesson: twelve pulls, one every eight units, under a light that flickers; the old wax is wrong. Settings are ours. */
export const LESSON = Object.freeze({ pulls: 12, gap: 8, a: BASE.a, b: 0.2, u: U, v: BASE.v });
const OLD = Object.freeze([0.405, 0.09, 0.315, 0.09]);
const course = [];
star({ law: 'free', a: LESSON.a, b: LESSON.b, u: LESSON.u, v: LESSON.v, theta: THETA, light: (t) => 1 + 0.6 * Math.sin(2 * t), signal: (t) => ((t + 1e-9) % LESSON.gap < 1 ? 1 : 0),
  z0: OLD, T: LESSON.pulls * LESSON.gap, each: (t, _, z) => { if (Math.round(t / 0.02) % 25 === 0) course.push(z); } });
/** The traces after t units of the lesson, as sizes: the whole wax at its end is one. */
const SUM = course.at(-1).reduce((p, q) => p + q, 0);
export const COURSE = Object.freeze(course.map((z) => Object.freeze(z.map((v) => v / SUM))));
export const lessonAt = (t) => { const q = Math.max(0, Math.min(COURSE.length - 1, t * 2)); const i = Math.min(COURSE.length - 2, Math.floor(q)); return COURSE[i].map((v, k) => v + (COURSE[i + 1][k] - v) * (q - i)); };
export const TAUGHT = COURSE.at(-1);
export const OFF = fmt(gapOf(sharesOf(TAUGHT), THETA), 3);

/** What is left of the wax after t units of silence; `own` is how many times faster the second rope fades. */
export const waxAfter = (t, own = 1) => fade(TAUGHT, [U, U * own, U, U], t);
export const left = (z) => z.reduce((p, q) => p + q, 0);
export const LEFT = fmt(left(waxAfter(T)), 3);
export const pct = (z) => sharesOf(z).map((v) => Math.round(v * 100));
export const SHARE2 = Object.freeze({ before: fmt(sharesOf(TAUGHT)[1], 2), after: fmt(sharesOf(waxAfter(T))[1], 2), rained: pct(waxAfter(T, 2))[1] });

/** Loudness: the tallest answer of each bell to one pull, against the second bell's answer right after the lesson. */
const FULL = ring(TAUGHT); const FULL_RATIO = ring(TAUGHT, { law: 'ratio' });
export const loudOf = (z) => ring(z).map((v) => v / FULL[1]);
export const loudByShare = (z) => ring(z, { law: 'ratio' }).map((v) => v / FULL_RATIO[1]);
export const LOUD = Object.freeze({ full: loudOf(TAUGHT), faint: loudOf(waxAfter(T)), shared: loudByShare(waxAfter(T)) });
export const WHISPER = fmt(LOUD.faint[1] / LOUD.full[1], 3);

/** A tune with a rest, learned under three laws. */
export const REST = Object.freeze({ from: TUNE.rest[0], to: TUNE.rest[1], len: TUNE.len, lit: litAtTime });
export const TUNES = Object.freeze(['ratio', 'free', 'gated'].map((law) => Object.freeze({ law, ...melody(law) })));
/** Loudness at time t of the tune, over one step of the row, against the mean before the rest. */
export const loudAt = (tune, t) => { const i = Math.round(t / TUNE.h); const w = Math.round(TUNE.step / TUNE.h / 2); let s = 0; for (let k = i - w; k < i + w; k += 1) s += tune.play[Math.max(0, Math.min(tune.play.length - 1, k))][1]; return s / (2 * w) / tune.before; };
export const NOISE = Object.freeze(TUNES.map((t) => fmt(t.ratio, 2)));

/** The hold: how long the tower stands still, and the second rope's own weather. */
export const holdWax = (st) => waxAfter(st.wait, st.own);
export const holdGap = (st) => gapOf(sharesOf(holdWax(st)), sharesOf(TAUGHT));
