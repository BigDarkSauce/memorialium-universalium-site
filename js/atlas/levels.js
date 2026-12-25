/**
 * The row of levels above the atlas map (a tab list): a press or an arrow key changes level, and on a narrow
 * screen, where the row scrolls, it says which end hides more (css/shell.css fades that end).
 */

/**
 * @param {Document} doc @param {(zoom: string) => void} toLevel
 * @returns {() => void} measure again which end of the row hides more (after the page changes size)
 */
export function wireLevels(doc, toLevel) {
  const track = doc.querySelector('.azoom');
  track.addEventListener('click', (ev) => { const tab = ev.target.closest('[data-zoom]'); if (tab) toLevel(tab.dataset.zoom); });
  track.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    const tabs = [...doc.querySelectorAll('[data-zoom]')];
    const next = tabs[(tabs.indexOf(doc.activeElement) + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    ev.preventDefault(); next.focus(); toLevel(next.dataset.zoom);
  });
  const mark = () => { const max = track.scrollWidth - track.clientWidth; track.dataset.more = max <= 1 ? 'none' : track.scrollLeft <= 1 ? 'end' : track.scrollLeft >= max - 1 ? 'start' : 'both'; };
  track.addEventListener('scroll', mark, { passive: true });
  return mark;
}

/** Mark one level's tab as the chosen one, and bring it into sight in its row. */
export function chooseLevel(doc, zoom, show = true) {
  for (const tab of doc.querySelectorAll('[data-zoom]')) {
    const on = tab.dataset.zoom === zoom;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && show) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
