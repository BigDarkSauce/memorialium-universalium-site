// mount(host, instrument, ctx): the 2D view of every instrument kind except bench (SPEC section 7).
//   setView(view, { animate })  go to a step's view; the change is one core timeline
//   timeline                    always the timeline of the change in progress: pause, seek, step, replay
//   select(id) getState() setState(s) resize() destroy()
// ctx = { report, reducedMotion, onSelect(id), onEvent({ type, id, value }), seed } and, optionally,
//   claims (the lesson's claims, for the imprint), unit ("p." or "slide"), plate: { number },
//   scene: the lesson's scene (mu-scene/1): a node tied to an actor by scene.links takes the actor's object
//   as its picture when its own name calls for none, and the actor's hue when it has none of its own,
//   words: the plate's own words in the reader's language (./words.js; what is left out stays English),
//   drive: false to tick the timeline yourself (tests, frame export),
//   findings: "all" to print every finding of the checker on the stamp at once. By default the
//   stamp follows the lesson: a finding is printed when its subject is on stage, and an author's
//   claim (a prop) when a view first marks or focuses it. A plate therefore never states the
//   outcome of a question the lesson has not put yet.
// nodePictures(root) and hidePictures(root, ids, hidden) (./pictures.js, re-exported here) give the lift
// each node picture's strokes and its box on screen: [{ nodeId, actorId, strokes, box, ... }].
// Events sent to ctx.onEvent: set (a slider moved), do (an intervention), compare (A held or
// released), blocked (the engine refused a hop of a play), fault (a view the model cannot honour).

import { check } from '../core/check/index.js';
import { drive } from '../core/time/driver.js';
import * as rough from './rough.js';
import { thin } from './geom.js';
import { indexElements } from './viewstate.js';
import { stampOf, stageMaker, imprintOf, legendOf, roman } from './stamp.js';
import { wordsWith } from './words.js';
import { buildGraph, GRAPH_KINDS, HATCH_ANGLES } from './graphplate.js';
import { buildPlot } from './plot.js';
import { plotDriver, sliderRows } from './plotdriver.js';
import { createPlate, SHEET } from './plate.js';
import { svg, renderElement, clear } from './svg.js';
import { haloOf } from './marks.js';
import { createRegister, graphDriver, cycleDo } from './overlay.js';
import { buildTransition } from './motion.js';
import { stillMaker } from './still.js';
import { wireInput } from './input.js';
import { relay } from './relay.js';

export { nodePictures, hidePictures } from './pictures.js';

/** Instrument kinds a plate draws. */
export const PLATE_KINDS = Object.freeze([...GRAPH_KINDS, 'plot']);

/** Hatch angles from the design tokens, so a retuned --mu-hatch-* reaches the burin. */
function readAngles() {
  const out = { ...HATCH_ANGLES };
  const style = globalThis.getComputedStyle?.(document.documentElement);
  if (!style) return out;
  for (const tone of Object.keys(out)) { const v = parseFloat(style.getPropertyValue(`--mu-hatch-${tone}`)); if (Number.isFinite(v)) out[tone] = v; }
  return out;
}

/**
 * Findings a lesson has pointed at, per instrument: a plate that is mounted again for the same
 * instrument (a contrast, a change of layout) still knows what its reader has been told.
 * @type {WeakMap<object, Set<string>>}
 */
const TOLD = new WeakMap();

function plateSpec(instrument, report, scene, ctx, seed, angles, stamp) {
  const number = Number.isInteger(ctx.plate?.number) && ctx.plate.number > 0 ? ctx.plate.number : 1;
  const found = (head) => report.facts.some((f) => f.id.startsWith(head) && f.verdict === 'violated');
  const w = wordsWith(ctx.words);
  return {
    seed, kind: instrument.kind, title: instrument.title ?? instrument.id, number: w.plate(roman(number)), figure: w.figure(number),
    caption: instrument.epistemic?.represents ?? '', imprint: imprintOf(instrument, ctx.claims, ctx.unit, w),
    scale: instrument.kind === 'plot' ? w.toScale : w.schematic,
    legend: legendOf(instrument, { ghost: found('reach:'), dead: found('fires:') }, w),
    stamp, angles, area: scene.area, words: w,
  };
}

/** How the stamp is composed for a still: every finding, or those the lesson has reached. */
function stampMaker(instrument, report, index, ctx) {
  const w = wordsWith(ctx.words);
  if (ctx.findings === 'all') return () => stampOf(instrument.kind, report, Infinity, null, w);
  if (!TOLD.has(instrument)) TOLD.set(instrument, new Set());
  const stageFor = stageMaker(instrument, report, index, TOLD.get(instrument));
  return (still) => stampOf(instrument.kind, report, Infinity, stageFor(still?.state ?? null), w);
}

/** Put every scene element into the static layers. @returns {Map<string, import('./svg.js').Part>} */
function renderScene(plate, scene) {
  const parts = new Map();
  for (const el of scene.elements) {
    const part = renderElement(el);
    parts.set(el.id, part);
    if (part.body) (el.type === 'group' ? plate.layers.regions : plate.layers.bodies).append(part.body);
    plate.layers.inks.append(part.ink);
    if (part.label) plate.layers.labels.append(part.label);
    if (part.hit) plate.layers.hits.append(part.hit);
    if (part.handle) plate.layers.hits.append(part.handle);
  }
  return parts;
}

/** Everything about a mounted plate that never changes: the scene, its DOM, the checker's facts. */
function assemble(host, instrument, ctx) {
  const report = ctx.report ?? check(instrument);
  const seed = ctx.seed !== undefined && ctx.seed !== null && String(ctx.seed) !== '' ? String(ctx.seed) : `plate/${instrument.id}`;
  const emit = (type, id, value) => { if (typeof ctx.onEvent === 'function') ctx.onEvent({ type, id, value }); };
  const angles = readAngles();
  const scene = instrument.kind === 'plot' ? buildPlot(instrument, report, { seed, angles, scene: ctx.scene ?? null }) : buildGraph(instrument, report, { seed, angles, scene: ctx.scene ?? null });
  const facts = new Map(report.facts.map((f) => [f.id, f]));
  const index = indexElements(instrument, scene.derived);
  const stampFor = stampMaker(instrument, report, index, ctx);
  const plate = createPlate(host, plateSpec(instrument, report, scene, ctx, seed, angles, stampFor(null)));
  const parts = renderScene(plate, scene);
  const fxRoot = svg('g');
  const selRoot = svg('g');
  plate.layers.fx.append(fxRoot, selRoot);
  return {
    instrument, seed, emit, scene, facts, plate, parts, fxRoot, selRoot, stampFor,
    register: createRegister(plate, instrument.kind === 'plot' ? sliderRows(instrument).bottom : 0),
    stillOf: stillMaker({ instrument, scene, index, facts, emit }),
    whole: new Set(Object.entries(instrument.vars ?? {}).filter(([, v]) => v?.type === 'int').map(([name]) => name)),
  };
}

/** What the note under the register says about a selected element: its condition, its effect, the author's note, the checker's finding. */
function describe(instrument, el, facts) {
  const bits = [];
  const edge = el.type === 'edge' ? instrument.edges.find((e) => e.id === el.id) : null;
  if (edge?.guard) bits.push(`Only when ${edge.guard}.`);
  for (const [name, expr] of Object.entries(edge?.effect ?? {})) bits.push(`Then ${name} becomes ${expr}.`);
  if (el.note) bits.push(el.note);
  const fact = ['reach', 'fires', 'rel', 'stands', 'crux'].map((head) => facts.get(`${head}:${el.id}`)).find(Boolean);
  if (fact?.detail) bits.push(`${fact.detail}.`);
  return bits.join(' ');
}

/**
 * Selection, and which edge labels are out: those the view stages, the selected one, and the one
 * under the pointer or the keyboard focus.
 */
function makeSelection(a, isShown) {
  let selected = null;
  let peeked = null;
  let stage = new Set();
  const showLabels = (base = stage) => {
    stage = base;
    for (const [id, part] of a.parts) {
      const show = base.has(id) || id === selected || id === peeked ? '' : 'none';
      for (const node of part.edgeLabel) if (node.style.display !== show) node.style.display = show;
    }
  };
  const select = (id) => {
    selected = typeof id === 'string' && a.parts.has(id) && isShown(id) ? id : null;
    for (const part of a.parts.values()) part.hit?.setAttribute('aria-pressed', part.el.id === selected ? 'true' : 'false');
    clear(a.selRoot);
    const el = selected === null ? null : a.parts.get(selected).el;
    a.register.note(el ? el.title : '', el ? describe(a.instrument, el, a.facts) : '');
    if (el) {
      const line = el.path && el.type !== 'fn';
      const d = line ? rough.curve(`${a.seed}/select/${el.id}`, thin(el.path, 4), { passes: 1, rough: 0.4 })[0] : rough.loop(`${a.seed}/select/${el.id}`, haloOf(el, 4), { passes: 1, rough: 0.8 })[0];
      a.selRoot.append(svg('path', { class: `mu-pl-select${line ? ' line' : ''}`, d }));
    }
    showLabels();
  };
  return { select, showLabels, peek: (id) => { if (id !== peeked) { peeked = id; showLabels(); } }, current: () => selected };
}

/**
 * A still with nothing on the sheet, already framed as the first view will be (an empty page does not
 * need a camera move), and holding the values the first view starts from: a chart drawn from bare
 * paper is drawn at its step's setting, not drawn at another and then moved to it.
 */
const emptied = (s, camera, values = s.values) => ({ ...s, camera, values, shown: new Set(), focus: new Set(), marks: [], labels: new Set(), state: { ...s.state, shown: [], focus: [], marks: [] } });

/** The plate fills the host's width, or fits its height when the host has one of its own. */
function fitToHost(host, root) {
  root.style.width = ''; // measure at full width first: a host with its own height is then shorter than the sheet
  const [w, h] = [host.clientWidth, host.clientHeight];
  if (h > 1 && root.offsetHeight > h + 0.5) root.style.width = `${Math.floor(Math.min(w, h * (SHEET.w / SHEET.h)))}px`;
}

/**
 * Mount a plate.
 * @param {HTMLElement} host emptied; the plate fills its width, or fits its height when it has one
 * @param {object} instrument any kind except bench; it must have passed validation
 * @param {object} [ctx] see the header
 * @returns {{ setView: (view: object, opts?: { animate?: boolean }) => void, timeline: import('../core/time/timeline.js').Timeline,
 *   select: (id: string|null) => void, getState: () => object, setState: (s: object) => void, resize: () => void, destroy: () => void }}
 * @throws {RangeError} for bench or an unknown kind
 */
export function mount(host, instrument, ctx = {}) {
  const kind = instrument?.kind;
  if (!PLATE_KINDS.includes(kind)) throw new RangeError(`plate.mount: cannot draw instrument kind ${JSON.stringify(kind)}; plates draw ${PLATE_KINDS.join(', ')}`);
  const a = assemble(host, instrument, ctx);
  const tell = (id) => { if (typeof ctx.onSelect === 'function') ctx.onSelect(id); };
  let still = null;
  const sel = makeSelection(a, (id) => still.shown.has(id));

  // a value the learner moved by hand becomes part of the present still, with no motion
  const userValues = (values) => {
    still = { ...still, values, plan: { ...still.plan, start: { ...still.plan.start, values } } };
    driver.show(values);
    // a mark on something that rides the values (a point on a plotted curve) is drawn again where it now is
    if (still.marks.length > 0 && typeof driver.place === 'function') { const same = buildTransition(mctx, still, still); swap(same); tl.seek(same.duration); }
  };
  const driver = kind === 'plot'
    ? plotDriver(instrument, a.scene, a.plate, a.parts, {
      seed: a.seed,
      onValue: (name, value) => { userValues({ ...still.values, [name]: value }); a.emit('set', name, value); },
      onCompare: (held) => { driver.hold(held); a.emit('compare', instrument.id, driver.held()); },
    })
    : graphDriver(instrument, a.plate, a.parts, a.register);

  const mctx = { kind, plate: a.plate, parts: a.parts, seed: a.seed, fxRoot: a.fxRoot, driver, showLabels: sel.showLabels, whole: a.whole, reducedMotion: ctx.reducedMotion === true };
  still = a.stillOf({});
  const { api: tl, swap } = relay(buildTransition(mctx, still, still));
  const undrive = ctx.drive === false ? () => {} : drive(tl);

  // the first view a plate is given is built from a bare sheet, everything written on in reading
  // order, so that replaying a lesson's first step draws the figure and does not take it apart
  let bare = true;
  function setView(view, opts = {}) {
    tl.seek(tl.duration); // whatever was in flight ends on its still
    const next = a.stillOf(view);
    const from = bare ? emptied(a.stillOf({ reveal: [] }), next.camera, next.plan.start.values) : still;
    bare = false;
    const inner = buildTransition(mctx, from, next);
    still = next;
    swap(inner);
    a.plate.setStamp(a.stampFor(still));
    if (sel.current() !== null && !still.shown.has(sel.current())) sel.select(null);
    if (opts.animate === false || mctx.reducedMotion || inner.duration === 0) tl.seek(inner.duration);
    else { tl.seek(0); tl.play(); }
  }

  const unwire = wireInput(a.plate.svgs.labels, a.plate.layers.hits, {
    act(hit) {
      const { id } = hit.dataset;
      if (hit.dataset.handle === 'do') { const next = cycleDo(instrument, still.values, id); userValues(next); a.emit('do', id, next[id] ?? null); return; }
      sel.select(sel.current() === id ? null : id);
      tell(sel.current());
    },
    clear() { if (sel.current() === null) return false; sel.select(null); tell(null); return true; },
    peek: sel.peek,
  });
  const resize = () => fitToHost(host, a.plate.root);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(host);
  resize();
  sel.select(null);

  return {
    setView, timeline: tl, select: sel.select, resize,
    getState: () => ({ view: still.view, values: { ...still.values }, at: still.at, selected: sel.current(), t: tl.t, compare: kind === 'plot' ? driver.held() : null }),
    // `values` are restored only where the learner can move them (plot parameters, causal
    // interventions); a chart's values always follow from its view.
    setState(s) {
      if (s === null || typeof s !== 'object') throw new TypeError('plate.setState: expected the object getState() returns');
      if (s.view !== undefined) setView(s.view, { animate: false });
      if (kind === 'plot' && 'compare' in s) driver.hold(s.compare ?? null);
      if (s.values && (kind === 'plot' || kind === 'causal')) userValues({ ...s.values });
      if ('selected' in s) sel.select(s.selected);
      if (typeof s.t === 'number') tl.seek(s.t);
    },
    destroy() { tl.pause(); undrive(); observer?.disconnect(); unwire(); driver.destroy(); host.replaceChildren(); },
  };
}
