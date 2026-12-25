// The 2D to 3D lift of a lesson room (research notes 18, C.2 and 19, open item 2): a thin host that
// raises the lesson's scene (js/scene, mu-scene/1) out of its plate. The lift is registered: each
// actor's drawing starts exactly on the picture its plate node carries (same place, same size),
// the plate's own picture leaves the page at that instant, the drawing peels and flies to where its
// prop stands while the plate gives way to the scene's ground and the camera dollies off the flat
// view. Lowering runs the same way back. The actors leave the page in turn, in the order the plate is
// read; an actor with no node rises from its picture in the cast strip. A lesson step that is not a scene
// step's own hides that step's callout (its text is about something else) while the camera drifts, and the
// caption names that lesson step (ctx.title) instead of the scene step's sentence. While the scene is up the
// plate under it is inert: nothing covered takes the keyboard.
//
//   popout(plateEl, instrument, ctx) -> { ok, reason, set(p), setStep(stepId), select(nodeId), setVars(v), vars(), resize(), destroy(), handle, state }
//     plateEl     the element the layer covers (the room hands its figure)
//     instrument  the instrument on stage (its nodes are tied to actors: scene-link.js linkActors)
//     ctx         { scene, steps: [lessonStepId], step, reducedMotion, seed, words, sceneWords,
//                   onSelect(nodeId|null), onEvent(e), onVar(name, value, vars),
//                   pictures() -> [{ nodeId, actorId?, prop?, variant?, box: { x, y, width, height } }]   the plate's node
//                     pictures on screen now, viewport pixels (js/plate/pictures.js nodePictures)
//                   hide(nodeIds, hidden)   take those pictures off the plate, or put them back (hidePictures)
//                   focus(stepId) -> [nodeId]   what a lesson step is about, for the camera
//                   title(stepId) -> string     a lesson step's own title, for the caption while the camera drifts
//                   dock        an element outside the stage for the learner's controls; without one they
//                               stand in a card on the stage and the labels keep off it }
//   set(p)        the room's 2D to 3D slider. 0: the plate alone, the scene hidden and asking for no
//                 frames. Between: no actor stands higher than p. 1 reached in one go: the lift plays
//                 by itself; 0 reached in one go from 1: it plays back, then the layer goes.
//   setStep(id)   the lesson moved: the scene goes to the scene step that lesson step shows. Before the
//                 first scene step the whole scene stands in its establish shot. A lesson step with no
//                 scene step of its own still moves the camera, slowly, to what it is about.
//   state         { open, step, steps, shot, pov, playing, faults, calls, dpr, lift, ground, linked, vars } for checks
//
// The layer carries the scene's own caption capsule (Back, Run, Step to the next event, Tick). The
// learner's sliders (the variables of the rule) and the point of view onto any actor stand in the
// dock, outside the picture. All text on the layer belongs to a callout, a pin, a readout or the caption.
//
// The dock is built from the scene's own spec at once (dockSource), so it has its rows, and its height, the moment it comes in at
// the first notch of the slider; it is not filled again when the scene has loaded, and it keeps that height through the lift.

import { mountScene } from '../scene/index.js';
import { stageAvailable } from './look.js';
import { sceneStepFor, canPop, popRefusal, actorOfNode, nodeOfActor, linkActors, driftShot } from './scene-link.js';

export { canPop, popRefusal, sceneStepFor, linkActors, driftShot } from './scene-link.js';

const UNMASK_MOST = 40;        // animation frames at most that a fresh layer waits for the scene's first frame
const OPEN_SECONDS = 3;          // the lift playing by itself (the actors leave the page in turn, about two at once)
const CLOSE_SECONDS = 1.3;       // and playing back
const HOLD_MS = 140;             // the drawings lie on the plate's pictures for this long before anything moves
const EASE = 1.5;                // the first tenth of the lift takes a fifth of the time: the eye sees what leaves the page
const PICTURE_FILL = 0.86;       // a picture's strokes fill this share of its square (js/plate/picture.js)
const PANEL_MIN_WIDTH = 720;     // a narrower stage starts with the card folded (only when there is no dock)
const REFRESH_MS = 250;

const WORDS = Object.freeze({
  card: 'Try it', pov: 'See it as', director: 'The director’s shot', turn: 'Your turn', failed: 'The scene could not be shown',
});

/**
 * The caption's sentence: the scene's title before its first step, the lesson step's own title while the camera drifts on a
 * lesson step that is not this scene step's (critic r4, 6: the pill kept "The median has not moved" beside text about 68 %),
 * else undefined (the scene step's own callout).
 * @param {number} index @param {boolean} drifting @param {{ title?: string }} scene @param {() => string|undefined} title
 * @returns {string|undefined}
 */
export function captionFor(index, drifting, scene, title) {
  if (index === -1) return scene?.title ?? '';
  if (!drifting) return undefined;
  let said;
  try { said = title?.(); } catch { said = undefined; }
  return typeof said === 'string' ? said : '';
}

/**
 * While the scene covers the plate, everything else in the plate's figure is inert: no hidden bench part, spot or slider takes
 * the keyboard (platform r4, 1). Lowered, it is given back.
 * @param {HTMLElement} plateEl @param {HTMLElement} layer @param {boolean} on
 */
export function cover(plateEl, layer, on) {
  for (const child of [...plateEl.children]) {
    if (child === layer) continue;
    if (on) { if (!child.inert) { child.inert = true; child.dataset.muCovered = '1'; } } else if (child.dataset.muCovered === '1') { child.inert = false; delete child.dataset.muCovered; }
  }
}

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

/**
 * What the dock shows, read from the scene's spec alone (the mounted scene's handle.vars() and actors() say the same once built).
 * @param {object} scene mu-scene/1 @returns {{ actors: { id: string, name: string }[], vars: { name: string, label: string, unit: string, type: string, min: number, max: number, value: number }[] }}
 */
export function dockSource(scene) {
  const actors = (scene?.actors ?? []).filter((a) => typeof a?.id === 'string').map((a) => ({ id: a.id, name: a.name ?? a.id }));
  const vars = Object.entries(scene?.rule?.vars ?? {}).map(([name, v]) => ({ name, label: v?.label ?? name, unit: v?.unit ?? '', type: v?.type ?? 'real', min: Number(v?.min ?? 0), max: Number(v?.max ?? 1), value: Number(v?.init ?? v?.min ?? 0) }));
  return { actors, vars };
}

/** A value wider than this (characters) gives its slider two cells of the dock's row. */
export const WIDE_VALUE = 7;

/**
 * The most characters a slider's value takes, over its range (the low end, the high end and a middle step), with its unit.
 * @param {{ min: number, max: number, unit?: string, type?: string }} v @returns {number}
 */
export function valueWidth(v) {
  const unit = v.unit ? ` ${v.unit}` : '';
  const mid = v.type === 'int' || v.type === 'enum' ? Math.round((v.min + v.max) / 2) : (v.min + v.max) / 2 + (v.max - v.min) / 100;
  return Math.max(...[v.min, v.max, mid].map((x) => `${fmt(x)}${unit}`.length));
}

/**
 * The dock's rows: the point of view first (first in the row and in the keyboard's order), then one slider per variable, its
 * value beside the track (never under the thumb). Returns the parts a live dock binds.
 * @param {HTMLElement} body @param {{ actors: object[], vars: object[] }} src @param {object} words
 */
export function dockRows(body, src, words) {
  body.replaceChildren();
  const povBox = el('label', 'mu-popout__var mu-popout__var--pov');
  povBox.append(el('span', 'mu-popout__varname', words.pov));
  const pov = el('select', 'mu-select mu-popout__pov');
  pov.dataset.act = 'scene-pov';
  const first = el('option', '', words.director);
  first.value = '';
  pov.append(first);
  for (const a of src.actors) { const o = el('option', '', a.name); o.value = a.id; pov.append(o); }
  povBox.append(pov);
  body.append(povBox);
  const rows = new Map();
  for (const v of src.vars) {
    const box = el('label', 'mu-popout__var');
    box.dataset.var = v.name;
    const name = el('span', 'mu-popout__varname', v.label);
    name.title = v.label; // in the dock a long name is cut: the whole of it stays to hand
    const tag = el('span', 'mu-popout__turn', words.turn);
    tag.hidden = true;
    const out = el('output', 'mu-popout__varvalue mu-value', `${fmt(v.value)}${v.unit ? ` ${v.unit}` : ''}`);
    // as wide as the widest value it will show, so the track does not grow or shrink under the thumb as it moves; a long one
    // ("12 molecules") takes two cells of the row, so its track is not squeezed to a stub
    const widest = valueWidth(v);
    out.style.minWidth = `${widest}ch`;
    if (widest > WIDE_VALUE) box.dataset.wide = '1';
    const input = el('input', 'mu-scrub mu-popout__range');
    input.type = 'range';
    input.min = String(v.min);
    input.max = String(v.max);
    input.step = v.type === 'int' || v.type === 'enum' ? '1' : String((v.max - v.min) / 100 || 0.01);
    input.value = String(v.value);
    input.dataset.act = 'scene-var';
    input.setAttribute('aria-label', v.label);
    box.append(name, tag, input, out);
    body.append(box);
    rows.set(v.name, { box, input, out, tag, shown: v.value, v });
  }
  return { pov, rows };
}

function fmt(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (Number.isInteger(v)) return String(v);
  return a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 0.1 ? v.toFixed(2) : v.toPrecision(2);
}

/**
 * @param {HTMLElement} plateEl @param {object} instrument @param {object} [ctx]
 * @returns {object} the handle described in the header; `ok: false` with a `reason` when no scene can be shown
 */
export function popout(plateEl, instrument, ctx = {}) {
  const scene = ctx.scene ?? null;
  const words = { ...WORDS, ...(ctx.words ?? {}) };
  const refusal = popRefusal(instrument, ctx.words, scene);
  const dead = (reason) => ({ ok: false, reason, set() {}, setStep() {}, select() {}, setVars() {}, vars: () => ({}), setView() {}, resize() {}, destroy() {}, handle: null, state: null });
  if (refusal) return dead(refusal);
  if (!stageAvailable()) return dead('This browser has no WebGL 2, so the plate stays flat.');

  const lessonSteps = Array.isArray(ctx.steps) ? ctx.steps : [];
  const reduced = ctx.reducedMotion === true;
  const docked = ctx.dock instanceof HTMLElement;
  const layer = el('div', 'mu-popout');
  layer.hidden = true;
  const host = el('div', 'mu-popout__scene');
  // docked: a row of controls under the stage; else a card that folds, on the stage
  const card = el(docked ? 'div' : 'details', docked ? 'mu-popout__dock' : 'mu-popout__card');
  const body = el('div', 'mu-popout__cardbody');
  if (docked) {
    card.setAttribute('role', 'group'); card.setAttribute('aria-label', words.card); card.hidden = true; card.append(body);
    ctx.dock.append(card);
  } else card.append(el('summary', 'mu-popout__cardhead', words.card), body);
  const fault = el('p', 'mu-popout__fault');
  fault.hidden = true;
  fault.setAttribute('role', 'status');
  layer.append(host, ...(docked ? [] : [card]), fault);
  plateEl.append(layer);

  let p = 0;
  let stepId = ctx.step ?? null;
  let index = -2;          // the scene step on show; -1: before the first (the establish shot); -2: not placed yet
  let drifting = false;    // the lesson step on show is not this scene step's own: the camera drifts, the caption names the lesson step
  let held = 0;            // lesson steps passed on this scene step without one of its own
  let ready = false;
  let destroyed = false;
  let moving = 0;          // requestAnimationFrame id of the lift playing by itself, either way
  let capNow = 1;          // the cap while it plays (so that turning back starts from where it is)
  let timer = 0;
  let instrumentNow = instrument;
  let pendingSelect;
  let kept = null;         // slider positions handed in from outside, until the scene has taken them
  let links = {};          // actorId -> nodeId, as last measured
  let away = [];           // node ids whose pictures are off the plate
  const rows = new Map();
  let povSelect = null;

  const freeRect = () => {
    const w = layer.clientWidth; const h = layer.clientHeight;
    const cap = layer.querySelector('.mu-caption');
    const bottom = cap && cap.offsetHeight > 0 ? cap.offsetTop - 8 : h;
    // a card on the stage is a keep-out of the director (ctx.keepOut): it picks the clear rectangle itself
    const taken = 0;
    return { x: 0, y: 0, width: Math.max(160, w - taken), height: Math.max(120, bottom) };
  };

  /** Where the plate shows each actor now, in the scene's own pixels; the plate's copies leave the page. */
  function measure() {
    let pictures = [];
    try { pictures = ctx.pictures?.() ?? []; } catch { pictures = []; }
    const seen = new Map();
    for (const pic of pictures) if (pic && typeof pic.nodeId === 'string' && pic.box && pic.box.width > 1 && !seen.has(pic.nodeId)) seen.set(pic.nodeId, pic);
    const labels = new Map((instrumentNow?.nodes ?? []).map((n) => [n.id, n.label ?? n.id]));
    links = linkActors(scene, instrumentNow?.id, [...seen.values()].map((pic) => ({ id: pic.nodeId, label: labels.get(pic.nodeId), prop: pic.prop ?? null, variant: pic.variant ?? null, actor: pic.actorId ?? null })));
    const origin = handle.element.getBoundingClientRect();
    const rects = {};
    for (const [actor, node] of Object.entries(links)) {
      const b = seen.get(node).box;
      const side = Math.min(b.width, b.height) * PICTURE_FILL;
      rects[actor] = { x: b.x + b.width / 2 - side / 2 - origin.left, y: b.y + b.height / 2 - side / 2 - origin.top, w: side, h: side };
    }
    const gone = Object.values(links);
    if (gone.length !== away.length || gone.some((id, i) => id !== away[i])) { hide(false); away = gone; }
    hide(true);
    return { rects };
  }
  function hide(on) { if (away.length > 0) { try { ctx.hide?.(away, on); } catch { /* the plate keeps its pictures */ } } }

  const handle = mountScene(host, scene, {
    seed: ctx.seed ?? scene.id,
    reducedMotion: reduced,
    autoplay: !reduced,
    words: ctx.sceneWords,
    free: freeRect,
    say: () => captionFor(index, drifting, scene, () => ctx.title?.(stepId)),
    // no callout, pin or readout goes under a card that stands on the stage
    keepOut: () => (!docked && card.offsetWidth > 0 ? [{ x: card.offsetLeft - 6, y: card.offsetTop - 6, w: card.offsetWidth + 12, h: card.offsetHeight + 12 }] : []),
    onSelect: (id) => { ctx.onSelect?.(nodeOfActor(scene, instrumentNow?.id, id) ?? links[id] ?? null); },
    onEvent: (e) => { if (e?.type === 'pov') syncPov(); ctx.onEvent?.({ ...e, scene: true }); },
    onStep: () => { invite(); refresh(); },
  });
  buildCard(dockSource(scene)); // the dock has its rows, and its height, before the scene has drawn

  function syncPov() {
    if (!povSelect || !ready) return;
    const now = handle.stats.pov ?? '';
    if (povSelect.value !== now) povSelect.value = now;
  }

  /** The control a handover step hands to the learner is marked. */
  function invite() {
    if (!ready) return;
    const invited = new Set(index < 0 ? [] : handle.steps()[handle.stats.step]?.invite ?? []);
    for (const [name, row] of rows) {
      const on = invited.has(name);
      if (row.box.dataset.invited === (on ? '1' : '0')) continue;
      row.box.dataset.invited = on ? '1' : '0';
      row.tag.hidden = !on;
      if (on && !docked) card.open = true;
      if (on && docked && !card.hidden) row.box.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  const varsNow = () => Object.fromEntries(handle.vars().map((v) => [v.name, v.value]));

  function refresh() {
    if (!ready || destroyed) return;
    for (const v of handle.vars()) {
      const row = rows.get(v.name);
      if (!row || row.shown === v.value || document.activeElement === row.input) continue;
      row.shown = v.value;
      row.input.value = String(v.value);
      row.out.textContent = `${fmt(v.value)}${v.unit ? ` ${v.unit}` : ''}`;
    }
    syncPov();
  }

  /** The dock's rows (dockRows), bound to the scene once it is there: from the spec at once, from the built scene when ready. */
  function buildCard(src) {
    rows.clear();
    // the point of view first: it stands first in the row, so it comes first in the keyboard's order too
    const made = dockRows(body, src, words);
    povSelect = made.pov;
    povSelect.addEventListener('change', () => { if (!ready) return; handle.pov(povSelect.value || null); handle.element.focus({ preventScroll: true }); });
    for (const [name, row] of made.rows) {
      const { input, out, v } = row;
      input.addEventListener('input', () => {
        if (!ready) return;
        const value = Number(input.value);
        row.shown = value;
        out.textContent = `${fmt(value)}${v.unit ? ` ${v.unit}` : ''}`;
        handle.setVar(name, value);
      });
      // let go: the setting is the learner's, and the room keeps it (ledger, address)
      input.addEventListener('change', () => { if (ready) ctx.onVar?.(name, Number(input.value), varsNow()); });
      rows.set(name, row);
    }
  }

  /** A lesson step with no scene step of its own: the camera goes, slowly, to what the step is about. */
  function drift() {
    if (!ready || layer.hidden || p < 1 || reduced) return;
    held += 1;
    let nodes = [];
    try { nodes = ctx.focus?.(stepId) ?? []; } catch { nodes = []; }
    const byNode = new Map(Object.entries(links).map(([actor, node]) => [node, actor]));
    const subjects = nodes.map((id) => actorOfNode(scene, instrumentNow?.id, id) ?? byNode.get(id) ?? null).filter(Boolean);
    const row = index >= 0 ? handle.steps()[index] : null;
    const group = [row?.on ?? []].flat().concat(row?.actor ?? []).filter((id) => typeof id === 'string');
    const shot = driftShot(subjects, handle.actors().filter((a) => a.lift > 0.5).map((a) => a.id), held, group);
    if (shot) handle.setShot(shot.name, { on: shot.on, moving: true });
  }

  /** Back on the scene step's own lesson step: its own shot again. */
  function reshoot() {
    const row = index >= 0 ? handle.steps()[index] : null;
    held = 0;
    if (row && ready && !layer.hidden) handle.setShot(row.shot, { on: row.on ?? undefined });
  }

  /** Bring the scene to the scene step the lesson step shows. */
  function follow(play, stepped = false) {
    if (!ready) return;
    const want = sceneStepFor(scene, lessonSteps, stepId);
    // a lesson step that is not this scene step's own: its callout speaks of something else, so it goes
    const own = want >= 0 && handle.steps()[want]?.for === stepId;
    drifting = want >= 0 && !own;
    if (want === index && !play) { if (stepped) { handle.quiet(!own); if (!own) drift(); else reshoot(); } return; }
    const moved = want !== index;
    index = want;
    held = 0;
    handle.establish(want < 0);
    if (want < 0) {
      // the lesson has not come to the scene yet: the whole of it stands, filmed from its establish shot
      handle.goTo(0);
      handle.pause();
      handle.seek(0);
    } else if (moved || play) {
      handle.goTo(want);
      if (p < 1 || layer.hidden) handle.pause();
      if (drifting) handle.quiet(true); // landed on a lesson step after its scene step: that step's callout speaks of something else
    }
    invite();
    refresh();
  }

  /**
   * Keep the layer's canvas hidden (the plate shows through) until the scene has drawn at least one frame since the layer
   * appeared, two animation frames at the least. Integrator r5: two frames alone were not enough on a loaded GPU, and the
   * walk caught one frame of the scene's own paper over the whole plate (r5/final/st-c1.u1-lift-00.png).
   */
  function unmaskWhenDrawn() {
    layer.dataset.fresh = '1';
    let since = null; let n = 0;
    const tick = () => {
      if (destroyed || layer.hidden) { delete layer.dataset.fresh; return; }
      n += 1;
      const frames = ready ? handle.stats?.frames ?? 0 : null;
      if (since === null && frames !== null) since = frames;
      if ((n >= 2 && frames !== null && frames > since) || n > UNMASK_MOST) { delete layer.dataset.fresh; return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function stopMoving() { if (moving) cancelAnimationFrame(moving); moving = 0; }

  function show(on) {
    if (layer.hidden !== on) return;
    layer.hidden = !on;
    if (docked) card.hidden = !on;
    plateEl.dataset.lift = on ? '1' : '0';
    cover(plateEl, layer, on);
    // the canvas still holds the last frame it drew (the whole scene on its own ground): it is not shown until it has drawn
    // the present state over the plate, so the plate does not blink out as the layer appears
    if (on) unmaskWhenDrawn();
    if (!ready) return;
    if (on) {
      handle.resize();
      handle.register(measure);
      handle.idle(true);
      clearInterval(timer);
      timer = setInterval(refresh, REFRESH_MS);
    } else {
      stopMoving();
      clearInterval(timer);
      handle.register(null); // nothing is measured while the plate is alone, and its pictures are its own again
      hide(false);
      away = [];
      handle.pause();
      handle.idle(false);
      handle.pov(null);
    }
  }

  /** The lift plays by itself: the cap on every lift runs from the page to the step as it is, or back. */
  function run(from, to, seconds, done) {
    stopMoving();
    let t0 = null;
    const cap = (v) => { capNow = v; handle.capLift(v); };
    cap(from);
    const tick = (now) => {
      if (destroyed) return;
      if (t0 === null) t0 = now;
      const u = Math.min(1, Math.max(0, (now - t0 - (from < to ? HOLD_MS : 0)) / (seconds * 1000)));
      if (u >= 1) { moving = 0; capNow = to; done(); return; }
      cap(from < to ? from + (to - from) * u ** EASE : to + (from - to) * (1 - u) ** EASE);
      moving = requestAnimationFrame(tick);
    };
    moving = requestAnimationFrame(tick);
  }

  /** The sliders an address or a ledger named are the learner's: put back once, over the step's own start. */
  function restore() {
    if (!kept) return;
    const known = new Map(handle.vars().map((v) => [v.name, v]));
    for (const [name, value] of Object.entries(kept)) {
      const v = known.get(name);
      if (v && typeof value === 'number' && Number.isFinite(value)) handle.setVar(name, Math.min(v.max, Math.max(v.min, value)));
    }
    kept = null;
    refresh();
  }

  function open() {
    if (!ready) return;
    if (reduced) { stopMoving(); handle.capLift(null); return; }
    handle.capLift(0);
    if (index >= 0) handle.goTo(index);
    restore();
    run(0, 1, OPEN_SECONDS, () => handle.capLift(null));
  }

  function close() {
    const from = moving ? capNow : 1;
    handle.pause();
    handle.pov(null);
    run(from, 0, CLOSE_SECONDS * Math.max(0.3, from), () => show(false));
  }

  function apply(prev, turned = false) {
    layer.dataset.pop = p >= 1 ? 'up' : 'scrub';
    if (p <= 0) {
      // let down in one go: the same lift, run back; scrubbed down, it is there already
      if (prev >= 1 && ready && !reduced && !layer.hidden) close(); else show(false);
      return;
    }
    show(true);
    if (!ready) return;
    if (p < 1) { stopMoving(); handle.pause(); handle.capLift(p); restore(); return; } // a scrub, or a way down caught half-way: it is where the slider says
    // reached in one go from the plate: the lift plays by itself; scrubbed up: it is there already
    if (prev <= 0) open();
    else if (turned && !reduced) { restore(); run(prev, 1, OPEN_SECONDS * Math.max(0.2, 1 - prev), () => { handle.capLift(null); if (index >= 0) handle.play(); }); } // turned round on its way down: up again from there
    else { stopMoving(); handle.capLift(null); restore(); if (index >= 0) handle.play(); }
  }

  handle.ready.then(() => {
    if (destroyed) return;
    ready = true;
    if (!docked) { card.open = layer.clientWidth >= PANEL_MIN_WIDTH || layer.hidden; card.addEventListener('toggle', () => handle.resize()); }
    buildCard({ actors: handle.actors(), vars: handle.vars() });
    follow(false);
    if (pendingSelect !== undefined) api.select(pendingSelect);
    if (p > 0) { layer.hidden = true; apply(0); }
  }, (err) => {
    if (destroyed) return;
    fault.hidden = false;
    fault.textContent = `${words.failed}: ${err instanceof Error ? err.message : String(err)}`;
    ctx.onEvent?.({ type: 'fault', id: 'scene', value: fault.textContent });
  });

  const api = {
    ok: true,
    reason: null,
    handle,
    element: layer,
    set(value) {
      const next = Math.min(1, Math.max(0, Number(value) || 0));
      const closing = moving !== 0 && p <= 0;
      if (closing && next <= 0) return; // already on its way down
      const prev = closing ? Math.max(capNow, 1e-3) : p; // let down and raised again before it had gone: it is where the way down left it
      p = next;
      if (!closing && p === prev && layer.hidden === (p <= 0)) return;
      apply(prev, closing);
    },
    setStep(id) { const stepped = (id ?? null) !== stepId; stepId = id ?? null; follow(false, stepped); },
    /** The instrument on stage changed (the scene belongs to the lesson and stays). */
    setInstrument(next) { instrumentNow = next ?? instrumentNow; },
    select(nodeId) {
      if (!ready) { pendingSelect = nodeId ?? null; return; }
      pendingSelect = undefined;
      const actor = actorOfNode(scene, instrumentNow?.id, nodeId) ?? Object.entries(links).find(([, node]) => node === nodeId)?.[0] ?? null;
      if (actor || !nodeId) { if ((handle.getState().selected ?? null) !== (actor ?? null)) handle.select(actor ?? null); }
    },
    /** The learner's slider positions, by variable name; and putting them back (an address, a ledger). */
    vars: () => (ready ? varsNow() : {}),
    setVars(values) {
      kept = { ...(values ?? {}) };
      // up already: at once; else when it opens (entering a step gives its own variables their start)
      if (ready && !layer.hidden && !moving) restore();
    },
    setView() {},
    resize() { if (ready && !layer.hidden) handle.resize(); },
    get state() {
      if (!ready) return null;
      const s = handle.stats;
      return {
        open: !layer.hidden, lesson: index, step: s.step, steps: handle.steps().length, shot: s.shot, pov: s.pov, playing: s.playing, faults: (s.faults ?? []).length, calls: s.calls, dpr: s.dpr, looping: s.looping,
        lifting: moving !== 0, ground: handle.element.dataset.ground ?? null, linked: { ...links }, docked, vars: varsNow(), values: handle.values(),
      };
    },
    destroy() {
      destroyed = true;
      stopMoving();
      clearInterval(timer);
      hide(false);
      cover(plateEl, layer, false);
      handle.destroy();
      card.remove();
      layer.remove();
      delete plateEl.dataset.lift;
    },
  };
  return api;
}
