// Reframing a held shot: the director's look at the actors five times a second (./index.js).
// Split out of the director to keep each file readable. No three.js, no DOM: it runs in node tests.
//
// An actor that lifts, moves or grows while a still shot is held is taken into the frame (eased),
// unless that would shrink the subject to under half its size, or the actor is only passing through.
//
// Rising is not a change to hold (research note 19, round 4, the energy c2.u3 handover): while the
// whole sheet is being raised (the host's 2D to 3D lift, after a gate let the scene down) every
// actor grows from its drawing on the page to its standing model, and the box it had when the shot
// began is the drawing on its slot, often at the page's edge. The union of the two is no place
// anything is drawn: framed, it left the scene in a third of the stage while the fill said 0.9.
// So: while the sheet rises the boxes are looked at again and nothing is taken in; an actor that
// rises alone, in its step, is taken in once it stands, at its standing box only.
//
//   createReframe(env) -> { reset(), sheet(), scan() -> changed }
//     reset()  the shot began: remember every actor's box
//     sheet()  the director's lift went under 1: the whole sheet is rising
//     scan()   look at the actors; true when the held shot must be solved again
//     extras   Map actorId -> the box taken into the frame
//   env: o, getBounds, boxesOf(ids), request() -> the held shot, ctxOf(r), areaOf(r), stageRect(),
//        viewport(), base() -> the solved shot, heldBoxes(), areaKey() -> the key of the stage now

import * as S from './solve.js';

export const SCAN = Object.freeze({ every: 0.2, moved: 0.15, loose: 0.82, over: 1.5, principal: 0.5, rush: 0.5, glide: 0.32, stands: 0.999 });

export function createReframe(env) {
  const { o, getBounds } = env;
  let seen = new Map();      // actorId -> its box when the shot began (or when it last stood still after the lift)
  let extras = new Map();    // actorId -> swept box of an actor that changed during the shot
  let refused = new Set();   // changed actors too far off to take into the frame
  let lastBox = new Map();   // actorId -> its box at the last look
  let rising = false;        // the whole sheet has been rising since the shot began
  let areaSig = '';

  // standing and drawn: a crowd with nobody left is not there to hold in frame
  const standing = (id) => (o.lift(id) ?? 1) >= SCAN.stands && o.shown(id) !== false;

  function reset() {
    seen = new Map();
    for (const id of o.actors()) { const b = getBounds(id); if (b && standing(id)) seen.set(id, b); }
    extras = new Map();
    refused = new Set();
    lastBox = new Map(seen);
    areaSig = env.areaKey();
  }

  /** While the sheet rises: no change is taken in, every standing actor is looked at afresh. */
  function rebase() {
    const had = extras.size > 0;
    reset();
    if (o.actors().every((id) => !getBounds(id) || (o.lift(id) ?? 1) >= SCAN.stands)) rising = false;
    return had;
  }

  function scanNamed(req) {
    let changed = false;
    const vp = env.viewport();
    const rect = env.stageRect();
    const on = env.boxesOf(req.on);
    const ctx = { ...env.ctxOf(req), also: [], free: env.areaOf(req) };
    let alone = 1;
    try { alone = S.framingOf(S.solveShot(req.name, { ...ctx, subject: on, also: env.boxesOf(req.also) }).pose, vp, rect, on).fill; } catch { return false; }
    for (const id of o.actors()) {
      if (req.on.includes(id) || req.also.includes(id) || refused.has(id)) continue;
      const b = getBounds(id);
      if (!b) continue;
      // one rising alone, in its step (or a crowd filling up): taken in once it stands, at its standing box (not swept from its drawing)
      if (!standing(id)) { seen.delete(id); lastBox.delete(id); if (extras.delete(id)) changed = true; continue; }
      const was = seen.get(id);
      if (!was) seen.set(id, b);
      const start = was ?? b;
      const r = Math.max(S.boxRadius(start), 1e-9);
      // a traveller (a charge going round its loop) is not a change to hold in frame
      const prev = lastBox.get(id) ?? b;
      lastBox.set(id, b);
      if (S.length(S.sub(S.boxCentre(b), S.boxCentre(prev))) > SCAN.rush * r) { seen.set(id, b); if (extras.delete(id)) changed = true; continue; }
      const moved = !was || S.length(S.sub(S.boxCentre(b), S.boxCentre(start))) > SCAN.moved * r || Math.abs(S.boxRadius(b) / r - 1) > SCAN.moved;
      if (!moved && !extras.has(id)) continue;
      const had = extras.get(id);
      const swept = S.unionBox([had ?? start, b]);
      if (had && swept.min.every((v, k) => Math.abs(v - had.min[k]) < 1e-6 * r) && swept.max.every((v, k) => Math.abs(v - had.max[k]) < 1e-6 * r)) continue;
      // the subject must not shrink to a speck for the sake of a far-off change
      const others = [...extras].filter(([k]) => k !== id).map(([, v]) => v);
      let trial;
      try { trial = S.solveShot(req.name, { ...ctx, subject: on, also: [...env.boxesOf(req.also), ...others, swept] }); } catch { continue; }
      if (on.length > 0 && S.framingOf(trial.pose, vp, rect, on).fill < SCAN.principal * alone) { refused.add(id); if (extras.delete(id)) changed = true; continue; }
      extras.set(id, swept);
      changed = true;
    }
    return changed;
  }

  function scan() {
    const req = env.request();
    let changed = rising ? rebase() : req.on.length > 0 ? scanNamed(req) : false;
    const sig = env.areaKey();
    if (sig !== areaSig) { areaSig = sig; changed = true; }   // a panel opened, closed or moved
    const base = env.base();
    if (!changed && base) {
      const held = env.heldBoxes();
      const f = S.framingOf(base.pose, env.viewport(), base.rect, held);
      changed = held.length !== base.n || f.over > SCAN.over || f.fill < SCAN.loose * base.fill;
    }
    return changed;
  }

  return {
    reset, scan,
    sheet() { rising = true; },
    get extras() { return extras; },
  };
}
