/**
 * How a drawn figure fills its stage, from rectangles already measured on the page (split out of figure-view.js,
 * which stood over its 300-line ceiling). Pure: the view hands it the renderer's measure and the page's boxes.
 */
import { fillOf, clipBox, bandsOf } from './figure-logic.js';

const ratio = (a, b) => (b ? Math.round((a / b) * 1000) / 1000 : 0);

/**
 * @param {{ marks: number, outside: number, box: object|null }} m the renderer's measure (screen px)
 * @param {{ left: number, top: number, width: number }} s the stage's rectangle
 * @param {{ x: number, y: number, w: number, h: number }|null} lastSafe the safe rectangle, in stage px
 * @param {{ left: number, top: number, width: number, height: number }} win the figure host's rectangle
 * @param {{ text: number|null, scale: number, scrolls: boolean }} o the sheet's smallest text (its units), px per unit
 */
export function framingOf(m, s, lastSafe, win, { text, scale, scrolls }) {
  const safe = lastSafe ? { x: s.left + lastSafe.x, y: s.top + lastSafe.y, w: lastSafe.w, h: lastSafe.h } : null;
  const box = clipBox(m.box, { x: win.left, y: win.top, w: win.width, h: win.height });   // what the window shows of the sheet
  // `sheet`: the figure's own box, margins and all; `bands`: the empty share of the stage's width beside what is drawn.
  const sheet = { x: win.left, y: win.top, w: win.width, h: win.height };
  return {
    marks: m.marks, outside: m.outside, box, safe, sheet,
    text: text ? Math.round(text * scale * 10) / 10 : null,
    bands: bandsOf(box, { x: s.left, w: s.width }), scrolls, fill: fillOf(box, safe),
    fillW: box && safe ? ratio(box.w, safe.w) : 0, fillH: box && safe ? ratio(box.h, safe.h) : 0,
    sheetW: safe ? ratio(win.width, safe.w) : 0, sheetH: safe ? ratio(win.height, safe.h) : 0,
    // What is drawn against the sheet's own box, side by side: a sheet can fill the stage and still be half empty.
    inSheetW: box ? ratio(box.w, win.width) : 0, inSheetH: box ? ratio(box.h, win.height) : 0,
  };
}
