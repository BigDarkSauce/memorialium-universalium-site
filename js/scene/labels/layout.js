// Screen-space label layout (research note 18, C.3). Pure: no DOM.
//
// Greedy, in priority order: the callout, then pins, then readouts. Every box lies inside the
// stage rectangle by construction (a candidate is clamped before it is tested). Two kinds of
// obstacle: `keep` rectangles and labels already placed are never covered; `avoid` rectangles
// (what stands on the stage; `k` weighs what the step is about above the rest) are covered as
// little as can be: of the places that are free, the one that hides least of them wins. A readout
// is a number about a thing, not a part of any: it stands on no prop's face at all where any place
// near its anchor is clear of them (critic r5: "SOURCE IN CONTACT 0" lay over the chart), the
// nearest such place first, and only where none is clear does it fall back to hiding least.
//
//   placeLabels({ stage:{ width, height }, keep:[rect], avoid:[rect], callout, pins, readouts, pad })
//     callout   { anchor:{ x, y }, w, h, rect? } | null     rect: the stage rectangle of its actor.
//               An anchor that is not on the stage gives a callout with no ring and no leader, top centre.
//     pins      [{ id, anchor, w, h, rect?, must? }]        must: placed even where it overlaps (the selection)
//     callout.prefer: the `choice` of the last frame's result; that place wins near-ties, so the
//     callout does not hop from side to side while the camera moves
//     readouts  [{ id, anchor, w, h, rect? }]
//   -> { callout: { x, y, side, ring:{ x, y }, leader:{ x1, y1, x2, y2 } } | null,
//        pins: { id: { x, y } }, readouts: { id: { x, y } }, dropped: [id] }
//   x, y are the top-left corner of the box in stage pixels.

export const PIN_MAX = 2;
export const READOUT_MAX = 2;
const REACH = [54, 92, 140]; // how far a callout may stand from its anchor, nearest first
const GAP = 14; // air between a label and the thing it stands beside
const STAY = 700; // what staying where it was is worth to a callout, in px² of covered subject
/** How far round its anchor a readout looks for a place clear of every prop (px from the anchor), nearest first. */
export const READOUT_REACH = Object.freeze([14, 44, 84, 136, 196]);
/** The share of a readout's own area that may lie on a prop and still count as clear (an edge grazed by antialiasing). */
const CLEAR = 0.02;

const norm = (r) => ({ x: r.x, y: r.y, w: r.w ?? r.width, h: r.h ?? r.height, k: r.k ?? 1 });
const hit = (a, b, pad) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const shared = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

function clampBox(box, stage, pad) {
  return {
    ...box,
    x: Math.min(Math.max(box.x, pad), Math.max(pad, stage.width - box.w - pad)),
    y: Math.min(Math.max(box.y, pad), Math.max(pad, stage.height - box.h - pad)),
  };
}

/** The free candidate that hides least of what must stay in view; earlier candidates win ties. */
function best(candidates, taken, avoid, stage, pad) {
  let pick = null;
  let cost = Infinity;
  const seen = [];
  for (const c of candidates) {
    const box = clampBox(c, stage, pad);
    // a candidate pushed back inside the stage may land where an earlier one already was
    if (seen.some((s) => Math.abs(s.x - box.x) < 1 && Math.abs(s.y - box.y) < 1)) continue;
    seen.push(box);
    if (taken.some((t) => hit(box, t, 4))) continue;
    // moving a box to keep it on the stage takes it away from what it names: that costs a little too
    const c1 = avoid.reduce((sum, r) => sum + shared(box, r) * r.k, 0) + (Math.abs(box.x - c.x) + Math.abs(box.y - c.y)) * 0.5 + (c.bias ?? 0);
    if (c1 < cost - 1e-6) { pick = box; cost = c1; }
    if (cost <= 0) break;
  }
  return pick;
}

/** The nearest candidate that lies on no avoid rectangle and on nothing taken; null when there is none. */
function clearest(candidates, taken, avoid, stage, pad) {
  let pick = null;
  let cost = Infinity;
  for (const c of candidates) {
    const box = clampBox(c, stage, pad);
    if (taken.some((t) => hit(box, t, 4))) continue;
    if (avoid.some((r) => shared(box, r) > box.w * box.h * CLEAR)) continue;
    const c1 = (Math.abs(box.x - c.x) + Math.abs(box.y - c.y)) * 0.5 + (c.bias ?? 0);
    if (c1 < cost - 1e-6) { pick = box; cost = c1; }
  }
  return pick;
}

/** Places round an anchor at each reach: eight directions, the box's near edge at that distance. */
function around(x, y, w, h, reaches) {
  const out = [];
  for (const d of reaches) {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      out.push({ x: x + cx * (d + w / 2) - w / 2, y: y + cy * (d + h / 2) - h / 2, w, h });
    }
  }
  return out;
}

/** Places beside a rectangle: below, right, left, above. */
function beside(rect, w, h, x) {
  const cx = x ?? rect.x + rect.w / 2;
  return [
    { x: cx - w / 2, y: rect.y + rect.h + GAP, w, h },
    { x: rect.x + rect.w + GAP, y: rect.y + rect.h / 2 - h / 2, w, h },
    { x: rect.x - GAP - w, y: rect.y + rect.h / 2 - h / 2, w, h },
    { x: cx - w / 2, y: rect.y - GAP - h, w, h },
  ];
}

const near = (a, stage) => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.x > -stage.width * 0.5 && a.y > -stage.height * 0.5 && a.x < stage.width * 1.5 && a.y < stage.height * 1.5;
const onStage = (a, stage) => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.x > -40 && a.y > -40 && a.x < stage.width + 40 && a.y < stage.height + 40;

/** @returns {{ callout: object | null, pins: object, readouts: object, dropped: string[] }} */
export function placeLabels({ stage, keep = [], avoid = [], callout = null, pins = [], readouts = [], pad = 8 }) {
  const taken = keep.map(norm);
  const shy = avoid.map(norm);
  const out = { callout: null, pins: {}, readouts: {}, dropped: [] };

  if (callout && !onStage(callout.anchor, stage)) {
    const { w, h } = callout;
    const top = [0.5, 0.25, 0.75].map((f) => ({ x: stage.width * f - w / 2, y: pad + 6, w, h }));
    const box = best(top, taken, shy, stage, pad) ?? clampBox(top[0], stage, pad);
    out.callout = { x: box.x, y: box.y, side: 'n', ring: null, leader: null };
    taken.push({ x: box.x, y: box.y, w, h });
  } else if (callout) {
    const a = { x: Math.min(Math.max(callout.anchor.x, pad), stage.width - pad), y: Math.min(Math.max(callout.anchor.y, pad), stage.height - pad) };
    const { w, h } = callout;
    // up and to the side with more room first, then the other three quadrants, then further out
    const right = a.x < stage.width * 0.55;
    const sides = right ? ['ne', 'nw', 'se', 'sw'] : ['nw', 'ne', 'sw', 'se'];
    const at = (side, reach) => ({
      side, w, h, choice: `${side}/${reach}`,
      x: side[1] === 'e' ? a.x + reach * 0.7 : a.x - reach * 0.7 - w,
      y: side[0] === 'n' ? a.y - reach - h : a.y + reach,
    });
    const fits = (b) => b.x >= pad && b.y >= pad && b.x + b.w <= stage.width - pad && b.y + b.h <= stage.height - pad;
    const raw = REACH.flatMap((reach) => sides.map((side) => at(side, reach)));
    // then beside its own actor, and beside whatever the anchor lies within (a gas inside its vessel)
    const round = [callout.rect ? norm(callout.rect) : null, ...shy.filter((r) => a.x >= r.x && a.x <= r.x + r.w && a.y >= r.y && a.y <= r.y + r.h).sort((p, q) => p.w * p.h - q.w * q.h)].filter(Boolean);
    round.forEach((r, ri) => beside(r, w, h, a.x).reverse().forEach((b, bi) => raw.push({ ...b, side: b.y < a.y ? 'n' : 's', choice: `beside/${ri}/${bi}` })));
    // a long leader is worth a little less than a short one, far less than hiding the subject
    // (and a very long one is worth much less: the cost grows with the square of its length)
    raw.forEach((b) => { const d = Math.hypot(Math.min(Math.max(a.x, b.x), b.x + w) - a.x, Math.min(Math.max(a.y, b.y), b.y + h) - a.y); b.bias = d * 2 + (d * d) / 60 - (b.choice === callout.prefer ? STAY : 0); });
    const pick = best(raw.filter(fits), taken, shy, stage, pad) ?? best(raw, taken, shy, stage, pad) ?? clampBox(raw.find(fits) ?? raw[0], stage, pad);
    const box = { ...pick, w, h };
    // the leader runs from the anchor's ring to the nearest point of the box
    const x2 = Math.min(Math.max(a.x, box.x + 10), box.x + box.w - 10);
    const y2 = a.y < box.y ? box.y : a.y > box.y + box.h ? box.y + box.h : a.y;
    out.callout = { x: box.x, y: box.y, side: pick.side ?? 'n', choice: pick.choice ?? null, ring: a, leader: { x1: a.x, y1: a.y, x2, y2 } };
    taken.push({ x: box.x, y: box.y, w, h });
    taken.push({ x: a.x - 9, y: a.y - 9, w: 18, h: 18 });
  }

  let placed = 0;
  for (const pin of pins) {
    if (placed >= PIN_MAX || !near(pin.anchor, stage)) { out.dropped.push(pin.id); continue; }
    // an actor half out of the frame is still named, at the edge it leaves by
    const x = Math.min(Math.max(pin.anchor.x, pad), stage.width - pad);
    const y = Math.min(Math.max(pin.anchor.y, pad), stage.height - pad);
    // a small actor keeps its pin off itself; one that fills the frame is named at its anchor
    const r = pin.rect ? norm(pin.rect) : null;
    const own = r && r.w * r.h < stage.width * stage.height * 0.2 ? r : null;
    const candidates = [
      ...(own ? [{ x: x - pin.w / 2, y: own.y - 8 - pin.h, w: pin.w, h: pin.h }] : []),
      { x: x - pin.w / 2, y: y - pin.h - 10, w: pin.w, h: pin.h },
      { x: x + 16, y: y - pin.h / 2, w: pin.w, h: pin.h },
      { x: x - pin.w - 16, y: y - pin.h / 2, w: pin.w, h: pin.h },
      { x: x - pin.w / 2, y: y - pin.h * 2 - 16, w: pin.w, h: pin.h },
      { x: x - pin.w / 2, y: y + 16, w: pin.w, h: pin.h },
      ...(own ? [{ x: x - pin.w / 2, y: own.y + own.h + 8, w: pin.w, h: pin.h }, { x: own.x + own.w + 8, y: y - pin.h / 2, w: pin.w, h: pin.h }, { x: own.x - 8 - pin.w, y: y - pin.h / 2, w: pin.w, h: pin.h }] : []),
    ];
    // a pin stands at its own actor: nearness comes first (a name beside the wrong thing is worse
    // than a name on its own thing), then keeping off its own body; it may cover the others
    for (const c of candidates) c.bias = Math.hypot(Math.min(Math.max(x, c.x), c.x + c.w) - x, Math.min(Math.max(y, c.y), c.y + c.h) - y) * 4;
    const box = best(candidates, taken, own ? [{ ...own, k: 0.25 }] : [], stage, pad) ?? (pin.must ? clampBox(candidates[0], stage, pad) : null);
    if (!box) { out.dropped.push(pin.id); continue; }
    out.pins[pin.id] = { x: box.x, y: box.y };
    taken.push(box);
    placed += 1;
  }

  placed = 0;
  for (const r of readouts) {
    if (placed >= READOUT_MAX || !onStage(r.anchor, stage)) { out.dropped.push(r.id); continue; }
    const { x, y } = r.anchor;
    const candidates = [
      ...(r.rect ? beside(norm(r.rect), r.w, r.h) : []),
      { x: x - r.w / 2, y: y + 12, w: r.w, h: r.h },
      { x: x + 14, y: y - r.h / 2, w: r.w, h: r.h },
      { x: x - r.w - 14, y: y - r.h / 2, w: r.w, h: r.h },
      { x: x - r.w / 2, y: y + 18 + r.h, w: r.w, h: r.h },
      { x: x - r.w / 2, y: y - r.h - 40, w: r.w, h: r.h },
    ];
    // on no prop's face: the nearest clear place (beside its own thing, or round its anchor); only if none is clear, hide least
    const all = [...candidates.map((c) => ({ ...c })), ...around(x, y, r.w, r.h, READOUT_REACH)];
    for (const c of all) c.bias = Math.hypot(Math.min(Math.max(x, c.x), c.x + c.w) - x, Math.min(Math.max(y, c.y), c.y + c.h) - y);
    // clear of each thing's whole rectangle first (its edge is drawn to it), else of the inner four fifths, else hide least
    const whole = avoid.map((s) => ({ ...norm(s.full ?? s), k: 1 }));
    const inner = shy.map((s) => ({ ...s, k: 1 }));
    const box = clearest(all, taken, whole, stage, pad) ?? clearest(all, taken, inner, stage, pad) ?? best(candidates, taken, shy, stage, pad);
    if (!box) { out.dropped.push(r.id); continue; }
    out.readouts[r.id] = { x: box.x, y: box.y };
    taken.push(box);
    placed += 1;
  }
  return out;
}

/** A number as a readout shows it: three significant figures, no exponent for ordinary sizes. */
export function formatValue(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a < 1e-6) return '0'; // solver dust is nothing
  if (a < 1e5 && Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)); // a count is a whole number
  if (a >= 1e5 || a < 1e-3) return v.toExponential(2).replace('e+', 'e');
  if (a < 0.1) return String(Number(v.toPrecision(3))); // 0.004 is not "0.00"
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
