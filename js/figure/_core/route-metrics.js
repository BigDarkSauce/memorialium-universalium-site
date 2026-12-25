/**
 * How readable a figure's routing is, computed, never asserted (docs/research/38 §5.6; Purchase 1997: crossings
 * matter most, bends less). Pure.
 *
 *   crossings(polylines) -> how many times segments of two different connectors cross (shared ends excluded)
 *   bends(points)        -> how many vertices turn the line
 */
const EPS = 1e-6;
const cross = (ax, ay, bx, by) => ax * by - ay * bx;

function segmentsCross([p1, p2], [q1, q2]) {
  const r = [p2[0] - p1[0], p2[1] - p1[1]]; const s = [q2[0] - q1[0], q2[1] - q1[1]];
  const d = cross(r[0], r[1], s[0], s[1]);
  if (Math.abs(d) < EPS) return false;           // parallel or collinear: not a crossing a reader sees as one
  const t = cross(q1[0] - p1[0], q1[1] - p1[1], s[0], s[1]) / d;
  const u = cross(q1[0] - p1[0], q1[1] - p1[1], r[0], r[1]) / d;
  return t > EPS && t < 1 - EPS && u > EPS && u < 1 - EPS;
}

const segmentsOf = (pts) => pts.slice(1).map((p, i) => [pts[i], p]);

/** @param {Array<Array<[number, number]>>} polylines @returns {number} */
export function crossings(polylines) {
  let n = 0;
  for (let i = 0; i < polylines.length; i += 1) {
    for (let j = i + 1; j < polylines.length; j += 1) {
      for (const a of segmentsOf(polylines[i])) for (const b of segmentsOf(polylines[j])) if (segmentsCross(a, b)) n += 1;
    }
  }
  return n;
}

/** @param {Array<[number, number]>} pts @returns {number} */
export function bends(pts) {
  let n = 0;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const a = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]];
    const b = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]];
    const la = Math.hypot(...a); const lb = Math.hypot(...b);
    if (la > EPS && lb > EPS && Math.abs(cross(a[0], a[1], b[0], b[1])) / (la * lb) > 1e-3) n += 1;
  }
  return n;
}

/*
 * Faults the eye sees that crossings miss (docs/research/42 §4). Each returns a list; the proof fails on any entry.
 *   throughNodes(edges, boxes)  a connector passing through a node it does not join
 *   nodeGaps(boxes, min)        two nodes closer than `min`
 *   cutLabels(objects)          a node label cut with an ellipsis or split with a hyphen
 *   struckLabels(texts, edges)  a word crossed by a connector it does not belong to
 *   wordsOnHeads(texts, edges)  a word lying on a connector's end
 */
const inside = ([x, y], b, pad = 0) => x > b.x + pad && x < b.x + b.w - pad && y > b.y + pad && y < b.y + b.h - pad;
function hits(points, b, pad) {
  for (let i = 1; i < points.length; i += 1) {
    const [a, c] = [points[i - 1], points[i]]; const n = Math.max(2, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2));
    for (let k = 0; k <= n; k += 1) if (inside([a[0] + ((c[0] - a[0]) * k) / n, a[1] + ((c[1] - a[1]) * k) / n], b, pad)) return true;
  }
  return false;
}

/** @param {Array<{ id, from, to, points }>} edges @param {Map<string, {x,y,w,h}>} boxes */
export function throughNodes(edges, boxes) {
  const out = [];
  for (const e of edges) for (const [id, b] of boxes) if (id !== e.from && id !== e.to && hits(e.points, b, 1)) out.push({ edge: e.id, node: id });
  return out;
}

export function nodeGaps(boxes, min = 12) {
  const list = [...boxes]; const out = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const [ia, a] = list[i]; const [ib, b] = list[j];
      const gap = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));
      if (gap < min) out.push({ a: ia, b: ib, gap: Math.round(gap * 10) / 10 });
    }
  }
  return out;
}

export const cutLabels = (objects) => objects.filter((o) => o.kind === 'text' && /\.l\d+$/.test(o.id) && (/…$/.test(o.text) || /\p{L}-$/u.test(o.text))).map((o) => ({ id: o.id, text: o.text }));

/** A text object's box from its size: advance about 0.56 em a character, baseline at y. */
export function textBox(t) {
  const size = t.size ?? 13; const w = String(t.text).length * size * 0.56;
  const x = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x;
  return { x, y: t.y - size * 0.8, w, h: size };
}
const owner = (t) => t.stands?.[0] ?? t.id.split('.')[0];

export function struckLabels(texts, edges) {
  const out = [];
  for (const t of texts) {
    const b = textBox(t);
    for (const e of edges) if (e.id !== owner(t) && hits(e.points, b, 0.5)) { out.push({ id: t.id, edge: e.id, text: t.text }); break; }
  }
  return out;
}

export function wordsOnHeads(texts, edges) {
  const out = [];
  for (const t of texts) {
    const b = textBox(t);
    // A head reaches about 7 units around its tip (struts and clamps are as wide): a word that close sits on it.
    for (const e of edges) if (inside(e.points.at(-1), { x: b.x - 7, y: b.y - 7, w: b.w + 14, h: b.h + 14 })) { out.push({ id: t.id, edge: e.id, text: t.text }); break; }
  }
  return out;
}

/** Two words drawn over each other (a label on a label). */
export function textOverlaps(texts) {
  const out = [];
  const boxes = texts.map((t) => [t, textBox(t)]);
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const [ta, a] = boxes[i]; const [tb, b] = boxes[j];
      if (a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1) out.push({ ids: [ta.id, tb.id], text: [ta.text, tb.text] });
    }
  }
  return out;
}
