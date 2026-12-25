// What the camera reports and when it stops (round 5, critic change 4, platform defect 7). Pure: no DOM,
// no three.js, no clock.
//
//   drawnShare(pose, viewport, rect, sets)  the share of `rect` covered by the screen box of what is drawn:
//       each set is one body's world points (sampled vertices, or a box's corners); a body is clipped to the
//       rectangle and one wholly outside it adds nothing. This is the number a pixel measure of the frame
//       gives (the bounding box of drawn cells over the stage), so the director reports it as its fill.
//   pxApart(a, b, viewport)                 an upper bound, in canvas pixels, on how far anything near the focus
//       moves between two poses: under SETTLE.px the eye sees nothing and no frame need be drawn.
//   SETTLE                                  px: the move under which a pose has arrived; slowFps: the frame
//       rate of slow, decorative motion (the idle orbit and its fade), which the weak GPU draws at no more than this.

import * as S from './solve.js';

export const SETTLE = Object.freeze({ px: 0.75, slowFps: 30 });

/**
 * @param {object} pose @param {{width:number,height:number}} viewport @param {{x:number,y:number,width:number,height:number}} rect
 * @param {Array<number[][]>} sets world points per drawn body
 * @returns {{ share: number, box: {x0:number,y0:number,x1:number,y1:number}|null }}
 */
export function drawnShare(pose, viewport, rect, sets) {
  const rx1 = rect.x + rect.width;
  const ry1 = rect.y + rect.height;
  let box = null;
  for (const pts of sets) {
    if (!pts || pts.length === 0) continue;
    const ahead = pts.map((p) => S.project(pose, viewport, p)).filter((s) => s.depth > 1e-6);
    if (ahead.length === 0) continue;
    const x0 = Math.max(rect.x, Math.min(...ahead.map((s) => s.x)));
    const x1 = Math.min(rx1, Math.max(...ahead.map((s) => s.x)));
    const y0 = Math.max(rect.y, Math.min(...ahead.map((s) => s.y)));
    const y1 = Math.min(ry1, Math.max(...ahead.map((s) => s.y)));
    if (x1 <= x0 || y1 <= y0) continue;   // wholly off the stage: nothing of it is in the picture
    box = box ? { x0: Math.min(box.x0, x0), y0: Math.min(box.y0, y0), x1: Math.max(box.x1, x1), y1: Math.max(box.y1, y1) } : { x0, y0, x1, y1 };
  }
  if (!box) return { share: 0, box: null };
  return { share: ((box.x1 - box.x0) * (box.y1 - box.y0)) / Math.max(1e-9, rect.width * rect.height), box };
}

/**
 * @param {object} a Pose @param {object} b Pose @param {{width:number,height:number}} viewport
 * @returns {number} pixels
 */
export function pxApart(a, b, viewport) {
  const h = Math.max(1e-9, S.frameHeight(b));
  const perUnit = viewport.height / h;
  const slide = S.length(S.sub(a.focus, b.focus)) * perUnit;
  const turn = S.poseAngle(a, b) * Math.max(viewport.width, viewport.height);   // a body reaching a frame's width from the focus moves by this
  const size = Math.abs(Math.log(a.dist / b.dist)) * viewport.height;
  const lens = Math.abs(Math.tan((a.fov * S.DEG) / 2) / Math.tan((b.fov * S.DEG) / 2) - 1) * viewport.height;
  const shift = Math.hypot((a.shift[0] - b.shift[0]) * viewport.width, (a.shift[1] - b.shift[1]) * viewport.height) / 2;
  return Math.max(slide, turn, size, lens, shift);
}
