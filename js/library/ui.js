/**
 * The Memorialium's chrome: the top bar (search, add, names, export, import, free view), the 49 niche buttons pinned
 * over the theatre each frame (click to go to a niche, drag a memento onto another, double-click to rename), the card of
 * the focused niche, the table's doors, and the dialogs. It holds no arrangement: main.js passes the current one in and
 * receives the owner's intents through `on`.
 *
 *   createUI(root, on) -> { render(arr, view), place(project, view), announce(text), doorsPanel(memento | null), setFree(on),
 *                          focusNiche(key), searchInput, dialogs, confirmRemoveWing(wingId), offerUndo(text, undo, secs) }
 *   on: { go(key), back(), carry(id), putBack(), rename(id, name), move(id, key), pick(id|null), add({ name, kind, key }),
 *         remove(id), removeWing(wingId, intoWingId?) (throws a plain RangeError to refuse), nameTier(t, name), nameAisle(a, name), search(q), exportFile(), importFile(file), free(), overview(),
 *         turn(step) }   (turn: on a narrow screen the overview faces three aisles at a time; step -1 or +1)
 * A press goes to the niche whose centre on the screen is nearest the pointer (js/core/library/pick.js), so a far niche is
 * as easy to touch as a near one.
 */
import { NICHES, TIERS, AISLES, nicheKey, parseKey, GEO, radiusOf, ledgeY, angleOf, step } from '../core/library/theatre.js';
import { at, byId, wingById, freeNiches, removalOf, KINDS, MAX_NAME } from '../core/library/arrangement.js';
import { familyOf, shortName } from '../core/library/shelf.js';
import { styleOf } from '../core/library/wings.js';
import { doorsOf } from './doors.js';
import { nearest, seatLabels } from '../core/library/pick.js';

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
  // every niche, name and card speaks of the wing the visitor faces
  const W = () => wingById(arr, view.wing) ?? arr.wings[0];
  const here = (t, a) => at(arr, view.wing, t, a);
  const badge = (w) => `${styleOf(w.style).numeral} · ${w.name}`;

  // ---- top bar ------------------------------------------------------------------------------------------------------
  const bar = el('header', 'lib-bar');
  const brand = el('a', 'lib-brand', { href: './home.html', title: 'All courses' });
  brand.append(el('span', 'lib-brand__name', { text: 'The Memorialium' }), el('span', 'lib-brand__sub', { text: 'a theatre of memory' }));
  const searchWrap = el('div', 'lib-search');
  const search = el('input', 'lib-input lib-search__input', { type: 'search', placeholder: 'Search the plaques', 'aria-label': 'Search the plaques (/)', autocomplete: 'off', spellcheck: 'false' });
  const hits = el('span', 'lib-search__hits', { 'aria-live': 'polite' });
  const results = el('ol', 'lib-results', { hidden: '', 'aria-label': 'Plaques found, in every wing' });
  searchWrap.append(search, hits, results);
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
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { search.value = ''; on.search(''); search.blur(); }
    if (e.key === 'ArrowDown' && !results.hidden) { e.preventDefault(); results.querySelector('button')?.focus(); }
  });
  results.addEventListener('keydown', (e) => {
    const bs = [...results.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); bs[Math.min(bs.length - 1, i + 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? search : bs[i - 1]).focus(); }
    if (e.key === 'Escape') { results.hidden = true; search.focus(); }
  });
  /** The plaques a search found, in every wing: each says where it stands, in its wing's colour; a press turns to it. */
  function showResults(ids) {
    results.replaceChildren();
    results.hidden = !ids.length || !search.value.trim();
    for (const id of ids.slice(0, 12)) {
      const m = byId(arr, id); const w = wingById(arr, m.wing); const s = styleOf(w.style);
      const li = el('li'); const b = el('button', 'lib-result', { type: 'button' });
      b.style.setProperty('--wing', s.hue);
      b.append(el('span', 'lib-result__sign', { text: s.sign, 'aria-hidden': 'true' }), el('span', 'lib-result__name', { text: m.name }), el('span', 'lib-result__where', { text: `${s.numeral} · ${w.name} — ${w.tiers[m.niche.tier]}, ${w.aisles[m.niche.aisle]}` }));
      b.addEventListener('click', () => { results.hidden = true; on.open(id); });
      li.append(b); results.append(li);
    }
    if (ids.length > 12) results.append(el('li', 'lib-result__more', { text: `and ${ids.length - 12} more` }));
  }
  addBtn.addEventListener('click', () => openAdd(view.kind === 'niche' && !here(...tierAisle(view.key)) ? view.key : null));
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
    b.addEventListener('dblclick', (e) => { const h = hitOf(e, n); const m = here(h.tier, h.aisle); if (m) { e.preventDefault(); openRename(m); } });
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
    const m = here(n.tier, n.aisle);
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
    const m = here(n.tier, n.aisle); if (!m || e.button !== 0) return;
    drag = { id: m.id, from: n.key, x: e.clientX, y: e.clientY, moved: false, pointer: e.pointerId, over: null };
    const move = (ev) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return;
      drag.moved = true; root.classList.add('is-dragging');
      ghost.hidden = false; ghost.textContent = m.name; ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) translate(-50%, -130%)`;
      const petal = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('[data-wing]');
      document.querySelectorAll('.is-drop').forEach((x) => { if (x !== petal) x.classList.remove('is-drop'); });
      drag.petal = petal && petal.dataset.wing !== view.wing ? petal : null; drag.petal?.classList.add('is-drop');
      if (drag.petal) { drag.over?.classList.remove('is-over'); drag.over = null; return; }
      const near = nearest(centres, ev.clientX, ev.clientY, FINGER * 1.5);
      const t = near ? buttons.get(near).b : document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.lib-niche');
      if (drag.over && drag.over !== t) drag.over.classList.remove('is-over');
      drag.over = t && t.dataset.key !== drag.from ? t : null; drag.over?.classList.add('is-over');
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      const d = drag; ghost.hidden = true; root.classList.remove('is-dragging'); d?.over?.classList.remove('is-over');
      d?.petal?.classList.remove('is-drop');
      if (d?.moved && d.petal) on.toWing(d.id, d.petal.dataset.wing);
      else if (d?.moved && d.over) on.move(d.id, d.over.dataset.key);
      setTimeout(() => { drag = null; }, 0);
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }

  // a press between the niches (on the stage itself) still finds the nearest niche within a finger's reach
  document.addEventListener('click', (e) => {
    if (layer.hidden || drag?.moved || swipe?.moved || dlg.open || e.target.closest?.('.lib-niche, .lib-bar, .lib-card, .lib-doors, .lib-pick, .lib-turn, .lib-compass, .lib-plan, dialog, a, button, input')) return;
    const k = nearest(centres, e.clientX, e.clientY, FINGER); if (!k) return;
    if (picking) { on.move(picking, k); setPick(null); } else on.go(k);
  });

  // ---- on a narrow screen: turn round the theatre, by the side buttons or a swipe on anything but a jar --------------------
  const turnL = btn('lib-turn lib-turn--l', '‹', { 'aria-label': 'Turn left' }); const turnR = btn('lib-turn lib-turn--r', '›', { 'aria-label': 'Turn right' });
  turnL.addEventListener('click', () => on.turn(-1)); turnR.addEventListener('click', () => on.turn(1));
  let swipe = null;
  root.addEventListener('pointerdown', (e) => {
    if (!root.classList.contains('is-sector') || view.kind !== 'overview' || drag || e.target.closest?.('.lib-bar, .lib-card, .lib-dialog, .lib-turn, .lib-compass')) return;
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
    const [t, a] = tierAisle(view.key); const m = here(t, a);
    card.hidden = false; card.replaceChildren();
    const close = el('button', 'lib-x', { type: 'button', 'aria-label': 'Back to the whole theatre', text: '×' }); close.addEventListener('click', () => on.back());
    const where = el('p', 'lib-card__where'); const w = W();
    where.style.setProperty('--wing', styleOf(w.style).hue);
    where.append(el('span', 'lib-card__wing', { text: `${styleOf(w.style).sign} ${badge(w)}` }), el('span', null, { text: `${w.tiers[t]} · ${w.aisles[a]}` }));
    if (!m) {
      card.append(close, where, el('h2', 'lib-card__h', { text: 'An empty niche' }), el('p', 'lib-card__p', { text: 'A place waiting for a book, an article or a topic.' }));
      const add = btn('lib-btn--go', 'Add a memento here'); add.addEventListener('click', () => openAdd(view.key));
      card.append(el('div', 'lib-card__row')); card.lastChild.append(add);
      return;
    }
    const empty = m.emblem.kind === 'empty';
    const h = el('h2', 'lib-card__h', { text: m.name, title: 'Double-click to rename' }); h.addEventListener('dblclick', () => openRename(m));
    card.append(close, where, h, el('p', 'lib-card__kind', { text: `${m.of ? 'Sub-memento' : KIND_WORD[m.kind]}${empty ? ' · to be studied' : ''}` }));
    if (m.emblem.kind === 'braid') card.append(el('p', 'lib-card__p', { text: 'Inside the jar: a strange loop braided from three strands of gold and brass, over sand.' }));
    else if (!empty) card.append(el('p', 'lib-card__p', { text: `Inside the jar: ${m.emblem.says ?? 'a model of its palace'}.` }));
    else card.append(el('p', 'lib-card__p', { text: 'An empty jar: nothing has been compiled for it yet.' }));
    // the jars that belong together lead to one another
    const { parent, parts } = familyOf(arr, m.id);
    for (const [word, kin] of [['Part of', parent ? [parent] : []], ['With it stand', parts]]) {
      if (!kin.length) continue;
      const line = el('p', 'lib-card__kin'); line.append(el('span', null, { text: word }));
      for (const k of kin) { const b = el('button', 'lib-kin', { type: 'button', text: k.name }); b.addEventListener('click', () => on.open(k.id)); line.append(b); }
      card.append(line);
    }
    const row = el('div', 'lib-card__row');
    const carry = btn('lib-btn--go', 'Carry to the table'); carry.addEventListener('click', () => on.carry(m.id));
    const ren = btn('', 'Rename'); ren.addEventListener('click', () => openRename(m));
    const mv = btn('', 'Move'); mv.addEventListener('click', () => setPick(m.id));
    const rm = btn('lib-btn--ghost', 'Remove'); rm.addEventListener('click', () => confirmRemove(m));
    row.append(carry, ren, mv);
    if (arr.wings.length > 1) { const mw = btn('', 'Move to wing…'); mw.addEventListener('click', () => openToWing(m)); row.append(mw); }
    row.append(rm); card.append(row);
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
  /** opts: { cancelText, kind (a modifier class), hue (the wing's colour as --wing), danger (the action button warns),
   *  focusCancel (a removal opens on its safe answer) }. Returns { go, err } so the dialog can enable and explain. */
  function dialog(title, build, okText, ok, opts = {}) {
    dlg.replaceChildren(); dlg.className = `lib-dialog${opts.kind ? ` lib-dialog--${opts.kind}` : ''}`;
    if (opts.hue) dlg.style.setProperty('--wing', opts.hue); else dlg.style.removeProperty('--wing');
    const form = el('form', 'lib-dialog__form', { method: 'dialog' });
    form.append(el('h2', 'lib-dialog__h', { text: title }));
    const err = el('p', 'lib-dialog__err', { role: 'alert' });
    const row = el('div', 'lib-card__row'); const cancel = btn('lib-btn--ghost lib-dialog__cancel', opts.cancelText ?? 'Cancel');
    const go = el('button', `lib-btn lib-btn--go lib-dialog__go${opts.danger ? ' lib-btn--danger' : ''}`, { type: 'submit', text: okText });
    const ctl = { go, err };
    const first = build(form, ctl);
    cancel.addEventListener('click', () => dlg.close()); row.append(go, cancel); form.append(err, row);
    form.addEventListener('submit', (e) => { e.preventDefault(); if (go.disabled) return; try { ok(form); dlg.close(); } catch (x) { err.textContent = x.message; } });
    dlg.append(form); dlg.showModal();
    if (opts.focusCancel) cancel.focus(); else { first?.focus(); first?.select?.(); }
    return ctl;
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
      for (const n of NICHES) if (!here(n.tier, n.aisle)) where.append(el('option', null, { value: n.key, text: `${W().tiers[n.tier]} · ${W().aisles[n.aisle]}` }));
      if (key) where.value = key;
      f.append(el('p', 'lib-dialog__note', { text: 'It stands as an empty jar, to be studied, until its course is compiled.' }));
      return name;
    }, 'Place it', () => on.add({ name: name.value, kind: kind.value, key: where.value || null }));
  }
  function openNames() {
    const tin = []; const ain = []; let wname;
    const w0 = W();
    dialog(`Names of ${badge(w0)}`, (f) => {
      wname = field(f, 'The wing', el('input', 'lib-input', { value: w0.name, maxlength: String(MAX_NAME), required: '' }));
      const g1 = el('fieldset', 'lib-names-set'); g1.append(el('legend', null, { text: 'Tiers, from the lowest' }));
      for (let t = 0; t < TIERS; t += 1) tin.push(field(g1, `Tier ${t + 1}`, el('input', 'lib-input', { value: W().tiers[t], maxlength: String(MAX_NAME), required: '' })));
      const g2 = el('fieldset', 'lib-names-set'); g2.append(el('legend', null, { text: 'Aisles, from the left' }));
      for (let a = 0; a < AISLES; a += 1) ain.push(field(g2, `Aisle ${a + 1}`, el('input', 'lib-input', { value: W().aisles[a], maxlength: String(MAX_NAME), required: '' })));
      f.append(g1, g2);
      if (arr.wings.length > 1) {
        const down = btn('lib-btn--ghost', 'Remove this wing…', { title: 'It asks first, and moves any mementos into another wing' });
        down.addEventListener('click', () => { dlg.close(); confirmRemoveWing(w0.id); });
        f.append(down);
      }
      return wname;
    }, 'Engrave the names', () => { if (wname.value.trim() !== w0.name) on.renameWing(w0.id, wname.value); tin.forEach((i, t) => { if (i.value !== W().tiers[t]) on.nameTier(t, i.value); }); ain.forEach((i, a) => { if (i.value !== W().aisles[a]) on.nameAisle(a, i.value); }); });
  }
  function openToWing(m) {
    let choice;
    dialog(`Move “${m.name}” to another wing`, (f) => {
      choice = field(f, 'Wing', el('select', 'lib-input'));
      for (const w of arr.wings) {
        if (w.id === m.wing) continue; const free = freeNiches(arr, w.id).length;
        const o = el('option', null, { value: w.id, text: `${styleOf(w.style).sign} ${badge(w)} — ${free ? `${free} free niches` : 'full'}` }); if (!free) o.disabled = true; choice.append(o);
      }
      f.append(el('p', 'lib-dialog__note', { text: 'It flies across the rotunda to the nearest free niche of that wing, and you turn to follow it. You can also drag a jar onto a petal of the compass.' }));
      return choice;
    }, 'Send it', () => on.toWing(m.id, choice.value));
  }
  /**
   * Removing a wing always asks. The dialog names the wing (its numeral, sign, name and colour) and how many mementos it
   * holds. An empty wing: Remove / Keep. A wing with mementos: move them all into another wing (its free niches; a wing
   * without room for all says so and cannot be chosen), then remove; or keep the wing. Nothing is ever deleted unseen.
   */
  function confirmRemoveWing(id) {
    const w = wingById(arr, id); if (!w) return null;
    const s = styleOf(w.style); const plan = removalOf(arr, id);
    if (plan.last) { announceLast(w); return null; }
    const own = arr.mementos.filter((m) => m.wing === id);
    const called = w.name.replace(/^The /, 'the ');
    const plural = (k) => `${k} memento${k === 1 ? '' : 's'}`;
    let choice = null;
    const head = (f) => {
      const seal = el('div', 'lib-wingseal');
      seal.append(el('span', 'lib-wingseal__sign', { text: s.sign, 'aria-hidden': 'true' }),
        el('span', 'lib-wingseal__text', { text: `${s.numeral} · ${w.name}` }), el('span', 'lib-wingseal__stone', { text: s.stone }));
      f.append(seal, el('p', 'lib-dialog__count', { text: own.length ? `It holds ${plural(own.length)}.` : 'It holds no mementos.' }));
    };
    const opts = { cancelText: 'Keep', kind: 'wing', hue: s.hue, danger: true, focusCancel: true };
    if (!own.length) {
      return dialog(`Remove ${called}?`, (f) => {
        head(f); f.append(el('p', 'lib-dialog__note', { text: 'Its theatre is taken down and the ring closes up round the rotunda. Its style returns to the next wing raised.' }));
        return null;
      }, 'Remove', () => on.removeWing(id), opts);
    }
    return dialog(`Remove ${called}?`, (f, ctl) => {
      head(f);
      const list = el('ul', 'lib-dialog__list');
      for (const m of own.slice(0, 5)) list.append(el('li', null, { text: m.name }));
      if (own.length > 5) list.append(el('li', 'lib-dialog__more', { text: `and ${own.length - 5} more` }));
      f.append(list, el('p', 'lib-dialog__note', { text: 'Its mementos are not thrown away: they move into another wing, keeping their niche where it is free there, and then the wing comes down. Or keep the wing.' }));
      choice = field(f, 'Move them into', el('select', 'lib-input lib-dialog__into'));
      for (const t of plan.targets) {
        const tw = wingById(arr, t.id);
        choice.append(el('option', null, { value: t.id, text: `${styleOf(tw.style).sign} ${badge(tw)} — ${t.fits ? `${t.free} free niches` : `only ${t.free} free: not enough room`}` }));
      }
      const best = plan.targets.find((t) => t.fits); if (best) choice.value = best.id;
      const check = () => {
        const t = plan.targets.find((x) => x.id === choice.value);
        ctl.go.disabled = !t?.fits;
        ctl.err.textContent = t?.fits ? '' : `${badge(wingById(arr, t.id))} has only ${t.free} free niche${t.free === 1 ? '' : 's'} for these ${plural(own.length)}: choose another wing, or make room first.`;
        if (!best) ctl.err.textContent = `No other wing has room for all ${plural(own.length)}. Make room, or raise a new wing first; nothing is removed.`;
      };
      choice.addEventListener('change', check); queueMicrotask(check);
      return choice;
    }, `Move ${own.length} and remove`, () => on.removeWing(id, choice.value), opts);
  }
  function announceLast(w) { live.textContent = ''; live.textContent = `${badge(w)} is the last wing; it cannot be removed.`; }

  // ---- a few seconds to take an action back -----------------------------------------------------------------------------
  const undoBar = el('div', 'lib-undo', { hidden: '', role: 'status' }); root.append(undoBar);
  let undoTimer = null;
  function offerUndo(text, undo, secs = 8) {
    clearTimeout(undoTimer); undoBar.replaceChildren(); undoBar.hidden = false;
    const b = btn('lib-btn--go', 'Undo');
    b.addEventListener('click', () => { clearTimeout(undoTimer); undoBar.hidden = true; undo(); });
    undoBar.append(el('span', null, { text }), b);
    undoTimer = setTimeout(() => { undoBar.hidden = true; }, secs * 1000);
  }
  function confirmRemove(m) {
    dialog(`Remove “${m.name}”?`, (f) => { f.append(el('p', 'lib-dialog__note', { text: 'The jar is taken out of the theatre. Export first if you want to keep a copy of the arrangement.' })); return null; }, 'Remove', () => on.remove(m.id));
  }

  // ---- each frame: pin the buttons and the names to the theatre ---------------------------------------------------------
  function place(project, v, { matches = new Set(), arriving = new Set() } = {}) {
    const hide = v.kind === 'table' || v.kind === 'plan' || v.free || v.turning; const sector = v.turn !== undefined && v.turn !== null;
    layer.hidden = hide; names.hidden = hide || v.kind !== 'overview';
    root.classList.toggle('is-sector', sector && v.kind === 'overview' && !v.free);
    turnL.hidden = !(sector && v.kind === 'overview' && !v.free) || v.turn <= -2; turnR.hidden = !(sector && v.kind === 'overview' && !v.free) || v.turn >= 2;
    const nextWing = (d) => { const i = arr.wings.findIndex((w) => w.id === view.wing); return arr.wings[(i + d + arr.wings.length) % arr.wings.length]; };
    if (sector && arr && v.kind === 'overview' && !v.free) {
      // past the last aisles the side buttons turn on round the ring, into the next wing
      const edgeL = v.turn <= -2; const edgeR = v.turn >= 2; const many = arr.wings.length > 1;
      turnL.hidden = edgeL && !many; turnR.hidden = edgeR && !many;
      turnL.title = edgeL ? `Turn to ${badge(nextWing(-1))}` : `Turn towards ${W().aisles[Math.max(0, 2 + v.turn)]}`;
      turnR.title = edgeR ? `Turn to ${badge(nextWing(1))}` : `Turn towards ${W().aisles[Math.min(AISLES - 1, 4 + v.turn)]}`;
      // how many compiled books stand out of sight on that side, so that none is overlooked on a phone
      const beyond = (test) => arr.mementos.filter((m) => m.wing === view.wing && m.emblem.kind !== 'empty' && test(m.niche.aisle)).length;
      for (const [b, k] of [[turnL, beyond((a) => a < 2 + v.turn)], [turnR, beyond((a) => a > 4 + v.turn)]]) { b.dataset.more = k ? String(k) : ''; if (k) b.title += ` (${k} more ${k === 1 ? 'book' : 'books'} there)`; b.setAttribute('aria-label', b.title); }
      turnL.classList.toggle('is-wing', edgeL); turnR.classList.toggle('is-wing', edgeR);
      turnL.style.setProperty('--wing', edgeL ? styleOf(nextWing(-1).style).hue : ''); turnR.style.setProperty('--wing', edgeR ? styleOf(nextWing(1).style).hue : '');
    }
    if (hide) { centres = []; return; }
    const next = []; const labels = []; const VW = root.clientWidth; const H = root.clientHeight;
    for (const { b, cap, n } of buttons.values()) {
      const [x, y, ok] = project(n.wall);
      const half = GEO.nicheW / 2; const tx = [Math.cos(n.angle) * half, 0, Math.sin(n.angle) * half];
      const [xl] = project([n.wall[0] - tx[0], n.wall[1], n.wall[2] - tx[2]]); const [xr] = project([n.wall[0] + tx[0], n.wall[1], n.wall[2] + tx[2]]);
      const w = Math.max(14, Math.abs(xr - xl)); const h = w * (GEO.nicheH / GEO.nicheW) * 1.05;
      const on = ok && x > -w / 2 && x < VW + w / 2 && y > -h / 2 && y < H + h / 2;
      b.hidden = !on; if (on) next.push({ key: n.key, x, y });
      // the button's own box grows to a finger's width round the niche (the drawing stays the niche's size)
      b.style.setProperty('--pad', `${Math.max(0, Math.round((FINGER - Math.min(w, h)) / 2))}px`);
      b.style.transform = `translate(${Math.round(x - w / 2)}px, ${Math.round(y - h / 2)}px)`; b.style.width = `${Math.round(w)}px`; b.style.height = `${Math.round(h)}px`;
      const m = here(n.tier, n.aisle);
      b.classList.toggle('is-lit', Boolean(m && matches.has(m.id)));
      b.classList.toggle('is-arriving', Boolean(m && arriving.has(m.id)));
      b.classList.toggle('is-current', v.kind === 'niche' && v.key === n.key);
      b.classList.toggle('is-small', w < 46);
      if (on && m && v.kind === 'overview') {
        const [cw, ch] = capSize(cap, w < 46);
        labels.push({ key: n.key, x, y: y + h / 2, w: cw, h: ch, rank: matches.has(m.id) ? 4 : m.emblem.kind === 'empty' ? 1 : m.of ? 2 : 3 });
      }
    }
    const seated = v.kind === 'overview' ? seatLabels(labels) : null;
    if (seated) for (const { b, n } of buttons.values()) b.classList.toggle('is-quiet', !seated.has(n.key));
    if (v.kind === 'overview') {
      for (let t = 0; t < TIERS; t += 1) { const a = -GEO.edge + 0.04; const r = radiusOf(t) - GEO.front; const [x, y, ok] = project([r * Math.sin(a), ledgeY(t) + 0.5, -r * Math.cos(a)]); const s = tierLabels[t]; s.hidden = !ok; s.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; }
      // the aisles' names stand above their columns on the parapet; on a narrow screen, at their foot
      for (let a = 0; a < AISLES; a += 1) {
        const g = angleOf(a); const r = sector ? radiusOf(0) - GEO.front - 0.2 : radiusOf(TIERS - 1) + GEO.back + 0.1; const yy = sector ? 0.2 : ledgeY(TIERS - 1) + 1.75 + 0.3;
        const [x, y, ok] = project([r * Math.sin(g), yy, -r * Math.cos(g)]); const s = aisleLabels[a];
        s.hidden = !ok || x < 0 || x > VW; s.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, ${sector ? '0' : '-100%'})`;
      }
    }
    centres = next;
  }

  /** A label's size on the screen, measured once for each text and size (reading it every frame would force a layout). */
  const sizes = new Map();
  function capSize(cap, small) {
    const k = `${cap.textContent}|${small}|${root.clientWidth}`;
    if (!sizes.has(k)) { const s = [cap.offsetWidth, cap.offsetHeight]; if (!s[0]) return [120, 24]; sizes.set(k, s); }
    return sizes.get(k);
  }

  function render(a, v) {
    arr = a; view = v;
    for (const { b, cap, n } of buttons.values()) {
      const m = here(n.tier, n.aisle);
      const where = `${W().tiers[n.tier]}, ${W().aisles[n.aisle]}`;
      b.setAttribute('aria-label', m ? `${m.name}: ${KIND_WORD[m.kind].toLowerCase()}${m.emblem.kind === 'empty' ? ', to be studied' : ''}. ${where}` : `Empty niche. ${where}`);
      b.classList.toggle('is-full', Boolean(m)); b.classList.toggle('is-empty-jar', Boolean(m && m.emblem.kind === 'empty'));
      cap.textContent = m ? shortName(m) : '';
      b.draggable = false;
    }
    tierLabels.forEach((s, t) => { s.textContent = W().tiers[t]; });
    aisleLabels.forEach((s, i) => { s.textContent = W().aisles[i]; });
    root.dataset.view = v.kind;
    renderCard(); renderDoors();
    if (buttons.get(focused)) buttons.get(focused).b.tabIndex = 0;
  }

  return {
    render, place, focusNiche, openDoor,
    announce(text) { live.textContent = ''; live.textContent = text; },
    setHits(ids, q) { hits.textContent = q.trim() ? (ids.length ? `${ids.length} lit` : 'none') : ''; showResults(q.trim() ? ids : []); },
    setFree(onFree) { freeBtn.setAttribute('aria-pressed', String(onFree)); freeBtn.textContent = onFree ? 'Theatre view' : 'Free view'; root.classList.toggle('is-free', onFree); },
    cancelPick: () => setPick(null),
    turn: (d) => on.turn(d),
    get picking() { return picking; },
    get focused() { return focused; },
    search, dialogOpen: () => dlg.open, confirmRemoveWing, offerUndo,
    rename: (m) => openRename(m),
  };
}
