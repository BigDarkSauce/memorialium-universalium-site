// The reasoning graph of the active question in the room: the strip under the stage (every revealed node
// with its short title) and the full view over the stage, where a node carries a picture of what it
// brought in. Positions come from the layout computed once per question and never move.
import { layoutQuestion, drawingOf, stripCell, pictureFor } from './graph-layout.js';
import { paintGraph, paintLegend, paintOutline, rowOf, panZoom, stripLinesOf, PICTURE } from './graph-view.js';
import { markMore } from '../shell/questionbar.js';
import { shortTitle } from './names.js';
import { readPointerPref, setPointerPref, applyPointerPref } from '../shell/pointer-pref.js';
import { browserStorage } from '../shell/persist.js';

const STRIP_ROWS = 3;
const FULL_CELL = Object.freeze({ w: 264, h: 176 });   // wide enough between columns for a link's phrase pill
const MIN_PRESS_PX = 44;   // the least box a node may answer in (note 29)
export const MIN_PICTURE_SCALE = 0.75;   // 96 px pictures keep 72 px in the smallest view
const THUMB_PX = Object.freeze({ w: PICTURE.w * 2, h: PICTURE.h * 2 });
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * How many rows the strip has: one, for every lesson and width. Three reserved rows took stage height from
 * figures and left a dead band under the foot wherever a question's graph used one row; the full graph view
 * shows the branches.
 * @returns {number}
 */
export function stripRows() {
  return 1;
}

/** The strip's "more" mark and its place in the tab order, from its size now. */
function remark(el) {
  markMore(el);
  if (el.dataset.more === 'none') el.removeAttribute('tabindex'); else el.tabIndex = 0;
}

/**
 * Keep the strip's mark true when its size changes after it was painted (a longer title in another
 * language, a stage that takes width): a strip that overflows always says so and can be reached by keys.
 * @param {HTMLElement} el the strip's scroller @param {Element} svg its drawing @param {Window} view @param {AbortSignal} signal
 */
export function watchStrip(el, svg, view, signal) {
  if (typeof view?.ResizeObserver !== 'function') return;
  const ro = new view.ResizeObserver(() => remark(el));
  ro.observe(el);
  ro.observe(svg);
  signal?.addEventListener('abort', () => ro.disconnect(), { once: true });
}

/** @param {object} cx the room's shared context */
export function createGraphPane(cx) {
  const { view, els, lesson, pattern, compiled, stage, lang, t, signal } = cx;
  const layouts = new Map();
  const thumbs = new Map();          // node id -> data URL, for the nodes that have a picture of their own
  const tried = new Set();
  const byKey = new Map();           // picture key -> node id that first showed it
  let open = false;
  // What a node does under the pointer, as the learner chose (lift, or still); the toggle sits in the graph's bar.
  const storage = browserStorage();
  const pointerToggle = els.gfull.querySelector('[data-pointer-toggle]');
  const showPointer = (pref) => { applyPointerPref(cx.doc, pref); pointerToggle?.setAttribute('aria-pressed', String(pref === 'lift')); };
  showPointer(readPointerPref(storage));
  const zoomer = panZoom(els.gfsvg, signal, () => {});
  const fullTitle = (id) => cx.stringOf(`${id}.title`, id);
  const stripTitle = (id) => shortTitle(lesson.strings, lang, id);
  const layoutOf = (qid) => { if (!layouts.has(qid)) layouts.set(qid, layoutQuestion(lesson.reason, qid)); return layouts.get(qid); };
  /** One cell size for the whole lesson, so the strip keeps its height from question to question; a narrow room
   * (the room's own 899 px breakpoint, css/room.css) gets the compact row, so its card keeps the height. */
  const narrowQuery = view.matchMedia?.('(max-width: 899px)') ?? null;
  const isCompact = () => Boolean(narrowQuery?.matches);
  const titleLines = stripLinesOf(list(lesson.reason.nodes).map((n) => stripTitle(n.id)));
  let cell = stripCell(titleLines, { compact: isCompact() });
  narrowQuery?.addEventListener?.('change', () => { if (cx.disposed()) return; cell = stripCell(titleLines, { compact: isCompact() }); paintStrip(cx.node()); }, { signal });

  function paintStrip(current) {
    const q = cx.qs();
    const lay = layoutOf(q.id);
    const drawing = drawingOf(lesson.reason, lay, q.id, q.revealed, { titleOf: stripTitle, cell });
    // The strip never scrolls down: where any question's graph is taller than it, or the room is narrow,
    // every question shows its nodes as one row, so the strip keeps its height from question to question.
    const asRow = stripRows() === 1;
    els.gscroll.dataset.rows = asRow ? '1' : String(STRIP_ROWS);
    // The strip shows the same pictures as the full view, so a step looks alike in both.
    for (const id of q.revealed) thumbFor(id);
    paintGraph(els.gsvg, asRow ? rowOf(drawing, q.revealed) : drawing, { current, compact: isCompact(), prefix: 'gs', onJump: cx.jump, t, lang, thumbs });
    paintOutline(els.outline, drawingOf(lesson.reason, lay, q.id, q.revealed, { titleOf: fullTitle, cell }), t);
    remark(els.gscroll);
    const here = els.gsvg.querySelector('[aria-current="step"]');
    if (here && els.gscroll.clientWidth > 0) {
      const x = Number(/translate\(([-\d.]+)/.exec(here.getAttribute('transform'))?.[1] ?? 0);
      const half = cell.w / 2;
      if (x + half > els.gscroll.scrollLeft + els.gscroll.clientWidth) els.gscroll.scrollLeft = x + half + 12 - els.gscroll.clientWidth;
      else if (x - half < els.gscroll.scrollLeft) els.gscroll.scrollLeft = Math.max(0, x - half - 12);
    }
    if (open) paintFull(current, false);
  }

  /** What a node's picture shows: the pattern's own state for it where it gives one, else only what the node brings in. */
  function pictureOf(id) {
    const spec = list(compiled.thumbnails).find((x) => x.node === id) ?? null;
    const def = cx.nodeDef(id);
    if (typeof pattern.thumbnailState === 'function') {
      // The pattern says what exists by this node; the picture is of what the node itself brings in or looks at.
      const ts = pattern.thumbnailState(lesson, compiled, id, { lang });
      if (!ts || !Array.isArray(ts.ids) || !ts.ids.length) return null;
      return pictureFor({ ids: ts.ids, pose: ts.pose ?? spec?.pose }, { introduces: def?.introduces, focus: list(ts.focus).length ? ts.focus : def?.focus });
    }
    return pictureFor(spec, def);
  }

  /** Keep a picture for a node unless another node already shows the same one. */
  function keep(id, url, key) {
    if (typeof url !== 'string' || !url.startsWith('data:image/') || [...thumbs.values()].includes(url)) return;   // the same picture twice says nothing
    if (byKey.has(key) && byKey.get(key) !== id) return;
    thumbs.set(id, url);
    byKey.set(key, id);
  }

  function thumbFor(id) {
    if (tried.has(id)) return;
    // A lesson drawn as a figure makes its own pictures (js/room/figure-view.js): the node's figure, settled.
    if (typeof cx.pictureUrl === 'function') {
      tried.add(id);
      try { const pic = cx.pictureUrl(id); if (pic) keep(id, pic.url, pic.key); } catch { /* a node without a picture still has its shape and title */ }
      return;
    }
    if (typeof stage.thumbnail !== 'function') return;
    tried.add(id);
    try {
      const pic = pictureOf(id);
      if (!pic) return;
      // The membrane alone is a thin strip at this size: it is a picture only for the node that brings it in.
      if (pic.ids.every((x) => x === compiled.membrane) && !list(cx.nodeDef(id)?.introduces).includes(compiled.membrane)) return;
      // A picture another node already shows says nothing new here: this node keeps its shape.
      if (byKey.has(pic.key) && byKey.get(pic.key) !== id) return;
      const url = stage.thumbnail(pic.ids, pic.pose, { ...THUMB_PX });
      if (typeof url !== 'string' || !url.startsWith('data:image/') || [...thumbs.values()].includes(url)) return;   // the same picture twice says nothing
      thumbs.set(id, url);
      byKey.set(pic.key, id);
    } catch { /* a node without a picture still has its shape and title */ }
  }

  /**
   * A graph too wide to fit at its drawn size opens at that size around the node shown now, so pictures
   * keep their 96 px; the rest is a drag, an arrow key or "Fit" away.
   */
  function showAtFullSize(drawing, current) {
    const box = els.gfsvg.getBoundingClientRect();     // an <svg> reports no client size of its own
    const cw = box.width;
    const ch = box.height;
    const fullW = Math.max(drawing.width, FULL_CELL.w) + 32;
    const fullH = Math.max(drawing.height, FULL_CELL.h) + 32;
    if (!(cw > 0 && ch > 0) || (cw >= fullW && ch >= fullH)) return;
    // A view too small to hold three columns and two rows at full size shows the whole graph instead: there
    // an overview is worth more than the size of its pictures.
    const here = drawing.nodes.find((n) => n.id === current) ?? drawing.nodes.find((n) => n.revealed) ?? { x: 0, y: 0 };
    const reachTo = (at, half, span) => Math.max(-16, at + half + 16 - span);
    if (cw < 3 * FULL_CELL.w || ch < 2 * FULL_CELL.h) {
      // ...unless the whole graph would make its nodes too small to press: then it opens just large enough
      // for a finger, around the node shown now, and the rest is a drag or "Fit" away.
      const whole = Math.min(cw / fullW, ch / fullH);
      // ...and never so small that a node's picture cannot be read: a picture is 96 px tall at full size
      // and must keep at least 72 px, so the graph is never drawn below three quarters of its size.
      const least = Math.max(MIN_PICTURE_SCALE, (MIN_PRESS_PX + 2) / (Math.min(FULL_CELL.w, FULL_CELL.h) - 4));
      if (whole >= least) return;
      // The view box keeps the drawing's shape, so the tighter of the two sides decides how much is seen.
      const seenW = Math.min(cw / least, (ch / least) * (fullW / fullH)) * 0.96;
      zoomer.set({ zoom: fullW / seenW, panX: reachTo(here.x, FULL_CELL.w / 2, seenW), panY: reachTo(here.y, FULL_CELL.h / 2, ch / least) });
      return;
    }
    const w = Math.min(fullW, cw, fullW * (ch / fullH));     // the view box keeps the drawing's shape: fit the tighter side
    const viewH = fullH * (w / fullW);
    // From the graph's start, moved only as far as it takes to have the node shown now whole in view.
    const reach = (at, half, span) => Math.max(-16, at + half + 16 - span);
    zoomer.set({ zoom: fullW / w, panX: reach(here.x, FULL_CELL.w / 2, w), panY: reach(here.y, FULL_CELL.h / 2, viewH) });
  }

  function paintFull(current, refit) {
    const q = cx.qs();
    for (const id of q.revealed) thumbFor(id);
    const drawing = drawingOf(lesson.reason, layoutOf(q.id), q.id, q.revealed, { titleOf: fullTitle, cell: FULL_CELL });
    const kept = zoomer.get();
    paintGraph(els.gfsvg, drawing, { current, big: true, prefix: 'gf', thumbs, onJump: cx.jump, t, lang });
    els.gfsvg.removeAttribute('width'); els.gfsvg.removeAttribute('height');
    paintLegend(els.legend, drawing, t);     // first: the legend's height decides how much room the view has
    zoomer.frame();
    if (!refit) zoomer.set(kept);
    else showAtFullSize(drawing, current);
  }

  function setOpen(next) {
    if (cx.disposed() || open === next) return;
    open = next;
    els.gfull.hidden = !open;
    cx.doc.body.dataset.graph = open ? 'open' : 'closed';
    if (open) { paintFull(cx.node(), true); zoomer.set(cx.qs().view); els.gfull.querySelector('[data-close="graph"]').focus(); }
    else { cx.onGraphClosed(zoomer.get()); els.gopen.focus(); }
  }

  els.gopen.addEventListener('click', () => setOpen(true), { signal });
  els.gfull.addEventListener('click', (e) => {
    const b = e.target.closest?.('button');
    if (!b) return;
    if (b.dataset.close === 'graph') setOpen(false);
    if (b.hasAttribute('data-pointer-toggle')) showPointer(setPointerPref(storage, cx.doc, b.getAttribute('aria-pressed') === 'true' ? 'still' : 'lift'));
    if (b.dataset.zoom === 'in') zoomer.zoom(1 / 1.25);
    if (b.dataset.zoom === 'out') zoomer.zoom(1.25);
    if (b.dataset.zoom === 'fit') zoomer.fit();
  }, { signal });
  els.gfull.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }, { signal });
  els.gscroll.addEventListener('scroll', () => markMore(els.gscroll), { passive: true, signal });
  watchStrip(els.gscroll, els.gsvg, view, signal);

  return {
    paintStrip, setOpen,
    isOpen: () => open,
    zoom: () => zoomer.get(),
    forget() { thumbs.clear(); tried.clear(); byKey.clear(); },
    facts: () => ({ pictures: [...thumbs.keys()], cell: { ...cell } }),
  };
}
