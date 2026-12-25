// One renderer for the graph instruments (statechart, process, causal, argument, analogy, proof,
// timeline). It asks js/core/layout for geometry once, then describes every group, node and edge
// as a scene element: washes, hachure, ink strokes, text, a label with its leader, a hit target.
// The scene is plain data (no DOM), so it is built and counted under node --test; js/plate/svg.js
// turns it into the three stacked layers. What differs between kinds lives in graphkinds.js; how
// a node is given the room its name needs lives in nodefit.js; how a long chain is folded into
// two rows, and two coincident lines are parted, lives in wrap.js.

import { layout } from '../core/layout/index.js';
import * as rough from './rough.js';
import { roundRectPoly, ellipsePoly, lozengePoly, regionOf, smooth, along, lengthOf, slice, thin, offset, boxOf, unionBox, overlap } from './geom.js';
import { measure, wrap, wrapAll, placeLabels, textBox, TYPE, LINE } from './labels.js';
import { groupTones } from './stamp.js';
import { pictureOf, inkPicture, linkedActor } from './picture.js';
import { KIND_STYLES } from './graphkinds.js';
import { legibleBoxes, reclip, nameOf, pictureBox, pictureSide, pictureRise, commonSize, METER } from './nodefit.js';
import { wrapChain, spreadTwins } from './wrap.js';
import { castBand, castElements } from './cast.js';

/** Hatch angle of each hue in degrees; mirrors --mu-hatch-* and is replaced by the live tokens in a browser. */
export const HATCH_ANGLES = Object.freeze({ a: 45, b: 135, c: 0, d: 90, e: 68, accent: 22, ink: 112 });
/** The figure area a graph is laid out in (plate units). */
export const FIGURE = Object.freeze({ w: 928, h: 506 });
export const GRAPH_KINDS = Object.freeze(Object.keys(KIND_STYLES));

const FACES = Object.freeze({ strong: { size: TYPE, face: 'strong' }, mono: { size: TYPE, face: 'mono' }, sans: { size: TYPE, face: 'sans' }, italic: { size: TYPE, face: 'serif' } });
const LABEL_LINES = 5; // the most lines one part of an edge label takes

/** Path data of a clean polygon or polyline. */
export const pathOf = (poly, closed = true) => `M${poly.map((p) => `${rough.r1(p[0])} ${rough.r1(p[1])}`).join('L')}${closed ? 'Z' : ''}`;

function outlineOf(box, style) {
  switch (style.shape) {
    case 'ellipse': return ellipsePoly(box.x, box.y, box.w / 2, box.h / 2, 14);
    case 'lozenge': return lozengePoly(box, Math.min(12, box.h / 3));
    case 'rect': return roundRectPoly(box, 0);
    default: return roundRectPoly(box, style.r ?? box.h / 2.4, 3);
  }
}

function nodeText(n, box, style, inset) {
  const fit = nameOf(n, box, style);
  const rows = Math.max(1, Math.floor((box.h - 8 - (style.sub ? TYPE : 0) - pictureRise(box)) / (fit.size * LINE)));
  // a name is cut only when the layout left no room to wrap it and none to widen its node
  const lines = fit.lines.length <= rows ? fit.lines : wrap(n.label ?? n.id, fit.room, fit.size, fit.face, rows);
  const total = lines.length + (style.sub ? 1 : 0);
  const cx = box.x + (inset.left - inset.right) / 2;
  const top = box.y - ((total - 1) * fit.size * LINE) / 2 + fit.size * 0.34 - (style.meter ? METER.room / 2 : 0) + pictureRise(box) / 2;
  const text = [{ x: cx, y: top, lines, cls: `node${style.face === 'italic' ? ' italic' : ''}${style.bold ? ' strong' : ''}${style.ghost || style.faint ? ' ghost' : ''}`, size: fit.size, anchor: 'middle', lh: fit.size * LINE }];
  if (style.sub) text.push({ x: cx, y: top + lines.length * fit.size * LINE - 1, lines: [style.sub], cls: 'value', size: TYPE, anchor: 'middle', key: 'value' });
  return text;
}

function nodeElement(ctx, n, box, style) {
  const id = ctx.seed(n.id);
  const outline = outlineOf(box, style);
  const el = { id: n.id, type: 'node', box, outline, frame: { shape: style.shape ?? 'cartouche', r: style.r }, title: n.label ?? n.id, note: n.note ?? '', wash: [], hatch: [], fill: [], ink: [], text: [], hit: { box }, tone: style.tone ?? null, ghost: Boolean(style.ghost) };
  if (!style.ghost) el.fill.push({ d: pathOf(outline), tone: 'paper' });
  if (style.wash && style.tone && !style.ghost) rough.wash(`${id}/w`, outline, { spread: 2.2 }).forEach((d, layer) => el.wash.push({ d, tone: style.tone, layer }));
  if (style.hatch && style.tone && !style.ghost) {
    const strip = style.hatch === 'side' ? roundRectPoly({ x: box.x - box.w / 2 + 6, y: box.y, w: 12, h: box.h }, 0) : outline;
    el.hatch.push({ d: rough.hachure(`${id}/h`, strip, { angle: ctx.angles[style.tone], gap: 4.5 }), tone: style.tone });
  }
  const cls = `${style.bold ? 'bold' : ''}${style.ghost ? ' ghost' : ''}${style.faint ? ' faint' : ''}`.trim();
  const strokes = style.shape === 'rect' ? rough.polyline(`${id}/o`, outline, { closed: true }) : rough.loop(`${id}/o`, outline);
  strokes.forEach((d) => el.ink.push({ d, cls, dash: style.ghost ? '4 3.5' : null }));
  if (style.double) {
    const inner = outlineOf({ ...box, w: box.w - 8, h: box.h - 8 }, { ...style, r: (style.r ?? box.h / 2.4) - 3 });
    el.ink.push({ d: (style.shape === 'rect' ? rough.polyline(`${id}/i`, inner, { closed: true, passes: 1 }) : rough.loop(`${id}/i`, inner, { passes: 1 }))[0], cls: `hair ${cls}`.trim(), dash: null });
  }
  const inset = { left: style.insetLeft ?? 0, right: style.insetRight ?? 0 };
  // the picture of the thing the node names: its own drawing, a modelled object's strokes, or a symbol
  const at = pictureBox(n, box, inset.left);
  // one entity keeps one hue on the plate and in the scene: a node with no hue of its own takes its actor's
  const actor = linkedActor(ctx.scene, ctx.inst.id, n.id);
  const hue = style.tone ?? ctx.tones.get(n.group) ?? (HATCH_ANGLES[actor?.tone] !== undefined ? actor.tone : 'ink');
  const pic = inkPicture(`${id}/p`, pictureOf(n, ctx.inst, ctx.scene), at, ctx.angles, hue);
  for (const key of ['wash', 'hatch', 'fill']) if (!style.ghost) el[key].push(...pic[key].map((f) => ({ ...f, pic: true })));
  // the picture's strokes are told from the node's own outline (js/plate/pictures.js hands them to the lift)
  el.ink.push(...pic.ink.map((s) => ({ ...s, pic: true, cls: style.ghost ? `${s.cls} ghost` : s.cls })));
  el.picture = { ...pic.drawn, box: at, tone: hue, actor: actor?.id ?? null };
  inset.left += pictureSide(n, box);
  el.text = nodeText(n, box, style, inset);
  if (style.meter) {
    // a quantity has extent: a bar under the name, as long as the value is large (overlay.js keeps it live)
    const [x0, x1] = [box.x - box.w / 2 + inset.left + 4, box.x + box.w / 2 - 12];
    el.meter = { x: x0, y: box.y + box.h / 2 - METER.foot, w: Math.max(12, x1 - x0), h: METER.h, scale: style.meter.scale, value: style.meter.value, tone: style.tone ?? ctx.tones.get(n.group) ?? 'ink' };
    el.ink.push({ d: `M${rough.r1(el.meter.x)} ${rough.r1(el.meter.y + METER.h / 2 + 1.5)}h${rough.r1(el.meter.w)}`, cls: 'hair rule', dash: null });
  }
  const extra = style.decor ? style.decor(ctx, n, box, id) : null;
  if (extra) for (const key of ['wash', 'hatch', 'fill', 'ink', 'text']) if (extra[key]) el[key].push(...extra[key]);
  if (extra?.handle) el.handle = extra.handle;
  // everything that belongs to the node and must stay whole when a camera frames it
  el.extent = unionBox([box, ...(el.medal ? [el.medal] : []), ...el.text.slice(1).map(textBox), ...(el.handle ? [el.handle.box] : []), ...(extra?.reach ?? [])]);
  return el;
}

function centreLine(ctx, e, route) {
  let pts = route.points.map((p) => [p[0], p[1]]);
  if (pts.length === 2) {
    const [a, b] = pts;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const bow = Math.min(11, len * 0.055);
    pts = [a, [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / len) * bow, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * bow], b];
  }
  return { pts, dense: smooth(pts, 5) };
}

function edgeInk(id, pts, dense, style) {
  const len = lengthOf(dense);
  const cls = `${style.weight ?? ''}${style.ghost ? ' ghost' : ''}`.trim();
  const ink = [];
  const push = (d, more = {}) => ink.push({ d, cls, tone: style.tone ?? null, dash: style.dash ?? null, ...more });
  if (style.snapped) {
    const gap = Math.min(0.1, 9 / len);
    // a snapped thread: the two halves spring apart at the break, each with a short frayed end
    [[0, 0.5 - gap], [0.5 + gap, 1]].forEach(([u0, u1], k) => {
      const half = thin(slice(dense, u0, u1), 4);
      const end = along(dense, k === 0 ? u1 : u0);
      const side = k === 0 ? 1 : -1;
      const tip = [end.x - Math.sin(end.angle) * 4.5 * side, end.y + Math.cos(end.angle) * 4.5 * side];
      half[k === 0 ? half.length - 1 : 0] = tip;
      const a = end.angle + side * 1.15;
      push(rough.curve(`${id}/s${k}`, half, { passes: 1 })[0] + rough.line(`${id}/f${k}`, [tip[0] - Math.cos(a) * 4, tip[1] - Math.sin(a) * 4], [tip[0] + Math.cos(a) * 4, tip[1] + Math.sin(a) * 4], { passes: 1, over: 0.4 })[0]);
    });
  } else if (style.paired) {
    [-2.1, 2.1].forEach((d, k) => push(rough.curve(`${id}/p${k}`, thin(offset(dense, d), Math.max(3, pts.length)), { passes: 1 })[0]));
  } else rough.curve(`${id}/c`, pts, style.dash ? { passes: 1 } : undefined).forEach((d) => push(d));
  const tip = along(dense, 1);
  const aim = along(dense, Math.max(0, 1 - 9 / len)).angle;
  if (style.head !== 'none') {
    const last = ink[ink.length - 1];
    last.d += rough.arrow(`${id}/a`, [tip.x, tip.y], aim, style.head === 'small' ? 6.5 : 9);
    if (style.head === 'bar') {
      const p = along(dense, Math.max(0, 1 - 13 / len));
      last.d += `M${rough.r1(p.x - Math.sin(aim) * 5.5)} ${rough.r1(p.y + Math.cos(aim) * 5.5)}L${rough.r1(p.x + Math.sin(aim) * 5.5)} ${rough.r1(p.y - Math.cos(aim) * 5.5)}`;
    }
  }
  if (style.sign) {
    const p = along(dense, Math.max(0.5, 1 - 26 / len));
    const [sx, sy] = [p.x - Math.sin(p.angle) * 10, p.y + Math.cos(p.angle) * 10];
    ink.push({ d: `${rough.sign(`${id}/sr`, 'ring', sx, sy, 6)}${rough.sign(`${id}/sb`, 'bar', sx, sy, 3.4)}${style.sign === '+' ? `M${rough.r1(sx)} ${rough.r1(sy - 3.4)}L${rough.r1(sx)} ${rough.r1(sy + 3.4)}` : ''}`, cls: 'sign', tone: style.tone ?? null, dash: null, paper: true });
  }
  return ink;
}

/** The lines of an edge label: each part wrapped to its width, never shortened while it has lines left. */
function labelLines(parts) {
  return parts.filter((l) => l.text).flatMap((l) => {
    const { size, face } = FACES[l.face];
    const all = l.wrap ? wrapAll(l.text, l.wrap, size, face) : [l.text];
    return (all.length <= LABEL_LINES ? all : wrap(l.text, l.wrap, size, face, LABEL_LINES)).map((text) => ({ text, face: l.face }));
  });
}

function edgeElement(ctx, e, route, style) {
  const id = ctx.seed(e.id);
  const { pts, dense } = centreLine(ctx, e, route);
  const mid = along(dense, 0.5);
  const el = {
    id: e.id, type: 'edge', box: boxOf(dense), path: dense, from: e.from, to: e.to, title: style.title ?? e.label ?? e.kind ?? e.id, note: e.note ?? style.note ?? '',
    wash: [], hatch: [], fill: [], ink: edgeInk(id, pts, dense, style), text: [], hit: { d: pathOf(thin(dense, Math.max(3, Math.ceil(lengthOf(dense) / 28))), false) }, tone: style.tone ?? null, ghost: Boolean(style.ghost),
  };
  el.extent = { ...el.box, w: el.box.w + 12, h: el.box.h + 12 };
  const lines = labelLines(style.label ?? []);
  if (lines.length > 0) {
    const w = Math.max(...lines.map((l) => measure(l.text, FACES[l.face].size, FACES[l.face].face))) + 6;
    const h = lines.reduce((s, l) => s + FACES[l.face].size * LINE, 0) + 2;
    // a label hangs from the middle of its line, or from a third of the way either side when the middle is taken
    const anchors = lengthOf(dense) > 60 ? [0.34, 0.66].map((u) => { const p = along(dense, u); return [p.x, p.y]; }) : [];
    // a name stands beside its line: outside the bow of a curved line (an arc's name at its
    // crown, not in the tangle between the arc and its nodes), to one side of a straight one
    const [first, last] = [dense[0], dense[dense.length - 1]];
    const bow = [mid.x - (first[0] + last[0]) / 2, mid.y - (first[1] + last[1]) / 2];
    const prefer = Math.hypot(bow[0], bow[1]) > 6 ? bow : [-Math.sin(mid.angle), Math.cos(mid.angle)];
    el.want = { id: e.id, anchor: [mid.x, mid.y], anchors, w, h, prefer, lines };
  }
  return el;
}

function groupElement(ctx, g, boxes, tone) {
  const id = ctx.seed(g.id);
  const region = regionOf(boxes, 15);
  const el = { id: g.id, type: 'group', box: boxOf(region), region, title: g.title ?? g.id, note: '', wash: [], hatch: [], fill: [], ink: [], text: [], hit: null, tone };
  rough.wash(`${id}/w`, region, { spread: 4 }).forEach((d, layer) => el.wash.push({ d, tone, layer }));
  el.hatch.push({ d: rough.hachure(`${id}/h`, region, { angle: ctx.angles[tone], gap: 7.5, rough: 0.5 }), tone });
  return el;
}

/**
 * Hang each group's title where it lies on nothing: under the lowest point of its region first
 * (self-loops and most labels sit above nodes), otherwise above or beside it. Titles are placed
 * after the nodes, because a medallion or a neighbouring group may already own the nearest spot.
 */
function titleGroups(ctx, elements, frames = []) {
  const taken = elements.filter((el) => el.type === 'node').map((el) => el.extent);
  // a title is not set across a line either: every edge is a string of small boxes it keeps off
  const lines = elements.filter((el) => el.type === 'edge').flatMap((el) => thin(el.path, Math.max(2, Math.ceil(lengthOf(el.path) / 12))).map((p) => ({ x: p[0], y: p[1], w: 8, h: 8 })));
  for (const el of elements.filter((x) => x.type === 'group')) {
    const size = TYPE;
    const [tw, b] = [measure(el.title, size, 'strong'), el.box];
    const floor = Math.max(...el.region.map((p) => p[1]));
    const lows = el.region.filter((p) => p[1] > floor - 3);
    const low = lows.reduce((s, p) => s + p[0], 0) / lows.length;
    const [under, over] = [b.y + b.h / 2 + size + 3, b.y - b.h / 2 - 6];
    const [left, right] = [b.x - b.w / 2 + tw / 2 + 6, b.x + b.w / 2 - tw / 2 - 6];
    const spots = [[low, floor + size + 3], [b.x, under], [b.x, over], [left, under], [right, under], [left, over], [right, over],
      // and, in a crowded figure, the quarter points of the region's upper and lower edge,
      [b.x - b.w / 4, under], [b.x + b.w / 4, under], [b.x - b.w / 4, over], [b.x + b.w / 4, over],
      // or beside it, at the height of its last row or of its middle
      ...[floor - 24, b.y].flatMap((y) => [[b.x + b.w / 2 + tw / 2 + 8, y], [b.x - b.w / 2 - tw / 2 - 8, y]])];
    let best = null;
    spots.forEach(([x, y], rank) => {
      const tx = Math.max(tw / 2 + 4, Math.min(ctx.area.w - tw / 2 - 4, x));
      const box = { x: tx, y: y - size / 3, w: tw + 8, h: size + 6 };
      const off = Math.max(0, 4 - (box.y - box.h / 2)) + Math.max(0, box.y + box.h / 2 - (ctx.area.h - 2));
      const on = (boxes) => boxes.reduce((s, t) => s + overlap(box, t), 0);
      const cost = rank + off * 1000 + on(taken) * 10 + on(lines) + on(frames) * 40;
      if (best === null || cost < best.cost - 1e-9) best = { cost, tx, y, box };
    });
    el.text.push({ x: best.tx, y: best.y, lines: [el.title], cls: 'group', size, anchor: 'middle', tone: el.tone });
    el.hit = { box: best.box };
    el.extent = best.box;
    taken.push(best.box);
    delete el.region;
  }
}

function placeEdgeLabels(ctx, elements) {
  // the largest notes are the hardest to seat, so they choose first
  const wants = elements.filter((el) => el.want).map((el) => el.want).sort((a, b) => b.w * b.h - a.w * a.h);
  const obstacles = [];
  for (const el of elements) {
    if (el.type === 'node') obstacles.push({ ...el.box, w: el.box.w + 8, h: el.box.h + 8, weight: 3, block: 200 });
    if (el.medal) obstacles.push({ ...el.medal, weight: 3, block: 200 });
    if (el.type === 'edge' || el.path) for (const p of thin(el.path, Math.max(2, Math.ceil(lengthOf(el.path) / 16)))) obstacles.push({ x: p[0], y: p[1], w: 11, h: 11, weight: 2, block: 60 }); // a label's own line too: words across it read no better than across another's
    // names and tags outside a node's own box, group titles, panel titles
    for (const t of el.type === 'node' ? el.text.slice(1) : el.text) obstacles.push({ ...textBox(t), weight: 4, block: 300 });
    for (const rule of el.rules ?? []) obstacles.push({ ...rule, weight: 2 });
  }
  const placed = new Map(placeLabels(wants, { obstacles, bounds: ctx.area }).map((p) => [p.id, p]));
  for (const el of elements) {
    if (!el.want) continue;
    const p = placed.get(el.id);
    const leader = p.leader ? rough.line(`${ctx.seed(el.id)}/l`, p.leader[0], p.leader[1], { passes: 1, rough: 0.5, over: 0 })[0] : null;
    el.label = { x: p.x, y: p.y, w: p.w, h: p.h, lines: el.want.lines.map((l) => ({ text: l.text, face: l.face, size: FACES[l.face].size })), lh: LINE, leader };
    delete el.want;
  }
}

/** Clear space a kind needs over its top row: a proof line carries its number and role above its box. */
const HEADROOM = Object.freeze({ proof: TYPE * 0.82 + 7 });

/** Move a whole laid-out figure down by `dy`: boxes, routes and the layout they are read against. */
function lower(ctx, dy) {
  const down = (b) => ({ ...b, y: b.y + dy });
  const pt = (p) => [p[0], p[1] + dy];
  ctx.boxes = Object.fromEntries(Object.entries(ctx.boxes).map(([id, b]) => [id, down(b)]));
  ctx.lay = {
    ...ctx.lay, nodes: Object.fromEntries(Object.entries(ctx.lay.nodes).map(([id, b]) => [id, down(b)])),
    edges: Object.fromEntries(Object.entries(ctx.lay.edges).map(([id, r]) => [id, { ...r, points: r.points.map(pt), ...(Array.isArray(r.label) ? { label: pt(r.label) } : {}) }])),
  };
}

/**
 * Describe a graph instrument as a scene.
 * @param {object} inst a valid graph instrument (not plot, not bench)
 * @param {{ facts: object[], stats: object }} report its checker report
 * @param {{ seed: string, angles?: Record<string, number>, scene?: object|null }} opts seed: "lessonId/instrumentId"; scene: the lesson's
 *   scene (mu-scene/1), so that a node tied to an actor can take that actor's object and hue
 * @returns {{ kind: string, area: { w: number, h: number }, elements: object[], derived: { id: string, needs: string[] }[], runOrder: string[], vars: { name: string, unit: string }[], avoid: object[] }}
 *   every element carries `extent`: the box that must stay whole when a camera frames the element
 * @throws {RangeError} for a kind this renderer does not draw; layout errors for a broken graph
 */
export function buildGraph(inst, report, opts) {
  const kind = KIND_STYLES[inst?.kind];
  if (!kind) throw new RangeError(`graphplate: cannot draw instrument kind ${JSON.stringify(inst?.kind)}; graph kinds are ${GRAPH_KINDS.join(', ')}`);
  if (typeof opts?.seed !== 'string' || opts.seed === '') throw new TypeError('graphplate: opts.seed must be the identity string "lessonId/instrumentId"');
  // a chain too long for one line is folded into two rows, so that its boxes can hold readable names
  // and two lines the layout drew in one place are moved apart, so that both are seen
  // the actors of the lesson's scene that no node stands for are drawn in a strip at the foot of the
  // figure (cast.js); the graph is laid out in what is left above it
  const band = castBand(opts.scene ?? null, inst, FIGURE.w);
  const room = { w: FIGURE.w, h: FIGURE.h - band.h };
  const lay = spreadTwins(inst, wrapChain(inst, layout(inst, { width: room.w, height: room.h }), room));
  const tones = groupTones(inst);
  const ctx = {
    inst, report, lay, tones, scene: opts.scene ?? null, area: room, angles: { ...HATCH_ANGLES, ...opts.angles },
    seed: (id) => `${opts.seed}/${id}`,
    fact: new Map((report?.facts ?? []).map((f) => [f.id, f])),
    stats: report?.stats ?? {},
  };
  const styles = new Map(inst.nodes.map((n) => [n.id, kind.node(ctx, n, lay.nodes[n.id])]));
  ctx.boxes = legibleBoxes(inst, lay, styles, room);
  // a tag set over the top row must lie inside the figure: the whole drawing moves down into the room below it
  const all = Object.values(ctx.boxes);
  const [top, foot] = [Math.min(...all.map((b) => b.y - b.h / 2)), Math.max(...all.map((b) => b.y + b.h / 2))];
  const dy = Math.min((HEADROOM[inst.kind] ?? 0) - top, room.h - 4 - foot);
  if (dy > 0.5) lower(ctx, dy);
  const maxSize = commonSize(inst, ctx.boxes, styles);
  if (maxSize !== undefined) for (const [id, style] of styles) if (style.shape === 'ellipse') styles.set(id, { ...style, maxSize });
  const elements = [];
  for (const g of inst.groups ?? []) {
    const boxes = inst.nodes.filter((n) => n.group === g.id).map((n) => ctx.boxes[n.id]);
    if (boxes.length > 0) elements.push(groupElement(ctx, g, boxes, tones.get(g.id)));
  }
  for (const n of inst.nodes) elements.push(nodeElement(ctx, n, ctx.boxes[n.id], styles.get(n.id)));
  for (const e of inst.edges ?? []) elements.push(edgeElement(ctx, e, reclip(ctx.lay.edges[e.id], e, ctx.lay, ctx.boxes), kind.edge(ctx, e)));
  titleGroups(ctx, elements, kind.frames ? kind.frames(ctx) : []);
  const derived = kind.extras ? kind.extras(ctx, elements) : [];
  // furniture (a column's frame, the time axis) may be cut by a camera; only its words must stay whole
  for (const d of derived) d.extent = d.furniture ? (d.text.length > 0 ? unionBox(d.text.map(textBox)) : null) : unionBox([d.box, ...d.text.map(textBox)]);
  elements.push(...derived);
  placeEdgeLabels(ctx, elements);
  elements.push(...castElements(band, FIGURE, opts.seed, ctx.angles));
  return {
    kind: inst.kind, area: FIGURE, elements,
    derived: [...derived, ...elements.filter((el) => el.cast)].map((d) => ({ id: d.id, needs: d.needs ?? [] })),
    runOrder: kind.runOrder ? kind.runOrder(ctx) : (inst.edges ?? []).map((e) => e.id),
    vars: Object.entries(inst.vars ?? {}).map(([name, v]) => ({ name, unit: v?.unit ?? '' })),
    // what a tag laid over the figure keeps off: names, medallions, handles, group titles
    avoid: elements.filter((el) => (el.type === 'node' || el.type === 'group' || el.cast) && el.extent).map((el) => el.extent),
    // and the lines it is not set across: every edge as a string of small boxes, by edge id
    lines: elements.filter((el) => el.type === 'edge').map((el) => ({ id: el.id, boxes: thin(el.path, Math.max(2, Math.ceil(lengthOf(el.path) / 10))).map((p) => ({ x: p[0], y: p[1], w: 7, h: 7 })) })),
  };
}

/**
 * How many SVG nodes a scene element becomes (svg.js keeps to this), for the 400-node budget.
 * @param {object} el
 * @returns {number}
 */
export function nodeCost(el) {
  const washGroup = el.wash.length + el.hatch.length + el.fill.length + (el.meter ? 1 : 0);
  const label = el.label ? 2 + el.label.lines.length + (el.label.leader ? 1 : 0) : 0;
  const text = el.text.reduce((s, t) => s + 1 + (t.lines.length > 1 ? t.lines.length : 0), 0);
  return (washGroup > 0 ? 1 + washGroup : 0) + 1 + el.ink.length + (text + label > 0 || el.hit ? 1 : 0) + text + label + (el.hit ? 1 : 0) + (el.handle ? 1 : 0);
}
