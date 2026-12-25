/**
 * Transitions between places (title, hall, course room, lesson). One veil stands over the page: a
 * sheet of paper, two door leaves, a gallery of arches, and a tray that carries one picture from a
 * place to the next (the chart of a course, which is drawn on its scroll's sheet in the hall and
 * on the course room's page). Every move is a Web Animation of transform or opacity (run by the
 * compositor, timed by the wall clock, no frame callbacks, no layout). The veil never takes a
 * click, and any key or press ends the running move at once, so the reader is never kept waiting.
 * Under reduced motion every transition is one short fade.
 *
 * main.js calls `leave(kind, { from, to })` before a place is taken down and `arrive(kind, { from, to })`
 * once the next is built. A place that plays its own arrival (the hall: the walk in through the
 * door, the scroll going back to its cradle) hands it over with `onArrive`.
 */
import { h } from './dom.js';
import { TIMING, transitionTime } from './model/places.js';

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_IN = 'cubic-bezier(0.32, 0, 0.67, 0)';
const EASE_OUT = 'cubic-bezier(0.33, 1, 0.68, 1)';
const BAYS = 6;
const SHUT = 'perspective(1400px) rotateY(0deg)';
const OPEN_L = 'perspective(1400px) rotateY(-104deg)';
const OPEN_R = 'perspective(1400px) rotateY(104deg)';
/**
 * Going into a lesson from the map is a short step forward, as through a doorway: the map leans in a
 * little at the station (`push`), the lesson room comes up out of that point from just smaller than the
 * window (`room`) while the map goes on past the eye and dissolves (`through`). No frame is a raw
 * enlarged crop of the map.
 */
export const ENTER = Object.freeze({ push: 1.22, through: 1.7, room: 0.9 });

const leafEl = (side) => h(`div.mu-veil__leaf.mu-veil__leaf--${side}`, null,
  h('span.mu-veil__panel'), h('span.mu-veil__panel.mu-veil__panel--tall'), h('span.mu-veil__panel'),
  h('i.mu-veil__hinge'), h('i.mu-veil__hinge'), h('i.mu-veil__handle'));

/**
 * @param {{ calm: () => boolean }} o `calm` says whether motion is reduced
 */
export function createPlaces({ calm }) {
  const paper = h('div.mu-veil__paper');
  const leaves = [leafEl('l'), leafEl('r')];
  const doors = h('div.mu-veil__doors', null, leaves);
  const bays = Array.from({ length: BAYS }, () => h('div.mu-veil__bay'));
  const gallery = h('div.mu-veil__gallery', null, bays);
  const tray = h('div.mu-veil__tray');
  const note = h('p.mu-veil__note.mu-caption', { role: 'status' });
  const veil = h('div.mu-veil', { 'aria-hidden': 'true' }, paper, gallery, doors, tray, note);
  document.body.append(veil);

  let running = [];
  let noteTimer = 0;
  let hurry = false;      // the reader pressed something during a move: what is left of it is cut short
  let carried = null;     // { node, rect }: the picture on the tray
  let arrival = null;     // a place's own way in
  let spot = null;        // the point of the window a lesson was opened from
  const root = document.documentElement;
  const moving = (on) => { if (on) root.dataset.moving = '1'; else delete root.dataset.moving; };

  /** Run one animation; resolves when it ends or is finished early. Its end state is kept as a style, then the animation is dropped. */
  function play(node, frames, ms, o = {}) {
    if (!node || typeof node.animate !== 'function') return Promise.resolve();
    const anim = node.animate(frames, { duration: hurry ? 1 : Math.max(1, ms), easing: o.easing ?? EASE, delay: hurry ? 0 : o.delay ?? 0, fill: 'both' });
    running.push(anim);
    return anim.finished.then(() => {
      const last = frames[frames.length - 1];
      if (o.keep !== false) for (const [k, v] of Object.entries(last)) if (k !== 'offset' && k !== 'easing') node.style[k] = v;
      anim.cancel();
      running = running.filter((a) => a !== anim);
    }, () => { running = running.filter((a) => a !== anim); });
  }
  const set = (node, styles) => { for (const [k, v] of Object.entries(styles)) node.style[k] = v; };
  const reset = () => {
    set(doors, { opacity: '0' });
    set(gallery, { opacity: '0' });
    for (const leaf of leaves) leaf.style.transform = '';
  };
  const finish = () => { for (const a of [...running]) { try { a.finish(); } catch { /* an animation with no end cannot be finished; it is cancelled with the veil */ } } };
  const onUser = () => { if (running.length) { hurry = true; finish(); } };
  window.addEventListener('keydown', onUser, true);
  window.addEventListener('pointerdown', onUser, true);

  const fade = (to, ms, o) => play(paper, [{ opacity: String(1 - to) }, { opacity: String(to) }], ms, o);

  /** Put a picture on the tray, standing exactly where `rect` is in the window. It stays over the paper until dropped. */
  function carry(node, rect) {
    drop();
    node.classList.add('mu-veil__carried');
    const kept = {};
    for (const side of ['left', 'top', 'width', 'height']) { kept[side] = rect[side]; node.style[side] = `${rect[side]}px`; }
    tray.append(node);
    carried = { node, rect: kept, at: kept };
  }
  function drop() {
    carried?.node.remove();
    carried = null;
  }
  /** Move what the tray carries from where it stands now to another place of the window. */
  function settle(rect, ms, easing = EASE) {
    if (!carried) return Promise.resolve();
    const from = carried.rect;
    const tf = (r) => `translate(${r.left - from.left}px, ${r.top - from.top}px) scale(${r.width / Math.max(1, from.width)}, ${r.height / Math.max(1, from.height)})`;
    const now = carried.at;
    const { left, top, width, height } = rect;
    carried.at = { left, top, width, height };
    return play(carried.node, [{ transform: tf(now) }, { transform: tf(rect) }], ms, { easing });
  }
  /** Where the course room drew its chart last, for a window of this size: the opening of a scroll grows its chart to it. */
  let chartAt = null;
  const remember = ({ left, top, width, height }) => { chartAt = { vw: window.innerWidth, vh: window.innerHeight, rect: { left, top, width, height } }; };

  /** Where a lesson's station stands on the map now on the page, and the page itself. */
  function station(unit) {
    const page = document.querySelector('.mu-map');
    const mark = unit ? document.querySelector(`.mu-chart__station[data-unit="${CSS.escape(unit)}"]`) : null;
    if (!page || !mark) return null;
    const r = (mark.querySelector('circle') ?? mark).getBoundingClientRect();
    const box = page.getBoundingClientRect();
    return { page, x: r.left + r.width / 2, y: r.top + r.height / 2, ox: r.left + r.width / 2 - box.left, oy: r.top + r.height / 2 - box.top };
  }

  async function leave(kind, ctx = {}) {
    const time = transitionTime(kind, calm());
    hurry = false;
    moving(true);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.textContent = 'Preparing the room…'; }, time.leave + TIMING.note);
    spot = null;
    if (kind === 'boot' || kind === 'dive') { set(paper, { opacity: '1' }); return; }
    if (calm()) {
      // without motion the map stays in view, unmoved, while the lesson is built behind it: no blank sheet
      const st = kind === 'sheet' ? station(ctx.to?.unit) : null;
      if (st) carry(st.page.cloneNode(true), st.page.getBoundingClientRect());
      await fade(1, time.leave);
      return;
    }
    if (kind === 'door') {
      // the two leaves swing shut over the title page; the hall is built behind them
      set(doors, { opacity: '1' });
      await Promise.all([
        play(leaves[0], [{ transform: OPEN_L }, { transform: SHUT }], TIMING.irisShut),
        play(leaves[1], [{ transform: OPEN_R }, { transform: SHUT }], TIMING.irisShut),
      ]);
      return;
    }
    if (kind === 'shelve') {
      // the chart of the room is taken along: in the hall it is the picture on the scroll's sheet
      const chart = document.querySelector('.mu-map .mu-chart');
      if (chart) { remember(chart.getBoundingClientRect()); carry(chart.cloneNode(true), chart.getBoundingClientRect()); }
      await fade(1, TIMING.fadeOut);
      return;
    }
    if (kind === 'gallery') {
      await fade(1, TIMING.fadeOut);
      set(gallery, { opacity: '1' });
      // the arches come at the eye one after another, faster and faster, into white
      await Promise.all([
        ...bays.map((bay, i) => play(bay, [{ transform: 'scale(0.12)', opacity: '0' }, { transform: 'scale(0.5)', opacity: '1', offset: 0.35 }, { transform: 'scale(7)', opacity: '0' }], TIMING.galleryRun * 0.62, { easing: EASE_IN, delay: (i * TIMING.galleryRun * 0.38) / (BAYS - 1), keep: false })),
        play(gallery, [{ opacity: '1' }, { opacity: '1', offset: 0.62 }, { opacity: '0' }], TIMING.galleryRun, { easing: 'linear' }),
      ]);
      return;
    }
    if (kind === 'sheet') {
      // the map is dived into at the station of the lesson
      const st = station(ctx.to?.unit);
      if (st) {
        spot = { x: st.x, y: st.y };
        const chart = st.page.querySelector('.mu-chart');
        if (chart) remember(chart.getBoundingClientRect());
        // a copy of the map goes on the tray and is dived into at the station; it stays, enlarged, while the lesson is built
        // under the paper, so the window is never a blank sheet; the lesson then grows out of that point
        const ghost = st.page.cloneNode(true);
        carry(ghost, st.page.getBoundingClientRect());
        ghost.style.transformOrigin = `${st.ox}px ${st.oy}px`;
        await Promise.all([
          play(ghost, [{ transform: 'scale(1)' }, { transform: `scale(${ENTER.push})` }], TIMING.stationDive, { easing: EASE_IN }),
          fade(1, TIMING.stationDive * 0.5, { delay: TIMING.stationDive * 0.2 }),
        ]);
        return;
      }
    }
    if (kind === 'roll') {
      const rail = document.querySelector('.mu-room__rail');
      await Promise.all([fade(1, TIMING.rollUp), play(rail, [{ transform: 'none' }, { transform: 'translateY(-12px) scaleY(0.06)' }], TIMING.rollUp, { easing: EASE_IN, keep: false })]);
      return;
    }
    await fade(1, time.leave);
  }

  async function arrive(kind, ctx = {}) {
    clearTimeout(noteTimer);
    note.textContent = '';
    const time = transitionTime(kind, calm());
    const own = arrival;
    arrival = null;
    try {
      if (calm()) {
        reset();
        if (carried && kind === 'sheet') await Promise.all([fade(0, time.arrive), play(carried.node, [{ opacity: '1' }, { opacity: '0' }], time.arrive)]);
        else { drop(); await fade(0, time.arrive); }
        return;
      }
      if (kind === 'door') {
        set(paper, { opacity: '0' });
        await Promise.all([
          play(leaves[0], [{ transform: SHUT }, { transform: OPEN_L }], TIMING.leaves, { delay: 250 }),
          play(leaves[1], [{ transform: SHUT }, { transform: OPEN_R }], TIMING.leaves, { delay: 250 }),
          own ? own() : null,
        ]);
        return;
      }
      if (kind === 'shelve' && own) { await own(); return; }
      if (kind === 'dive') {
        // the chart from the scroll's sheet is set down where the room draws the same chart
        const chart = document.querySelector('.mu-map .mu-chart');
        if (carried && chart) {
          chart.style.opacity = '0';
          remember(chart.getBoundingClientRect());
          await Promise.all([settle(chart.getBoundingClientRect(), TIMING.setDown * 0.75), fade(0, TIMING.setDown, { easing: EASE_OUT })]);
          chart.style.opacity = '';
          return;
        }
      }
      if (kind === 'gallery') {
        const stage = document.querySelector('.mu-hall__stagewrap');
        await Promise.all([fade(0, TIMING.galleryEmerge, { easing: EASE_OUT }), play(stage, [{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], TIMING.galleryEmerge, { easing: EASE_OUT, keep: false })]);
        return;
      }
      if (kind === 'sheet') {
        // the lesson room grows out of the point of the map it was opened from, and its rail unrolls
        const rail = document.querySelector('.mu-room__rail');
        const room = document.querySelector('.mu-room');
        if (room && spot) { const box = room.getBoundingClientRect(); room.style.transformOrigin = `${spot.x - box.left}px ${spot.y - box.top}px`; }
        await Promise.all([
          fade(0, TIMING.fadeIn),
          carried ? play(carried.node, [{ transform: `scale(${ENTER.push})`, opacity: '1' }, { transform: `scale(${ENTER.through})`, opacity: '0' }], TIMING.sheetUnroll * 0.5, { easing: EASE_OUT }) : null,
          room && spot ? play(room, [{ transform: `scale(${ENTER.room})`, opacity: '0' }, { transform: 'scale(1)', opacity: '1' }], TIMING.sheetUnroll * 0.6, { easing: EASE_OUT, keep: false }) : null,
          play(rail, [{ transform: 'translateY(24px) scaleY(0.06)' }, { transform: 'none' }], TIMING.sheetUnroll, { easing: EASE_OUT, keep: false }),
        ]);
        if (room) room.style.transformOrigin = '';
        return;
      }
      if (kind === 'roll') {
        // the map draws back from the station of the lesson just left
        const st = station(ctx.from?.unit);
        if (st) {
          st.page.style.transformOrigin = `${st.ox}px ${st.oy}px`;
          await Promise.all([fade(0, time.arrive, { easing: EASE_OUT }), play(st.page, [{ transform: `scale(${ENTER.push})` }, { transform: 'scale(1)' }], time.arrive + 160, { easing: EASE_OUT, keep: false })]);
          st.page.style.transformOrigin = '';
          return;
        }
      }
      await fade(0, time.arrive);
    } finally {
      reset();
      drop();
      spot = kind === 'sheet' ? null : spot;
      set(paper, { opacity: '0' });
      moving(false);
    }
  }

  reset();
  set(paper, { opacity: '0' });
  return {
    leave, arrive, finish, carry, drop, settle, play,
    /** Where the course room's chart stood last, in a window of the size it has now; null when not known. */
    get chartAt() { return chartAt && chartAt.vw === window.innerWidth && chartAt.vh === window.innerHeight ? chartAt.rect : null; },
    /** The sheet of paper, for a place that plays its own way out (the hall's scroll opening). */
    paper,
    /** What the tray carries, or null. */
    get carried() { return carried; },
    /** A place built for an arrival says how it is entered: `fn` runs when the veil would lift. */
    onArrive(fn) { arrival = fn; },
    /** Keep the paper up: the next place arrives out of it. */
    hold() { set(paper, { opacity: '1' }); moving(true); },
    release() { set(paper, { opacity: '0' }); drop(); moving(false); },
    get busy() { return running.length > 0; },
  };
}

/**
 * One fold of the parchment turning to the next: the rail's step slides out from under its top edge.
 * The step's way on (Back, Next) is pinned where the hand is (css/app.css .mu-way) and stays still: it is not
 * animated, and neither is the box holding it, since a moving box would carry a pinned bar away with it.
 * @param {Element|null} node the element holding the step's text
 * @param {boolean} calm
 */
export function unfold(node, calm) {
  if (!node || calm) return;
  for (const part of node.children) {
    if (part.matches('.mu-way') || typeof part.animate !== 'function') continue;
    part.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: TIMING.fold, easing: EASE_OUT });
  }
}
