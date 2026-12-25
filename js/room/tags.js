/**
 * Where a label written on the stage may stand. Pure.
 *
 * A label never lies on its subject: it stands outside the box of everything drawn, above it or below it,
 * as near its own body as it can, and a thin leader runs from it to the body. A place that would put it
 * off the stage, or on a control or another label, is not taken; with no place left it is not written on
 * the stage at all (the room then keeps it one tap away).
 */

const GAP = 10;        // px between the subject's box and a label
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * @param {{ x: number, y: number }} anchor the body's point on screen
 * @param {{ w: number, h: number }} size the label's own size
 * @param {{ x: number, y: number, w: number, h: number }|null} subject the box of everything drawn
 * @param {{ w: number, h: number }} stage the stage's size
 * @param {{ x: number, y: number, w: number, h: number }[]} taken boxes that may not be covered
 * @param {number} [margin] px to keep from the stage's edge
 * @returns {{ x: number, y: number, side: 'above'|'below', leader: { x1: number, y1: number, x2: number, y2: number } }|null}
 *   the label's top-left corner, or null when it has no place
 */
export function placeTag(anchor, size, subject, stage, taken = [], margin = 8) {
  if (![anchor?.x, anchor?.y, size?.w, size?.h, stage?.w, stage?.h].every(Number.isFinite)) return null;
  const around = subject ?? { x: anchor.x, y: anchor.y, w: 0, h: 0 };
  const x = Math.max(margin, Math.min(stage.w - margin - size.w, anchor.x - size.w / 2));
  const tries = [
    { side: 'above', y: around.y - GAP - size.h },
    { side: 'below', y: around.y + around.h + GAP },
  ];
  for (const t of tries) {
    const box = { x, y: t.y, w: size.w, h: size.h };
    if (box.x < margin || box.y < margin || box.x + box.w > stage.w - margin || box.y + box.h > stage.h - margin) continue;
    if (subject && overlap(box, subject)) continue;
    if (taken.some((b) => overlap(box, b))) continue;
    const from = { x: Math.max(box.x + 6, Math.min(box.x + box.w - 6, anchor.x)), y: t.side === 'above' ? box.y + box.h : box.y };
    return { x: box.x, y: box.y, side: t.side, leader: { x1: from.x, y1: from.y, x2: anchor.x, y2: anchor.y } };
  }
  return null;
}

/**
 * Where a label that belongs right beside its point may stand: a dimension's value next to its scale bar.
 * It is tried below, right, left and above the anchor, a small gap away, never off the stage or on a taken
 * box; the subject's box is not avoided (the bar is drawn at the subject's edge). Returns null with no place.
 * @returns {{ x: number, y: number, side: string, leader: null }|null}
 */
export function placeBeside(anchor, size, stage, taken = [], margin = 8) {
  if (![anchor?.x, anchor?.y, size?.w, size?.h, stage?.w, stage?.h].every(Number.isFinite)) return null;
  const tries = [
    { side: 'below', x: anchor.x - size.w / 2, y: anchor.y + GAP / 2 },
    { side: 'right', x: anchor.x + GAP, y: anchor.y - size.h / 2 },
    { side: 'left', x: anchor.x - GAP - size.w, y: anchor.y - size.h / 2 },
    { side: 'above', x: anchor.x - size.w / 2, y: anchor.y - GAP / 2 - size.h },
  ];
  for (const t of tries) {
    const box = { x: t.x, y: t.y, w: size.w, h: size.h };
    if (box.x < margin || box.y < margin || box.x + box.w > stage.w - margin || box.y + box.h > stage.h - margin) continue;
    if (taken.some((b) => overlap(box, b))) continue;
    return { x: box.x, y: box.y, side: t.side, leader: null };
  }
  return null;
}

/** A leader as a thin box to draw: where it starts, how long it is and how it is turned. */
export function leaderBox(leader) {
  const dx = leader.x2 - leader.x1;
  const dy = leader.y2 - leader.y1;
  return { x: leader.x1, y: leader.y1, length: Math.hypot(dx, dy), degrees: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/**
 * Where a part's own name may stand: right above its box, else right below it, a small gap away, centred on the box
 * and nudged sideways when a neighbour is in the way. It never covers a box in `taken` (the membrane band, the
 * other parts, controls, other labels) nor leaves the stage. No leader: the name touches its subject. Null with no place.
 * @param {{ x: number, y: number, w: number, h: number }} box the part's own box on screen
 * @returns {{ x: number, y: number, side: 'above'|'below'|'left'|'right', leader: null }|null}
 */
export function placeName(box, size, stage, taken = [], margin = 8) {
  if (![box?.x, box?.y, box?.w, box?.h, size?.w, size?.h, stage?.w, stage?.h].every(Number.isFinite)) return null;
  const step = size.w / 4;
  const tries = [];
  for (const side of ['above', 'below']) {
    const y = side === 'above' ? box.y - GAP / 2 - size.h : box.y + box.h + GAP / 2;
    for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4]) tries.push({ side, x: box.x + box.w / 2 - size.w / 2 + k * step, y });
  }
  // Last resort: beside the part, level with its middle.
  tries.push({ side: 'left', x: box.x - GAP / 2 - size.w, y: box.y + box.h / 2 - size.h / 2 }, { side: 'right', x: box.x + box.w + GAP / 2, y: box.y + box.h / 2 - size.h / 2 });
  for (const t of tries) {
    const at = { x: t.x, y: t.y, w: size.w, h: size.h };
    if (at.x < margin || at.y < margin || at.x + at.w > stage.w - margin || at.y + at.h > stage.h - margin) continue;
    if (taken.some((b) => overlap(at, b))) continue;
    return { x: at.x, y: at.y, side: t.side, leader: null };
  }
  return null;
}
