// What each graph kind looks like on a plate. graphplate.js draws nodes, edges and groups the same
// way for every kind; this file only answers "which shape, which stroke, which extra ink" from the
// model and from the checker's report. Everything the checker computed (unreachable states, dead
// transitions, grounded labels, cruxes, parallels and breaks, proof order, loop polarity) is read
// from the report, never from what the author asserted.

import * as rough from './rough.js';
import { ellipsePoly, unionBox } from './geom.js';
import { whenOrdinal } from '../core/check/kinds.js';
import { solve } from '../core/check/index.js';
import { TYPE } from './labels.js';

const LABEL_W = 150; // an edge label wraps at this width
const blank = (id, box, title, needs = []) => ({ id, type: 'derived', needs, box, title, note: '', wash: [], hatch: [], fill: [], ink: [], text: [], hit: null, tone: null });
const violated = (ctx, id) => ctx.fact.get(id)?.verdict === 'violated';
const capsLabel = (e) => (e.label ? [{ text: e.label, face: 'strong', wrap: LABEL_W }] : []);
const number = (v) => (typeof v === 'number' ? String(Number(v.toPrecision(3))) : String(v));

const GUARD_TOKEN = /'[^']*'|[A-Za-z_][\w.]*|\d+(?:\.\d+)?|==|!=|<=|>=|&&|\|\||[^\s]/g;
const GUARD_WORDS = Object.freeze({ '==': 'is', '!=': 'is not', '&&': 'and', '||': 'or', '<=': '≤', '>=': '≥', '!': 'not' });

/**
 * A guard in a reader's words: "effect == 'none' || n < 3" reads "effect is none or n < 3".
 * Only the operators are respelled; names, numbers and the order of the expression are the
 * author's own, and the expression itself stays in the element's note for anyone who selects it.
 * @param {string} expr a guard in the expression language (SPEC section 4)
 * @returns {string}
 */
export function sayGuard(expr) {
  const said = (String(expr).match(GUARD_TOKEN) ?? []).map((tok) => (tok[0] === "'" ? tok.slice(1, -1) : GUARD_WORDS[tok] ?? tok));
  return said.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ,/g, ',');
}

// ---------------------------------------------------------------- statechart

function initialDecor(ctx, n, box, id) {
  const fromLeft = ctx.lay.dir !== 'TB' && box.x - box.w / 2 > 34;
  const end = fromLeft ? [box.x - box.w / 2 - 2, box.y] : [box.x, box.y - box.h / 2 - 2];
  const start = fromLeft ? [end[0] - 22, end[1]] : [end[0], end[1] - 20];
  return {
    fill: [{ d: rough.disc(start[0], start[1], 4), tone: 'ink' }],
    ink: [{ d: rough.line(`${id}/init`, start, end, { passes: 1, over: 0 })[0] + rough.arrow(`${id}/init`, end, fromLeft ? 0 : Math.PI / 2, 7), cls: '', dash: null }],
    reach: [{ x: start[0], y: start[1], w: 10, h: 10 }],
  };
}

const statechart = {
  node: (ctx, n) => ({ shape: 'cartouche', ghost: violated(ctx, `reach:${n.id}`), double: n.kind === 'terminal', decor: n.kind === 'initial' ? initialDecor : null }),
  edge: (ctx, e) => {
    const dead = violated(ctx, `fires:${e.id}`);
    return { ghost: dead, dash: dead ? '5 4' : null, title: e.label, label: [...capsLabel(e), ...(e.guard ? [{ text: `when ${sayGuard(e.guard)}`, face: 'italic', wrap: LABEL_W + 20 }] : [])] };
  },
};

// ---------------------------------------------------------------- loops (process, causal)

function loopBadge(ctx, id, edgeIds, letter, title, elements) {
  const byId = new Map(elements.map((el) => [el.id, el]));
  const boxes = edgeIds.map((e) => byId.get(byId.get(e)?.from)?.box).filter(Boolean);
  if (boxes.length < 2) return null;
  const mx = boxes.reduce((s, b) => s + b.x, 0) / boxes.length;
  const my = boxes.reduce((s, b) => s + b.y, 0) / boxes.length;
  const r = 11;
  const crowded = (x, y) => elements.some((el) => (el.type === 'node' && Math.abs(el.box.x - x) < el.box.w / 2 + r + 6 && Math.abs(el.box.y - y) < el.box.h / 2 + r + 6)
    || (el.type === 'edge' && el.path.some((p) => Math.hypot(p[0] - x, p[1] - y) < r + 8)));
  // the middle of the loop if it is free, otherwise the nearest free spot around it
  const spots = [[0, 0], ...[26, 48, 72].flatMap((d) => [[0, d], [0, -d], [d * 1.5, 0], [-d * 1.5, 0], [d, d], [-d, d], [d, -d], [-d, -d]])].map(([dx, dy]) => [mx + dx, my + dy]);
  const spot = spots.find(([x, y]) => x > r + 4 && y > r + 4 && x < ctx.area.w - r - 4 && y < ctx.area.h - r - 4 && !crowded(x, y));
  if (!spot) return null;
  const [cx, cy] = spot;
  const el = blank(id, { x: cx, y: cy, w: 2 * r + 6, h: 2 * r + 6 }, title, edgeIds);
  const arc = Array.from({ length: 7 }, (_, i) => { const a = -Math.PI * 0.35 + (i / 6) * Math.PI * 1.6; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const endAngle = -Math.PI * 0.35 + Math.PI * 1.6 + Math.PI / 2;
  el.ink.push({ d: rough.curve(`${ctx.seed(id)}/arc`, arc, { passes: 1, rough: 0.5 })[0] + rough.arrow(`${ctx.seed(id)}/arc`, arc[6], endAngle, 5.5), cls: 'hair', dash: null });
  if (letter) el.text.push({ x: cx, y: cy + 4.2, lines: [letter], cls: 'badge', size: TYPE, anchor: 'middle' });
  el.hit = { box: el.box };
  return el;
}

const process = {
  node: () => ({ shape: 'round', r: 4 }),
  edge: (ctx, e) => ({ label: capsLabel(e), title: e.label ?? 'flows to' }),
  extras: (ctx, elements) => (ctx.stats.loops ?? []).slice(0, 2).map((ids, i) => loopBadge(ctx, `loop:${i}`, ids, '', ctx.fact.get(`loop:${i}`)?.claim ?? 'Loop', elements)).filter(Boolean),
};

// ---------------------------------------------------------------- causal

function doHandle(ctx, n, box, id) {
  const h = { x: box.x + box.w * 0.3, y: box.y - box.h / 2 - 4, w: 26, h: 15 };
  const corners = [[h.x - 13, h.y - 7.5], [h.x + 13, h.y - 7.5], [h.x + 13, h.y + 7.5], [h.x - 13, h.y + 7.5]];
  return {
    fill: [{ d: `M${corners.map((p) => `${rough.r1(p[0])} ${rough.r1(p[1])}`).join('L')}Z`, tone: 'paper' }],
    ink: [{ d: rough.polyline(`${id}/do`, corners, { closed: true, passes: 1, rough: 0.5, over: 0.8 })[0], cls: 'hair', dash: null }],
    text: [{ x: h.x, y: h.y + 3.8, lines: ['do'], cls: 'handle', size: TYPE, anchor: 'middle' }],
    handle: { box: { ...h, w: 32, h: 22 } },
  };
}

/** A bar is this many times as long as the largest resting value it is read against, at most. */
const METER_HEADROOM = 3;

/**
 * The full scale of each quantity's bar. A quantity the reader sets is read against its own
 * declared range. Quantities that follow from others are read against one another: those of one
 * group share one scale, so that 49 is drawn longer than 18. The scale is the largest value the
 * group reaches when each input is taken to either end of its range, held to a few times the
 * largest resting value so that the resting bars can be told apart.
 * @param {object} inst a causal instrument @param {Record<string, unknown>} [baseline] resting values by node
 * @returns {Map<string, number>} node id -> the value at which its bar is full
 */
export function meterScales(inst, baseline = {}) {
  const abs = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.abs(v) : 0);
  const reach = new Map(inst.nodes.map((n) => [n.id, abs(baseline[n.id])]));
  const ranged = Object.entries(inst.vars ?? {}).filter(([, v]) => typeof v?.min === 'number' && typeof v?.max === 'number');
  for (const [name, v] of ranged) for (const end of [v.min, v.max]) {
    let got = null;
    try { got = solve(inst, { [name]: end }).values; } catch (err) { if (!(err instanceof RangeError)) throw err; }
    for (const [id, x] of Object.entries(got ?? {})) if (reach.has(id)) reach.set(id, Math.max(reach.get(id), abs(x)));
  }
  const out = new Map();
  const own = new Map(ranged);
  const shared = new Map();
  for (const n of inst.nodes) {
    if (own.has(n.id)) { out.set(n.id, Math.max(Math.abs(own.get(n.id).min), Math.abs(own.get(n.id).max)) || 1); continue; }
    const key = n.group ?? '';
    const g = shared.get(key) ?? shared.set(key, { reach: 0, rest: 0, ids: [] }).get(key);
    g.reach = Math.max(g.reach, reach.get(n.id)); g.rest = Math.max(g.rest, abs(baseline[n.id])); g.ids.push(n.id);
  }
  for (const g of shared.values()) for (const id of g.ids) out.set(id, (g.rest > 0 ? Math.min(g.reach, g.rest * METER_HEADROOM) : g.reach) || 1);
  return out;
}

function causalDecor(canDo) {
  return (ctx, n, box, id) => (canDo ? doHandle(ctx, n, box, id) : null);
}

const causal = {
  node: (ctx, n) => {
    const base = ctx.stats.baseline?.[n.id];
    const canDo = (ctx.stats.roots ?? []).includes(n.id) || Object.hasOwn(ctx.inst.vars ?? {}, n.id);
    ctx.scales ??= meterScales(ctx.inst, ctx.stats.baseline);
    const measured = typeof base === 'number' && Number.isFinite(base);
    return { shape: 'round', r: 16, sub: base === undefined ? null : number(base), meter: measured ? { scale: ctx.scales.get(n.id) ?? 1, value: base } : null, decor: causalDecor(canDo) };
  },
  edge: (ctx, e) => {
    const found = ctx.stats.influence?.[e.from]?.[e.to];
    const sign = e.sign === '+' || e.sign === '-' ? e.sign : found === '+' || found === '-' ? found : null;
    return { sign, tone: sign === '-' ? 'a' : null, label: capsLabel(e), title: sign === '-' ? 'more gives less' : sign === '+' ? 'more gives more' : 'affects' };
  },
  extras: (ctx, elements) => (ctx.stats.loops ?? []).slice(0, 3).map((l, i) => loopBadge(ctx, `loop:${i}`, l.edges, l.polarity === 'reinforcing' ? 'R' : l.polarity === 'balancing' ? 'B' : '?', ctx.fact.get(`loop:${i}`)?.detail ?? 'Feedback loop', elements)).filter(Boolean),
  runOrder: (ctx) => [...(ctx.inst.edges ?? [])].sort((a, b) => ctx.lay.nodes[a.from].rank - ctx.lay.nodes[b.from].rank).map((e) => e.id),
};

// ---------------------------------------------------------------- argument

const ARGUMENT_SHAPES = Object.freeze({
  question: { shape: 'cartouche', face: 'italic', bold: true },
  position: { shape: 'rect', double: true, tone: 'd', wash: true },
  claim: { shape: 'rect' },
  evidence: { shape: 'lozenge', tone: 'b', wash: true },
  objection: { shape: 'rect', tone: 'a', hatch: 'side', insetLeft: 12 },
});
const BADGE_SIGN = Object.freeze({ in: 'tick', out: 'cross', undecided: 'half' });

function argumentDecor(ctx, n, box, id) {
  const label = ctx.stats.labels?.[n.id];
  const out = { fill: [], ink: [], text: [] };
  if (BADGE_SIGN[label]) {
    const [x, y] = [box.x + box.w / 2 - 3, box.y - box.h / 2 + 3];
    out.fill.push({ d: rough.disc(x, y, 7.5), tone: 'paper' });
    out.ink.push({ d: rough.loop(`${id}/b`, ellipsePoly(x, y, 7.5, 7.5, 8), { passes: 1, rough: 0.5 })[0] + rough.sign(`${id}/b`, BADGE_SIGN[label], x, y, 3.6), cls: label === 'in' ? 'bold' : '', dash: null });
  }
  if ((ctx.stats.cruxes ?? []).some((c) => c.id === n.id)) {
    const y = box.y + box.h / 2 + 5;
    out.ink.push({ d: rough.line(`${id}/x1`, [box.x - 16, y], [box.x + 16, y], { passes: 1 })[0] + rough.line(`${id}/x2`, [box.x - 12, y + 3], [box.x + 12, y + 3], { passes: 1 })[0], cls: 'hair', dash: null });
    out.text.push({ x: box.x, y: y + 15, lines: ['crux'], cls: 'tag', size: TYPE, anchor: 'middle' });
  }
  return out;
}

const argument = {
  node: (ctx, n) => ({ ...(ARGUMENT_SHAPES[n.kind] ?? ARGUMENT_SHAPES.claim), faint: ctx.stats.labels?.[n.id] === 'out', decor: argumentDecor }),
  edge: (ctx, e) => (e.kind === 'attacks' ? { tone: 'a', head: 'bar', title: 'attacks', label: capsLabel(e) } : { title: 'supports', label: capsLabel(e) }),
};

// ---------------------------------------------------------------- analogy

const PANEL_TOP = TYPE + 8; // the frame's top rule leaves a line above it for the column's name

/** The frame of each column of an analogy, from its nodes alone: left, right, top and bottom rules. */
function panelsOf(ctx) {
  const out = [];
  for (const [side, name] of [['A', 'source'], ['B', 'target']]) {
    const boxes = ctx.inst.nodes.filter((n) => n.side === side).map((n) => ctx.boxes[n.id]);
    if (boxes.length === 0) continue;
    const u = unionBox(boxes);
    // Each column's frame runs out to its own edge of the figure: the relations of a side arc
    // out on that side, and the notes on those that break are set there, inside the frame.
    const onLeft = u.x < ctx.area.w / 2;
    const [l, r] = [onLeft ? 6 : Math.max(6, u.x - u.w / 2 - 78), onLeft ? Math.min(ctx.area.w - 6, u.x + u.w / 2 + 78) : ctx.area.w - 6];
    out.push({ side, name, l, r, t: Math.max(PANEL_TOP, u.y - u.h / 2 - 30), b: Math.min(ctx.area.h - 6, u.y + u.h / 2 + 26), mid: u.y });
  }
  return out;
}

/** The upright rules of the column frames, the height of the figure: a group title is never set across one. */
const analogyFrames = (ctx) => panelsOf(ctx).flatMap((p) => [p.l, p.r].map((x) => ({ x, y: ctx.area.h / 2, w: 12, h: ctx.area.h })));

/**
 * A column's frame is drawn after the group titles are set, and takes in every title that stands
 * in its column: the top or bottom rule moves out past the title, so no rule strikes through a
 * title. Where the figure has no room for that, the rule stops short of the title instead.
 */
function frameAround(ctx, panel, titles) {
  let { t, b } = panel;
  for (const box of titles) {
    if (box.x + box.w / 2 < panel.l || box.x - box.w / 2 > panel.r) continue;
    const [top, bottom] = [box.y - box.h / 2, box.y + box.h / 2];
    if (box.y > panel.mid) {
      if (bottom + 5 <= ctx.area.h - 3) b = Math.max(b, bottom + 5);
      else if (b > top - 4) b = top - 4;
    } else if (top - 5 >= PANEL_TOP) t = Math.min(t, top - 5);
    else if (t < bottom + 4) t = bottom + 4;
  }
  return { ...panel, t, b };
}

function analogyExtras(ctx, elements) {
  const byId = new Map(elements.map((el) => [el.id, el]));
  const out = [];
  const titles = elements.filter((el) => el.type === 'group' && el.extent).map((el) => el.extent);
  for (const panel of panelsOf(ctx)) {
    const { side, name, l, r, t, b } = frameAround(ctx, panel, titles);
    const el = blank(`panel:${side}`, { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t }, name);
    el.furniture = true; // a frame around a column: never dimmed, never what a camera is aimed at
    el.ink.push({ d: rough.rect(`${ctx.seed(el.id)}/r`, l, t, r - l, b - t, { passes: 1, rough: 0.8 })[0], cls: 'hair', dash: null });
    el.text.push({ x: l + 8, y: t - 5, lines: [name], cls: 'group', size: TYPE, anchor: 'start' });
    // labels keep off the frame's rules
    el.rules = [{ x: l, y: (t + b) / 2, w: 6, h: b - t }, { x: r, y: (t + b) / 2, w: 6, h: b - t }, { x: (l + r) / 2, y: t, w: r - l, h: 6 }, { x: (l + r) / 2, y: b, w: r - l, h: 6 }];
    out.push(el);
  }
  (ctx.inst.map ?? []).forEach(([a, b], i) => {
    const [p, q] = [ctx.boxes[a], ctx.boxes[b]];
    if (!p || !q) return;
    const from = [p.x + p.w / 2 + 3, p.y];
    const to = [q.x - q.w / 2 - 3, q.y];
    const el = blank(`map:${i}`, { x: (from[0] + to[0]) / 2, y: (from[1] + to[1]) / 2, w: Math.abs(to[0] - from[0]), h: Math.abs(to[1] - from[1]) + 10 }, `${byId.get(a)?.title ?? a} corresponds to ${byId.get(b)?.title ?? b}`, [a, b]);
    const pts = [from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 7], to];
    el.ink.push({ d: rough.curve(`${ctx.seed(el.id)}/t`, pts, { passes: 1, rough: 0.6 })[0], cls: 'thread', dash: '1.5 4.5' });
    el.fill.push({ d: rough.disc(from[0], from[1], 2) + rough.disc(to[0], to[1], 2), tone: 'ink' });
    el.path = pts;
    out.push(el);
  });
  return out;
}

const analogy = {
  node: (ctx, n) => ({ shape: 'round', r: 6, tone: ctx.tones.get(n.group) ?? (n.side === 'B' ? 'd' : 'c'), wash: true }),
  edge: (ctx, e) => {
    const rel = e.kind || e.label || '';
    const broken = (ctx.stats.breaks ?? []).find((b) => b.rel === e.id);
    if (broken) {
      const why = (ctx.inst.breaks ?? []).find((b) => b.rel === e.id)?.why ?? broken.reason;
      return { snapped: true, tone: 'a', title: `${rel}: does not carry over`, note: why, label: [{ text: rel, face: 'strong', wrap: LABEL_W }, { text: why, face: 'italic', wrap: LABEL_W }] };
    }
    const kept = (ctx.stats.parallels ?? []).some((pair) => pair.includes(e.id));
    return { paired: kept, tone: kept ? 'b' : null, title: kept ? `${rel}: carries over` : rel, label: [{ text: rel, face: 'strong', wrap: LABEL_W }] };
  },
  extras: analogyExtras,
  frames: analogyFrames,
};

// ---------------------------------------------------------------- proof

const PROOF_TAG = Object.freeze({ definition: 'definition', assumption: 'given', lemma: 'lemma', step: 'step', theorem: 'theorem' });

function proofDecor(ctx, n, box) {
  const at = (ctx.stats.order ?? []).indexOf(n.id);
  const tag = `${at >= 0 ? `${at + 1} · ` : ''}${PROOF_TAG[n.kind] ?? n.kind}`;
  const out = { text: [{ x: box.x - box.w / 2 + 3, y: box.y - box.h / 2 - 5, lines: [tag], cls: 'tag', size: TYPE, anchor: 'start' }], fill: [] };
  if (n.kind === 'theorem') out.fill.push({ d: `M${rough.r1(box.x + box.w / 2 - 11)} ${rough.r1(box.y + box.h / 2 - 11)}h5v5h-5Z`, tone: 'ink' });
  return out;
}

const proof = {
  node: (ctx, n) => {
    const given = n.kind === 'definition' || n.kind === 'assumption';
    return { shape: 'rect', double: n.kind === 'theorem', bold: n.kind === 'theorem', tone: given ? 'c' : null, hatch: given ? 'side' : null, insetLeft: given ? 12 : 0, ghost: violated(ctx, `used:${n.id}`), decor: proofDecor };
  },
  edge: () => ({ weight: 'hair', head: 'small', title: 'relies on', label: [] }),
  runOrder: (ctx) => {
    const order = ctx.stats.order ?? [];
    return [...(ctx.inst.edges ?? [])].sort((a, b) => order.indexOf(a.from) - order.indexOf(b.from)).map((e) => e.id);
  },
};

// ---------------------------------------------------------------- timeline

function axisY(ctx) {
  const boxes = Object.values(ctx.boxes);
  const ys = boxes.map((b) => b.y);
  const zig = Math.max(...ys) - Math.min(...ys) > 4;
  return zig ? ctx.area.h / 2 : Math.min(ctx.area.h - 30, Math.max(...boxes.map((b) => b.y + b.h / 2)) + 38);
}

function timelineDecor(ctx, n, box, id) {
  const y = axisY(ctx);
  const below = box.y > y;
  const from = [box.x, below ? box.y - box.h / 2 : box.y + box.h / 2];
  const stem = Math.abs(y - from[1]) > 3 ? rough.line(`${id}/stem`, from, [box.x, y], { passes: 1, rough: 0.5, over: 0 })[0] : '';
  return {
    ink: [{ d: `${stem}${rough.line(`${id}/tick`, [box.x, y - 5], [box.x, y + 5], { passes: 1, rough: 0.4, over: 0 })[0]}`, cls: 'hair', dash: null }],
    text: [{ x: box.x, y: below ? y - 9 : y + 19, lines: [String(n.when)], cls: 'value', size: TYPE, anchor: 'middle' }],
  };
}

const timeline = {
  node: (ctx, n) => ({ shape: 'rect', tone: ctx.tones.get(n.group) ?? null, wash: ctx.tones.has(n.group), decor: timelineDecor }),
  edge: (ctx, e) => ({ label: capsLabel(e), title: 'led to' }),
  extras: (ctx) => {
    const y = axisY(ctx);
    const el = blank('axis', { x: ctx.area.w / 2, y, w: ctx.area.w - 28, h: 12 }, 'time');
    el.furniture = true; // the rule runs the width of the figure; a camera may show a stretch of it
    const [l, r] = [14, ctx.area.w - 14];
    el.ink.push(...rough.line(`${ctx.seed('axis')}/rule`, [l, y], [r, y], { over: 0 }).map((d) => ({ d, cls: '', dash: null })));
    el.ink[el.ink.length - 1].d += rough.arrow(`${ctx.seed('axis')}/end`, [r, y], 0, 8) + rough.line(`${ctx.seed('axis')}/cap`, [l, y - 6], [l, y + 6], { passes: 1, over: 0 })[0];
    return [el];
  },
  runOrder: (ctx) => {
    const when = new Map(ctx.inst.nodes.map((n) => [n.id, whenOrdinal(n.when) ?? Infinity]));
    return [...(ctx.inst.edges ?? [])].sort((a, b) => when.get(a.from) - when.get(b.from)).map((e) => e.id);
  },
};

/** Style functions per graph kind: node(ctx, n, box), edge(ctx, e), extras?(ctx, elements), frames?(ctx), runOrder?(ctx). */
export const KIND_STYLES = Object.freeze({ statechart, process, causal, argument, analogy, proof, timeline });
