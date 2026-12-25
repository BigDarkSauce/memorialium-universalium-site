// A drift shot never puts one body's case over another (round 5, critic change 5). Pure: no DOM, no three.js.
//
// A drift is the shot left on screen while the lesson text is about something else (a lesson step with no scene
// step of its own). Statistics c1.u1 step 8 drifted to a side view in which the meter's case stood dead centre,
// 40 % of the stage, over the lever it reads. Before a drift is filmed the director now looks at a few turns
// and one higher angle, and takes the one where no held body is hidden behind a nearer one and no faced body
// shows its back, at the least turn that does it.
//
//   hiddenShares(pose, viewport, bodies)   id -> share of its screen box under bodies wholly before it
//   CLEAR                                  the turns (degrees) and rises tried, and what counts as hidden
//   clearView(env, request, result, solveAt) -> { r, result } the request turned (vbias) or raised (rise) when that helps

import * as S from './solve.js';
import { backsTo } from './whole.js';

export const CLEAR = Object.freeze({ turns: [0, 30, -30, 60, -60, 90, -90], rises: [0, 16, 30], hidden: 0.3, back: 0.5, cost: 0.002, top: 40 });
const GRID = Object.freeze({ cols: 48, rows: 30 });

/**
 * How much of each body's screen box lies under bodies wholly nearer the camera than its middle (a body standing on
 * another, the commuters on the lever, does not hide it: only one standing before it does).
 * @param {object} pose @param {{width:number,height:number}} viewport
 * @param {Array<{id:string, box:object}>} bodies drawn boxes (they may carry `pts`)
 * @returns {Map<string, number>} id -> 0..1 hidden (bodies off the canvas are left out)
 */
export function hiddenShares(pose, viewport, bodies) {
  const { f } = S.basis(pose.az, pose.el);
  const eye = S.eyeOf(pose);
  const cell = (v, n, size) => Math.max(0, Math.min(n, Math.floor((v / size) * n)));
  const seen = [];
  for (const { id, box } of bodies) {
    const pts = S.boxCorners(box);
    const on = pts.map((p) => S.project(pose, viewport, p)).filter((q) => q.depth > 1e-6);
    if (on.length === 0) continue;
    const x0 = cell(Math.min(...on.map((q) => q.x)), GRID.cols, viewport.width); const x1 = cell(Math.max(...on.map((q) => q.x)), GRID.cols, viewport.width);
    const y0 = cell(Math.min(...on.map((q) => q.y)), GRID.rows, viewport.height); const y1 = cell(Math.max(...on.map((q) => q.y)), GRID.rows, viewport.height);
    if (x1 <= x0 || y1 <= y0) continue;
    const depths = pts.map((p) => S.dot(S.sub(p, eye), f));
    seen.push({ id, x0, x1, y0, y1, back: Math.max(...depths), mid: S.dot(S.sub(S.boxCentre(box), eye), f) });
  }
  const out = new Map();
  for (const b of seen) {
    const before = seen.filter((a) => a !== b && a.back < b.mid);
    let under = 0;
    for (let y = b.y0; y < b.y1; y += 1) for (let x = b.x0; x < b.x1; x += 1) if (before.some((a) => x >= a.x0 && x < a.x1 && y >= a.y0 && y < a.y1)) under += 1;
    out.set(b.id, under / ((b.x1 - b.x0) * (b.y1 - b.y0)));
  }
  return out;
}

/**
 * @param {{ vp: object, bodies: () => Array<{id:string, box:object}>, frontOf: (id: string) => number[]|null }} env
 *   bodies: the drawn boxes of what the drift holds
 * @param {object} r the shot request @param {object} result solveShot's answer for it
 * @param {(r: object) => object} solveAt solve a request as the director films it
 * @returns {{ r: object, result: object }}
 */
export function clearView(env, r, result, solveAt) {
  const held = env.bodies();
  if (held.length < 2) return { r, result };
  const faced = held.map((b) => ({ ...b, front: env.frontOf(b.id) })).filter((f) => f.front);
  const badness = (pose) => {
    const hidden = Math.max(0, ...hiddenShares(pose, env.vp, held).values());
    const backs = faced.length > 0 ? backsTo(pose, faced).length / faced.length : 0;
    return Math.max(0, hidden - CLEAR.hidden) + CLEAR.back * backs;
  };
  const here = badness(result.pose);
  if (here <= 1e-9) return { r, result };
  let best = { r, result, score: here };
  for (const rise of CLEAR.rises) {
    for (const t of CLEAR.turns) {
      if (t === 0 && rise === 0) continue;
      if (rise && (result.pose.el ?? 0) + rise * S.DEG > CLEAR.top * S.DEG + 1e-9) continue;   // never up to an overhead that greys the frame (round 6)
      const trial = { ...r, vbias: (r.vbias ?? 0) + t * S.DEG, ...(rise ? { el: (result.pose.el ?? 0) + rise * S.DEG } : {}), turn: result.turn };
      let got;
      try { got = solveAt(trial); } catch { continue; }
      const score = badness(got.pose) + CLEAR.cost * (Math.abs(t) + rise);
      if (score < best.score - 1e-9) best = { r: trial, result: got, score };
    }
  }
  return { r: best.r, result: best.result };
}
