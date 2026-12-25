// Turns the change between two stills into a core timeline. viewstate.schedule() decides when each
// thing happens; this file binds every scheduled track to DOM setters. All state on screen is a
// function of the timeline's t: scrubbing backwards, stepping and replaying are the same operation
// as playing, and the last instant is the complete still of the new view.
//
// Compositing rule (research note 09, A5): while anything moves, the elements that change sit in
// the live layer, which has no filters. The filtered static layer is touched only when an element
// is moved in or out of it, once, at the start and at the end of a transition. Focus is a veil in
// the live layer under the emphasised elements, so receding never repaints the static layer.

import { timeline } from '../core/time/timeline.js';
import { diffView, schedule } from './viewstate.js';
import { along } from './geom.js';
import * as rough from './rough.js';
import { svg, textNode, drawStroke, fade, clear } from './svg.js';
import { setCamera } from './plate.js';
import { markParts, ringOf } from './marks.js';
import { blockedNote } from './still.js';
import { TYPE } from './labels.js';

// What recedes must still be read: under the veil ink keeps better than 3:1 against the paper,
// and a receded name keeps better than 4.5:1 (ink at 0.68 over paper, in both themes).
const VEIL = 0.45;
const DIM_LABEL = 0.68;
/** How far what is out of focus recedes: the veil laid over ink, and the opacity a name keeps. */
export const RECEDE = Object.freeze({ veil: VEIL, label: DIM_LABEL });
const RING_FADE = 0.15;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a, b, u) => a + (b - a) * u;
const sameBox = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) < 0.5;
const markKey = (m) => `${m.target}\u0000${m.as}\u0000${m.order.index}`;
const drawAll = (strokes, u) => strokes.forEach((s, k) => drawStroke(s, clamp01(u * strokes.length - k)));

/** A plot's overlays (plot.js), empty until the learner holds curves or reads a value: they take no beat of a build. */
const OVERLAYS = Object.freeze(['compare', 'cursor']);

/** How far towards its source a new node starts: it is born out of the thing it comes from. */
export const BORN = 0.55;

/**
 * Where each node that is about to appear comes from: the node already on stage that an arriving
 * line joins it to (the first such line in the model's order). A node with no such line simply
 * draws itself on where it stands.
 * @param {Iterable<object>} elements scene elements
 * @param {Set<string>} was ids on stage before the change
 * @param {string[]} appear ids that come on
 * @returns {Map<string, { dx: number, dy: number }>} node id -> offset of its starting place
 */
export function originsOf(elements, was, appear) {
  const coming = new Set(appear);
  const boxes = new Map();
  const edges = [];
  for (const el of elements) { if (el.type === 'node') boxes.set(el.id, el.box); else if (el.type === 'edge') edges.push(el); }
  const out = new Map();
  for (const e of edges) {
    const [here, there] = coming.has(e.to) && was.has(e.from) ? [e.to, e.from] : coming.has(e.from) && was.has(e.to) ? [e.from, e.to] : [null, null];
    if (here === null || here === there || out.has(here) || !boxes.has(here) || !boxes.has(there)) continue;
    out.set(here, { dx: (boxes.get(there).x - boxes.get(here).x) * BORN, dy: (boxes.get(there).y - boxes.get(here).y) * BORN });
  }
  return out;
}

/** Nodes whose centres lie within this many figure units of height of each other are read as one row. */
const ROW = 26;

/**
 * The order things are written on in: as the figure is read. Regions first (the ground the rest
 * stands on); then the nodes, each after the nodes its arriving lines come from, and among those
 * that are free row by row from the top and left to right within a row; each line straight after
 * the second of its two ends; whatever is left (threads, badges, curves) in the model's order. A
 * figure is thus drawn the way it would be explained: a chain from its source, a page from its top.
 * @param {Iterable<object>} elements scene elements
 * @param {Set<string>} was ids on stage before the change
 * @param {string[]} appear ids that come on, in the model's order
 * @param {{ flow?: boolean }} [opts] flow: false where a line is a relation and not a passage (the two
 *   columns of an analogy): the nodes are then simply read down the page
 * @returns {string[]} the same ids, in reading order
 */
export function readingOrder(elements, was, appear, opts = {}) {
  const byId = new Map([...elements].map((el) => [el.id, el]));
  const coming = appear.filter((id) => byId.has(id));
  const typed = (type) => coming.filter((id) => byId.get(id).type === type);
  const edges = typed('edge');
  const byRow = typed('node').sort((a, b) => byId.get(a).box.y - byId.get(b).box.y);
  const rows = [];
  for (const id of byRow) {
    const row = rows[rows.length - 1];
    if (row && byId.get(id).box.y - byId.get(row[0]).box.y <= ROW) row.push(id); else rows.push([id]);
  }
  const waiting = rows.flatMap((row) => row.sort((a, b) => byId.get(a).box.x - byId.get(b).box.x));
  const feeds = new Map(waiting.map((id) => [id, []]));
  if (opts.flow !== false) for (const id of edges) { const e = byId.get(id); if (e.from !== e.to && feeds.has(e.to) && feeds.has(e.from)) feeds.get(e.to).push(e.from); }
  const out = typed('group');
  const here = new Set(was);
  const done = new Set(out);
  const joinEdges = () => { for (const id of edges) { const e = byId.get(id); if (!done.has(id) && here.has(e.from) && here.has(e.to)) { out.push(id); done.add(id); } } };
  joinEdges();
  while (waiting.length > 0) {
    // the first in reading order that nothing still to come leads to; in a ring, the one that waits
    // for the fewest and already has the most of what leads to it
    const lack = (id) => feeds.get(id).filter((from) => !here.has(from)).length;
    let at = 0;
    for (let i = 1; i < waiting.length && lack(waiting[at]) > 0; i += 1) {
      const [a, b] = [waiting[i], waiting[at]];
      if (lack(a) < lack(b) || (lack(a) === lack(b) && feeds.get(a).length - lack(a) > feeds.get(b).length - lack(b))) at = i;
    }
    const [id] = waiting.splice(at, 1);
    out.push(id); done.add(id); here.add(id);
    joinEdges();
  }
  // what everything is read against (a chart's axes, an analogy's columns) is ruled first; the strip
  // of the scene's other objects (cast.js) is written last, under the figure it belongs to
  const rest = appear.filter((id) => !done.has(id));
  const ground = rest.filter((id) => byId.get(id)?.furniture === true && byId.get(id).cast !== true);
  const cast = rest.filter((id) => byId.get(id)?.cast === true);
  return [...ground, ...out, ...rest.filter((id) => !ground.includes(id) && !cast.includes(id)), ...cast];
}

const STOPS = new WeakMap();
/** How far past the end of a word a cut stands (plate units): clear of its last glyph, short of the next word. */
const CUT_SLACK = 1.2;

/**
 * The shares of a label's width at which it may be cut while it is written on: just past the end of a
 * word, wherever no line has a word under the cut; 1 last. Pure.
 * @param {number[][]} spans [left, right] of every word of every line, in the label's units
 * @param {number} x0 the left of the box the cut is a share of @param {number} w its width
 * @returns {number[]|null} null when there is nothing to measure
 */
export function cutsBetween(spans, x0, w) {
  if (!(w > 0) || !Array.isArray(spans) || spans.length === 0) return null;
  const at = [...new Set(spans.map(([, b]) => b + CUT_SLACK))].filter((x) => spans.every(([a, b]) => x <= a || x >= b));
  return [...at.map((x) => (x - x0) / w).filter((f) => f > 0 && f < 1).sort((a, b) => a - b), 1];
}

/**
 * Where a label may be cut while it is written on: between two words of every one of its lines,
 * as shares of its width (the last is 1). A cut never falls inside a word, so a name half written
 * reads "Median of the" and never "Median of th" (round 6: a half-written name at the plate's edge
 * was taken for a name the plate had cut). Measured once, on the glyphs as set; null where the page
 * cannot measure text (then the label is written on smoothly).
 * @param {SVGGElement} node a label group
 * @returns {number[]|null}
 */
export function wordStops(node) {
  if (STOPS.has(node)) return STOPS.get(node);
  let out = null;
  try {
    const box = node.getBBox();
    const spans = [];
    let pad = 0;
    for (const text of node.querySelectorAll('text')) {
      const n = text.getNumberOfChars();
      const chars = text.textContent;
      const style = getComputedStyle(text);
      if (style.stroke !== 'none' && /stroke/.test(style.paintOrder)) pad = Math.max(pad, (parseFloat(style.strokeWidth) || 0) / 2);
      let start = -1;
      for (let i = 0; i <= n; i += 1) {
        const space = i === n || /\s/.test(chars[i] ?? ' ');
        // a new line of a <text> with several <tspan>s also ends a word: it starts further left
        const wrapped = i > 0 && i < n && start !== -1 && text.getStartPositionOfChar(i).x < text.getStartPositionOfChar(i - 1).x;
        if ((space || wrapped) && start !== -1) {
          const [a, b] = [text.getStartPositionOfChar(start).x, text.getEndPositionOfChar(i - 1).x];
          spans.push([Math.min(a, b), Math.max(a, b)]);
          start = -1;
        }
        if (!space && start === -1) start = i;
      }
    }
    out = cutsBetween(spans, box.x - pad, box.width + 2 * pad);
  } catch { out = null; }
  STOPS.set(node, out);
  return out;
}

/**
 * Write a label on from its left edge, the way it is read, a whole word at a time: 0 nothing, 1 the
 * whole of it. Set through the style object (the page allows no style attributes); cleared at rest.
 */
function writeOn(node, u) {
  if (!node) return;
  let share = Math.max(0, u);
  if (u > 0 && u < 1) {
    const stops = wordStops(node);
    if (stops) share = [0, ...stops].filter((f) => f <= share + 1e-9).pop();
  }
  const next = u >= 1 ? '' : `inset(-8px ${Math.round((1 - share) * 1000) / 10}% -8px -8px)`;
  if (node.style.clipPath !== next) node.style.clipPath = next;
}

/** Shift the drawn groups of a part by a share of an offset; at rest the attribute is removed. */
function shiftPart(part, from, left) {
  const t = left <= 0.0005 ? null : `translate(${rough.r1(from.dx * left)} ${rough.r1(from.dy * left)})`;
  for (const node of [part.body, part.ink, part.label]) {
    if (!node) continue;
    if (t === null) node.removeAttribute('transform'); else node.setAttribute('transform', t);
  }
}

/** Skip a setter when its progress has not changed: every track is applied on every frame. */
const memo = (fn) => { let last = NaN; return (u) => { if (u === last) return; last = u; fn(u); }; };

/**
 * Values part way between two value objects: numbers glide, everything else flips half way.
 * @param {Record<string, unknown>} a
 * @param {Record<string, unknown>} b
 * @param {number} u 0..1
 * @param {Set<string>} [whole] names of whole-number variables, which step instead of gliding
 * @returns {Record<string, unknown>}
 */
export function mixValues(a, b, u, whole = new Set()) {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const [p, q] = [a[key], b[key]];
    if (typeof p === 'number' && typeof q === 'number') out[key] = whole.has(key) ? Math.round(mix(p, q, u)) : mix(p, q, u);
    else { const pick = u < 0.5 ? p : q; if (pick !== undefined) out[key] = pick; }
  }
  return out;
}

function markNode(ctx, m, values) {
  // an element whose place depends on the model's values (a point riding a plotted curve) is
  // marked where it is under those values, not where the scene first put it
  const el = ctx.driver.place?.(m.target, values) ?? ctx.parts.get(m.target).el;
  const made = markParts(`${ctx.seed}/mark/${m.target}/${m.as}/${m.order.index}`, m.as, el, m.order); // the still seated the tag: m.order says where
  const strokes = made.ink.map((s) => svg('path', { class: `mu-pl-ink ${s.cls}`, d: s.d, pathLength: 1 }));
  const soft = made.text.map((t) => svg('text', { class: `mu-pl-t ${t.cls}`, x: rough.r1(t.x), y: rough.r1(t.y), 'font-size': t.size, 'text-anchor': t.anchor }, [t.lines[0]]));
  if (made.number) soft.push(svg('circle', { class: 'mu-pl-count', cx: rough.r1(made.number.x), cy: rough.r1(made.number.y), r: 9.5 }), svg('text', { class: 'mu-pl-t count', x: rough.r1(made.number.x), y: rough.r1(made.number.y + 4.4), 'font-size': TYPE, 'text-anchor': 'middle' }, [String(made.number.n)]));
  return { g: svg('g', { class: 'mu-pl-markg' }, [...strokes, ...soft]), strokes, soft };
}

/** When a ring sits around which node: the token's resting places over the transition. */
function ringSpans(ctx, A, B, sched) {
  const setTrack = sched.tracks.find((k) => k.kind === 'set');
  const hopTracks = sched.tracks.filter((k) => k.kind === 'hop');
  const spans = [];
  let at = A.at;
  let since = 0;
  // a ring fades in over the last instants of an arrival, so that it is whole when the token lands
  const move = (t, next, until = t) => { if (at !== null && at !== undefined) spans.push({ at, from: since, to: t }); at = next; since = Math.max(t, until - RING_FADE); };
  if (B.plan.start.at !== A.at) move(setTrack ? setTrack.from : 0, B.plan.start.at, setTrack ? setTrack.to : 0);
  B.plan.hops.forEach((hop, i) => { if (hop.fired) move(hopTracks[i].from, hop.to, hopTracks[i].to); });
  if (at !== null && at !== undefined) spans.push({ at, from: since, to: Infinity });
  return spans.filter((s) => s.to > s.from && ctx.parts.has(s.at));
}

/** Everything this transition lays over the figure: marks, rings, the token, refusal notes. */
function makeOverlays(ctx, A, B, sched, marksA, marksB) {
  clear(ctx.fxRoot);
  const marks = new Map([...[...marksA].map(([key, m]) => [key, markNode(ctx, m, A.values)]), ...[...marksB].map(([key, m]) => [key, markNode(ctx, m, B.values)])]);
  // hidden through the element's style object, never a style attribute: the page's CSP can then
  // refuse inline style attributes altogether (tests/plate-round3.test.mjs)
  const token = svg('path', { class: 'mu-pl-token', d: rough.disc(0, 0, 5.5) });
  token.style.display = 'none';
  const rings = ringSpans(ctx, A, B, sched).map((span) => ({ ...span, node: svg('path', { class: 'mu-pl-ring', d: rough.loop(`${ctx.seed}/ring/${span.at}`, ringOf(ctx.parts.get(span.at).el, 5), { rough: 1.2 }).join('') }) }));
  // the reason a hop was refused, written under the node the token could not leave
  const elements = new Map([...ctx.parts].map(([id, part]) => [id, part.el]));
  const notes = B.plan.hops.map((hop) => { const note = blockedNote(hop, elements, ctx.plate.area); return note ? textNode(note) : null; });
  ctx.fxRoot.append(...rings.map((r) => r.node), ...[...marks.values()].map((m) => m.g), ...notes.filter(Boolean), token);
  return { marks, token, rings, notes };
}

/**
 * Per-element opacity while a transition runs. An element in the live layer is dimmed by hand
 * when it is out of focus; one in the static layer is dimmed by the veil above it.
 */
function makeDimmer(parts, A, B, hasVeilTrack) {
  const rec = new Map([...parts.keys()].map((id) => [id, { show: 1, ink: 1 }]));
  const state = { veilU: hasVeilTrack ? 0 : 1 };
  // furniture (axes, a column's frame) is what everything else is read against: it never recedes
  const dimOf = (still, id, amount) => (still.focus.size > 0 && !still.focus.has(id) && !parts.get(id).el.furniture ? amount : 1);
  const flush = (id) => {
    const part = parts.get(id);
    const r = rec.get(id);
    const bodyDim = part.lifted ? mix(dimOf(A, id, 1 - VEIL), dimOf(B, id, 1 - VEIL), state.veilU) : 1;
    fade(part.body, r.show * bodyDim);
    fade(part.ink, r.ink * bodyDim);
    fade(part.label, r.show * mix(dimOf(A, id, DIM_LABEL), dimOf(B, id, DIM_LABEL), state.veilU));
  };
  return { rec, state, flush };
}

/** Moves elements between the static and the live layer: `moving` while in flight, `resting` at the end. */
function makePlacer(plate, parts, moving, resting, flush) {
  let mode = null;
  return (rest) => {
    if (mode === rest) return;
    mode = rest;
    const lifted = rest ? resting : moving;
    for (const [id, part] of parts) {
      const want = lifted.has(id);
      if (part.lifted !== want) {
        part.lifted = want;
        const region = part.el.type === 'group';
        if (part.body) (want ? (region ? plate.layers.liveRegions : plate.layers.liveBodies) : region ? plate.layers.regions : plate.layers.bodies).append(part.body);
        (want ? plate.layers.liveInks : plate.layers.inks).append(part.ink);
      }
      flush(id);
    }
  };
}

/** One setter per kind of scheduled track. Each is a pure function of its own progress u. */
function binders(ctx, A, B, dim, fx) {
  const { plate, parts } = ctx;
  const hopValues = (i) => (i < 0 ? B.plan.start.values : B.plan.hops[i].fired ? B.plan.hops[i].values : hopValues(i - 1));
  const veilAt = (still) => (still.focus.size > 0 ? VEIL : 0);
  return {
    camera: () => (u) => setCamera(plate, A.camera, B.camera, u),
    veil: () => (u) => { dim.state.veilU = u; plate.layers.veil.setAttribute('opacity', String(Math.round(mix(veilAt(A), veilAt(B), u) * 1000) / 1000)); for (const id of parts.keys()) dim.flush(id); },
    vanish: (k) => (u) => { const r = dim.rec.get(k.id); r.show = 1 - u; r.ink = 1 - u; dim.flush(k.id); },
    appear: (k) => {
      const from = ctx.origins.get(k.id) ?? null;
      return (u) => {
        // the outline and the picture are drawn stroke by stroke; the name is written on behind the pen
        dim.rec.get(k.id).show = clamp01(u / 0.4); dim.flush(k.id); drawAll(parts.get(k.id).strokes, u);
        writeOn(parts.get(k.id).label, clamp01((u - 0.2) / 0.7));
        // it comes over from its source while it is drawn on, and is whole as it comes to rest
        if (from) shiftPart(parts.get(k.id), from, 1 - u);
      };
    },
    unmark: (k) => (u) => fade(fx.marks.get(k.id).g, 1 - u),
    mark: (k) => (u) => { const m = fx.marks.get(k.id); drawAll(m.strokes, clamp01(u / 0.8)); m.soft.forEach((n) => fade(n, clamp01((u - 0.4) / 0.6))); },
    set: () => (u) => ctx.driver.show(mixValues(A.values, B.plan.start.values, u, ctx.whole)),
    hop: (k) => {
      const hop = B.plan.hops[k.index];
      const path = parts.get(hop.edge)?.el.path ?? null;
      let arrived = null;
      return (u) => {
        if ((u >= 1) !== arrived) { arrived = u >= 1; ctx.driver.show(hopValues(arrived ? k.index : k.index - 1)); }
        if (path && u > 0 && u < 1) {
          // a refused hop leans a third of the way along its edge and comes back
          const p = along(path, hop.fired ? u : Math.sin(Math.PI * u) * 0.34);
          fx.token.setAttribute('transform', `translate(${rough.r1(p.x)} ${rough.r1(p.y)})`);
          fx.token.style.display = '';
        } else fx.token.style.display = 'none';
        if (fx.notes[k.index]) fade(fx.notes[k.index], clamp01(u * 2));
      };
    },
  };
}

/**
 * @typedef {object} Still what is on stage when nothing moves
 * @property {import('./viewstate.js').ViewState} state
 * @property {Set<string>} shown
 * @property {Set<string>} focus
 * @property {{ key: string, as: string, target: string, order: object }[]} marks from marks.expandMarks
 * @property {Record<string, unknown>} values the model's values at rest
 * @property {string|null} at node the token rests on
 * @property {{ start: { at: string|null, values: object }, hops: object[] }} plan the play, hop by hop, with the values after each hop
 * @property {{ x: number, y: number, w: number, h: number }} camera
 * @property {Set<string>} labels edge labels on stage
 */

/**
 * What a change between two stills does and when: pure, from the scene's elements alone (tests use it
 * to time a plate's first build without a page).
 * @param {object[]} elements scene elements @param {Still} A @param {Still} B @param {string} [kind] the instrument's kind
 * @returns {{ diff: object, marksA: Map<string, object>, marksB: Map<string, object>, sched: ReturnType<typeof schedule> }}
 */
export function planOf(elements, A, B, kind) {
  const byId = new Map(elements.map((el) => [el.id, el]));
  const changed = diffView(A.state, B.state);
  const diff = { ...changed, appear: readingOrder(elements, A.shown, changed.appear, { flow: kind !== 'analogy' }) };
  const [marksA, marksB] = [new Map(A.marks.map((m) => [markKey(m), m])), new Map(B.marks.map((m) => [markKey(m), m]))];
  const sched = schedule({
    camera: !sameBox(A.camera, B.camera), veil: diff.focusChanged, vanish: diff.vanish, appear: diff.appear,
    traced: diff.appear.filter((id) => byId.get(id)?.type === 'fn'),
    // the strip of the scene's objects is one beat, and an overlay with nothing in it yet (a plot's held
    // curves, its reading line) takes no beat at all
    together: diff.appear.filter((id) => byId.get(id)?.cast === true || (kind === 'plot' && OVERLAYS.includes(id))),
    markOff: [...marksA.keys()].filter((k) => !marksB.has(k)), markOn: [...marksB.keys()].filter((k) => !marksA.has(k)),
    set: JSON.stringify(A.values) !== JSON.stringify(B.plan.start.values), hops: B.plan.hops.length,
  });
  return { diff, marksA, marksB, sched };
}

/**
 * Build the timeline that takes the plate from still A to still B.
 * @param {{ plate: object, parts: Map<string, import('./svg.js').Part>, seed: string, fxRoot: SVGGElement, driver: { show: (values: object) => void },
 *   showLabels: (ids: Set<string>) => void, reducedMotion: boolean, whole: Set<string>, kind?: string }} ctx
 *   whole: names of whole-number variables
 * @param {Still} A
 * @param {Still} B
 * @returns {import('../core/time/timeline.js').Timeline}
 */
export function buildTransition(ctx, A, B) {
  const { plate, parts } = ctx;
  const { diff, marksA, marksB, sched } = planOf([...parts.values()].map((part) => part.el), A, B, ctx.kind);
  const tl = timeline({ duration: sched.duration, cues: sched.cues }, { reducedMotion: ctx.reducedMotion });
  const D = sched.duration;

  // rest every element, and say which are displayed at all during this transition
  for (const [id, part] of parts) {
    const on = A.shown.has(id) || B.shown.has(id);
    // a picture of the scene's strip that a close frame would cut leaves the stage whole (cast.js)
    const cut = part.el.cast === true && B.clipped?.has(id) === true;
    for (const node of [part.body, part.ink]) if (node) node.style.display = on && !cut ? '' : 'none';
    // a title the new frame would cut in two is left off the stage
    if (part.label) part.label.style.display = on && !B.clipped?.has(id) ? '' : 'none';
    for (const node of [part.hit, part.handle]) if (node) node.style.display = B.shown.has(id) ? '' : 'none';
    part.strokes.forEach((s) => drawStroke(s, 1));
    for (const node of [part.body, part.ink, part.label]) if (node) node.removeAttribute('transform');
    writeOn(part.label, 1);
  }
  ctx.origins = originsOf([...parts.values()].map((part) => part.el), A.shown, diff.appear);
  const dim = makeDimmer(parts, A, B, sched.tracks.some((k) => k.kind === 'veil'));
  const onStage = (id) => parts.has(id) && (A.shown.has(id) || B.shown.has(id));
  // furniture stands above the veil whenever there is one, with whatever is in focus
  const furniture = [...parts.keys()].filter((id) => parts.get(id).el.furniture);
  // A group in focus brings its wash up over the veil, and the wash would bury any receded node
  // or edge that lies inside the group's outline (its name left floating on the wash). While a
  // group is in focus everything drawn comes up with it; what is out of focus is dimmed by hand.
  const withGroup = (still) => ([...still.focus].some((id) => parts.get(id)?.el.type === 'group') ? [...parts.keys()].filter((id) => parts.get(id).el.type !== 'group' && still.shown.has(id)) : []);
  const moving = new Set([...diff.appear, ...diff.vanish, ...[...A.focus, ...B.focus].filter(onStage), ...(A.focus.size + B.focus.size > 0 ? furniture.filter(onStage) : []), ...withGroup(A), ...withGroup(B)]);
  const resting = new Set([...B.focus, ...(B.focus.size > 0 ? furniture : []), ...withGroup(B)].filter((id) => B.shown.has(id) && parts.has(id)));
  const place = makePlacer(plate, parts, moving, resting, dim.flush);
  // what follows the stage rather than the model: the key lists only what is drawn, and a plot
  // reads out only the curves that are shown
  plate.setLegend?.(B.shown);
  ctx.driver.stage?.(B.shown);
  const fx = makeOverlays(ctx, A, B, sched, marksA, marksB);

  // the phases that have no track of their own start where they end
  ctx.driver.show(B.plan.start.values);
  setCamera(plate, B.camera, B.camera, 1);
  plate.layers.veil.setAttribute('opacity', B.focus.size > 0 ? VEIL : 0);

  const bind = binders(ctx, A, B, dim, fx);
  for (const k of sched.tracks) tl.add({ from: k.from, to: k.to, ease: k.kind === 'appear' || k.kind === 'mark' ? 'out' : 'inOut', apply: memo(bind[k.kind](k)) });
  if (fx.rings.length > 0) {
    tl.add({ from: 0, to: D, ease: 'linear', apply: memo((u) => {
      const t = u * D;
      for (const r of fx.rings) fade(r.node, (r.from <= 0 ? 1 : clamp01((t - r.from) / RING_FADE)) * (r.to >= D ? 1 : clamp01((r.to - t) / RING_FADE)));
    }) });
  }

  const switchAt = sched.cues.find((c) => c.name === 'shift')?.t ?? 0;
  const onUpdate = () => {
    const rest = tl.t >= D - 1e-6;
    place(rest);
    ctx.showLabels(rest || tl.t >= switchAt ? B.labels : A.labels);
  };
  tl.on('update', onUpdate);
  onUpdate();
  return tl;
}
