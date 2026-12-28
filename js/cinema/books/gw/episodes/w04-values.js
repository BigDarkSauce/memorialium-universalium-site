/**
 * Film w04 (book gw): every number it shows and every run it draws, computed by js/core/gw/recall.js and laws.js. The paw (one large part, four
 * small ones) and the question to the outer toe are ours; the rates are those of the study's check g01a, the size experiment that of w01.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as Q from '../../../../core/gw/recall.js';
import { LAWS, BASE, experiment, lawById } from '../../../../core/gw/laws.js';

export const num = (v, d = 2) => fmt(v, d).replace('-', '−');
/** The lesson: pad, then the four toes from left to right. The question goes to the right outer toe. */
export const PAW = Object.freeze([0.4, 0.15, 0.15, 0.15, 0.15]); export const SPOT = 4; export const PRESS = Q.FAST.len; export const EVERY = Q.FAST.R; export const LAG = Q.FAST.tau;

/** A run of questions kept at every step: Y the shares every copy holds (the asked spot's copy is drawn), sent the signal as it arrives (its greatest is one). */
function kept(o) {
  const list = []; let top = 0; const r = Q.ask({ theta: PAW, spot: SPOT, ...o, each: (t, q) => { const copy = o.outside ? 0 : SPOT; list.push({ Y: q.Y[copy], sent: q.lag }); top = Math.max(top, q.lag); } });
  const h = Q.FAST.h; const at = (t) => { const q = list[Math.max(0, Math.min(list.length - 1, Math.round(t / h)))]; return { Y: q.Y, sent: q.sent / top }; };
  return { at, rows: r.rows.map((R) => R[o.outside ? 0 : SPOT]), drift: r.drift };
}
const lazy = (make) => { let v; return () => (v ??= make()); };
export const fast = lazy(() => kept({ ...Q.FAST, N: 3 }));
export const slow = lazy(() => kept({ ...Q.SLOW, N: 8 }));
export const outside = lazy(() => kept({ ...Q.FAST, outside: true, N: 8 }));
/** The shares after k questions, 0 being the lesson. */
export const after = (run, k) => (k ? run().rows[k - 1] : PAW);

/** What eight questions leave of one trace, by law: w01's experiment, its settings. */
export const SIZES = Object.freeze([['64spent', 'a spent store'], ['70free', 'always fading'], ['70gated', 'fading when asked'], ['71never', 'never fading']].map(([id, name]) => Object.freeze({ id, name, kept: experiment(lawById(id)).recall.kept })));
export { BASE, LAWS };

/** Ten questions do not spoil what a threshold guards: the copy of the pad after ten questions to the toe, without and with a threshold of 0.8. */
export const brim = lazy(() => { const [bare, safe] = [0, 0.8].map((G) => Q.guarded({ theta: PAW, spot: SPOT, G })); return { bare: bare.rows[0], safe: safe.rows[0], own: safe.rows[SPOT], moved: [bare.others, safe.others] }; });

/** A baked paw that speaks into a new lesson of two outer toes, and the same lesson with nobody baked beside it. */
export const NEW = Object.freeze([0, 0.5, 0, 0, 0.5]);
export const baked = lazy(() => { const r = Q.performer({ theta: NEW, old: PAW }); return { learner: r.learner, off: r.off.learner }; });

const seen = new Map();
/** One setting of the hold: the free law; how much of the trace eight questions leave, and the two forces of one question. */
export function holdEnd({ close, pause, press }) {
  const key = `${close}|${pause}|${press}`; if (seen.has(key)) return seen.get(key);
  const o = { ...BASE, u: close, gap: pause, J: press }; const e = experiment(lawById('70free'), o); const f = Q.twoForces(o, 0.01);
  const v = { kept: e.runaway ? Infinity : e.recall.kept, written: f.written, washed: f.free.washed }; seen.set(key, v); return v;
}
/** No fading of the trace at all, eight questions. */
export const lasting = lazy(() => kept({ ...Q.FAST, u: 0, N: 8 }));
