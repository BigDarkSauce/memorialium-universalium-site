/**
 * A generic interactive hold made of dials (range sliders), for films built on the dive kit (js/cinema/dive-kit.js):
 * the learner turns each dial and the film's holdFrame redraws the scene for the new values, live. The state is a plain
 * frozen object of the dials' values ({ I: 0.5, J: 1 }); every move makes a new one. A hold that has a goal says so with
 * judge(state) -> { won, say } (computed, never asserted) and offers to continue once it is won; without a judge the film
 * may be continued at any time. readout(state) -> string shows the computed values under the dials.
 *
 *   createDialHold(host, { hold: { id, start, dials: [{ id, label, min, max, step, unit? }], title?, goal?, judge?, readout? },
 *                          onMove(state, prev), onContinue() }) -> { open(), close(), el, current }
 */
function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}

/** The digits after the point that every value of a dial needs, so that a step of 0.25 or a start at -0.75 is shown exactly (at most four). */
const digits = (v) => (String(v).split('.')[1] ?? '').length;
export const dialText = (v, { min = 0, step = 0.01 } = {}) => Number(v).toFixed(Math.min(4, Math.max(digits(step), digits(min))));

export function createDialHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  const hid = `cine-hold-h-${hold.id}`;
  const root = el('section', 'cine-hold', { 'aria-labelledby': hid, hidden: '' });
  const head = el('h2', 'cine-hold__h', { id: hid, text: hold.title ?? 'Your turn' });
  const goal = el('p', 'cine-hold__goal', { text: hold.goal ?? 'Turn the dials and watch the scene answer.' });
  const dials = el('div', 'cine-dials', { role: 'group', 'aria-label': 'Dials' });
  const now = el('p', 'cine-hold__now cine-dials__readout', { lang: 'zxx', 'aria-live': 'polite' });
  const status = el('p', 'cine-hold__status', { 'aria-live': 'polite' });
  const foot = el('div', 'cine-hold__foot');
  const again = el('button', 'cine-btn', { type: 'button', text: 'Reset the dials' });
  const go = el('button', 'cine-btn cine-btn--go cine-hold__go', { type: 'button', text: 'Continue the film' });
  foot.append(again, go);
  root.append(head, goal, dials, now, status, foot);
  host.append(root);

  let s = Object.freeze({ ...hold.start });
  const inputs = hold.dials.map((d) => {
    const row = el('label', 'cine-dial');
    const name = el('span', 'cine-dial__name', { text: d.label ?? d.id });
    const input = el('input', 'cine-dial__input', { type: 'range', min: String(d.min), max: String(d.max), step: String(d.step ?? 0.01), 'data-dial': d.id });
    const value = el('output', 'cine-dial__value', { lang: 'zxx' });
    row.append(name, input, value); dials.append(row);
    input.addEventListener('input', () => set({ ...s, [d.id]: Number(input.value) }));
    return { d, input, value };
  });

  function render() {
    for (const { d, input, value } of inputs) {
      if (Number(input.value) !== s[d.id]) input.value = String(s[d.id]);
      value.textContent = `${dialText(s[d.id], d)}${d.unit ? ` ${d.unit}` : ''}`;
      input.setAttribute('aria-valuetext', value.textContent);
    }
    now.textContent = hold.readout ? hold.readout(s) : '';
    now.hidden = !hold.readout;
    const v = hold.judge ? hold.judge(s) : { won: true, say: '' };
    status.textContent = v.say ?? ''; go.hidden = !v.won;
  }
  function set(next) { const prev = s; s = Object.freeze(next); render(); onMove(s, prev); }
  again.addEventListener('click', () => set({ ...hold.start }));
  go.addEventListener('click', () => onContinue());

  return {
    el: root,
    open() { s = Object.freeze({ ...hold.start }); render(); root.hidden = false; queueMicrotask(() => inputs[0]?.input.focus()); },
    close() { root.hidden = true; },
    current: () => s,
  };
}
