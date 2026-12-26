/**
 * Wayfinding in the ring of wings (docs/rebuild/library/00-DESIGN.md, Wings): the compass rose in the corner of the screen
 * and the labels of the plan.
 *
 * The compass is the floor's rose (rotunda.js) held in the hand: a petal per wing in that wing's colour with its numeral,
 * its count of mementos at the tip, turned so that the wing faced points up and the others lie where they really are
 * (the next wing to the right is the petal to the right); it turns as the visitor turns. A search lights the petals of
 * the wings that hold what was found, with how many. A press on a petal turns to that wing; in the middle of a move, or
 * when a jar is dragged onto it, a petal takes the memento into that wing. Below: the faced wing's name and fill, the
 * turning buttons, a new wing, removing the faced wing (it asks first: ui.js confirmRemoveWing), and the plan.
 *
 *   createCompass(root, on) -> { render(arr, { wing, kind, counts, hits, query }), place(yaw, arr), togglePlan() }
 *     on: { goWing(id), step(d), addWing(), removeWing(id), drop(mementoId, wingId), plan(), picking() -> id | null, cancelPick() }
 *   createPlanLayer(root, on) -> { place(show, arr, { project, frameOf, matches }) }   on: { open(id), goWing(id) }
 */
import { styleOf, MAX_WINGS } from '../core/library/wings.js';
import { wingYaw, toWorld } from '../core/library/ring.js';
import { niche } from '../core/library/theatre.js';

const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
function el(tag, cls, attrs = {}) {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  return e;
}
const btn = (cls, text, attrs = {}) => el('button', `lib-btn ${cls}`, { type: 'button', text, ...attrs });
const badge = (w) => `${styleOf(w.style).numeral} · ${w.name}`;

export function createCompass(root, on) {
  const box = el('section', 'lib-compass', { 'aria-label': 'The compass of the wings' });
  const rose = svg('svg', { viewBox: '-112 -112 224 224', class: 'lib-rose', role: 'group', 'aria-label': 'Wings round the rotunda' });
  const ring = svg('g', { class: 'lib-rose__ring', 'aria-hidden': 'true' });
  ring.append(svg('circle', { r: 92 }), svg('circle', { r: 86, class: 'lib-rose__fine' }));
  for (let k = 0; k < 32; k += 1) { const a = (k / 32) * Math.PI * 2; const l = k % 4 ? 3 : 7; ring.append(svg('line', { x1: Math.sin(a) * 92, y1: -Math.cos(a) * 92, x2: Math.sin(a) * (92 - l), y2: -Math.cos(a) * (92 - l) })); }
  const petals = svg('g', { class: 'lib-rose__petals' });
  const hub = svg('g', { class: 'lib-rose__hub', 'aria-hidden': 'true' }); const hubSign = svg('text', { y: 1 });
  hub.append(svg('circle', { r: 17 }), hubSign);
  rose.append(ring, petals, hub);
  const cap = el('div', 'lib-compass__cap');
  const prev = btn('lib-btn--ghost lib-compass__step', '‹', { 'aria-label': 'Turn to the wing on the left (,)' });
  const name = el('p', 'lib-compass__name', { 'aria-live': 'polite' });
  const next = btn('lib-btn--ghost lib-compass__step', '›', { 'aria-label': 'Turn to the wing on the right (.)' });
  cap.append(prev, name, next);
  const row = el('div', 'lib-compass__row');
  const addBtn = btn('lib-btn--ghost', '+ Wing', { title: 'Raise a new wing round the rotunda' });
  const planBtn = btn('lib-btn--ghost', 'Plan', { 'aria-pressed': 'false', title: 'See every wing from above (P)' });
  const removeBtn = btn('lib-btn--ghost lib-compass__remove', 'Remove wing');
  row.append(addBtn, planBtn, removeBtn);
  box.append(rose, cap, row); root.append(box);
  prev.addEventListener('click', () => on.step(-1)); next.addEventListener('click', () => on.step(1));
  addBtn.addEventListener('click', () => on.addWing()); planBtn.addEventListener('click', () => on.plan());
  removeBtn.addEventListener('click', () => { if (!removeBtn.disabled && removeBtn.dataset.wing) on.removeWing(removeBtn.dataset.wing); });

  let items = new Map(); let shapeKey = null; let lastYaw = null; let state = null;

  function build(arr) {
    petals.replaceChildren(); items = new Map(); const n = arr.wings.length;
    const w = Math.max(9, Math.min(26, 150 / Math.max(2, n)));
    arr.wings.forEach((wg) => {
      const s = styleOf(wg.style);
      const g = svg('g', { class: 'lib-petal', 'data-wing': wg.id, role: 'button', tabindex: '0' });
      g.style.setProperty('--wing', s.hue);
      const leaf = svg('path', { d: `M0 -82 L${w} -40 L0 -20 L${-w} -40 Z`, class: 'lib-petal__leaf' });
      const num = svg('text', { y: -44, class: 'lib-petal__num' }); num.textContent = s.numeral;
      const tip = svg('g', { class: 'lib-petal__tip', transform: 'translate(0 -97)' }); const dot = svg('circle', { r: 10 }); const cnt = svg('text', { y: 1 });
      tip.append(dot, cnt);
      const title = svg('title');
      g.append(title, leaf, num, tip); petals.append(g);
      const act = () => { const id = on.picking(); if (id) { on.drop(id, wg.id); on.cancelPick(); } else on.goWing(wg.id); };
      g.addEventListener('click', act);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
      items.set(wg.id, { g, cnt, title, num, tip });
    });
  }

  function render(arr, st) {
    state = st;
    const key = arr.wings.map((w) => `${w.id}:${w.style}`).join('|');
    if (key !== shapeKey) { shapeKey = key; build(arr); lastYaw = null; }
    const cur = arr.wings.find((w) => w.id === st.wing) ?? arr.wings[0]; const s = styleOf(cur.style);
    for (const w of arr.wings) {
      const it = items.get(w.id); const c = st.counts[w.id] ?? 0; const h = st.query?.trim() ? (st.hits[w.id] ?? 0) : 0;
      it.cnt.textContent = h ? String(h) : String(c);
      it.g.classList.toggle('is-current', w.id === cur.id); it.g.classList.toggle('is-hit', h > 0); it.g.classList.toggle('is-dim', Boolean(st.query?.trim()) && !h);
      const label = `${badge(w)}: ${c} of 49 niches${h ? `, ${h} found` : ''}${w.id === cur.id ? ' (facing)' : ''}`;
      it.g.setAttribute('aria-label', label); it.title.textContent = label;
    }
    hubSign.textContent = s.sign; box.style.setProperty('--wing', s.hue);
    name.replaceChildren(el('span', 'lib-compass__num', { text: `${s.numeral} · ` }), el('span', null, { text: cur.name }), el('span', 'lib-compass__fill', { text: ` ${st.counts[cur.id] ?? 0}/49` }));
    prev.hidden = next.hidden = arr.wings.length < 2;
    addBtn.disabled = arr.wings.length >= MAX_WINGS; addBtn.title = addBtn.disabled ? `The ring is full: ${MAX_WINGS} wings` : 'Raise a new wing round the rotunda';
    // the faced wing is the selected one: the button names it, and the last wing can never be removed
    removeBtn.disabled = arr.wings.length < 2; removeBtn.dataset.wing = cur.id;
    removeBtn.setAttribute('aria-label', removeBtn.disabled ? `Remove wing: ${badge(cur)} is the last wing and stays` : `Remove wing ${badge(cur)}…`);
    removeBtn.title = removeBtn.disabled ? 'The last wing cannot be removed' : `Remove ${badge(cur)} (it asks first)`;
    planBtn.setAttribute('aria-pressed', String(st.kind === 'plan')); planBtn.textContent = st.kind === 'plan' ? 'Theatre' : 'Plan';
    box.classList.toggle('is-plan', st.kind === 'plan');
  }

  /** Turn the petals with the visitor: petal i lies at (yaw - wing i's yaw), clockwise from up. */
  function place(yaw, arr) {
    if (lastYaw !== null && Math.abs(yaw - lastYaw) < 1e-4) return;
    lastYaw = yaw; const n = arr.wings.length;
    arr.wings.forEach((w, i) => {
      const it = items.get(w.id); if (!it) return;
      const deg = ((yaw - wingYaw(i, n)) * 180) / Math.PI;
      it.g.setAttribute('transform', `rotate(${deg.toFixed(2)})`);
      it.num.setAttribute('transform', `rotate(${(-deg).toFixed(2)} 0 -46)`); it.tip.setAttribute('transform', `translate(0 -97) rotate(${(-deg).toFixed(2)})`);
    });
  }

  return { render, place, togglePlan: () => on.plan(), get state() { return state; } };
}

export function createPlanLayer(root, on) {
  const layer = el('div', 'lib-plan', { hidden: '', 'aria-label': 'The plan of the Memorialium: every wing and every memento' });
  root.append(layer);
  const labels = new Map(); const dots = new Map();
  function place(show, arr, { project, frameOf, matches }) {
    layer.hidden = !show; if (!show) return;
    const seenL = new Set(); const seenD = new Set();
    const W = root.clientWidth; const H = root.clientHeight;
    for (const w of arr.wings) {
      seenL.add(w.id); const s = styleOf(w.style); let b = labels.get(w.id);
      if (!b) { b = el('button', 'lib-plan__wing', { type: 'button' }); b.addEventListener('click', () => on.goWing(b.dataset.wing)); layer.append(b); labels.set(w.id, b); }
      b.dataset.wing = w.id; b.style.setProperty('--wing', s.hue);
      const count = arr.mementos.filter((m) => m.wing === w.id).length; const found = arr.mementos.filter((m) => m.wing === w.id && matches.has(m.id)).length;
      const text = `${s.sign} ${badge(w)} · ${count}/49${found ? ` · ${found} found` : ''}`;
      if (b.textContent !== text) b.textContent = text;
      b.classList.toggle('is-hit', found > 0);
      const [x, y, ok] = project(toWorld(frameOf(w.id), [0, 0.5, 3.5]));
      b.hidden = !ok; b.style.transform = `translate(${Math.round(Math.max(60, Math.min(W - 60, x)))}px, ${Math.round(y)}px) translate(-50%, -50%)`;
    }
    for (const m of arr.mementos) {
      seenD.add(m.id); let d = dots.get(m.id);
      if (!d) { d = el('button', 'lib-plan__dot', { type: 'button' }); d.addEventListener('click', () => on.open(d.dataset.id)); layer.append(d); dots.set(m.id, d); }
      d.dataset.id = m.id; const w = arr.wings.find((x) => x.id === m.wing);
      d.style.setProperty('--wing', styleOf(w.style).hue); d.setAttribute('aria-label', `${m.name}: ${badge(w)}, ${w.tiers[m.niche.tier]}, ${w.aisles[m.niche.aisle]}`); d.title = d.getAttribute('aria-label');
      d.classList.toggle('is-hit', matches.has(m.id)); d.classList.toggle('is-empty-jar', m.emblem.kind === 'empty');
      const [x, y, ok] = project(toWorld(frameOf(m.wing), niche(m.niche.tier, m.niche.aisle).pos));
      d.hidden = !ok; d.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -50%)`;
    }
    for (const [id, b] of labels) if (!seenL.has(id)) { b.remove(); labels.delete(id); }
    for (const [id, d] of dots) if (!seenD.has(id)) { d.remove(); dots.delete(id); }
  }
  return { place };
}
