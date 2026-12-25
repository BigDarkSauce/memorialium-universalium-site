/**
 * Boot and the one persistent view. The address decides what is on screen; every state of the app
 * can be reached, reloaded and shared by its URL (route.js). A place is rebuilt from data each
 * time it is entered, and a view that can take a new address without rebuilding (the room moving
 * from step to step) is updated in place.
 *
 * A change of place is joined by a transition (place.js): the old place leaves under a veil, the new one
 * is built behind it and shown only when it is whole.
 *
 * Test hook: window.__mu = { ready, whenReady, route, state }; <html data-moving> while a transition runs.
 */
import { createRouter, titleRoute, hubRoute, nearestRoute } from './route.js';
import { createContext } from './context.js';
import { seedExamples } from './seed.js';
import { h, fill, notice, linkButton, toast, messageOf } from './dom.js';
import { createPlaces } from './place.js';
import { transitionKind } from './model/places.js';
import { hallWords } from './hall/words.js';

const VIEWS = Object.freeze({
  title: () => import('./title.js'),
  hub: () => import('./hub.js'),
  settings: () => import('./settings.js'),
  course: () => import('./map.js'),
  step: () => import('./room.js'),
});
/**
 * Where the keyboard starts in each place as soon as it is built: its first meaningful control, never the
 * bare page. The first selector that finds a visible element wins. It is tried once the place is whole and
 * again once its arrival has played, and never moves focus the reader has already put somewhere.
 */
export const FIRST_FOCUS = Object.freeze({
  title: ['.mu-toc a.mu-toc__row', '.mu-toc button.mu-toc__row'],
  hub: ['.mu-hall .mu-scroll.is-selected', '.mu-hall .mu-scroll.is-noticed', '.mu-hall .mu-scroll', '.mu-hall [data-act="add"]',
    '.mu-volume [data-act="continue"]', '.mu-volume [data-act="begin"]', '.mu-hub [data-act="add"]', '#app main a[href]', '#app a[href]', '#app button'],
  course: ['.mu-map [data-act="begin"]', '.mu-chart__station', '#app a[href]'],
  step: ['.mu-room [data-act="next"]', '.mu-room [data-act="onward"]', '.mu-room [data-act="finish"]', '.mu-room__title'],
  settings: ['#app input', '#app button'],
});

/**
 * The room's stage on a phone is a screen less the head, the transport row and the step's way on (css/app.css).
 * The row's height changes with what it holds (a scene's dock) and the way on is drawn again with every step,
 * so both are measured here: --mu-transport-px on the room, --mu-way-px on the page (0 wherever the way on is
 * not a bar of its own at the foot of the screen; the page keeps that much clear when it scrolls).
 */
let fitting = [];
function fitTransport() {
  for (const o of fitting) o.disconnect();
  fitting = [];
  const page = document.documentElement;
  page.style.removeProperty('--mu-way-px');
  const room = document.querySelector('.mu-room');
  const row = room?.querySelector('.mu-room__transport');
  const rail = room?.querySelector('.mu-room__rail');
  if (!room || typeof ResizeObserver !== 'function') return;
  let way = null;
  const measure = () => {
    if (row) room.style.setProperty('--mu-transport-px', `${Math.ceil(row.getBoundingClientRect().height)}px`);
    const bar = way && getComputedStyle(way).position === 'fixed' ? Math.ceil(way.getBoundingClientRect().height) : 0;
    page.style.setProperty('--mu-way-px', `${bar}px`);
  };
  const sizes = new ResizeObserver(measure);
  const watch = () => {
    const next = rail?.querySelector('.mu-way') ?? null;
    if (next !== way) { if (way) sizes.unobserve(way); way = next; if (way) sizes.observe(way); }
    measure();
  };
  for (const node of [room, row]) if (node) sizes.observe(node);
  const swaps = typeof MutationObserver === 'function' ? new MutationObserver(watch) : null;
  if (rail) swaps?.observe(rail, { childList: true, subtree: true });
  fitting = [sizes, swaps].filter(Boolean);
  watch();
}

/**
 * On a phone the way on is a bar at the foot of the screen under the scene and its dock. A reader who scrolled
 * down to answer a question and then pressed Next is brought back to the stage: the new step is shown with its
 * Next on one screen, never off above the window.
 */
function keepStageInView(before, route, calm) {
  if (route.name !== 'step' || before?.name !== 'step' || before.step === route.step) return;
  const way = document.querySelector('.mu-room .mu-way');
  const stage = document.querySelector('.mu-room__stage');
  if (!way || !stage || getComputedStyle(way).position !== 'fixed') return;
  if (stage.getBoundingClientRect().top < -1) window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
}

/** Put the keyboard on a place's first control, unless the reader has already put it somewhere. */
function focusFirst(name) {
  const active = document.activeElement;
  if (active && active !== document.body && active !== document.documentElement && active.id !== 'app') return;
  for (const sel of FIRST_FOCUS[name] ?? []) {
    const el = [...document.querySelectorAll(sel)].find((n) => n.getClientRects().length > 0 && !n.closest('[inert], [hidden], [aria-hidden="true"]'));
    if (el) { el.focus({ preventScroll: true }); return; }
  }
}

const APP_CSS = ['./css/app.css', './css/hall.css', './css/hall-dress.css'];

/** The app's own stylesheet is added here because index.html belongs to the shell. */
function loadStyles() {
  if (document.querySelector('link[data-mu-app]')) return Promise.resolve();
  return Promise.all(APP_CSS.map((href) => new Promise((resolve) => {
    const link = h('link', { rel: 'stylesheet', href, dataset: { muApp: '1' } });
    link.addEventListener('load', () => resolve());
    link.addEventListener('error', () => resolve());
    document.head.append(link);
  })));
}

function bootText(text) {
  const node = document.getElementById('mu-boot-text');
  if (node) node.textContent = text;
}

function faultPage(host, head, detail, app) {
  fill(host, h('div.mu-page.mu-page--narrow', null,
    h('header.mu-page__head', null, h('p.mu-caps', null, 'Memorialium Universalium'), h('h1', null, 'This page could not be shown')),
    notice('fault', head, detail),
    h('p', { style: { 'margin-top': 'var(--mu-space-5)' } }, linkButton('Back to the library', app ? app.href(hubRoute()) : '#/hub'))));
}

async function boot() {
  const host = document.getElementById('app');
  const hook = { ready: false, route: null, state: { view: 'boot' }, whenReady: null };
  let settle;
  hook.whenReady = new Promise((resolve) => { settle = resolve; });
  window.__mu = hook;

  await loadStyles();
  let app;
  try {
    app = await createContext();
  } catch (err) {
    faultPage(host, 'The study could not be opened.', messageOf(err), null);
    hook.state = { view: 'fault', fault: messageOf(err) };
    return;
  }
  Object.defineProperty(hook, 'state', { get: () => app.state, configurable: true });
  hook.app = app;

  let current = null;       // { name, view }
  let from = null;          // the name of the place last shown
  let fromRoute = null;     // and its whole address
  let turn = Promise.resolve();
  app.places = createPlaces({ calm: () => app.reducedMotion });
  app.transition = null;    // a place that has played its own way out says so here ('dive')

  const enter = async (route) => {
    hook.ready = false;
    hook.route = route;
    // an address that is not one: a step address with a bad number goes to the nearest step of that room, anything else to the title page
    if (route.name === 'unknown') { app.router.go(nearestRoute(route.hash) ?? titleRoute(), { replace: true }); return; }
    let kind = null;
    let ctx = {};
    try {
      if (current && current.name === route.name && typeof current.view.update === 'function' && (await current.view.update(route)) === true) { keepStageInView(fromRoute, route, app.reducedMotion); return; }
      kind = transitionKind(from, route.name, app.transition);
      app.transition = null;
      ctx = { from: fromRoute, to: route };
      await app.places.leave(kind, ctx);
      if (current) { try { current.view.destroy?.(); } catch { /* a view that fails to leave must not block the next */ } }
      current = null;
      app.state = { view: route.name, loading: true };
      const mod = await VIEWS[route.name]();
      fill(host);
      window.scrollTo(0, 0);
      // how this place is being entered, for a place that plays its own arrival (the hall)
      app.arriving = { kind, from: fromRoute };
      const view = await mod.show(app, route, host);
      current = { name: route.name, view: view ?? {} };
      fitTransport();
      // the place is whole (built behind the veil): the keyboard goes to it now, not only once its arrival has played
      // (platform r5 G: after Enter into the hall focus was the bare page for 1.6 s, on the way back to the map for under 1 s)
      focusFirst(route.name);
      if (route.name === 'course' || route.name === 'step') app.saveHall({ lastRoom: route.course }).catch(() => undefined);
    } catch (err) {
      current = null;
      app.state = { view: 'fault', fault: messageOf(err) };
      faultPage(host, `The ${route.name === 'step' ? 'lesson room' : route.name === 'course' ? 'course map' : route.name} failed to open.`, messageOf(err), app);
    } finally {
      from = route.name;
      fromRoute = route;
      app.arriving = null;
      hook.ready = true;
      settle();
      if (kind) { const name = route.name; app.places.arrive(kind, ctx).then(() => { if (hook.route === route) focusFirst(name); }, () => undefined); }
    }
  };

  app.router = createRouter({
    onChange: (route) => {
      // work that holds the current place open (a lesson being authored) is stopped when the reader
      // goes elsewhere; otherwise the new address would wait behind it, and a call would be paid for nothing
      const pending = app.pending;
      if (pending && !(route.name === 'step' && route.course === pending.course && route.unit === pending.unit)) { app.pending = null; pending.cancel(); }
      turn = turn.then(() => enter(route));
    },
  });

  bootText('Lighting the lamps…');
  app.saves.touch();
  // a library begun without the examples is marked as seeded, so they are never shelved into it
  if (app.saves.current.examples === false && !(await app.getFlag('seeded').catch(() => null))) await app.setFlag('seeded', { at: Date.now(), ids: [] }).catch(() => undefined);
  const seeded = await seedExamples(app).catch((err) => ({ added: [], skipped: [], missing: true, faults: [messageOf(err)] }));
  app.seeded = seeded;
  app.router.start();
  await turn;

  // the app's own words at boot are the hall's (the browser's language): the hall is where the reader lands
  const w = hallWords();
  if (!app.persistent) toast(w.toast.noStorage, { ms: 0, dismiss: w.dismiss });
  else if (seeded.faults.length) toast(w.toast.seedFault(seeded.faults[0]), { ms: 12000, dismiss: w.dismiss });
  if (document.activeElement === document.body) focusFirst(app.state.view === 'map' ? 'course' : app.state.view === 'room' ? 'step' : app.state.view);
}

boot();
