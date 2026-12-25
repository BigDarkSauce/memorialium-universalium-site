/**
 * Pattern B8: the sheet. Pure. A plate in the textbook manner of a "zoom from membrane to molecule" figure: the
 * ladder of levels down the left (or across the top on a phone), the side view of the measured structure on the
 * right, a scale bar in nanometres, the size the level is about, and a key of the parts' identity inks.
 *
 * One frame for every level: positions in nm are mapped to the sheet through the level's view box, so the same
 * mark (the membrane slab, a part's outline, a site) keeps its id from level to level and a step down the
 * ladder is a zoom of the same marks (become), never a new picture.
 *
 *   objectsOf(state, { compact, size }) -> { size: { w, h }, objects }
 */
import { extentOf, hullOf } from './measure.js';

const r1 = (v) => Math.round(v * 10) / 10 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const lineH = (s) => Math.round(s * 1.35);
const SCALES = [1, 2, 5, 10, 20, 50];

function layoutOf(state, compact, s) {
  if (!compact) {
    const area = { x: 236, y: 44, w: 548, h: 380 };
    return { W: 800, H: area.y + area.h + 30, area, ladder: { x: 18, y: 44, step: 58, compact: false }, key: { x: 18, y: 44 + 4 * 58 + 6, cols: 1 }, method: { x: area.x, y: area.y + area.h + 22 }, size: { x: area.x, y: 28 } };
  }
  const rows = Math.max(1, list(state.rungs).length);
  const ladderTop = 20 + s + 6;
  const sizeY = ladderTop + rows * lineH(s) + 6;
  const area = { x: 8, y: sizeY + 10, w: 344, h: 262 };
  const keyRows = Math.ceil(list(state.parts).length / 2);
  const keyY = area.y + area.h + s + 8;
  return { W: 360, H: keyY + keyRows * lineH(s) + lineH(s) + 8, area, ladder: { x: 10, y: ladderTop, step: lineH(s), compact: true }, key: { x: 10, y: keyY, cols: 2 }, method: { x: 10, y: keyY + keyRows * lineH(s) + 4 }, size: { x: 10, y: sizeY } };
}

/** The view box, in nm, of a level: its subject fitted to the area with a margin, the area's aspect kept. */
function viewOf(state, area) {
  const g = state.geometry;
  const whole = g.extent;
  let box;
  if (state.view === 'membrane') box = { x: [whole.x[0] - whole.w * 1.4, whole.x[1] + whole.w * 1.4], y: [whole.y[0] - 2, whole.y[1] + 2] };
  else if (state.view === 'complex') box = { x: [whole.x[0] - 1.4, whole.x[1] + 1.4], y: [whole.y[0] - 1.6, whole.y[1] + 1.6] };
  else {
    const core = extentOf(list(g.groups).filter((p) => ['d1', 'd2'].includes(p.id)).flatMap((p) => p.hull));
    box = { x: [core.x[0] - 0.8, core.x[1] + 0.8], y: [core.y[0] - 0.8, core.y[1] + 0.8] };
  }
  const vw = box.x[1] - box.x[0]; const vh = box.y[1] - box.y[0];
  const k = Math.min(area.w / vw, area.h / vh);
  const cx = (box.x[0] + box.x[1]) / 2; const cy = (box.y[0] + box.y[1]) / 2;
  const px = (x) => r1(area.x + area.w / 2 + (x - cx) * k);
  const py = (y) => r1(area.y + area.h / 2 - (y - cy) * k);
  return { k, px, py, x0: cx - area.w / 2 / k, x1: cx + area.w / 2 / k };
}

const pathOf = (pts, v) => `M ${pts.map(([x, y]) => `${v.px(x)} ${v.py(y)}`).join(' L ')} Z`;
const text = (id, x, y, t, size, extra = {}) => ({ id, kind: 'text', x: r1(x), y: r1(y), text: t, size, ink: 'ink', ...extra });

/** The faces' words stand on the left, or on the right when a site's label has folded to the left of its dot. */
function slabObjects(state, v, area, s, right) {
  const { mid, thickness } = state.geometry.slab;
  const top = v.py(mid + thickness / 2); const bot = v.py(mid - thickness / 2);
  const x0 = area.x; const x1 = area.x + area.w;
  const at = right ? { x: x1 - 6, anchor: 'end' } : { x: x0 + 6 };
  const face = (id, y, t) => text(id, at.x, y, t, s, { ink: 'ink-2', ...(right ? { anchor: 'end' } : {}) });
  return [
    { id: 'slab', kind: 'path', d: `M ${x0} ${top} L ${x1} ${top} L ${x1} ${bot} L ${x0} ${bot} Z`, ink: 'rule', fill: 'paper-2', width: 1 },
    face('word.lumen', top - 6, state.words.lumen),
    face('word.stroma', bot + s + 4, state.words.stroma),
    text('word.slab', x0 + 6, r1((top + bot) / 2 + s * 0.35), state.words.slab, s, { ink: 'ink-2' }),
  ];
}

function structureObjects(state, v) {
  const g = state.geometry;
  if (state.view === 'membrane') return [{ id: 'outline', kind: 'path', d: pathOf(g.outline, v), ink: 'ink-3', fill: 'paper-lit', width: 1.5 }];
  const order = ['small', 'cp47', 'cp43', 'd2', 'd1', 'cap'];
  const parts = [...state.parts].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  return parts.map((p) => {
    const named = Array.isArray(p.groups) && p.groups.length ? p.groups : [p.group];
    const hull = hullOf(list(g.groups).filter((x) => named.includes(x.id)).flatMap((x) => x.hull));
    return p.plain ? { id: `part.${p.id}`, kind: 'path', d: pathOf(hull, v), ink: 'ink-4', width: 1 } : { id: `part.${p.id}`, kind: 'path', d: pathOf(hull, v), ink: p.ink, fill: `${p.ink}-wash`, width: 1.5, opacity: 0.85 };
  });
}

function siteObjects(state, v, area, s) {
  const out = [];
  const at = (id) => state.geometry.sites[id];
  if (state.span) {
    const [a, b] = state.span.map(at);
    out.push({ id: 'measure.span', kind: 'line', x: v.px(a[0]), y: v.py(a[1]), x2: v.px(b[0]), y2: v.py(b[1]), ink: 'accent', width: 2 });
  }
  for (const site of state.sites) {
    const [x, y] = at(site.id);
    const sx = v.px(x); const sy = v.py(y);
    out.push({ id: `site.${site.id}`, kind: 'dot', x: sx, y: sy, r: site.lit ? 6 : 4.5, ink: site.lit ? 'accent' : 'ink' });
    const right = sx + 10 + site.label.length * s * 0.55 < area.x + area.w;
    out.push(text(`site.${site.id}.word`, right ? sx + 10 : sx - 10, sy + s * 0.35, site.label, s, { ink: site.lit ? 'accent-ink' : 'ink', weight: site.lit ? 700 : 400, ...(right ? {} : { anchor: 'end' }) }));
  }
  return out;
}

function scaleObjects(state, v, area, s) {
  const len = [...SCALES].reverse().find((L) => L * v.k <= area.w / 4) ?? 1;
  const x = area.x + 10; const y = area.y + area.h - 10;
  return [
    { id: 'scale', kind: 'line', x, y, x2: r1(x + len * v.k), y2: y, ink: 'ink', width: 3 },
    text('scale.word', x, y - 8, `${len} ${state.words.unit}`, s, { weight: 700 }),
  ];
}

/** The face a site stands beyond, and a leader from the site down (or up) to it. */
function faceObjects(state, v) {
  const f = state.face;
  if (!f || f.side === 'middle') return [];
  const { mid, thickness } = state.geometry.slab;
  const fy = v.py(f.side === 'lumen' ? mid + thickness / 2 : mid - thickness / 2);
  const [sx, sy] = state.geometry.sites[f.site];
  const x = v.px(sx); const w = 3 * v.k;
  return [
    { id: 'measure.face', kind: 'line', x: r1(x - w), y: fy, x2: r1(x + w), y2: fy, ink: 'accent', width: 3 },
    { id: 'measure.leader', kind: 'line', x, y: v.py(sy), x2: x, y2: fy, ink: 'accent-ink', width: 1.5 },
  ];
}

function bracketObjects(state, v, area) {
  if (!state.brackets) return [];
  const g = state.geometry; const x = area.x + area.w - 24;
  const { mid, thickness } = g.slab;
  return [
    { id: 'measure.height', kind: 'line', x, y: v.py(g.extent.y[1]), x2: x, y2: v.py(g.extent.y[0]), ink: 'accent', width: 2 },
    { id: 'measure.core', kind: 'line', x: x - 10, y: v.py(mid + thickness / 2), x2: x - 10, y2: v.py(mid - thickness / 2), ink: 'accent-ink', width: 4 },
  ];
}

function ladderObjects(state, L, s) {
  const out = [text('ladder.head', L.x, L.y - 16, state.words.ladder, s, { ink: 'ink-2', weight: 700 })];
  const rungs = state.rungs;
  if (!L.compact && rungs.length > 1) out.push({ id: 'ladder.line', kind: 'line', x: L.x + 6, y: L.y, x2: L.x + 6, y2: L.y + (rungs.length - 1) * L.step, ink: 'rule', width: 1.5 });
  rungs.forEach((r, i) => {
    const y = L.y + i * L.step;
    out.push({ id: `rung.dot.${r.id}`, kind: 'dot', x: L.x + 6, y: L.compact ? y - s * 0.35 : y, r: r.here ? 6 : 4, ink: r.lit ? 'accent' : 'ink-4' });
    const label = r.label ?? '?';
    const ink = r.here ? 'accent-ink' : r.label ? 'ink' : 'ink-4';
    if (L.compact) out.push(text(`rung.${r.id}`, L.x + 18, y, r.size ? `${label} · ${r.size}` : label, s, { ink, weight: r.here ? 700 : 400 }));
    else {
      out.push(text(`rung.${r.id}`, L.x + 18, y + s * 0.35, label, s, { ink, weight: r.here ? 700 : 400 }));
      if (r.size) out.push(text(`rung.size.${r.id}`, L.x + 18, y + s * 0.35 + lineH(s), r.size, s, { ink: 'ink-2' }));
    }
  });
  return out;
}

function keyObjects(state, K, s) {
  return state.parts.flatMap((p, i) => {
    const col = i % K.cols; const row = Math.floor(i / K.cols);
    const x = K.x + col * 172; const y = K.y + row * lineH(s);
    const sw = { id: `key.${p.id}`, kind: 'path', d: `M ${x} ${y - s * 0.7} L ${x + 12} ${y - s * 0.7} L ${x + 12} ${y + 1} L ${x} ${y + 1} Z`, ink: p.plain ? 'ink-4' : p.ink, ...(p.plain ? {} : { fill: `${p.ink}-wash` }), width: 1.5 };
    return [sw, text(`key.${p.id}.word`, x + 18, y, p.label, s)];
  });
}

export function objectsOf(state, { compact = false, size = 13 } = {}) {
  const s = size;
  const L = layoutOf(state, compact, s);
  const v = viewOf(state, L.area);
  const sites = siteObjects(state, v, L.area, s);
  const folded = sites.some((o) => o.kind === 'text' && o.anchor === 'end');
  const objects = [
    ...slabObjects(state, v, L.area, s, folded), ...structureObjects(state, v), ...bracketObjects(state, v, L.area), ...faceObjects(state, v), ...sites,
    ...scaleObjects(state, v, L.area, s), ...ladderObjects(state, L.ladder, s), ...keyObjects(state, L.key, s),
    text('method', L.method.x, L.method.y, state.words.method, 12, { ink: 'ink-2' }),
    ...(state.size ? [text('size', L.size.x, L.size.y, state.size, s, { weight: 700, ink: 'accent-ink' })] : []),
  ];
  return { size: { w: L.W, h: L.H }, objects };
}
