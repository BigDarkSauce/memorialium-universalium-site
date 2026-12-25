/**
 * Figure type timeline: dated events on one axis, the relations between them as arcs, and the sources
 * the events rest on as cards below. Copied from the dot-plot exemplar (read js/figure/dot-plot/FORM.md,
 * then this folder's FORM.md). Pure. The layout of names is in layout.js.
 *
 *   data = { min, max, ticks: [years], events, relations, sources, columns?, lives?, rows? }
 *     event    = { id, from, to, label, ink?, focus?, dim?, spare?, pin? }   years as numbers; from === to is a point
 *     relation = { id, from, to, kind: 'causes' | 'before' | 'leads-to', dim? }   between two event ids
 *     source   = { id, label, kind: 'primary' | 'secondary', at, focus?, dim? }    `at`: the year it was made
 *   box  = { x, y, w, h }      labels above the axis, arcs and cards below it
 *
 *   scaleOf(data, box)          -> { toX(year), toYear(x), base, min, max }
 *   placesOf(data, box)         -> { x, lane, labels: {id: {x,y,w,h,lines}}, cards, columns, lives, rows, dropped, leads }
 *   objectsOf(data, box, opts)  -> objects     opts = { id, size }
 *
 * Labels are packed into lanes so that no two collide and no lead passes through a label (layout.js; the tests
 * check both), and an event's id is its mark's id, so the same event keeps its mark from picture to picture.
 */
import { ID, LABEL_SIZE, LANE_GAP, PIC_BAND, round, labelWidth, linesOf, lineStep, leadOf, crossesBox, pack, eventPlaces } from './layout.js';
import { relationParts, pointsOfPath } from '../_core/instruments/ends.js';
import { placePicture, pictureGaps } from '../_core/node.js';
import { eventPicture, withPictures, focalOf, ringD, capsuleD, PIC_H } from './pictures.js';

export { ID, labelWidth, linesOf, leadOf, crossesBox, focalOf };

/** Events with no honest picture, reported (docs/research/39, 43 R4b): only a label's quoted numbers are drawn. */
export const gapsOf = (data, lang = 'en') => pictureGaps((data.events ?? []).filter((e) => e.label).map((e) => ({ id: e.id, family: 'event', picture: eventPicture(e) })), lang);
const ARC_ROOM = 54;        // below the axis, for arcs
const MIN_ARC = 22;         // the narrowest an arc opens, for two events of one year
const CARD_GAP = 10;
// The rings round a focal event, radius and stroke: a point's ring, a focused point's, and a range's capsule (as deep
// as a point's ring however long the range). Nothing an event draws on the axis reaches deeper than RING_FOCUS + half
// the stroke below it.
const RING = 10; const RING_FOCUS = 12; const RING_WIDTH = 2.2;
// The years stand below the deepest event mark: a year's words (a font's ascent can reach 1.1 of its size) start
// at least 3 px under the focused ring's foot, so no mark, ring or tie head ever runs through a year's digits.
const YEAR_GAP = Math.ceil(RING_FOCUS + RING_WIDTH / 2) + 4;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

export function scaleOf(data, box) {
  if (!(isNum(data?.min) && isNum(data?.max) && data.min < data.max)) throw new RangeError(`${ID}: the axis needs min below max`);
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const unit = box.w / (data.max - data.min);
  const base = round(box.y + box.h * 0.55);
  return {
    min: data.min, max: data.max, unit, base,
    toX: (year) => round(box.x + (year - data.min) * unit),
    toYear: (x) => data.min + (x - box.x) / unit,
  };
}

/** A column's name stands at the top of the box, over its year: it is placed before any event label. */
function columnPlaces(data, s, box, h, size) {
  const out = {};
  for (const c of data.columns ?? []) {
    if (!isNum(c.at) || c.at < data.min || c.at > data.max) throw new RangeError(`${ID}: the column "${c.id}" is dated off the axis`);
    const w = labelWidth(c.label, size);
    out[c.id] = { x: round(Math.min(Math.max(s.toX(c.at) - w / 2, box.x), box.x + box.w - w)), y: box.y, w, h };
  }
  return out;
}

/** Lives go under the cards, one lane each where they would touch, cut at the ends of the axis. */
function lifePlaces(data, s, box, h, size, below, cardBottom) {
  const out = {};
  for (const l of data.lives ?? []) {
    if (!isNum(l.from) || !isNum(l.to) || l.to < l.from) throw new RangeError(`${ID}: the life "${l.id}" needs a start and an end`);
    const x1 = s.toX(Math.max(l.from, data.min)); const x2 = s.toX(Math.min(l.to, data.max));
    const w = Math.max(round(x2 - x1), labelWidth(l.label, size));
    // A small sheet (a stamp) keeps a life only where its row has room.
    try { out[l.id] = pack(below, Math.min(x1 + w / 2, box.x + box.w - w / 2), w, h + 6, cardBottom + CARD_GAP, 1, box).box; } catch (err) { if (!data.livesOptional || !(err instanceof RangeError)) throw err; }
  }
  return out;
}

export function placesOf(data0, box, { size = LABEL_SIZE } = {}) {
  const data = withPictures(data0, size);
  const s = scaleOf(data, box);
  const h = size + 6;
  const x = {}; const cards = {};
  const columns = columnPlaces(data, s, box, h, size);
  for (const e of data.events ?? []) {
    for (const [v, what] of [[e.from, 'start'], [e.to, 'end']]) {
      if (!isNum(v) || v < data.min || v > data.max) throw new RangeError(`${ID}: the ${what} of "${e.id}" (${v}) is off the axis ${data.min} to ${data.max}`);
    }
    if (e.to < e.from) throw new RangeError(`${ID}: "${e.id}" ends before it starts`);
    x[e.id] = s.toX(e.from);
  }
  // Each cluster of dates leans towards the free stretch beside it (or all one way): the plan that names the
  // most events, and then hides the fewest leads behind labels, wins.
  const tries = ['by-cluster', 'all-right', 'all-left'].map((mode) => { try { return eventPlaces(data, s, box, h, size, columns, mode); } catch (err) { if (err instanceof RangeError) return null; throw err; } });
  const best = tries.filter(Boolean).sort((a, b) => a.dropped.length - b.dropped.length || a.behind - b.behind)[0];
  if (!best) throw new RangeError(`${ID}: too many labels near one date to place them inside the box`);
  const { lane, labels, dropped, leads } = best;
  const below = [];
  for (const c of data.sources ?? []) {
    if (!isNum(c.at) || c.at < data.min || c.at > data.max) throw new RangeError(`${ID}: the source "${c.id}" is dated off the axis`);
    cards[c.id] = pack(below, s.toX(c.at), labelWidth(c.label, size) + 10, h + 4, s.base + ARC_ROOM + CARD_GAP, 1, box).box;
  }
  // The lives' row starts below the most source rows the plate reserves (data.cardLanes), so it never moves
  // as sources arrive.
  const reserved = s.base + ARC_ROOM + CARD_GAP + (data.cardLanes ?? 0) * (h + 4 + LANE_GAP) - CARD_GAP;
  // A stamp has no rows of cards: its lives stand just under the axis.
  const cardBottom = data.livesUnderAxis ? s.base + 2 : Math.max(s.base + ARC_ROOM, reserved, ...Object.values(cards).map((c) => c.y + c.h));
  const lives = lifePlaces(data, s, box, h, size, [], cardBottom);
  const rows = data.rows ? { sources: s.base + ARC_ROOM + CARD_GAP, lives: cardBottom + CARD_GAP } : null;
  return { x, lane, labels, cards, columns, lives, rows, dropped, leads };
}

/** The names of the plate's rows below the axis, in pencil at its left edge, drawn before anything arrives in them. */
function rowObjects(data, p, box, size) {
  if (!p.rows) return [];
  return [['sources', p.rows.sources], ['lives', p.rows.lives]].filter(([k]) => data.rows[k]).map(([k, y]) => (
    { id: `rows.${k}`, kind: 'text', x: box.x, y: round(y - 4), text: data.rows[k], anchor: 'start', size, ink: 'ink-3' }));
}

function columnObjects(c, s, p, size) {
  const b = p.columns[c.id]; const x = s.toX(c.at);
  return [
    { id: c.id, kind: 'line', x, y: round(b.y + b.h), x2: x, y2: s.base, ink: 'ink-4', width: 1.4, dash: '4 5' },
    { id: `${c.id}.label`, kind: 'text', x: round(b.x + b.w / 2), y: round(b.y + b.h - 5), text: c.label, anchor: 'middle', size, weight: 700, ink: 'ink-2' },
  ];
}

function lifeObjects(l, s, p, size, data) {
  const b = p.lives[l.id];
  if (!b) return [];
  const x1 = s.toX(Math.max(l.from, data.min)); const x2 = s.toX(Math.min(l.to, data.max));
  const y = round(b.y + b.h - 3);
  const bar = { id: l.id, kind: 'line', x: x1, y, x2, y2: y, ink: 'ink-3', width: 4 };
  // A stamp draws a life as its bar alone.
  if (!l.label) return [bar];
  return [bar, { id: `${l.id}.label`, kind: 'text', x: round(Math.min(Math.max(x1, b.x), b.x + b.w)), y: round(y - 6), text: l.label, anchor: 'start', size, ink: 'ink-2' }];
}

const inkOf = (o, fallback) => o.ink ?? fallback;
const fadeOf = (o) => (o.dim ? 0.35 : 1);

function eventObjects(e, s, p, size, focal) {
  const lab = p.labels[e.id];
  const picW = e.picW ?? 0;
  const x1 = s.toX(e.from); const x2 = s.toX(e.to); const ink = inkOf(e, e.focus ? 'accent' : 'a');
  const point = x2 - x1 < 3;
  const mark = point
    ? { id: e.id, kind: 'dot', x: x1, y: s.base, r: e.focus ? 8 : 6, ink, opacity: fadeOf(e) }
    : { id: e.id, kind: 'line', x: x1, y: s.base, x2, y2: s.base, ink, width: e.focus ? 9 : 7, opacity: fadeOf(e) };
  const cx = round((x1 + x2) / 2);
  // The focal event (the question's last year) is ringed: heavier, never by colour alone.
  const ringPath = point ? ringD(cx, s.base, e.focus ? RING_FOCUS : RING) : capsuleD(Math.min(cx, x1 - 5 + RING), Math.max(cx, x2 + 5 - RING), s.base, RING);
  const ring = e.id === focal ? [{ id: `${e.id}.focal`, kind: 'path', d: ringPath, ink: 'ink', width: RING_WIDTH, opacity: fadeOf(e) }] : [];
  // On a stamp, what the node adds stands with a pin above it, so the stamp shows what the node adds.
  const pin = e.pin ? [{ id: `${e.id}.pin`, kind: 'line', x: cx, y: round(s.base - 26), x2: cx, y2: round(s.base - 10), ink, width: 3 }] : [];
  // A mark that shares another event's identical label (same date, same words) is named by that label.
  if (!lab || lab.shared) return { under: [mark, ...ring, ...pin], over: [] };
  // A label stands on a patch of paper drawn over every lead, so no line is ever drawn through its words.
  const back = { id: `${e.id}.back`, kind: 'path', d: `M${lab.x} ${lab.y}L${round(lab.x + lab.w)} ${lab.y}L${round(lab.x + lab.w)} ${round(lab.y + lab.h)}L${lab.x} ${round(lab.y + lab.h)}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1, opacity: fadeOf(e) };
  return {
    // In a stack of one date's labels only the lowest carries the lead; the others stand on it.
    under: [...(p.leads?.[e.id] === false ? [] : [{ id: `${e.id}.lead`, kind: 'line', ...leadOf(cx, lab, s.base), ink: 'rule', width: 1, opacity: fadeOf(e) }]), mark, ...ring, ...pin],
    // A two-line label: its first line keeps the label's id, the second is `<id>.label.2`.
    // A picture stands under the words, centred, in the label's lowest band (layout.js PIC_BAND).
    over: [back, ...(e.pic ? placePicture(e.id, e.pic, { x: round(lab.x + (lab.w - picW) / 2 + 3), y: round(lab.y + lab.h - PIC_H - 3), w: picW - 6, h: PIC_H }).map((o) => ({ ...o, opacity: fadeOf(e) })) : []), ...(lab.lines ?? [e.label]).map((t, i, all) => ({ id: i ? `${e.id}.label.${i + 1}` : `${e.id}.label`, kind: 'text', x: round(lab.x + lab.w / 2), y: round(lab.y + lab.h - 5 - (e.pic ? PIC_BAND : 0) - (all.length - 1 - i) * lineStep(size)), text: t, anchor: 'middle', size, weight: e.focus ? 700 : 400, ink: e.focus ? 'accent-ink' : 'ink', opacity: fadeOf(e) }))],
  };
}

function arcOf(r, s, p) {
  const x1 = p.x[r.from]; const x2 = p.x[r.to];
  if (!isNum(x1) || !isNum(x2)) throw new RangeError(`${ID}: the relation "${r.id}" joins an event that is not drawn`);
  const y = s.base + 10;
  // Two events of one year stand at one place: the arc opens to a small loop of its own width, so it is not a pin.
  const mid = (x1 + x2) / 2; const near = Math.abs(x2 - x1) < MIN_ARC;
  const [a, b] = near ? [round(mid - MIN_ARC / 2), round(mid + MIN_ARC / 2)] : [x1, x2];
  const depth = Math.min(ARC_ROOM - 14, 14 + Math.abs(b - a) * 0.25);
  const ink = r.kind === 'causes' ? 'b-ink' : 'ink-2';
  // The family comes from the one relation table (docs/research/38, 43 R4b): a cause is an influence of unstated
  // polarity (a taper to a circle head), an order a chevron, a step that leads on a filled head. The trail is hidden
  // until the learner's step brings the relation (B1 figure.js runs it).
  const points = pointsOfPath(`M${a} ${y}Q${round((a + b) / 2)} ${round(y + depth)} ${b} ${y}`, { steps: 12 });
  const parts = relationParts({ id: r.id, type: ARC_TYPE[r.kind] ?? 'causes', points, size: 11, ink, keep: ['trail', 'body', 'head'], opacity: r.dim ? 0.35 : 1 });
  // A short arc cannot carry a taper legibly (note 38 §7: short tapered edges read badly): it keeps the family's head
  // on a plain stroke. The trail is a light band under the line, not a blot.
  const short = Math.abs(b - a) < SHORT_ARC;
  return parts.map((o) => {
    if (o.id === `${r.id}.trail`) return { ...o, width: 5 };
    if (o.id === r.id && short && o.fill) { const { fill, ...rest } = o; return { ...rest, d: `M${a} ${y}Q${round((a + b) / 2)} ${round(y + depth)} ${b} ${y}`, width: 2.2 }; }
    return o;
  });
}
const SHORT_ARC = 90;
const ARC_TYPE = Object.freeze({ causes: 'causes', before: 'before', 'leads-to': 'mechanism-step' });

/**
 * The tie ends on the axis itself, so its head (under 8 deep) stands above the band where the years are written
 * (YEAR_GAP under the axis); below that the year's slip, drawn after every card, hides the tie where it passes a
 * year of the same date, so no year is crossed by a tie.
 */
function tieOf(c, s, b, cards) {
  const x0 = round(s.toX(c.at)); const x1 = round(Math.min(Math.max(x0, b.x + 4), b.x + b.w - 4));
  // Cards stacked above this one in its column: the tie goes round them on the left, entering its card's side.
  const above = Object.values(cards).filter((o) => o !== b && o.y < b.y && o.x < b.x + b.w && o.x + o.w > b.x);
  const top = Math.min(b.y, ...above.map((o) => o.y));
  const yGap = round(top - 6);
  let d;
  if (above.length) {
    const xs = round(Math.min(b.x, ...above.map((o) => o.x)) - 8); const ym = round(b.y + b.h / 2);
    d = `M${x0} ${s.base}L${x0} ${yGap}L${xs} ${yGap}L${xs} ${ym}L${b.x} ${ym}`;
  } else d = x0 === x1 ? `M${x0} ${s.base}L${x1} ${b.y}` : `M${x0} ${s.base}L${x0} ${yGap}L${x1} ${yGap}L${x1} ${b.y}`;
  // A source bears on its date as argument (supports): dashed, from the card up to a strut at the date.
  return relationParts({ id: `${c.id}.tie`, type: 'supports', points: pointsOfPath(d).reverse(), size: 8, ink: 'ink-3', keep: ['body', 'head'], opacity: fadeOf(c) });
}

function cardObjects(c, s, p, size) {
  const b = p.cards[c.id]; const ink = c.kind === 'primary' ? 'c-ink' : c.kind === 'secondary' ? 'ink-3' : 'ink-2';
  return [
    // The tie runs down from its date to just above the card row, along that gap, then into its own card: an elbow
    // never passes through a neighbouring card or its words, as a straight slant can.
    ...tieOf(c, s, b, p.cards),
    { id: c.id, kind: 'path', d: `M${b.x} ${b.y}L${round(b.x + b.w)} ${b.y}L${round(b.x + b.w)} ${round(b.y + b.h)}L${b.x} ${round(b.y + b.h)}Z`, ink, width: c.focus ? 2.4 : 1.2, opacity: fadeOf(c) },
    { id: `${c.id}.label`, kind: 'text', x: round(b.x + b.w / 2), y: round(b.y + b.h - 6), text: c.label, anchor: 'middle', size, weight: c.focus ? 700 : 400, ink, opacity: fadeOf(c) },
  ];
}

/** The objects, in order: the axis and its ticks, the arcs, the cards, the years, then each event (lead, mark, label). */
export function objectsOf(data0, box, { id = ID, size = LABEL_SIZE } = {}) {
  const data = withPictures(data0, size);
  const s = scaleOf(data, box); const p = placesOf(data, box, { size });
  const focal = focalOf(data);
  const ticks = (data.ticks ?? []).filter((t) => t >= data.min && t <= data.max);
  const objects = [
    { id: `${id}.axis`, kind: 'line', x: box.x, y: s.base, x2: round(box.x + box.w), y2: s.base, ink: 'ink-3', width: 2 },
    { id: `${id}.ticks`, kind: 'path', d: ticks.map((t) => `M${s.toX(t)} ${s.base - 4}L${s.toX(t)} ${s.base + 4}`).join('') || `M${box.x} ${s.base}`, ink: 'ink-3', width: 1.2 },
  ];
  objects.push(...rowObjects(data, p, box, size));
  for (const c of data.columns ?? []) objects.push(...columnObjects(c, s, p, size));
  for (const l of data.lives ?? []) objects.push(...lifeObjects(l, s, p, size, data));
  for (const r of data.relations ?? []) objects.push(...arcOf(r, s, p));
  for (const c of data.sources ?? []) objects.push(...cardObjects(c, s, p, size));
  // The years after the arcs and the cards' ties, each on a slip of paper: an arc that dips under the axis, or a tie
  // that runs down from a year's own date, passes behind the year, never through its digits.
  for (const t of ticks) {
    // The year stands YEAR_GAP under the axis, below every event mark and ring. Its slip, 4 px wider than the
    // words at each side, runs from 3 px above the year's tallest ascent (1.1 of its size) to the foot of its descent (0.3 of its size under the baseline), so
    // nothing drawn behind it shows inside the year's words.
    const yb = round(s.base + size + YEAR_GAP);
    const w = String(t).length * size * 0.56 + 8; const x = round(s.toX(t) - w / 2); const y = round(yb - size * 1.1 - 3); const foot = round(yb + size * 0.3);
    objects.push({ id: `${id}.tick.${t}.back`, kind: 'path', d: `M${x} ${y}L${round(x + w)} ${y}L${round(x + w)} ${foot}L${x} ${foot}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 },
      { id: `${id}.tick.${t}`, kind: 'text', x: s.toX(t), y: yb, text: String(t), anchor: 'middle', size, ink: 'ink-3' });
  }
  // Every lead and mark first, then every label on its paper: no lead is drawn over another event's words.
  const dropped = new Set(p.dropped);
  const parts = (data.events ?? []).filter((e) => !dropped.has(e.id)).map((e) => eventObjects(e, s, p, size, focal));
  for (const part of parts) objects.push(...part.under);
  for (const part of parts) objects.push(...part.over);
  return objects;
}
