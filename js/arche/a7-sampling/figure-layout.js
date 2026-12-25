/**
 * Pattern A7, drawing, part 1: the sheets and the fitting rules. Pure.
 *
 *   sheetOf(compact, both)           where everything goes. Two sheets (wide, compact), each in two arrangements:
 *                                    the population alone (`both` false), or the population over the pile of means.
 *   fitDots(values, axis, box, opts) the bin step, dot radius, rise and dots abreast that let a pile stand in its box
 *   pileOf(items, axis, box, opts)   the fit, and where each item rests
 *   barsOf(values, axis, box, step)  the same values as bars, one per bin, where dots would be too small to read
 *   latticeOf(values)                the finest step the values are written in (1, 0.1, 0.01 or 0.001)
 *   placeLabels(labels, obstacles, sheet)  moves a label up or down until it sits on no other
 *
 * The bin rule (fitDots): a bin is a whole number of lattice steps wide, where the lattice is the finest
 * difference two values can have (a mean of n whole minutes moves in steps of 1/n), and an odd number of
 * them, so no possible value lies on a bin's edge. Every bin then holds the same number of possible values,
 * and no column is tall only because its bin caught more of them. A bin wide enough for two dots holds its
 * dots two abreast: a row of a column is then that many values, and the column is that much lower.
 *
 * The compact sheet is drawn for a phone's stage, which is wider than it is tall once the card has its share
 * (about 374 by 205 to 260 px): one sheet unit is about one pixel there, so its text is 12 units and no dot
 * is under 2.5 units in radius. Where 200 members cannot be dots of that size, they are bars, and a caption says so.
 */
import { boxOf } from '../../core/fig/index.js';

const WIDE = Object.freeze({
  size: { w: 1000, h: 724 }, text: 13, small: 12, margin: 6, tick: 10, handle: 14, tickSize: 12,
  // The upper axis is drawn at this base on every arrangement; its group is moved down to where the arrangement wants it.
  popBase: 228,
  solo: Object.freeze({
    // Alone on the sheet the population takes most of it: columns one dot wide, as tall as the box allows
    // (fix round 2: at 330 high the dots stood two abreast and left more than half the sheet empty).
    title: { x: 80, y: 84 }, pop: { x: 80, y: 104, w: 840, h: 446 }, popDots: { rMax: 10, rMin: 3 },
    // The lane's words stand over its right end: under it, in the foot corner, the room keeps its run controls.
    lane: { x: 80, y: 612, w: 840, h: 44 }, laneLabelDy: -52,
  }),
  both: Object.freeze({
    title: { x: 80, y: 22 }, muLabelY: 42,
    // Low enough that the size's words, drawn above the handle, stay inside the sheet's top edge.
    control: { x: 690, y: 16, w: 210, h: 26 },
    pop: { x: 80, y: 52, w: 840, h: 176 }, popDots: { rMax: 5, rMin: 3 },
    sigmaY: 262, sigmaLabelDy: 18,
    lane: { x: 80, y: 308, w: 840, h: 26 }, laneLabelDy: 16, intervalY: 300,
    pile: { x: 80, y: 372, w: 840, h: 228 }, pileDots: { rMax: 5, rMin: 2.5 }, pileLabelY: 364, head: 22,
    rangeY: 686, measuredY: 636, ruleY: 672, bracketLabelDy: 18, bandLabelY: 712,
    formula: { x: 690, y: 392, w: 220, h: 86 }, workedY: 506, legendY: 526, legendStep: 20,
    fall: 40,
  }),
});

const COMPACT = Object.freeze({
  size: { w: 376, h: 236 }, text: 12, small: 12, margin: 3, tick: 30, handle: 22, tickSize: 12,
  popBase: 170,
  solo: Object.freeze({
    title: { x: 16, y: 12 }, pop: { x: 16, y: 20, w: 344, h: 150 }, popDots: { rMax: 4, rMin: 2.5 },
    // The sample size is written in the row between the ticks and the sample's dots, clear of both.
    lane: { x: 16, y: 200, w: 344, h: 22 }, laneLabelDy: -12,
  }),
  both: Object.freeze({
    // Rows of words are 18 units apart or more, so no two touch: 12 (title), 58 (one of: the population's
    // spread, the sample's dots, the population mean), 78 (the pile's name), 196 (ticks), 214 and 232 (brackets).
    title: { x: 16, y: 12 }, muLabelY: null, rowY: 58,
    // The n control is a touch target here: a handle 44 units across (a phone draws a unit as about a pixel),
    // whole on the sheet at both ends of its line, with its words to the left of the line.
    control: { x: 178, y: 1, w: 162, h: 26 }, controlLabel: { x: 16, y: 31 },
    // The population above a pile is a strip of bars: 200 dots of a readable size do not fit 24 units.
    strip: { x: 16, y: 16, w: 344, h: 24 },
    sigmaY: 54, sigmaLabelDy: 0,
    // A sample shown with its interval takes the strip's place: the bracket at 30 with its words, the dots under it.
    lane: { x: 16, y: 44, w: 344, h: 18 }, laneLabelDy: 0, intervalY: 30, intervalLabelY: 34,
    pile: { x: 16, y: 82, w: 344, h: 94 }, pileDots: { rMax: 4, rMin: 2.5 }, pileLabelY: 78, head: 2,
    rangeY: null, measuredY: 210, ruleY: 228, bracketLabelDy: 0, bandLabelY: null,
    formula: { x: 262, y: 84, w: 98, h: 44 }, workedY: 142, legendY: 160, legendStep: 18,
    fall: 30,
  }),
});

/**
 * The sheet for one picture: the constants of the sheet with those of the arrangement laid over them.
 * @param {boolean} compact @param {boolean} both whether the pile of means is on the sheet under the population
 */
export function sheetOf(compact, both) {
  const S = compact ? COMPACT : WIDE;
  const { solo, both: two, ...common } = S;
  return { ...common, compact, both, ...(both ? two : solo) };
}
export const SHEET_SIZES = Object.freeze({ wide: WIDE.size, compact: COMPACT.size });

const round = (n) => Math.round(n * 100) / 100 + 0;

/** The finest step the values are written in: 1 for whole numbers, 0.1, 0.01 or 0.001. */
export function latticeOf(values) {
  for (const step of [1, 0.1, 0.01]) if (values.every((v) => Math.abs(v / step - Math.round(v / step)) < 1e-6)) return step;
  return 0.001;
}

const SQUEEZE = 0.3;    // the least rise between two rows of a column, as a share of the dot's width

/**
 * The bin step, the dot radius, the rise and the dots abreast for `values` on `axis` in `box`: the largest dot
 * from rMax down to rMin whose tallest column stands inside the box. When even the smallest does not fit, the
 * rows of a column overlap (never below 30% of a dot: such a column reads as a bar) unless `squeeze` is false;
 * a pile that still does not fit is refused.
 * @param {number[]} values @param {{ min: number, max: number }} axis @param {{ x, y, w, h }} box
 * @param {{ rMax: number, rMin: number, lattice: number, squeeze?: boolean }} opts lattice: the finest difference two values can have
 * @returns {{ step: number, r: number, pitch: number, across: number, tallest: number }} tallest: rows of the tallest column
 * @throws {RangeError} when the pile cannot stand in the box
 */
export function fitDots(values, axis, box, { rMax, rMin, lattice, squeeze = true, minStep = 0 }) {
  const unit = box.w / (axis.max - axis.min);
  let last = null;
  for (let r = rMax; r >= rMin - 1e-9; r -= 0.25) {
    const pitch = 2 * r + 1;
    let k = Math.max(1, Math.round(pitch / unit / lattice), Math.ceil(minStep / lattice - 1e-9));
    if (k * lattice * unit < pitch - 0.5) k += 1;
    if (k % 2 === 0) k += 1;      // an odd number of steps: no possible value lies on the edge between two bins
    const step = k * lattice;
    // As many abreast as stand in the bin without touching (half a unit between two dots is enough).
    const across = Math.max(1, Math.floor((step * unit) / (2 * r + 0.5)));
    const height = new Map(); let most = 0;
    for (const v of values) { const bin = Math.round((v - axis.min) / step); const h = (height.get(bin) ?? 0) + 1; height.set(bin, h); if (h > most) most = h; }
    const tallest = Math.ceil(most / across);
    last = { step, r: round(r), pitch, across, tallest };
    if (tallest === 0 || (tallest - 1) * pitch + 2 * r + 1 <= box.h) return last;
  }
  const squeezed = Math.floor(((box.h - 2 * last.r - 1) / Math.max(1, last.tallest - 1)) * 100) / 100;
  if (!squeeze || squeezed < SQUEEZE * 2 * last.r) throw new RangeError(`a7 figure: a column of ${last.tallest} rows of dots does not fit a box ${box.h} high`);
  return { ...last, pitch: squeezed };
}

/**
 * Where each of `items` ({ id, value }) rests under a fit: the middle of its bin, `across` abreast, stacked in the order given.
 * @returns {Record<string, { x: number, y: number, bin: number, row: number }>}
 */
export function stackOf(items, axis, box, fit) {
  const unit = box.w / (axis.max - axis.min); const base = box.y + box.h;
  const across = fit.across ?? 1;
  // Dots abreast share their bin evenly, so a plot of wide bins is an even field of dots, not pairs with gaps.
  const abreast = (fit.step * unit) / across;
  const height = new Map(); const places = {};
  for (const it of items) {
    const bin = Math.round((it.value - axis.min) / fit.step);
    const k = height.get(bin) ?? 0; height.set(bin, k + 1);
    const row = Math.floor(k / across); const col = k % across;
    places[it.id] = { x: round(box.x + bin * fit.step * unit + (col - (across - 1) / 2) * abreast), y: round(base - fit.r - 1 - row * fit.pitch), bin, row };
  }
  return places;
}

/** Where each of `items` ({ id, value }) rests, with the fit that put it there. */
export function pileOf(items, axis, box, opts) {
  const fit = fitDots(items.map((v) => v.value), axis, box, opts);
  return { fit, places: stackOf(items, axis, box, fit) };
}

/**
 * The values as bars: one per bin of `step` (in the axis's unit), as high as the bin's share of the fullest bin.
 * @returns {{ bin: number, count: number, x: number, y: number, y2: number, width: number, d: string }[]} left to right; `d` is the bar's outline, open at its foot
 */
export function barsOf(values, axis, box, step) {
  const unit = box.w / (axis.max - axis.min); const base = box.y + box.h;
  const count = new Map();
  for (const v of values) { const bin = Math.round((v - axis.min) / step); count.set(bin, (count.get(bin) ?? 0) + 1); }
  const most = Math.max(1, ...count.values());
  return [...count.entries()].sort((a, b) => a[0] - b[0]).map(([bin, c]) => ({
    bin, count: c, x: round(box.x + bin * step * unit), y: round(base - Math.max(2, (c / most) * box.h)), y2: base, width: round(Math.max(2, step * unit - 1.5)),
  })).map((b) => ({ ...b, d: `M${round(b.x - b.width / 2)} ${b.y2}L${round(b.x - b.width / 2)} ${b.y}L${round(b.x + b.width / 2)} ${b.y}L${round(b.x + b.width / 2)} ${b.y2}` }));
}

const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const PAD = 2;
const padded = (b) => ({ x: b.x - PAD, y: b.y - PAD, w: b.w + 2 * PAD, h: b.h + 2 * PAD });
/** The box a browser gives a line of text: taller than the type size, by its ascent and descent. */
const textBox = (o) => { const b = boxOf(o); return b && { x: b.x, y: b.y - b.h * 0.2, w: b.w, h: b.h * 1.33 }; };

/**
 * A slip of paper under each label, drawn after the guides and curves and before the words: on the phone's sheet
 * the pile's words stand where the rule's bell and the true mean's guide rise, which ran through them (X13).
 * @param {object[]} labels placed text objects @returns {object[]} paper paths, `<id>.back`
 */
export function slipsOf(labels) {
  return labels.map((l) => {
    const b = textBox(l);
    if (!b) return null;
    const x0 = Math.round(b.x - 2); const x1 = Math.round(b.x + b.w + 2); const y0 = Math.round(b.y); const y1 = Math.round(b.y + b.h);
    return { id: `${l.id}.back`, kind: 'path', d: `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 };
  }).filter(Boolean);
}

/**
 * Keep every label on the sheet and off every other label. Labels are text objects in the order of their
 * claim to their place; a later one that would sit on an earlier one, or on an obstacle (a text that cannot
 * move), is moved by whole lines, first in its own direction (`nudge`: -1 up, 1 down), then the other way.
 * @returns {object[]} the labels, moved where needed (the `nudge` hint removed)
 * @throws {RangeError} when a label is wider than the sheet, or finds no free place within four lines
 */
export function placeLabels(labels, obstacles, sheet) {
  const taken = obstacles.map((o) => textBox(o)).filter(Boolean);
  const { w, h } = sheet.size; const m = sheet.margin;
  return labels.map(({ nudge = 1, ...label }) => {
    const box = boxOf(label);
    if (box.w > w - 2 * m) throw new RangeError(`a7 figure: the label "${label.id}" is wider than the sheet (${Math.round(box.w)} of ${w - 2 * m})`);
    let x = label.x;
    if (box.x < m) x += m - box.x; else if (box.x + box.w > w - m) x -= box.x + box.w - (w - m);
    const line = Math.ceil((label.size ?? 14) * 1.33) + PAD + 1;
    for (const k of [0, 1, 2, 3, 4, -1, -2, -3, -4]) {
      const moved = { ...label, x: round(x), y: round(label.y + k * nudge * line) };
      const b = textBox(moved);
      if (b.y < -0.5 || b.y + b.h > h + 0.5) continue;
      if (taken.some((t) => overlap(padded(b), t))) continue;
      taken.push(b);
      return moved;
    }
    throw new RangeError(`a7 figure: the label "${label.id}" finds no free place`);
  });
}
