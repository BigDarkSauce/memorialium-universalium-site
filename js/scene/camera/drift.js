// What a drift may not show while its angle is searched (round 6, critic change 4). Pure: no DOM, no three.js, no clock.
//
// A drift is the shot left on screen while the lesson text is about something else (a lesson step with no scene step of
// its own). Round 5 filmed it at one angle and then corrected it: turned or raised (./occlude.js clearView) until no held
// body hid another, then pulled back (./whole.js keepWhole) to take in every body the edge cut. Both undid the framing: the
// raise went up to an overhead that greyed the frame, the pull-back left the group at a third of the stage. Now the angle
// search itself (./orbit.js for an orbit, ./broad.js for the others) is told how bad each frame it tries is, and takes the
// full frame that is also clean.
//
//   DRIFT                                   cut: the badness of a frame in which the canvas edge cuts a body; weight: the
//                                           most a frame's share is cut down by its badness (the share scales by 1 - badness)
//   driftBadness({ vp, held, front, others }) -> (pose) => number   0 clean, at most DRIFT.weight
//     held: [{ id, box }] the bodies the drift holds; front(id): the way one faces (sight.js frontOf), null for none;
//     others: [{ id, box }] every standing body (the held ones are skipped when the edge is checked)

import { hiddenShares, CLEAR } from './occlude.js';
import { backsTo, cutBodies } from './whole.js';

export const DRIFT = Object.freeze({ cut: 0.5, weight: 0.6 });

/**
 * @param {{ vp: {width:number,height:number}, held: Array<{id:string, box:object}>, front: (id: string) => number[]|null,
 *   others: Array<{id:string, box:object}> }} q
 * @returns {(pose: object) => number}
 */
export function driftBadness({ vp, held, front, others }) {
  const mine = held.map((h) => h.id);
  const faced = held.map((b) => ({ ...b, front: front(b.id) })).filter((f) => f.front);
  return (pose) => {
    const hidden = held.length > 1 ? Math.max(0, ...hiddenShares(pose, vp, held).values()) : 0;
    const backs = faced.length > 0 ? backsTo(pose, faced).length / faced.length : 0;
    const cut = others.length > 0 && cutBodies(pose, vp, others, mine).length > 0;
    // weighed against the fill, never over it: two thermometers one behind the other (energy c1.u2) were clean only from an
    // angle that left the group at 0.29 of the stage
    return DRIFT.weight * Math.min(1, Math.max(0, hidden - CLEAR.hidden) + CLEAR.back * backs + (cut ? DRIFT.cut : 0));
  };
}
