/**
 * The atlas screen (s3.html): one map of the course at four levels, drawn from the stored atlas, with the
 * fog computed from the learner's ledger. This module holds the state of the screen and says what a press
 * means; drawing is view.js, the card card.js, the tasks tasks-ui.js, the drawer drawer.js.
 */
import { ZOOMS, fogOf, indexAtlas, neighbourOf, validateAtlas } from '../core/atlas/index.js';
import { fitView, panBy, reveal, tween, zoomAt, LIMITS } from './camera.js';
import { READABLE_SCALE, sceneOf } from './model.js';
import { wholePad } from './overview.js';
import { throughOf } from './route.js';
import { focusFor } from './card-model.js';
import { pageClock, demoClockMark, fixedClockMark } from '../learn/clock.js';
import { ledgerNotes } from '../learn/open.js';
import { openLedgers } from './ledgers.js';
import { applyWords } from './static-words.js';
import { createMapView } from './view.js';
import { createCard } from './card.js';
import { createOpenPicture } from './open-picture.js';
import { chooseLevel, wireLevels } from './levels.js';
import { createTasks } from './tasks-ui.js';
import { createDrawer } from './drawer.js';
import { wireInput } from './input.js';
import { pickLang, wordsOf } from './words.js';

const ATLAS_URL = './examples/slices/s3-atlas.json';
const THEMES = new Set(['day', 'night']);
const PAD = 64;
const MOVE_MS = 320;
const $ = (sel) => document.querySelector(sel);

async function main(lang) {
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;
  root.lang = lang;
  if (THEMES.has(params.get('theme'))) root.dataset.theme = params.get('theme');
  const theme = () => root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
  const t = wordsOf(lang);
  // The clock is the shared one (js/learn/clock.js: the device's time plus the demonstration offset). A fixed
  // clock may be asked for by address, so a photograph of the fog can be taken twice alike.
  // A fixed time asked for by address is the clock of the demonstration ledger only (ledgers.js), and is marked.
  const fixedAt = Number(params.get('now'));
  const frozen = Number.isFinite(fixedAt) && fixedAt > 0 ? () => fixedAt : null;
  const clock = pageClock(window);
  let ledgers = null;
  const now = () => (ledgers ? ledgers.now() : clock.now());
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'reduced';

  const response = await fetch(ATLAS_URL);
  if (!response.ok) throw new Error(`the atlas could not be loaded (${response.status})`);
  const atlas = await response.json();
  const faults = validateAtlas(atlas);
  if (faults.length) throw new Error(`the atlas breaks its own rules: ${faults[0].code} ${faults[0].message}`);
  const ix = indexAtlas(atlas);

  ledgers = await openLedgers({ win: window, clock, frozen, atlas, asked: params.get('demo') });
  const store = () => ledgers.store();

  // ---- state ------------------------------------------------------------------------------------------------
  const state = { zoom: 'course', focus: null, open: null, overlay: null, moving: 0 };
  const els = { svg: $('.amap'), card: $('.card'), drawer: $('.drawer'), live: $('[data-live]'), where: $('[data-where]'), demo: $('[data-demo]'), stage: $('.amap-host'), peek: $('[data-peek]') };
  let fog = fogOf(atlas, store().events(), now());
  let through = 0;
  const view = createMapView({ svg: els.svg, doc: document, t, theme });
  const views = new Map();
  const say = (text) => { els.live.textContent = ''; els.live.textContent = text; };
  const title = (id) => { const n = ix.node(id); return n?.title?.[lang] ?? n?.title?.en ?? ''; };

  /** The part of the stage the card does not cover (a bottom sheet covers its foot on a narrow screen). */
  function port() {
    const r = els.svg.getBoundingClientRect();
    const sheet = matchMedia('(max-width: 899px)').matches ? els.card.getBoundingClientRect().height : 0;
    const pic = sheet > 0 && els.peek && !els.peek.hidden ? 104 : 0;
    return { full: { w: Math.max(1, r.width), h: Math.max(1, r.height) }, safe: { w: Math.max(1, r.width), h: Math.max(120, r.height - sheet - pic) } };
  }

  function draw() {
    const scene = sceneOf(atlas, state.zoom, { lang, fog });
    const near = new Set(state.focus ? [...ix.out(state.focus), ...ix.into(state.focus)].map((e) => e.id) : []);
    if (state.open?.kind === 'edge') near.add(state.open.id);
    const hadFocus = els.svg.contains(document.activeElement);
    const edgeInFocus = document.activeElement?.classList?.contains('aedge') ? document.activeElement.dataset.id : null;
    const marks = new Map(state.overlay?.marks ?? []);
    if (state.open?.kind === 'node' && !state.overlay) marks.set(state.open.id, 'open');
    view.draw(scene, { ...(state.overlay ?? {}), near, marks, focus: state.focus, lang });
    through = throughOf(scene);
    const edgeSel = edgeInFocus ? `.aedge[data-id="${CSS.escape(edgeInFocus)}"]` : null;
    view.focus(edgeSel && els.svg.querySelector(edgeSel) ? edgeSel : state.focus ? `.anode[data-id="${CSS.escape(state.focus)}"]` : null, hadFocus);
    if (hadFocus && !els.svg.contains(document.activeElement)) els.svg.focus({ preventScroll: true });
    view.showLabel(state.open?.kind === 'edge' ? state.open.id : edgeInFocus);
    // Two marks no one may miss: demonstration data, and a clock that is not the device's.
    // A fixed clock (a photograph) and where the record is kept are said too.
    const said = [ledgers.demo() ? t('demo.banner') : null, demoClockMark(lang), ledgers.fixed() ? fixedClockMark(lang) : null, ...(ledgers.demo() ? [] : ledgerNotes({ ...ledgers.opened, demo: false }, lang))].filter(Boolean);
    els.demo.textContent = said.join(' · ');
    els.demo.hidden = said.length === 0;
    root.dataset.demoClock = demoClockMark(lang) || ledgers.fixed() ? 'true' : 'false';
    root.dataset.demo = String(ledgers.demo());
    // While a task hides the node in focus, the crumb names the place the task is about, not a node elsewhere.
    const n = state.focus && !state.overlay?.hiddenNodes?.has(state.focus) ? ix.node(state.focus) : null;
    els.where.textContent = [t(`zoom.${state.zoom}`), n && n.kind !== 'unit' ? title(n.zoom === 'lesson' ? n.parent : n.lesson) : null, n ? title(n.id) : null].filter(Boolean).join(' › ');
  }

  function moveTo(next, then) {
    state.moving += 1;
    const token = state.moving;
    root.dataset.moving = '';
    const from = view.view() ?? next;
    let ended = false;
    const done = () => { if (ended || token !== state.moving) return; ended = true; view.setView(next); views.set(state.zoom, next); delete root.dataset.moving; then?.(); };
    if (reduced() || from === next) { done(); return; }
    const t0 = performance.now();
    const step = (at) => {
      if (token !== state.moving) return;
      const k = Math.min(1, (at - t0) / MOVE_MS);
      view.setView(tween(from, next, k * k * (3 - 2 * k)));
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
    setTimeout(done, MOVE_MS + 200);   // a page that is not being painted gets no frames: the move still ends
  }
  const jump = (next) => { state.moving += 1; delete root.dataset.moving; view.setView(next); views.set(state.zoom, next); };

  const boxOf = (ids) => {
    const rects = ids.map((id) => ix.node(id)).filter(Boolean);
    const x = Math.min(...rects.map((r) => r.x)); const y = Math.min(...rects.map((r) => r.y));
    return { x, y, w: Math.max(...rects.map((r) => r.x + r.w)) - x, h: Math.max(...rects.map((r) => r.y + r.h)) - y };
  };
  /** The nodes that stand together with one: its unit's concepts or parts, its question's reasoning, the route. */
  const groupOf = (id) => { const n = ix.node(id); return ix.at(n.zoom).filter((m) => (n.zoom === 'lesson' ? m.parent === n.parent : n.zoom === 'chapter' || m.lesson === n.lesson)).map((m) => m.id); };
  /** The view of a group. One too large to read whole is shown at the readable scale, around the node in focus. */
  function frame(ids, min = READABLE_SCALE) {
    const p = port().safe;
    const v = fitView(boxOf(ids), p, PAD, { min, max: 1.6 });
    const at = state.focus && ids.includes(state.focus) ? ix.node(state.focus) : null;
    const whole = boxOf(ids);
    if (!at || (whole.w * v.scale <= p.w - 2 * PAD && whole.h * v.scale <= p.h - 2 * PAD)) return v;
    // Around the node, and no further than the group reaches: an axis the group fits on stays as fitView set it.
    const m = PAD / v.scale;
    const along = (lo, size, centre, span, fitted) => (size + 2 * m <= span ? fitted : Math.min(Math.max(centre - span / 2, lo - m), lo + size + m - span));
    return { x: along(whole.x, whole.w, at.x + at.w / 2, p.w / v.scale, v.x), y: along(whole.y, whole.h, at.y + at.h / 2, p.h / v.scale, v.y), scale: v.scale };
  }
  /** The whole level in the stage, with a small margin: it takes at least 0.85 of the stage's limiting side. */
  const wholeView = () => { const p = port().safe; return fitView(boxOf(ix.at(state.zoom).map((n) => n.id)), p, wholePad(p), { min: LIMITS.min, max: LIMITS.max }); };
  const first = (zoom) => { const grid = atlas.grid?.[zoom] ?? {}; return Object.entries(grid).sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0])[0]?.[0] ?? ix.at(zoom)[0]?.id ?? null; };

  function setFocus(id, show = true) {
    state.focus = id;
    draw();
    if (show && id) { const n = ix.node(id); const v = reveal(view.view(), n, port().safe, 48); if (v !== view.view()) moveTo(v); }
  }

  /** Go to a node at any level, keeping it in sight as the landmark while the level changes. */
  function go(zoom, id, open = true) {
    const target = ix.node(id);
    if (!target || target.zoom !== zoom) return;
    const changes = state.zoom !== zoom;
    {
      state.zoom = zoom; state.focus = id; state.open = open && !state.overlay ? { kind: 'node', id } : null;
      chooseLevel(document, zoom);
      // The node entered is the landmark: the new level opens on it, large, and then draws back to its group.
      if (changes) jump(fitView(target, port().safe, 120, { max: LIMITS.max }));
      draw();
      if (state.open) card.node(id, fog); else if (!state.overlay) card.empty();
      moveTo(frame(groupOf(id)));
      say(`${t('live.zoom')}: ${t(`zoom.${zoom}`)}. ${title(id)}`);
    }
  }

  async function record(events) {
    if (!events.length) return;
    try { await store().append(events); } catch (error) { say(String(error.message)); }
    fog = fogOf(atlas, store().events(), now());
    draw();
  }

  /** Opening a node is seeing it: the node, its neighbours and the links between them are sighted if they were unknown. */
  function sight(id) {
    const edges = [...ix.out(id), ...ix.into(id)];
    const seen = [];
    const add = (lesson, target, known) => { if (target && known?.state === 'unknown' && !seen.some((e) => e.lesson === lesson && e.target.kind === target.kind && e.target.id === target.id)) seen.push({ lesson, target: { kind: target.kind, id: target.id }, facet: 'recall', type: 'sighted' }); };
    for (const nid of [id, ...edges.map((e) => (e.from === id ? e.to : e.from))]) { const n = ix.node(nid); add(n.lesson, n.target, fog.nodes.get(nid)); }
    for (const e of edges) add(e.lesson, e.target, fog.edges.get(e.id));
    return record(seen);
  }

  const keepLang = params.has('lang');
  const { live, peek } = createOpenPicture({ root, stage: els.stage, card: els.card, peek: els.peek, lang, reduced, label: () => title(state.open?.id ?? '') });
  const card = createCard({ doc: document, host: els.card, atlas, lang, t, theme, keepLang, live, peek, go: (zoom, id) => go(zoom, id), openEdge: (id) => openEdge(id), close: () => { state.open = null; draw(); card.empty(); els.svg.focus(); } });
  /** Keep a node in the part of the stage the card leaves free (on a narrow screen the card is a sheet over its foot). */
  const keepInSight = (id) => { const v = reveal(view.view(), ix.node(id), port().safe, 40); if (v !== view.view()) moveTo(v); };
  function openNode(id) {
    state.focus = id; state.open = { kind: 'node', id };
    draw(); card.node(id, fog); keepInSight(id);
    sight(id).then(() => { if (state.open?.id === id) card.node(id, fog); });
  }
  function openEdge(id) { const e = ix.edge(id); if (!e) return; if (e.zoom !== state.zoom) go(e.zoom, e.from, false); state.open = { kind: 'edge', id }; draw(); card.edge(id, fog); view.focus(`.aedge[data-id="${CSS.escape(id)}"]`); }

  const tasks = createTasks({
    doc: document, atlas, lang, t, card, fog: () => fog, record, focused: () => state.focus, say, seed: () => `${params.get('seed') ?? 's'}:${store().events().length}`,
    show(zoom, overlay, ids) {
      state.overlay = overlay; state.open = null;
      if (zoom !== state.zoom) { state.zoom = zoom; state.focus = null; chooseLevel(document, zoom, false); }
      // The focus stays with the task's own group: a node of another unit would name the wrong place.
      state.focus = focusFor({ ids, group: ids?.length ? groupOf(ids[0]) : [], all: ix.at(zoom).map((n) => n.id), hidden: overlay.hiddenNodes ?? new Set(), current: state.focus && ix.node(state.focus)?.zoom === zoom ? state.focus : null });
      draw();
      if (ids) moveTo(frame(ids.length > 1 ? ids : groupOf(ids[0])));
    },
    rest(done = false) { state.overlay = null; draw(); if (done) { card.empty(); els.svg.focus(); } },
  });

  const drawer = createDrawer({ doc: document, host: els.drawer, atlas, lang, t, go: (zoom, id) => go(zoom, id), onClose: () => { for (const b of document.querySelectorAll('[data-open][aria-expanded]')) b.setAttribute('aria-expanded', 'false'); } });
  function openRecord(message) {
    drawer.record({
      demo: ledgers.demo(), events: store().events().length, storage: ledgers.storage, fog, message: message ?? (ledgers.damaged() && !ledgers.demo() ? t('record.damaged') : ''),
      onDemo: async () => { await ledgers.toggleDemo(); fog = fogOf(atlas, store().events(), now()); tasks.cancel(); draw(); openRecord(); },
      onExport: () => { const url = URL.createObjectURL(new Blob([ledgers.mine.export()], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'memorialium-record.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); },
      onImport: async (text) => { try { await ledgers.mine.import(text); fog = fogOf(atlas, store().events(), now()); draw(); openRecord(t('record.loaded')); } catch { openRecord(t('record.bad')); } },
      onClear: async () => { await ledgers.mine.clear(); fog = fogOf(atlas, store().events(), now()); draw(); openRecord(t('record.cleared')); },
    });
  }

  // ---- wiring ---------------------------------------------------------------------------------------------------
  wireInput(els.svg, {
    pan: (dx, dy) => jump(panBy(view.view(), dx, dy)),
    zoom: (factor, px, py) => jump(zoomAt(view.view(), factor, px, py)),
    pick(what) {
      if (!what) return;
      if (what.slot) { tasks.onSlot(what.slot); return; }
      if (what.edge) { if (!tasks.active()) openEdge(what.edge); return; }
      state.focus = what.node;
      if (tasks.active()) { draw(); view.focus(`.anode[data-id="${CSS.escape(what.node)}"]`); tasks.onNode(what.node); }
      // Far away a press steps in: the node's own group is brought near, where every card can be read.
      else if (els.svg.dataset.overview === 'true') { go(state.zoom, what.node); view.focus(`.anode[data-id="${CSS.escape(what.node)}"]`); }
      else { openNode(what.node); view.focus(`.anode[data-id="${CSS.escape(what.node)}"]`); }
    },
    move(dir) { const next = state.focus && ix.node(state.focus)?.zoom === state.zoom ? neighbourOf(atlas, state.zoom, state.focus, dir) : first(state.zoom); if (next && !state.overlay?.hiddenNodes?.has(next)) { state.open = state.overlay ? state.open : null; setFocus(next); view.focus(`.anode[data-id="${CSS.escape(next)}"]`); } },
    act() {
      const el = document.activeElement?.closest?.('.aslot, .aedge, .anode');
      if (el?.classList.contains('aslot')) tasks.onSlot(el.dataset.slot);
      else if (el?.classList.contains('aedge')) { if (!tasks.active()) openEdge(el.dataset.id); } else if (state.focus) { if (!tasks.onNode(state.focus) && !tasks.active()) openNode(state.focus); }
    },
    edges() {
      if (!state.focus) return;
      const drawn = [...els.svg.querySelectorAll('.aedge')].filter((el) => { const e = ix.edge(el.dataset.id); return e.from === state.focus || e.to === state.focus; });
      if (!drawn.length) return;
      const at = drawn.indexOf(document.activeElement);
      view.focus(`.aedge[data-id="${CSS.escape(drawn[(at + 1) % drawn.length].dataset.id)}"]`);
    },
    escape() { if (tasks.active()) tasks.cancel(); else if (state.open) { state.open = null; draw(); card.empty(); } view.focus(state.focus ? `.anode[data-id="${CSS.escape(state.focus)}"]` : null); },
    fit: () => moveTo(frame(state.focus ? groupOf(state.focus) : ix.at(state.zoom).map((n) => n.id))),
    whole: () => moveTo(wholeView()),
    level(step) { const z = ZOOMS[ZOOMS.indexOf(state.zoom) + step]; if (z) toLevel(z); },
  });
  /** Change level by the tabs: to the node of that level nearest to where the learner is. */
  function toLevel(zoom) {
    if (zoom === state.zoom || tasks.active()) return;
    const here = state.focus ? ix.node(state.focus) : null;
    const same = here ? ix.at(zoom).filter((n) => n.lesson === here.lesson) : [];
    const linked = here ? same.find((n) => n.ref === here.opens?.node || n.opens?.node === here.ref || n.id === here.parent || n.parent === here.id) : null;
    go(zoom, (linked ?? same[0])?.id ?? first(zoom), false);
  }
  const markTrack = wireLevels(document, toLevel);
  $('.amap__tools').addEventListener('click', (ev) => {
    const what = ev.target.closest('[data-view]')?.dataset.view;
    const p = port().safe;
    if (what === 'in' || what === 'out') jump(zoomAt(view.view(), what === 'in' ? 1.25 : 0.8, p.w / 2, p.h / 2));
    else if (what === 'fit') moveTo(frame(state.focus ? groupOf(state.focus) : ix.at(state.zoom).map((n) => n.id)));
    else if (what === 'whole') moveTo(wholeView());
  });
  document.addEventListener('click', (ev) => {
    const what = ev.target.closest('[data-open]');
    if (!what) return;
    if (what.dataset.open === 'tasks') { drawer.close(); tasks.menu(); els.card.querySelector('button[data-task]')?.focus(); return; }
    if (drawer.which() === what.dataset.open) { drawer.close(); return; }
    what.setAttribute('aria-expanded', 'true');
    if (what.dataset.open === 'outline') drawer.outline(); else openRecord();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && drawer.which()) { const b = $(`[data-open="${drawer.which()}"]`); drawer.close(); b?.focus(); } });
  new ResizeObserver(() => { view.setPort(port().full); markTrack(); }).observe(els.stage);
  // Another page (a lesson, a session) may have written to the ledger while this one was out of sight.
  const reread = async () => { if (document.visibilityState !== 'visible' || ledgers.demo()) return; const before = store().events(); await store().refresh(); if (store().events() !== before) { fog = fogOf(atlas, store().events(), now()); draw(); } };
  document.addEventListener('visibilitychange', reread);
  window.addEventListener('focus', reread);
  // The phrase of an edge is said on the map while the edge has the focus or the pointer, and while it is open.
  const labelFor = (ev, on) => { const el = ev.target instanceof Element ? ev.target.closest('.aedge') : null; if (el) view.showLabel(on ? el.dataset.id : state.open?.kind === 'edge' ? state.open.id : null); };
  els.svg.addEventListener('focusin', (ev) => labelFor(ev, true));
  els.svg.addEventListener('focusout', (ev) => labelFor(ev, false));
  els.svg.addEventListener('pointerover', (ev) => labelFor(ev, true));
  els.svg.addEventListener('pointerout', (ev) => labelFor(ev, false));

  // ---- start -------------------------------------------------------------------------------------------------------
  applyWords(document, t);
  card.empty();
  view.setPort(port().full);
  state.focus = first('course');
  draw();
  jump(frame(groupOf(state.focus)));
  // A session's end links here at what changed: ?at=<node> opens that node, ?edge=<edge> that link.
  if (ix.node(params.get('at') ?? '')) go(ix.node(params.get('at')).zoom, params.get('at'));
  else if (ix.edge(params.get('edge') ?? '')) openEdge(params.get('edge'));
  globalThis.__atlas = Object.freeze({
    snapshot: () => ({ through, overview: els.svg.dataset.overview === 'true', zoom: state.zoom, focus: state.focus, open: state.open, demo: ledgers.demo(), events: store().events().length, scale: view.view().scale, lod: els.svg.dataset.lod, task: tasks.active(), storage: ledgers.storage, damaged: ledgers.damaged() }),
    busy: () => 'moving' in root.dataset,
    atlasUrl: new URL(ATLAS_URL, location.href).href,
  });
  root.dataset.ready = 'true';
}

main(pickLang(location.search, globalThis.navigator?.languages ?? [])).catch((error) => {
  document.documentElement.dataset.startError = String(error?.message ?? error).slice(0, 300);
  const note = document.createElement('p');
  note.className = 'ademo';
  note.textContent = `${wordsOf(document.documentElement.lang)('error.start')}: ${String(error?.message ?? error).slice(0, 200)}`;
  document.querySelector('.amap-host')?.append(note);
});
