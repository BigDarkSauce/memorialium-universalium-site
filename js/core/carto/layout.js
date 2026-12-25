// Where everything sits on the plate. Pure geometry: given a question and a canvas, the central
// question, the categories around it, and the web inside an opened category all get boxes.
//
// Boxes are centre-based, { x, y, w, h }, the way the rest of the project measures.

/** The virtual sheet the plate is drawn on. */
export const CANVAS = Object.freeze({ w: 1500, h: 950 });

/** The size of the central question card. */
export const CENTRAL = Object.freeze({ w: 380, h: 190 });

/** The size of a category card. */
export const CATEGORY = Object.freeze({ w: 300, h: 196 });

/** The size of a sub-node card inside an opened category. */
export const SUBNODE = Object.freeze({ w: 240, h: 116 });

/** The size of the panel an opened category is drawn on. */
export const PANEL = Object.freeze({ w: 1000, h: 680 });

/**
 * The ring the categories sit on: an ellipse around the middle of the sheet.
 */
const RING = Object.freeze({ rx: 520, ry: 322 });

/**
 * @typedef {object} Box
 * @property {number} x centre
 * @property {number} y centre
 * @property {number} w
 * @property {number} h
 */

/**
 * The central question and the ring of categories for one question.
 * @param {import('./schema.js').CartoQuestion} question
 * @param {{ w?: number, h?: number }} [canvas]
 * @returns {{ canvas: { w: number, h: number }, central: Box, categories: { id: string, box: Box }[], links: { from: string, to: string, label: string }[] }}
 */
export function layoutQuestion(question, canvas = CANVAS) {
  const cx = canvas.w / 2;
  const cy = canvas.h / 2;
  const central = { x: cx, y: cy, w: CENTRAL.w, h: CENTRAL.h };
  const list = question?.categories ?? [];
  const n = Math.max(1, list.length);
  const categories = list.map((c, i) => {
    // The first category opens at the top and the rest go clockwise: the reader reads the map
    // the way a clock, and the order of the document is the order of the ring.
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const box = { x: cx + Math.cos(angle) * RING.rx, y: cy + Math.sin(angle) * RING.ry, w: CATEGORY.w, h: CATEGORY.h };
    return { id: c.id, box };
  });
  const links = categories.map((c) => ({ from: 'central', to: c.id, label: '' }));
  return { canvas: { ...canvas }, central, categories, links };
}

/**
 * The panel an opened category is drawn on: centred on the category, kept inside the sheet.
 * @param {Box} box the category's own box
 * @param {{ w?: number, h?: number }} [canvas]
 * @returns {Box}
 */
export function panelFor(box, canvas = CANVAS) {
  const w = Math.min(PANEL.w, canvas.w - 40);
  const h = Math.min(PANEL.h, canvas.h - 40);
  const x = Math.min(Math.max(box.x, w / 2 + 20), canvas.w - w / 2 - 20);
  const y = Math.min(Math.max(box.y, h / 2 + 20), canvas.h - h / 2 - 20);
  return { x, y, w, h };
}

/**
 * The web of sub-nodes inside an opened category: a ring inside the panel, so that every node can
 * be read without the reader losing their place, and the links can be followed.
 * @param {import('./schema.js').CartoCategory} category
 * @param {Box} panel
 * @returns {{ nodes: { id: string, box: Box, kind: string, title: string }[], links: { from: string, to: string, label: string }[] }}
 */
export function layoutWeb(category, panel) {
  const subnodes = (category?.subnodes ?? []).filter((s) => s && typeof s.id === 'string');
  const n = subnodes.length;
  const nodes = [];
  if (n === 0) return { nodes, links: [] };
  // The panel's head (the title and the summary) is kept clear: the ring sits below it.
  const head = 108;
  const foot = 44;
  const centre = { x: panel.x, y: panel.y - panel.h / 2 + head + (panel.h - head - foot) / 2 };
  if (n === 1) {
    nodes.push({ id: subnodes[0].id, box: { ...centre, w: SUBNODE.w, h: SUBNODE.h }, kind: subnodes[0].kind ?? 'mechanism', title: subnodes[0].title ?? '' });
  } else if (n <= 9) {
    const rx = panel.w / 2 - SUBNODE.w / 2 - 26;
    const ry = (panel.h - head - foot) / 2 - SUBNODE.h / 2 - 8;
    subnodes.forEach((s, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      nodes.push({ id: s.id, box: { x: centre.x + Math.cos(angle) * rx, y: centre.y + Math.sin(angle) * ry, w: SUBNODE.w, h: SUBNODE.h }, kind: s.kind ?? 'mechanism', title: s.title ?? '' });
    });
  } else {
    // Too many for a ring: a grid, read left to right and top to bottom.
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const cellW = (panel.w - 80) / cols;
    const cellH = (panel.h - head - foot - 20) / rows;
    subnodes.forEach((s, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      nodes.push({
        id: s.id,
        box: { x: panel.x - panel.w / 2 + 40 + cellW * (col + 0.5), y: panel.y - panel.h / 2 + head + cellH * (row + 0.5), w: Math.min(SUBNODE.w, cellW - 16), h: Math.min(SUBNODE.h, cellH - 12) },
        kind: s.kind ?? 'mechanism',
        title: s.title ?? '',
      });
    });
  }
  const ids = new Set(nodes.map((n2) => n2.id));
  const links = (category?.links ?? [])
    .filter((l) => ids.has(l.from) && ids.has(l.to))
    .map((l) => ({ from: l.from, to: l.to, label: l.label ?? '' }));
  return { nodes, links };
}

/**
 * The bounds of a set of boxes, with a margin.
 * @param {Box[]} boxes
 * @param {number} [pad]
 * @returns {Box}
 */
export function boundsOf(boxes, pad = 24) {
  const list = boxes.filter(Boolean);
  if (!list.length) return { x: 0, y: 0, w: 100, h: 100 };
  const left = Math.min(...list.map((b) => b.x - b.w / 2));
  const right = Math.max(...list.map((b) => b.x + b.w / 2));
  const top = Math.min(...list.map((b) => b.y - b.h / 2));
  const bottom = Math.max(...list.map((b) => b.y + b.h / 2));
  return { x: (left + right) / 2, y: (top + bottom) / 2, w: right - left + pad * 2, h: bottom - top + pad * 2 };
}

/**
 * The view of the sheet: which part of it is on show, and how far it is zoomed in.
 * @param {Box} focus the region to show
 * @param {number} scale
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function viewOf(focus, scale = 1) {
  const w = focus.w / Math.max(0.2, scale);
  const h = focus.h / Math.max(0.2, scale);
  return { x: Math.round((focus.x - w / 2) * 10) / 10, y: Math.round((focus.y - h / 2) * 10) / 10, w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 };
}
