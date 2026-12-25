/**
 * Figure core, the pure half. A figure's model turns values into primitives with stable ids:
 *
 *   { id, tag: 'rect'|'line'|'circle'|'text'|'polyline', attrs: { geometry only }, fill?, stroke?, width?,
 *     dash?, text?, anchor?, size?, weight?, points?: [[x, y]], ids?: stage ids this mark stands for }
 *
 * Paint is a tone name, never a colour: the draw half maps a tone to a design token (css/tokens.css).
 * No DOM here.
 */

/** Tones a primitive may be painted with; each is the token --mu-<tone>. */
export const TONES = Object.freeze(['ink', 'ink-2', 'ink-3', 'ink-4', 'rule', 'rule-soft', 'paper-lit', 'accent', 'accent-wash', 'accent-wash-2', 'a', 'b', 'c', 'd', 'e']);

const STEPS = [1, 2, 5];
const LEAST = 10;

/** A round axis top at or above the value: 10, 20, 50, 100, 200, 500 ... */
export function niceCeiling(value) {
  if (!Number.isFinite(value) || value <= LEAST) return LEAST;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const step of STEPS) if (step * power >= value) return step * power;
  return 10 * power;
}

const round = (n) => Math.round(n * 100) / 100;

/** A whole count as text; a fraction keeps one decimal. */
export const numberText = (n) => (Number.isFinite(n) ? (Number.isInteger(n) ? String(n) : n.toFixed(1)) : '');

export const rect = (id, x, y, w, h, paint = {}) => ({ id, tag: 'rect', attrs: { x: round(x), y: round(y), width: round(w), height: round(h) }, ...paint });
export const line = (id, x1, y1, x2, y2, paint = {}) => ({ id, tag: 'line', attrs: { x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2) }, ...paint });
export const circle = (id, cx, cy, r, paint = {}) => ({ id, tag: 'circle', attrs: { cx: round(cx), cy: round(cy), r }, ...paint });
export const text = (id, x, y, value, paint = {}) => ({ id, tag: 'text', attrs: { x: round(x), y: round(y) }, text: String(value), ...paint });
export const polyline = (id, points, paint = {}) => ({ id, tag: 'polyline', attrs: {}, points: points.map(([x, y]) => [round(x), round(y)]), ...paint });

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * What a redraw has to touch.
 * @returns {{ added: string[], removed: string[], changed: string[] }}
 */
export function diff(before, after) {
  const old = new Map(before.map((p) => [p.id, p]));
  const next = new Map(after.map((p) => [p.id, p]));
  return {
    added: after.filter((p) => !old.has(p.id)).map((p) => p.id),
    removed: before.filter((p) => !next.has(p.id)).map((p) => p.id),
    changed: after.filter((p) => old.has(p.id) && !same(old.get(p.id), p)).map((p) => p.id),
  };
}
