/** Dives w07d1 and w07d2: every number they show and every run they draw, from js/core/gw. Runs are made once, at first use. */
import { LAW, parts, blend, old, jar, rows, upright } from '../../../../core/gw/plumbing.js';
import { drill, scatter, duet, loop, key } from '../../../../core/gw/troupes.js';
import { play, playError, greyError, exposure, spot, LENGTH } from '../../../../core/gw/avalanche.js';
import { gap } from '../../../../core/gw/recall.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); }; const range = (n) => Array.from({ length: n }, (_, i) => i);
export const r2 = (v) => fmt(v, 2); export const pct = (v) => fmt(100 * v, 0);
/** A film's own clock: [film second, moment of the run] pairs, straight in between. */
export const clock = (l, keys) => { let i = 0; while (i < keys.length - 2 && l >= keys[i + 1][0]) i += 1; const [[a, x], [b, y]] = [keys[i], keys[i + 1]]; return x + (y - x) * Math.max(0, Math.min(1, (l - a) / (b - a))); };

/* w07d1. Three stills of three parts; a slug reaches set k at DUE + k after its gate opened. */
export const STILLS = Object.freeze([[0.6, 0.3, 0.1], [0.1, 0.6, 0.3], [0.3, 0.1, 0.6]].map(Object.freeze)); export const DUE = 0.47; export const FULL = 0.42; export const TRICKLE = 0.35; export const LONG = 1.4; export const RUSH = 1.2;
export const JAR = jar({ trickle: TRICKLE, len: LONG, full: FULL, rush: RUSH });
export const direct = (gates) => gates.flatMap((g) => range(3).map((k) => ({ k, at: g + DUE + k, len: LAW.len }))); export const relayed = (gates) => gates.flatMap((g) => range(3).map((k) => ({ k, at: g + DUE + k + JAR.at, len: JAR.len, strong: JAR.rate })));
export { parts, blend, old, rows, upright, gap, LAW };

/* w07d2. Eight stills of the moving spot, twelve lessons: the machine of film w07. */
export const SPREAD = 3; export const LAG = 3; export const STILL = 4; export const LESSONS = 12; export const STARTS = Object.freeze(scatter(LESSONS, SPREAD));
export const RUN = Object.freeze({ same: () => once('same', () => drill({})), spread: () => once('spread', () => drill({ starts: STARTS })), twice: () => once('twice', () => drill({ second: LAG })) });
export const ERR = (k) => once(`err${k}`, () => { const m = RUN[k](); return playError(play(m), m.xi)[0]; }); export const GREY = greyError();
/** What stands on the stage when still STILL is taken in lesson n (its middle moment), if the movement began at `start`. */
export const TAKEN = () => once('taken', () => exposure(RUN.same(), STILL).reduce((s, [t, w]) => s + t * w, 0)); export const stageAt = (t) => { const p = Math.max(0, Math.min(LENGTH, t)); return once(`s${Math.round(p * 200)}`, () => [...spot()(p)]); };
export const today = (n, spread) => stageAt(TAKEN() - (spread ? STARTS[n] : 0));
export const DUET = (together) => once(`duet${together}`, () => duet({ together }));
export const KEYS = () => once('keys', () => ({ cue: key({ arousal: false }), arousal: key({ cue: false }), both: range(12).map((i) => key({ start: 4 + 0.25 * i, from: 0.04 * i })) }));
/* A reflex: four stills built in, and a wooden rack that starts from the same four; both are pressed twelve times by another movement. */
export const BUILT = Object.freeze([[0.7, 0.1, 0.1, 0.1], [0.1, 0.7, 0.1, 0.1], [0.1, 0.1, 0.7, 0.1], [0.1, 0.1, 0.1, 0.7]].map(Object.freeze)); export const OTHER = (t) => BUILT[3 - Math.max(0, Math.min(3, Math.floor(t / 2)))];
const press = (frozen) => drill({ xi: 2, first: BUILT, frozen, pattern: OTHER }); export const IRON = () => once('iron', () => press(true)); export const WOOD = () => once('wood', () => press(false));
/* The loop: flags up in every round. */
export const SLOTS = 24; export const LOOPS = Object.freeze({ weak: { gain: 2, cap: 0 }, strong: { gain: 8, cap: 4 }, cut: { gain: 8, cap: 4, hush: 0.8 } });
export const LOOP = (k) => once(`loop${k}`, () => loop({ ...LOOPS[k], slots: SLOTS })); export const flags = (k) => LOOP(k).map((r) => r.slots.filter(Boolean).length);
export const FULLAT = () => flags('strong').indexOf(SLOTS) + 1;
