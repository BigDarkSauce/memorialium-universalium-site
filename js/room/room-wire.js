// The room's listeners and observers, all tied to one signal: buttons, keys, the question bar's scroll,
// sizes that change, the page going away, a stage that fails. Nothing here decides; each calls the room.
import { attachKeys } from '../shell/keys.js';
import { markMore } from '../shell/questionbar.js';

/**
 * @param {{ doc: Document, view: Window, els: object, signal: AbortSignal, stage: object, t: Function, disposed: () => boolean }} cx
 * @param {{ api: object, openInfo: () => void, runAct: (what: string) => void, onBarScroll: (left: number) => void, onResize: () => void, save: () => void }} on
 * @returns {{ release: () => void }} `release` disconnects the size observer (the signal releases the rest)
 */
export function wireRoom({ doc, view, els, signal, stage, t, disposed }, on) {
  els.go.addEventListener('click', () => on.api.advance(), { signal });
  els.back.addEventListener('click', () => on.api.back(), { signal });
  els.forward.addEventListener('click', () => on.api.forward(), { signal });
  els.info.addEventListener('click', () => { if (!disposed()) on.openInfo(); }, { signal });
  els.run.addEventListener('click', (e) => { const b = e.target.closest?.('[data-run]'); if (b?.dataset.run && b.tagName === 'BUTTON') on.runAct(b.dataset.run); }, { signal });
  els.track.addEventListener('scroll', () => { markMore(els.track); on.onBarScroll(els.track.scrollLeft); }, { passive: true, signal });
  attachKeys(doc, (action) => on.api[action === 'next' ? 'advance' : action](), signal);
  const resize = new view.ResizeObserver(() => { if (!disposed()) on.onResize(); });
  resize.observe(els.stage);
  resize.observe(els.card);
  // The question bar's own width changes when its neighbours in the top bar do (the step count grows a
  // digit, a label is longer in another language): whether it has more to show is measured again then.
  const barResize = new view.ResizeObserver(() => { if (!disposed()) markMore(els.track); });
  barResize.observe(els.track);
  signal.addEventListener('abort', () => barResize.disconnect(), { once: true });
  view.addEventListener('pagehide', on.save, { signal });
  stage.onError?.((e) => { els.note.hidden = false; els.note.textContent = t('stage.error'); doc.documentElement.dataset.stageError = String(e?.message ?? e).slice(0, 200); });
  return { release: () => resize.disconnect() };
}
