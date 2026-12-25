// The registered lift (research note 19, open item 2): a host page that has its own flat picture of
// an actor (a plate node's sketch) hands over where that picture is on screen, and the actor's
// drawing starts exactly there, at that size, before it peels and flies to where its prop stands.
// Pure: no DOM, no three.js. The runtime (js/scene/index.js) measures the flat camera and calls these.
//
//   calibrate(a, b)                  two samples { px: [x, y], at: [X, Y] } of the flat camera on the page
//                                    -> { ox, oy, sx, sy }: X = ox + sx * x, Y = oy + sy * y
//   slotFor(target, rect, home, cal) the sheet slot { dx, dy, k } that puts a drawing on a screen rectangle
//     target  { x, y, w, h }  stage pixels of the picture's strokes
//     rect    { x0, x1, y0, y1 } the drawing at scale 1, relative to the actor's position (runtime/sheet.js)
//     home    [x, y] where the actor stands
//   edgeSlots(ids, rects, homes, cal, frame, size) slots for actors that have no picture on the page:
//                                    small, just below the bottom edge of the frame, each under where it
//                                    will stand (so it comes in from off the page, never over a legend)
//   readingOrder(ids, rects, homes)  the order the actors leave the page: pictures as they are read
//                                    (rows top to bottom, each left to right), then the rest by where they stand
//   staggerLift(cap, rank, n)        one actor's lift under the host's cap: each leaves the page in turn
//   leftShare(lifts)                 0..1: how many of the drawings have left their pictures (each counted as it peels)
//   groundAt(share)                  0..1: how far the scene's own ground (page, place, backdrop, labels)
//                                    has replaced the host's page: the page stays behind the actors until most have left it
//   cameraAt(top, share)             0..1: how far the camera has come off the flat key
//   sameSlots(a, b, eps)             whether two slot tables agree (so a frame is not drawn again for nothing)
//   homeBox(box, from, to)           a world box moved from where the drawing lies to where the prop stands

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** The lift under which nothing has moved yet: the camera is flat and every drawing lies on its slot. */
export const REGISTER_HOLD = 0.04;
/** A drawing has left its picture by this lift (it has peeled off the page and is on its way). */
export const LEAVE_AT = 0.3;
/** The share of drawings gone from their pictures over which the host's page gives way to the scene's own ground. */
export const GROUND_SPAN = Object.freeze([0.45, 0.95]);
/** The smallest and largest scale a registered drawing may take (a picture of 8 px, or one as large as the stage, is a measuring fault). */
export const SLOT_SCALE = Object.freeze([0.04, 6]);

/**
 * @param {{ px: number[], at: number[] }} a @param {{ px: number[], at: number[] }} b two different stage points and where they fall on the page
 * @returns {{ ox: number, oy: number, sx: number, sy: number } | null} null when the two samples do not span a rectangle
 */
export function calibrate(a, b) {
  const dx = b.px[0] - a.px[0];
  const dy = b.px[1] - a.px[1];
  if (!(Math.abs(dx) > 1e-9) || !(Math.abs(dy) > 1e-9)) return null;
  const sx = (b.at[0] - a.at[0]) / dx;
  const sy = (b.at[1] - a.at[1]) / dy;
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || Math.abs(sx) < 1e-12 || Math.abs(sy) < 1e-12) return null;
  return { ox: a.at[0] - sx * a.px[0], oy: a.at[1] - sy * a.px[1], sx, sy };
}

/** Stage pixels to the page. */
export const toPage = (cal, x, y) => [cal.ox + cal.sx * x, cal.oy + cal.sy * y];
/** The page to stage pixels. */
export const toStage = (cal, X, Y) => [(X - cal.ox) / cal.sx, (Y - cal.oy) / cal.sy];

/**
 * @param {{ x: number, y: number, w: number, h: number }} target
 * @param {{ x0: number, x1: number, y0: number, y1: number }} rect
 * @param {number[]} home @param {{ ox: number, oy: number, sx: number, sy: number }} cal
 * @returns {{ dx: number, dy: number, k: number } | null}
 */
export function slotFor(target, rect, home, cal) {
  const rw = rect.x1 - rect.x0;
  const rh = rect.y1 - rect.y0;
  if (!cal || !(target.w > 0.5) || !(target.h > 0.5) || !(Math.max(rw, rh) > 1e-9)) return null;
  // the picture fills the longer side of its square, so the longer side is the one that is measured
  const wide = rw * Math.abs(cal.sy) >= rh * Math.abs(cal.sx);
  const k = wide ? (target.w * Math.abs(cal.sx)) / rw : (target.h * Math.abs(cal.sy)) / rh;
  if (!Number.isFinite(k)) return null;
  const scale = Math.min(SLOT_SCALE[1], Math.max(SLOT_SCALE[0], k));
  const [cx, cy] = toPage(cal, target.x + target.w / 2, target.y + target.h / 2);
  return { dx: cx - home[0] - ((rect.x0 + rect.x1) / 2) * scale, dy: cy - home[1] - ((rect.y0 + rect.y1) / 2) * scale, k: scale };
}

/**
 * @param {string[]} ids in the order they stand, left to right
 * @param {Record<string, { x0: number, x1: number, y0: number, y1: number }>} rects
 * @param {Record<string, number[]>} homes @param {object} cal
 * @param {{ x: number, y: number, width: number, height: number }} frame the stage the drawings come in to
 * @param {number} [size] pixels of the longer side of each drawing
 * @returns {Record<string, { dx: number, dy: number, k: number }>}
 */
export function edgeSlots(ids, rects, homes, cal, frame, size = 46) {
  const out = {};
  const n = ids.length;
  if (n === 0 || !cal) return out;
  const side = Math.max(18, Math.min(size, (frame.width - 16) / n - 8));
  let right = -Infinity;
  ids.forEach((id) => {
    // under where its prop will stand on the flat key, kept apart from the one before it
    const [hx] = toStage(cal, homes[id][0], homes[id][1]);
    const want = Math.min(frame.x + frame.width - side, Math.max(frame.x, hx - side / 2));
    const x = Math.max(want, right + 4);
    right = x + side;
    const slot = slotFor({ x, y: frame.y + frame.height + OFF_PAGE, w: side, h: side }, rects[id], homes[id], cal);
    if (slot) out[id] = slot;
  });
  return out;
}

/** How far below the frame's foot a drawing with no picture waits (pixels): wholly out of sight. */
export const OFF_PAGE = 12;

/**
 * @param {string[]} ids @param {Record<string, { x: number, y: number, w: number, h: number }>} rects pictures on the host page
 * @param {Record<string, number[]>} homes where each actor stands
 * @returns {string[]}
 */
export function readingOrder(ids, rects, homes) {
  const drawn = ids.filter((id) => rects[id]);
  const rest = ids.filter((id) => !rects[id]).sort((a, b) => (homes[a]?.[0] ?? 0) - (homes[b]?.[0] ?? 0) || (homes[b]?.[1] ?? 0) - (homes[a]?.[1] ?? 0));
  const mid = (id) => rects[id].y + rects[id].h / 2;
  drawn.sort((a, b) => mid(a) - mid(b));
  // a row: pictures whose middles lie within half a picture of the row's first one
  const rows = [];
  for (const id of drawn) {
    const row = rows[rows.length - 1];
    if (row && Math.abs(mid(id) - mid(row[0])) <= Math.max(rects[row[0]].h, rects[id].h) / 2) row.push(id); else rows.push([id]);
  }
  return [...rows.flatMap((row) => row.sort((a, b) => rects[a].x - rects[b].x)), ...rest];
}

/** The share of the cap one actor takes to rise, by how many there are: about two are on their way at once. */
export const staggerSpan = (n) => (n <= 1 ? 1 : Math.min(1, Math.max(0.3, 2.2 / (n + 1.2))));

/**
 * One actor's lift under the host's cap. Under REGISTER_HOLD nothing moves (the drawings lie on their
 * pictures); above it the actors leave the page one after another in `rank` order, each over its
 * own share of the cap, so a frame between shows distinct things rising, not a tangle of all at once.
 * @param {number} cap 0..1 @param {number} rank 0 .. n-1 @param {number} n
 * @returns {number}
 */
export function staggerLift(cap, rank, n) {
  const c = clamp01(cap);
  if (n <= 1 || c <= REGISTER_HOLD || c >= 1) return c;
  const span = staggerSpan(n);
  const u = (c - REGISTER_HOLD) / (1 - REGISTER_HOLD);
  const start = (Math.min(Math.max(rank, 0), n - 1) / (n - 1)) * (1 - span);
  return REGISTER_HOLD + (1 - REGISTER_HOLD) * clamp01((u - start) / span);
}

/**
 * @param {number[]} lifts every actor's lift now @returns {number} 0: every drawing lies on its picture; 1: all have left
 */
export function leftShare(lifts) {
  const n = lifts?.length ?? 0;
  if (n === 0) return 1;
  let sum = 0;
  for (const l of lifts) sum += smooth(REGISTER_HOLD, LEAVE_AT, Number(l) || 0);
  return sum / n;
}

/**
 * The host's page (its chart, boxes and words) stays behind the rising actors, so the eye sees each picture become its object;
 * it gives way to the scene's own ground only as the last of them leave (critic r4, 7: the chart was gone in a fifth of a second).
 * @param {number} share leftShare @returns {number} 0: the host's page shows through; 1: the scene's own ground
 */
export const groundAt = (share) => smooth(GROUND_SPAN[0], GROUND_SPAN[1], share);

/**
 * The camera leaves the flat key with the first actor (so it is seen standing, not from straight above) but goes the rest of the
 * way only as the others follow: half by the highest lift, half by the share that has left.
 * @param {number} top @param {number} share @returns {number}
 */
export const cameraAt = (top, share) => smooth(REGISTER_HOLD, 0.7, 0.5 * top + 0.5 * share);

/** @returns {boolean} */
export function sameSlots(a, b, eps = 1e-4) {
  const ka = Object.keys(a ?? {});
  if (ka.length !== Object.keys(b ?? {}).length) return false;
  for (const id of ka) {
    const p = a[id]; const q = b[id];
    if (!q || Math.abs(p.dx - q.dx) > eps || Math.abs(p.dy - q.dy) > eps || Math.abs(p.k - q.k) > eps) return false;
  }
  return true;
}

/**
 * The bounds the camera frames while a drawing is still on its way: the same box, where the prop will stand.
 * @param {{ min: number[], max: number[] } | null} box @param {number[]} from where the drawing is @param {number[]} to where the steps put the actor
 */
export function homeBox(box, from, to) {
  if (!box || !from || !to) return box;
  const d = [to[0] - from[0], to[1] - from[1]];
  if (Math.abs(d[0]) < 1e-12 && Math.abs(d[1]) < 1e-12) return box;
  return { min: [box.min[0] + d[0], box.min[1] + d[1], box.min[2]], max: [box.max[0] + d[0], box.max[1] + d[1], box.max[2]] };
}
