/** Film w09 (book gw): every number it shows, computed by js/core/gw/brake.js; the runs its wheels follow, computed once each when asked for. */
import { fmt } from '../../../../core/cmrb/round.js';
import * as B from '../../../../core/gw/brake.js';

export const num = (v, d = 2) => fmt(v, d);
/** Our waterworks: one circuit for both brakes. e: what the wheel flings into the tank, d: what the side channel gives. */
export const P = Object.freeze({ a: 1, g: 1.25, b: 1, d: 1.5, e: 5, G: 0.4, Om: 0.3, s: 0.8 });
export const STREAM = 1.5; export const WEAK = 0.44;
/** The least steady stream that could ring the bell if no brake came (alpha Gamma). */
export const LEAST = P.a * P.G;

const memo = new Map();
/** A run with the whole path of the wheel: { X, Y, A (its path so far), h, G }; I a number, or the name of a course in COURSES. */
export function runOf({ own = false, I = STREAM, T = 40, p = P, y0 = 0 }) {
  const key = JSON.stringify([own, I, T, p, y0]); if (memo.has(key)) return memo.get(key);
  const r = B.run({ ...p, own, I: typeof I === 'string' ? COURSES[I] : I, T, y0, h: 0.005 }); const A = new Float64Array(r.X.length); for (let m = 1; m < A.length; m += 1) A[m] = A[m - 1] + r.h * B.pos(r.X[m - 1]);
  const out = Object.freeze({ X: r.X, Y: r.Y, A, h: r.h, G: p.G, p, own, I }); if (memo.size >= 24) memo.delete(memo.keys().next().value); memo.set(key, out); return out;
}
const at = (arr, h, t) => { const u = Math.min(Math.max(t, 0) / h, arr.length - 1); const m = Math.floor(u); return m + 1 < arr.length ? arr[m] + (arr[m + 1] - arr[m]) * (u - m) : arr[m]; };
/** The state at the model's time t: x the cell, y the tank, path the way the wheel has gone. Before the gate opens all is at rest. */
export const stateOf = (r, t) => (t <= 0 ? { x: 0, y: r.Y[0], path: 0 } : { x: at(r.X, r.h, t), y: at(r.Y, r.h, t), path: at(r.A, r.h, t) });

/** Stream by time: up, further up, down again. */
export const STEPS = Object.freeze({ up: 8, down: 14, levels: Object.freeze([1.5, 3, 0.8]) });
export const COURSES = Object.freeze({ steps: (t) => STEPS.levels[t < STEPS.up ? 0 : t < STEPS.down ? 1 : 2] });
export const streamAt = (I, t) => (typeof I === 'string' ? COURSES[I](t) : I);

/** The way the wheel goes in our standard run is drawn as one turn. */
export const ONE_TURN = runOf({}).A.at(-1);
export const turns = (path) => path / ONE_TURN;

export const needed = (I) => B.needed(P, I); export const given = (I) => B.given(P, I);
export const SURE = B.sure(P);

let sixty = null; export const circuits = () => { sixty ??= Object.freeze(B.sixty()); return sixty; };
export const MUTE = Object.freeze([[1.5, 161], [3, 32], [30, 0]].map((q) => Object.freeze(q))); // of 400; held against B.mute by the film's test
export const RACE = Object.freeze({ inTime: 69, loud: 26, quiet: 43 }); // held against B.race by the film's test
const pair = (h43) => { let r = null; return () => { r ??= Object.freeze(B.rivals({ ...B.NET, I: 3, h43, T: 6 })); return r; }; };
export const STRONG = pair(20); export const FEEBLE = pair(2); export const RIVAL_G = B.NET.GE;
