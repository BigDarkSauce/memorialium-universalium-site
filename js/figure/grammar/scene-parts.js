/**
 * Small drawing parts the grammar proof scenes share (docs/research/41). Pure.
 *
 *   gateBadge(id, [x, y], picture, edgeId)  a gate sitting on a transition: a diamond with the gate's picture, and a
 *                                           ring (`${id}.lit`, hidden) the run shows when the walk passes through it
 *   stackPictures(pictures, { arrow })      pictures stacked in one picture, optionally with a down chevron between
 *   ringArc(c, r, a0, a1, boxA, boxB)       an elliptic arc from box A to box B, outside both, as a polyline
 */
const r2 = (v) => Math.round(v * 100) / 100;
const P = (en, ru) => ({ en, ru });
const moveD = (d, dx, dy, k = 1) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, (v) => String(r2((i++ % 2 === 0 ? dx : dy) + Number(v) * k))); };

function placeObjects(objects, dx, dy, k, prefix) {
  return objects.map((o) => {
    const c = { ...o, id: `${prefix}${o.id}` };
    if (o.kind === 'path') { c.d = moveD(o.d, dx, dy, k); if (o.width) c.width = r2(o.width * Math.max(0.8, k)); } else { c.x = r2(dx + o.x * k); c.y = r2(dy + o.y * k); if (o.r) c.r = r2(o.r * k); }
    return c;
  });
}

export function gateBadge(id, [x, y], picture, edgeId, { size = 34 } = {}) {
  const h = size / 2;
  const k = (size * 0.62) / Math.max(picture.w, picture.h);
  const dx = x - (picture.w * k) / 2; const dy = y - (picture.h * k) / 2;
  const diamond = `M ${x} ${y - h} L ${x + h} ${y} L ${x} ${y + h} L ${x - h} ${y} Z`;
  return [
    { id: `${id}.bg`, kind: 'path', d: diamond, ink: 'ink-2', fill: 'paper-lit', width: 1.4, stands: [edgeId] },
    ...placeObjects(picture.objects, dx, dy, k, `${id}.`).map((o) => ({ ...o, stands: [edgeId] })),
    { id: `${id}.lit`, kind: 'path', d: diamond, ink: 'accent', width: 3, shown: false, stands: [edgeId] },
  ];
}

export function stackPictures(pictures, { arrow = false, gap = 4 } = {}) {
  const w = Math.max(...pictures.map((p) => p.w));
  const objects = []; let y = 0;
  pictures.forEach((p, i) => {
    if (i > 0 && arrow) {
      objects.push({ id: `arrow${i}`, kind: 'path', d: `M ${r2(w / 2 - 5)} ${r2(y)} L ${r2(w / 2)} ${r2(y + 5)} L ${r2(w / 2 + 5)} ${r2(y)}`, ink: 'ink-2', width: 1.6 });
      y += 8;
    }
    objects.push(...placeObjects(p.objects, (w - p.w) / 2, y, 1, `s${i}.`));
    y += p.h + gap;
  });
  const says = P(pictures.map((p) => p.says?.en).filter(Boolean).join('; '), pictures.map((p) => p.says?.ru).filter(Boolean).join('; '));
  return { source: 'model', instrument: `stack:${pictures.map((p) => p.instrument ?? p.source).join('+')}`, w, h: r2(y - gap), objects, provenance: pictures[0].provenance, says, binds: pictures.flatMap((p) => p.binds ?? []) };
}

const inBox = ([x, y], b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

export function ringArc([cx, cy], [rx, ry], a0, a1, boxA, boxB, { pad = 3 } = {}) {
  const grow = (b) => ({ x: b.x - pad, y: b.y - pad, w: b.w + 2 * pad, h: b.h + 2 * pad });
  const A = grow(boxA); const Bx = grow(boxB);
  const pts = [];
  for (let a = a0; a <= a1 + 1e-9; a += 0.5) {
    const t = (a * Math.PI) / 180; const p = [r2(cx + rx * Math.cos(t)), r2(cy + ry * Math.sin(t))];
    if (!inBox(p, A) && !inBox(p, Bx)) pts.push(p);
  }
  if (pts.length < 2) throw new RangeError('ringArc: the boxes leave no arc between them');
  // Keep about every 6 degrees: enough to read as a curve, few enough to stay a light description.
  const out = pts.filter((_, i) => i % 12 === 0);
  if (out.at(-1) !== pts.at(-1)) out.push(pts.at(-1));
  return out;
}
