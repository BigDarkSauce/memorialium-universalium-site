/**
 * Pattern C1, drawing helpers: a plate kind lays its marks out with these (mu-fig/1 objects, js/core/fig). Pure.
 *
 *   sheet(compact) -> { w, text, note, pad }   the sheet a kind draws on (wide or phone)
 *   marks(prefix)  -> { text, line, path, rect, dot, poly, list }   ids under the prefix
 *   wrap(text, chars) -> lines          words kept whole; a line never longer than `chars` unless one word is
 *   widthOf(text, size, upper?) -> units   a generous estimate of a text's drawn width
 *
 * A formal string (MIU letters, a code) is marked lang "zxx", no linguistic content: the room reads it from the figure
 * itself rather than listing it among the page's own words.
 * Text sizes are in sheet units: the stage never draws a text larger than it was laid out (js/figure/_core/text.js),
 * so a kind lays its boxes out for these sizes and they hold on every screen.
 */

export const SHEETS = Object.freeze({
  wide: { w: 760, text: 14, note: 12, pad: 18 },
  compact: { w: 376, text: 13, note: 12, pad: 10 },
});
export const sheet = (compact) => (compact ? SHEETS.compact : SHEETS.wide);

const r2 = (n) => Math.round(n * 100) / 100;
const UPPER = /^[A-ZА-ЯЁ0-9 ]+$/u;

/** A generous width: capitals and digits run wider than lower-case letters. */
export function widthOf(text, size, upper = UPPER.test(String(text))) {
  return [...String(text)].length * size * (upper ? 0.7 : 0.56);
}

/** Lines of at most `chars` characters, words kept whole. */
export function wrap(text, chars) {
  const out = []; let line = '';
  for (const w of String(text).split(/\s+/u).filter(Boolean)) {
    if (line && [...line].length + 1 + [...w].length > chars) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out;
}

/** A builder of marks with ids under one prefix. */
export function marks(prefix) {
  const list = [];
  const id = (k) => `${prefix}.${k}`;
  const add = (o) => { list.push(o); return o; };
  return {
    list,
    text: (k, x, y, text, { size = 14, anchor = 'start', ink = 'ink', weight, role, lang } = {}) => add({ id: id(k), kind: 'text', x: r2(x), y: r2(y), text: String(text), size, anchor, ink, ...(weight ? { weight } : {}), ...(role ? { role } : {}), ...(lang ? { lang } : {}) }),
    line: (k, x, y, x2, y2, { ink = 'ink-3', width = 1.25, dash } = {}) => add({ id: id(k), kind: 'line', x: r2(x), y: r2(y), x2: r2(x2), y2: r2(y2), ink, width, ...(dash ? { dash } : {}) }),
    path: (k, d, { ink = 'ink', width = 1.25, fill, dash } = {}) => add({ id: id(k), kind: 'path', d, ink, width, ...(fill ? { fill } : {}), ...(dash ? { dash } : {}) }),
    rect: (k, x, y, w, h, { ink = 'ink', width = 1.25, fill, dash } = {}) => add({ id: id(k), kind: 'path', d: `M${r2(x)} ${r2(y)} H${r2(x + w)} V${r2(y + h)} H${r2(x)} Z`, ink, width, ...(fill ? { fill } : {}), ...(dash ? { dash } : {}) }),
    dot: (k, x, y, r, { ink = 'ink' } = {}) => add({ id: id(k), kind: 'dot', x: r2(x), y: r2(y), r, ink }),
    poly: (k, pts, { ink = 'ink', width = 0.8, fill } = {}) => add({ id: id(k), kind: 'path', d: `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L')} Z`, ink, width, ...(fill ? { fill } : {}) }),
  };
}

/** An arrow head at (x, y) pointing along (dx, dy), as a filled path. */
export function head(x, y, dx, dy, size = 7) {
  const len = Math.hypot(dx, dy) || 1; const ux = dx / len; const uy = dy / len;
  const bx = x - ux * size; const by = y - uy * size;
  return `M${r2(x)} ${r2(y)} L${r2(bx - uy * size * 0.5)} ${r2(by + ux * size * 0.5)} L${r2(bx + uy * size * 0.5)} ${r2(by - ux * size * 0.5)} Z`;
}

/** A circle as four cubic curves (the figure engine reads no arcs). */
export function ring(cx, cy, r) {
  const k = 0.5523 * r; const p = (x, y) => `${r2(x)} ${r2(y)}`;
  return `M${p(cx - r, cy)} C${p(cx - r, cy - k)} ${p(cx - k, cy - r)} ${p(cx, cy - r)} C${p(cx + k, cy - r)} ${p(cx + r, cy - k)} ${p(cx + r, cy)} C${p(cx + r, cy + k)} ${p(cx + k, cy + r)} ${p(cx, cy + r)} C${p(cx - k, cy + r)} ${p(cx - r, cy + k)} ${p(cx - r, cy)} Z`;
}

/** The words of a plate in one language: { en, ru } or a plain string. */
export const say = (v, lang) => (typeof v === 'string' ? v : v?.[lang] ?? v?.en ?? '');
