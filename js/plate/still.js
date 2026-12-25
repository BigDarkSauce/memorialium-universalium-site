// A still: everything a plate shows when nothing moves, worked out from one View. It joins the
// pure reductions of viewstate.js (what is shown, what a play does) to the scene (where things
// are): the camera box for the view's frame, the marks expanded onto elements, the values the
// model ends on, and which eight edge labels are on stage.
//
// Framing rules (all four frames):
//   overview, subject   the camera fits what is on stage, not the empty figure around it; with one or
//                       two nodes on stage it closes in further (FRAME.lone), so a first build is the
//                       node and its picture filling the plate, not one small box on an empty sheet
//   component, mechanism  the camera fits what the view points at (focus, marks, the path played)
//                       together with the neighbours those are joined to; when that frame would
//                       still show more than four fifths of what is on stage, it shows all of it
//   everywhere          a node, a label or a title is either whole in the frame or out of it:
//                       the camera grows to take in a node it would cut, and a label or a group
//                       title it would cut is left off stage

import { fitCamera, unionBox, seenIn, overlap } from './geom.js';
import { pickVisible, wrapAll, measure, textBox, MAX_LABELS, TYPE, LINE } from './labels.js';
import { normaliseView, planPlay } from './viewstate.js';
import { expandMarks, markExtent, markParts } from './marks.js';

const NO_PLAY = Object.freeze({ start: Object.freeze({ at: null, vars: Object.freeze({}) }), hops: Object.freeze([]), end: Object.freeze({ at: null, vars: Object.freeze({}) }) });
/** Camera margins and the furthest a camera closes in, by kind of frame. */
const FRAME = Object.freeze({ wide: { pad: 24, maxZoom: 2, centred: true }, close: { pad: 30, maxZoom: 2, centred: true }, lone: { pad: 30, maxZoom: 2.8, centred: true } });
/** A view of the whole with at most this many nodes on stage is framed as a still life of those nodes (FRAME.lone). */
export const LONE_NODES = 2;
const PASSES = 8;
/** A close frame must be at most this fraction of the view of everything on stage, or that view is shown instead. */
export const CLOSE_WORTH = 0.8;
/** A wide frame grows by at most this factor to take in the strip of the scene's objects. */
export const CAST_COST = 1.3;
const NOTE_W = 300;

/**
 * The note that says why a hop was refused, set under the node the token could not leave.
 * @param {{ fired: boolean, message: string, edge: string, from: string }} hop
 * @param {Map<string, object>} elements scene elements by id
 * @param {{ w: number, h: number }} area the figure
 * @returns {null | { x: number, y: number, lines: string[], cls: string, size: number, anchor: string, lh: number }}
 */
export function blockedNote(hop, elements, area) {
  if (hop.fired || !hop.message || !elements.has(hop.edge)) return null;
  const box = (elements.get(hop.from) ?? elements.get(hop.edge)).box;
  const lines = wrapAll(hop.message, NOTE_W, TYPE, 'serif');
  const half = Math.max(...lines.map((line) => measure(line, TYPE, 'serif'))) / 2;
  const lh = TYPE * LINE;
  const keep = (x) => Math.max(half + 4, Math.min(area.w - half - 4, x));
  const y = Math.min(box.y + box.h / 2 + 22, area.h - 6 - (lines.length - 1) * lh);
  // the note is not written across the title of a region: it slides along its line to the nearest clear place
  const titles = [...elements.values()].filter((el) => el.type === 'group' && el.extent).map((el) => el.extent);
  const on = (x) => titles.reduce((sum, t) => sum + overlap({ x, y: y - TYPE / 3 + ((lines.length - 1) * lh) / 2, w: half * 2 + 6, h: lines.length * lh }, t), 0);
  const spots = [box.x, ...titles.flatMap((t) => [t.x - t.w / 2 - half - 10, t.x + t.w / 2 + half + 10])].map(keep).sort((a, b) => Math.abs(a - keep(box.x)) - Math.abs(b - keep(box.x)));
  const x = spots.find((at) => on(at) === 0) ?? spots[0];
  return { x, y, lines, cls: 'blocked', size: TYPE, anchor: 'middle', lh };
}

/**
 * @param {object} o
 * @param {object} o.instrument
 * @param {object} o.scene from buildGraph or buildPlot
 * @param {ReturnType<typeof import('./viewstate.js').indexElements>} o.index
 * @param {Map<string, object>} o.facts checker facts by id
 * @param {(type: string, id: string, value: unknown) => void} o.emit reports "blocked" and "fault"
 * @returns {(view: object) => import('./motion.js').Still & { view: object }}
 */
export function stillMaker({ instrument, scene, index, facts, emit }) {
  const kind = instrument.kind;
  const elements = new Map(scene.elements.map((el) => [el.id, el]));
  const params = Object.fromEntries(Object.entries(instrument.vars ?? {}).map(([name, v]) => [name, v.init]));
  const full = { x: 0, y: 0, w: scene.area.w, h: scene.area.h };
  const labelBoxes = new Map(scene.elements.filter((el) => el.label).map((el) => [el.id, { x: el.label.x, y: el.label.y, w: el.label.w, h: el.label.h }]));
  const edgesOf = (id) => (instrument.edges ?? []).filter((e) => e.from === id || e.to === id);

  // The model's values as the drivers read them: a chart's state and variables, a plot's
  // parameters, a causal graph's interventions.
  const valuesOf = (state) => (kind === 'statechart' ? (at, vars) => ({ state: at, ...vars }) : kind === 'plot' ? () => ({ ...params, ...state.set }) : () => ({ ...state.set }));

  /** What the camera is aimed at: everything on stage, or what the view points at and its neighbours. */
  function aimOf(state, shown, pointed) {
    const drawn = (id) => shown.has(id) && elements.has(id) && index.type.get(id) !== 'group' && !elements.get(id).furniture;
    const wide = state.frame === 'overview' || state.frame === 'subject';
    const seeds = pointed.filter(drawn);
    if (wide || seeds.length === 0) return { wide: true, targets: new Set([...shown].filter(drawn)) };
    const targets = new Set(seeds);
    for (const id of seeds) {
      const joined = index.type.get(id) === 'edge' ? [index.edges.get(id)] : edgesOf(id);
      for (const e of joined) if (drawn(e.id) && drawn(e.from) && drawn(e.to)) [e.id, e.from, e.to].forEach((x) => targets.add(x));
    }
    return { wide: false, targets };
  }

  /**
   * Seat every mark's tag: in the figure, off the names, medallions and titles, off the marked
   * element's own label and off the tags already seated. The seat travels with the mark (in its
   * `order`), so the camera and the ink agree on where the tag is.
   */
  function seatMarks(marks, shown, values) {
    // a graph's names and titles never move; a plot's notes lie where the values put them
    const taken = scene.notes
      ? [...[...scene.notes(values, (id) => shown.has(id))].filter(([id]) => shown.has(id)).map(([, seat]) => seat.box), ...(elements.get('axes')?.text ?? []).map(textBox), ...(scene.readings?.(values, (id) => shown.has(id)) ?? [])]
      : [...(scene.avoid ?? []), ...(scene.lines ?? []).filter((line) => shown.has(line.id)).flatMap((line) => line.boxes)];
    // the labels of marked elements stay on stage whatever a tag does, so every tag keeps off all of them
    for (const id of new Set(marks.map((m) => m.target))) if (labelBoxes.has(id)) taken.push(labelBoxes.get(id));
    const lineOf = new Map((scene.lines ?? []).map((line) => [line.id, line.boxes]));
    return marks.map((m) => {
      const el = elements.get(m.target);
      // a word across the very line it marks is the worst seat of all: that line counts four times
      const own = lineOf.get(m.target) ?? [];
      const order = { ...m.order, area: scene.area, avoid: [...taken, ...own, ...own, ...own] };
      const tag = markParts('seat', m.as, el, order).text[0];
      if (tag) taken.push(textBox(tag));
      return { ...m, order, tag: tag ? textBox(tag) : null };
    });
  }

  /** The camera, the labels that are whole inside it, and the titles it would cut. */
  function frameFor(state, plan, shown, marks, wanted) {
    const tags = marks.map((m) => m.tag).filter(Boolean);
    const nodes = [...shown].filter((id) => index.type.get(id) === 'node').flatMap((id) => { const el = elements.get(id); return el.medal ? [el.box, el.medal] : [el.box]; });
    // a label that could only be seated on a node's name, or under a mark's tag, stays off stage
    const offTags = (id) => nodes.every((box) => overlap(labelBoxes.get(id), box) === 0) && (marks.some((m) => m.target === id) || tags.every((tag) => overlap(labelBoxes.get(id), tag, 2) === 0));
    // a group's title gives way to a label set on it (the key under the figure names the group too)
    const under = (labels) => [...shown].filter((id) => index.type.get(id) === 'group' && elements.get(id).extent && [...labels].some((l) => overlap(elements.get(id).extent, labelBoxes.get(l), 1) > 0));
    if (kind === 'plot') return { camera: full, labels: wanted(null), clipped: new Set() };
    const first = wanted(offTags);
    const none = { camera: full, labels: first, clipped: new Set(under(first)) };
    const pointed = [...state.focus.flatMap((id) => [id, ...(index.members.get(id) ?? [])]), ...marks.map((m) => m.target), ...plan.hops.flatMap((h) => [h.edge, h.from, h.to])];
    const aim = aimOf(state, shown, pointed);
    if (aim.targets.size === 0) return none;
    const extentOf = (id) => [elements.get(id).extent, first.has(id) ? labelBoxes.get(id) : null].filter(Boolean);
    /** The camera that holds `targets` whole; the set grows by whatever that camera would cut. */
    const fit = (wide, targets) => {
      const must = [...targets].flatMap(extentOf);
      for (const m of marks) if (targets.has(m.target)) must.push(markExtent(m.as, elements.get(m.target), m.order));
      for (const hop of plan.hops) { const note = blockedNote(hop, elements, scene.area); if (note) must.push(textBox(note)); }
      // a group's title is framed with the group when the whole group is
      for (const [group, members] of index.members) if (shown.has(group) && members.length > 0 && members.every((id) => targets.has(id)) && elements.get(group)?.extent) must.push(elements.get(group).extent);
      let cam = full;
      // one or two nodes on a sheet made for eleven would be one small box on an empty plate: a first
      // build is framed close enough that the node and its picture fill the plate, the way a lesson
      // opens on the one thing it is about, and the camera draws back as the figure grows
      const lone = wide && [...targets].filter((id) => index.type.get(id) === 'node').length <= LONE_NODES;
      for (let pass = 0; pass < PASSES; pass += 1) {
        cam = fitCamera(unionBox(must), scene.area, lone ? FRAME.lone : wide ? FRAME.wide : FRAME.close);
        const more = [...shown].filter((id) => {
          const el = elements.get(id);
          if (!el?.extent || targets.has(id) || index.type.get(id) === 'group') return false;
          // a view of the whole takes in the words of the furniture it would cut (the name of an analogy's column)
          if (el.furniture) return wide && seenIn(cam, el.extent) === 'cut';
          // an edge between two framed nodes is drawn whole; anything else only if the frame would cut it
          return index.type.get(id) === 'edge' ? targets.has(el.from) && targets.has(el.to) : seenIn(cam, el.extent) === 'cut';
        });
        if (more.length === 0) break;
        for (const id of more) { targets.add(id); must.push(...extentOf(id)); }
      }
      return cam;
    };
    let { targets } = aim;
    let camera = fit(aim.wide, targets);
    // a view of the whole takes in the strip of the scene's other objects (cast.js) when that costs it
    // little: a first step with one node on stage is not pushed back to an empty sheet to show the strip
    const cast = aim.wide ? [...shown].filter((id) => elements.get(id)?.cast === true) : [];
    if (cast.length > 0) {
      const withCast = fit(true, new Set([...targets, ...cast]));
      if (withCast.w <= camera.w * CAST_COST) { camera = withCast; targets = new Set([...targets, ...cast]); }
    }
    if (!aim.wide) {
      // A close frame is worth what it hides only when it really closes in. One that would still
      // show most of what is on stage enlarges nothing a reader could tell, and leaves the rest
      // of the figure (often the very node the lesson is leading to) outside the window, with
      // lines running off the edge towards it. Such a view shows everything on stage instead.
      const all = aimOf({ ...state, frame: 'overview' }, shown, pointed).targets;
      const open = fit(true, all);
      const hides = [...all].some((id) => seenIn(camera, elements.get(id).extent) !== 'in');
      if (hides && camera.w > open.w * CLOSE_WORTH) { camera = open; targets = all; }
    }
    const whole = (id) => offTags(id) && ((targets.has(id) && first.has(id)) || seenIn(camera, labelBoxes.get(id)) === 'in');
    const labels = wanted(whole);
    const clipped = new Set([...under(labels), ...[...shown].filter((id) => { const el = elements.get(id); return el?.extent && (el.furniture || index.type.get(id) === 'group') && seenIn(camera, el.extent) === 'cut'; })]);
    return { camera, labels, clipped };
  }

  /** The labels on stage: those the view points at first, at most eight, none on another. */
  function labelsFor(state, shown, focus, hops) {
    const touched = [...focus].flatMap((id) => (index.type.get(id) === 'node' ? edgesOf(id).map((e) => e.id) : [id]));
    const first = [...touched, ...state.marks.map((m) => m.id), ...hops.map((h) => h.edge)];
    const labelled = scene.elements.filter((el) => el.label && shown.has(el.id)).map((el) => el.id);
    return (keep) => pickVisible(keep ? labelled.filter(keep) : labelled, first, MAX_LABELS, labelBoxes);
  }

  return function stillOf(view) {
    const state = normaliseView(instrument, view, index);
    let plan = NO_PLAY;
    try { plan = planPlay(instrument, state, scene.runOrder); } catch (err) {
      // a view the model cannot honour (a value outside its range, say) is shown without its play
      if (!(err instanceof Error)) throw err;
      emit('fault', instrument.id, err.message);
    }
    const shown = new Set(state.shown);
    const focus = new Set(state.focus.flatMap((id) => [id, ...(index.members.get(id) ?? [])]).filter((id) => shown.has(id)));
    const toValues = valuesOf(state);
    const hops = plan.hops.map((h) => ({ ...h, values: toValues(h.to, h.vars) }));
    const failed = hops.find((h) => !h.fired);
    if (failed) emit('blocked', failed.edge, failed.message);
    const values = toValues(plan.end.at, plan.end.vars);
    const marks = seatMarks(expandMarks(state.marks, elements, facts).filter((m) => shown.has(m.target)), shown, values);
    const frame = frameFor(state, plan, shown, marks, labelsFor(state, shown, focus, hops));
    return {
      view: view ?? {}, state, shown, focus, marks, values, at: plan.end.at,
      plan: { start: { at: plan.start.at, values: toValues(plan.start.at, plan.start.vars) }, hops },
      camera: frame.camera, labels: frame.labels, clipped: frame.clipped,
    };
  };
}
