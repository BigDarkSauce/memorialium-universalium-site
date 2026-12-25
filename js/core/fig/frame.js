/**
 * The figure engine's one function (plan 3.7): "Every frame is frameAt(fig, beat, t, trackers)".
 *
 *   frameAt(fig, beatIndex, tInBeat, trackers?) ->
 *     { view: { x, y, w, h }, trackers, changing,
 *       marks: { [id]: { kind, ink, opacity, drawn, emphasis, transform, stands?, free?, ...geometry } } }
 *
 * The state is rebuilt from the description: every beat before `beatIndex` at its end, then this beat at
 * `tInBeat` seconds. Nothing reads a previous frame, so stepping back is evaluating earlier. `trackers`
 * overrides tracker values (what the learner has dragged); dependants (fig.derives) are applied last.
 * `changing` counts the marks that differ from a sixtieth of a second earlier.
 *
 * A description is read as immutable: the ends of its beats are remembered per description object.
 * Objects paint in the order they are declared. A group is not a mark: its members are, moved by it.
 */
import { RATES, DEFAULT_RATE, timeline, beatDuration } from './verbs.js';
import { DERIVES } from './derive.js';
import { morphPath } from './morph.js';
import { boxOf, union } from './box.js';

const TICK = 1 / 60;
const SWELL = 0.35;        // how much an indicated dot grows
const TERM_SWELL = 0.12;
const MIN_VIEW = 1;        // the least width and height of a view, in sheet units
const LERPED = Object.freeze(['x', 'y', 'r', 'scale', 'size', 'width']);
const r2 = (n) => Math.round(n * 100) / 100 + 0;     // + 0: never a negative zero
const r3 = (n) => Math.round(n * 1000) / 1000 + 0;
const lerp = (a, b, u) => a + (b - a) * u;
const full = (o) => o.opacity ?? 1;

const memo = new WeakMap();
function known(fig) {
  let k = memo.get(fig);
  if (!k) {
    const decls = new Map((fig.objects ?? []).map((o) => [o.id, o]));
    k = { decls, ends: [], lines: (fig.beats ?? []).map((b) => timeline(b)) };
    memo.set(fig, k);
  }
  return k;
}

function initial(fig) {
  const objs = new Map();
  for (const o of fig.objects ?? []) objs.set(o.id, { ...o, opacity: o.shown ? full(o) : 0, drawn: 1, present: Boolean(o.shown), emphasis: 0 });
  const view = fig.view ?? { x: 0, y: 0, w: fig.size?.w ?? 0, h: fig.size?.h ?? 0 };
  return { objs, trackers: { ...(fig.trackers ?? {}) }, view: { ...view } };
}

/** Where `target` is while it arrives from `source`: geometry between the two, the path morphed. */
function between(source, target, u, morph) {
  const out = { ...target };
  for (const k of LERPED) {
    const b = target[k] ?? (k === 'scale' ? 1 : undefined); const a = source[k] ?? (k === 'scale' ? 1 : undefined);
    if (typeof a === 'number' && typeof b === 'number') out[k] = lerp(a, b, u);
  }
  if (typeof target.x2 === 'number') { out.x2 = target.x2 + (out.x - target.x); out.y2 = target.y2 + (out.y - target.y); }
  if (morph && typeof source.d === 'string' && typeof target.d === 'string') out.d = morphPath(source.d, target.d, u);
  return out;
}

/** A formula term that arrives from something that is not one starts with its glyphs centred on it. */
function asTermStart(source, target) {
  if (target.kind !== 'term' || source.kind === 'term') return source;
  const b = boxOf({ kind: 'term', d: target.d }); const s = target.scale ?? 1;
  if (!b) return source;
  return { ...source, scale: s, x: (source.x ?? 0) - (b.x + b.w / 2) * s, y: (source.y ?? 0) - (b.y + b.h / 2) * s };
}

function carry(objs, decls, a, u) {
  const target = objs.get(a.to); const decl = decls.get(a.to);
  const from = objs.get(a.from);
  if (!from || !target) return;
  const source = asTermStart(from, target);
  if (!source.present) { objs.set(a.to, { ...target, present: true, drawn: 1, opacity: lerp(target.opacity, full(decl), u) }); return; }
  if (a.verb === 'replace') {
    const t = between(source, target, u, false);
    objs.set(a.to, { ...t, present: true, drawn: 1, opacity: lerp(target.present ? target.opacity : 0, full(decl), u) });
    const s = between(target, from, 1 - u, false);
    objs.set(a.from, { ...from, x: s.x, y: s.y, ...(typeof from.x2 === 'number' ? { x2: s.x2, y2: s.y2 } : {}), opacity: from.opacity * (1 - u), present: u < 1 });
    return;
  }
  objs.set(a.to, { ...between(source, target, u, true), present: true, drawn: 1, opacity: lerp(source.opacity, full(decl), u) });
  if (a.verb === 'match') objs.set(a.from, { ...from, present: false });
}

function becomeProps(s, props, u) {
  const out = { ...s };
  for (const [k, to] of Object.entries(props)) {
    const from = s[k];
    if (k === 'd' && typeof from === 'string' && typeof to === 'string') out.d = morphPath(from, to, u);
    else if (typeof from === 'number' && typeof to === 'number') out[k] = lerp(from, to, u);
    else if (u >= 0.5) out[k] = to;
  }
  return out;
}

/** The view a frame animation ends on. Boxes are of the marks where the animations so far have left them. */
function targetView(state, a) {
  if (a.view) return a.view;
  const boxes = [];
  for (const id of a.ids ?? []) {
    const s = state.objs.get(id);
    if (!s) continue;
    if (s.kind === 'group') { for (const m of state.objs.values()) if (m.in === id) boxes.push(shifted(boxOf(m), s)); } else boxes.push(boxOf(s));
  }
  const b = union(boxes) ?? state.view; const m = a.margin ?? 0;
  const w = Math.max(MIN_VIEW, b.w + 2 * m); const h = Math.max(MIN_VIEW, b.h + 2 * m);   // a flat mark still gets a view
  return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h };
}
const shifted = (b, g) => (b ? { x: (g.x ?? 0) + b.x * (g.scale ?? 1), y: (g.y ?? 0) + b.y * (g.scale ?? 1), w: b.w * (g.scale ?? 1), h: b.h * (g.scale ?? 1) } : null);

function applyLeaf(state, decls, { anim: a, start, dur }, t) {
  const raw = Math.min(1, (t - start) / dur);
  if (!(raw > 0)) return;
  const u = (RATES[a.rate ?? DEFAULT_RATE[a.verb] ?? 'smooth'] ?? RATES.smooth)(raw);
  const { objs } = state;
  if (a.verb === 'set') { if (Object.hasOwn(state.trackers, a.tracker)) state.trackers[a.tracker] = lerp(state.trackers[a.tracker], a.value, u); return; }
  if (a.verb === 'frame') { const to = targetView(state, a); const v = state.view; state.view = { x: lerp(v.x, to.x, u), y: lerp(v.y, to.y, u), w: lerp(v.w, to.w, u), h: lerp(v.h, to.h, u) }; return; }
  if (a.verb === 'replace' || a.verb === 'fromCopy' || a.verb === 'match') { carry(objs, decls, a, u); return; }
  const s = objs.get(a.id); const decl = decls.get(a.id);
  if (!s) return;
  switch (a.verb) {
    case 'draw': objs.set(a.id, { ...s, present: true, opacity: full(decl), drawn: u }); break;
    case 'write': objs.set(a.id, { ...s, present: true, opacity: full(decl) * Math.min(1, u * 4), drawn: u }); break;
    case 'fade': {
      const dx = a.dx ?? 0; const dy = a.dy ?? 0;
      if (a.to > 0) {
        const from = s.present ? s.opacity : 0; const k = s.present ? 0 : 1 - u;
        objs.set(a.id, { ...s, present: true, drawn: s.present ? s.drawn : 1, opacity: lerp(from, a.to * full(decl), u), ...(dx || dy ? { x: (s.x ?? 0) + dx * k, y: (s.y ?? 0) + dy * k } : {}) });
      } else objs.set(a.id, { ...s, opacity: lerp(s.opacity, 0, u), present: s.present && u < 1, ...(dx || dy ? { x: (s.x ?? 0) + dx * u, y: (s.y ?? 0) + dy * u } : {}) });
      break;
    }
    case 'become': objs.set(a.id, becomeProps(s, a.props ?? {}, u)); break;
    case 'move': {
      const dx = (a.to ? a.to.x - (s.x ?? 0) : a.by?.dx ?? 0) * u; const dy = (a.to ? a.to.y - (s.y ?? 0) : a.by?.dy ?? 0) * u;
      objs.set(a.id, { ...s, x: (s.x ?? 0) + dx, y: (s.y ?? 0) + dy, ...(typeof s.x2 === 'number' ? { x2: s.x2 + dx, y2: s.y2 + dy } : {}) });
      break;
    }
    case 'indicate': objs.set(a.id, { ...s, emphasis: u }); break;
    default: break;   // validateFig names an unknown verb; the engine ignores it
  }
}

function stateAt(fig, k, i, t) {
  let state;
  if (i === 0) state = initial(fig);
  else {
    for (let b = k.ends.length; b < i; b += 1) k.ends.push(advance(fig, k, b));
    const e = k.ends[i - 1]; state = { objs: new Map(e.objs), trackers: { ...e.trackers }, view: { ...e.view } };
  }
  for (const leaf of k.lines[i].leaves) applyLeaf(state, k.decls, leaf, t);
  return state;
}
function advance(fig, k, b) {
  const prev = b === 0 ? initial(fig) : k.ends[b - 1];
  const state = { objs: new Map(prev.objs), trackers: { ...prev.trackers }, view: { ...prev.view } };
  for (const leaf of k.lines[b].leaves) applyLeaf(state, k.decls, leaf, Infinity);
  return state;
}

function markOf(s, g, decl) {
  const gs = g ? g.scale ?? 1 : 1; const gx = g ? g.x ?? 0 : 0; const gy = g ? g.y ?? 0 : 0;
  const opacity = (g ? full(decl) * g.opacity : s.opacity) * (s.gate ?? 1);
  if (!(opacity > 0)) return null;
  const e = g ? g.emphasis : s.emphasis;
  const m = { kind: s.kind, ink: s.ink ?? 'ink', opacity: r3(opacity), drawn: r3(g ? g.drawn : s.drawn), emphasis: r3(e), transform: '' };
  if (s.stands) m.stands = [...s.stands];
  if (s.free) m.free = { ...s.free };
  if (s.placeholder === true) m.placeholder = true;
  // A backing shape names the texts it holds; the stage grows it around them as drawn (js/figure/stage.js).
  if (Array.isArray(s.wraps)) { m.wraps = s.wraps.filter((w) => typeof w === 'string'); if (Number.isFinite(s.pad)) m.pad = s.pad; }
  if (s.kind === 'text' && typeof s.role === 'string') m.role = s.role;
  const x = gx + gs * (s.x ?? 0); const y = gy + gs * (s.y ?? 0);
  if (s.kind === 'dot') Object.assign(m, { x: r2(x), y: r2(y), r: r2(s.r * gs * (1 + SWELL * e)) });
  else if (s.kind === 'line') Object.assign(m, { x: r2(x), y: r2(y), x2: r2(gx + gs * s.x2), y2: r2(gy + gs * s.y2), width: r2((s.width ?? 1.5) * (1 + e)), ...(s.dash ? { dash: s.dash } : {}) });
  else if (s.kind === 'text') Object.assign(m, { x: r2(x), y: r2(y), text: String(s.text ?? ''), size: r2((s.size ?? 14) * gs * (1 + TERM_SWELL * e)), anchor: s.anchor ?? 'start', weight: s.weight ?? 400, ...(typeof s.lang === 'string' ? { lang: s.lang } : {}) });
  else {
    let scale = (s.scale ?? 1) * gs; let tx = x; let ty = y;
    if (s.kind === 'term' && e > 0) {
      const b = boxOf({ kind: 'term', d: s.d });   // swell about the middle of the glyphs
      if (b) { const k = 1 + TERM_SWELL * e; tx -= (b.x + b.w / 2) * scale * (k - 1); ty -= (b.y + b.h / 2) * scale * (k - 1); scale *= k; }
    }
    m.d = s.d ?? '';
    m.transform = tx || ty || scale !== 1 ? `translate(${r2(tx)} ${r2(ty)}) scale(${r3(scale)})` : '';
    if (s.kind === 'path') Object.assign(m, { width: r2((s.width ?? 1.5) * (1 + e)), ...(s.fill ? { fill: s.fill } : {}), ...(s.dash ? { dash: s.dash } : {}) });
  }
  return m;
}

function evaluate(fig, k, i, t, overrides) {
  const state = stateAt(fig, k, i, t);
  const trackers = { ...state.trackers };
  for (const [name, v] of Object.entries(overrides ?? {})) if (Object.hasOwn(trackers, name) && typeof v === 'number' && Number.isFinite(v)) trackers[name] = v;
  const ctx = { trackers, tables: fig.data?.tables ?? {} };
  for (const d of fig.derives ?? []) {
    const s = state.objs.get(d.id); const fn = Object.hasOwn(DERIVES, d.fn) ? DERIVES[d.fn] : null;
    if (s && fn) state.objs.set(d.id, { ...s, ...fn(d.inputs ?? {}, ctx, s) });
  }
  const marks = {};
  for (const o of fig.objects ?? []) {
    const s = state.objs.get(o.id);
    if (s.kind === 'group') continue;
    const g = s.in ? state.objs.get(s.in) : null;
    if (s.in ? !g?.present : !s.present) continue;
    // A figure that omits placeholders draws nothing for what is not yet revealed: no "?" box, no pencil slot.
    if (fig.placeholders === 'omit' && s.placeholder === true) continue;
    const m = markOf(s, g, o);
    if (m) marks[o.id] = m;
  }
  const v = state.view;
  for (const name of Object.keys(trackers)) trackers[name] = r3(trackers[name]);
  return { view: { x: r2(v.x), y: r2(v.y), w: r2(v.w), h: r2(v.h) }, trackers, marks };
}

/**
 * @param {object} fig a mu-fig/1 description
 * @param {number} beatIndex
 * @param {number} tInBeat seconds into the beat; clamped to 0..beatDuration
 * @param {Record<string, number>} [trackers] values that override the figure's trackers
 */
export function frameAt(fig, beatIndex, tInBeat = 0, trackers = undefined) {
  if (!Number.isInteger(beatIndex) || !fig?.beats?.[beatIndex]) throw new RangeError(`this figure has no beat ${beatIndex}`);
  const k = known(fig);
  const length = beatDuration(fig, beatIndex);
  const asked = Number.isFinite(tInBeat) ? Math.max(0, tInBeat) : tInBeat > 0 ? Infinity : 0;
  const t = asked >= length ? Infinity : asked;   // the end of a beat is every animation finished
  const now = evaluate(fig, k, beatIndex, t, trackers);
  let changing = 0;
  if (t > 0) {
    const before = evaluate(fig, k, beatIndex, Math.max(0, Math.min(t, length) - TICK), trackers).marks;
    const ids = new Set([...Object.keys(now.marks), ...Object.keys(before)]);
    for (const id of ids) if (JSON.stringify(now.marks[id]) !== JSON.stringify(before[id])) changing += 1;
  }
  return { ...now, changing };
}
