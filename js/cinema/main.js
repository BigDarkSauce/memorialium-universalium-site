/**
 * The cinema page (cinema.html): boots the stage, the palace and the episodes (js/cinema/episodes/index.js), and runs
 * the one render loop. Two modes: the board (the palace drifts; stations open films) and the episode (the clock drives
 * every frame). Between them the camera flies in real time while the grains flow from one formation into the next.
 * Frames are drawn only while something moves: the film's time, a flight, the learner's move, the drifting board, or
 * (paused) the living materials at a gentle rate.
 * Deep links: #part1, #part2, #ep01, #ep01@42.5 (paused at that moment), and the same for every episode id.
 * Books: ?book=<id> picks the book whose palace this is (js/cinema/books/index.js; Gödel, Escher, Bach by default), and
 * its films keep their own ids (cinema.html?book=cmrb#c01@12).
 */
import * as THREE from '../../vendor/three/three.module.js';
import { createStage } from './stage.js';
import { createPlayer } from './player.js';
import { createPalace } from './palace.js';
import { books, bookById, bookIdOf, filmPattern, parentOf, filmHref, inWords } from './books/index.js';
import { fit, bezier3 } from './camera.js';
import { phoneView, phoneHoldView, underCard } from '../core/cinema/phone.js';
import { createFreeCam } from './freecam.js';
import { createNotes } from './notes.js';
import { createStructure } from './structure.js';
import { locate } from '../core/cinema/timeline.js';
import { smooth } from '../core/cinema/ease.js';

const N = 12000;
const FLIGHT = 1.6;
const WATCHED_KEY = 'mu.cinema.watched';
/** GEB keeps the key it always had; another book's stations are remembered under a key of its own. */
let watchedKey = WATCHED_KEY;
const page = document.documentElement;

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

function readWatched() {
  try { const v = JSON.parse(localStorage.getItem(watchedKey) ?? '[]'); return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []); } catch { return new Set(); }
}
function markWatched(id) {
  const w = readWatched(); if (w.has(id)) return;
  w.add(id);
  try { localStorage.setItem(watchedKey, JSON.stringify([...w])); } catch { /* storage refused: the glow lasts this visit only */ }
}

/** The grains as they stand at a moment of a frame (the mix done on the CPU, once): a flight's starting point. */
function mixed(f) {
  if (f.mix >= 1) return f.to; if (f.mix <= 0) return f.from;
  const s = smooth(f.mix); const pos = new Float32Array(f.to.pos.length); const col = new Float32Array(f.to.col.length);
  for (let i = 0; i < pos.length; i += 1) { pos[i] = f.from.pos[i] + (f.to.pos[i] - f.from.pos[i]) * s; col[i] = f.from.col[i] + (f.to.col[i] - f.from.col[i]) * s; }
  const near = s < 0.5 ? f.from : f.to;
  return { pos, col, mat: near.mat, glint: near.glint, shape: near.shape, body: near.body };
}

async function boot() {
  const which = bookIdOf(location.search);
  if (!which.known) page.dataset.bookError = `no book "${which.asked}"`;
  const meta = bookById(which.id); const book = await meta.load();
  const { EPISODES, stationById, castOf } = book; const read = (text) => inWords(text, meta.id);
  const episodeOfStation = (sid) => { const st = stationById(sid); return st?.episode && EPISODES[st.episode] ? st.episode : null; };
  page.dataset.book = meta.id;
  watchedKey = meta.id === 'geb' ? WATCHED_KEY : `${WATCHED_KEY}.${meta.id}`;
  document.title = `${meta.title} · Cinema · Memorialium Universalium`;
  await Promise.all([document.fonts.load('600 80px "EB Garamond"'), document.fonts.load('400 20px "EB Garamond"'), document.fonts.load('400 16px "Alegreya Sans"'), document.fonts.load('400 16px "IBM Plex Mono"')]).catch(() => {});
  const stageHost = document.querySelector('[data-stage]'); const ui = document.querySelector('[data-ui]');
  const stage = createStage(stageHost, THREE, { n: N, read, bands: true });
  let watched = readWatched();
  let mode = 'board'; let flight = null; let hold = null; let bridge = null; let dirty = true; let last = null; let lastBoardDraw = 0; let flightId = 0;
  let current = null; // the last frame drawn
  const aspect = () => (stageHost.clientWidth || 1) / (stageHost.clientHeight || 1);
  const seconds = () => performance.now() / 1000;
  // Free view: the viewer's own camera at any moment of a film; the film's camera is kept and glided back to.
  const free = createFreeCam(document, { onChange: () => { dirty = true; syncFree(); } });
  // The film's camera as this screen frames it: fitted to its span, and on a portrait phone framed again onto the frame's
  // text bodies and raised clear of the caption (js/core/cinema/phone.js); a desktop screen gets the fitted camera.
  // While a hold's panel stands over the foot of a phone as a sheet, the frame is framed in the band the sheet leaves free
  // (between the top bar and the sheet), so the bodies the dials move stay in view (phoneHoldView).
  const view = (f) => {
    const band = mode === 'episode' && aspect() < 1 ? holdBand() : null;
    return band ? phoneHoldView(f.camera, f.bodies, { aspect: aspect(), width: stageHost.clientWidth, band }) : phoneView(f.camera, f.bodies, { aspect: aspect(), width: stageHost.clientWidth });
  };
  /** The free band of a phone screen while a hold sheet is open, as fractions of the stage height: [top, bottom], or null. */
  function holdBand() {
    const sheet = film?.holdPanel?.el; if (!sheet || sheet.hidden) return null;
    const st = stageHost.getBoundingClientRect(); if (!(st.height > 0)) return null;
    const bar = film.root.querySelector('.cine-bar')?.getBoundingClientRect();
    if (bar && bar.height > 0) { const h = `${Math.round(st.bottom - bar.top)}px`; if (filmEl.style.getPropertyValue('--cine-bar-h') !== h) filmEl.style.setProperty('--cine-bar-h', h); }
    const sr = sheet.getBoundingClientRect(); const tr = top.getBoundingClientRect();
    const y0 = Math.min(0.5, Math.max(0, (tr.bottom - st.top) / st.height)); const y1 = Math.min(1, Math.max(y0 + 0.2, (sr.top - st.top) / st.height));
    return [y0, y1];
  }
  // In a film the phone view glides (0.3 s) instead of jumping where a film's bodies pop in or out at full solidity or a
  // text body changes its words; the frame itself stays a pure function of time. A seek, a hold's start or a pause in
  // drawing snaps it, so any moment shown after a seek is exactly phoneView of that frame.
  let eased = null;
  function easedView(f) {
    const v = view(f); const now = seconds();
    if (aspect() >= 1 || !eased || Math.abs((f.time ?? 0) - eased.t) > 0.5 || now - eased.at > 0.5) { eased = { pos: v.pos, look: v.look, t: f.time ?? 0, at: now }; return v; }
    const k = 1 - Math.exp(-(now - eased.at) / 0.3);
    eased = { pos: eased.pos.map((x, i) => x + (v.pos[i] - x) * k), look: eased.look.map((x, i) => x + (v.look[i] - x) * k), t: f.time ?? 0, at: now };
    return { ...v, pos: eased.pos, look: eased.look };
  }
  const draw = (f) => { current = f; stage.draw({ ...f, labels: underCard(f.labels, mode === 'episode' ? film?.player.cardShown() : 0), camera: free.camera(mode === 'episode' ? easedView(f) : view(f), seconds()) }); };

  // ---- the film's own chrome (shared by every episode) --------------------------------------------------------
  const filmEl = el('div', 'cine-film', { hidden: '' });
  const top = el('header', 'cine-film__top');
  const back = el('button', 'cine-btn cine-btn--ghost', { type: 'button', title: 'Back to the palace (B)', text: '‹ Palace' });
  const backDeep = el('button', 'cine-btn cine-btn--go cine-backdeep', { type: 'button', hidden: '', title: 'Back to the episode, at the moment you left it' });
  backDeep.addEventListener('click', () => returnFromDeep());
  const heading = el('h1', 'cine-film__title');
  const headNum = el('span', 'cine-film__ep'); const headTitle = el('span'); heading.append(headNum, headTitle);
  const topTools = el('div', 'cine-film__tools');
  const indexBtn = el('button', 'cine-btn cine-btn--ghost', { type: 'button', title: 'Every concept (I)', text: 'Index' });
  const aboutBtn = el('button', 'cine-btn cine-btn--ghost', { type: 'button', 'aria-expanded': 'false', text: 'About' });
  const freeBtn = el('button', 'cine-btn cine-btn--ghost cine-free', { type: 'button', 'aria-pressed': 'false', title: 'Turn around the scene and move in or out (F)', text: 'Free view' });
  const freeHint = el('p', 'cine-free-hint', { hidden: '', text: 'Drag to turn · Shift-drag to slide · wheel or pinch to move in and out · F or Film view to return' });
  const notesBtn = el('button', 'cine-btn cine-btn--ghost', { type: 'button', 'aria-pressed': 'false', title: 'The questions this scene answers, with their answers (N)', text: 'Notes' });
  topTools.append(freeBtn, notesBtn, indexBtn, aboutBtn); top.append(back, backDeep, heading, topTools);
  const about = el('section', 'cine-panel cine-about', { hidden: '', 'aria-labelledby': 'cine-about-h' });
  const playerHost = el('div', 'cine-players');
  filmEl.append(top, playerHost, about, freeHint);
  // Study notes: the deep study's questions this scene answers, beside the film (js/cinema/notes.js).
  const notes = createNotes(filmEl, { base: `./${meta.notes}` });
  const syncNotes = () => { notesBtn.setAttribute('aria-pressed', String(notes.isOpen())); if (!notes.isOpen() || !film) return; const { scene } = locate(film.episode.ep, film.player.state().t); notes.show(film.id, scene.id, scene.title); };
  const toggleNotes = () => { notes.toggle(); syncNotes(); };
  // A real structure in 3D over the film: the film pauses under it and goes on as it was (js/cinema/structure.js).
  let wasPlaying = false;
  const structure = createStructure(filmEl, {
    onOpen: () => { wasPlaying = film.player.state().playing; film.player.pause(); },
    onClose: () => { if (wasPlaying && !film.player.state().playing) film.player.toggle(); dirty = true; },
  });
  ui.append(filmEl);

  function renderAbout(f) {
    about.replaceChildren();
    const close = el('button', 'cine-x', { type: 'button', 'aria-label': 'Close', text: '×' });
    close.addEventListener('click', () => toggleAbout(false));
    const credit = el('a', 'cine-link', { href: f.episode.credit.href, rel: 'noreferrer', text: f.episode.credit.text });
    const creditP = el('p', 'cine-panel__note'); creditP.append('Source: ', credit, '.');
    about.append(close, el('h2', 'cine-panel__h', { id: 'cine-about-h', text: 'About this episode' }), el('p', 'cine-panel__note', { text: f.episode.credit.note }), creditP);
    const parts = castOf(f.station);
    if (parts.length) {
      about.append(el('h3', 'cine-panel__sub', { text: 'What stands for what' }));
      const dl = el('dl', 'cine-cast');
      for (const c of parts) dl.append(el('dt', null, { text: c.anchor }), el('dd', null, { text: c.breaks ? `${c.stands}. It breaks down: ${c.breaks}.` : c.stands }));
      about.append(dl);
    }
    const keys = el('dl', 'cine-keys');
    for (const [k, v] of [['Space', 'play or pause'], ['← →', 'five seconds'], ['Shift ← →', 'chapter'], ['J  K  L', 'unwind, pause, play'], ['[  ]', 'slower, faster'], ['0 – 9', 'jump to 0 – 90 %'], ['B', 'back to the palace'], ['I', 'index']]) keys.append(el('dt', null, { text: k }), el('dd', null, { text: v }));
    about.append(keys);
  }
  const toggleAbout = (on = about.hidden) => { about.hidden = !on; aboutBtn.setAttribute('aria-expanded', String(on)); if (on) about.querySelector('.cine-x')?.focus(); };
  aboutBtn.addEventListener('click', () => toggleAbout());

  // ---- films: made on first opening, kept for the visit -------------------------------------------------------
  const films = new Map(); const modules = new Map(); const deepIndex = new Map(); let film = null; let ret = null;
  /** Load an episode's module once (the registry is lazy: an episode costs nothing until it is opened). Its deep dives
   *  (sublessons: short films that branch from a scene, js/cinema/episodes/epNN-dK.js) are registered as it loads. */
  async function loadEpisode(id) {
    if (!modules.has(id)) {
      if (!EPISODES[id]) { const parent = parentOf(id); if (parent !== id && !modules.has(parent)) await loadEpisode(parent); }
      const loader = EPISODES[id]?.load ?? deepIndex.get(id)?.load;
      if (!loader) throw new Error(`no film "${id}"`);
      const mod = await loader(); modules.set(id, mod);
      for (const d of mod.DEEPER ?? []) deepIndex.set(d.id, { ...d, parent: id });
    }
    return modules.get(id);
  }
  function filmOf(id) {
    if (films.has(id)) return films.get(id);
    const dive = deepIndex.get(id); const entry = EPISODES[id] ?? { ...EPISODES[dive.parent], deep: dive }; const mod = modules.get(id);
    const episode = { ...mod.makeEpisode(), number: entry.number };
    const root = el('div', 'cine-player', { hidden: '' }); playerHost.append(root);
    const f = { id, station: entry.station, episode, root, player: null, holdPanel: null, deep: entry.deep ?? null };
    f.player = createPlayer(root, {
      onNames: stage.names, read,
      episode, cast: mod.CAST ?? castOf(entry.station), deeper: entry.deep ? [] : mod.DEEPER ?? [], onDeeper: (d) => openDeeper(d),
      structures: mod.STRUCTURES ?? [], onStructure: (s) => structure.open(s),
      onHold: () => openHold(f),
      onEnd: () => { markWatched(f.station); watched = readWatched(); palace.refresh(); },
      onChange: () => { dirty = true; if (!f.player.state().held) f.holdPanel?.close(); updateHash(); },
    });
    // A hand-built film exports createHold from its module; a film on the dive kit carries it (episode.createHold).
    const makeHold = mod.createHold ?? episode.createHold;
    if (makeHold && episode.hold) {
      f.holdPanel = makeHold(filmEl, {
        hold: episode.hold,
        // A move: the grains flow from what is on screen now into the episode's frame for the new state (any state the
        // episode's hold understands: a string, a tape, a choice). holdFrame(state, previous, mix, time) -> frame.
        onMove: (s, prev) => { const fr = current ?? episode.holdFrame(prev, prev, 1, seconds()); hold = { s, prev, from: mixed(fr), fromKey: `hold${(flightId += 1)}`, start: seconds() }; dirty = true; },
        onContinue: () => {
          const fr = holdFrameNow(); f.holdPanel.el?.classList.remove('is-folded');
          bridge = { form: mixed(fr), key: `bridge${(flightId += 1)}`, start: seconds(), dur: 1.4 };
          hold = null; f.holdPanel.close(); f.player.release(episode.hold.id);
        },
      });
    }
    if (f.holdPanel?.el) addFold(f.holdPanel.el);
    films.set(id, f);
    return f;
  }
  function showFilm(f) {
    for (const g of films.values()) { g.root.hidden = g !== f; if (g !== f) { g.player.pause(); g.holdPanel?.close(); } }
    film = f;
    headNum.textContent = f.deep ? `Episode ${f.episode.number} · deeper` : `Episode ${f.episode.number}`; headTitle.textContent = f.episode.play.title;
    backDeep.hidden = !(f.deep && ret);
    if (f.deep && ret) backDeep.textContent = `‹ Back to episode ${f.episode.number} at ${Math.floor(ret.t / 60)}:${String(Math.floor(ret.t % 60)).padStart(2, '0')}`;
    renderAbout(f);
  }
  /** A deep dive: the grains flow from the episode's moment into the sublesson; the way back returns to that moment. */
  async function openDeeper(d) {
    if (!film) return;
    ret = { id: film.id, t: film.player.state().t };
    film.player.pause(); free.leave(seconds());
    try { await loadEpisode(d.id); } catch (e) { page.dataset.loadError = `${d.id}: ${e?.message ?? e}`; ret = null; return; }
    const f = filmOf(d.id);
    bridge = { form: mixed(current), key: `deep${(flightId += 1)}`, start: seconds(), dur: 1.6 }; hold = null;
    showFilm(f); f.root.hidden = false; f.player.seek(0); f.player.play(1); dirty = true; updateHash();
  }
  function returnFromDeep() {
    if (!ret || !films.has(ret.id)) return;
    const f = films.get(ret.id); const t = ret.t;
    bridge = { form: mixed(current), key: `back${(flightId += 1)}`, start: seconds(), dur: 1.4 }; hold = null;
    ret = null; showFilm(f); f.player.seek(t); f.player.play(1); dirty = true; updateHash();
  }
  /** A phone folds the hold's sheet away to see the whole scene (CSS shows the fold only on narrow screens). It goes last
   *  in the panel, so the panel's own moves stay its first buttons. */
  function addFold(panel) {
    const fold = el('button', 'cine-btn cine-btn--ghost cine-hold__fold', { type: 'button', 'aria-expanded': 'true', 'aria-label': 'Fold the panel away', title: 'Fold the panel away', text: '▾' });
    fold.addEventListener('click', () => {
      const open = !panel.classList.toggle('is-folded');
      fold.setAttribute('aria-expanded', String(open)); fold.textContent = open ? '▾' : '▴';
      const say = open ? 'Fold the panel away' : 'Open the panel'; fold.setAttribute('aria-label', say); fold.title = say; dirty = true;
    });
    panel.append(fold);
  }
  function openHold(f) {
    f.holdPanel?.el?.classList.remove('is-folded'); const fb = f.holdPanel?.el?.querySelector('.cine-hold__fold'); if (fb) { fb.textContent = '▾'; fb.setAttribute('aria-expanded', 'true'); }
    const fr = current ?? f.episode.frameAt(f.player.state().t);
    hold = { s: f.episode.hold.start, from: mixed(fr), fromKey: `holdstart${(flightId += 1)}`, start: seconds() };
    f.holdPanel?.open(); dirty = true;
  }
  function holdFrameNow() {
    const now = seconds(); const mix = Math.min(1, (now - hold.start) / 1.6);
    return { ...film.episode.holdFrame(hold.s, hold.prev ?? hold.s, mix, now), from: hold.from, fromKey: hold.fromKey };
  }

  const palace = createPalace(ui, {
    book, meta, building: book.BUILDING ?? null,
    others: books().filter((b) => b.id !== meta.id && b.status === 'made').map((b) => ({ title: b.title, href: filmHref(b.id) })),
    n: N, watched: () => watched, onOpen: (sid, t) => openEpisode(sid, t),
    // The station card lists the station's deep dives (alcoves); opening one flies to its scene and branches there.
    deeperOf: async (sid) => { const id = episodeOfStation(sid); if (!id) return []; try { return (await loadEpisode(id)).DEEPER ?? []; } catch { return []; } },
    onOpenDeep: (sid, d) => openEpisode(sid, 0, () => { const sc = film.episode.ep.scenes.find((s) => s.id === d.scene); if (sc) film.player.seek(sc.start + 0.5); openDeeper(d); }),
  });

  // ---- flights between the board and the film ----------------------------------------------------------------
  function fly({ fromForm, toForm, camA, camB, ctrl, then }) {
    flightId += 1;
    flight = { start: seconds(), fromForm, toForm, camA: fit(camA, aspect()), camB: fit(camB, aspect()), ctrl, then, a: `flightA${flightId}`, b: `flightB${flightId}` };
    page.dataset.moving = '';
  }
  function flightFrame(now) {
    const u = Math.min(1, (now - flight.start) / FLIGHT); const e = smooth(u);
    const { camA, camB } = flight;
    return { from: flight.fromForm, to: flight.toForm, fromKey: flight.a, toKey: flight.b, mix: u, lift: 2.4, stagger: 0.5, jitter: 1, time: now, size: 7, glow: 1,
      camera: { pos: bezier3(camA.pos, flight.ctrl, camB.pos, e), look: camA.look.map((x, i) => x + (camB.look[i] - x) * e), fov: 42, span: 0 }, labels: [], u };
  }

  async function openEpisode(sid, t = 0, after = null) {
    const id = episodeOfStation(sid); if (!id) return;
    palace.closePanels();
    try { await loadEpisode(id); } catch (e) { page.dataset.loadError = `${id}: ${e?.message ?? e}`; return; }
    const f = filmOf(id);
    ret = null;
    if (mode === 'episode' && film === f) { f.player.seek(t); after?.(); return; }
    if (mode === 'episode') { hold = null; bridge = null; showFilm(f); f.player.seek(t); if (t === 0 && !after) f.player.play(1); dirty = true; updateHash(); after?.(); return; }
    showFilm(f);
    const target = f.episode.frameAt(t); const station = palace.stationAt(sid).p;
    palace.show(false); mode = 'flight';
    fly({ fromForm: mixed(current ?? palace.frame(seconds(), aspect())), toForm: mixed(target), camA: current ? view(current) : palace.cameraAt(0, aspect()), camB: view(target), ctrl: [station[0] * 1.15, station[1] + 2.2, station[2] * 1.15 + 3],
      then: () => { mode = 'episode'; filmEl.hidden = false; f.root.hidden = false; f.player.seek(t); if (t === 0 && !after) f.player.play(1); updateHash(); after?.(); } });
  }
  function backToBoard() {
    if (mode !== 'episode') return;
    film.player.pause(); film.holdPanel?.close(); hold = null; bridge = null; about.hidden = true; filmEl.hidden = true; mode = 'flight';
    free.leave(seconds());
    const target = palace.formOf().form;
    fly({ fromForm: mixed(current), toForm: target, camA: view(current), camB: palace.cameraAt(0, aspect()), ctrl: [0, 15, 14],
      then: () => { mode = 'board'; palace.show(true); palace.refresh(); updateHash(); } });
  }
  function syncFree() {
    freeBtn.setAttribute('aria-pressed', String(free.on)); freeBtn.textContent = free.on ? 'Film view' : 'Free view';
    freeHint.hidden = !free.on; filmEl.classList.toggle('is-free', free.on);
  }
  const toggleFree = () => { if (mode !== 'episode' || !current) return; free.toggle(view(current), seconds()); };
  freeBtn.addEventListener('click', toggleFree);
  notesBtn.addEventListener('click', toggleNotes);
  back.addEventListener('click', backToBoard);
  indexBtn.addEventListener('click', () => { film?.player.pause(); palace.openIndex(); });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range')) return;
    if (structure.isOpen()) { if (e.key === 'Escape') structure.close(); return; }
    if (e.key === 'Escape') { if (palace.indexOpen()) palace.closePanels(); else if (!about.hidden) toggleAbout(false); else if (mode === 'board') palace.select(null); return; }
    if ((e.key === 'b' || e.key === 'B') && mode === 'episode') { e.preventDefault(); backToBoard(); }
    if ((e.key === 'f' || e.key === 'F') && mode === 'episode') { e.preventDefault(); toggleFree(); }
    if ((e.key === 'n' || e.key === 'N') && mode === 'episode') { e.preventDefault(); toggleNotes(); }
    if (e.key === 'i' || e.key === 'I') { e.preventDefault(); if (palace.indexOpen()) palace.closePanels(); else { if (mode === 'episode') film.player.pause(); palace.openIndex(); } }
  });

  // Idle: while the film plays and nobody touches anything, the chrome steps back.
  let idleTimer = 0;
  const wake = () => { filmEl.classList.remove('is-idle'); clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (film?.player.state().playing && !filmEl.contains(document.activeElement)) filmEl.classList.add('is-idle'); }, 3200); };
  for (const ev of ['pointermove', 'pointerdown', 'keydown']) document.addEventListener(ev, wake, { passive: true });

  function updateHash() {
    const h = mode === 'episode' && film ? `#${film.id}@${film.player.state().t.toFixed(1)}` : `#${palace.board()}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  addEventListener('resize', () => { stage.resize(); dirty = true; });

  // ---- the loop -----------------------------------------------------------------------------------------------
  let lastLive = 0; let pausedAt = null;
  function loop(ms) {
    const now = ms / 1000; const dt = last === null ? 0 : Math.min(0.1, now - last); last = now;
    if (mode === 'flight' && flight) {
      const f = flightFrame(now); draw(f);
      if (f.u >= 1) { const then = flight.then; flight = null; delete page.dataset.moving; then(); dirty = true; }
    } else if (mode === 'board') {
      if (now - lastBoardDraw > 1 / 30 || dirty || palace.busy()) { draw(palace.frame(now, aspect())); palace.place(stage.project); lastBoardDraw = now; dirty = false; }
    } else if (mode === 'episode' && film && !structure.isOpen()) { // under the 3D panel the film rests: one WebGL picture at a time
      const moved = film.player.tick(dt);
      if (notes.isOpen()) syncNotes();
      const c = film.player.state();
      if (c.held && hold) { draw(holdFrameNow()); }
      else if (moved || dirty || bridge || free.gliding) {
        let f = film.episode.frameAt(c.t);
        if (bridge) { const u = Math.min(1, (now - bridge.start) / bridge.dur); f = { ...f, from: bridge.form, fromKey: bridge.key, mix: u, lift: 0.8 }; if (u >= 1) bridge = null; }
        draw(f);
      } else if (!c.playing && !c.held && now - lastLive > 1 / 15) {
        // Paused, the materials still live (at a gentle rate): water swirls, fire flickers, ash drifts, while the
        // film's time stays put. The living clock starts at the pause, so nothing jumps.
        pausedAt ??= now;
        const f = film.episode.frameAt(c.t);
        draw({ ...f, time: f.time + (now - pausedAt) * 0.5 }); lastLive = now;
      }
      if (c.playing) pausedAt = null;
      dirty = false;
    }
    requestAnimationFrame(loop);
  }

  // ---- the hooks a browser check uses -------------------------------------------------------------------------
  globalThis.__cine = {
    mode: () => mode, state: () => film?.player.state() ?? null, seek: (t) => film?.player.seek(t), pause: () => film?.player.pause(),
    film: () => film?.id ?? null,
    deeper: () => (film && modules.get(film.id)?.DEEPER) ?? [],
    dive: (id) => { const d = deepIndex.get(id); if (d) return openDeeper(d); return null; },
    back2: () => returnFromDeep(),
    play: () => film?.player.play(1),
    holds: () => (film ? film.episode.ep.holds.map((h) => ({ ...h })) : []),
    held: () => film?.player.state().held ?? null,
    scenes: () => (film ? film.episode.ep.scenes.map((s, index) => ({ id: s.id, index, start: s.start, dur: s.dur })) : []),
    book: () => meta.id,
    open: (t, sid = book.STATIONS[0]?.id) => openEpisode(sid, t), back: () => backToBoard(), board: (id) => palace.setBoard(id), select: (id) => palace.select(id),
    lit() {
      if (current) stage.draw({ ...current, camera: view(current) });
      const gl = stage.canvas.getContext('webgl2') ?? stage.canvas.getContext('webgl');
      const w = gl.drawingBufferWidth; const h = gl.drawingBufferHeight; const px = new Uint8Array(4); let lit = 0; let all = 0;
      for (let y = 4; y < h; y += Math.max(1, Math.floor(h / 60))) for (let x = 4; x < w; x += Math.max(1, Math.floor(w / 80))) { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); all += 1; if (px[0] + px[1] + px[2] > 60) lit += 1; }
      return lit / all;
    },
  };

  // ---- start where the address says ----------------------------------------------------------------------------
  const m = filmPattern(meta).exec(location.hash.slice(1));
  const b = book.BOARDS.find((x) => location.hash === `#${x.id}`);
  if (b) palace.setBoard(b.id);
  if (m && EPISODES[parentOf(m[1])]) {
    try { await loadEpisode(m[1]); } catch (e) { page.dataset.loadError = String(e?.message ?? e); }
    const f = filmOf(m[1]); showFilm(f);
    mode = 'episode'; palace.show(false); filmEl.hidden = false; f.root.hidden = false;
    const t = m[2] ? Number(m[2]) : 0;
    f.player.seek(t); if (!m[2]) f.player.play(1);
  }
  // Deep links from the library: #index opens the concept index; ?notes opens a film with its study notes beside it.
  if (location.hash === '#index') palace.openIndex();
  if (mode === 'episode' && new URLSearchParams(location.search).has('notes')) { notes.toggle(true); syncNotes(); }
  stage.resize();
  requestAnimationFrame(loop);
  page.dataset.ready = 'true';
}

boot().catch((e) => { page.dataset.startError = String(e?.message ?? e); page.dataset.ready = 'error'; });
