// The linked figures of a node. On a wide screen they stand in a dock at the foot of the stage, both in
// full, and the stage frames its subject above them; where the card is a bottom sheet each figure is a
// page of the sheet the learner turns to. A figure is mounted only at a node that uses it.
import { maybe } from './words.js';
import { nameOf } from './names.js';
import { sheetReach, SHEET_KEPT } from '../shell/layout.js';

const COMPACT_BELOW = 760;     // px of stage width under which a figure is asked for its compact form
// A figure's page of the sheet: the handle row, the page row, the sheet's padding and gaps stand above it.
const SHEET_FIGURE = Object.freeze({ chrome: 148, min: 120, max: 200, aspect: 320 / 200 });
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {object} cx the room's shared context; cx.mountFigure is js/figure's mountFigure or null
 */
export function createFigures(cx) {
  const { doc, els, lesson, lang, t } = cx;
  const figures = new Map();
  const names = (id, fallback) => nameOf(lesson.strings, lang, 'name', id, maybe(t, `name.${id}`, fallback));
  let shownKinds = [];

  /** The figure's data with its labels in the room's language: names come by id from the lesson's or the room's words. */
  function wordsFor(figure) {
    return {
      ...figure,
      tokenName: names(figure.token, figure.tokenName),
      bars: list(figure.bars).map((b) => ({ ...b, label: names(b.id, b.label) })),
      ...(figure.trace ? { trace: { ...figure.trace, label: names(figure.trace.observable, figure.trace.label) } } : {}),
    };
  }

  function mount(kind) {
    if (figures.has(kind)) return figures.get(kind);
    const host = doc.createElement('div');
    host.className = 'figs__item';
    host.dataset.figure = kind;
    const compact = els.stage.getBoundingClientRect().width < COMPACT_BELOW || cx.isSheet();
    const mounted = cx.mountFigure(host, kind, { label: maybe(t, `fig.${kind}`, kind), compact });
    // Pointing at a mark lights the marks of the same stage bodies in every figure.
    mounted.onHover?.((mark) => { for (const f of figures.values()) f.mounted.highlight?.(mark?.ids ?? []); });
    // The host takes the drawing's own shape (a compact figure is flatter), so the figure fills it.
    const vb = host.querySelector('svg')?.viewBox?.baseVal;
    const aspect = vb && vb.width > 0 && vb.height > 0 ? vb.width / vb.height : SHEET_FIGURE.aspect;
    host.style.aspectRatio = `${Math.round(aspect * 1000)} / 1000`;
    const entry = { host, mounted, aspect };
    figures.set(kind, entry);
    return entry;
  }

  function update(fv) {
    if (!fv.figure || !shownKinds.length) return;
    const data = wordsFor(fv.figure);
    for (const kind of shownKinds) figures.get(kind)?.mounted.update(data);
  }

  /**
   * Put the figures of this node where they belong.
   * @param {object} fv the pattern's frame
   * @param {string[]} kinds the figures this node uses
   * @param {string|null} page the figure the sheet is turned to, or null
   * @returns {{ kinds: string[], sheetNode: HTMLElement|null }} what the card must offer and hold
   */
  function place(fv, kinds, page) {
    const usable = cx.mountFigure && fv.figure && fv.ids.length ? kinds : [];
    try {
      for (const kind of usable) mount(kind);
    } catch (e) {
      doc.documentElement.dataset.figureError = String(e?.message ?? e).slice(0, 200);
      shownKinds = [];
      els.figs.hidden = true;
      return { kinds: [], sheetNode: null };
    }
    shownKinds = usable;
    const sheet = cx.isSheet();
    const inDock = sheet ? [] : usable;
    els.figs.hidden = inDock.length === 0;
    const want = inDock.map((kind) => figures.get(kind).host);
    if (els.figs.children.length !== want.length || want.some((n, i) => els.figs.children[i] !== n)) els.figs.replaceChildren(...want);
    els.figs.setAttribute('aria-label', t('fig.scroll'));
    update(fv);
    const sheetNode = sheet && page && usable.includes(page) ? figures.get(page).host : null;
    for (const kind of usable) {
      const host = figures.get(kind).host;
      if (host !== sheetNode) { host.style.removeProperty('width'); host.style.removeProperty('height'); continue; }
      // On its page of the sheet the figure takes what the sheet's tallest reach leaves under the handle and the page row.
      const stage = els.stage.getBoundingClientRect();
      const h = Math.round(Math.max(SHEET_FIGURE.min, Math.min(SHEET_FIGURE.max, sheetReach(stage.height, cx.view.innerHeight || stage.height, { keptShare: SHEET_KEPT.owed }) - SHEET_FIGURE.chrome)));
      host.style.height = `${h}px`;
      host.style.width = `${Math.round(Math.min(h * figures.get(kind).aspect, stage.width - 32))}px`;
    }
    return { kinds: usable, sheetNode };
  }

  return {
    place, update,
    labelOf: (kind) => maybe(t, `fig.short.${kind}`, maybe(t, `fig.${kind}`, kind)),
    dispose() { for (const f of figures.values()) f.mounted.dispose?.(); figures.clear(); },
  };
}
