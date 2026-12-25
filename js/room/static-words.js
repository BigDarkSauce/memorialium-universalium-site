// The words of the room that never change while it is open: said once, in the page's language.

/**
 * @param {Document} doc
 * @param {{ title: HTMLElement }} els
 * @param {(key: string, vars?: object) => string} t the room's words
 * @param {string} title the lesson's title
 */
export function sayStaticWords(doc, els, t, title) {
  els.title.textContent = title;
  doc.title = t('doc.title', { title });
  const say = (sel, k, attr) => { for (const n of doc.querySelectorAll(sel)) { if (attr) n.setAttribute(attr, t(k)); else n.textContent = t(k); } };
  say('[data-open="info"]', 'info.open'); say('[data-open="info"]', 'info.label', 'aria-label');
  say('[data-pointer-toggle]', 'pointer.lift');
  say('[data-act="home"]', 'home.open'); say('[data-act="home"]', 'home.label', 'aria-label');
  say('[data-act="back"]', 'back'); say('[data-act="back"]', 'back.label', 'aria-label');
  say('[data-act="forward"]', 'forward'); say('[data-act="forward"]', 'forward.label', 'aria-label');
  say('[data-nav="questions"]', 'nav.questions', 'aria-label'); say('.stage__canvas', 'canvas.label', 'aria-label');
  say('.top__count', 'count.label', 'aria-label'); say('[data-nav="graph"]', 'graph.label', 'aria-label'); say('.gstrip__scroll', 'graph.label', 'aria-label');
  say('[data-open="graph"]', 'graph.open'); say('[data-open="graph"]', 'graph.openLabel', 'aria-label');
  say('[data-close="graph"]', 'graph.close'); say('[data-zoom="in"]', 'graph.zoomIn', 'aria-label'); say('[data-zoom="out"]', 'graph.zoomOut', 'aria-label');
  say('[data-zoom="fit"]', 'graph.fit'); say('.gfull__help', 'graph.help'); say('.gstrip__outline', 'graph.outline', 'aria-label');
  say('.gfull__svg', 'graph.label', 'aria-label'); say('.gfull__legend', 'graph.legend', 'aria-label');
  say('[data-run="play"]', 'run.play'); say('[data-run="step"]', 'run.step'); say('[data-run="reset"]', 'run.reset'); say('.stage__run', 'run.label', 'aria-label');
}
