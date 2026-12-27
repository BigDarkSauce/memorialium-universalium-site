/**
 * The memory palace (docs/rebuild/cinema/00-DESIGN.md): a room of grains for each board of the book. Every book has its own
 * base shape and every board its own variation of it (./palace-form.js, js/core/cinema/palaces/; the rule is in
 * docs/rebuild/cinema/05-PALACE-SHAPES.md). The board drifts slowly and turns under a drag; stations are DOM buttons pinned
 * to their place each frame; a list, a station card and the concept index give the same choices without the picture.
 *
 *   createPalace(host, { book, meta, n, watched(), onOpen(stationId, t) }) ->
 *     { frame(now), place(project), setBoard(id), board(), select(id), stationAt(id), formOf(boardId), cameraAt(now),
 *       openIndex(), closePanels(), show(on), busy(now) }
 * book is a book module (js/cinema/books/<id>.js: BOARDS, STATIONS, stationById, conceptIndex, paletteOf, castOf, PALACE) and meta its
 * registry entry (js/cinema/books/index.js); a board with no station yet shows the palace being built.
 */
import { shapesOf, palaceForm } from './palace-form.js';
import { clockText } from './player.js';
import { placeTitles } from '../core/cinema/pin-titles.js';

const CAM_R = 17; const CAM_Y = 10.5; const LOOK = [0, 1.3, 0];

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

export function createPalace(host, { book, meta, building = null, others = [], n = 12000, watched = () => new Set(), onOpen = () => {}, deeperOf = async () => [], onOpenDeep = () => {} } = {}) {
  const { BOARDS, STATIONS, conceptIndex, stationById, paletteOf, castOf } = book;
  const SHAPES = shapesOf(book);
  const cache = new Map();
  const formOf = (boardId) => { const w = watched(); const key = `${boardId}:${[...w].sort().join(',')}`; if (!cache.has(key)) cache.set(key, { key, form: palaceForm(book, SHAPES, n, boardId, w) }); return cache.get(key); };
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
  function stationAt(id) { const st = stationById(id); const k = STATIONS.filter((s) => s.board === st.board).indexOf(st); return SHAPES[st.board].stations[k]; }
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

  // What the titles must keep clear of, and how wide each title is: read from the page twice a second at most, never per frame.
  let titleWays = new Map(); const room = { at: -1e9, board: null, width: 0, blocks: [], widths: new Map() };
  function measureRoom(shown) {
    if (!shown.length || (room.board === board && now() - room.at < 0.5)) return;
    const box = root.getBoundingClientRect(); room.at = now(); room.width = box.width;
    if (room.board !== board) { room.board = board; titleWays = new Map(); }
    room.blocks = [list, cardEl, top].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => ({ x0: r.left - box.left, y0: r.top - box.top, x1: r.right - box.left, y1: r.bottom - box.top }));
    for (const { id, b } of shown) room.widths.set(id, b.offsetWidth);
  }

  function place(project) {
    const shown = [];
    for (const st of STATIONS) {
      const b = pinBtns.get(st.id);
      if (st.board !== board || now() - switchAt < 1.6) { b.hidden = true; continue; }
      const p = stationAt(st.id).p; const [x, y, ok] = project([p[0], p[1] + 0.9, p[2]]);
      b.hidden = !ok; b.dataset.state = watched().has(st.id) ? 'watched' : st.episode ? 'live' : 'soon';
      if (ok) shown.push({ id: st.id, b, x, y, near: p[0] * Math.sin(angle) + p[2] * Math.cos(angle) });
    }
    measureRoom(shown);
    const ways = placeTitles(shown.map((s) => ({ ...s, w: room.widths.get(s.id) ?? 28 })).sort((a, c) => c.near - a.near), { width: room.width, blocks: room.blocks, last: titleWays });
    titleWays = ways;
    for (const { id, b, x, y } of shown) {
      const { side, up } = ways.get(id); if (b.dataset.side !== side) b.dataset.side = side;
      b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - up)}px) translate(${side === 'right' ? '-14px' : 'calc(-100% + 14px)'}, -100%)`;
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
