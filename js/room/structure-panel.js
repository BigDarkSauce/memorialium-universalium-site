// The 3D panel of a step about a physical structure (a node's `structure`, js/core/reason/structure.js): a "3D" tool on the card
// opens the approved probe in embed mode in a frame over the stage. While it is open, moving to another node with a structure
// changes the view in place (a message to the frame) or loads the other probe; a node with none closes the panel, so the 3D
// never hides the figure a step is about. Close or Escape removes the frame, so its WebGL work stops, and focus goes back to the tool.
// The panel starts closed when the page loads; it is not part of the saved state. The frame's address comes only from the
// closed lists (structureSrc), so no lesson can point it anywhere else; messages are checked for origin and source both ways.
import { structureOf, structureSrc, nextStructure, readStructureReply } from '../core/reason/structure.js';

const SITE_ROOT = new URL('../../', import.meta.url);
const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

/**
 * @param {{ doc: Document, view: Window, els: { stage: HTMLElement, card: HTMLElement, go: HTMLElement }, lang: string, t: Function,
 *   signal: AbortSignal, nodeDef: (id: string) => object|null, stringOf: (k: string, fallback?: string) => string }} cx
 */
export function createStructurePanel(cx) {
  const { doc, view, els, t, signal } = cx;
  let panel = null; let frame = null; let whose = null; let closeBtn = null;
  let shown = null;      // { probe, view } in the frame now
  let owner = null;      // the node whose structure it is
  let loaded = false;
  let current = null;    // the node on the card
  const isOpen = () => Boolean(frame);
  const titleOf = (id) => cx.stringOf(`${id}.title`, id);
  const theme = () => {
    const set = doc.documentElement.dataset.theme;
    if (set === 'day' || set === 'night') return set;
    return view.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  };

  function build() {
    panel = el(doc, 'section', 's3d');
    panel.id = 's3d-panel';
    panel.setAttribute('aria-label', t('s3d.panel'));
    const bar = el(doc, 'div', 's3d__bar');
    whose = el(doc, 'p', 's3d__whose');
    whose.setAttribute('aria-live', 'polite');
    closeBtn = el(doc, 'button', 'tool tool--small', t('s3d.close'));
    closeBtn.type = 'button';
    closeBtn.dataset.close = 's3d';
    closeBtn.setAttribute('aria-label', t('s3d.closeLabel'));
    closeBtn.addEventListener('click', () => close(true), { signal });
    bar.append(whose, closeBtn);
    panel.append(bar);
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.isComposing) { e.stopPropagation(); close(true); } }, { signal });
    panel.hidden = true;
    els.stage.append(panel);
  }

  function load(s) {
    const src = structureSrc(s, { lang: cx.lang, theme: theme() });
    if (!src) return;
    frame?.remove();
    frame = el(doc, 'iframe', 's3d__frame');
    frame.title = t('s3d.frame', { title: titleOf(owner) });
    frame.setAttribute('referrerpolicy', 'no-referrer');
    loaded = false;
    frame.addEventListener('load', () => { loaded = true; }, { signal });
    frame.src = new URL(src, SITE_ROOT).href;
    panel.append(frame);
    shown = s;
  }

  function say() {
    if (!whose) return;
    whose.textContent = t('s3d.of', { title: titleOf(owner) });
  }

  function open(nodeId) {
    const s = structureOf(cx.nodeDef(nodeId));
    if (!s) return;
    if (!panel) build();
    owner = nodeId;
    panel.hidden = false;
    doc.documentElement.dataset.s3d = 'open';
    load(s);
    say();
    mark();
    closeBtn.focus();
  }

  function close(returnFocus) {
    if (!panel || !frame) return;
    frame.remove();               // the probe's document goes with it: no WebGL work is left running
    frame = null; shown = null; owner = null; loaded = false;
    panel.hidden = true;
    delete doc.documentElement.dataset.s3d;
    mark();
    if (returnFocus === 'go') els.go?.focus();
    else if (returnFocus) (els.card.querySelector('[data-structure3d]') ?? els.go)?.focus();
  }

  /** The card's tool, and the panel kept in step with the node on the card. Called after every card draw. */
  function paint(nodeId) {
    current = nodeId;
    const s = nodeId ? structureOf(cx.nodeDef(nodeId)) : null;
    if (s) {
      const row = els.card.querySelector('.card__meta');
      if (row && !row.querySelector('[data-structure3d]')) {
        const b = el(doc, 'button', 'tool tool--small', t('s3d.open'));
        b.type = 'button';
        b.dataset.structure3d = `${s.probe}:${s.view}`;
        b.setAttribute('aria-label', t('s3d.label'));
        b.setAttribute('aria-controls', 's3d-panel');
        b.addEventListener('click', () => (isOpen() ? close(true) : open(nodeId)));
        row.append(b);
      }
    }
    if (isOpen()) follow(nodeId, s);
    mark();
  }

  function follow(nodeId, s) {
    const next = nextStructure(shown, s);
    if (next.kind === 'view' && loaded && frame?.contentWindow) { frame.contentWindow.postMessage(next.message, view.location.origin); shown = s; owner = nodeId; }
    else if (next.kind === 'view' || next.kind === 'load') { owner = nodeId; load(s); }
    else if (next.kind === 'same') owner = nodeId;
    else if (next.kind === 'close') { close(panel.contains(doc.activeElement) ? 'go' : false); return; }
    if (frame) frame.title = t('s3d.frame', { title: titleOf(owner) });
    say();
  }

  function mark() {
    const b = els.card.querySelector('[data-structure3d]');
    if (b) b.setAttribute('aria-expanded', String(isOpen() && owner === current));
  }

  view.addEventListener('message', (ev) => {
    if (!frame || ev.origin !== view.location.origin || ev.source !== frame.contentWindow) return;
    if (readStructureReply(ev.data, shown?.probe)) close(true);
  }, { signal });
  const scheme = view.matchMedia?.('(prefers-color-scheme: dark)');
  scheme?.addEventListener?.('change', () => {
    if (frame && loaded && shown && !doc.documentElement.dataset.theme) frame.contentWindow?.postMessage({ type: 'mu-structure', probe: shown.probe, theme: theme() }, view.location.origin);
  }, { signal });
  signal.addEventListener('abort', () => { frame?.remove(); frame = null; }, { once: true });

  return { paint, isOpen, close: () => close(false), info: () => ({ open: isOpen(), probe: shown?.probe ?? null, view: shown?.view ?? null, owner }) };
}
