/**
 * Figure type timeline, the layout of names: packing boxes into lanes, and placing the events' labels above
 * the axis so that no two collide and no lead passes through a label. Pure. Used by model.js.
 *
 *   labelWidth(text, size)             -> an estimate of a text's width (the engine draws text; we cannot measure)
 *   linesOf(text, size)                -> one line, or two split at the space that makes the wider line narrowest
 *   leadOf(cx, lab, base)              -> the segment from a date on the axis to its label
 *   crossesBox(seg, box)               -> does a segment pass through a box's inside
 *   pack(taken, cx, w, h, y0, dir, box, guard?) -> { lane, box }   the first free place, or a RangeError
 *   eventPlaces(data, s, box, h, size, columns, mode) -> { lane, labels, dropped, leads, behind }
 */
export const ID = 'timeline';
export const LABEL_SIZE = 13;
export const LANE_GAP = 6;
export const LEAD = 14;     // from the axis to the first lane of labels
const LABEL_PAD = 8;
const LEAD_FROM = 8;        // a lead starts this far above the axis
const CLUSTER_GAP = 40;     // dates closer than this (in units) are placed as one cluster
const WRAP_AT = 11;         // a label wider than this many text sizes stands on two lines

export const round = (n) => Math.round(n * 100) / 100 + 0;

/** An estimate of a label's width: the figure engine draws text, so the layout cannot measure it. */
export const labelWidth = (text, size = LABEL_SIZE) => round(String(text).length * size * 0.56 + 4);

const overlap = (a, b) => a.x < b.x + b.w + LABEL_PAD && b.x < a.x + a.w + LABEL_PAD && a.y < b.y + b.h && b.y < a.y + a.h;

/** Sideways moves tried before a label climbs a lane, in label widths: near its event first. */
const SHIFTS = Object.freeze([0.5, 0, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5]);
const NEAR = Object.freeze([0.5, 0, -0.5]);
const LEAN = Object.freeze([0.5]);

/** Where a label's lead meets it: under the label, as near its date as the label allows. */
export const leadOf = (cx, lab, base) => ({ x: cx, y: base - LEAD_FROM, x2: round(Math.min(Math.max(cx, lab.x + 2), lab.x + lab.w - 2)), y2: round(lab.y + lab.h) });

/** Does a straight segment pass through a box's inside (touching its edge is not passing through)? */
export function crossesBox(seg, b) {
  if (Math.max(seg.x, seg.x2) < b.x || Math.min(seg.x, seg.x2) > b.x + b.w || Math.max(seg.y, seg.y2) < b.y || Math.min(seg.y, seg.y2) > b.y + b.h) return false;
  for (let i = 1; i < 40; i += 1) {
    const t = i / 40; const x = seg.x + (seg.x2 - seg.x) * t; const y = seg.y + (seg.y2 - seg.y) * t;
    if (x > b.x + 0.5 && x < b.x + b.w - 0.5 && y > b.y + 0.5 && y < b.y + b.h - 0.5) return true;
  }
  return false;
}

/**
 * Put a box of width w near cx into the first row (up or down from y0) where it collides with nothing; never
 * past the box's own edge. Above the axis (`guard`) a label also keeps clear of every line already standing
 * (column lines and the leads of labels placed before it), and its own lead passes through no label.
 * Order of tries: the label's own lean (clear of every line, then over a column line, a pencil gridline drawn
 * under the label's paper), then the other near places, then far ones; climbing comes before a far slide, as a
 * label slid far sends a long slanting lead under its neighbours' places. Last of all, for a crowd no lane
 * order can keep apart, a label may stand where a lead passes behind it: every label stands on its own paper,
 * drawn over every lead, so the lead is hidden there, never drawn through words (counted in `guard.behind`;
 * the tests keep these to the crowded nodes). A spare label is dropped with its mark rather than stand so.
 */
export function pack(taken, cx, w, h, y0, dir, box, guard = null) {
  // The last lane needs no gap after it.
  const lanes = Math.floor(((dir < 0 ? y0 - box.y : box.y + box.h - y0) + LANE_GAP) / (h + LANE_GAP));
  const passes = guard ? [[true, LEAN], [false, LEAN], [true, NEAR], [false, NEAR], [false, SHIFTS], ...(guard.spare ? [] : [['behind', NEAR]])] : [[false, SHIFTS]];
  const sign = guard?.mirror ? -1 : 1;
  for (const [strict, shifts] of passes) {
    for (const s0 of shifts) {
      const s = sign * s0;
      for (let lane = 0; lane < lanes; lane += 1) {
        const y = round(y0 + dir * lane * (h + LANE_GAP) - (dir < 0 ? h : 0));
        const x = round(Math.min(Math.max(cx - w / 2 + s * w, box.x), box.x + box.w - w));
        const cand = { x, y, w, h };
        if (taken.some((t) => overlap(t, cand))) continue;
        if (guard && strict === 'behind') guard.behind = (guard.behind ?? 0) + 1;
        else if (guard) {
          const lead = leadOf(cx, cand, guard.base);
          const lines = strict ? guard.lines : guard.lines.filter((l) => l.lead);
          if (lines.some((l) => crossesBox(l, cand)) || taken.some((t) => crossesBox(lead, t))) continue;
          guard.lines.push({ ...lead, lead: true });
        }
        taken.push(cand); return { lane, box: cand };
      }
    }
  }
  throw new RangeError(`${ID}: too many labels near one date to place them inside the box`);
}

/** A label's lines: one, or two split at the space that makes the wider line narrowest. */
export function linesOf(text, size = LABEL_SIZE) {
  const t = String(text);
  if (labelWidth(t, size) <= WRAP_AT * size) return [t];
  const words = t.split(' ');
  let best = [t]; let widest = labelWidth(t, size);
  for (let i = 1; i < words.length; i += 1) {
    const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const w = Math.max(...two.map((x) => labelWidth(x, size)));
    if (w < widest) { best = two; widest = w; }
  }
  return best;
}

/**
 * The order labels are placed in, and the way each leans. Dates are cut into clusters where they stand apart;
 * each cluster leans towards the wider free stretch beside it (`mirror` leans left: earliest first, each label
 * ending at its date; otherwise latest first, each starting at its date), so a later label in a cluster sits
 * lower on the side its lead does not climb. mode 'all-right' / 'all-left' force one way (tried as well).
 */
function planOf(groups, s, box, mode) {
  const midOf = (g) => (s.toX(g.events[0].from) + s.toX(g.events[0].to)) / 2;
  const byX = [...groups].sort((a, b) => midOf(a) - midOf(b));
  const clusters = [];
  for (const g of byX) {
    const last = clusters.at(-1);
    if (last && midOf(g) - midOf(last.at(-1)) < CLUSTER_GAP) last.push(g); else clusters.push([g]);
  }
  const plan = [];
  clusters.forEach((c, i) => {
    const left = midOf(c[0]) - (i > 0 ? midOf(clusters[i - 1].at(-1)) : box.x);
    const right = (i < clusters.length - 1 ? midOf(clusters[i + 1][0]) : box.x + box.w) - midOf(c.at(-1));
    const mirror = mode === 'all-left' || (mode === 'by-cluster' && left > right);
    plan.push(...(mirror ? c : [...c].reverse()).map((g) => ({ ...g, mirror })));
  });
  // Spare stacks go last, so they take only the room the others leave.
  return [...plan.filter((g) => !g.events[0].spare), ...plan.filter((g) => g.events[0].spare)];
}

/** The step from one line of a label to the next: the drawn face is taller than its size (accents, descenders). */
/** The band under a label's words that holds its picture (timeline/pictures.js PIC_H 22, 4 above, 3 below). */
export const PIC_BAND = 29;

export const lineStep = (size = LABEL_SIZE) => Math.round(size * 1.4);

/** A label's lines and size. */
const dimsOf = (e, h, size) => {
  const ls = linesOf(e.label, size);
  // A label with a picture (a quoted number drawn) is wider by the picture's slot.
  // A picture stands under the label's words (PIC_BAND high: the picture with 4 above and 3 below), so a cluster of
  // pictured labels grows upwards, where the sheet has room, not sideways into its neighbours.
  const tall = h + (ls.length - 1) * lineStep(size);
  const wide = round(Math.max(...ls.map((t) => labelWidth(t, size))));
  return { ls, w: e.picW ? Math.max(wide, round(e.picW)) : wide, h: e.picW ? tall + PIC_BAND : tall };
};

/**
 * The events' labels above the axis. Events of one date stand as one stack of labels on one lead (two leads
 * from one place would cross); the widest stands lowest and carries the lead, the rest stand on it.
 */
export function eventPlaces(data, s, box, h, size, columns, mode) {
  const lane = {}; const labels = {}; const dropped = []; const leads = {}; let behind = 0;
  const groups = [];
  for (const e of (data.events ?? []).filter((x) => x.label)) {
    const key = `${e.from}|${e.to}|${Boolean(e.spare)}`;
    const g = groups.find((x) => x.key === key);
    if (g) g.events.push(e); else groups.push({ key, events: [e] });
  }
  const taken = Object.values(columns).map((c) => ({ ...c }));
  // The column lines stand before any label is placed; each placed lead joins them (pack keeps clear of all).
  const lines = (data.columns ?? []).map((c) => ({ x: s.toX(c.at), y: columns[c.id].y + h, x2: s.toX(c.at), y2: s.base }));
  for (const group of planOf(groups, s, box, mode)) {
    const guard = { base: s.base, mirror: group.mirror, lines, spare: Boolean(group.events[0].spare) };
    // A stack whose labels all say the same (a phone's bare year for several events of that year) is one label.
    const same = group.events.every((e) => e.label === group.events[0].label);
    const events = same ? group.events.slice(0, 1) : group.events;
    const dims = new Map(events.map((e) => [e.id, dimsOf(e, h, size)]));
    const g = [...events].sort((a, b) => dims.get(b.id).w - dims.get(a.id).w);
    const mid = (s.toX(g[0].from) + s.toX(g[0].to)) / 2;
    const tall = g.reduce((t, e) => t + dims.get(e.id).h, 0) + (g.length - 1) * LANE_GAP;
    // A spare stack (years beside a node's own events) with no room is dropped with its marks: no bar stands unnamed.
    let placed;
    try { placed = pack(taken, mid, Math.max(...g.map((e) => dims.get(e.id).w)), tall, s.base - LEAD, -1, box, guard); } catch (err) { if (g[0].spare && err instanceof RangeError) { dropped.push(...group.events.map((e) => e.id)); continue; } throw err; }
    behind += guard.behind ?? 0;
    let bottom = placed.box.y + placed.box.h;
    g.forEach((e, i) => {
      const d = dims.get(e.id);
      lane[e.id] = placed.lane + i;
      labels[e.id] = { x: placed.box.x, y: round(bottom - d.h), w: d.w, h: d.h, lines: d.ls };
      bottom -= d.h + LANE_GAP;
      leads[e.id] = i === 0;
    });
    // The others of an identical stack share its one label: their marks stand at its date, named by it.
    for (const e of same ? group.events.slice(1) : []) { lane[e.id] = placed.lane; labels[e.id] = { ...labels[g[0].id], shared: g[0].id }; leads[e.id] = false; }
  }
  return { lane, labels, dropped, leads, behind };
}
