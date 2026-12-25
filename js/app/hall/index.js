/**
 * The hall: the library as a room one stands in. A floor, a ceiling and four walls are planes of
 * one 3D rendering context (hall/world.js); every subject shelf is a bookcase standing against a
 * wall, every volume a scroll in a cradle or on chains, and the middle of the room holds reading
 * tables, a lectern, a globe and lamps. It carries over the predecessor's hub (see
 * docs/research/16, section 7) on this project's terms: the picture is elements drawn from plain
 * data (model/hall.js, model/room.js, model/slots.js), the eye is one transform on the room
 * (hall/camera.js), and nothing runs while it is still.
 *
 *   overview  drag, A D or arrows turn along the walls; W S or the wheel lean in and back
 *   walk      V: W S walk, A D step sideways, arrows or a drag turn; furniture and walls stop you
 *   scrolls   click or Enter opens (hall/open.js); right click, long press or the menu key: the menu;
 *             [ ] step through them; Delete removes the one whose menu is open
 *   arrange   drag a scroll to a cradle, drag a bookcase along its wall, add, rename, switch kind,
 *             symbol, remove, room size
 *   M map, L list view, / search, Esc closes whatever is open
 */
import { titleRoute, settingsRoute, courseRoute } from '../route.js';
import { h, button, fill, toast, download, messageOf } from '../dom.js';
import { mountImporter, isDraft, DRAFT_FLAG } from '../importer.js';
import { gather, slug } from '../hub-list.js';
import { createSound } from '../sound.js';
import { arrange, addShelf, renameShelf, removeShelf, placeOnShelf, TABLE_ID } from '../model/library.js';
import { caseSpec, moveTo, snapSlot, readHang, DROP, METALS } from '../model/slots.js';
import { hallPlan, fitDims, door, heroAt, tagTitle, noticed, searchVolumes, snapCase, SPEED, TIPS, CASE } from '../model/hall.js';
import { ROOM, obstacles, standPose, doorPose, homeCase } from '../model/room.js';
import { QUALITIES } from '../model/prefs.js';
import { metrics, caseEl, ghostEl, planSvg } from './draw.js';
import { buildWorld } from './world.js';
import { createCamera } from './camera.js';
import { openScroll, closeScroll } from './open.js';
import { TIMING, CLOSING } from '../model/places.js';
import { importInto, exportLibraryFile, reseedExamples } from './port.js';
import { drawTools as toolsInto } from './tools.js';
import { hallWords } from './words.js';
import { openMenu, hangControls, mapDialog, symbolDialog, movePanel, portDialog, ledgerDialog, savesDialog, engineDialog, getScrollDialog } from './dialogs.js';

const LONG_PRESS_MS = 550;
const IDLE_MS = 6000;
const DRAG_START = 6;
const typing = (target) => target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable], dialog'));

/**
 * Show the hall.
 * @param {object} app the app context
 * @param {object} route
 * @param {HTMLElement} host
 * @param {{ onList?: () => void }} [o]
 * @returns {Promise<{ destroy: () => void }>}
 */
export async function show(app, route, host, o = {}) {
  const w = hallWords();
  let volumes = [];
  let library = { collections: [] };
  let hall = await app.hall();
  let shelves = [];
  let plan = { cases: [], places: new Map(), floor: [], scrolls: [] };
  let m = metrics(1, 1);
  let roomDims = hall.dims;   // the size on show (another while a size slider is dragged)
  let pieces = [];
  let blocks = [];
  let mode = hall.mode;
  let speed = hall.speed;
  const ui = { arrange: false, selected: null, pickedCase: null, menu: null, move: null, opening: null, away: false, importer: null, importShelf: null, found: null, noticed: null, dragged: false };
  const sound = createSound(hall.sound);
  const timers = { idle: 0, save: 0, resize: 0, press: 0 };

  // the fixtures
  const stage = h('div.mu-hall__stage');
  const wrap = h('div.mu-hall__stagewrap', null, stage);
  const caption = h('p.mu-hall__caption', { 'aria-hidden': 'true' });
  // the scroll menu is reachable by a right click, a long press, the menu key or Shift+F10, and by this button
  const menuBtn = h('button.mu-hall__menubtn', { type: 'button', hidden: true, dataset: { act: 'scroll-menu' }, title: w.scrollMenuTitle }, w.scrollMenu);
  const live = h('p.mu-visually-hidden', { 'aria-live': 'polite' });
  const hint = h('p.mu-hall__hint');
  const search = h('input.mu-input.mu-hall__search', { type: 'search', placeholder: w.searchShort, 'aria-label': w.search, dataset: { act: 'search' } });
  const found = h('span.mu-label.mu-hall__found', { 'aria-live': 'polite' });
  const mini = h('button.mu-hall__mini', { type: 'button', title: w.hallMap, 'aria-label': w.hallMapShort, dataset: { act: 'map' } });
  const desk = h('div.mu-hall__desk', { hidden: true });
  const tools = h('div.mu-hall__tools', { hidden: true });
  const flash = h('div.mu-hall__flash', { 'aria-live': 'polite' });
  const lede = h('p.mu-label.mu-hall__lede');
  const modeBtn = (name, label) => h('button.mu-hall__mode', { type: 'button', 'aria-pressed': String(mode === name), dataset: { mode: name, act: 'mode' }, on: { click: () => setMode(name) } }, label);
  const speedRange = h('input', { type: 'range', min: SPEED.min, max: SPEED.max, step: 0.1, value: speed, 'aria-label': w.speedLabel, dataset: { act: 'speed' } });
  const speedRead = h('span.mu-value', null, `${speed.toFixed(1)} m/s`);
  const nav = h('div.mu-hall__nav', null, h('div.mu-hall__modes', { role: 'group', 'aria-label': w.howYouMove }, modeBtn('overview', w.overview), modeBtn('walk', w.walk)),
    h('label.mu-hall__speed', null, h('span.mu-label', null, w.speed), speedRange, speedRead));
  const corner = h('div.mu-hall__corner', { role: 'group', 'aria-label': w.corner });
  const more = button(w.more, { attrs: { dataset: { act: 'more' }, 'aria-haspopup': 'menu' } });
  const bar = h('header.mu-hall__bar', null,
    h('div.mu-hall__brand', null, h('a.mu-hall__title', { href: app.href(titleRoute()), dataset: { act: 'brand' } }, 'Memorialium Universalium'), lede),
    h('div.mu-hall__acts', null, search, found,
      button(w.add, { kind: 'ink', icon: 'import', onClick: () => openImporter(), attrs: { dataset: { act: 'add' } } }),
      button(w.get, { onClick: () => getScrollDialog({ onImport: importFile, onExamples: reseed, words: w }), attrs: { dataset: { act: 'get' } } }),
      more, button(w.doneArranging, { kind: 'ink', onClick: () => setArrange(false), attrs: { dataset: { act: 'done-arranging' }, hidden: true } })));
  const root = h('div.mu-hall.mu-hub', { dataset: { mode, tip: 'look' }, tabindex: -1, lang: w.lang }, wrap, bar, corner, mini, nav, hint, caption, menuBtn, tools, desk, flash, live);
  host.append(root);
  // the corner's buttons stand under the bar however many rows it wraps to (css/hall.css --mu-hall-bar)
  const barSize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { root.style.setProperty('--mu-hall-bar', `${Math.ceil(bar.getBoundingClientRect().height)}px`); }) : null;
  barSize?.observe(bar);

  const camera = createCamera({
    wrap, stage, metrics: () => m, dims: () => roomDims, boxes: () => blocks, calm: () => app.reducedMotion,
    onMove: (cam, settled) => {
      eye?.(camera.pose);
      if (!settled) return;
      notice();
      if (ui.opening || ui.away) return;   // the eye is only visiting: where it stood is what is kept
      clearTimeout(timers.save);
      timers.save = setTimeout(() => { app.saveHall({ cam: { x: cam.x, z: cam.z, pose: camera.pose }, mode, speed }).catch(() => undefined); }, 700);
      publish();
    },
  });
  let eye = null;

  const say = (text) => { live.textContent = text; };
  const shelfOf = (id) => shelves.find((s) => s.volumes.some((v) => v.id === id));
  const volumeOf = (id) => volumes.find((v) => v.id === id);
  const caseOf = (id) => plan.cases.find((c) => c.id === id);
  const scrollNode = (id) => stage.querySelector(`.mu-scroll[data-course="${CSS.escape(id)}"]`);
  const placedVolumes = () => shelves.flatMap((s) => s.volumes.filter((v) => plan.places.has(v.id)).map((v) => ({ id: v.id, title: v.title, shelf: s.id, ...plan.places.get(v.id) })));
  const fail = (what) => (err) => { toast(`${what} ${messageOf(err)}`, { ms: 10000, dismiss: w.dismiss }); };
  const currentTip = () => TIPS.find((t) => !hall.tips.includes(t)) ?? 'done';

  function publish() {
    app.state = {
      ...app.state, view: 'hub', place: 'hall', loading: false, volumes: volumes.length, shelves: shelves.length, ids: volumes.map((v) => v.id), examples: volumes.filter((v) => v.example).map((v) => v.id),
      mode, arrange: ui.arrange, cam: { x: Math.round(camera.cam.x * 100) / 100, z: camera.cam.z }, cases: plan.cases.filter((c) => !c.homeless).map((c) => c.id), noticed: ui.noticed, selected: ui.selected,
      opening: Boolean(ui.opening), menu: Boolean(ui.menu), dims: roomDims, fit: hall.fit, tip: currentTip(), placed: Object.fromEntries([...plan.places].map(([id, p]) => [id, { shelf: shelfOf(id)?.id ?? '', tier: p.tier, slot: p.slot, hang: Boolean(p.hang) }])),
    };
  }

  function tipDone(name) {
    if (hall.tips.includes(name)) return;
    hall = { ...hall, tips: [...hall.tips, name] };
    app.saveHall({ tips: hall.tips }).catch(() => undefined);
    showTip();
  }
  function showTip() {
    const tip = currentTip();
    root.dataset.tip = tip;
    hint.textContent = ui.arrange ? w.tips.arranging : tip === 'done' && mode === 'walk' ? w.tips.walking : w.tips[tip];
  }
  function wake() {
    delete root.dataset.idle;
    clearTimeout(timers.idle);
    timers.idle = setTimeout(() => { root.dataset.idle = '1'; }, IDLE_MS);
  }

  /** "The library notices you": the scroll nearest the eye, or the one stepped to, is lit and named. */
  function notice(force = null) {
    const id = force ?? ui.selected ?? noticed(plan.scrolls, camera.cam.x);
    if (id === ui.noticed && !force) return;
    for (const el of stage.querySelectorAll('.mu-scroll.is-noticed')) el.classList.remove('is-noticed');
    ui.noticed = id;
    const v = id ? volumeOf(id) : null;
    menuBtn.hidden = !v || ui.arrange;
    menuBtn.dataset.course = v ? id : '';
    if (!v) { caption.textContent = ''; return; }
    scrollNode(id)?.classList.add('is-noticed');
    caption.textContent = `${v.title || w.untitled} · ${shelfOf(id)?.name ?? ''}`;
    sound.rustle();
  }

  /** Draw everything from the stored data. `dims` previews another room size while a slider is dragged. */
  function build(dims = null) {
    shelves = arrange(volumes, library).map((sh) => (sh.id === TABLE_ID ? { ...sh, name: w.table } : sh));
    const rec = { ...hall, dims: dims ?? fitDims(shelves, hall) };
    plan = hallPlan(shelves, rec);
    const box = wrap.getBoundingClientRect();
    roomDims = rec.dims;
    m = metrics(Math.max(320, box.width), Math.max(320, box.height), { arranging: ui.arrange });
    root.style.setProperty('--mu-hall-s', `${m.S}px`);
    const lastTitle = hall.lastRoom ? volumeOf(hall.lastRoom)?.title ?? null : null;
    const world = buildWorld(rec.dims, plan.cases, m, {
      lastTitle, words: w,
      caseNode: (c) => caseEl(c, shelves.find((s) => s.id === c.id).volumes, plan.places, plan.floor, m, (v) => app.href(courseRoute(v.id)), { medallion: rec.dims.h - c.height >= 1.15, words: w }),
    });
    pieces = world.pieces;
    blocks = obstacles(pieces);
    fill(stage, world.nodes);
    const small = planSvg(plan.cases, rec.dims, { pieces, words: w });
    eye = small.setEye;
    fill(mini, small.svg);
    root.dataset.arrange = ui.arrange ? '1' : '';
    const units = volumes.reduce((n, v) => n + v.facts.units, 0);
    const name = w.libraryName(app.saves.current.name);
    lede.textContent = volumes.length ? w.lede(name, volumes.length, units, plan.cases.length) : w.ledeEmpty(name);
    if (ui.selected && !plan.places.has(ui.selected)) ui.selected = null;
    if (ui.pickedCase !== null && !caseOf(ui.pickedCase)) ui.pickedCase = null;
    if (ui.selected) scrollNode(ui.selected)?.classList.add('is-selected');
    if (ui.pickedCase !== null) stage.querySelector(`.mu-case[data-case="${CSS.escape(ui.pickedCase || 'table')}"]`)?.classList.add('is-picked');
    applySearch();
    camera.apply();
    eye(camera.pose);
    ui.noticed = null;
    notice();
    if (!dims) drawTools(rec.dims);   // while a size slider is dragged the tools stay as they are: the slider is one of them
    showTip();
    publish();
  }

  async function reload() {
    ({ volumes, library } = await gather(app));
    hall = await app.hall();
    build();
  }

  // ----- search
  function applySearch() {
    const q = search.value.trim();
    ui.found = q ? searchVolumes(volumes.map((v) => ({ id: v.id, title: v.title, blurb: v.blurb, shelfName: shelfOf(v.id)?.name, units: v.unitTitles })), q) : null;
    root.dataset.search = ui.found ? '1' : '';
    for (const el of stage.querySelectorAll('.mu-scroll')) el.classList.toggle('is-found', Boolean(ui.found?.includes(el.dataset.course)));
    found.textContent = ui.found ? w.found(ui.found.length) : '';
  }
  search.addEventListener('input', applySearch);
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { search.value = ''; applySearch(); search.blur(); event.stopPropagation(); }
    if (event.key === 'Enter' && ui.found?.length) { select(ui.found.find((id) => plan.places.has(id)) ?? null, true); search.blur(); }
  });

  // ----- moving about
  const heroOf = () => heroAt(plan.cases, shelves.flatMap((s) => s.volumes.map((v) => ({ shelf: s.id, added: v.added }))), 0);
  /** Where Overview comes home to: the bookcase looked at (with its presses), else the one of the scroll in hand, else the hall's own. */
  function overviewHome() {
    const held = ui.selected ? plan.scrolls.find((s) => s.id === ui.selected)?.at : null;
    const c = homeCase(plan.cases, roomDims, camera.cam.x, [held, heroOf()]);
    return c ? { at: c.at, near: camera.nearFor(c.at, c.width) } : { at: camera.cam.x, near: 1 };
  }
  function setMode(next) {
    mode = next;
    root.dataset.mode = mode;
    for (const b of nav.querySelectorAll('.mu-hall__mode')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    // walking starts before the scroll in hand, or before the bookcase the eye was on; Overview always comes home to the shelves
    if (mode === 'overview') { const home = overviewHome(); camera.home(home.at, home.near); } else camera.setMode(mode);
    drive();
    tipDone('walk');
    showTip();
    sound.tick();
  }
  function flyToCase(id) {
    const c = caseOf(id);
    if (c && !c.homeless) camera.flyTo(c.at, { near: camera.nearFor(c.at, c.width) });
  }
  function select(id, fly) {
    for (const el of stage.querySelectorAll('.mu-scroll.is-selected')) el.classList.remove('is-selected');
    ui.selected = id;
    if (!id) { notice(); publish(); return; }
    const node = scrollNode(id);
    node?.classList.add('is-selected');
    const at = plan.scrolls.find((s) => s.id === id)?.at;
    if (fly && at !== undefined) camera.flyTo(at);
    notice(id);
    say(w.selected(volumeOf(id)?.title ?? '', shelfOf(id)?.name ?? ''));
    sound.tick();
    publish();
  }
  function stepScroll(dir) {
    if (!plan.scrolls.length) return;
    const ids = plan.scrolls.map((s) => s.id);
    let i = ui.selected ? ids.indexOf(ui.selected) + dir : dir > 0 ? plan.scrolls.findIndex((s) => s.at >= camera.cam.x) : plan.scrolls.findLastIndex((s) => s.at <= camera.cam.x);
    if (i < 0 || i >= ids.length) i = dir > 0 ? 0 : ids.length - 1;
    select(ids[i], true);
  }
  const held = new Set();
  function drive() {
    const side = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    const turn = (held.has('tright') ? 1 : 0) - (held.has('tleft') ? 1 : 0);
    const ahead = (held.has('up') ? 1 : 0) - (held.has('down') ? 1 : 0);
    const pace = speed * (held.has('shift') ? SPEED.shift : 1);
    if (ui.opening || ui.away) camera.drive({});
    else if (mode === 'walk') camera.drive({ forward: ahead * pace, strafe: side * pace, turn: turn * ROOM.turn });
    else camera.drive({ along: (side || turn) * pace * 3, forward: ahead });
    if (side || turn || ahead) tipDone('look');
  }

  // ----- a scroll's life
  async function patch(id, fields) {
    await app.patchCourse(id, fields);
    await reload();
  }
  async function move(id, target) {
    const spot = moveTo(plan.cases.filter((c) => !c.homeless), placedVolumes(), id, target);
    if (!spot) { toast(w.toast.noCradle, { dismiss: w.dismiss }); return false; }
    const from = shelfOf(id)?.id ?? TABLE_ID;
    const shelfFields = spot.shelf === from ? {} : placeOnShelf(volumes, id, spot.shelf);
    await patch(id, { ...shelfFields, tier: spot.tier, slot: spot.slot, hang: spot.hang });
    sound.thud();
    return true;
  }
  async function remove(volume) {
    const bundle = await app.exportCourse(volume.id).catch(() => null);
    const notes = await app.notesOf(volume.id);
    const kept = { collection: volume.collection, order: volume.order, tier: volume.tier, slot: volume.slot, hang: volume.hang, important: volume.important, visibility: volume.visibility, example: volume.example, added: volume.added };
    await app.deleteCourse(volume.id);
    if (ui.selected === volume.id) ui.selected = null;
    await reload();
    if (!bundle) { toast(w.toast.removed(volume.title), { dismiss: w.dismiss }); return; }
    toast(w.toast.removed(volume.title), { ms: 12000, dismiss: w.dismiss, action: { label: w.undo, run: async () => {
      await app.importCourse(bundle, { onConflict: 'replace' });
      await app.patchCourse(volume.id, Object.fromEntries(Object.entries(kept).filter(([, value]) => value !== undefined)));
      if (Object.keys(notes).length) await app.saveNotes(volume.id, notes);
      await reload();
    } } });
  }
  async function duplicate(volume) {
    const bundle = await app.exportCourse(volume.id, { ledger: false });
    const { id } = await app.importCourse(bundle, { onConflict: 'copy' });
    await app.patchCourse(id, { ...placeOnShelf(volumes, volume.id, shelfOf(volume.id)?.id ?? TABLE_ID), id, title: w.toast.copyTitle(volume.title), added: Date.now(), example: false, tier: null, slot: null, hang: null, important: false });
    await reload();
    select(id, true);
    toast(w.toast.duplicated(volume.title), { dismiss: w.dismiss });
  }
  function exportOne(id) {
    const v = volumeOf(id);
    return app.exportCourseJson(id).then((text) => download(`${slug(v?.title)}.course.json`, text));
  }

  function scrollMenu(id, at) {
    const v = volumeOf(id);
    const place = plan.places.get(id);
    if (!v || !place) return;
    closeMenu();
    select(id, false);
    const home = caseOf(shelfOf(id).id);
    const hang = place.hang;
    ui.menu = openMenu(root, at, {
      title: v.title || w.untitled,
      sub: `${home.name} · ${hang ? w.menu.onChains : w.menu.row(place.tier + 1)} · ${w.menu.place(Math.floor(place.slot / caseSpec(home.kind).need) + 1)}`,
      onClose: () => { ui.menu = null; publish(); },
      items: [
        { label: w.menu.open, act: 'menu-open', run: () => open(id) },
        { label: v.important ? w.menu.unstar : w.menu.star, act: 'menu-star', run: () => patch(id, { important: !v.important }).catch(fail(w.fault.star)) },
        { label: hang ? w.menu.lay : w.menu.hang, act: 'menu-hang', run: () => move(id, { shelf: home.id, hang: hang ? null : { metal: METALS[0], drop: DROP.default } }).catch(fail(w.fault.move)) },
        hang ? { node: hangControls(hang, (next) => { closeMenu(); patch(id, { hang: readHang(next) }).catch(fail(w.fault.chains)); }, w) } : null,
        { label: w.menu.move, act: 'menu-move', run: () => openMove(id) },
        { label: w.menu.duplicate, act: 'menu-duplicate', run: () => duplicate(v).catch(fail(w.fault.duplicate)) },
        { label: v.visibility === 'visible' ? w.menu.visible : w.menu.private, act: 'menu-visible', run: () => patch(id, { visibility: v.visibility === 'visible' ? 'private' : 'visible' }).catch(fail(w.fault.mark)) },
        { label: w.menu.export, act: 'menu-export', run: () => exportOne(id).catch(fail(w.fault.exportCourse)) },
        { label: w.menu.delete, act: 'menu-delete', danger: true, run: () => remove(v).catch(fail(w.fault.remove)) },
      ],
    });
    publish();
  }
  function closeMenu() { ui.menu?.close(); ui.menu = null; }

  function showGhost(target, id) {
    stage.querySelector('.mu-ghost')?.remove();
    if (!target) return;
    const c = caseOf(target.shelf);
    const v = placedVolumes().find((x) => x.id === id);
    if (!c || !v) return;
    const spot = moveTo(plan.cases.filter((x) => !x.homeless), placedVolumes(), id, { ...target, hang: target.hang === undefined ? v.hang : target.hang });
    if (!spot) return;
    stage.querySelector(`.mu-case[data-case="${CSS.escape(c.id || 'table')}"]`)?.append(ghostEl(c, spot, m));
  }
  function openMove(id) {
    ui.move?.close();
    const v = placedVolumes().find((x) => x.id === id);
    ui.move = movePanel({
      host: root, volume: v, cases: plan.cases, volumes: placedVolumes(), hang: Boolean(v.hang), words: w,
      onPreview: (target) => { showGhost(target, id); if (target) flyToCase(target.shelf); },
      onPick: (target) => move(id, target).catch(fail(w.fault.move)),
      onClose: () => { ui.move = null; },
    });
  }

  function open(id) {
    const node = scrollNode(id);
    const v = volumeOf(id);
    if (!node || !v || ui.opening || ui.away) return;
    closeMenu();
    tipDone('open');
    const at = plan.scrolls.find((s) => s.id === id)?.at ?? camera.cam.x;
    ui.opening = { skip() {}, cancel() {} };
    held.clear();
    drive();
    publish();
    // the eye walks up to the scroll while the chart of its course is drawn for the sheet
    const visit = camera.visit(standPose(roomDims, at, ROOM.approach), app.reducedMotion ? 0 : 620);
    const chart = app.reducedMotion ? Promise.resolve(null) : import('../map.js').then((mod) => mod.chartOf(app, id)).catch(() => null);
    Promise.all([visit.arrived, chart]).then(([, svg]) => {
      if (!ui.opening || !node.isConnected) return;
      sound.rustle();
      ui.opening = openScroll({ hall: root, scroll: node, volume: v, shelf: shelfOf(id)?.name ?? '', places: app.places, calm: app.reducedMotion, chart: svg, words: w });
      ui.opening.done.then((how) => {
        if (how === 'opened') { app.places.hold(); app.transition = 'dive'; app.go(courseRoute(id)); return; }
        sound.thud();
        say(w.back);
        visit.release(520).then(() => { ui.opening = null; publish(); });
      });
    });
  }

  /** Back from a course room: its chart is on the veil's tray; it becomes the sheet of its scroll, which is rolled up and put back. */
  async function shelve(id) {
    const node = scrollNode(id);
    const v = volumeOf(id);
    const at = plan.scrolls.find((s) => s.id === id)?.at;
    if (!node || !v || at === undefined) { app.places.release(); return; }
    ui.away = true;
    const visit = camera.visit(standPose(roomDims, at, ROOM.approach), 0);
    select(id, false);
    try { await closeScroll({ hall: root, scroll: node, volume: v, shelf: shelfOf(id)?.name ?? '', places: app.places, words: w }); } finally {
      sound.thud();
      await visit.release(CLOSING.stepBack);
      ui.away = false;
      publish();
    }
  }
  /** In through the door: the eye starts on the threshold and walks to where it stood. */
  async function walkIn() {
    ui.away = true;
    const visit = camera.visit(doorPose(roomDims), 0);
    await new Promise((resolve) => { setTimeout(resolve, 380); });
    await visit.release(TIMING.settle - 380);
    ui.away = false;
    publish();
  }

  // ----- arranging
  function setArrange(on) {
    ui.arrange = on;
    ui.pickedCase = null;
    closeMenu();
    bar.querySelector('[data-act="done-arranging"]').hidden = !on;
    build();
    say(on ? w.arranging : w.doneSaid);
  }
  const saveCase = (id, fields) => app.saveHall({ cases: { ...hall.cases, [id]: { ...(hall.cases[id] ?? {}), kind: caseOf(id)?.fitted ? null : caseOf(id)?.kind, at: caseOf(id)?.at, icon: caseOf(id)?.icon, ...fields } } }).then(reload);
  function drawTools(dims) {
    tools.hidden = !ui.arrange;
    if (!ui.arrange) { fill(tools); return; }
    const kept = () => reload();
    toolsInto(tools, { dims, picked: ui.pickedCase === null ? null : caseOf(ui.pickedCase), fit: hall.fit, words: w, on: {
      add: async (kind, name) => {
        try {
          const made = addShelf(library, name);
          await app.saveLibrary(made.library);
          await app.saveHall({ cases: { ...hall.cases, [made.id]: { kind, at: null, icon: '' } } });
          await reload();
          ui.pickedCase = made.id;
          build();
          flyToCase(made.id);
          if (caseOf(made.id)?.homeless) toast(w.toast.noWall, { ms: 10000, dismiss: w.dismiss });
        } catch (err) { fail(w.fault.caseAdd)(err); }
      },
      rename: (id, name) => Promise.resolve().then(() => app.saveLibrary(renameShelf(library, id, name))).then(kept, (err) => { fail(w.fault.caseRename)(err); return reload(); }),
      kind: (id, kind) => saveCase(id, { kind }).catch(fail(w.fault.kind)),
      symbol: (id) => pickSymbol(id),
      addHere: (id) => openImporter(undefined, undefined, id),
      remove: (id) => removeCase(id),
      preview: (next) => build({ ...roomDims, ...next }),
      size: (key, value) => app.saveHall({ dims: { ...dims, [key]: value }, fit: false }).then(kept, fail(w.fault.size)),
      fitHall: () => app.saveHall({ fit: true }).then(kept, fail(w.fault.size)),
    } });
  }
  function pickSymbol(id) {
    const c = caseOf(id);
    if (c) symbolDialog(c.name, c.icon, (icon) => saveCase(id, { icon }).catch(fail(w.fault.symbol)), w);
  }
  async function removeCase(id) {
    try {
      const { [id]: gone, ...rest } = hall.cases;
      await app.saveLibrary(removeShelf(library, id));
      await app.saveHall({ cases: rest });
      ui.pickedCase = null;
      await reload();
      toast(w.toast.caseRemoved, { dismiss: w.dismiss });
    } catch (err) { fail(w.fault.caseRemove)(err); }
  }

  // ----- pointer: pan, drag a scroll, drag a bookcase, long press
  let gesture = null;
  /** The point of the bookcase fronts under the pointer: a metre of the strip and metres above the floor. */
  const onFronts = (clientX, clientY) => camera.toMetres(clientX, clientY, wrap.getBoundingClientRect(), ROOM.caseDepth);
  const overRows = (clientX, clientY) => {
    const p = onFronts(clientX, clientY);
    const c = p ? plan.cases.find((x) => !x.homeless && p.x >= x.x0 && p.x <= x.x1) : null;
    if (!c) return null;
    const spec = caseSpec(c.kind);
    const u = (p.x - c.x0 - CASE.side) / (spec.width - 2 * CASE.side);
    const v = (c.height - CASE.cornice - p.y) / (c.height - CASE.cornice - CASE.plinth);
    return { c, u: Math.min(1, Math.max(0, u)), v };
  };
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || ui.opening || ui.away) return;
    const scroll = event.target.closest('.mu-scroll');
    // a bookcase is taken by its name plate or, where the tools lie over that, by its plinth
    const plate = event.target.closest('.mu-case__plate, .mu-case__plinth');
    const kind = ui.arrange && scroll ? 'scroll' : ui.arrange && plate ? 'case' : scroll || plate || event.target.closest('button') ? 'press' : 'pan';
    gesture = { kind, x: event.clientX, y: event.clientY, last: event.clientX, moved: false, from: kind === 'scroll' || kind === 'case' ? onFronts(event.clientX, event.clientY) : null, by: 0, id: scroll?.dataset.course ?? null, node: scroll ?? plate?.closest('.mu-case') ?? null, pointer: event.pointerId };
    ui.dragged = false;
    if (scroll && !ui.arrange) { clearTimeout(timers.press); timers.press = setTimeout(() => { if (gesture && !gesture.moved) { ui.dragged = true; scrollMenu(scroll.dataset.course, { x: event.clientX, y: event.clientY }); } }, LONG_PRESS_MS); }
    if (kind === 'pan') stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => {
    wake();
    if (!gesture) return;
    if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < DRAG_START) return;
    if (!gesture.moved) { gesture.moved = true; clearTimeout(timers.press); if (gesture.kind !== 'press') { ui.dragged = true; root.dataset.dragging = gesture.kind; try { stage.setPointerCapture(gesture.pointer); } catch { /* a pointer that is already gone cannot be captured */ } } }
    if (gesture.kind === 'pan') {
      camera.drag(event.clientX - gesture.last);
      gesture.last = event.clientX;
      tipDone('look');
    } else if (gesture.kind === 'scroll') {
      // the scroll follows the pointer in the plane of the bookcase fronts
      const now = onFronts(event.clientX, event.clientY);
      if (now && gesture.from && now.wall === gesture.from.wall) gesture.node.style.transform = `translate(${((now.x - gesture.from.x) * m.S).toFixed(1)}px, ${(-(now.y - gesture.from.y) * m.S).toFixed(1)}px)`;
      gesture.node.classList.add('is-dragged');
      const over = overRows(event.clientX, event.clientY);
      const hang = plan.places.get(gesture.id)?.hang ?? null;
      gesture.target = over ? { shelf: over.c.id, ...snapSlot(over.c.kind, over.u, Math.min(0.999, Math.max(0, over.v)), Boolean(hang)) } : null;
      showGhost(gesture.target, gesture.id);
    } else if (gesture.kind === 'case') {
      const now = onFronts(event.clientX, event.clientY);
      if (now && gesture.from) gesture.by = now.x - gesture.from.x;
      if (now && gesture.from && now.wall === gesture.from.wall) gesture.node.style.transform = `translate3d(${(gesture.by * m.S).toFixed(1)}px, 0px, ${ROOM.caseDepth * m.S}px)`;
      gesture.node.classList.add('is-dragged');
    }
  });
  const endGesture = (event) => {
    clearTimeout(timers.press);
    const g = gesture;
    gesture = null;
    delete root.dataset.dragging;
    if (!g || !g.moved) return;
    if (g.kind === 'pan') { camera.settle(); return; }
    stage.querySelector('.mu-ghost')?.remove();
    if (g.kind === 'scroll') {
      if (g.target && event.type === 'pointerup') move(g.id, g.target).catch(fail(w.fault.move)); else build();
    } else if (g.kind === 'case') {
      const id = g.node.dataset.case === 'table' ? '' : g.node.dataset.case;
      const at = event.type === 'pointerup' ? snapCase(plan.cases, id, caseOf(id).at + g.by, roomDims) : null;
      if (at === null) build(); else saveCase(id, { at }).then(() => sound.thud(), fail(w.fault.caseMove));
    }
  };
  stage.addEventListener('pointerup', endGesture);
  stage.addEventListener('pointercancel', endGesture);
  stage.addEventListener('click', (event) => {
    const scroll = event.target.closest('.mu-scroll');
    const dragged = ui.dragged;
    ui.dragged = false;
    if (scroll) {
      event.preventDefault();
      if (dragged) return;
      if (ui.arrange) scrollMenu(scroll.dataset.course, { x: event.clientX, y: event.clientY }); else open(scroll.dataset.course);
      return;
    }
    if (dragged) return;
    const act = event.target.closest('[data-act]')?.dataset.act;
    if (act === 'case') {
      const id = event.target.closest('.mu-case').dataset.case;
      const shelf = id === 'table' ? '' : id;
      if (ui.arrange) { ui.pickedCase = shelf; build(); tools.querySelector('[data-act="case-rename"]')?.focus({ preventScroll: true }); } else flyToCase(shelf);
    } else if (act === 'door' && !ui.away) {
      // the eye walks up to the door before the place is left
      ui.away = true;
      sound.thud();
      camera.visit(standPose(roomDims, door(roomDims).at, 1.5), 650).arrived.then(() => app.go(hall.lastRoom && volumeOf(hall.lastRoom) ? courseRoute(hall.lastRoom) : titleRoute()));
    } else if (act === 'floor') o.onList?.();
    else if (act === 'add-here') openImporter();
  });
  stage.addEventListener('contextmenu', (event) => {
    const scroll = event.target.closest('.mu-scroll');
    if (!scroll) return;
    event.preventDefault();
    scrollMenu(scroll.dataset.course, { x: event.clientX, y: event.clientY });
  });
  stage.addEventListener('pointerover', (event) => {
    const scroll = event.target.closest('.mu-scroll');
    if (scroll && !gesture) notice(scroll.dataset.course);
  });
  stage.addEventListener('focusin', (event) => {
    const scroll = event.target.closest('.mu-scroll');
    // the door or a bookcase's name plate reached by Tab is turned to, so the keyboard never acts on what is out of sight
    const fixed = scroll || ui.away || ui.opening ? null : event.target.closest('.mu-hall__door') ? door(roomDims).at : caseOf(event.target.closest('.mu-case')?.dataset.case === 'table' ? '' : event.target.closest('.mu-case')?.dataset.case ?? null)?.at;
    if (Number.isFinite(fixed) && Math.abs(camera.awayFrom(fixed)) > camera.span() / 2 - 0.8) camera.flyTo(fixed);
    if (!scroll) return;
    // a scroll reached by Tab is brought before the eye; one already in sight is not re-centred
    const at = plan.scrolls.find((x) => x.id === scroll.dataset.course)?.at ?? camera.cam.x;
    const inSight = Math.abs(camera.awayFrom(at)) < camera.span() / 2 - 0.6;
    // (not while the eye is only visiting: the walk in or a scroll going back would be flown away from)
    if (ui.selected !== scroll.dataset.course || !inSight) select(scroll.dataset.course, !inSight && !ui.away && !ui.opening);
  });
  // a browser scrolls a clipped box to bring a focused link into view; the strip is moved by its transform only
  wrap.addEventListener('scroll', () => { wrap.scrollLeft = 0; wrap.scrollTop = 0; });
  wrap.addEventListener('wheel', (event) => {
    if (ui.opening || ui.away) return;
    event.preventDefault();
    wake();
    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) { camera.drag(-(event.deltaX || event.deltaY)); camera.settle(); } else camera.dolly(event.deltaY < 0 ? 1 : -1);
  }, { passive: false });

  // ----- keys
  const KEY_DIR = Object.freeze({ a: 'left', d: 'right', arrowleft: 'tleft', arrowright: 'tright', w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down' });
  const onKeyDown = (event) => {
    wake();
    if (event.key === 'Shift') { held.add('shift'); drive(); return; }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') {
      if (ui.opening) { ui.opening.cancel(); event.preventDefault(); } else if (ui.menu) closeMenu(); else if (ui.move) ui.move.close(); else if (ui.importer && !typing(event.target)) closeImporter(); else if (ui.arrange && !typing(event.target)) setArrange(false); else if (ui.selected) select(null, false);
      return;
    }
    if (typing(event.target) || event.target.closest?.('.mu-menu, .mu-move, .mu-hall__tools, .mu-hall__desk')) {
      if ((event.key === 'Delete' || event.key === 'Backspace') && ui.menu && ui.selected && event.target.closest('.mu-menu') && event.target.tagName !== 'INPUT') { const v = volumeOf(ui.selected); closeMenu(); remove(v).catch(fail(w.fault.remove)); event.preventDefault(); }
      return;
    }
    const key = event.key.toLowerCase();
    if (ui.opening) { if (event.key === 'Enter' || key === ' ') { ui.opening.skip(); event.preventDefault(); } return; }
    if (KEY_DIR[key]) { held.add(KEY_DIR[key]); drive(); event.preventDefault(); return; }
    if (key === 'v') setMode(mode === 'walk' ? 'overview' : 'walk');
    else if (key === 'm') openMap();
    else if (key === 'l') o.onList?.();
    else if (key === '/') { search.focus(); event.preventDefault(); }
    else if (key === '[') stepScroll(-1);
    else if (key === ']') stepScroll(1);
    else if (event.key === 'Enter' && ui.selected && !event.target.closest('a, button')) open(ui.selected);
    else if ((event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) && (ui.selected || ui.noticed)) { const id = ui.selected || ui.noticed; const r = scrollNode(id).getBoundingClientRect(); scrollMenu(id, { x: r.right, y: r.top }); event.preventDefault(); }
    else if ((event.key === 'Delete' || event.key === 'Backspace') && ui.arrange && ui.pickedCase && caseOf(ui.pickedCase)?.removable) removeCase(ui.pickedCase);
  };
  const onKeyUp = (event) => {
    if (event.key === 'Shift') held.delete('shift');
    const dir = KEY_DIR[event.key.toLowerCase()];
    if (dir) held.delete(dir);
    drive();
  };
  const onBlur = () => { held.clear(); drive(); };
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  root.addEventListener('pointermove', wake);
  const onResize = () => { clearTimeout(timers.resize); timers.resize = setTimeout(() => build(), 120); };
  window.addEventListener('resize', onResize);
  speedRange.addEventListener('input', () => { speed = Number(speedRange.value); speedRead.textContent = `${speed.toFixed(1)} m/s`; drive(); });
  speedRange.addEventListener('change', () => app.saveHall({ speed }).catch(() => undefined));

  // ----- top bar, corner, dialogs
  function openMap() {
    if (document.querySelector('dialog[data-dialog="map"]')) { document.querySelector('dialog[data-dialog="map"]').close(); return; }
    mapDialog({ cases: plan.cases, dims: roomDims, pose: camera.pose, pieces, onFly: flyToCase, onSymbol: pickSymbol, words: w });
  }
  mini.addEventListener('click', openMap);
  menuBtn.addEventListener('click', () => { const r = menuBtn.getBoundingClientRect(); if (menuBtn.dataset.course) scrollMenu(menuBtn.dataset.course, { x: r.left, y: r.top - 8, above: true }); });
  async function importFile(file) {
    const said = await importInto(app, file, { library, hall, words: w });
    await reload();
    if (said.id) select(said.id, true);
    return said.id ? w.port.onTable(volumeOf(said.id)?.title ?? said.id) : said.text;
  }
  const exportLibrary = (onlyVisible) => exportLibraryFile(app, volumes, { library, hall, onlyVisible, words: w });
  async function promptPack() {
    const { mod } = await app.optional('author');
    return mod?.systemPrompt ? mod.systemPrompt() : null;
  }
  async function reseed() {
    const said = await reseedExamples(app, w);
    await reload();
    return said;
  }
  more.addEventListener('click', () => {
    const r = more.getBoundingClientRect();
    closeMenu();
    ui.menu = openMenu(root, { x: r.right - 220, y: r.bottom + 6 }, { title: w.more_.title, sub: w.libraryName(app.saves.current.name), onClose: () => { ui.menu = null; }, items: [
      { label: ui.arrange ? w.doneArranging : w.more_.arrange, act: 'more-arrange', run: () => setArrange(!ui.arrange) },
      { label: w.more_.ledger, act: 'more-ledger', run: () => ledgerDialog(volumes, (v) => app.href(courseRoute(v.id)), Date.now(), w) },
      { label: w.more_.port, act: 'more-port', run: () => portDialog({ volumes, onExportLibrary: exportLibrary, onExportCourse: exportOne, onImport: importFile, onPromptPack: promptPack, words: w }) },
      { label: w.more_.saves, act: 'more-saves', run: () => savesDialog(app, Date.now(), w) },
      { label: w.more_.list, act: 'more-list', run: () => o.onList?.() },
      { label: w.more_.settings, act: 'more-settings', run: () => app.go(settingsRoute()) },
      { label: w.more_.main, act: 'more-title', run: () => app.go(titleRoute()) },
    ] });
  });
  function drawCorner() {
    const volume = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: sound.volume, 'aria-label': w.volume, hidden: !sound.on, dataset: { act: 'volume' } });
    volume.addEventListener('input', () => { sound.set({ volume: Number(volume.value) }); });
    volume.addEventListener('change', () => { app.saveHall({ sound: { on: sound.on, volume: sound.volume } }).catch(() => undefined); sound.tick(); });
    fill(corner,
      h('div.mu-hall__sound', null, button(w.sound(sound.on), { iconOnly: true, onClick: () => { sound.set({ on: !sound.on }); app.saveHall({ sound: { on: sound.on, volume: sound.volume } }).catch(() => undefined); drawCorner(); sound.tick(); }, attrs: { dataset: { act: 'sound', on: sound.on ? '1' : '' }, 'aria-pressed': String(sound.on) } }), volume),
      button(w.quality(w.qualities[app.settings.quality]), { iconOnly: true, onClick: async () => { const next = QUALITIES[(QUALITIES.indexOf(app.settings.quality) + 1) % QUALITIES.length]; await app.saveSettings({ quality: next }); drawCorner(); toast(w.toast.quality(w.qualities[next]), { dismiss: w.dismiss }); }, attrs: { dataset: { act: 'quality', quality: app.settings.quality } } }),
      button(w.engine, { iconOnly: true, onClick: async () => engineDialog(app, (await app.optional('providers')).mod, () => undefined, w), attrs: { dataset: { act: 'engine' } } }),
      button(w.hallMap, { icon: 'map', iconOnly: true, onClick: openMap, attrs: { dataset: { act: 'map-button' } } }));
    corner.querySelector('[data-act="sound"]').append(h('span', { 'aria-hidden': 'true' }, sound.on ? '♪' : '♪̸'));
    corner.querySelector('[data-act="quality"]').append(h('span', { 'aria-hidden': 'true' }, { auto: '◐', low: '○', high: '●' }[app.settings.quality]));
    corner.querySelector('[data-act="engine"]').append(h('span', { 'aria-hidden': 'true' }, '✦'));
  }

  // ----- adding a document
  function closeImporter() { ui.importer?.destroy(); ui.importer = null; ui.importShelf = null; desk.hidden = true; fill(desk); app.state = { ...app.state, importer: null }; }
  function openImporter(file, draft, shelf = null) {
    if (ui.importer) { if (file) ui.importer.take(file); return; }
    ui.importShelf = shelf;
    const slot = h('div');
    // the importer has its own heading and Close; the desk only says which bookcase the document is for
    fill(desk, shelf !== null && shelf !== TABLE_ID && caseOf(shelf) ? h('p.mu-caps.mu-hall__deskhead', null, w.toast.forCase(caseOf(shelf).name)) : null, slot);
    desk.hidden = false;
    ui.importer = mountImporter(app, slot, {
      file, draft, onCancel: closeImporter,
      onDone: async ({ id, note }) => {
        const target = ui.importShelf;
        closeImporter();
        await reload();
        if (target !== null && target !== TABLE_ID && caseOf(target)) await move(id, { shelf: target }).catch(() => undefined);
        fill(flash, h('p.mu-hall__note', { role: 'status' }, note, ' ', button(w.dismiss, { kind: 'quiet', onClick: () => fill(flash) })));
        select(id, true);
        scrollNode(id)?.focus({ preventScroll: true });
      },
    });
  }
  const onDrop = (event) => { const file = event.dataTransfer?.files?.[0]; if (file && !ui.importer) { event.preventDefault(); openImporter(file); } };
  const onOver = (event) => { if (event.dataTransfer?.types?.includes('Files')) event.preventDefault(); };
  root.addEventListener('dragover', onOver);
  root.addEventListener('drop', onDrop);

  // ----- first drawing
  app.state = { view: 'hub', place: 'hall', loading: true };
  ({ volumes, library } = await gather(app));
  drawCorner();
  // a scroll coming back from its room is the one in hand: it is lit, and the keyboard starts on it (main.js FIRST_FOCUS)
  if (app.arriving?.kind === 'shelve' && app.arriving.from?.course) ui.selected = app.arriving.from.course;
  build();
  // Continue returns to the exact place the eye was left; a first visit looks at the bookcase of the newest scroll
  if (mode === 'walk' && hall.cam?.pose) camera.set({ mode, pose: hall.cam.pose });
  else {
    const hero = hall.cam ? hall.cam.x : heroOf() ?? 0;
    const home = plan.cases.find((c) => !c.homeless && hero >= c.x0 && hero <= c.x1);
    camera.set({ mode, at: hero, near: hall.cam?.z ?? (home ? camera.nearFor(hero, home.width) : 1) });
  }
  wake();
  // how the hall is entered: through the door from the title page, or with a scroll coming back from its room
  const arriving = app.arriving;
  if (!app.reducedMotion && arriving?.kind === 'door') app.places.onArrive(walkIn);
  else if (!app.reducedMotion && arriving?.kind === 'shelve' && arriving.from?.course) app.places.onArrive(() => shelve(arriving.from.course));
  if (app.seeded?.missing && volumes.length === 0) toast(w.toast.noExamples, { ms: 12000, dismiss: w.dismiss });
  // An outline that was being confirmed is kept as a draft. Asked for (the title page's "Add a document"),
  // it is opened again; otherwise the hall only says that it waits, so the room is not covered on arrival.
  const draft = await app.getFlag(DRAFT_FLAG).catch(() => null);
  if (app.intent === 'import') { app.intent = null; openImporter(undefined, isDraft(draft) ? draft : undefined); } else if (isDraft(draft)) {
    fill(flash, h('p.mu-hall__note', { role: 'status', dataset: { role: 'draft' } }, w.toast.draft(tagTitle(typeof draft.title === 'string' && draft.title ? draft.title : w.toast.aDocument, 40)),
      button(w.toast.continue, { kind: 'quiet', onClick: () => { fill(flash); openImporter(undefined, draft); }, attrs: { dataset: { act: 'draft-continue' } } }), ' ',
      button(w.toast.discard, { kind: 'quiet', onClick: () => { fill(flash); app.setFlag(DRAFT_FLAG, null).catch(() => undefined); }, attrs: { dataset: { act: 'draft-discard' } } })));
  }

  return {
    destroy() {
      for (const t of Object.values(timers)) clearTimeout(t);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      ui.importer?.destroy();
      ui.menu?.close();
      ui.move?.close();
      for (const d of document.querySelectorAll('dialog.mu-hall-dialog')) d.close();
      camera.destroy();
      sound.destroy();
      barSize?.disconnect();
    },
  };
}
