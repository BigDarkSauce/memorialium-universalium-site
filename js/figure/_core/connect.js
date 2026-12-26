/**
 * Connectors as existing mu-fig/1 objects (path, line, dot, text): no new kind in js/core/fig. The family comes
 * from the one relation table (js/core/know/relations.js); the caller gives the points (layout stays where it is).
 * Ids are stable: `${id}.trail|.body|.core|.head|.tail|.mid|.mid.bg|.valve|.word|.word.bg|.prov|.pulse|.token|.bead<i>|.stamp`.
 * Pure. Motion for a run is in connect-motion.js; the objects it moves are made here, hidden until it runs.
 *
 *   connector({ id, type, points, sign, rate, maxRate, provenance, label, size, ink, showProv, quietMid, verdict, phrase }) -> objects
 *     phrase: the link's expression ("dissolves into"), written in one pill after its mid symbol
 *   phraseWidth(phrase, size, wrap)    -> the pill's width (phrase wrapped at `wrap` chars), for a layout's gap
 *   phraseLines(phrase, wrap)          -> the phrase wrapped on its words
 *   pulseAnims(id, points, { dur })   -> one `seq` of engine verbs: the pulse appears, travels, fades
 *   bundle(edges, { gap })            -> the same edges offset in ordered lanes (one family, one direction)
 *   portStub({ id, x, y, side, label }), inferenceBar({ id, x, y, w, rule })  -> objects
 *
 * Direction is taper (Holten and van Wijk 2009), polarity a head and a mid symbol; provenance is said once in the
 * figure's caption and drawn on an edge only as an exception (`showProv`); argument ends are a strut (supports), a
 * clamp (qualifies) or a notch (undermines); width is a computed flow rate only; nothing is told by colour alone.
 */
import { styleOf } from '../../core/know/relations.js';

export const TICK = Object.freeze({ stated: '❝', computed: 'Σ', synthesis: '◇' });
const r2 = (n) => Math.round(n * 100) / 100 + 0;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const norm = (u) => [-u[1], u[0]];
const at = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
const pt = (p) => `${r2(p[0])} ${r2(p[1])}`;
const lenOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(...sub(p, pts[i])), 0);

/** The point and direction at a fraction of the polyline's length. */
function along(pts, f) {
  const total = lenOf(pts); let left = total * f;
  for (let i = 1; i < pts.length; i += 1) {
    const seg = Math.hypot(...sub(pts[i], pts[i - 1]));
    if (left <= seg || i === pts.length - 1) { const u = unit(sub(pts[i], pts[i - 1])); return { p: at(pts[i - 1], u, Math.min(left, seg)), u }; }
    left -= seg;
  }
  return { p: pts[0], u: [1, 0] };
}

/** The polyline cut short at its end by k (room for a head) and at its start by k0. */
function trimmed(pts, k, k0 = 0) {
  const total = lenOf(pts); if (total <= k + k0 + 1) return pts;
  const out = [along(pts, k0 / total).p]; let run = 0;
  for (let i = 1; i < pts.length; i += 1) { run += Math.hypot(...sub(pts[i], pts[i - 1])); if (run > k0 && run < total - k) out.push(pts[i]); }
  out.push(along(pts, (total - k) / total).p);
  return out;
}

/** A filled outline whose width runs from w0 at the source to w1 at the target. */
function taperPath(pts, w0, w1) {
  const dense = [pts[0]];
  for (let i = 1; i < pts.length; i += 1) for (let s = 1; s <= 6; s += 1) dense.push(at(pts[i - 1], sub(pts[i], pts[i - 1]), s / 6));
  const total = lenOf(dense); let run = 0; const left = []; const right = [];
  dense.forEach((p, i) => {
    if (i > 0) run += Math.hypot(...sub(p, dense[i - 1]));
    const u = unit(sub(dense[Math.min(i + 1, dense.length - 1)], dense[Math.max(i - 1, 0)]));
    const w = (w0 + (w1 - w0) * (total ? run / total : 0)) / 2; const n = norm(u);
    left.push(at(p, n, w)); right.push(at(p, n, -w));
  });
  return `M ${[...left, ...right.reverse()].map(pt).join(' L ')} Z`;
}

const lineD = (pts) => `M ${pts.map(pt).join(' L ')}`;

/** A head at point p looking along u. Kinds: open, chevron, bar, filled, notch, diamond, hollow, circle. */
function headOf(kind, p, u, size) {
  const L = size * (kind === 'chevron' ? 0.62 : 0.85); const W = size * (kind === 'bar' ? 0.55 : 0.42); const n = norm(u);
  const b = at(p, u, -L);
  switch (kind) {
    case 'open': case 'chevron': return { d: `M ${pt(at(b, n, W))} L ${pt(p)} L ${pt(at(b, n, -W))}`, width: 1.7 };
    case 'bar': return { d: `M ${pt(at(p, n, W))} L ${pt(at(p, n, -W))}`, width: 2.6 };
    case 'strut': { const post = at(p, u, -L * 1.1); const w = W * 1.6;
      return { d: `M ${pt(at(p, n, w))} L ${pt(at(p, n, -w))} M ${pt(at(post, n, w * 0.7))} L ${pt(at(p, n, w * 0.25))} M ${pt(at(post, n, -w * 0.7))} L ${pt(at(p, n, -w * 0.25))}`, width: 2.4 }; }
    case 'clamp': { const w = W * 1.3; const f = at(p, u, L * 0.15); const b2 = at(p, u, -L * 0.45);
      return { d: `M ${pt(at(f, n, w))} L ${pt(at(b2, n, w))} L ${pt(at(b2, n, -w))} L ${pt(at(f, n, -w))}`, width: 2.4 }; }
    case 'filled': return { d: `M ${pt(p)} L ${pt(at(b, n, W))} L ${pt(at(b, n, -W))} Z`, width: 1, fill: 'ink' };
    case 'notch': return { d: `M ${pt(p)} L ${pt(at(b, n, W))} L ${pt(at(b, u, L * 0.4))} L ${pt(at(b, n, -W))} Z`, width: 1, fill: 'ink' };
    case 'diamond': { const m = at(p, u, -L / 2); return { d: `M ${pt(p)} L ${pt(at(m, n, W * 0.8))} L ${pt(b)} L ${pt(at(m, n, -W * 0.8))} Z`, width: 1, fill: 'ink' }; }
    case 'hollow': return { d: `M ${pt(p)} L ${pt(at(b, n, W))} L ${pt(at(b, n, -W))} Z`, width: 1.4, fill: 'paper-lit' };
    case 'circle': { const r = W * 0.8; const c = at(p, u, -r); const k = r * 0.5523;
      const [x, y] = c;
      return { d: `M ${pt([x + r, y])} C ${pt([x + r, y + k])} ${pt([x + k, y + r])} ${pt([x, y + r])} C ${pt([x - k, y + r])} ${pt([x - r, y + k])} ${pt([x - r, y])} C ${pt([x - r, y - k])} ${pt([x - k, y - r])} ${pt([x, y - r])} C ${pt([x + k, y - r])} ${pt([x + r, y - k])} ${pt([x + r, y])} Z`, width: 1.5, fill: 'paper-lit' }; }
    default: return null;
  }
}

const INK = Object.freeze({ influence: 'ink', flow: 'b-ink', transformation: 'ink', order: 'ink-2', derivation: 'ink', argument: 'ink-2', composition: 'ink-2', association: 'ink-3' });
const text = (id, p, s, size, extra = {}) => ({ id, kind: 'text', x: r2(p[0]), y: r2(p[1] + size * 0.34), text: s, size: r2(size), anchor: 'middle', ink: 'ink', ...extra });
function badge(id, p, w, size, tall) {
  const h = tall ?? size * 1.25; const x = p[0] - w / 2; const y = p[1] - h / 2; const r = h / 2.5;
  return { id, kind: 'path', d: `M ${pt([x + r, y])} L ${pt([x + w - r, y])} Q ${pt([x + w, y])} ${pt([x + w, y + r])} L ${pt([x + w, y + h - r])} Q ${pt([x + w, y + h])} ${pt([x + w - r, y + h])} L ${pt([x + r, y + h])} Q ${pt([x, y + h])} ${pt([x, y + h - r])} L ${pt([x, y + r])} Q ${pt([x, y])} ${pt([x + r, y])} Z`, ink: 'rule', fill: 'paper-lit', width: 1 };
}

const phraseSize = (size) => r2(Math.max(13, size * 0.92));
/** The width of a symbol-and-phrase pill (0 without a phrase): a layout opens its gap to at least this. */
export function phraseLines(phrase, wrap = Infinity) {
  const out = [];
  for (const w of String(phrase ?? '').split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${w}`.length <= wrap) out[out.length - 1] = `${last} ${w}`; else out.push(w);
  }
  return out;
}
export function phraseWidth(phrase, size = 13, wrap = Infinity) {
  if (!phrase) return 0;
  const longest = Math.max(...phraseLines(phrase, wrap).map((l) => l.length));
  const sym = Math.max(14, size * 1.1);
  return r2(sym * 1.5 + longest * phraseSize(size) * 0.56 + sym * 0.5);
}

/** Influence: at least 7 wide at the source; a pipe 8 to 16 by a computed rate, 10 and hatched without one. */
const TAPER = Object.freeze([8, 2]);
const PIPE_UNKNOWN = 10;
export function pipeWidth({ rate, maxRate, provenance }) {
  const quantified = provenance === 'computed' && Number.isFinite(rate) && Number.isFinite(maxRate) && maxRate > 0;
  return quantified ? 8 + 8 * Math.min(1, Math.max(0, rate / maxRate)) : PIPE_UNKNOWN;
}
const PROV_WORD = Object.freeze({ stated: 'stated', computed: 'computed', synthesis: 'inferred' });
const ARG_HEAD = Object.freeze({ supports: 'strut', qualifies: 'clamp' });
const TOKEN = Object.freeze({ 1: '↑', [-1]: '↓' });
const STAMP = Object.freeze({ pass: '✓', fail: '✕', warn: '⚠' });
/** Inks css/figure.css can also fill with (data-fill). */
const FILLABLE = Object.freeze({ ink: 1, 'ink-2': 1, 'ink-3': 1, 'b-ink': 1, 'c-ink': 1, a: 1, b: 1, c: 1, d: 1, e: 1, accent: 1 });
const MOVES = new Set(['influence', 'flow', 'order', 'transformation', 'derivation']);

function bodyOf(id, s, pts, size, ink, { rate, maxRate, provenance }) {
  // A hypothetical influence (counterfactual) is the taper's outline, dashed: nothing has happened along it.
  if (s.body === 'taper' && s.hypothetical) return [{ id: `${id}.body`, kind: 'path', d: taperPath(pts, TAPER[0], TAPER[1]), ink, fill: 'paper-lit', width: 1.2, dash: '4 3' }];
  if (s.body === 'taper') return [{ id: `${id}.body`, kind: 'path', d: taperPath(pts, TAPER[0], TAPER[1]), ink, fill: 'ink', width: 0.5 }];
  if (s.body === 'pipe') {
    const W = pipeWidth({ rate, maxRate, provenance });
    const quantified = W !== PIPE_UNKNOWN;
    return [{ id: `${id}.body`, kind: 'path', d: lineD(pts), ink, width: r2(W) },
      { id: `${id}.core`, kind: 'path', d: lineD(pts), ink: quantified ? 'paper-lit' : 'ink-3', width: r2(Math.max(1, W - 4)), ...(quantified ? {} : { dash: '2 3' }) }];
  }
  const width = { line: 1.8, thin: 1.4, bar: 1.6, dashed: 1.6, hair: 1 }[s.body] ?? 1.4;
  return [{ id: `${id}.body`, kind: 'path', d: lineD(pts), ink, width, ...(s.body === 'dashed' ? { dash: '6 4' } : {}) }];
}

/** @returns {object[]} mu-fig/1 objects */
export function connector({ id, type, points, sign, rate, maxRate, provenance, label, size = 13, ink, showProv = false, quietMid = false, verdict, provWord, pulseInk = 'accent', beadInk = 'b', labelAt = 0.5, midAt = 0.5, fillInk = false, phrase, phraseWrap = Infinity }) {
  const s = { ...styleOf(type, { sign }) };
  if (s.family === 'argument' && ARG_HEAD[type]) { s.head = ARG_HEAD[type]; s.mid = ''; }
  if (!Array.isArray(points) || points.length < 2) throw new RangeError(`connector "${id}": at least two points`);
  if (s.family === 'association' && !label) throw new RangeError(`connector "${id}": an association needs its linking phrase`);
  const color = ink ?? INK[s.family];
  const headLen = s.head === 'none' ? 0 : size * 0.85; const tailLen = s.tail === 'none' ? 0 : size * 0.4;
  const pts = trimmed(points, s.body === 'taper' ? headLen * 0.7 : headLen * 0.5, tailLen);
  const sym = Math.max(14, size * 1.1);
  // The trail lies under the body, hidden: a run leaves it shown, so what happened stays visible after it plays.
  const out = MOVES.has(s.family)
    ? [{ id: `${id}.trail`, kind: 'path', d: lineD(pts), ink: 'accent', width: s.body === 'taper' ? TAPER[0] + 6 : s.body === 'pipe' ? pipeWidth({ rate, maxRate, provenance }) + 6 : 7, opacity: 0.45, shown: false }]
    : [];
  // fillInk: a taper filled in its own ink (R4b's request), never colour alone: the head and word still say it.
  out.push(...bodyOf(id, s, pts, size, color, { rate, maxRate, provenance }).map((o) => (fillInk && o.fill === 'ink' && Object.hasOwn(FILLABLE, color) ? { ...o, fill: color } : o)));
  const end = points.at(-1); const uEnd = unit(sub(end, points.at(-2)));
  const head = headOf(s.head, end, uEnd, size);
  if (head) out.push({ id: `${id}.head`, kind: 'path', ink: color, ...head });
  const tail = headOf(s.tail, points[0], unit(sub(points[0], points[1])), size);
  if (tail) out.push({ id: `${id}.tail`, kind: 'path', ink: color, ...tail });
  // midAt: where the mid symbol stands (a layout whose gaps carry other lines at their middle moves it off).
  const mid = along(points, midAt);
  // How far a pill's stacked phrase reaches past one line, either side of the line it stands on (0 unwrapped).
  let stackReach = 0;
  if (s.family === 'association') {
    const w = label.length * size * 0.56 + size;
    out.push(badge(`${id}.word.bg`, mid.p, w, size), text(`${id}.word`, mid.p, label, size, { role: 'note', ink: 'ink-2' }));
  } else if (s.family === 'transformation' && !phrase) {
    // The rule or enzyme is written along the line (below), not boxed.
  } else if (s.family === 'flow' && !quietMid) {
    const n = norm(mid.u); const q = size * 0.5;
    out.push({ id: `${id}.valve`, kind: 'path', d: `M ${pt(at(at(mid.p, mid.u, -q), n, q))} L ${pt(at(at(mid.p, mid.u, q), n, -q))} L ${pt(at(at(mid.p, mid.u, q), n, q))} L ${pt(at(at(mid.p, mid.u, -q), n, -q))} Z`, ink: color, fill: 'paper-lit', width: 1.4 });
  } else if (phrase && !quietMid) {
    // The symbol and its expression read as one: "+ dissolves into". A symbol alone says only the sign; the phrase
    // says what this link does (owner, 2026-11-17: two "+" links must not look alike). A family without a mid
    // symbol (order, most arguments) writes its phrase alone in the pill.
    // phraseWrap: a narrow gap wraps the phrase on its words into stacked lines inside one pill.
    const lines = phraseLines(phrase, phraseWrap); const ps = phraseSize(size); const lh = r2(ps * 1.2);
    stackReach = ((lines.length - 1) * lh) / 2;
    const w = s.mid ? phraseWidth(phrase, size, phraseWrap) : r2(Math.max(...lines.map((l) => l.length)) * ps * 0.56 + sym);
    const h = Math.max(sym * 1.25, lines.length * lh + ps * 0.35);
    // wraps: the stage grows the pill around its words as drawn (text raised to its screen floor), js/figure/stage.js.
    const held = [...(s.mid ? [`${id}.mid`] : []), ...lines.map((_, i) => (i ? `${id}.word.${i + 1}` : `${id}.word`))];
    out.push({ ...badge(`${id}.mid.bg`, mid.p, w, sym, h), wraps: held, pad: r2(sym * 0.35) });
    const left = mid.p[0] - w / 2 + sym * 0.55;
    if (s.mid) out.push(text(`${id}.mid`, [left + sym * 0.15, mid.p[1]], s.mid, sym, { weight: 600 }));
    const wx = s.mid ? left + sym * 0.75 : mid.p[0] - w / 2 + sym * 0.5;
    lines.forEach((t, i) => out.push(text(i ? `${id}.word.${i + 1}` : `${id}.word`, [wx, mid.p[1] + (i - (lines.length - 1) / 2) * lh], t, ps, { anchor: 'start', role: 'note', ink: 'ink-2' })));
  } else if (s.mid && !quietMid) {
    out.push(badge(`${id}.mid.bg`, mid.p, sym * 1.35, sym), text(`${id}.mid`, mid.p, s.mid, sym, { weight: 600 }));
  }
  if (label && s.family !== 'association' && !phrase) {
    // A decision's answer sits by the decision (labelAt near 0); a rule or enzyme sits at the middle.
    const where = along(points, labelAt);
    const p = at(where.p, norm(where.u), -sym * 1.05);
    out.push(text(`${id}.word`, p, label, sym, { role: 'note', ink: s.family === 'transformation' || s.family === 'derivation' ? 'ink' : 'ink-2', ...(s.family === 'transformation' ? { weight: 600 } : {}) }));
  }
  if (showProv && Object.hasOwn(PROV_WORD, provenance)) {
    // An exception to the caption's provenance: a dotted overlay and the word along the line.
    out.push({ id: `${id}.dots`, kind: 'path', d: lineD(pts), ink: 'paper-lit', width: 1.4, dash: '1 4' });
    const q = along(points, 0.5);
    // Under a pill whose phrase wrapped (standing at the same middle), the word steps down past its last line.
    const off = sym * 1.05 + (midAt === 0.5 ? stackReach : 0);
    out.push(text(`${id}.prov`, at(q.p, norm(q.u), off), provWord ?? PROV_WORD[provenance], sym, { role: 'note', ink: 'ink-3' }));
  }
  out.push({ id: `${id}.pulse`, kind: 'dot', x: r2(points[0][0]), y: r2(points[0][1]), r: r2(Math.max(5, size * 0.4)), ink: pulseInk, shown: false });
  if (s.family === 'influence') out.push(text(`${id}.token`, points[0], TOKEN[sign] ?? '?', 18, { shown: false, weight: 700, ink: 'accent-ink', role: 'label' }));
  if (s.family === 'flow') for (let i = 0; i < 3; i += 1) out.push({ id: `${id}.bead${i}`, kind: 'dot', x: r2(points[0][0]), y: r2(points[0][1]), r: 3.4, ink: beadInk, shown: false });
  if (s.family === 'derivation' || verdict) {
    const q = along(points, 0.5);
    out.push(text(`${id}.stamp`, at(q.p, norm(q.u), sym * 1.2), STAMP[verdict ?? 'pass'] ?? STAMP.pass, 20, { shown: false, weight: 700, ink: verdict === 'fail' ? 'b-ink' : 'c-ink', role: 'label' }));
  }
  return out;
}

/**
 * The same connector for a figure that already names its links: the body keeps the relation's own id (so beats,
 * `become` and stamps that address the link keep working); every other part stays `${id}.<part>`.
 */
export function connectorAs(o) {
  return connector(o).map((x) => (x.id === `${o.id}.body` ? { ...x, id: o.id } : x));
}

/**
 * The family's head alone, for a figure that routes and draws its own body (R4's request, note 43): a path object
 * without an id (the caller names it), or null when the type has no head. Same glyphs and sizes as connector().
 */
export function headFor(type, points, { size = 13, ink, sign } = {}) {
  const s = { ...styleOf(type, { sign }) };
  if (s.family === 'argument' && ARG_HEAD[type]) s.head = ARG_HEAD[type];
  if (!Array.isArray(points) || points.length < 2) throw new RangeError('headFor: at least two points');
  const head = headOf(s.head, points.at(-1), unit(sub(points.at(-1), points.at(-2))), size);
  return head ? { kind: 'path', ink: ink ?? INK[s.family], ...head } : null;
}

/**
 * The points of an absolute M/L/H/V/Q/C path ("M 0 0 L 10 0 V 20", "M0 0H10V20", "M 0 0 Q 5 5 10 0"): corners as
 * they are, a curve sampled at `steps` points along it (R4b's request). Relative commands and arcs are refused.
 */
export function pointsOfPath(d, { steps = 8 } = {}) {
  const out = []; let x = 0; let y = 0;
  const bez = (ctrl, end) => {
    const p = [[x, y], ...ctrl, end];
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps; let q = p;
      while (q.length > 1) q = q.slice(1).map((b, i) => [q[i][0] + (b[0] - q[i][0]) * t, q[i][1] + (b[1] - q[i][1]) * t]);
      out.push([r2(q[0][0]), r2(q[0][1])]);
    }
    [x, y] = end;
  };
  for (const [, cmd, args] of String(d).matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    if (cmd === 'M' || cmd === 'L') for (let i = 0; i + 1 < n.length; i += 2) { x = n[i]; y = n[i + 1]; out.push([x, y]); }
    else if (cmd === 'H') for (const v of n) { x = v; out.push([x, y]); }
    else if (cmd === 'V') for (const v of n) { y = v; out.push([x, y]); }
    else if (cmd === 'Q') for (let i = 0; i + 3 < n.length; i += 4) bez([[n[i], n[i + 1]]], [n[i + 2], n[i + 3]]);
    else if (cmd === 'C') for (let i = 0; i + 5 < n.length; i += 6) bez([[n[i], n[i + 1]], [n[i + 2], n[i + 3]]], [n[i + 4], n[i + 5]]);
    else if (cmd !== 'Z' && cmd !== 'z') throw new RangeError(`pointsOfPath: "${cmd}" is not an absolute M/L/H/V/Q/C command`);
  }
  return out;
}

/** The pulse appears at the source, travels at an even speed, fades at the target. */
export function pulseAnims(id, points, { dur = 1 } = {}) {
  const total = lenOf(points) || 1; const anims = [{ verb: 'fade', id: `${id}.pulse`, to: 1, dur: 0.08 }];
  for (let i = 1; i < points.length; i += 1) {
    const seg = Math.hypot(...sub(points[i], points[i - 1]));
    anims.push({ verb: 'move', id: `${id}.pulse`, to: { x: r2(points[i][0]), y: r2(points[i][1]) }, dur: r2(Math.max(0.05, (dur * seg) / total)), rate: 'linear' });
  }
  anims.push({ verb: 'fade', id: `${id}.pulse`, to: 0, dur: 0.12 });
  return { verb: 'seq', anims };
}

/** Ordered lanes for parallel edges of one family and direction (metro style). */
export function bundle(edges, { gap = 6 } = {}) {
  const keys = new Set(edges.map((e) => `${styleOf(e.type, { sign: e.sign }).family}|${e.sign ?? ''}`));
  if (keys.size > 1) throw new RangeError('bundle: edges of one family and one direction only');
  const sorted = [...edges].sort((a, b) => (a.id < b.id ? -1 : 1));
  return sorted.map((e, i) => {
    const n = norm(unit(sub(e.points.at(-1), e.points[0]))); const k = (i - (sorted.length - 1) / 2) * gap;
    return { ...e, points: e.points.map((p) => [r2(p[0] + n[0] * k), r2(p[1] + n[1] * k)]) };
  });
}

const SIDE = Object.freeze({ right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1] });
/** A relation leaving the figure for another lesson: a short dashed stub, a head, the place it goes. */
export function portStub({ id, x, y, side = 'right', label, size = 13 }) {
  const u = SIDE[side] ?? SIDE.right; const tip = at([x, y], u, size * 1.6); const h = headOf('chevron', tip, u, size);
  const anchor = side === 'left' ? 'end' : side === 'right' ? 'start' : 'middle';
  return [{ id: `${id}.stub`, kind: 'path', d: lineD([[x, y], tip]), ink: 'ink-3', width: 1.4, dash: '3 3' },
    { id: `${id}.head`, kind: 'path', ink: 'ink-3', ...h },
    text(`${id}.word`, at(tip, u, size * 0.5), label, size * 0.92, { anchor, role: 'note', ink: 'ink-3' })];
}

/** Natural-deduction bar: premises above, conclusion below, the rule named at the bar's end. */
export function inferenceBar({ id, x, y, w, rule, size = 13 }) {
  return [{ id: `${id}.bar`, kind: 'line', x: r2(x), y: r2(y), x2: r2(x + w), y2: r2(y), ink: 'ink', width: 1.6 },
    text(`${id}.rule`, [x + w + size * 0.5, y], rule, size * 0.85, { anchor: 'start', role: 'note', ink: 'ink-2' })];
}
