// Whole bodies and faces toward the lens: two rules a shot is checked against before it is filmed
// (research note 19, round 4, critic changes 3 and 6). Pure: no DOM, no three.js, no clock.
//
//   cutBodies(pose, viewport, bodies, skip)  the bodies the canvas edge cuts: partly on screen, partly off
//   backsTo(pose, faced)                     the faced bodies the camera sees from behind
//   WHOLE                                    the shots that may not end on a body cut by the edge
//   keepWhole(env, request, result, solveAt) the director's request with the cut bodies taken in (as `whole`)
//
// A drift shot (a lesson step with no scene step of its own: orbit, push, side, medium) used to end
// on five torsos with the outer two cut, a chart board across a corner, the back of a meter in the
// middle of the frame. The director now takes a cut body into the frame (as long as the subject keeps
// half its size), and turns an orbit the other way when its end would show a face from behind.

import * as S from './solve.js';
import { PATH_KINDS } from './compose.js';

/** Shots that end on whole bodies only: what the learner is left looking at for a while. */
export const WHOLE = Object.freeze(['establish', 'wide', 'handover', 'medium', 'side', 'orbit', 'push']);   // not a pair's two-shot, not a close-up
/** Pixels a body may run past the canvas edge before it counts as cut (an outline, a shadow's rim). */
export const CUT = Object.freeze({ slack: 3, seen: 6 });

/**
 * The bodies the canvas edge cuts: at least CUT.seen pixels of their drawn extent on the canvas and more
 * than CUT.slack pixels off it (or behind the camera while part of them shows).
 * @param {object} pose @param {{width:number,height:number}} viewport
 * @param {Array<{id:string, box:object}>} bodies drawn boxes (they may carry `pts`)
 * @param {Set<string>|string[]} [skip] ids not to report (the shot's own subject)
 * @returns {string[]}
 */
export function cutBodies(pose, viewport, bodies, skip = []) {
  const not = new Set(skip);
  const out = [];
  for (const { id, box } of bodies) {
    if (!box || not.has(id)) continue;
    const pts = S.boxCorners(box);
    const ahead = pts.filter((p) => S.project(pose, viewport, p).depth > 1e-6);
    if (ahead.length === 0) continue;
    const b = S.screenBox(pose, viewport, ahead);
    const onX = Math.min(b.x1, viewport.width) - Math.max(b.x0, 0);
    const onY = Math.min(b.y1, viewport.height) - Math.max(b.y0, 0);
    if (onX < CUT.seen || onY < CUT.seen) continue;   // off the canvas altogether: not in the picture
    const off = ahead.length < pts.length || b.x0 < -CUT.slack || b.y0 < -CUT.slack || b.x1 > viewport.width + CUT.slack || b.y1 > viewport.height + CUT.slack;
    if (off) out.push(id);
  }
  return out;
}

/**
 * The faced bodies seen from behind under a pose: their front (sight.js frontOf) turned away from the camera.
 * @param {object} pose @param {Array<{id:string, box:object, front:number[]|null}>} faced
 * @returns {string[]}
 */
export function backsTo(pose, faced) {
  const eye = S.eyeOf(pose);
  return faced.filter((f) => f.box && f.front && S.dot(S.unit(S.sub(eye, S.boxCentre(f.box))), S.unit(f.front)) < -0.15).map((f) => f.id);
}

/**
 * Take into the frame the bodies the canvas edge would cut (as long as the subject keeps `principal` of its
 * size), and turn an orbit the other way round when its end would show more faces from behind.
 * @param {{ o: object, vp: object, castIds: () => string[], boxesOf: (ids: string[]) => object[], drawnOf: (id: string) => object|null,
 *   standing: (id: string) => boolean, principal: number, frontOf: (id: string) => number[]|null }} env
 * @param {object} r the shot request ({ name, on, also, whole?, sweep? }) @param {object} result solveShot's answer for it
 * @param {(r: object, bias?: number) => object} solveAt solve a request at an extra azimuth
 * @returns {{ r: object, result: object }}
 */
export function keepWhole(env, r, result, solveAt) {
  const { o, vp } = env;
  const all = o.actors().filter((id) => env.standing(id) && o.shown(id) !== false && !PATH_KINDS.includes(o.kind(id)))
    .map((id) => ({ id, box: env.drawnOf(id) })).filter((b) => b.box);
  const held = (q) => new Set([...q.on, ...q.also, ...(q.whole ?? []), ...(q.on.length === 0 ? env.castIds() : [])]);
  let req = r;
  let got = result;
  // (an arc chosen by ./orbit.js was searched with faces from behind marked bad already: it is not turned round)
  if (req.name === 'orbit' && got.motion?.sweep && !got.motion.picked) {
    const mine = held(req);
    const faced = all.filter((b) => mine.has(b.id)).map((b) => ({ ...b, front: env.frontOf(b.id) })).filter((f) => f.front);
    const backs = (dir) => backsTo(solveAt(req, dir * got.motion.sweep).pose, faced).length;
    if (faced.length > 0 && backs(-1) < backs(1)) req = { ...req, sweep: -1 };
  }
  const subject = env.boxesOf(req.on);
  const alone = subject.length > 0 ? S.framingOf(got.pose, vp, got.rect, subject).fill : 1;
  const ends = (q, g) => (q.name === 'orbit' && g.motion?.sweep ? [0, 0.5, 1].map((k) => solveAt(q, k * g.motion.sweep * (q.sweep ?? 1)).pose) : [g.pose]);
  // a drift is left on screen while the text is about something else: it takes in every body the edge would cut, however
  // far that pulls back (at worst the whole of what stands); a scene step's own shot keeps its subject at least half its size
  const floor = req.drift ? 0 : env.principal;
  for (let i = 0; i < 6; i += 1) {
    const cut = new Set(ends(req, got).flatMap((p) => cutBodies(p, vp, all, held(req))));
    if (cut.size === 0) break;
    const trial = { ...req, whole: [...(req.whole ?? []), ...cut] };
    let next;
    try { next = solveAt(trial); } catch { break; }
    if (subject.length > 0 && S.framingOf(next.pose, vp, next.rect, subject).fill < floor * alone) break;
    req = trial;
    got = next;
  }
  return { r: req, result: got };
}
