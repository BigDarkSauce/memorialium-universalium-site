/**
 * The Memorialium's chrome: the top bar (search, add, names, export, import, free view), the 49 niche buttons pinned
 * over the theatre each frame (click to go to a niche, drag a memento onto another, double-click to rename), the card of
 * the focused niche, the table's doors, and the dialogs. It holds no arrangement: main.js passes the current one in and
 * receives the owner's intents through `on`.
 *
 *   createUI(root, on) -> { render(arr, view), place(project, view), announce(text), doorsPanel(memento | null), setFree(on),
 *                          focusNiche(key), searchInput, dialogs }
 *   on: { go(key), back(), carry(id), putBack(), rename(id, name), move(id, key), pick(id|null), add({ name, kind, key }),
 *         remove(id), nameTier(t, name), nameAisle(a, name), search(q), exportFile(), importFile(file), free(), overview(),
 *         turn(step) }   (turn: on a narrow screen the overview faces three aisles at a time; step -1 or +1)
 * A press goes to the niche whose centre on the screen is nearest the pointer (js/core/library/pick.js), so a far niche is
 * as easy to touch as a near one.
 */
import { NICHES, TIERS, AISLES, nicheKey, parseKey, GEO, radiusOf, ledgeY, angleOf, step } from '../core/library/theatre.js';
import { at, byId, KINDS, MAX_NAME } from '../core/library/arrangement.js';
import { doorsOf } from './doors.js';
import { nearest } from '../core/library/pick.js';

/** A finger is about this wide: every niche answers a touch at least this far round its centre. */
const FINGER = 44;

function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}
const btn = (cls, text, attrs = {}) => el('button', `lib-btn ${cls}`, { type: 'button', text, ...attrs });
const KIND_WORD = { book: 'Book', article: 'Article', topic: 'Topic' };

export function createUI(root, on) {
  let arr = null; let view = { kind: 'overview' }; let picking = null; let drag = null;

  // ---- top bar ------------------------------------------------------------------------------------------------------
  const bar = el('header', 'lib-bar');
  const brand = el('a', 'lib-brand', { href: './home.html', title: 'All courses' });
  brand.append(el('span', 'lib-brand__name', { text: 'The Memorialium' }), el('span', 'lib-brand__sub', { text: 'a theatre of memory' }));
  const searchWrap = el('div', 'lib-search');
  const search = el('input', 'lib-input lib-search__input', { type: 'search', placeholder: 'Search the plaques', 'aria-label': 'Search the plaques (/)', autocomplete: 'off', spellcheck: 'false' });
  const hits = el('span', 'lib-search__hits', { 'aria-live': 'polite' });
  searchWrap.append(search, hits);
  const tools = el('div', 'lib-tools');
  const addBtn = btn('lib-btn--go', 'Add a memento');
  const namesBtn = btn('lib-btn--ghost', 'Names', { title: 'Name the tiers and aisles' });
  const exportBtn = btn('lib-btn--ghost', 'Export', { title: 'Save the arrangement as a file' });
  const importBtn = btn('lib-btn--ghost', 'Import', { title: 'Load an arrangement from a file' });
  const freeBtn = btn('lib-btn--ghost', 'Free view', { 'aria-pressed': 'false', title: 'Turn around the theatre (F)' });
  const file = el('input', 'lib-file', { type: 'file', accept: 'application/json,.json', hidden: '' });
  tools.append(addBtn, namesBtn, exportBtn, importBtn, freeBtn, file);
  bar.append(brand, searchWrap, tools);
  search.addEventListener('input', () => on.search(search.value));
  search.addEventListener('keydown', (e) => { if (e.key === 'Escape') { search.value = ''; on.search(''); search.blur(); } });
  addBtn.addEventListener('click', () => openAdd(view.kind === 'niche' && !at(arr, ...tierAisle(view.key)) ? view.key : null));
  namesBtn.addEventListener('click', () => openNames());
  exportBtn.addEventListener('click', () => on.exportFile());
  importBtn.addEventListener('click', () => file.click());
  file.addEventListener('change', () => { if (file.files?.[0]) on.importFile(file.files[0]); file.value = ''; });
  freeBtn.addEventListener('click', () => on.free());

  const tierAisle = (key) => { const p = parseKey(key); return [p.tier, p.aisle]; };

  // ---- the niche buttons and the names of tiers and aisles -----------------------------------------------------------
  const layer = el('div', 'lib-niches', { role: 'grid', 'aria-label': 'The theatre: seven tiers of seven niches. Arrow keys walk the niches.' });
  const names = el('div', 'lib-names', { 'aria-hidden': 'true' });
  const buttons = new Map();
  let centres = []; // [{ key, x, y }] the niches' centres on the screen, from the last frame
  const hitOf = (e, n) => { if (e.detail === 0 && e.type === 'click') return n; const k = nearest(centres, e.clientX, e.clientY, FINGER * 1.5); return k ? buttons.get(k).n : n; };
  for (const n of [...NICHES].reverse()) {
    const b = el('button', 'lib-niche', { type: 'button', 'data-key': n.key, tabindex: '-1' });
    const cap = el('span', 'lib-niche__cap'); b.append(cap);
    b.addEventListener('click', (e) => { if (drag?.moved || swipe?.moved) return; e.preventDefault(); const h = hitOf(e, n); if (picking) { on.move(picking, h.key); setPick(null); } else on.go(h.key); });
    b.addEventListener('dblclick', (e) => { const h = hitOf(e, n); const m = at(arr, h.tier, h.aisle); if (m) { e.preventDefault(); openRename(m); } });
    b.addEventListener('pointerdown', (e) => startDrag(e, hitOf(e, n)));
    b.addEventListener('keydown', (e) => keyOnNiche(e, n));
    b.addEventListener('focus', () => { focused = n.key; });
    layer.append(b); buttons.set(n.key, { b, cap, n });
  }
  let focused = nicheKey(0, 3);
  const tierLabels = Array.from({ length: TIERS }, () => { const s = el('span', 'lib-name lib-name--tier'); names.append(s); return s; });
  const aisleLabels = Array.from({ length: AISLES }, () => { const s = el('span', 'lib-name lib-name--aisle'); names.append(s); return s; });

  function keyOnNiche(e, n) {
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
    if (dir) { e.preventDefault(); const s = step(n.tier, n.aisle, dir); focusNiche(nicheKey(s.tier, s.aisle)); if (view.kind === 'niche') on.go(nicheKey(s.tier, s.aisle)); return; }
    const m = at(arr, n.tier, n.aisle);
    if ((e.key === 'm' || e.key === 'M') && m) { e.preventDefault(); setPick(picking === m.id ? null : m.id); }
    if (e.key === 'F2' && m) { e.preventDefault(); openRename(m); }
    if (e.key === 'Enter' && view.kind === 'niche' && view.key === n.key && m && !picking) { e.preventDefault(); on.carry(m.id); }
  }
  function focusNiche(key) {
    for (const { b } of buttons.values()) b.tabIndex = -1;
    const x = buttons.get(key); if (!x) return; x.b.tabIndex = 0; x.b.focus({ preventScroll: true }); focused = key;
  }

  // ---- drag a memento onto another niche ----------------------------------------------------------------------------
  const ghost = el('div', 'lib-ghost', { hidden: '', 'aria-hidden': 'true' });
  function startDrag(e, n) {
    const m = at(arr, n.tier, n.aisle); if (!m || e.button !== 0) return;
    drag = { id: m.id, from: n.key, x: e.clientX, y: e.clientY, moved: false, pointer: e.pointerId, over: null };
    const move = (ev) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return;
      drag.moved = true; root.classList.add('is-dragging');
      ghost.hidden = false; ghost.textContent = m.name; ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) translate(-50%, -130%)`;
      const near = nearest(centres, ev.clientX, ev.clientY, FINGER * 1.5);
      const t = near ? buttons.get(near).b : document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.lib-niche');
      if (drag.over && drag.over !== t) drag.over.classList.remove('is-over');
      drag.over = t && t.dataset.key !== drag.from ? t : null; drag.over?.classList.add('is-over');
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      const d = drag; ghost.hidden = true; root.classList.remove('is-dragging'); d?.over?.classList.remove('is-over');
      if (d?.moved && d.over) on.move(d.id, d.over.dataset.key);
      setTimeout(() => { drag = null; }, 0);
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }

  // a press between the niches (on the stage itself) still finds the nearest niche within a finger's reach
  document.addEventListener('click', (e) => {
    if (layer.hidden || drag?.moved || swipe?.moved || dlg.open || e.target.closest?.('.lib-niche, .lib-bar, .lib-card, .lib-doors, .lib-pick, .lib-turn, dialog, a, button, input')) return;
    const k = nearest(centres, e.clientX, e.clientY, FINGER); if (!k) return;
    if (picking) { on.move(picking, k); setPick(null); } else on.go(k);
  });

  // ---- on a narrow screen: turn round the theatre, by the side buttons or a swipe on anything but a jar --------------------
  const turnL = btn('lib-turn lib-turn--l', '‹', { 'aria-label': 'Turn left' }); const turnR = btn('lib-turn lib-turn--r', '›', { 'aria-label': 'Turn right' });
  turnL.addEventListener('click', () => on.turn(-1)); turnR.addEventListener('click', () => on.turn(1));
  let swipe = null;
  root.addEventListener('pointerdown', (e) => {
    if (!root.classList.contains('is-sector') || view.kind !== 'overview' || drag || e.target.closest?.('.lib-bar, .lib-card, .lib-dialog, .lib-turn')) return;
    swipe = { x: e.clientX, y: e.clientY, moved: false };
  });
  document.addEventListener('pointermove', (e) => { if (swipe && !drag && Math.abs(e.clientX - swipe.x) > 14) swipe.moved = true; });
  document.addEventListener('pointerup', (e) => {
    const s = swipe; if (!s) return; setTimeout(() => { swipe = null; }, 0);
    const dx = e.clientX - s.x; if (!drag && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.2) on.turn(dx < 0 ? 1 : -1);
  });

  // ---- the card of a niche, the table's doors -------------------------------------------------------------------------
  const card = el('section', 'lib-card', { hidden: '', 'aria-live': 'polite' });
  const doors = el('section', 'lib-doors', { hidden: '', 'aria-labelledby': 'lib-doors-h' });
  const pickBar = el('div', 'lib-pick', { hidden: '', role: 'status' });
  const live = el('p', 'lib-live', { 'aria-live': 'polite' });
  const touch = matchMedia('(pointer: coarse)').matches;
  const hint = el('p', 'lib-hint', { text: touch ? 'Tap a niche to go to it · drag a jar to move it · rename and move from its card' : 'Click a niche to go to it · drag a jar to move it · double-click a plaque to rename · arrows walk the niches' });
  root.append(names, layer, turnL, turnR, bar, card, doors, pickBar, ghost, live, hint);

  function setPick(id) {
    picking = id; root.classList.toggle('is-picking', Boolean(id)); on.pick(id);
    if (!id) { pickBar.hidden = true; return; }
    const m = byId(arr, id); pickBar.hidden = false; pickBar.replaceChildren();
    const cancel = btn('lib-btn--ghost', 'Cancel'); cancel.addEventListener('click', () => setPick(null));
    pickBar.append(el('span', null, { text: `Moving “${m.name}”: choose its new niche (a full one swaps).` }), cancel);
  }

  function renderCard() {
    if (view.kind !== 'niche') { card.hidden = true; return; }
    const [t, a] = tierAisle(view.key); const m = at(arr, t, a);
    card.hidden = false; card.replaceChildren();
    const close = el('button', 'lib-x', { type: 'button', 'aria-label': 'Back to the whole theatre', text: '×' }); close.addEventListener('click', () => on.back());
    const where = el('p', 'lib-card__where', { text: `${arr.tiers[t]} · ${arr.aisles[a]}` });
    if (!m) {
      card.append(close, where, el('h2', 'lib-card__h', { text: 'An empty niche' }), el('p', 'lib-card__p', { text: 'A place waiting for a book, an article or a topic.' }));
      const add = btn('lib-btn--go', 'Add a memento here'); add.addEventListener('click', () => openAdd(view.key));
      card.append(el('div', 'lib-card__row')); card.lastChild.append(add);
      return;
    }
    const empty = m.emblem.kind === 'empty';
    const h = el('h2', 'lib-card__h', { text: m.name, title: 'Double-click to rename' }); h.addEventListener('dblclick', () => openRename(m));
    card.append(close, where, h, el('p', 'lib-card__kind', { text: `${KIND_WORD[m.kind]}${empty ? ' · to be studied' : ''}` }));
    if (m.emblem.kind === 'braid') card.append(el('p', 'lib-card__p', { text: 'Inside the jar: a strange loop braided from three strands of gold and brass, over sand.' }));
    else card.append(el('p', 'lib-card__p', { text: 'An empty jar: nothing has been compiled for it yet.' }));
    const row = el('div', 'lib-card__row');
    const carry = btn('lib-btn--go', 'Carry to the table'); carry.addEventListener('click', () => on.carry(m.id));
    const ren = btn('', 'Rename'); ren.addEventListener('click', () => openRename(m));
    const mv = btn('', 'Move'); mv.addEventListener('click', () => setPick(m.id));
    const rm = btn('lib-btn--ghost', 'Remove'); rm.addEventListener('click', () => confirmRemove(m));
    row.append(carry, ren, mv, rm); card.append(row);
  }

  let doorsFor = null;
  function renderDoors() {
    if (view.kind !== 'table') { doors.hidden = true; doorsFor = null; return; }
    const m = byId(arr, view.id); if (!m) { doors.hidden = true; return; }
    if (doorsFor === `${m.id}:${m.name}`) { doors.hidden = false; return; }
    doorsFor = `${m.id}:${m.name}`;
    doors.hidden = false; doors.replaceChildren();
    const back = btn('lib-btn--ghost', '‹ Put it back'); back.addEventListener('click', () => on.putBack());
    const head = el('div', 'lib-doors__head'); head.append(back, el('h2', 'lib-doors__h', { id: 'lib-doors-h', text: m.name }));
    const tabs = el('div', 'lib-doors__tabs', { role: 'tablist' }); const body = el('div', 'lib-doors__body');
    const ds = doorsOf(m);
    const open = (k) => {
      [...tabs.children].forEach((t, i) => t.setAttribute('aria-selected', String(i === k)));
      body.replaceChildren(el('p', 'lib-doors__lede', { text: ds[k].lede })); ds[k].render(body); body.scrollTop = 0;
    };
    ds.forEach((d, k) => { const t = el('button', 'lib-tab', { type: 'button', role: 'tab', 'data-door': d.id, text: d.title }); t.addEventListener('click', () => open(k)); tabs.append(t); });
    doors.append(head, tabs, body); open(0);
  }
  /** A 3D door was chosen: show its tab. */
  function openDoor(id) { const t = doors.querySelector(`[data-door="${id}"]`); t?.click(); t?.focus(); }

  // ---- dialogs -----------------------------------------------------------------------------------------------------
  const dlg = el('dialog', 'lib-dialog'); root.append(dlg);
  function dialog(title, build, okText, ok) {
    dlg.replaceChildren();
    const form = el('form', 'lib-dialog__form', { method: 'dialog' });
    form.append(el('h2', 'lib-dialog__h', { text: title }));
    const err = el('p', 'lib-dialog__err', { role: 'alert' });
    const first = build(form);
    const row = el('div', 'lib-card__row'); const cancel = btn('lib-btn--ghost', 'Cancel'); const go = el('button', 'lib-btn lib-btn--go', { type: 'submit', text: okText });
    cancel.addEventListener('click', () => dlg.close()); row.append(go, cancel); form.append(err, row);
    form.addEventListener('submit', (e) => { e.preventDefault(); try { ok(form); dlg.close(); } catch (x) { err.textContent = x.message; } });
    dlg.append(form); dlg.showModal(); first?.focus(); first?.select?.();
  }
  const field = (form, label, input) => { const l = el('label', 'lib-field'); l.append(el('span', null, { text: label }), input); form.append(l); return input; };
  function openRename(m) {
    let input;
    dialog('Rename the plaque', (f) => { input = field(f, 'Name', el('input', 'lib-input', { value: m.name, maxlength: String(MAX_NAME), required: '' })); return input; }, 'Engrave', () => on.rename(m.id, input.value));
  }
  function openAdd(key) {
    let name; let kind; let where;
    dialog('Add a memento', (f) => {
      name = field(f, 'Name of the book, article or topic', el('input', 'lib-input', { maxlength: String(MAX_NAME), required: '', placeholder: 'e.g. The Name of the Rose' }));
      kind = field(f, 'Kind', el('select', 'lib-input'));
      for (const k of KINDS) kind.append(el('option', null, { value: k, text: KIND_WORD[k] }));
      where = field(f, 'Niche', el('select', 'lib-input'));
      where.append(el('option', null, { value: '', text: 'The nearest free niche' }));
      for (const n of NICHES) if (!at(arr, n.tier, n.aisle)) where.append(el('option', null, { value: n.key, text: `${arr.tiers[n.tier]} · ${arr.aisles[n.aisle]}` }));
      if (key) where.value = key;
      f.append(el('p', 'lib-dialog__note', { text: 'It stands as an empty jar, to be studied, until its course is compiled.' }));
      return name;
    }, 'Place it', () => on.add({ name: name.value, kind: kind.value, key: where.value || null }));
  }
  function openNames() {
    const tin = []; const ain = [];
    dialog('Name the tiers and aisles', (f) => {
      const g1 = el('fieldset', 'lib-names-set'); g1.append(el('legend', null, { text: 'Tiers, from the lowest' }));
      for (let t = 0; t < TIERS; t += 1) tin.push(field(g1, `Tier ${t + 1}`, el('input', 'lib-input', { value: arr.tiers[t], maxlength: String(MAX_NAME), required: '' })));
      const g2 = el('fieldset', 'lib-names-set'); g2.append(el('legend', null, { text: 'Aisles, from the left' }));
      for (let a = 0; a < AISLES; a += 1) ain.push(field(g2, `Aisle ${a + 1}`, el('input', 'lib-input', { value: arr.aisles[a], maxlength: String(MAX_NAME), required: '' })));
      f.append(g1, g2); return tin[0];
    }, 'Engrave the names', () => { tin.forEach((i, t) => { if (i.value !== arr.tiers[t]) on.nameTier(t, i.value); }); ain.forEach((i, a) => { if (i.value !== arr.aisles[a]) on.nameAisle(a, i.value); }); });
  }
  function confirmRemove(m) {
    dialog(`Remove “${m.name}”?`, (f) => { f.append(el('p', 'lib-dialog__note', { text: 'The jar is taken out of the theatre. Export first if you want to keep a copy of the arrangement.' })); return null; }, 'Remove', () => on.remove(m.id));
  }

  // ---- each frame: pin the buttons and the names to the theatre ---------------------------------------------------------
  function place(project, v, { matches = new Set(), arriving = new Set() } = {}) {
    const hide = v.kind === 'table' || v.free; const sector = v.turn !== undefined && v.turn !== null;
    layer.hidden = hide; names.hidden = hide || v.kind !== 'overview';
    root.classList.toggle('is-sector', sector && v.kind === 'overview' && !v.free);
    turnL.hidden = !(sector && v.kind === 'overview' && !v.free) || v.turn <= -2; turnR.hidden = !(sector && v.kind === 'overview' && !v.free) || v.turn >= 2;
    if (!turnL.hidden && arr) turnL.title = `Turn towards ${arr.aisles[Math.max(0, 2 + v.turn)]}`;
    if (!turnR.hidden && arr) turnR.title = `Turn towards ${arr.aisles[Math.min(AISLES - 1, 4 + v.turn)]}`;
    if (hide) { centres = []; return; }
    const next = []; const W = root.clientWidth; const H = root.clientHeight;
    for (const { b, cap, n } of buttons.values()) {
      const [x, y, ok] = project(n.wall);
      const half = GEO.nicheW / 2; const tx = [Math.cos(n.angle) * half, 0, Math.sin(n.angle) * half];
      const [xl] = project([n.wall[0] - tx[0], n.wall[1], n.wall[2] - tx[2]]); const [xr] = project([n.wall[0] + tx[0], n.wall[1], n.wall[2] + tx[2]]);
      const w = Math.max(14, Math.abs(xr - xl)); const h = w * (GEO.nicheH / GEO.nicheW) * 1.05;
      const on = ok && x > -w / 2 && x < W + w / 2 && y > -h / 2 && y < H + h / 2;
      b.hidden = !on; if (on) next.push({ key: n.key, x, y });
      // the button's own box grows to a finger's width round the niche (the drawing stays the niche's size)
      b.style.setProperty('--pad', `${Math.max(0, Math.round((FINGER - Math.min(w, h)) / 2))}px`);
      b.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h / 2)}px)`; b.style.width = `${Math.round(w)}px`; b.style.height = `${Math.round(h)}px`;
      const m = at(arr, n.tier, n.aisle);
      b.classList.toggle('is-lit', Boolean(m && matches.has(m.id)));
      b.classList.toggle('is-arriving', Boolean(m && arriving.has(m.id)));
      b.classList.toggle('is-current', v.kind === 'niche' && v.key === n.key);
      b.classList.toggle('is-small', w < 46);
    }
    if (v.kind === 'overview') {
      for (let t = 0; t < TIERS; t += 1) { const a = -GEO.edge + 0.04; const r = radiusOf(t) - GEO.front; const [x, y, ok] = project([r * Math.sin(a), ledgeY(t) + 0.5, -r * Math.cos(a)]); const s = tierLabels[t]; s.hidden = !ok; s.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; }
      // the aisles' names stand above their columns on the parapet; on a narrow screen, at their foot
      for (let a = 0; a < AISLES; a += 1) {
        const g = angleOf(a); const r = sector ? radiusOf(0) - GEO.front - 0.2 : radiusOf(TIERS - 1) + GEO.back + 0.1; const yy = sector ? 0.2 : ledgeY(TIERS - 1) + 1.75 + 0.3;
        const [x, y, ok] = project([r * Math.sin(g), yy, -r * Math.cos(g)]); const s = aisleLabels[a];
        s.hidden = !ok || x < 0 || x > W; s.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${sector ? '0' : '-100%'})`;
      }
    }
    centres = next;
  }

  function render(a, v) {
    arr = a; view = v;
    for (const { b, cap, n } of buttons.values()) {
      const m = at(arr, n.tier, n.aisle);
      const where = `${arr.tiers[n.tier]}, ${arr.aisles[n.aisle]}`;
      b.setAttribute('aria-label', m ? `${m.name}: ${KIND_WORD[m.kind].toLowerCase()}${m.emblem.kind === 'empty' ? ', to be studied' : ''}. ${where}` : `Empty niche. ${where}`);
      b.classList.toggle('is-full', Boolean(m)); b.classList.toggle('is-empty-jar', Boolean(m && m.emblem.kind === 'empty'));
      cap.textContent = m ? m.name : '';
      b.draggable = false;
    }
    tierLabels.forEach((s, t) => { s.textContent = arr.tiers[t]; });
    aisleLabels.forEach((s, i) => { s.textContent = arr.aisles[i]; });
    root.dataset.view = v.kind;
    renderCard(); renderDoors();
    if (buttons.get(focused)) buttons.get(focused).b.tabIndex = 0;
  }

  return {
    render, place, focusNiche, openDoor,
    announce(text) { live.textContent = ''; live.textContent = text; },
    setHits(n, q) { hits.textContent = q.trim() ? (n ? `${n} lit` : 'none') : ''; },
    setFree(onFree) { freeBtn.setAttribute('aria-pressed', String(onFree)); freeBtn.textContent = onFree ? 'Theatre view' : 'Free view'; root.classList.toggle('is-free', onFree); },
    cancelPick: () => setPick(null),
    turn: (d) => on.turn(d),
    get picking() { return picking; },
    get focused() { return focused; },
    search, dialogOpen: () => dlg.open,
    rename: (m) => openRename(m),
  };
}
