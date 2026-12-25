// The arc an orbit sweeps, chosen so that every frame of it is a full picture (round 6, critic change 4). Pure: no DOM,
// no three.js, no clock. Used by solve.js solveShot for the orbit shot, and for every drift (a lesson step with no scene
// step of its own) by its share measure.
//
// Round 5 swept every orbit 90 degrees from the rig's azimuth at 24 degrees up, the distance fitted at each frame. A group
// that is long one way and tall (the engine bench, a row of sheets) came out a strip down the middle of the stage at one
// end of the sweep: 16 of 22 energy and 13 of 22 statistics drift frames were under half the stage by the pixel measure,
// the lowest 0.13 (a pale overhead the occlusion check had raised to). Now the director looks at the group from a ring of
// azimuths at each of a few elevations (never over ORBIT.top, so no overhead greys the frame), fits it at each, and takes
// the longest arc (90, then 60, then 30 degrees) whose every sample keeps ORBIT.goal of the stage (or, for a group no angle
// shows at the goal, ORBIT.near of its fullest frame); when none does, a slow arc of ORBIT.least degrees about the fullest
// angle (a truck along the group's broad side more than a turn round it).
//
//   ORBIT                      step: degrees between ring samples; goal: the share every frame keeps (near: or this share
//                              of the fullest frame, when that is under the goal); arcs: the sweeps
//                              tried, longest first; least: the slow arc when none keeps the goal; top: highest elevation;
//                              down: how far under the shot's elevation it may go (a tall group from lower down)
//   boxShare(pose, viewport, points, rect)   the screen box of the points as a share of rect (the pixel measure's number)
//   pickOrbit(q) -> { pose, turn, el, sweep, kept }   turn: degrees from az to the start; sweep: radians, signed;
//                              kept: the least share along the arc

import * as S from './solve.js';
import { elevations } from './broad.js';

export const ORBIT = Object.freeze({ step: 15, goal: 0.5, near: 0.9, arcs: [90, 60, 30], least: 20, top: 40, down: 6 });
/** Cost of a degree of start turn and of elevation away from the shot's own (a share of the least share). */
const COST = Object.freeze({ turn: 0.0015, el: 0.004 });

/**
 * @param {object} pose @param {{width:number,height:number}} viewport @param {number[][]} points
 * @param {{x:number,y:number,width:number,height:number}} rect
 * @returns {number}
 */
export function boxShare(pose, viewport, points, rect) {
  const b = S.screenBox(pose, viewport, points);
  const w = Math.max(0, Math.min(b.x1, rect.x + rect.width) - Math.max(b.x0, rect.x));
  const h = Math.max(0, Math.min(b.y1, rect.y + rect.height) - Math.max(b.y0, rect.y));
  return (w * h) / Math.max(1e-9, rect.width * rect.height);
}

const wrap = (d) => ((d % 360) + 540) % 360 - 180;   // degrees into (-180, 180]

/**
 * @param {{ az: number, el: number, tilt?: number, fitAt: (el: number, az: number) => object, share: (pose: object) => number,
 *   badness?: ((pose: object) => number) | null }} q
 *   az: radians, the rig's azimuth (turns are measured from it); el, tilt: degrees (the shot's elevation and how far it may
 *   rise); fitAt fits the subject at an angle (radians); share is the drawn share a frame gives; badness (0..1 and over)
 *   marks a frame in which one held body hides another, a face shows its back, or the edge cuts a body: it scales the share down
 * @returns {{ pose: object, turn: number, el: number, sweep: number, kept: number }}
 */
export function pickOrbit({ az, el, tilt = 0, fitAt, share, badness = null }) {
  const n = Math.round(360 / ORBIT.step);
  const els = elevations(el, tilt, ORBIT.down).filter((e) => e <= ORBIT.top);
  if (els.length === 0) els.push(Math.min(el, ORBIT.top));
  const rings = els.map((e) => {
    const ring = [];
    for (let k = 0; k < n; k += 1) {
      const a = az + k * ORBIT.step * S.DEG;
      const pose = fitAt(e * S.DEG, a);
      const bad = badness ? Math.min(0.9, Math.max(0, badness(pose))) : 0;
      ring.push({ pose, value: share(pose) * (1 - bad) });
    }
    return { e, ring };
  });
  const cost = (startDeg, e) => (1 - COST.turn * Math.abs(wrap(startDeg))) * (1 - COST.el * Math.abs(e - el));
  // what every frame must keep: the goal, or, for a group that no angle shows at the goal (one tall thing on a wide
  // stage), nearly its fullest frame: a symmetric thing is orbited the whole quarter turn at the size of its best frame
  const peak = Math.max(...rings.flatMap((r) => r.ring.map((q) => q.value)));
  const floor = Math.min(ORBIT.goal, ORBIT.near * peak);
  for (const arc of ORBIT.arcs) {
    const steps = Math.round(arc / ORBIT.step);
    let best = null;
    for (const { e, ring } of rings) {
      for (let k = 0; k < n; k += 1) {
        for (const sign of [1, -1]) {
          let kept = Infinity;
          for (let j = 0; j <= steps; j += 1) kept = Math.min(kept, ring[(k + sign * j + n * steps) % n].value);
          if (kept < floor) continue;
          const score = kept * cost(k * ORBIT.step, e);
          if (!best || score > best.score + 1e-9) best = { score, kept, e, k, sign, arc };
        }
      }
    }
    if (best) return answer(rings, best, n);
  }
  // no arc keeps the goal: a slow arc about the fullest frame, moving toward the fuller side
  let top = null;
  for (const { e, ring } of rings) {
    for (let k = 0; k < n; k += 1) {
      const score = ring[k].value * cost(k * ORBIT.step, e);
      if (!top || score > top.score + 1e-9) top = { score, kept: ring[k].value, e, k };
    }
  }
  const ring = rings.find((r) => r.e === top.e).ring;
  const sign = ring[(top.k + 1) % n].value >= ring[(top.k - 1 + n) % n].value ? 1 : -1;
  const startDeg = top.k * ORBIT.step - sign * ORBIT.least / 2;
  const pose = fitAt(top.e * S.DEG, az + startDeg * S.DEG);
  return { pose, turn: wrap(startDeg), el: top.e * S.DEG, sweep: sign * ORBIT.least * S.DEG, kept: top.kept };
}

function answer(rings, best, n) {
  const ring = rings.find((r) => r.e === best.e).ring;
  const startDeg = (best.k % n) * ORBIT.step;
  return { pose: ring[best.k].pose, turn: wrap(startDeg), el: best.e * S.DEG, sweep: best.sign * best.arc * S.DEG, kept: best.kept };
}
