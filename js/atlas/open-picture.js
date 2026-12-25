/**
 * The picture of the opened node, off the map: in the card on a wide screen, where a figure lesson's node
 * plays the figure itself over its still, and just above the sheet on a narrow one. The map's own cards are
 * never covered by it.
 */

/**
 * @param {{ root: HTMLElement, stage: HTMLElement, card: HTMLElement, peek: HTMLImageElement, lang: string,
 *   reduced: () => boolean, label: () => string }} cx
 * @returns {{ live: (host: HTMLElement, lesson: string, node: string) => void, peek: (url: string|null) => void }}
 */
export function createOpenPicture(cx) {
  let alive = null;      // the live figure of the opened node, if its lesson can play one
  // The picture above the sheet follows the sheet's height as the card changes.
  const sheetHeight = () => cx.stage.style.setProperty('--atlas-sheet', `${Math.round(cx.card.getBoundingClientRect().height)}px`);
  new ResizeObserver(sheetHeight).observe(cx.card);
  return Object.freeze({
    /** Play a figure lesson's figure over its still in the card; if that cannot be done the still stays. */
    live(host, lessonId, node) {
      alive?.dispose(); alive = null;
      import('./live-figure.js').then((m) => m.createLiveFigure(host, { lesson: lessonId, lang: cx.lang, reduced: cx.reduced, label: cx.label() })).then((fig) => {
        if (!host.isConnected) { fig.dispose(); return null; }
        alive = fig;
        return fig.loop(node);
      }).catch((error) => { cx.root.dataset.liveError = String(error?.message ?? error).slice(0, 200); });
    },
    /** On a narrow screen the opened node's picture stands just above the sheet; with no picture it is put away. */
    peek(url) {
      cx.peek.hidden = !url;
      if (url) cx.peek.src = url; else cx.peek.removeAttribute('src');
      cx.stage.style.setProperty('--atlas-sheet', `${Math.round(cx.card.getBoundingClientRect().height)}px`);
      if (!url) { alive?.dispose(); alive = null; }
    },
  });
}
