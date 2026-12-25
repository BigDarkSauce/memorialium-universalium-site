/**
 * The hall as a room: a floor, a ceiling and four walls set up as planes in one 3D rendering
 * context, with the door, the windows and the furniture built of smaller planes the same way. It is
 * drawn once from data (model/hall.js, model/room.js) and afterwards only the room's one transform
 * changes (hall/camera.js): there is no canvas, no frame loop and no texture.
 *
 * World pixels: x = east, y = down, z = south; `m.S` pixels to the metre. A wall is a box as long
 * as its stretch of the strip and as high as the hall, turned to face into the room, so everything
 * that stands against it is placed by its metre of the strip and its height. Positions and
 * transforms are set through the CSSOM, never a style attribute.
 */
import { h, s } from '../dom.js';
import { walls, door, tagTitle, DOOR_HEIGHT, DOOR_WIDTH } from '../model/hall.js';
import { furniture, wallDecor, ROOM } from '../model/room.js';
import { pressEl } from './dress.js';

const px = (v) => `${Math.round(v * 10) / 10}px`;
const ORIGIN = Object.freeze({ north: [0, 0], east: [1, 0], south: [1, 1], west: [0, 1] });

function windowSvg() {
  return s('svg', { viewBox: '0 0 100 200', preserveAspectRatio: 'none', class: 'mu-hall__window', 'aria-hidden': 'true' },
    s('path', { d: 'M2 198 V52 A48 48 0 0 1 98 52 V198 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M11 192 V54 A39 39 0 0 1 89 54 V192 Z', class: 'mu-hall__sky' }),
    s('path', { d: 'M11 150 C30 138 42 146 56 140 S80 132 89 138 V192 H11 Z', class: 'mu-hall__hills' }),
    s('path', { d: 'M11 192 V54 A39 39 0 0 1 89 54 V192 Z', class: 'mu-ink-line' }),
    s('path', { d: 'M50 15 V192 M11 54 H89 M11 100 H89 M11 146 H89 M30.5 54 V192 M69.5 54 V192 M50 54 L23 27 M50 54 L77 27 M50 54 L36 18 M50 54 L64 18', class: 'mu-ink-hair' }),
    s('path', { d: 'M44 2 L56 2 L54 14 L46 14 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M-4 192 H104 V200 H-4 Z', class: 'mu-ink-body' }));
}

function globeSvg() {
  return s('svg', { viewBox: '0 0 60 110', class: 'mu-fur__art', 'aria-hidden': 'true' },
    s('circle', { cx: 30, cy: 30, r: 22, class: 'mu-hall__sky' }),
    s('path', { d: 'M17 16 C24 20 22 30 28 32 S26 44 20 46 M36 12 C42 18 46 22 44 30 S48 40 42 46', class: 'mu-hall__hills' }),
    s('circle', { cx: 30, cy: 30, r: 22, class: 'mu-ink-line' }),
    s('path', { d: 'M30 8 V52 M8 30 H52 M30 8 C16 18 16 42 30 52 M30 8 C44 18 44 42 30 52 M11 19 C22 25 38 25 49 19 M11 41 C22 35 38 35 49 41', class: 'mu-ink-hair' }),
    s('path', { d: 'M4 30 A26 26 0 0 0 56 30', class: 'mu-ink-bold' }),
    s('path', { d: 'M30 56 V84 M30 84 L12 108 M30 84 L48 108 M30 84 V108 M8 108 H16 M44 108 H52 M26 108 H34 M22 70 H38', class: 'mu-ink-line' }));
}

function lecternSvg() {
  return s('svg', { viewBox: '0 0 60 110', class: 'mu-fur__art', 'aria-hidden': 'true' },
    s('path', { d: 'M4 32 L54 12 L57 21 L7 41 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M12 27 L32 19 L34 25 L14 33 Z M34 18 L52 11 L54 17 L36 24 Z', class: 'mu-ink-paperfill' }),
    s('path', { d: 'M26 34 H34 V92 H26 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M14 108 L24 92 H36 L46 108 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M28 40 V88 M32 40 V88 M16 29 L30 23 M38 20 L50 15', class: 'mu-ink-hair' }));
}

/** A lamp on a bracket, for a pilaster. */
function sconceSvg() {
  return s('svg', { viewBox: '0 0 60 90', class: 'mu-hall__sconce', 'aria-hidden': 'true' },
    s('circle', { cx: 30, cy: 26, r: 26, class: 'mu-hall__halo' }),
    s('path', { d: 'M30 8 C23 18 24 28 30 33 C36 28 37 18 30 8 Z', class: 'mu-hall__flame' }),
    s('path', { d: 'M17 36 H43 L38 50 H22 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M30 50 V62 C30 74 18 76 16 66 M22 84 H38 M30 62 V84', class: 'mu-ink-line' }),
    s('path', { d: 'M24 78 H36 V88 H24 Z', class: 'mu-ink-body' }));
}

function chandelierSvg() {
  return s('svg', { viewBox: '0 0 130 110', preserveAspectRatio: 'none', class: 'mu-fur__art', 'aria-hidden': 'true' },
    s('path', { d: 'M65 0 V58', class: 'mu-ink-line' }),
    s('path', { d: 'M65 12 l4 5 l-4 5 l-4 -5 Z M65 30 l4 5 l-4 5 l-4 -5 Z', class: 'mu-ink-body' }),
    s('circle', { cx: 16, cy: 62, r: 12, class: 'mu-hall__halo' }), s('circle', { cx: 65, cy: 54, r: 12, class: 'mu-hall__halo' }), s('circle', { cx: 114, cy: 62, r: 12, class: 'mu-hall__halo' }),
    s('path', { d: 'M65 58 C50 96 22 96 16 78 M65 58 C80 96 108 96 114 78 M65 58 C58 84 44 88 40 74 M65 58 C72 84 86 88 90 74', class: 'mu-ink-line' }),
    s('path', { d: 'M12 78 H20 V66 H12 Z M110 78 H118 V66 H110 Z M37 74 H43 V63 H37 Z M87 74 H93 V63 H87 Z M61 70 H69 V58 H61 Z', class: 'mu-ink-paperfill' }),
    s('path', { d: 'M16 54 C13 59 14 63 16 65 C18 63 19 59 16 54 Z M114 54 C111 59 112 63 114 65 C116 63 117 59 114 54 Z M40 52 C38 56 38 60 40 62 C42 60 42 56 40 52 Z M90 52 C88 56 88 60 90 62 C92 60 92 56 90 52 Z M65 46 C62 51 63 55 65 57 C67 55 68 51 65 46 Z', class: 'mu-hall__flame' }),
    s('path', { d: 'M65 96 l5 6 l-5 7 l-5 -7 Z', class: 'mu-ink-body' }));
}

function trestleSvg() {
  return s('svg', { viewBox: '0 0 80 74', preserveAspectRatio: 'none', class: 'mu-fur__art', 'aria-hidden': 'true' },
    s('path', { d: 'M6 0 H74 V7 H6 Z M12 7 H22 L18 68 H8 Z M58 7 H68 L72 68 H62 Z M16 40 H64 V47 H16 Z M2 68 H26 V74 H2 Z M54 68 H78 V74 H54 Z', class: 'mu-ink-body' }));
}

/** An upright plane `w` by `hgt` metres whose foot stands `base` metres up, at (x, z) from its group's origin, turned by `turn` degrees. */
function panel(cls, m, w, hgt, o = {}, ...kids) {
  const el = h(`div.mu-fur__panel${cls}`, { 'aria-hidden': 'true' }, kids);
  el.style.width = px(w * m.S);
  el.style.height = px(hgt * m.S);
  el.style.left = px((-w * m.S) / 2);
  el.style.top = px(-hgt * m.S);
  el.style.transform = `translate3d(${px((o.x ?? 0) * m.S)}, ${px(-(o.base ?? 0) * m.S)}, ${px((o.z ?? 0) * m.S)}) rotateY(${o.turn ?? 0}deg)`;
  return el;
}

/** A level plane `w` by `d` metres, `up` metres above the floor, centred on (x, z) from its group's origin. */
function slab(cls, m, w, d, up, o = {}, ...kids) {
  const el = h(`div.mu-fur__slab${cls}`, { 'aria-hidden': 'true' }, kids);
  el.style.width = px(w * m.S);
  el.style.height = px(d * m.S);
  el.style.left = px((-w * m.S) / 2);
  el.style.top = px((-d * m.S) / 2);
  el.style.transform = `translate3d(${px((o.x ?? 0) * m.S)}, ${px(-up * m.S)}, ${px((o.z ?? 0) * m.S)}) rotateX(90deg)`;
  return el;
}

/** Two crossed planes carrying the same drawing: a thing that reads as a body from every side. */
const standee = (m, art, w, hgt, o = {}) => [panel('.mu-fur__standee', m, w, hgt, o, art()), panel('.mu-fur__standee', m, w, hgt, { ...o, turn: 90 }, art())];

function group(m, piece, ...kids) {
  const g = h('div.mu-fur', { 'aria-hidden': 'true', dataset: { kind: piece.kind } }, kids);
  g.style.transform = `translate3d(${px(piece.x * m.S)}, 0px, ${px(piece.y * m.S)}) rotateY(${-piece.turn}deg)`;
  return g;
}

function pieceEl(p, m, dims) {
  // a piece is drawn along its own x; `turn` 90 lays it along the plan's y
  const long = p.turn === 90 || p.turn === 270 ? p.d : p.w;
  const deep = p.turn === 90 || p.turn === 270 ? p.w : p.d;
  if (p.kind === 'table') {
    return group(m, p,
      slab('.mu-fur__shadow', m, long + 0.5, deep + 0.5, 0.006),
      panel('.mu-fur__leg', m, deep - 0.1, p.h - 0.02, { x: -long / 2 + 0.2, turn: 90 }, trestleSvg()),
      panel('.mu-fur__leg', m, deep - 0.1, p.h - 0.02, { x: long / 2 - 0.2, turn: 90 }, trestleSvg()),
      panel('.mu-fur__apron', m, long - 0.3, 0.1, { z: deep / 2 - 0.06, base: p.h - 0.12 }),
      panel('.mu-fur__apron', m, long - 0.3, 0.1, { z: -deep / 2 + 0.06, base: p.h - 0.12 }),
      panel('.mu-fur__edge', m, long, 0.04, { z: deep / 2, base: p.h - 0.04 }),
      panel('.mu-fur__edge', m, long, 0.04, { z: -deep / 2, base: p.h - 0.04 }),
      slab('.mu-fur__top', m, long, deep, p.h),
      slab('.mu-fur__scrollopen', m, 0.78, 0.32, p.h + 0.012, { x: -0.3 }, openScrollSvg('mu-fur__art')),
      // nothing tall stands on a table: it would come between the eye and the shelves behind it
      slab('.mu-fur__sheet', m, 0.3, 0.42, p.h + 0.012, { x: 0.55, z: 0.05 }), p.papers ? slab('.mu-fur__sheet', m, 0.42, 0.3, p.h + 0.012, { x: 0.86, z: -0.16 }) : null);
  }
  if (p.kind === 'bench') {
    return group(m, p,
      panel('.mu-fur__apron', m, long - 0.16, p.h - 0.06, { x: 0, z: 0, base: 0 }),
      panel('.mu-fur__end', m, deep, p.h - 0.04, { x: -long / 2 + 0.1, turn: 90 }),
      panel('.mu-fur__end', m, deep, p.h - 0.04, { x: long / 2 - 0.1, turn: 90 }),
      slab('.mu-fur__seat', m, long, deep, p.h));
  }
  if (p.kind === 'lectern') return group(m, p, slab('.mu-fur__shadow', m, 1.1, 1.1, 0.006), standee(m, lecternSvg, p.w, p.h));
  if (p.kind === 'globe') return group(m, p, slab('.mu-fur__shadow', m, 1.2, 1.2, 0.006), standee(m, globeSvg, p.w, p.h));
  if (p.kind === 'chandelier') {
    const drop = Math.min(p.h, dims.h - 2.45);
    return group(m, p, standee(m, chandelierSvg, p.w, drop, { base: dims.h - drop }), slab('.mu-fur__glow', m, 4.2, 4.2, 0.008));
  }
  return null;
}

/** The door in the south wall: two leaves of three panels under a fanlight, in a stone surround, with a step before it. */
function doorEl(m, lastTitle, words = null) {
  const label = words ? words.doorTo(lastTitle) : lastTitle ? `The door: back to ${lastTitle}` : 'The door: to the title page';
  const node = h('button.mu-hall__door', { type: 'button', dataset: { act: 'door' }, 'aria-label': label, title: label },
    s('svg', { viewBox: '0 0 120 180', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
      s('path', { d: 'M2 180 V52 A58 50 0 0 1 118 52 V180 Z', class: 'mu-ink-body' }),
      s('path', { d: 'M54 0 H66 L64 12 H56 Z M2 60 H10 M2 84 H10 M2 108 H10 M2 132 H10 M2 156 H10 M110 60 H118 M110 84 H118 M110 108 H118 M110 132 H118 M110 156 H118', class: 'mu-ink-line' }),
      s('path', { d: 'M12 180 V54 A48 42 0 0 1 108 54 V180 Z', class: 'mu-ink-shade' }),
      s('path', { d: 'M12 60 V54 A48 42 0 0 1 108 54 V60 Z', class: 'mu-hall__sky' }),
      s('path', { d: 'M60 60 V13 M60 60 L24 26 M60 60 L96 26 M60 60 L40 16 M60 60 L80 16 M60 60 L14 44 M60 60 L106 44 M38 60 A22 20 0 0 1 82 60', class: 'mu-ink-hair' }),
      s('path', { d: 'M12 180 V54 A48 42 0 0 1 108 54 V180 M12 60 H108 M60 60 V180', class: 'mu-ink-line' }),
      s('path', { d: 'M18 68 H54 V90 H18 Z M66 68 H102 V90 H66 Z M18 96 H54 V140 H18 Z M66 96 H102 V140 H66 Z M18 146 H54 V174 H18 Z M66 146 H102 V174 H66 Z', class: 'mu-ink-body' }),
      s('path', { d: 'M22 72 H50 V86 H22 Z M70 72 H98 V86 H70 Z M22 100 H50 V136 H22 Z M70 100 H98 V136 H70 Z M22 150 H50 V170 H22 Z M70 150 H98 V170 H70 Z M12 66 H17 M12 120 H17 M12 170 H17 M103 66 H108 M103 120 H108 M103 170 H108', class: 'mu-ink-hair' }),
      s('circle', { cx: 55.5, cy: 118, r: 2.6, class: 'mu-hall__brass' }), s('circle', { cx: 64.5, cy: 118, r: 2.6, class: 'mu-hall__brass' }),
      s('path', { d: 'M55.5 122 V130 M64.5 122 V130', class: 'mu-ink-line' })),
    h('span.mu-hall__doorplate', null, lastTitle ? tagTitle(lastTitle, 22) : words?.doorTitle ?? 'Title page'));
  const step = h('span.mu-hall__doorstep', { 'aria-hidden': 'true' });
  step.style.height = px(0.5 * m.S);
  node.append(step);
  return node;
}

/** A bench against a wall: a seat that juts into the room and its front board. */
function wallBench(m, w) {
  const seat = h('span.mu-hwall__seat');
  seat.style.height = px(0.4 * m.S);
  const front = h('span.mu-hwall__benchfront');
  front.style.transform = `translateZ(${px(0.4 * m.S)})`;
  return h('div.mu-hwall__bench', { 'aria-hidden': 'true' }, seat, front);
}

const DESK = Object.freeze({ h: 0.78, depth: 0.62 });
const CABINET = Object.freeze({ h: 0.95, depth: 0.46 });

/** A box `w` by `hgt` metres placed `x`, `y` metres from its parent's top left, `z` metres towards the room. */
function part(cls, m, x, y, w, hgt, z = 0, ...kids) {
  const el = h(`span.${cls}`, { 'aria-hidden': 'true' }, kids);
  el.style.left = px(x * m.S);
  el.style.top = px(y * m.S);
  el.style.width = px(w * m.S);
  el.style.height = px(hgt * m.S);
  if (z) el.style.transform = `translateZ(${px(z * m.S)})`;
  return el;
}

/** The scroll lying open on a desk, seen from above: its sheet and its two rolls. */
function openScrollSvg(cls = 'mu-hwall__deskart') {
  return s('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', class: cls, 'aria-hidden': 'true' },
    s('rect', { x: 10, y: 6, width: 80, height: 28, class: 'mu-ink-paperfill' }),
    s('path', { d: 'M18 12 H48 M18 17 H44 M18 22 H47 M18 27 H40 M54 12 H82 M54 17 H78 M54 22 H83 M60 27 H82', class: 'mu-hall__pagelines' }),
    s('rect', { x: 2, y: 3, width: 9, height: 34, rx: 4, class: 'mu-ink-body' }), s('rect', { x: 89, y: 3, width: 9, height: 34, rx: 4, class: 'mu-ink-body' }),
    s('circle', { cx: 50, cy: 31, r: 2.4, class: 'mu-scroll__seal' }));
}

/** A reading lamp: a weighted foot, a stem and a green shade, with its halo. */
function lampSvg() {
  return s('svg', { viewBox: '0 0 50 100', class: 'mu-hwall__deskart', 'aria-hidden': 'true' },
    s('circle', { cx: 25, cy: 34, r: 24, class: 'mu-hall__halo' }),
    s('path', { d: 'M6 40 C8 22 42 22 44 40 Z', class: 'mu-hall__lampshade' }),
    s('path', { d: 'M18 40 C20 46 30 46 32 40', class: 'mu-hall__flame' }),
    s('path', { d: 'M25 26 V20 M25 46 V90', class: 'mu-ink-line' }),
    s('path', { d: 'M10 98 C12 90 38 90 40 98 Z', class: 'mu-hall__brass' }));
}

/** A framed chart for the wall over a desk or a cabinet. */
function frameSvg(seed) {
  const land = seed % 2 ? 'M18 20 C26 14 34 22 42 18 S56 26 52 34 S36 44 28 40 S12 30 18 20 Z' : 'M20 34 C22 22 34 16 46 20 S62 30 56 40 S30 46 20 34 Z';
  return s('svg', { viewBox: '0 0 80 56', preserveAspectRatio: 'none', class: 'mu-hwall__frame', 'aria-hidden': 'true' },
    s('rect', { x: 1, y: 1, width: 78, height: 54, class: 'mu-ink-body' }),
    s('rect', { x: 7, y: 7, width: 66, height: 42, class: 'mu-hall__map' }),
    s('path', { d: 'M7 21 H73 M7 35 H73 M29 7 V49 M51 7 V49', class: 'mu-hall__sea' }),
    s('path', { d: land, class: 'mu-hall__land' }),
    s('path', { d: 'M62 40 l3 -6 l3 6 l-3 -2 Z', class: 'mu-ink-line' }));
}

/** The two ends of a box standing against a wall, turned to run from the wall into the room. */
function sides(m, w, hgt, d) {
  return [0, w].map((x) => part('mu-hwall__side', m, x, 0, d, hgt));
}

/** A writing desk against a wall: its top juts into the room, an open scroll and a lamp on it, light pooled on the floor. */
function deskEl(m, w) {
  const d = DESK.depth;
  const top = part('mu-hwall__desktop', m, 0, 0, w, d, 0, openScrollSvg());
  const art = top.firstChild;
  art.style.left = '14%'; art.style.top = '30%'; art.style.width = '54%'; art.style.height = '56%';
  const lamp = part('mu-hwall__lampbox', m, w - 0.36, -0.52, 0.26, 0.52, d * 0.35, lampSvg());
  const lampSide = part('mu-hwall__lampbox', m, w - 0.36, -0.52, 0.26, 0.52, 0, lampSvg());
  lampSide.style.transform = `translateZ(${px(d * 0.35 * m.S)}) rotateY(90deg)`;
  return h('div.mu-hwall__desk', { 'aria-hidden': 'true' },
    top, sides(m, w, DESK.h, d),
    part('mu-hwall__deskfront', m, 0, 0, w, DESK.h, d),
    lamp, lampSide,
    part('mu-hwall__pool', m, -w * 0.25, DESK.h, w * 1.5, 1.4));
}

/** A low cabinet with two doors and a globe on it. */
function cabinetEl(m, w) {
  const d = CABINET.depth;
  return h('div.mu-hwall__cabinet', { 'aria-hidden': 'true' },
    part('mu-hwall__cabinettop', m, 0, 0, w, d), sides(m, w, CABINET.h, d),
    part('mu-hwall__cabinetfront', m, 0, 0, w, CABINET.h, d),
    part('mu-hwall__cabart', m, w / 2 - 0.2, -0.66, 0.4, 0.66, d * 0.5, globeSvg()));
}

/**
 * Build the room.
 * @param {{ w: number, d: number, h: number }} dims
 * @param {object[]} cases from layoutCases
 * @param {{ S: number }} m
 * @param {{ caseNode: (c: object) => HTMLElement, lastTitle: string|null }} o
 * @returns {{ nodes: HTMLElement[], pieces: object[] }} the room's parts in drawing order, and its furniture (for the plan and the walker)
 */
export function buildWorld(dims, cases, m, o) {
  const S = m.S;
  const fur = furniture(dims);
  const floor = h('div.mu-hall__floor', { 'aria-hidden': 'true' });
  floor.style.width = px(dims.w * S);
  floor.style.height = px(dims.d * S);
  const carpet = h('div.mu-hall__carpet', { dataset: { along: fur.along } }, h('span.mu-hall__carpetfield'));
  carpet.style.left = px((fur.carpet.x - fur.carpet.w / 2) * S);
  carpet.style.top = px((fur.carpet.y - fur.carpet.d / 2) * S);
  carpet.style.width = px(fur.carpet.w * S);
  carpet.style.height = px(fur.carpet.d * S);
  floor.append(carpet);
  const ceiling = h('div.mu-hall__ceiling', { 'aria-hidden': 'true' });
  ceiling.style.width = px(dims.w * S);
  ceiling.style.height = px(dims.d * S);
  ceiling.style.transform = `translate3d(0px, ${px(-dims.h * S)}, 0px) rotateX(90deg)`;

  const dr = door(dims);
  const decor = wallDecor(dims, cases);
  const wallEls = walls(dims).map((wall, i) => {
    const el = h('div.mu-hwall', { dataset: { wall: wall.name } });
    el.style.width = px(wall.length * S);
    el.style.height = px(dims.h * S);
    el.style.transform = `translate3d(${px(ORIGIN[wall.name][0] * dims.w * S)}, ${px(-dims.h * S)}, ${px(ORIGIN[wall.name][1] * dims.d * S)}) rotateY(${-90 * i}deg)`;
    const on = (node, from, top, w, hgt) => { node.style.left = px((from - wall.from) * S); node.style.top = px((dims.h - top) * S); node.style.width = px(w * S); if (hgt) node.style.height = px(hgt * S); el.append(node); return node; };
    on(h('p.mu-hall__wallname', { 'aria-hidden': 'true' }, o.words?.walls?.[wall.name] ?? `${wall.name} wall`), wall.from, dims.h - 0.1, wall.length, 0.24);
    for (const at of [wall.from, wall.to - 0.36]) {
      on(h('div.mu-hall__pilaster', { 'aria-hidden': 'true' }), at, dims.h - 0.38, 0.36, dims.h - 0.38);
      on(sconceSvg(), at + 0.03, Math.min(2.5, dims.h - 0.7), 0.3, 0.45);
    }
    for (const dcr of decor.filter((x) => x.wall === wall.name)) {
      if (dcr.kind === 'press') {
        on(pressEl(`${wall.name}|${Math.round(dcr.at * 10)}`, dcr.w, dcr.h, ROOM.caseDepth, S), dcr.at - dcr.w / 2, dcr.h, dcr.w, dcr.h);
      } else if (dcr.kind === 'window') {
        const top = Math.min(dims.h - 0.62, 3.6);
        on(windowSvg(), dcr.at - dcr.w / 2, top, dcr.w, top - 1.12);
        // the light of the window lies on the floor before it
        const shaft = on(h('div.mu-hwall__shaft', { 'aria-hidden': 'true' }), dcr.at - dcr.w * 0.9, 0, dcr.w * 1.8, Math.min(3.4, (wall.name === 'north' || wall.name === 'south' ? dims.d : dims.w) / 2 - 0.6));
        shaft.style.top = '100%';
      } else if (dcr.kind === 'desk') {
        on(deskEl(m, dcr.w), dcr.at - dcr.w / 2, DESK.h, dcr.w, DESK.h);
        on(frameSvg(Math.round(dcr.at)), dcr.at - 0.5, Math.min(dims.h - 0.7, 2.45), 1, 0.7);
      } else if (dcr.kind === 'cabinet') {
        on(cabinetEl(m, dcr.w), dcr.at - dcr.w / 2, CABINET.h, dcr.w, CABINET.h);
        on(frameSvg(Math.round(dcr.at) + 1), dcr.at - 0.36, Math.min(dims.h - 0.7, 2.5), 0.72, 0.52);
      } else on(wallBench(m, dcr.w), dcr.at - dcr.w / 2, 0.45, dcr.w, 0.45);
    }
    if (dr.at >= wall.from && dr.at < wall.to) on(doorEl(m, o.lastTitle, o.words), dr.at - (DOOR_WIDTH + 0.4) / 2, DOOR_HEIGHT + 0.12, DOOR_WIDTH + 0.4, DOOR_HEIGHT + 0.12);
    for (const c of cases.filter((x) => !x.homeless && x.wall === wall.name)) on(o.caseNode(c), c.x0, c.height, c.width, c.height);
    return el;
  });
  const pieces = fur.pieces.map((p) => pieceEl(p, m, dims)).filter(Boolean);
  return { nodes: [floor, ceiling, ...wallEls, ...pieces], pieces: fur.pieces };
}
