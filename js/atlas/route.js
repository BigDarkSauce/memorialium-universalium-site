/**
 * The line of an edge: straight from the border of one card to the border of the other, or, when a third
 * card stands between them, one curve bent just far enough to pass it. Positions never move; only the line
 * does. Pure.
 */

const PAD = 6;            // a line keeps this far from a card it passes
const TIGHT = 1.5;        // through a gap too narrow for that, it still never touches a card
const KNOB_PAD = 16;      // an edge's sign keeps this far from every card
const STEPS = 28;
const centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const round = (v) => Math.round(v * 100) / 100;

/** Where the line from the centre of `r` towards a point leaves `r`. */
function exit(r, towards) {
  const c = centre(r);
  const dx = towards.x - c.x; const dy = towards.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const t = Math.min(dx === 0 ? Infinity : (r.w / 2) / Math.abs(dx), dy === 0 ? Infinity : (r.h / 2) / Math.abs(dy));
  return { x: c.x + dx * t, y: c.y + dy * t };
}

const inside = (p, b, pad) => p.x > b.x - pad && p.x < b.x + b.w + pad && p.y > b.y - pad && p.y < b.y + b.h + pad;
const curveAt = (p, c, q, t) => ({ x: (1 - t) * (1 - t) * p.x + 2 * (1 - t) * t * c.x + t * t * q.x, y: (1 - t) * (1 - t) * p.y + 2 * (1 - t) * t * c.y + t * t * q.y });

/** The points of a line or a curve, for testing what it passes over. */
function sample(p, q, c) {
  const out = [];
  for (let i = 0; i <= STEPS; i += 1) { const t = i / STEPS; out.push(c ? curveAt(p, c, q, t) : { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }); }
  return out;
}
const hits = (points, boxes, pad) => points.some((pt) => boxes.some((b) => inside(pt, b, pad)));

/** The sign's place: the middle of the line, or the nearest point of it that lies clear of every card. */
function knobOn(points, boxes) {
  const mid = Math.floor(points.length / 2);
  for (let d = 0; d <= Math.floor(points.length * 0.4); d += 1) for (const i of d === 0 ? [mid] : [mid - d, mid + d]) if (points[i] && !boxes.some((b) => inside(points[i], b, KNOB_PAD))) return points[i];
  return points[mid];
}

/**
 * @param {{x:number,y:number,w:number,h:number}} from @param {{x:number,y:number,w:number,h:number}} to
 * @param {{x:number,y:number,w:number,h:number}[]} others every other card of the level
 * @returns {{ path: string, x1: number, y1: number, x2: number, y2: number, knob: {x:number,y:number}, bent: boolean, through: boolean }}
 *   `through` is true only when no bend tried clears every card
 */
export function routeOf(from, to, others) {
  const a = centre(from); const b = centre(to);
  const all = [from, to, ...others];
  const straight = () => { const p = exit(from, b); const q = exit(to, a); return { p, q, points: sample(p, q, null) }; };
  const s = straight();
  const made = (p, q, c, points, through) => ({
    path: c ? `M${round(p.x)} ${round(p.y)} Q${round(c.x)} ${round(c.y)} ${round(q.x)} ${round(q.y)}` : `M${round(p.x)} ${round(p.y)} L${round(q.x)} ${round(q.y)}`,
    x1: round(p.x), y1: round(p.y), x2: round(q.x), y2: round(q.y), knob: knobOn(points, all), bent: c !== null, through,
    // The line's samples, for a body drawn as an outline (a taper) rather than a stroke.
    pts: points.filter((_, i) => i % 4 === 0 || i === points.length - 1).map((pt) => [round(pt.x), round(pt.y)]),
  });
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = -(b.y - a.y) / len; const ny = (b.x - a.x) / len;
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  // First with a comfortable distance from every card, then, through a narrow gap, with a hair's.
  for (const pad of [PAD, TIGHT]) {
    if (!hits(s.points, others, pad)) return made(s.p, s.q, null, s.points, false);
    for (let k = 1; k <= 16; k += 1) {
      for (const side of [1, -1]) {
        const c = { x: mid.x + nx * side * k * 36, y: mid.y + ny * side * k * 36 };
        const p = exit(from, c); const q = exit(to, c);
        const points = sample(p, q, c);
        if (!hits(points, others, pad)) return made(p, q, c, points, false);
      }
    }
  }
  return around(from, to, others, all) ?? made(s.p, s.q, null, s.points, true);
}

const CORNER = PAD + 6;   // a turn of a line keeps this far out from the corner it goes round
const near = (from, to, b, reach) => b.x + b.w > Math.min(from.x, to.x) - reach && b.x < Math.max(from.x + from.w, to.x + to.w) + reach
  && b.y + b.h > Math.min(from.y, to.y) - reach && b.y < Math.max(from.y + from.h, to.y + to.h) + reach;
const lengthOf = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);

/**
 * When no single curve clears the cards between two ends: the shortest line with one turn, then with two, each turn
 * just outside a corner of a card near the way. Only the line moves; no card does. Null when even that fails.
 */
function around(from, to, others, all) {
  const corners = others.filter((b) => near(from, to, b, 240)).flatMap((b) => [
    { x: b.x - CORNER, y: b.y - CORNER }, { x: b.x + b.w + CORNER, y: b.y - CORNER },
    { x: b.x - CORNER, y: b.y + b.h + CORNER }, { x: b.x + b.w + CORNER, y: b.y + b.h + CORNER }]);
  const clear = (turns) => {
    const p = exit(from, turns[0]); const q = exit(to, turns[turns.length - 1]);
    const way = [p, ...turns, q];
    const points = way.slice(1).flatMap((w, i) => sample(way[i], w, null).slice(i === 0 ? 0 : 1));
    return hits(points, others, PAD) ? null : { way, points };
  };
  let best = null;
  const keep = (found) => { if (found && (!best || lengthOf(found.way) < lengthOf(best.way))) best = found; };
  for (const c of corners) keep(clear([c]));
  if (!best) for (const a of corners) for (const b of corners) if (a !== b) keep(clear([a, b]));
  if (!best) return null;
  const { way, points } = best;
  const at = (v) => `${round(v.x)} ${round(v.y)}`;
  return {
    path: `M${way.map(at).join(' L')}`, x1: round(way[0].x), y1: round(way[0].y), x2: round(way.at(-1).x), y2: round(way.at(-1).y),
    knob: knobOn(points, all), bent: true, through: false,
    pts: points.filter((_, i) => i % 4 === 0 || i === points.length - 1).map((pt) => [round(pt.x), round(pt.y)]),
  };
}

/** How many edges of a scene still run through a card that is not one of their ends. */
export const throughOf = (scene) => scene.edges.filter((e) => e.through === true).length;
