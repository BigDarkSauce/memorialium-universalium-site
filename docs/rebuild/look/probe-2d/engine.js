// Tiny figure engine for the 2D look probe. Pure state + keyed SVG renderer.
// A scene is { trackers, beats: [{ title, body, ops: [...] }], derive?(state, ctx) }.
// stateAt(scene, i, t) rebuilds the whole state from nothing, so stepping back is evaluating i-1.

export const P = {
  paper: '#f1e7d3', lit: '#f7f2e7', well: '#e9dfcc', table: '#d3cabb',
  ink: '#1d1a26', ink2: '#474349', ink3: '#5d585a', pencil: '#7c7674',
  madder: '#b5482f', verdigris: '#2f6f73', ochre: '#c99a2e', indigo: '#4d5a8c', sap: '#6b7a3a',
  water: '#dfe9ea', lipid: '#e3b877', tail: '#b98f4a',
};

export const clamp01 = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
export const ease = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g;

export function lerpPath(a, b, u) {
  const nb = b.match(NUM) || []; let i = 0;
  return a.replace(NUM, (m) => String(Math.round(lerp(+m, +(nb[i++] ?? m), u) * 100) / 100));
}

function lerpProps(a, b, u) {
  const o = { ...a };
  for (const k in b) {
    const x = a[k], y = b[k];
    if (typeof x === 'number' && typeof y === 'number') o[k] = lerp(x, y, u);
    else if (k === 'd' && typeof x === 'string' && typeof y === 'string') o[k] = u >= 1 ? y : lerpPath(x, y, u);
    else o[k] = u < 0.5 && x !== undefined ? x : y;
  }
  return o;
}

function along(pts, u) {
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
  let d = u * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? clamp01(d / seg[i]) : 1; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}

// One typed operation applied at beat-local time t (0..1). `at` and `dur` give its window (lagged starts).
function applyOp(state, op, t) {
  const at = op.at ?? 0, dur = op.dur ?? (1 - at);
  const raw = dur > 0 ? (t - at) / dur : (t >= at ? 1 : 0);
  if (raw <= 0 && t < 1) return;
  const u = ease(raw);
  const objs = state.objs;
  switch (op.op) {
    case 'create': {
      const target = { kind: op.kind, opacity: 1, ...op.props };
      const start = { ...target, opacity: 0 };
      const f = op.from ? objs.get(op.from) : op.fromPos;
      if (f) { start.x = f.x; start.y = f.y; }
      if (op.write) { start.draw = 0; target.draw = 1; start.opacity = target.opacity; }
      const o = lerpProps(start, target, u);
      if (f) o.opacity = lerp(0, target.opacity, clamp01(raw * 4));
      objs.set(op.id, o);
      break;
    }
    case 'move': case 'morph': case 'fade': {
      const o = objs.get(op.id); if (!o) return;
      const to = op.op === 'fade' ? { opacity: op.to } : (op.to || {});
      const n = lerpProps(o, to, u);
      if (op.path) { const p = along([[o.x, o.y], ...op.path], u); n.x = p[0]; n.y = p[1]; }
      objs.set(op.id, n);
      break;
    }
    case 'write': { const o = objs.get(op.id); if (o) objs.set(op.id, { ...o, draw: u }); break; }
    case 'set': state.trackers[op.tracker] = lerp(state.trackers[op.tracker], op.to, u); break;
    case 'remove': {
      const o = objs.get(op.id); if (!o) return;
      if (raw >= 1) objs.delete(op.id); else objs.set(op.id, { ...o, opacity: lerp(o.opacity ?? 1, 0, u) });
      break;
    }
    default: throw new Error(`unknown op ${op.op}`);
  }
}

export function stateAt(scene, i, t = 1, opts = {}) {
  const state = { objs: new Map(), trackers: { ...scene.trackers } };
  const last = Math.min(i, scene.beats.length - 1);
  for (let b = 0; b <= last; b++) for (const op of scene.beats[b].ops) applyOp(state, op, b < last ? 1 : t);
  if (scene.derive && opts.derive !== false) scene.derive(state, { i: last, t, at: (j, tt) => stateAt(scene, j, tt, { derive: false }) });
  return state;
}

// ---------- renderer ----------
const NS = 'http://www.w3.org/2000/svg';
function A(el, attrs) { for (const k in attrs) { const v = attrs[k]; if (v === undefined || v === null) el.removeAttribute(k); else el.setAttribute(k, v); } }
const r2 = (v) => Math.round(v * 100) / 100;

function common(o) {
  return { opacity: o.opacity === undefined || o.opacity >= 1 ? null : r2(o.opacity), fill: o.fill ?? null, stroke: o.stroke ?? null,
    'stroke-width': o.sw ?? null, 'stroke-linecap': o.cap ?? null, 'stroke-linejoin': o.join ?? null, class: o.cls ?? null };
}

function paint(el, o) {
  const c = common(o);
  switch (o.kind) {
    case 'circle': A(el, { ...c, cx: r2(o.x), cy: r2(o.y), r: r2(o.r) }); break;
    case 'rect': A(el, { ...c, x: r2(o.x), y: r2(o.y), width: r2(Math.max(0, o.w)), height: r2(Math.max(0, o.h)), rx: o.rx ?? null, 'stroke-dasharray': o.dash ?? null }); break;
    case 'line': A(el, { ...c, x1: r2(o.x), y1: r2(o.y), x2: r2(o.x2), y2: r2(o.y2), 'stroke-dasharray': o.dash ?? null }); break;
    case 'path': {
      const tr = (o.x || o.y || o.s) ? `translate(${r2(o.x || 0)} ${r2(o.y || 0)}) scale(${o.s ?? 1})` : null;
      const writing = o.draw !== undefined && o.draw < 1;
      A(el, { ...c, d: o.d, transform: tr, fill: o.fill ?? 'none', pathLength: writing ? 1 : null,
        'stroke-dasharray': writing ? 1 : (o.dash ?? null), 'stroke-dashoffset': writing ? r2(1 - o.draw) : null });
      break;
    }
    case 'text': {
      A(el, { ...c, fill: o.fill ?? P.ink, x: r2(o.x), y: r2(o.y), 'text-anchor': o.anchor ?? null, 'font-size': o.size ?? 14, 'font-weight': o.weight ?? null,
        'font-style': o.italic ? 'italic' : null, 'letter-spacing': o.track ?? null });
      const key = o.spans ? JSON.stringify(o.spans) : String(o.text ?? '');
      if (el.__key !== key) {
        el.__key = key; el.textContent = '';
        if (o.spans) for (const s of o.spans) { const ts = document.createElementNS(NS, 'tspan'); A(ts, { fill: s.fill ?? null, 'font-weight': s.weight ?? null, 'font-style': s.italic ? 'italic' : null }); ts.textContent = s.t; el.appendChild(ts); }
        else el.textContent = key;
      }
      break;
    }
    case 'g': {
      A(el, { ...c, transform: `translate(${r2(o.x || 0)} ${r2(o.y || 0)}) rotate(${r2(o.rot || 0)}) scale(${o.s ?? 1})` });
      const key = o.key ?? 'static';
      if (el.__key !== key) { el.__key = key; el.textContent = ''; for (const ch of o.children || []) el.appendChild(build(ch)); }
      break;
    }
    default: throw new Error(`unknown kind ${o.kind}`);
  }
}
const TAG = { circle: 'circle', rect: 'rect', line: 'line', path: 'path', text: 'text', g: 'g' };
export function build(o) { const el = document.createElementNS(NS, TAG[o.kind]); paint(el, o); return el; }

export function render(state, root) {
  const cache = root.__cache || (root.__cache = new Map());
  const seen = new Set();
  const list = [...state.objs.entries()].sort((a, b) => (a[1].z ?? 0) - (b[1].z ?? 0));
  let prev = null;
  for (const [id, o] of list) {
    seen.add(id);
    let el = cache.get(id);
    if (!el || el.__kind !== o.kind) { if (el) el.remove(); el = document.createElementNS(NS, TAG[o.kind]); el.__kind = o.kind; el.setAttribute('data-id', id); cache.set(id, el); }
    paint(el, o);
    const want = prev ? prev.nextSibling : root.firstChild;
    if (want !== el) root.insertBefore(el, want);
    prev = el;
  }
  for (const [id, el] of cache) if (!seen.has(id)) { el.remove(); cache.delete(id); }
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
