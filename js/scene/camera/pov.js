// The point of view of the scene director: from the eye of an actor, or over its shoulder.
// A part of the director (./index.js), split out to keep each file readable; it holds the state
// of the point of view and nothing else. No three.js, no DOM: it runs in node tests.
//
// The rules of what may be shown are in ./sight.js. In short: a wire, a crowd, a chart and a body
// that wraps the scene are never looked out of; from the eye only when the target is a fair size,
// face-on, with no other body over the frame and the sight lines free, and the actor is not rushing;
// otherwise over the shoulder, from the side and height where nothing stands before the pair.
//
//   createPov(env) -> { now, pin, plan, enter, exit, leave, update, clock, pending, raising, orbit, zoom }
//     clock(dt): look at where every actor is now (the director calls it five times a second)
//     pending(dt): a point of view waiting for its actor to rise (see below); the director calls it every update
//
// Any object in any action (round 5, critic change 1). A point of view is refused only when the actor has no
// body at all (a crowd with no member left). Otherwise:
//   - a crowd is ridden by one member: the drawn member nearest the camera, followed as it moves, and handed to
//     the nearest member left when it is used up. Members come from o.members(id) => [{ key, box }] (key stable
//     while the member is drawn: its instance slot), else from o.parts(id), one box per drawn member;
//   - an actor (or a named target) that has not risen is raised first: o.raise(id) asks the host to stand it up,
//     and the view is taken as soon as it stands (RAISE.wait seconds at most). With no o.raise it is refused;
//   - a crowd with no member drawn yet (what a run has still to make) waits as long for its first member, while a run is
//     under way (o.playing(); unknown counts as under way); at rest it is refused at once.
//
// A view never claims what it does not show, and never looks at nothing (round 6, critic change 1):
//   - a view that waits (a crowd with no member yet) leaves the view before it and answers with `refused` (the words the
//     chip shows), so the host never says "seeing as" over the director's shot or another actor's view;
//   - an eye looks at a target that stands and is drawn, and only when its picture is full: the drawn share of the frame
//     (./measure.js drawnShare, the eye's own body left out) at least POV_FILL.take. With nothing standing to look at the
//     view is over the actor's shoulder at the actor itself (a holder view), and it looks again (POV_T.bad) until
//     something stands; an eye whose picture thins under POV_FILL.keep for POV_T.bad goes round to the shoulder.
//
//   env (all from the director):
//     o, getBounds, viewport(), refreshViewport(), sceneInfo(), stageRect(), freeRect(), reduced(), rigAz(),
//     subject() -> [ids] of the present shot, selected(), request() -> the present shot request,
//     lastStatic(), cur() / setCur(pose), effective(), started() -> a pose has been applied,
//     veiled(), dip(fn), touch(), grabbed() -> seconds since the learner's hand, clearMoves(),
//     setMove(kind), backTo(request, fromPose | null)

import * as S from './solve.js';
import * as V from './sight.js';
import { drawnShare } from './measure.js';

const DIP = Object.freeze({ out: 0.16, back: 0.22 });
/** The drawn share of the frame (./measure.js) an eye view must have to be taken, under which it is given up, and to which its lens narrows. */
export const POV_FILL = Object.freeze({ take: 0.36, keep: 0.3, aim: 0.5 });
/** From this lift a rising actor is drawn enough to stand beside a holder view's actor in its frame. */
const DRAWN_LIFT = 0.08;
/** An actor in the holder's own stack (their footprints overlap) counts as this many times as far when its company is chosen. */
const STACKED = 4;
/** The share of the stage rectangle a holder view's actor and company take on their binding side (a tall stack is a strip). */
const HOLDER_FILL = 0.94;
/** How much an eye's lens narrows at each try (a share of tan(fov / 2)) while its picture is under POV_FILL.aim. */
const LENS_STEP = 0.1;
const POV_T = Object.freeze({ check: 0.15, bad: 1, ease: 0.25, lens: 0.3 });
const GRAB_PAUSE = 6;
/** Under this lift an actor is still rising off the page (or being let down): a sketch has no eye and is no target. */
const RAISED = 0.999;
/**
 * Why a point of view is not taken or not kept (the runtime shows it in the caption chip); the director's
 * own shot stays. Only `gone`, `none` and `targetGone` are given while the host supplies o.raise: a crowd is ridden, wiring
 * is seen over its shoulder. `none` is given with a view that waits for a crowd's first member (round 6): not taken yet.
 */
export const REFUSE = Object.freeze({
  holder: 'it has not risen off the page yet',
  gone: 'none of it is drawn now',
  none: 'none of it is drawn yet; the view begins when one is',
  target: 'what it would look at has not risen yet',
  targetGone: 'nothing is left of what it would look at',
});
const WIDE = Object.freeze({ name: 'wide', on: [], also: [], look: null, cut: null });
/** Seconds a point of view waits for the host to raise its actor; how far (own sizes) a member may jump and still be the same one. */
export const RAISE = Object.freeze({ wait: 5 });
const RIDE = Object.freeze({ jump: 3 });
const boxParts = (parts) => { const got = Array.isArray(parts) ? parts.filter((b) => b && b.min && b.max) : []; return got.length > 0 ? got : null; };

/**
 * The member of a crowd to ride: the one ridden before when it is still drawn and has not jumped, else the
 * drawn member nearest `near` (the last place of the rider, or the camera when the ride begins). Pure.
 * @param {Array<{key: *, box: {min:number[],max:number[]}}>} members drawn members
 * @param {{key: *, at: number[]}|null} was the rider so far
 * @param {number[]} near a world point
 * @returns {{key: *, at: number[], box: object}|null}
 */
export function pickRider(members, was, near) {
  if (!members || members.length === 0) return null;
  const at = (m) => S.boxCentre(m.box);
  if (was) {
    const same = members.find((m) => m.key === was.key);
    if (same && S.length(S.sub(at(same), was.at)) <= RIDE.jump * Math.max(...S.boxSize(same.box), 1e-9)) return { key: same.key, at: at(same), box: same.box };
  }
  const from = was ? was.at : near;
  let best = members[0];
  for (const m of members) if (S.length(S.sub(at(m), from)) < S.length(S.sub(at(best), from))) best = m;
  return { key: best.key, at: at(best), box: best.box };
}

export function createPov(env) {
  const { o, getBounds } = env;
  let pov = null;
  let pin = null;
  let refused = null;        // { id, why } the last point of view turned down or given up
  let speeds = new Map();    // actorId -> { c, v } its middle at the last look and its speed in own sizes a second
  let waiting = null;        // { id, look, opts, t } a point of view whose actor the host is raising
  const riders = new Map();  // crowdId -> { key, at } the member being ridden

  /** The drawn members of a crowd, [{ key, box }] (its one box when nobody says more); null when the actor is not a crowd. */
  function membersOf(id, whole) {
    if (o.kind(id) !== 'crowd') return null;
    const given = o.members?.(id);
    if (Array.isArray(given)) return given.filter((m) => m && m.box).map((m, i) => ({ key: m.key ?? i, box: m.box }));
    const parts = o.parts(id);
    if (Array.isArray(parts) && parts.length === 0) return [];
    return (boxParts(parts) ?? [whole]).map((box, i) => ({ key: i, box }));
  }
  /**
   * The body a point of view stands in: the actor's box, or for a crowd its rider's (null when no member is drawn).
   * The eye actor's box is read through here, so a crowd is one molecule to the eye and the shoulder; targets keep their whole box.
   */
  function bodyOf(id) {
    const whole = getBounds(id);
    if (!whole) return null;
    const members = membersOf(id, whole);
    if (!members) return whole;
    const eye = env.cur() ? S.eyeOf(env.cur()) : env.sceneInfo().centre;
    const r = pickRider(members, riders.get(id) ?? null, eye);
    if (!r) return null;
    riders.set(id, { key: r.key, at: r.at });
    return r.box;
  }

  /** How fast each actor is going, in its own sizes a second: a view from a rushing eye is a blur. */
  function clock(dt) {
    if (dt <= 0) return;
    const next = new Map();
    for (const id of o.actors()) {
      const b = getBounds(id);
      if (!b) continue;
      const c = S.boxCentre(b);
      const was = speeds.get(id);
      next.set(id, { c, v: was ? S.length(S.sub(c, was.c)) / (dt * Math.max(...S.boxSize(b), 1e-9)) : 0 });
    }
    speeds = next;
  }
  const speed = (id) => speeds.get(id)?.v ?? 0;

  /** Every other body, as sight.js wants them. */
  function bodies(...not) {
    const big = S.POV_RULE.big * env.sceneInfo().radius;
    // a body whose box wraps the scene (a wire loop, whatever the host calls it) is thin: its box says nothing of where it is
    // (unless its drawn points say where it is: a big cut organelle is a wall, sight.js pointCover)
    // (parts may be points, sampled vertices for framing: the sight test takes only the boxes among them)
    return o.actors().filter((k) => !not.includes(k)).map((k) => ({ id: k, box: getBounds(k), kind: o.kind(k), clear: Boolean(o.clear(k)), parts: boxParts(o.parts(k)), pts: o.points?.(k) ?? null }))
      .filter((b) => b.box && o.shown(b.id)).map((b) => (S.boxRadius(b.box) > big && !(b.pts?.length > 0) ? { ...b, kind: 'wire' } : b));
  }

  function leave() {
    if (!pov) return;
    riders.delete(pov.id);
    o.setBody(pov.id, null);
    for (const id of pov.ghosts.keys()) o.setBody(id, null);
    pov = null;
    pin = null;
    o.onPin(null);
  }

  const up = (k) => (o.lift(k) ?? 1) >= RAISED;
  /** Why the point of view of `id` (at `lookId`) may not be taken now; null when it may. */
  function refusal(id, lookId) {
    if (!o.shown(id)) return REFUSE.gone;
    if (!up(id)) return REFUSE.holder;
    if (!lookId || lookId === id || !getBounds(lookId)) return null;
    return !up(lookId) ? REFUSE.target : !o.shown(lookId) ? REFUSE.targetGone : null;
  }
  const lookable = (k) => Boolean(k && getBounds(k) && o.shown(k) && up(k));
  /**
   * What is drawn, one point set per actor (its sampled points, else its box's corners once it stands), `not` left out. The
   * place's own props (trees, a fence) are not counted: pale, they are no picture of the actor's view (round 6: the hot fluid of
   * the energy capstone looked at the sun in an empty sky, 0.22 by pixels, while trees at the edge made it 0.54 on paper).
   */
  function drawnSets(not) {
    const sets = o.actors().filter((k) => k !== not && o.shown(k) !== false).map((k) => {
      const p = o.points?.(k);
      if (Array.isArray(p) && p.length > 0) return p;
      const b = getBounds(k);
      return b && up(k) ? S.boxCorners(b) : null;
    });
    return sets;
  }
  /** The drawn share of the free rectangle under a pose (./measure.js), the eye actor's own body left out: the pixel measure's number. */
  const shareOf = (pose, not) => drawnShare(pose, env.viewport(), env.freeRect?.() ?? env.stageRect(), drawnSets(not)).share;
  /**
   * An eye's lens narrowed (never under POV_RULE.lensMin) until its picture is full (POV_FILL.aim) while its target stays
   * inside the stage rectangle: a target alone in the middle of an empty frame is no picture. -> { fov, share }
   */
  function fillLens(pose, target, not) {
    const rect = env.stageRect();
    const vp = env.viewport();
    let best = { fov: pose.fov, share: shareOf(pose, not) };
    for (let k = 1 - LENS_STEP; best.share < POV_FILL.aim && k > LENS_STEP; k -= LENS_STEP) {
      const fov = 2 * Math.atan(Math.tan((pose.fov * S.DEG) / 2) * k) / S.DEG;
      if (fov < S.POV_RULE.lensMin) break;
      const p = { ...pose, fov };
      const b = S.screenBox(p, vp, S.boxCorners(target));
      if (b.x0 < rect.x || b.x1 > rect.x + rect.width || b.y0 < rect.y || b.y1 > rect.y + rect.height) break;
      best = { fov, share: shareOf(p, not) };
    }
    return best;
  }

  /**
   * A holder view's company: the drawn actor nearest a body (risen or rising, not wiring, not one that wraps the scene),
   * one standing beside it before one in its own stack (the hotplate under a cylinder, the crate on it): a tall stack alone
   * is a strip down the middle of a wide stage.
   */
  function nearestDrawn(id, box) {
    const radius = env.sceneInfo().radius;
    const mid = S.boxCentre(box);
    const over = (b) => [0, 1].every((k) => b.min[k] < box.max[k] && b.max[k] > box.min[k]);
    let best = null;
    for (const k of o.actors()) {
      const b = k === id || o.shown(k) === false || (o.lift(k) ?? 1) < DRAWN_LIFT || o.kind(k) === 'wire' ? null : getBounds(k);
      if (!b || S.boxRadius(b) > S.POV_RULE.big * radius) continue;
      const far = S.length(S.sub(S.boxCentre(b), mid)) * (over(b) ? STACKED : 1);
      if (!best || far < best.far) best = { id: k, box: b, far };
    }
    return best;
  }

  /**
   * Whom an eye with no named target looks at: the step's subject first, then the others, nearest first; a crowd (a heap of
   * molecules is no picture from an eye) after the things, wiring and wrap-rounds last. Only what stands and is drawn.
   */
  function targetsFor(id, eye, radius) {
    const ids = o.actors().filter((k) => k !== id && lookable(k));
    const far = (k) => S.length(S.sub(S.boxCentre(getBounds(k)), eye));
    const first = [...env.subject(), env.selected()].filter((k) => k && k !== id && ids.includes(k));
    const rest = ids.filter((k) => !first.includes(k)).sort((a, b) => far(a) - far(b));
    const wraps = (k) => { const b = getBounds(k); return o.kind(k) === 'wire' || eye.every((v, i) => v >= b.min[i] && v <= b.max[i]) || S.boxRadius(b) > S.POV_RULE.big * radius; };
    const order = [...new Set([...first, ...rest])];
    const heap = (k) => o.kind(k) === 'crowd';
    return [...order.filter((k) => !wraps(k) && !heap(k)), ...order.filter((k) => !wraps(k) && heap(k)), ...order.filter(wraps)];
  }

  const judge = (id, eye, size, lookId, rect) => V.judgeEye({ eye, target: getBounds(lookId), size, viewport: env.viewport(), rect, bodies: bodies(id, lookId), front: V.frontOf(o.kind(lookId), o.front(lookId)) });

  /**
   * Eye or shoulder, and at whom: the first target that stands and that the eye sees well in a full picture (POV_FILL.take),
   * else over the shoulder at the first one; with nothing standing to look at, over the shoulder at the actor itself
   * (look null). An eye never looks at nothing (round 6: the hot reservoir of energy c1.u2 looked along the floor at a
   * bare wall while the others were still rising).
   */
  function plan(id, lookId, mode) {
    const box = bodyOf(id);
    const scene = env.sceneInfo();
    const info = S.povEye(box, o.anchor(id, 'eye'), scene.radius);
    const named = lookId && lookId !== id && lookable(lookId) ? lookId : null;
    const cands = named ? [named] : targetsFor(id, info.eye, scene.radius);
    if (cands.length === 0) return { mode: 'shoulder', look: null, auto: true };
    const seat = V.hasSeat(o.kind(id), box, scene.radius);
    if (mode !== 'shoulder' && seat && (mode === 'eye' || speed(id) <= V.SIGHT.fast)) {
      const rect = env.stageRect();
      for (const k of cands) {
        const j = judge(id, info.eye, info.size, k, rect);
        if ((mode === 'eye' || j.ok) && fillLens(j.pose, getBounds(k), id).share >= POV_FILL.take) return { mode: 'eye', look: k, auto: !named };
      }
    }
    return { mode: 'shoulder', look: cands[0], auto: !named };
  }

  function enter(id, lookId, { transition, mode } = {}) {
    if (!id || !getBounds(id)) throw new Error(`shot-empty: no bounds for the point of view of ${id}`);
    waiting = null;
    // a sketch still on the page, or a target that has not risen: the host is asked to raise it, and the view is taken when it stands
    const why = refusal(id, lookId);
    const low = [id, lookId].filter((k, i) => k && (i === 0 || k !== id) && getBounds(k) && o.shown(k) && !up(k));
    if (why && why !== REFUSE.gone && why !== REFUSE.targetGone && low.length > 0 && typeof o.raise === 'function') {
      for (const k of low) o.raise(k);
      waiting = { id, look: lookId ?? null, opts: { transition, mode }, t: 0 };
      refused = null;
      env.touch();
      return { transition: 'raise', seconds: RAISE.wait, name: 'pov', mode: null, look: lookId ?? null, varied: false, raising: true };
    }
    // a crowd with no member drawn yet (the water a run has still to make): while a run is under way the view waits for its
    // first member; it says so (`refused`, the chip's words) and leaves the view before it, so no chip says "seeing as" over
    // another picture (round 6: energy c2.u3 "Seeing as Water" over the director's shot, "as Glucose" over the mitochondrion's)
    if (why === REFUSE.gone && o.kind(id) === 'crowd') {
      if (pov) exit({ transition: 'cut' });
      if (o.playing?.() === false) {
        refused = { id, why: REFUSE.gone };
        return { transition: 'refused', seconds: 0, name: 'pov', mode: null, look: lookId ?? null, varied: false, refused: REFUSE.gone };
      }
      if (!up(id)) o.raise?.(id);
      waiting = { id, look: lookId ?? null, opts: { transition, mode }, t: 0, empty: true };
      refused = { id, why: REFUSE.none };
      env.touch();
      return { transition: 'wait', seconds: RAISE.wait, name: 'pov', mode: null, look: lookId ?? null, varied: false, raising: true, refused: REFUSE.none };
    }
    // a crowd used up (no body at all), or nothing to raise it with: the director's shot stays, with the reason
    if (why || !bodyOf(id)) {
      const said = why ?? REFUSE.gone;
      refused = { id, why: said };
      if (pov) exit({ transition: 'cut' });
      return { transition: 'refused', seconds: 0, name: 'pov', mode: null, look: lookId ?? null, varied: false, refused: said };
    }
    refused = null;
    env.refreshViewport();
    const first = plan(id, lookId, mode);
    const go = (how) => {
      const prev = pov ? pov.prev : env.request();
      const from = how === 'arc' && env.cur() ? env.effective() : null;
      leave();
      env.clearMoves();
      const p = how === 'arc' ? first : plan(id, lookId, mode);
      pov = { id, look: p.look, mode: p.mode, prev, eye: null, dir: null, head: null, yaw: 0, pitch: 0, lens: 1, fov: null, turn: null, rise: null, body: p.mode === 'eye' ? 'hidden' : null,
        checkT: Infinity, badT: 0, goneT: 0, auto: p.auto, ghosts: new Map(), settled: false, forced: mode === 'eye', goal: null, snap: false, fly: from && p.mode === 'shoulder' ? { from, t: 0, seconds: 1.2 } : null };
      o.setBody(id, pov.body);
      pin = `seen from: ${o.name(id)}`;
      o.onPin(pin);
      env.setMove(how);
      o.onShot({ name: 'pov', asked: 'pov', on: [id], look: p.look, transition: how, mode: p.mode });
      update(0);
      if (pov?.fly && pov.goal) pov.fly.seconds = S.chooseMove(from, pov.goal).seconds;
    };
    env.touch();
    const how = transition ?? (!env.started() ? 'cut' : first.mode === 'shoulder' && !env.reduced() ? 'arc' : 'dip');
    if (how === 'dip') { env.dip(() => go('dip')); return { transition: 'dip', seconds: DIP.out + DIP.back, name: 'pov', mode: first.mode, look: first.look, varied: false }; }
    go(how === 'arc' || how === 'line' ? 'arc' : 'cut');
    return { transition: how === 'cut' ? 'cut' : 'arc', seconds: pov?.fly?.seconds ?? 0, name: 'pov', mode: first.mode, look: first.look, varied: false };
  }

  function exit({ transition } = {}) {
    if (!pov) return false;
    const back = pov.prev ?? env.lastStatic() ?? WIDE;
    const arc = !transition && pov.mode === 'shoulder' && !env.reduced();
    const go = () => { const from = arc ? env.cur() : null; leave(); env.backTo(back, from); };
    env.touch();
    if (transition === 'cut' || arc) go(); else env.dip(go);
    return true;
  }

  /** The eye sees its target badly for too long: go round to the shoulder, through a dip. */
  function toShoulder() {
    if (!pov || pov.mode !== 'eye') return;
    const turn = () => {
      if (!pov) return;
      for (const id of pov.ghosts.keys()) o.setBody(id, null);
      pov.ghosts.clear();
      pov.mode = 'shoulder'; pov.body = null; pov.turn = null; pov.rise = null; pov.yaw = 0; pov.pitch = 0; pov.lens = 1; pov.fly = null; pov.snap = true; pov.badT = 0;
      o.setBody(pov.id, null);
      o.onShot({ name: 'pov', asked: 'pov', on: [pov.id], look: pov.look, transition: 'dip', mode: 'shoulder' });
    };
    if (!env.veiled()) env.dip(turn);
  }
  /** A holder view whose actor now has something standing to look at, in a full picture: into the eye, through a dip. */
  function toEye() {
    if (!pov || pov.mode !== 'shoulder') return;
    const turn = () => {
      if (!pov) return;
      pov.mode = 'eye'; pov.body = 'hidden'; pov.eye = null; pov.dir = null; pov.head = null; pov.fov = null; pov.fillFov = null; pov.turn = null; pov.rise = null;
      pov.yaw = 0; pov.pitch = 0; pov.lens = 1; pov.fly = null; pov.badT = 0; pov.checkT = Infinity; pov.settled = false;
      o.setBody(pov.id, 'hidden');
      o.onShot({ name: 'pov', asked: 'pov', on: [pov.id], look: pov.look, transition: 'dip', mode: 'eye' });
    };
    if (!env.veiled()) env.dip(turn);
  }

  function updateShoulder(dt, box, targetBox) {
    const vp = env.viewport();
    // a holder view (nothing standing to look at) frames the actor with the nearest thing drawn beside it, rising or not: the
    // actor alone, a crate at four fifths of the frame, was a close-up of nothing legible (round 6)
    const near = targetBox ? null : nearestDrawn(pov.id, box);
    const others = bodies(pov.id, pov.look ?? near?.id);
    const q = { actor: box, target: targetBox ?? near?.box ?? null, viewport: vp, rect: env.stageRect(), here: env.rigAz(), bodies: others, yaw: pov.yaw, pitch: pov.pitch, zoom: pov.lens, drawn: (pose) => shareOf(pose, null), ...(targetBox ? {} : { fill: HOLDER_FILL }) };
    let view = V.shoulderPick({ ...q, turn: pov.turn, rise: pov.rise });
    // a side that has gone bad (a body has come before the pair) is given up after a second for a better one
    pov.checkT += dt;
    if (pov.turn !== null && pov.checkT >= POV_T.check) {
      const step = Number.isFinite(pov.checkT) ? pov.checkT : 0;
      pov.checkT = 0;
      pov.badT = view.covered || view.hidden > V.SIGHT.hidden ? pov.badT + step : 0;
      if (pov.badT >= POV_T.bad && env.grabbed() > GRAB_PAUSE) {
        const again = V.shoulderPick(q);
        if (!again.covered && again.hidden < view.hidden - 0.1) view = again;
        pov.badT = 0;
      }
    }
    pov.turn = view.turn;
    pov.rise = view.rise;
    pov.goal = view.pose;
    const was = env.cur();
    let next;
    if (pov.fly) {
      pov.fly.t += dt;
      const u = Math.min(1, pov.fly.t / pov.fly.seconds);
      next = S.interpPose(pov.fly.from, view.pose, S.easeInOut(u), 'arc');
      if (u >= 1) pov.fly = null;
    } else if (pov.snap || !was || dt === 0 || env.reduced()) next = view.pose;
    else next = S.poseNear(was, view.pose) ? view.pose : S.interpPose(was, view.pose, S.smoothing(dt, POV_T.ease), 'arc');
    env.setCur(next);
    pov.snap = false;
    pov.settled = !pov.fly && Boolean(was) && S.poseNear(was, view.pose, 1e-4) && S.poseNear(next, view.pose, 1e-4);
  }

  /**
   * A target the eye chose for itself that is gone or let down (a crowd used up by the run): a second, then another.
   * (A target the step named stays: the step is about it, used up or not. The director keeps drawing frames through
   * that second, pov.waiting(): with frames on demand and the run over, the second never ended in the browser.)
   */
  function retarget(dt) {
    // a holder view (nothing stood to look at) looks again until something stands (round 6)
    const holder = pov.auto && !pov.look;
    if (!pov.auto || (!holder && lookable(pov.look))) { pov.goneT = 0; return; }
    pov.goneT += dt;
    if (pov.goneT < POV_T.bad) return;
    pov.goneT = 0;
    const p = plan(pov.id, null, pov.mode === 'shoulder' && !holder ? 'shoulder' : undefined);
    if (p.look === pov.look) return;
    pov.look = p.look ?? null;   // nothing else to look at: over the shoulder at the actor alone
    pov.turn = null; pov.rise = null; pov.settled = false;
    if (p.mode === 'shoulder' && pov.mode === 'eye') toShoulder();
    else if (p.mode === 'eye' && pov.mode === 'shoulder') toEye();
    else o.onShot({ name: 'pov', asked: 'pov', on: [pov.id], look: pov.look, transition: 'arc', mode: pov.mode });
  }

  function update(dt) {
    // the actor one looks out of is let down onto the page or used up: back to the director's shot, and say why
    const lost = refusal(pov.id, null);
    if (lost) { refused = { id: pov.id, why: lost }; exit({ transition: 'cut' }); return; }
    const box = bodyOf(pov.id);
    if (!box) { refused = { id: pov.id, why: REFUSE.gone }; exit({ transition: 'cut' }); return; }
    retarget(dt);
    if (!pov) return;
    const scene = env.sceneInfo();
    const vp = env.viewport();
    const targetBox = pov.look ? getBounds(pov.look) : null;
    if (pov.mode === 'shoulder') { updateShoulder(dt, box, targetBox); return; }
    const info = S.povEye(box, o.anchor(pov.id, 'eye'), scene.radius);
    const eyeWas = pov.eye;
    pov.eye = pov.eye ? S.mix(pov.eye, info.eye, Math.min(1, S.POV.follow * dt)) : info.eye;
    let heading = o.heading(pov.id);
    if (heading && S.length(heading) > 1e-9) {
      heading = S.unit(heading);
      if (pov.head && S.dot(heading, pov.head) < 0) heading = S.scale(heading, -1);   // an oscillator does not whip round
      pov.head = pov.head ? S.unit(S.mix(pov.head, heading, S.smoothing(dt, 0.4)), heading) : heading;
    }
    const target = targetBox ? S.boxCentre(targetBox) : null;
    const goal = S.povLook(pov.eye, { target, heading: pov.head, centre: scene.centre });
    const dirWas = pov.dir;
    if (!pov.dir) pov.dir = goal;
    else if (!env.reduced()) pov.dir = S.turnToward(pov.dir, goal, S.POV.turn * dt);
    const lookDir = S.lookOffset(pov.dir, pov.yaw, pov.pitch);
    // the lens narrows until the target is a fair share of the frame
    const rect = env.stageRect();
    const seenNow = targetBox ? S.eyeView(pov.eye, targetBox, info.size, vp, rect) : null;
    // (narrowed further, at each check, until the picture is full: fillLens)
    const fovGoal = seenNow ? Math.min(seenNow.fov, pov.fillFov ?? Infinity) : S.LENS.pov;
    const fovWas = pov.fov;
    pov.fov = pov.fov === null || env.reduced() ? fovGoal : pov.fov + (fovGoal - pov.fov) * S.smoothing(dt, POV_T.lens);
    const shift = [2 * (rect.x + rect.width / 2) / vp.width - 1, 1 - 2 * (rect.y + rect.height / 2) / vp.height];
    env.setCur({ ...S.povPose(pov.eye, lookDir, info.size, S.clamp(pov.fov * pov.lens, 16, 96)), shift });
    pov.settled = Boolean(eyeWas && dirWas) && S.length(S.sub(eyeWas, pov.eye)) < 1e-5 * (1 + info.size) && S.length(S.sub(dirWas, pov.dir)) < 1e-5 && Math.abs((fovWas ?? fovGoal) - pov.fov) < 1e-3;
    pov.checkT += dt;
    if (pov.checkT < POV_T.check) return;
    const step = Number.isFinite(pov.checkT) ? pov.checkT : 0;
    pov.checkT = 0;
    // a view that has gone bad (the target wrapped round the eye, edge-on, a speck, a body over the
    // frame, the eye rushing along) is given up for the shoulder
    const others = bodies(pov.id, pov.look);
    // (a picture thinned under POV_FILL.keep, the target walked off or shrunk to a speck among nothing, is bad too: round 6)
    const fit = seenNow ? fillLens({ ...env.cur(), fov: seenNow.fov }, targetBox, pov.id) : null;
    pov.fillFov = fit ? fit.fov : null;
    const thin = (fit ? fit.share : shareOf(env.cur(), pov.id)) < POV_FILL.keep;
    const bad = !targetBox || thin || !V.judgeEye({ eye: pov.eye, target: targetBox, size: info.size, viewport: vp, rect, bodies: others, front: V.frontOf(o.kind(pov.look), o.front(pov.look)) }).ok || speed(pov.id) > V.SIGHT.fast;
    pov.badT = bad && !pov.forced && env.grabbed() > GRAB_PAUSE ? pov.badT + step : 0;
    if (pov.badT >= POV_T.bad) { toShoulder(); return; }
    // what still stands a little in the way is drawn as a ghost
    const sightEnd = target ?? S.add(pov.eye, S.scale(lookDir, scene.radius));
    const blocking = new Set(S.occluders(pov.eye, sightEnd, others.filter((b) => b.kind !== 'wire')));
    for (const id of blocking) { if (!pov.ghosts.has(id)) o.setBody(id, 'ghost'); pov.ghosts.set(id, 0); }
    for (const [id, clear] of [...pov.ghosts]) {
      if (blocking.has(id)) continue;
      if (clear + step >= 0.6) { pov.ghosts.delete(id); o.setBody(id, null); } else pov.ghosts.set(id, clear + step);
    }
  }

  return {
    now: () => pov,
    pin: () => pin,
    /** The last point of view turned down or given up, { id, why }, or null since one was taken. */
    refused: () => refused,
    /** A target is gone and the second before choosing again is running: the director must keep drawing frames for it. */
    waiting: () => Boolean(pov && pov.auto && pov.look && !lookable(pov.look)),
    plan, enter, exit, leave, update, clock,
    /** A view whose actor is being raised: taken as soon as it stands, given up (with the reason) after RAISE.wait seconds. */
    pending(dt) {
      if (!waiting) return;
      waiting.t += Math.max(0, dt);
      const { id, look, opts } = waiting;
      const ready = up(id) && o.shown(id) && (!look || !getBounds(look) || up(look));
      if (ready) { waiting = null; enter(id, look, opts); return; }
      if (waiting.t >= RAISE.wait || !getBounds(id)) {
        refused = { id, why: waiting.empty ? REFUSE.gone : REFUSE.holder };
        waiting = null;
        o.onPin(null);   // the host's chip leaves "seeing as"
        o.onRefuse?.(id, refused.why);   // and says why (a view given up after waiting has no caller left to tell)
      }
    },
    /** The actor whose view waits for it to rise, or null. */
    raising: () => waiting?.id ?? null,
    /** Forget a view that waits (a new shot, the step moved on). */
    cancel() { waiting = null; },
    /** The learner looks around (radians). */
    orbit(dx, dy) { pov.yaw += dx; pov.pitch = S.clamp(pov.pitch + dy, -S.POV.pitch, S.POV.pitch); pov.settled = false; },
    zoom(k) { pov.lens = S.clamp(pov.lens * k, 0.4, 1.6); pov.settled = false; },
  };
}
