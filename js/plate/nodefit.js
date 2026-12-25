// Room for names. js/core/layout decides where nodes sit and shrinks their boxes when a graph has
// many ranks; it knows nothing about type. A plate never sets a name smaller than labels.TYPE, so
// a box that is too small for its name at that size is grown about its own centre: wider until its
// longest word fits, taller until its lines fit, wider again if that saves a line. A box only
// grows into room that is really free: two boxes keep an arrow's length between them side by
// side and a clear gap above and below, and no box leaves the figure.
// An oval is not a box: it is narrow where it is high. A name in an oval must lie inside the box
// inscribed in the ellipse, and the ovals of one figure set their names at one size, the largest
// at which every one of them does. Pure; runs under node --test.

import { wrapAll, widestWord, measure, TYPE, LINE } from './labels.js';

/** Clear space kept between two grown boxes, to the figure's edge, and the size of one growth step. */
const GAP = Object.freeze({ x: 22, y: 20, edge: 6, step: 2 });
const PAD = Object.freeze({ x: 14, y: 12 });
const ROOMY = Object.freeze({ x: 30, y: 26, edge: 6, step: 2 });
const ROUNDS = 160;
const CALM_LINES = 2;
const WIDER_BY = 120; // the most a box is widened to save a line of its name

/**
 * Every node carries a picture of what it names (js/plate/picture.js), in a square at the left of
 * its box. The name comes first: a box is sized for its name beside the smallest picture
 * (`least`), grown towards `want` tall wherever the figure has the room, and the picture then takes
 * all the room the name leaves it (the box's `pic`), up to `max` and half the box's width.
 */
export const PICTURE = Object.freeze({ max: 96, want: 100, least: 24, fair: 38, share: 0.5, pad: 5, inset: 5, gap: 2, gain: 10 });
/** Width the picture takes beside the name, clear space included; nothing when it stands over the name. */
export const pictureSide = (n, box) => (box.stack ? 0 : Math.max(0, Math.min(box.h - 8, PICTURE.max, box.w * PICTURE.share, box.pic ?? PICTURE.least)) + PICTURE.pad);
/** Height the picture takes over the name when the two are stacked (box.stack); nothing otherwise. */
export const pictureRise = (box) => (box.stack ? box.pic + PICTURE.gap : 0);
/** The square a node's picture is drawn in: at the left of the box, or centred over the name. */
export function pictureBox(n, box, insetLeft = 0) {
  if (box.stack) return { x: box.x + insetLeft / 2, y: box.y - box.h / 2 + PICTURE.inset + box.pic / 2, w: box.pic, h: box.pic };
  const side = pictureSide(n, box) - PICTURE.pad;
  return { x: box.x - box.w / 2 + PICTURE.inset + insetLeft + side / 2, y: box.y, w: side, h: side };
}
const glyphSide = pictureSide;

/** A quantity's bar under its name: the room it takes, its thickness, how far it stands off the foot of the box. */
export const METER = Object.freeze({ room: 10, h: 5, foot: 9 });

const faceOf = (style) => (style.face === 'italic' ? 'serif' : 'sans');
// a name is set as large as its box allows: the smallest type only in the narrowest boxes
const SIZES = Object.freeze([14.5, 13.5, TYPE]);
const sizeOf = (box) => (box.w >= 132 ? SIZES[0] : box.w >= 96 ? SIZES[1] : TYPE);
const insideOf = (n, box, style) => (style.insetLeft ?? 0) + (style.insetRight ?? 0) + glyphSide(n, box);
const roomIn = (n, box, style) => box.w - PAD.x - insideOf(n, box, style);
const widthOf = (lines, size, face) => Math.max(0, ...lines.map((line) => measure(line, size, face)));

// ------------------------------------------------------------------ ovals

/** Kept clear between a name and the curve of its ellipse: across (both sides together), and above and below (each). */
const OVAL = Object.freeze({ x: 16, y: 7, rows: 4, tall: 0.7 });

/**
 * What a block of `rows` lines of a name stands tall in an oval, value line included. The block is
 * centred on the node (graphplate.nodeText), so its corners are its widest and highest points.
 */
const blockIn = (rows, size, style) => (rows - 1 + (style.sub ? 1 : 0)) * size * LINE + size;

/**
 * The width a block `tall` units high may take inside an oval: the width of the box inscribed in
 * the ellipse at that height, less the clear space. An ellipse is narrow where it is high, so a
 * name of three lines has far less room across than a name of one. 0 when the block does not fit.
 * @param {{ w: number, h: number }} box the oval's own box
 * @param {number} tall height of the block of text
 * @returns {number}
 */
export function ovalRoom(box, tall) {
  const up = (tall + 2 * OVAL.y) / box.h;
  return up >= 1 ? 0 : Math.max(0, box.w * Math.sqrt(1 - up * up) - OVAL.x);
}

/** The narrowest setting of a name in at most `rows` lines, or null when it has more unbreakable parts than that. */
function setIn(label, rows, size, face) {
  for (let width = widestWord(label, size, face), i = 0; i < 120; i += 1, width += 4) {
    const lines = wrapAll(label, width, size, face);
    if (lines.length <= rows) return { lines, width: widthOf(lines, size, face) };
  }
  return null;
}

/**
 * A name in an oval at one size: in the fewest lines for which the whole block, corners included,
 * lies inside the curve. When it does not fit, `height` says how tall the oval would have to be
 * for the setting that asks least, so that legibleBoxes can make it so.
 */
function ovalAt(n, box, style, size) {
  const face = faceOf(style);
  const label = n.label ?? n.id;
  const inside = insideOf(n, box, style);
  const widest = widestWord(label, size, face);
  for (let rows = 1; rows <= OVAL.rows; rows += 1) {
    const room = ovalRoom(box, blockIn(rows, size, style)) - inside;
    if (room < widest) continue;
    const lines = wrapAll(label, room, size, face);
    if (lines.length <= rows) return { size, face, room, lines, widest, height: box.h, fits: true };
  }
  let best = null;
  for (let rows = 1; rows <= OVAL.rows; rows += 1) {
    const set = setIn(label, rows, size, face);
    if (!set) continue;
    const across = (set.width + OVAL.x + inside) / box.w;
    if (across >= 0.98) continue;
    const height = (blockIn(set.lines.length, size, style) + 2 * OVAL.y) / Math.sqrt(1 - across * across) + 0.5;
    if (best === null || height < best.height) best = { size, face, room: set.width, lines: set.lines, widest, height, fits: false };
  }
  // an oval too narrow for any setting is treated as a box of its width, and asks to be wider
  const room = Math.max(24, roomIn(n, box, style) - box.w * 0.16);
  const lines = wrapAll(label, room, size, face);
  return best ?? { size, face, room, lines, widest: Math.max(widest, room + 1), height: box.h * 2, fits: false };
}

/** A name in an oval: at the size the figure has settled on, or else at the largest that fits. */
function ovalName(n, box, style) {
  const sizes = style.maxSize ? [style.maxSize] : SIZES;
  for (const size of sizes) { const fit = ovalAt(n, box, style, size); if (fit.fits) return fit; }
  return ovalAt(n, box, style, sizes[sizes.length - 1]);
}

// ------------------------------------------------------------------ every node

/**
 * A node's name set in its box: the type size, the face, the width the text may use, and the name
 * wrapped into as many lines as it needs (never shortened).
 * @param {{ id: string, label?: string, glyph?: string }} n
 * @param {{ w: number, h: number }} box
 * @param {{ shape?: string, face?: string, sub?: string|null, insetLeft?: number, insetRight?: number, maxSize?: number }} style
 *   maxSize: for an oval, the one size the ovals of its figure are set at
 * @returns {{ size: number, face: string, room: number, lines: string[], widest: number, height: number }}
 *   widest: width of the longest word; height: what the box must be tall to hold the lines
 */
export function nameOf(n, box, style) {
  if (style.shape === 'ellipse') return ovalName(n, box, style);
  const [size, face] = [sizeOf(box), faceOf(style)];
  let room = Math.max(24, roomIn(n, box, style));
  const label = n.label ?? n.id;
  let lines = wrapAll(label, room, size, face);
  // a rounded box is narrower at its top and bottom rows than across its middle: a name of several
  // lines keeps its first and last line inside the curve of the corners, not only inside the box
  const cut = cornerIn(box, style, lines.length * size * LINE);
  if (cut > 0.5) { room = Math.max(24, room - 2 * cut); lines = wrapAll(label, room, size, face); }
  return { size, face, room, lines, widest: widestWord(label, size, face), height: lines.length * size * LINE + PAD.y + (style.sub ? TYPE * 1.05 : 0) + (style.meter ? METER.room : 0) + pictureRise(box) };
}

const isOval = (style) => style.shape === 'ellipse';

/**
 * How far the curve of a rounded box's corners reaches in, at the top and bottom of a block of text
 * `tall` units high centred in the box (0 for a square-cornered box or a block that stays in the
 * straight part of the sides).
 * @param {{ w: number, h: number }} box @param {{ shape?: string, r?: number }} style @param {number} tall
 * @returns {number}
 */
export function cornerIn(box, style, tall) {
  if (style.shape === 'rect' || style.shape === 'lozenge') return 0;
  const r = Math.min(box.h / 2, box.w / 2, style.r ?? box.h / 2.4);
  const reach = tall / 2 + 3 - (box.h / 2 - r);
  return reach <= 0 ? 0 : r - Math.sqrt(Math.max(0, r * r - Math.min(reach, r) ** 2));
}
const sidesOf = (b) => [b.x - b.w / 2, b.y - b.h / 2, b.x + b.w / 2, b.y + b.h / 2];
const gapsOf = (a, b) => [Math.abs(a.x - b.x) - (a.w + b.w) / 2, Math.abs(a.y - b.y) - (a.h + b.h) / 2];

/** Grow every box that needs it into the room that is free, for one set of styles. */
function settle(inst, lay, styles, area) {
  const was = lay.nodes;
  const boxes = Object.fromEntries(inst.nodes.map((n) => [n.id, { x: was[n.id].x, y: was[n.id].y, w: was[n.id].w, h: was[n.id].h }]));
  // A grown box is free when it stays in the figure (or no further out than the layout put it)
  // and keeps its distance from every other box (or no less than the layout gave the pair).
  const free = (id, box, gap = GAP) => {
    const [l, t, r, b] = sidesOf(box);
    const [l0, t0, r0, b0] = sidesOf(was[id]);
    if (l < Math.min(GAP.edge, l0) || t < Math.min(GAP.edge, t0) || r > Math.max(area.w - GAP.edge, r0) || b > Math.max(area.h - GAP.edge, b0)) return false;
    return inst.nodes.every((m) => {
      if (m.id === id) return true;
      const [gx, gy] = gapsOf(box, boxes[m.id]);
      const [gx0, gy0] = gapsOf(was[id], was[m.id]);
      return gx >= Math.min(gap.x, Math.max(0, gx0)) || gy >= Math.min(gap.y, Math.max(0, gy0));
    });
  };
  const fit = (n) => nameOf(n, boxes[n.id], styles.get(n.id));
  const tooNarrow = (n) => { const f = fit(n); return f.widest > f.room + 0.01; };
  const tooShort = (n) => fit(n).height > boxes[n.id].h + 0.01;
  // everyone who still needs room takes one step per round, so neighbours share what there is
  const grow = (key, needs) => {
    for (let round = 0, moved = true; round < ROUNDS && moved; round += 1) {
      moved = false;
      for (const n of inst.nodes) {
        if (!needs(n)) continue;
        const next = { ...boxes[n.id], [key]: boxes[n.id][key] + GAP.step };
        if (free(n.id, next)) { boxes[n.id] = next; moved = true; }
      }
    }
  };
  // Widen a box, as far as it is free, until `done`; if it never is, the box stays as it was.
  const widen = (n, done) => {
    const kept = boxes[n.id];
    for (let more = GAP.step; more <= WIDER_BY && !done(n); more += GAP.step) {
      const next = { ...kept, w: kept.w + more };
      if (!free(n.id, next)) break;
      boxes[n.id] = next;
    }
    if (!done(n)) boxes[n.id] = kept;
  };
  grow('w', tooNarrow);
  // a name reads best on one or two lines: a third is traded for width where the width is free
  for (const n of inst.nodes) if (fit(n).lines.length > CALM_LINES) widen(n, (m) => fit(m).lines.length <= CALM_LINES);
  grow('h', tooShort);
  // a name that still does not fit takes width instead, if that is enough to hold it
  for (const n of inst.nodes) if (tooShort(n)) widen(n, (m) => !tooShort(m));
  grow('h', tooShort);
  // room for the picture: first a fair size wherever the ordinary gaps allow it (a picture of 24 units is
  // about 22 pixels on a laptop, too small to tell a person from a document); then a box grows taller
  // and wider together (so its name keeps its room) until its picture is a comfortable size, wherever
  // that room is free (a tag, a handle or a loop may stand over a box, so this growth keeps a wider berth)
  for (let round = 0, moved = true; round < ROUNDS && moved; round += 1) {
    moved = false;
    for (const n of inst.nodes) {
      const b = boxes[n.id];
      if (b.h >= PICTURE.fair + 8) continue;
      const next = { ...b, w: b.w + GAP.step, h: b.h + GAP.step };
      if (free(n.id, next)) { boxes[n.id] = next; moved = true; }
    }
  }
  for (const more of [{ w: GAP.step, h: GAP.step }, { w: 0, h: GAP.step }]) {
    for (let round = 0, moved = true; round < ROUNDS && moved; round += 1) {
      moved = false;
      for (const n of inst.nodes) {
        const b = boxes[n.id];
        if (b.h >= PICTURE.want || (more.w === 0 && b.h >= b.w * 0.8)) continue;
        const next = { ...b, w: b.w + more.w, h: b.h + more.h };
        if (free(n.id, next, ROOMY)) { boxes[n.id] = next; moved = true; }
      }
    }
  }
  grow('w', tooNarrow);
  grow('h', tooShort);
  // the picture takes what the name leaves: the largest square beside which the name still stands
  // whole, on no more lines than a calm name has (or than it already needed)
  // and it stands over the name instead of beside it where that makes it clearly larger (a tall box)
  const choose = (n, b, calm) => {
    const best = (stack, from) => {
      const whole = (pic) => { boxes[n.id] = { ...b, pic, stack }; const f = fit(n); return f.widest <= f.room + 0.01 && f.height <= b.h + 0.01 && f.lines.length <= calm; };
      let pic = from;
      while (pic > PICTURE.least && !whole(pic)) pic -= 2;
      return pic > PICTURE.least || whole(pic) ? pic : 0;
    };
    const beside = Math.max(PICTURE.least, best(false, Math.min(PICTURE.max, b.h - 8)));
    const over = isOval(styles.get(n.id)) ? 0 : best(true, Math.floor(Math.min(PICTURE.max, b.h - 2 * PICTURE.inset, b.w - 2 * PAD.x)));
    boxes[n.id] = b;
    return over >= beside + PICTURE.gain ? { pic: over, stack: true } : { pic: beside, stack: false };
  };
  for (const n of inst.nodes) {
    const calm = Math.max(CALM_LINES, fit(n).lines.length);
    let b = boxes[n.id];
    let choice = choose(n, b, calm);
    // a picture too small to be told apart (a person and a document look alike at 24 units) takes a
    // third line of the name, and the height that line needs, wherever that height is free
    if (choice.pic < PICTURE.fair && !isOval(styles.get(n.id))) {
      let tall = b;
      for (let k = 0; k < 24; k += 1) {
        const next = { ...tall, h: tall.h + GAP.step };
        if (!free(n.id, next)) break;
        tall = next;
        if (choose(n, tall, calm + 1).pic >= PICTURE.fair) break;
      }
      const more = choose(n, tall, calm + 1);
      if (more.pic >= choice.pic + 6) { b = tall; choice = more; }
    }
    boxes[n.id] = { ...b, pic: choice.pic, stack: choice.stack };
  }
  return boxes;
}

const sizedAt = (styles, size) => new Map([...styles].map(([id, style]) => [id, isOval(style) ? { ...style, maxSize: size } : style]));

/**
 * Boxes for every node, large enough for its name at a readable size wherever the layout left room.
 * A figure of ovals is settled at the largest type for which every name comes to lie inside its
 * curve without any oval growing taller than seven tenths of its width (an oval, not an egg); at
 * the smallest type the ovals take whatever room there is.
 * @param {{ nodes: object[] }} inst
 * @param {{ nodes: Record<string, { x: number, y: number, w: number, h: number }> }} lay from js/core/layout
 * @param {Map<string, object>} styles node style by id (shape, insets, sub, face)
 * @param {{ w: number, h: number }} area the figure
 * @returns {Record<string, { x: number, y: number, w: number, h: number }>} same centres as the layout
 */
export function legibleBoxes(inst, lay, styles, area) {
  const ovals = inst.nodes.filter((n) => isOval(styles.get(n.id)));
  if (ovals.length === 0) return settle(inst, lay, styles, area);
  for (const size of SIZES) {
    const sized = sizedAt(styles, size);
    const boxes = settle(inst, lay, sized, area);
    const good = ovals.every((n) => ovalAt(n, boxes[n.id], sized.get(n.id), size).fits && boxes[n.id].h <= Math.max(lay.nodes[n.id].h, boxes[n.id].w * OVAL.tall));
    if (good || size === TYPE) return boxes;
  }
  return settle(inst, lay, styles, area);
}

/**
 * The one type size for the names of all ovals of a figure: the largest at which every one of
 * them lies inside its curve. Names of one kind set in two sizes read as two kinds of thing.
 * @param {{ nodes: object[] }} inst
 * @param {Record<string, { w: number, h: number }>} boxes from legibleBoxes
 * @param {Map<string, object>} styles
 * @returns {number|undefined} undefined when the figure has no ovals
 */
export function commonSize(inst, boxes, styles) {
  const ovals = inst.nodes.filter((n) => isOval(styles.get(n.id)));
  if (ovals.length === 0) return undefined;
  return SIZES.find((size) => ovals.every((n) => ovalAt(n, boxes[n.id], styles.get(n.id), size).fits)) ?? TYPE;
}

/**
 * Move an edge's ends onto the grown boxes. An end keeps its place on its box's outline: a point
 * on a side stays on that side, a point on a curved outline stays on the curve.
 * @param {{ points: number[][], kind: string }} route from js/core/layout
 * @param {{ from: string, to: string }} e
 * @param {{ nodes: Record<string, object> }} lay
 * @param {Record<string, object>} boxes from legibleBoxes
 * @returns {{ points: number[][], kind: string }}
 */
export function reclip(route, e, lay, boxes) {
  const moved = (p, id) => {
    const [was, now] = [lay.nodes[id], boxes[id]];
    return [now.x + (p[0] - was.x) * (now.w / was.w), now.y + (p[1] - was.y) * (now.h / was.h)];
  };
  const pts = route.points.map((p) => [p[0], p[1]]);
  if (route.kind === 'self') {
    // a loop keeps its shape and rides up with the side it stands on
    const foot = moved(pts[0], e.from);
    const [dx, dy] = [foot[0] - pts[0][0], foot[1] - pts[0][1]];
    return { ...route, points: pts.map((p) => [p[0] + dx, p[1] + dy]) };
  }
  pts[0] = moved(pts[0], e.from);
  pts[pts.length - 1] = moved(pts[pts.length - 1], e.to);
  return { ...route, points: pts };
}
