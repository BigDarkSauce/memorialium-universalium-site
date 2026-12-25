/**
 * Pattern B1, the sheets a timeline is drawn on, and what of a state goes on each. Pure. Shared by state.js
 * (which measures, once per lesson, how much of the wide sheet any of its pictures uses) and figure.js.
 *
 *   SHEETS                       wide, compact and thumbnail sheets
 *   dataOf(state, { compact, thumb }) -> the timeline figure type's data
 *   extentOf(objects)            -> { top, bottom } of what the objects draw
 */
export const SHEETS = Object.freeze({
  // Tall enough that labels near one date climb in straight columns instead of sliding across each other;
  // the height a lesson's pictures never use is cut away (state.js `crop`), so no band of it stays empty.
  wide: { size: { w: 960, h: 760 }, box: { x: 24, y: 12, w: 912, h: 740 }, text: 13 },
  // A compact sheet names only what the node adds, so it needs few lanes: a strip above the card.
  compact: { size: { w: 376, h: 230 }, box: { x: 14, y: 4, w: 348, h: 222 }, text: 12 },
  thumb: { size: { w: 160, h: 120 }, box: { x: 6, y: 6, w: 148, h: 108 }, text: 12 },
});

const list = (v) => (Array.isArray(v) ? v : []);

export function dataOf(state, { compact = false, thumb = false } = {}) {
  const ticks = thumb ? [] : compact ? state.ticks.filter((t, i) => i % 2 === 0) : state.ticks;
  return {
    min: state.span.from, max: state.span.to + 1, ticks,
    // A compact sheet and a thumbnail name only what the node adds; the card and the list say the rest.
    // On the compact sheet an event the node does not add is named by its year alone, so no bar is nameless.
    // Focused events are placed first so their names always find room; a year beside them is spare.
    // On a stamp the node's own events carry a pin, so each stamp shows what its node adds.
    events: [...state.events].sort((a, b) => Number(b.focus) - Number(a.focus)).map((e) => ({ id: e.id, from: e.from, to: e.to, label: thumb ? '' : compact && !e.focus ? e.label.split(' ')[0] : e.label, spare: compact && !e.focus, focus: e.focus || (thumb && list(state.about).includes(e.id)), pin: thumb && e.focus, ...(compact || thumb || !e.bind ? {} : { bind: e.bind }) })),
    relations: state.relations.map((r) => ({ ...r })),
    sources: thumb ? [] : state.sources.map((s) => ({ ...s, label: compact && !s.focus ? s.label.split(',')[0] : s.label })),
    // The question's years stand as pencil columns on the wide and compact sheets; lives only on the wide one.
    columns: thumb ? [] : list(state.columns).map((c) => ({ ...c })),
    // A life runs to the end of the year of death, cut at the ends of the axis; a life off the axis is not drawn.
    // A stamp draws lives as bars without names (a node that only names an actor still has its picture).
    lives: compact ? [] : list(state.lives).filter((l) => l.to + 1 > state.span.from && l.from <= state.span.to)
      .map((l) => ({ ...l, from: Math.max(l.from, state.span.from), to: Math.min(l.to + 0.99, state.span.to + 1), label: thumb ? '' : l.label })),
    // The phone's sheet names the sources' row only: it has no room for lives.
    ...(thumb ? { livesUnderAxis: true, livesOptional: true } : compact ? { rows: { sources: state.rowNames?.sources } } : { rows: state.rowNames, cardLanes: state.sourceRows }),
  };
}

const NUM = /-?\d+(?:\.\d+)?/g;

/** How high and how low the objects draw: text by its size above the baseline, a path by its points. */
export function extentOf(objects) {
  let top = Infinity; let bottom = -Infinity;
  const take = (a, b) => { top = Math.min(top, a); bottom = Math.max(bottom, b); };
  for (const o of objects) {
    if (o.kind === 'text') take(o.y - o.size, o.y + 4);
    else if (o.kind === 'dot') take(o.y - o.r, o.y + o.r);
    else if (o.kind === 'line') take(Math.min(o.y, o.y2) - (o.width ?? 1), Math.max(o.y, o.y2) + (o.width ?? 1));
    else if (o.kind === 'path') { const n = (o.d.match(NUM) ?? []).map(Number); for (let i = 1; i < n.length; i += 2) take(n[i], n[i]); }
  }
  return { top, bottom };
}
