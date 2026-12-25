// What the card shows for the three acts that are not a prediction (js/room/acts.js): an order to
// rebuild from memory by dragging or by keyboard, a transfer case with a free "why" that is kept and not
// scored, and a derivation in which one marked step is the learner's to give. Nothing here judges.
import { moveItem, derivePage } from './acts.js';

const el = (doc, tag, cls, text) => {
  const n = doc.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const SHOW_AFTER = 2;   // wrong tries before the answer may be asked for

/** After a wrong try: the pattern's hint, how many tries, and (after two) a way to be shown the answer. */
function tryNodes(doc, act, h, t) {
  if (act.committed) return act.shown ? [el(doc, 'p', 'act__shown', t('act.shown'))] : [];
  if (!act.attempts) return [];
  // The hint itself stands in the card's body (the room puts it there), so the list keeps its place.
  const out = [];
  if (act.attempts >= SHOW_AFTER) {
    const b = el(doc, 'button', 'tool tool--small act__show', t('act.show'));
    b.type = 'button';
    b.dataset.showme = '';
    b.addEventListener('click', () => h.onShow?.());
    out.push(b);
  }
  return out;
}

const figureText = (n) => String(Math.round(n * 1000) / 1000);

function rebuildBox(doc, act, h, t) {
  const box = el(doc, 'div', 'act act--rebuild');
  box.dataset.act = 'rebuild';
  if (act.committed) box.append(el(doc, 'p', 'card__hint', t('rebuild.done')));
  const olist = el(doc, 'ol', 'rebuild');
  olist.setAttribute('aria-label', t('rebuild.hint'));
  let order = [...act.order];
  const label = new Map(act.items.map((i) => [i.id, i.label]));
  const rows = new Map();
  const place = () => { for (const id of order) olist.append(rows.get(id)); };
  const say = () => { for (const [i, id] of order.entries()) rows.get(id).querySelector('.rebuild__pos').textContent = String(i + 1); };
  const moved = (next, focusId, dir) => {
    order = next; place(); say();
    rows.get(focusId)?.querySelector(`[data-move="${dir}"]`)?.focus();
    h.onOrder?.([...order], focusId, dir);
  };
  for (const id of order) {
    const row = el(doc, 'li', 'rebuild__row');
    row.dataset.item = id;
    // The place number is the handle the row is dragged by: one column fewer, so the label has room.
    const pos = el(doc, 'span', 'rebuild__pos', '');
    row.append(pos, el(doc, 'span', 'rebuild__label', label.get(id)));
    if (act.committed) {
      // The bar is what the mechanism needs: a row is wrong only when it stands before something that feeds
      // it. Several orders are right, so a row is never marked against one canonical place.
      const right = Array.isArray(act.misplaced) ? !act.misplaced.includes(id) : null;
      if (right !== null) { row.dataset.right = String(right); row.append(el(doc, 'span', 'choice__tag', t(right ? 'rebuild.right' : 'rebuild.early'))); }
    } else {
      const grip = pos;
      grip.classList.add('rebuild__grip');
      for (const [dir, delta] of [['up', -1], ['down', 1]]) {
        const b = el(doc, 'button', 'tool tool--small rebuild__move', dir === 'up' ? '↑' : '↓');
        b.type = 'button';
        b.dataset.move = dir;
        b.setAttribute('aria-label', t(`rebuild.${dir}`, { name: label.get(id) }));
        b.addEventListener('click', () => moved(moveItem(order, id, delta), id, dir));
        row.append(b);
      }
      dragRow(row, grip, olist, () => order, (next) => moved(next, id, 'up'));
    }
    rows.set(id, row);
  }
  place(); say();
  box.append(olist, ...tryNodes(doc, act, h, t));
  if (act.committed && !act.shown && act.orders > 1) box.append(el(doc, 'p', 'panel__note', t('rebuild.others')));
  return box;
}

/** Drag a row by its grip: the row follows the pointer between its neighbours; one order is reported on release. */
function dragRow(row, grip, olist, getOrder, onDrop) {
  let dragging = false;
  let next = null;
  grip.addEventListener('pointerdown', (e) => { dragging = true; next = [...getOrder()]; grip.setPointerCapture?.(e.pointerId); row.dataset.dragging = 'true'; e.preventDefault(); });
  grip.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const siblings = [...olist.children];
    const at = siblings.findIndex((li) => { const b = li.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
    const target = at < 0 ? siblings.length - 1 : Math.max(0, at - (siblings.indexOf(row) < at ? 1 : 0));
    const id = row.dataset.item;
    if (next.indexOf(id) !== target) { next = moveItem(next, id, target - next.indexOf(id)); for (const x of next) olist.append(olist.querySelector(`[data-item="${CSS.escape(x)}"]`)); }
  });
  const end = () => { if (!dragging) return; dragging = false; delete row.dataset.dragging; if (next) onDrop(next); };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
}

function whyBox(doc, act, x, h, t) {
  const wrap = el(doc, 'div', 'act act--transfer');
  wrap.dataset.act = 'transfer';
  if (act.prompt) wrap.append(el(doc, 'p', 'card__hint', act.prompt));
  const area = el(doc, 'textarea', 'card__note');
  area.rows = 2;
  area.maxLength = 600;
  area.value = x.why ?? '';
  area.placeholder = t('transfer.why');
  area.setAttribute('aria-label', t('transfer.whyLabel'));
  area.dataset.why = x.node;
  area.addEventListener('change', () => h.onWhy?.(x.node, area.value));
  wrap.append(area, ...tryNodes(doc, act, h, t));
  return wrap;
}

/** The pager of a derivation on a sheet: one step in sight, the others a press away. */
function derivePager(doc, page, h, t) {
  const row = el(doc, 'div', 'derive__pager');
  row.dataset.derivepager = '';
  const turn = (dir, to, can) => {
    const b = el(doc, 'button', 'tool tool--small derive__turn', dir === 'prev' ? '←' : '→');
    b.type = 'button';
    b.dataset.derivepage = dir;
    b.disabled = !can;
    b.setAttribute('aria-label', t(`derive.${dir}`));
    b.addEventListener('click', () => h.onPage?.(to, dir));
    return b;
  };
  const where = el(doc, 'span', 'derive__where', t('derive.page', { k: page.index + 1, n: page.ids.length }));
  row.append(turn('prev', page.index - 1, page.hasPrev), where, turn('next', page.index + 1, page.hasNext));
  return row;
}

function deriveBox(doc, act, h, t, x = {}) {
  const wrap = el(doc, 'div', 'act act--derive');
  wrap.dataset.act = 'derive';
  const box = el(doc, 'ol', 'derive');
  wrap.append(box);
  // On a sheet the steps are paged, one in sight: the sheet keeps its usual reach and the stage stays seen.
  const page = x.paged ? derivePage(act, x.page ?? null) : null;
  if (page && page.ids.length > 1) wrap.prepend(derivePager(doc, page, h, t));
  for (const step of act.steps) {
    const asked = step.ask && !act.committed;
    if (!step.shown && !asked) continue;
    if (page && step.id !== page.id) continue;
    const li = el(doc, 'li', 'derive__step');
    li.dataset.step = step.id;
    if (!asked) {
      li.append(el(doc, 'span', 'derive__text', step.text));
      if (step.figure !== null) { const v = el(doc, 'span', 'derive__value', `${figureText(step.figure)}${step.unit ? ` ${step.unit}` : ''}`); v.dataset.figure = step.id; li.append(v); }
      if (step.right !== null) { li.dataset.right = String(step.right); li.append(el(doc, 'span', 'choice__tag', t(step.right ? 'derive.right' : 'derive.wrong'))); }
      if (step.working) { const w = el(doc, 'span', 'derive__working', step.working); w.dataset.working = step.id; li.append(w); }
      box.append(li);
      continue;
    }
    li.append(el(doc, 'span', 'derive__text', step.text));
    li.append(el(doc, 'p', 'card__hint', t('derive.ask')));
    if (step.ask.type === 'choice') {
      const group = el(doc, 'div', 'card__choices');
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', t('derive.ask'));
      for (const c of step.ask.choices) {
        const b = el(doc, 'button', 'choice');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(String(step.value) === c.id));
        b.dataset.derive = c.id;
        b.append(el(doc, 'span', 'choice__label', c.label));
        b.addEventListener('click', () => h.onValue?.(c.id));
        group.append(b);
      }
      li.append(group);
    } else {
      const input = el(doc, 'input', 'panel__name derive__input');
      input.type = 'number';
      input.step = 'any';
      input.inputMode = 'decimal';
      input.value = step.value == null ? '' : String(step.value);
      input.dataset.derive = step.id;
      input.setAttribute('aria-label', step.ask.unit ? t('derive.valueUnit', { unit: step.ask.unit }) : t('derive.value'));
      input.addEventListener('change', () => { if (input.value !== '' && Number.isFinite(Number(input.value))) h.onValue?.(Number(input.value)); });
      li.append(input);
      if (step.ask.unit) li.append(el(doc, 'span', 'derive__unit', step.ask.unit));
    }
    box.append(li);
  }
  wrap.append(...tryNodes(doc, act, h, t));
  return wrap;
}

/**
 * @param {Document} doc
 * @param {object} act from readAct
 * @param {{ node: string, why?: string }} x
 * @param {{ onOrder?: Function, onWhy?: Function, onValue?: Function }} handlers
 * @param {Function} t
 * @returns {HTMLElement|null}
 */
export function renderAct(doc, act, x, handlers, t) {
  if (act?.kind === 'rebuild') return rebuildBox(doc, act, handlers, t);
  if (act?.kind === 'transfer') return whyBox(doc, act, x, handlers, t);
  if (act?.kind === 'derive') return deriveBox(doc, act, handlers, t, x);
  return null;
}
