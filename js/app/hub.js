/**
 * The hub: the app's home. It is the hall (js/app/hall/index.js), or the same library as a plain
 * list (hub-list.js): the path for a screen reader, a narrow window, or anyone who prefers it.
 * `L` turns from one to the other, and the choice is remembered. Every action of the hall on a
 * volume (open, move to a shelf, export, remove with undo, add a document) is also in the list.
 */
import { fill } from './dom.js';

const NARROW = 760;   // below this width the hall has no room for a bookcase: the list is shown

/**
 * @param {object} app the app context
 * @param {object} route
 * @param {HTMLElement} host
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host) {
  let inner = null;
  let turning = false;
  const mount = async (view) => {
    inner?.destroy?.();
    inner = null;
    fill(host);
    window.scrollTo(0, 0);
    const mod = view === 'list' ? await import('./hub-list.js') : await import('./hall/index.js');
    inner = await mod.show(app, route, host, view === 'list' ? { onHall: () => turn('hall') } : { onList: () => turn('list') });
  };
  async function turn(view) {
    if (turning) return;
    turning = true;
    try {
      await app.saveHall({ view });
      await app.places.leave('fade');
      await mount(view);
    } finally {
      turning = false;
      app.places.arrive('fade');
    }
  }
  const stored = (await app.hall()).view;
  await mount(stored === 'list' || window.innerWidth < NARROW ? 'list' : 'hall');
  return { destroy() { inner?.destroy?.(); } };
}
