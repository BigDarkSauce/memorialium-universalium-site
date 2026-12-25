// The room's hold on a figure-first lesson (plan 3.7): where stage-view.js shows bodies on the stage, this
// shows the pattern's figure in the same place and behind the same four calls (draw, paintLifts, describe,
// facts). A reveal plays the one-beat transition from the picture before; Back, Forward, another question,
// a reload and reduced motion put up the settled picture; a tick of the run or a drag only moves trackers.
// The pattern makes every picture; nothing here decides what is drawn (law 14).
import { measureSafeRect, sheetBand, sheetReach } from '../shell/layout.js';
import { markMoreY } from '../shell/scroll.js';
import { attachLight } from './figure-light.js';
import { planDraw, fitHost, formulaFaults, inlineInks, svgUrl, windowOf, newSpan, scrollFor, chooseSheet, leastText } from './figure-logic.js';
import { framingOf } from './figure-measure.js';
import { growHandles } from './figure-handles.js';

const MIN_WINDOW = 64;            // px: under this height the figure's window shows nothing readable
const TOP_ROW = 60;               // px at the top of a phone's stage for the run controls, while they show
const PAD_RAIL = 4;               // px around the figure beside a rail: the sheet has margins of its own
const PAD_SHEET = 8; const DOWN_ROW = 52;   // DOWN_ROW: px at the top of a stage whose figure scrolls (its "more" control)
const FOOT_ROW = 68;              // px at the foot of the stage beside a rail, kept for the run controls under a compact sheet
const NEEDED = ['figureKey', 'transition', 'trackersOf', 'pictureOf'];
const FORMULA_ID = /^[a-z][a-z0-9-]{0,40}$/;
const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * @param {object} cx the room's shared context; cx.mountStageFigure is js/figure/stage.js's, cx.formulaUrl(id) the file of a compiled formula
 * @returns {{ draw: Function, paintLifts: Function, describe: Function, facts: () => object, busy: () => boolean,
 *   settled: () => Promise<void>, framing: () => object|null, info: () => object|null, pictureUrl: (id: string) => object|null, dispose: () => void }}
 */
export function createFigureView(cx) {
  const { doc, view, els, lesson, pattern, compiled, lang, t, signal } = cx;
  const usable = NEEDED.every((name) => typeof pattern[name] === 'function') && typeof cx.mountStageFigure === 'function';
  const host = doc.createElement('div');
  host.className = 'stage__figure';
  // The sheet the figure is drawn on. On a wide screen it is the host's own size. Where the card is a bottom
  // sheet the stage is a short window: the figure keeps the width, so its labels stay readable, and the
  // window scrolls over it, moved by the room to what each step brings in.
  const paper = doc.createElement('div');
  paper.className = 'stage__paper';
  host.append(paper);
  // Beside a window that has more below: the control that brings the rest up (the shell's rule for any scroller).
  const down = doc.createElement('button');
  down.type = 'button'; down.className = 'tool tool--small stage__down'; down.dataset.down = '';
  down.textContent = '↓'; down.setAttribute('aria-label', t('figure.down'));
  els.stage.querySelector('.stage__canvas')?.after(host, down);
  doc.body.dataset.view = 'figure';
  down.addEventListener('click', () => { host.scrollTop += Math.max(40, host.clientHeight - 48); }, { signal });
  host.addEventListener('scroll', () => { if (Object.hasOwn(host.dataset, 'scroller')) markMoreY(host); }, { passive: true, signal });
  const renderer = usable ? cx.mountStageFigure(paper, { label: cx.stringOf('figure.label', t('figure.label')), count: (n) => t('figure.dots', { n }) }) : null;
  // The figure's text alternative is said, not drawn: the room's layout rules treat it as its other spoken text.
  host.querySelector('.mu-fig__alt')?.setAttribute('data-sr', '');
  let scratch = null;               // a second renderer that is never on the page: it makes the graph's pictures
  const formulas = {};
  const asked = new Map();          // formula id -> 'loading' | 'missing'
  let shown = null;                 // { key, state, compact, stands: Map<markId, string[]> }
  let latest = null;                // the state of the last draw, shown when a transition comes to rest
  let lastSafe = null;
  let lastPlan = null;
  let failed = '';
  let disposed = false;
  let awayNote = false;             // the stage's note currently says the figure is put away for a rebuild
  let aside = false;               // the figure is not shown: the card needs the stage's room (a phone, own work owed)
  let lastScale = 0;                // px per unit of the sheet, as last placed
  let loads = 0;                    // pictures loaded so far: a transition knows by it whether a newer one replaced it

  /** A picture or a transition from the pattern, in one shape. */
  const made = (x, state) => (isObj(x?.fig) ? { fig: x.fig, trackers: x.trackers ?? pattern.trackersOf(state), formulas: list(x.formulas), look: isObj(x.look) && Number.isFinite(x.look.y0) && Number.isFinite(x.look.y1) ? x.look : null } : { fig: x, trackers: pattern.trackersOf(state), formulas: [] });

  // Which of the pattern's two sheets is drawn. Under a bottom sheet it is the compact one, made for that
  // stage. Beside a rail it is the wide one while its smallest text stays readable in the room there is,
  // else whichever reads larger; asked again only when the room changes size.
  let mode = { key: '', compact: false };
  function compactFor(state, opts) {
    if (cx.isSheet()) return true;
    const safe = measureSafeRect(els.stage, covers(false), PAD_RAIL);
    const key = `${Math.round(safe.w)}x${Math.round(safe.h)}`;
    if (mode.key === key) return mode.compact;
    // `room`: the stage's safe box, handed to the pattern so a wide sheet may fold to the stage's shape (A11).
    const room = { w: Math.round(safe.w), h: Math.round(safe.h) };
    const meta = (compact) => { try { const f = made(pattern.pictureOf(state, { ...opts, compact, room }), state).fig; return { size: f.size, text: leastText(f) }; } catch { return null; } };
    const wide = meta(false);
    if (!wide) return mode.compact;       // a state that cannot be drawn decides nothing
    mode = { key, room, compact: chooseSheet(safe, wide, meta(true)) === 'compact' };
    return mode.compact;
  }

  /** The picture could not be made: the last good one stays up, and the note says so in plain words. */
  function fail(e, what) {
    failed = String(e?.message ?? e).slice(0, 300);
    doc.documentElement.dataset.figureError = `${what}: ${failed}`.slice(0, 300);
    els.note.hidden = false;
    els.note.textContent = t(shown ? 'figure.stale' : 'figure.error');
  }

  /** Fetch the compiled formulas a picture names. A file that is missing or malformed is said once; the picture stays usable without it. */
  function need(ids) {
    const want = list(ids).filter((id) => typeof id === 'string' && FORMULA_ID.test(id) && !Object.hasOwn(formulas, id) && !asked.has(id));
    for (const id of want) {
      asked.set(id, 'loading');
      Promise.resolve().then(() => view.fetch(cx.formulaUrl(id))).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); }).then((raw) => {
        const faults = formulaFaults(raw, id);
        if (faults.length) throw new Error(faults[0]);
        formulas[id] = raw;
        asked.delete(id);
        // A formula that arrives while a transition plays waits for it to come to rest (atRest draws it).
        if (!disposed && !renderer.busy()) { shown = null; draw(cx.frame(), { node: cx.node() }); }
      }).catch((e) => {
        asked.set(id, 'missing');
        if (disposed) return;
        doc.documentElement.dataset.formulaError = `${id}: ${String(e?.message ?? e)}`.slice(0, 200);
        els.note.hidden = false;
        els.note.textContent = t('figure.formula');
      });
    }
  }

  /** @param {boolean} [forMode] false while the sheet is being chosen: the choice is made on the whole stage */
  function covers(forMode = true) {
    const s = els.stage.getBoundingClientRect();
    // Beside a rail the wide sheet has the whole stage: the run controls stand in its foot corner, which that
    // sheet leaves free (css/room.css), so the figure keeps one size and place from step to step. The compact
    // sheet, drawn large on a narrow stage, has no free corner: the controls' row at the foot is kept clear.
    if (!cx.isSheet()) return forMode && mode.compact ? [{ x: s.left, y: s.top + s.height - FOOT_ROW, w: s.width, h: FOOT_ROW }] : [];
    // Under a bottom sheet the run controls take the stage's top row while they show; a step with none gives the row to the figure.
    // (The row is as deep as the controls are drawn: their place differs between a phone and a tablet.)
    const foot = els.run && !els.run.hidden ? els.run.getBoundingClientRect().bottom - s.top + 6 : 0;
    const row = els.run && !els.run.hidden ? [{ x: s.left, y: s.top, w: s.width, h: Math.max(TOP_ROW, Number.isFinite(foot) ? foot : 0) }] : [];
    // The card too: while the learner's own work is owed its sheet may stand taller than its usual reach.
    return [sheetBand({ x: s.left, y: s.top, w: s.width, h: s.height }, sheetReach(s.height, view.innerHeight || s.height)), ...row, els.card];
  }
  /**
   * The figure's box: the sheet's own shape, as large as the stage leaves free; or, where that would make
   * it too small to read (a tall sheet in the short window above the card), a window as wide as the stage
   * that scrolls over the sheet.
   * @param {{ w: number, h: number }} size the sheet's size @param {{ y0: number, y1: number }|null} [span] heights on the sheet (its own units) to bring into the window
   */
  function place(size, span = null) {
    const sheet = cx.isSheet();
    lastSafe = measureSafeRect(els.stage, covers(), sheet ? PAD_SHEET : PAD_RAIL);
    let w = windowOf(lastSafe, size, sheet, shown?.text ?? undefined);
    if (w) { // a scrolling window starts below its "more" control's row, so the control never stands on the figure (X11)
      const s = els.stage.getBoundingClientRect();
      lastSafe = measureSafeRect(els.stage, [...covers(), { x: s.left, y: s.top, w: s.width, h: DOWN_ROW }], PAD_SHEET);
      w = windowOf(lastSafe, size, sheet, shown?.text ?? undefined);
    }
    const box = w?.box ?? fitHost(lastSafe, size) ?? lastSafe;
    lastScale = w ? w.scale : size?.w > 0 ? box.w / size.w : 0;
    // Where the card has taken the stage for the learner's own work, a sliver of figure says nothing: it steps
    // aside. So it does while an order is rebuilt from memory: the picture would give the order away.
    // (At every width: beside a rail the stage is then empty, and a line on it says why.)
    const recalling = doc.body.dataset.recall === 'on';
    aside = Boolean((sheet && box.h < MIN_WINDOW) || recalling);
    host.hidden = aside;
    if (recalling && !sheet) { els.note.hidden = false; els.note.textContent = t('figure.recall'); awayNote = true; }
    else if (awayNote) { els.note.hidden = true; awayNote = false; }
    host.style.left = `${box.x}px`; host.style.top = `${box.y}px`;
    host.style.width = `${Math.max(0, box.w)}px`; host.style.height = `${Math.max(0, box.h)}px`;
    paper.style.height = w ? `${w.paperH}px` : '100%';
    if (w) { host.dataset.scroller = ''; host.tabIndex = 0; host.setAttribute('role', 'region'); host.setAttribute('aria-label', t('figure.scroll')); } else { delete host.dataset.scroller; host.removeAttribute('tabindex'); host.removeAttribute('role'); host.removeAttribute('aria-label'); }
    if (w && span) host.scrollTop = scrollFor(span, w.scale, box.h, w.paperH);
    if (w) markMoreY(host); else delete host.dataset.more;
    // The control that brings the rest of the sheet up stands in the top row, at the left of the run controls.
    down.style.left = `${Math.round(box.x)}px`; down.style.top = '8px';
  }

  function rest(state) {
    if (disposed || !shown || renderer.busy()) return;
    renderer.show(0, undefined, pattern.trackersOf(state));
    shown.state = state;
  }
  /**
   * A transition ended. The settled picture of the newest state is put up in its place (so what stands on
   * the page is `pictureOf`, with any formula that arrived meanwhile), its labels are said again, and the run
   * goes on. `finished` false with no newer picture loaded since means a frame could not be drawn: that is
   * kept on record, apart from a transition a newer picture replaced (which says nothing here).
   */
  function atRest(finished, mine) {
    if (disposed || (!finished && mine !== loads)) return;
    if (!finished) doc.documentElement.dataset.figureTransitionError = `${shown?.key ?? ''}: a frame of the transition could not be drawn`.slice(0, 200);
    if (shown) shown.key = '';
    draw({ figure: latest }, { node: cx.node() });
    describe();
    cx.resume?.();
  }

  /**
   * @param {object} fv the pattern's frame; `fv.figure` is the state to draw
   * @param {{ withRect?: boolean, arrival?: 'reveal'|'jump'|null }} [o] `arrival`: how this state was reached; absent on a tick, a drag or a resize
   */
  function draw(fv, { withRect = true, arrival = null } = {}) {
    if (disposed) return;
    if (!usable) { els.note.hidden = false; els.note.textContent = t('figure.missing'); doc.documentElement.dataset.figureError = 'the pattern cannot draw its figure'; return; }
    try {
      const state = fv.figure;
      const compact = compactFor(state, { lang, formulas });
      const opts = { compact, lang, formulas, room: mode.room };
      const key = `${compact ? 'c' : 'w'}:${pattern.figureKey(state, { compact, room: mode.room })}`;
      const plan = planDraw({ shownKey: shown?.key ?? null, key, arrival, reduced: cx.reduced, hasPrev: Boolean(shown) && shown.compact === compact });
      latest = state;
      if (plan === 'trackers') {
        if (withRect) place(shown.size);
        rest(state);          // while a transition plays, the newest state waits for it to come to rest
        return;
      }
      lastPlan = plan;
      const m = made(plan === 'transition' ? pattern.transition(shown.state, state, opts) : pattern.pictureOf(state, opts), state);
      need(m.formulas);
      // What this picture has that the one before it had not: on a small screen the window moves there first.
      const settled = plan === 'transition' ? made(pattern.pictureOf(state, opts), state).fig : m.fig;
      // A pattern may say where to look ({ look: { y0, y1 } } beside its fig); else the room reads it from what changed.
      // What the learner may drag must be in the window; else a pattern may say where to look ({ look: { y0, y1 } }
      // beside its fig); else the room reads it from what changed.
      const free = typeof pattern.freeOf === 'function' ? pattern.freeOf(state) : null;
      const handle = free ? settled.objects.find((o) => o.id === free.markId && Number.isFinite(o.y)) : null;
      const span = (handle ? { y0: handle.y - 24, y1: handle.y + 24 } : null) ?? m.look ?? newSpan(shown?.objects ?? null, settled.objects);
      renderer.load(m.fig, formulas);
      loads += 1;
      shown = { key, state, compact, size: m.fig.size, text: leastText(settled), objects: settled.objects, stands: new Map(list(m.fig.objects).filter((o) => list(o.stands).length).map((o) => [o.id, o.stands])) };
      place(m.fig.size, span);
      failed = '';
      delete doc.documentElement.dataset.figureError;
      if (!cx.ui.modelError && ![...asked.values()].includes('missing') && !awayNote) els.note.hidden = true;
      if (plan === 'picture') { renderer.show(0, undefined, m.trackers); return; }
      // The beat starts from the learner's own values (a size they dragged), not from the figure's defaults.
      renderer.show(0, 0, m.trackers);
      const mine = loads;
      renderer.play(0).then((finished) => atRest(finished, mine));
    } catch (e) {
      fail(e, 'the figure could not be drawn');
    }
  }

  /** A figure lesson has no lifts: the row of handles is not there, so there is no dead control. */
  function paintLifts() { els.tools.hidden = true; els.tools.replaceChildren(); }

  const altText = () => host.querySelector('.mu-fig__alt')?.textContent ?? '';
  /** What the figure shows, for a listener: the labels written on it, in order. Ids are not words. */
  function describe() {
    // A text quoted in its source's language (text[lang]: a passage, a lemma) is read from the figure itself, in
    // that language; the description in the page's language lists the figure's own words only.
    const labels = [...host.querySelectorAll('svg.mu-fig text:not([lang])')].filter((n) => Number(n.getAttribute('opacity') ?? 1) > 0.5 && /[^\d\s.,−-]/.test(n.textContent)).map((n) => n.textContent.trim());
    els.desc.textContent = labels.length ? t('stage.shows', { list: [...new Set(labels)].join('; ') }) : t('stage.empty');
    growHandles(host, doc.defaultView);
  }

  // A mark and the number it stands for light each other (figure-light.js).
  attachLight({ host, card: els.card, pattern, renderer, signal, shown: () => shown });

  // ---- the learner's own hand on the figure ----------------------------------------------------------
  renderer?.onDrag(({ id, value }) => {
    if (disposed || !shown || typeof pattern.freeOf !== 'function') return;
    const free = pattern.freeOf(shown.state);
    if (free && free.markId === id && Number.isFinite(value)) cx.onFree?.(free.param, value);
  });

  function measured() {
    try {
      return framingOf(renderer.measure(), els.stage.getBoundingClientRect(), lastSafe, host.getBoundingClientRect(),
        { text: shown?.text ?? null, scale: lastScale, scrolls: Object.hasOwn(host.dataset, 'scroller') });
    } catch { return null; }
  }

  /** A node's picture for the reasoning graph, as an image that needs no style sheet; null where there is none. */
  function pictureUrl(id) {
    if (!usable || typeof pattern.thumbnailState !== 'function') return null;
    const state = pattern.thumbnailState(lesson, compiled, id, { lang })?.figure;
    if (!state) return null;
    // The pattern's thumbnail picture: the few marks that tell this step from its neighbours at the size of a stamp.
    // (A pattern that has none answers with its whole picture.)
    const m = made(pattern.pictureOf(state, { compact: false, thumb: true, lang, formulas }), state);
    scratch ??= cx.mountStageFigure(doc.createElement('div'), { label: '' });
    scratch.load(m.fig, formulas);
    scratch.show(0, undefined, m.trackers);
    const style = view.getComputedStyle(doc.documentElement);
    const svg = inlineInks(scratch.thumbnail(0), (ink) => style.getPropertyValue(`--mu-${ink}`));
    // The picture is its own key: two nodes share a stamp only when the pattern draws them the same marks
    // (the figure's key is the same for many nodes that the stamp tells apart; fix round 2).
    return { url: svgUrl(svg), key: svg };
  }

  return {
    draw, paintLifts, describe, pictureUrl,
    busy: () => Boolean(renderer?.busy()),
    settled: () => (renderer ? renderer.settled() : Promise.resolve()),
    /** In the stage's terms, for the tools: how the drawn figure fills the safe rectangle. */
    framing: () => { const m = measured(); return m ? { fill: m.fill, fillW: m.fillW, fillH: m.fillH, sheetW: m.sheetW, sheetH: m.sheetH, inSheetW: m.inSheetW, inSheetH: m.inSheetH, bands: m.bands, text: m.text, box: m.box, safe: m.safe, scrolls: m.scrolls, aside } : null; },
    info: () => { const m = measured(); return m ? { marks: m.marks, outside: m.outside } : null; },
    facts: () => ({
      safe: lastSafe ? { ...lastSafe } : null, sides: null, turned: null, orient: null, aside, desc: els.desc.textContent, alt: altText().length,
      figure: shown ? { key: shown.key, plan: lastPlan, compact: shown.compact, busy: renderer.busy(), failed, ...(measured() ?? {}), state: renderer.state(), formulas: Object.keys(formulas), missing: [...asked].filter(([, v]) => v === 'missing').map(([k]) => k), free: typeof pattern.freeOf === 'function' ? pattern.freeOf(shown.state) : null } : { failed: failed || (usable ? '' : 'no figure') },
    }),
    dispose() {
      if (disposed) return;
      disposed = true; renderer?.dispose(); scratch?.dispose(); host.remove(); down.remove();
      // Nothing of the figure stays on the page: not its mark on the body, its error on record, or its note.
      delete doc.body.dataset.view; delete doc.documentElement.dataset.figureError; delete doc.documentElement.dataset.figureTransitionError;
      if (failed || awayNote) els.note.hidden = true;
    },
  };
}
