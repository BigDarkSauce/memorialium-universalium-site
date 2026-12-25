/** The words of s3.html's own markup, set in the page's language once at the start. */
import { fillLegend } from './card.js';

/** @param {Document} doc @param {(key: string) => string} t */
export function applyWords(doc, t) {
  const $ = (sel) => doc.querySelector(sel);
  doc.title = `${t('title')}: Memorialium Universalium`;
  $('.top__title').textContent = t('title');
  $('.qbar').setAttribute('aria-label', t('zoom.label'));
  for (const tab of doc.querySelectorAll('[data-zoom]')) tab.textContent = t(`zoom.${tab.dataset.zoom}`);
  const texts = { '[data-open="outline"]': 'tool.outline', '[data-open="record"]': 'tool.record', '[data-open="tasks"]': 'tool.tasks', '[data-view="fit"]': 'tool.fit', '[data-view="whole"]': 'tool.whole', '[data-demo]': 'demo.banner' };
  for (const [sel, key] of Object.entries(texts)) $(sel).textContent = t(key);
  const labels = { '[data-view="in"]': 'tool.in', '[data-view="out"]': 'tool.out', '.amap__tools': 'tool.view', '[data-view="whole"]': 'tool.whole.label', '[data-view="fit"]': 'tool.fit.label', '.amap': 'map.label', '.strip .alegend': 'legend.label' };
  for (const [sel, key] of Object.entries(labels)) $(sel).setAttribute('aria-label', t(key));
  fillLegend(doc, $('.strip .alegend'), t);
}
