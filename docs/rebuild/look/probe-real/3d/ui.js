// The control panel: plain DOM, classes only (no inline style attributes), every control reachable by keyboard.
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };

export function slider(parent, label, { min = 0, max = 1, step = 0.01, value = 0, fmt = (v) => v.toFixed(2), onInput, id }) {
  const row = el('label', 'row', null, parent); el('span', 'lab', label, row);
  const input = el('input', null, null, row); input.type = 'range'; input.min = min; input.max = max; input.step = step; input.value = value; if (id) input.id = id;
  const out = el('output', 'val', fmt(value), row);
  input.addEventListener('input', () => { out.textContent = fmt(Number(input.value)); onInput?.(Number(input.value)); });
  return { row, input, out, set(v) { input.value = String(v); out.textContent = fmt(v); }, get: () => Number(input.value) };
}
export function check(parent, label, value, onChange, hint) {
  const row = el('label', 'row chk', null, parent); const input = el('input', null, null, row); input.type = 'checkbox'; input.checked = value;
  el('span', 'lab', label, row); if (hint) row.title = hint;
  input.addEventListener('change', () => onChange(input.checked)); return { row, input, set(v) { input.checked = v; } };
}
export function button(parent, label, onClick, cls = 'btn', hint) {
  const b = el('button', cls, label, parent); b.type = 'button'; if (hint) b.title = hint; b.addEventListener('click', onClick); return b;
}
export function segmented(parent, label, options, value, onChange) {
  const wrap = el('div', 'seg', null, parent); wrap.setAttribute('role', 'radiogroup'); wrap.setAttribute('aria-label', label); const btns = {};
  for (const [v, t, hint] of options) {
    const b = el('button', 'segb', t, wrap); b.type = 'button'; b.setAttribute('role', 'radio'); if (hint) b.title = hint;
    b.addEventListener('click', () => onChange(v)); btns[v] = b;
  }
  const set = (v) => { for (const [k, b] of Object.entries(btns)) { b.setAttribute('aria-checked', String(k === v)); b.classList.toggle('on', k === v); } };
  set(value); return { wrap, set, btns };
}
export function section(parent, title, open = true) {
  const d = el('details', 'sec', null, parent); d.open = open; el('summary', null, title, d); return el('div', 'body', null, d);
}
export { el };
