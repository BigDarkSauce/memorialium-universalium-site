/**
 * The memory palace (docs/rebuild/cinema/00-DESIGN.md): two boards, Part I and Part II, each a room of grains where
 * the stations stand on a rising spiral staircase whose top bends back down through its core to its foot, a strange
 * loop drawn as a braid of three threads. The board drifts slowly and turns under a drag; stations are DOM buttons pinned
 * to their place each frame; a list, a station card and the concept index give the same choices without the picture.
 *
 *   createPalace(host, { book, meta, n, watched(), onOpen(stationId, t) }) ->
 *     { frame(now), place(project), setBoard(id), board(), select(id), stationAt(id), formOf(boardId), cameraAt(now),
 *       openIndex(), closePanels(), show(on), busy(now) }
 * book is a book module (js/cinema/books/<id>.js: BOARDS, STATIONS, stationById, conceptIndex, paletteOf, castOf) and meta its
 * registry entry (js/cinema/books/index.js); boards alternate their turning, and a board with no station yet shows the
 * palace being built.
 */
import { TONE, grain } from './episodes/ep01-forms.js';
import { clockText } from './player.js';

const STEPS = 64; const STEP_GRAINS = 40; const STRAND = 560; const RING = 200; const CORE = 110;
const R = 5.4; const Y0 = -1.7; const RISE = 6.2; const TURNS = 1.08;
const CAM_R = 17; const CAM_Y = 10.5; const LOOK = [0, 1.3, 0];

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

/** The staircase of a board: dir is +1 (Part I, turning one way) or -1 (Part II, the other). */
function geometry(dir, a0, count = 8) {
  const at = (u) => { const a = a0 + dir * Math.PI * 2 * TURNS * u; return { a, p: [R * Math.sin(a), Y0 + RISE * u, R * Math.cos(a)] }; };
  const stations = Array.from({ length: count }, (_, i) => at(count > 1 ? 0.05 + (0.9 * i) / (count - 1) : 0.5));
  const top = at(1).p; const foot = at(0).p;
  const c1 = [top[0] * 0.35, top[1] + 3.4, top[2] * 0.35]; const c2 = [foot[0] * 0.2, foot[1] - 3.0, foot[2] * 0.2];
  const loop = (u) => { const v = 1 - u; return [0, 1, 2].map((d) => v * v * v * top[d] + 3 * v * v * u * c1[d] + 3 * v * u * u * c2[d] + u * u * u * foot[d]); };
  return { at, stations, loop };
}

/** The palette of a board by its tone: gold (GEB's Part I) or light (its Part II). */
const PALETTE = {
  gold: { step: TONE.sand, strands: [TONE.gold, TONE.sand, TONE.ember], ring: TONE.sand, core: TONE.light },
  light: { step: TONE.light, strands: [TONE.light, TONE.thread, TONE.shadow.map((x) => x * 2.4)], ring: TONE.light, core: TONE.thread },
};
/** Each board's staircase: the first turns one way, the next the other, and so on; as many stations as stand on it. */
function boardGeometry(book) {
  return Object.fromEntries(book.BOARDS.map((b, k) => [b.id, geometry(k % 2 === 0 ? 1 : -1, k % 2 === 0 ? -0.35 : 0.35, Math.max(1, book.STATIONS.filter((s) => s.board === b.id).length))]));
}

function buildForm(book, geo, n, boardId, watched) {
  const { STATIONS } = book; const g = geo[boardId]; const pal = PALETTE[book.BOARDS.find((b) => b.id === boardId)?.tone] ?? PALETTE.gold;
  const pos = new Float32Array(n * 3); const col = new Float32Array(n * 3); let i = 0;
  const put = (p, tone, k) => { pos.set(p, i * 3); const b = k * (0.75 + 0.4 * grain(i, 61)); col[i * 3] = tone[0] * b; col[i * 3 + 1] = tone[1] * b; col[i * 3 + 2] = tone[2] * b; i += 1; };
  for (let s = 0; s < STEPS; s += 1) {
    const u = (s + 0.5) / STEPS; const { a, p } = g.at(u);
    const radial = [Math.sin(a), 0, Math.cos(a)]; const tang = [Math.cos(a), 0, -Math.sin(a)];
    for (let j = 0; j < STEP_GRAINS; j += 1) {
      const r = (grain(i, 62) - 0.5) * 1.5; const t = (grain(i, 63) - 0.5) * 0.36;
      put([p[0] + radial[0] * r + tang[0] * t, p[1] - 0.42 + (grain(i, 64) - 0.5) * 0.05, p[2] + radial[2] * r + tang[2] * t], pal.step, 0.34 + 0.2 * u);
    }
  }
  for (let s = 0; s < 3; s += 1) {
    for (let j = 0; j < STRAND; j += 1) {
      const u = j / (STRAND - 1); const c = g.loop(u); const ph = u * Math.PI * 2 * 9 + (s * Math.PI * 2) / 3;
      const r = 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 0.04;
      put([c[0] + r * Math.cos(ph), c[1] + r * Math.sin(ph) * 0.8, c[2] + r * Math.sin(ph)], pal.strands[s], 0.55);
    }
  }
  STATIONS.filter((s) => s.board === boardId).forEach((st, k) => {
    const p = g.stations[k].p; const seen = watched.has(st.id); const live = Boolean(st.episode);
    const ringTone = seen || live ? TONE.gold : pal.ring; const ringK = seen ? 1.25 : live ? 1.0 : 0.55;
    for (let j = 0; j < RING; j += 1) { const a = (j / RING) * Math.PI * 2; const rr = 0.78 + (grain(i, 65) - 0.5) * 0.07; put([p[0] + rr * Math.cos(a), p[1] - 0.3, p[2] + rr * Math.sin(a)], ringTone, ringK); }
    for (let j = 0; j < CORE; j += 1) {
      const z = grain(i, 66) * 2 - 1; const a = grain(i, 67) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const rr = 0.24 * grain(i, 68) ** 0.5;
      put([p[0] + rr * q * Math.cos(a), p[1] + 0.25 + rr * z, p[2] + rr * q * Math.sin(a)], seen ? TONE.gold : pal.core, seen ? 1.3 : live ? 1.0 : 0.6);
    }
  });
  while (i < n) {
    const r = 3 + 21 * Math.sqrt(grain(i, 71)); const a = grain(i, 72) * Math.PI * 2;
    const high = grain(i, 73) < 0.25;
    put(high ? [r * Math.cos(a), 6 + grain(i, 74) * 14, r * Math.sin(a) - 4] : [r * Math.cos(a), Y0 - 1.1 + (grain(i, 74) - 0.5) * 0.5, r * Math.sin(a)], grain(i, 75) < 0.5 ? TONE.sand : TONE.light, high ? 0.12 : 0.13);
  }
  return { pos, col };
}

export function createPalace(host, { book, meta, building = null, others = [], n = 12000, watched = () => new Set(), onOpen = () => {}, deeperOf = async () => [], onOpenDeep = () => {} } = {}) {
  const { BOARDS, STATIONS, conceptIndex, stationById, paletteOf, castOf } = book;
  const BOARD_GEO = boardGeometry(book);
  const cache = new Map();
  const formOf = (boardId) => { const w = watched(); const key = `${boardId}:${[...w].sort().join(',')}`; if (!cache.has(key)) cache.set(key, { key, form: buildForm(book, BOARD_GEO, n, boardId, w) }); return cache.get(key); };
  let board = BOARDS[0].id; let fromBoard = board; let switchAt = -1e9; let selected = null;
  let angle = 0.2; let target = null; let dragging = null; let lastNow = 0; let moved = true;

  // ---- DOM ----------------------------------------------------------------------------------------------------
  const root = el('div', 'cine-palace');
  const top = el('header', 'cine-palace__top');
  const name = el('div', 'cine-palace__name');
  name.append(el('p', 'cine-palace__kicker', { text: `${meta.title} · a memory palace` }));
  // More than two boards: the tabs name each board by its short name (the full title is the tab's tooltip and the card's kicker).
  const MANY = BOARDS.length > 2;
  const tabs = el('div', 'cine-tabs', { role: 'tablist', 'aria-label': 'Boards', ...(MANY ? { 'data-many': 'true' } : {}) });
  const tabBtns = BOARDS.map((b) => { const t = el('button', 'cine-tab', { type: 'button', role: 'tab', 'aria-selected': String(b.id === board), 'data-board': b.id, 'data-tone': b.tone ?? 'gold', text: MANY ? b.short : b.title, title: b.title }); t.addEventListener('click', () => setBoard(b.id)); tabs.append(t); return t; });
  name.append(tabs);
  const tools = el('div', 'cine-palace__tools');
  const indexBtn = el('button', 'cine-btn', { type: 'button', text: 'Index', title: 'Every concept (I)' });
  // The way back to the Memorialium (library.html), where the book's memento stands; also the site's start page.
  const libraryLink = el('a', 'cine-btn cine-btn--ghost', { href: './library.html', text: '‹ Library', title: 'Back to the Memorialium' });
  tools.append(libraryLink, indexBtn);
  top.append(name, tools);
  const pins = el('div', 'cine-pins');
  const list = el('ol', 'cine-list', { 'aria-label': 'Stations of this board' });
  const cardEl = el('section', 'cine-station', { hidden: '', 'aria-live': 'polite' });
  const index = el('section', 'cine-panel cine-index', { hidden: '', 'aria-labelledby': 'cine-index-h' });
  root.append(pins, top, list, cardEl);
  host.append(root, index);

  const pinBtns = new Map();
  for (const st of STATIONS) {
    const b = el('button', 'cine-pin', { type: 'button', 'data-station': st.id, tabindex: '-1', 'aria-hidden': 'true' });
    const num = STATIONS.filter((s) => s.board === st.board).indexOf(st) + 1;
    b.append(el('span', 'cine-pin__n', { text: String(num) }), el('span', 'cine-pin__t', { text: st.title }));
    b.addEventListener('click', () => select(st.id));
    pins.append(b); pinBtns.set(st.id, b);
  }

  function renderList() {
    list.replaceChildren();
    STATIONS.filter((s) => s.board === board).forEach((st, k) => {
      const li = el('li'); const b = el('button', 'cine-list__item', { type: 'button', 'data-station': st.id, 'aria-pressed': String(selected === st.id) });
      b.append(el('span', 'cine-list__n', { text: String(k + 1) }), el('span', 'cine-list__t', { text: st.title }), el('span', 'cine-list__m', { text: watched().has(st.id) ? 'watched' : st.episode ? 'film' : 'soon' }));
      b.dataset.state = watched().has(st.id) ? 'watched' : st.episode ? 'live' : 'soon';
      b.addEventListener('click', () => select(st.id));
      li.append(b); list.append(li);
    });
  }

  function renderCard() {
    const st = selected ? stationById(selected) : null;
    if (!st && !STATIONS.some((s) => s.board === board)) { renderBuilding(); return; }
    cardEl.hidden = !st; if (!st) return;
    cardEl.replaceChildren(); delete cardEl.dataset.building;
    const close = el('button', 'cine-x', { type: 'button', 'aria-label': 'Close', text: '×' });
    close.addEventListener('click', () => select(null));
    cardEl.append(close, el('p', 'cine-station__kicker', { text: BOARDS.find((b) => b.id === st.board).title }), el('h2', 'cine-station__title', { text: st.title }), el('p', 'cine-station__blurb', { text: st.blurb }));
    const acts = el('div', 'cine-station__acts');
    if (st.episode) {
      const go = el('button', 'cine-btn cine-btn--go', { type: 'button', text: watched().has(st.id) ? 'Watch again' : 'Watch the episode' });
      go.addEventListener('click', () => onOpen(st.id, 0));
      acts.append(go);
    } else acts.append(el('p', 'cine-station__soon', { text: 'In production.' }));
    acts.append(el('a', 'cine-link', { href: st.lesson.href, text: `Current lesson: ${st.lesson.title}` }));
    // Alcoves: the station's deep dives, each a short film that branches from one scene of the episode.
    const alcoves = el('div', 'cine-alcoves', { hidden: '' });
    deeperOf(st.id).then((list) => {
      if (selected !== st.id || !list.length) return;
      alcoves.replaceChildren(el('h3', 'cine-palette__h', { text: 'Go deeper' }));
      for (const d of list) { const b = el('button', 'cine-alcove', { type: 'button' }); b.append(el('span', 'cine-alcove__t', { text: d.title }), el('span', 'cine-alcove__b', { text: d.blurb ?? '' })); b.addEventListener('click', () => onOpenDeep(st.id, d)); alcoves.append(b); }
      alcoves.hidden = false;
    });
    cardEl.append(acts, alcoves);
    const ul = el('ul', 'cine-station__concepts', { 'aria-label': 'Concepts' });
    for (const c of st.concepts) ul.append(el('li', null, { text: c }));
    cardEl.append(ul);
    const pal = paletteOf(st.id);
    if (pal) cardEl.append(paletteSection(pal));
  }

  /** A board on which no station stands yet: the staircase is drawn, and the card says the palace is being built. */
  function renderBuilding() {
    cardEl.hidden = false; cardEl.dataset.building = 'true'; cardEl.replaceChildren();
    cardEl.append(el('p', 'cine-station__kicker', { text: [meta.author, meta.subtitle].filter(Boolean).join(' · ') || meta.title }),
      el('h2', 'cine-station__title', { text: meta.title }),
      el('p', 'cine-station__blurb', { text: building?.lead ?? 'This palace is being built.' }));
    if (building?.note) cardEl.append(el('p', 'cine-panel__note', { text: building.note }));
    const acts = el('div', 'cine-station__acts');
    acts.append(el('p', 'cine-station__soon', { text: 'Stations in preparation.' }));
    for (const o of others) acts.append(el('a', 'cine-link', { href: o.href, text: `Visit the palace of ${o.title}` }));
    cardEl.append(acts);
  }

  /** The station's metaphor palette: what physical behaviour the idea shares, the anchors by domain, and the cast. */
  function paletteSection(pal) {
    const sec = el('section', 'cine-palette', { 'aria-label': 'Physical anchors' });
    sec.append(el('h3', 'cine-palette__h', { text: 'Anchors' }), el('p', 'cine-palette__beh', { text: `Like ${pal.behaviour}.` }));
    const parts = castOf(pal.station);
    const cast = new Set(parts.map((c) => c.anchor));
    for (const g of pal.groups) {
      const box = el('div', 'cine-palette__group');
      const ul = el('ul', 'cine-palette__chips', { 'aria-label': g.domain });
      for (const a of g.anchors) ul.append(el('li', 'cine-palette__chip', { title: a.shares, 'data-cast': String(cast.has(a.noun)), text: a.noun }));
      box.append(el('p', 'cine-palette__domain', { text: g.domain }), ul); sec.append(box);
    }
    const dl = el('dl', 'cine-palette__cast', { 'aria-label': 'What stands for what in the film' });
    for (const c of parts) dl.append(el('dt', null, { text: c.anchor }), el('dd', null, { text: c.stands }));
    sec.append(el('h3', 'cine-palette__h', { text: 'In the film' }), dl);
    return sec;
  }

  function renderIndex() {
    index.replaceChildren();
    const close = el('button', 'cine-x', { type: 'button', 'aria-label': 'Close the index', text: '×' });
    close.addEventListener('click', () => closePanels());
    index.append(close, el('h2', 'cine-panel__h', { id: 'cine-index-h', text: 'Index of concepts' }), el('p', 'cine-panel__note', { text: 'Every idea of the course, with the station that tells it. Times open the film at that moment.' }));
    const ul = el('ul', 'cine-index__list');
    const entries = conceptIndex();
    if (!entries.length) index.append(el('p', 'cine-panel__note', { text: 'No concept is indexed yet: the stations of this palace are still being built.' }));
    for (const e of entries) {
      const st = stationById(e.station); const b = el('button', 'cine-index__item', { type: 'button' });
      b.append(el('span', 'cine-index__c', { text: e.concept }), el('span', 'cine-index__m', { text: `${st.title} · ${BOARDS.find((x) => x.id === e.board).short}` }), el('span', 'cine-index__t', { text: e.t !== undefined ? clockText(e.t) : 'soon' }));
      b.dataset.live = String(e.t !== undefined);
      b.addEventListener('click', () => { closePanels(); if (e.t !== undefined) onOpen(e.station, e.t); else { if (e.board !== board) setBoard(e.board); select(e.station); } });
      const li = el('li'); li.append(b); ul.append(li);
    }
    index.append(ul);
  }

  // ---- state --------------------------------------------------------------------------------------------------
  function setBoard(id) {
    if (id === board) return;
    fromBoard = board; board = id; switchAt = lastNow; selected = null; target = null; moved = true;
    tabBtns.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.board === id)));
    renderList(); renderCard();
    root.dataset.board = id;
  }
  function select(id) {
    selected = id; moved = true;
    if (id) { const st = stationById(id); if (st.board !== board) setBoard(st.board); selected = id; target = stationAt(id).a; }
    renderList(); renderCard();
    for (const [sid, b] of pinBtns) b.setAttribute('aria-current', String(sid === id));
  }
  function stationAt(id) { const st = stationById(id); const k = STATIONS.filter((s) => s.board === st.board).indexOf(st); return BOARD_GEO[st.board].stations[k]; }
  function openIndex() { renderIndex(); index.hidden = false; index.querySelector('button.cine-index__item')?.focus(); }
  function closePanels() { index.hidden = true; }
  indexBtn.addEventListener('click', () => (index.hidden ? openIndex() : closePanels()));

  // Turning the board by dragging; a drag that barely moves is a click.
  root.addEventListener('pointerdown', (e) => { if (e.target.closest('button, a, .cine-station, .cine-panel, .cine-list')) return; dragging = { x: e.clientX, a: angle }; target = null; root.setPointerCapture?.(e.pointerId); });
  root.addEventListener('pointermove', (e) => { if (!dragging) return; angle = dragging.a - (e.clientX - dragging.x) * 0.006; moved = true; });
  const endDrag = () => { dragging = null; };
  root.addEventListener('pointerup', endDrag); root.addEventListener('pointercancel', endDrag);

  /** On a wide screen the list stands on the left, so the board is drawn right of the middle (the aim moves left). */
  function cameraAt(now, aspect = 1.6) {
    const a = angle; const k = aspect > 1.2 ? -3.2 : 0;
    const right = [Math.cos(a), 0, -Math.sin(a)];
    const pos = [CAM_R * Math.sin(a), CAM_Y, CAM_R * Math.cos(a)];
    return { pos: pos.map((x, i) => x + right[i] * k), look: LOOK.map((x, i) => x + right[i] * k), fov: 42, span: 15.5 };
  }

  function frame(now, aspect = 1.6) {
    const dt = Math.min(0.1, Math.max(0, now - lastNow)); lastNow = now;
    if (target !== null) {
      let d = target - angle; d = Math.atan2(Math.sin(d), Math.cos(d));
      angle += d * Math.min(1, dt * 2.2); if (Math.abs(d) < 0.002) target = null;
    } else if (!dragging) angle += dt * 0.03;
    const mix = Math.min(1, (now - switchAt) / 2.2);
    const a = formOf(fromBoard); const b = formOf(board);
    return { from: a.form, to: b.form, fromKey: a.key, toKey: b.key, mix, lift: 2.2, stagger: 0.55, jitter: 1, time: now, size: 7, glow: 1, camera: cameraAt(now, aspect), labels: [] };
  }

  function place(project) {
    for (const st of STATIONS) {
      const b = pinBtns.get(st.id);
      if (st.board !== board || now() - switchAt < 1.6) { b.hidden = true; continue; }
      const p = stationAt(st.id).p; const [x, y, ok] = project([p[0], p[1] + 0.9, p[2]]);
      b.hidden = !ok; b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
      b.dataset.state = watched().has(st.id) ? 'watched' : st.episode ? 'live' : 'soon';
    }
    moved = false;
  }
  const now = () => lastNow;

  root.dataset.board = board;
  renderList(); renderCard();
  return {
    frame, place, setBoard, select, stationAt, cameraAt, openIndex, closePanels,
    formOf: (id) => formOf(id ?? board),
    board: () => board, selected: () => selected,
    indexOpen: () => !index.hidden,
    show(on) { root.hidden = !on; if (on) { renderList(); renderCard(); } },
    busy: () => moved || dragging !== null || target !== null || lastNow - switchAt < 2.4,
    refresh() { renderList(); renderCard(); },
  };
}
