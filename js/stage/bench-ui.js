// The bench's DOM: parts tray, stage overlay (one real button per slot, so the keyboard and the
// pointer use the same targets), assembly sheet, gauges, inspector card, verdict pill. Text enters
// the page only through textContent. No logic lives here: bench.js decides, this file shows.

import { ROLE_TONE, gaugeScale, formatReading, humanName } from './bench-logic.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Create an element. @returns {HTMLElement} */
export function h(tag, cls = '', text = null, attrs = {}) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== null) el.textContent = text;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

const s = (name, attrs) => {
  const el = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

// Looks are set through the CSSOM (el.style), never as a style attribute: the page's
// Content-Security-Policy can then refuse inline style attributes altogether.
const paint = (shape) => {
  const tone = shape.tone ?? 'ink';
  if (shape.fill === 'none') return 'none';
  return tone === 'ink' ? 'var(--mu-ink-3)' : tone === 'paper' ? 'var(--mu-paper-lit)' : `var(--mu-${tone}${shape.fill === 'wash' ? '-wash-2' : ''})`;
};
const outline = (el, width) => { el.style.fill = 'none'; el.style.strokeWidth = String(width); };

/** The flat drawing of a glyph, for the tray: the same shapes the stage extrudes. */
export function glyphIcon(glyph) {
  const svg = s('svg', { viewBox: '0 0 100 100', class: 'mu-bench__icon', 'aria-hidden': 'true' });
  const shapes = (glyph?.shapes ?? []).slice().sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  for (const shape of shapes) {
    const [x, y] = shape.at ?? [50, 50];
    const [w, d] = shape.size ?? [30, 30];
    const pts = (shape.pts ?? []).map((p) => p.join(',')).join(' ');
    let el = null;
    if (shape.t === 'rect') el = s('rect', { x: x - w / 2, y: y - d / 2, width: w, height: d, transform: `rotate(${shape.rot ?? 0} ${x} ${y})` });
    else if (shape.t === 'path' || shape.t === 'line') el = s('polyline', { points: pts || `${x - w / 2},${y} ${x + w / 2},${y}` });
    else if (shape.t === 'dots') { el = s('g', {}); for (const p of shape.pts ?? []) el.append(s('circle', { cx: p[0], cy: p[1], r: Math.max(1.2, (shape.size?.[0] ?? 6) / 2) })); } else el = s('ellipse', { cx: x, cy: y, rx: w / 2, ry: (shape.t === 'circle' ? w : d) / 2, transform: `rotate(${shape.rot ?? 0} ${x} ${y})` });
    if (shape.t === 'path' || shape.t === 'line') outline(el, 3);
    else if (shape.t === 'ring') outline(el, 4);
    else el.style.fill = paint(shape);
    svg.append(el);
  }
  return svg;
}

const icon = (name) => {
  const svg = s('svg', { class: 'mu-icon', 'aria-hidden': 'true' });
  svg.append(s('use', { href: `${new URL('../../assets/icons.svg', import.meta.url).pathname}#${name}` }));
  return svg;
};

/**
 * Build the bench's fixed structure once.
 * @param {HTMLElement} host @param {object} inst
 * @returns {object} references to every region and control
 */
export function buildShell(host, inst) {
  const root = h('section', 'mu-bench', null, { 'aria-label': inst.title });
  const tray = h('div', 'mu-bench__tray');
  tray.append(h('h4', '', 'Parts'));
  const trayList = h('ul', 'mu-bench__parts', null, { role: 'list' });
  const trayEmpty = h('p', 'mu-caption mu-bench__empty', 'No parts on the table yet.');
  trayEmpty.hidden = true;
  tray.append(trayList, trayEmpty);

  const stage = h('div', 'mu-bench__stage');
  const overlay = h('div', 'mu-bench__overlay');
  const say = h('p', 'mu-bench__say', '', { 'aria-live': 'polite' });
  const notice = h('p', 'mu-bench__notice', '', { role: 'status' });
  const pill = h('div', 'mu-bench__pill', null, { role: 'alert' });
  pill.hidden = true;
  const tools = h('div', 'mu-bench__tools');
  const undo = h('button', 'mu-btn mu-btn--icon', null, { type: 'button', 'aria-label': 'Undo the last action', title: 'Undo' });
  undo.append(icon('step-back'));
  const reset = h('button', 'mu-btn mu-btn--icon', null, { type: 'button', 'aria-label': 'Clear the bench', title: 'Clear the bench' });
  reset.append(icon('reset'));
  const left = h('button', 'mu-btn mu-btn--icon', null, { type: 'button', 'aria-label': 'Turn the bench left', title: 'Turn left' });
  left.append(icon('back'));
  const right = h('button', 'mu-btn mu-btn--icon', null, { type: 'button', 'aria-label': 'Turn the bench right', title: 'Turn right' });
  right.append(icon('next'));
  tools.append(undo, reset, left, right);
  const done = h('p', 'mu-bench__done', 'Complete', { role: 'status' });
  done.hidden = true;
  stage.append(overlay, say, notice, tools, done);

  const gauges = h('div', 'mu-bench__gauges', null, { role: 'group', 'aria-label': 'Readings' });

  const side = h('div', 'mu-bench__side');
  const sheet = h('ol', 'mu-bench__sheet', null, { 'aria-label': 'Assembly sheet' });
  const card = h('div', 'mu-bench__card');
  side.append(h('h4', '', 'Assembly sheet'), sheet, card);

  // the verdict has a band of its own under the board: laid over the board it hid the very part it was about
  root.append(tray, stage, pill, side, gauges);
  host.append(root);
  return { root, tray, trayList, trayEmpty, stage, overlay, say, notice, pill, tools, undo, reset, left, right, done, gauges, side, sheet, card };
}

/** One tray button per part, made once. @returns {Map<string, HTMLButtonElement>} */
export function buildTray(refs, inst, glyphOf) {
  const out = new Map();
  for (const part of inst.parts) {
    const li = h('li');
    const btn = h('button', 'mu-bench__part', null, { type: 'button', 'data-part': part.id, 'data-tone': ROLE_TONE[part.role] ?? 'b', 'aria-pressed': 'false' });
    btn.append(glyphIcon(glyphOf(part)), h('span', 'mu-bench__part-name', part.name), h('span', 'mu-bench__part-role', part.role));
    li.append(btn);
    refs.trayList.append(li);
    out.set(part.id, btn);
  }
  return out;
}

/** One overlay button per slot: the drop target, the click target and the keyboard target. */
export function buildSpots(refs, inst) {
  const out = new Map();
  inst.parts.forEach((part, i) => {
    const btn = h('button', 'mu-bench__spot', null, { type: 'button', 'data-slot': part.id, 'data-state': 'empty', 'aria-label': `Place ${i + 1}, empty` });
    const tag = h('span', 'mu-bench__tag', part.name);
    btn.append(tag);
    refs.overlay.append(btn);
    out.set(part.id, { btn, tag, index: i });
  });
  return out;
}

/** One row per op, made once. */
export function buildSheet(refs, inst) {
  const out = new Map();
  for (const op of inst.ops) {
    const li = h('li', 'mu-bench__op', null, { 'data-done': 'false' });
    const btn = h('button', 'mu-bench__op-btn', null, { type: 'button', 'data-op': op.id });
    const part = inst.parts.find((p) => p.id === op.part);
    btn.append(h('span', 'mu-bench__verb', op.verb), h('span', 'mu-bench__op-part', part ? part.name : 'the bench'));
    li.append(btn);
    refs.sheet.append(li);
    out.set(op.id, { li, btn, op });
  }
  return out;
}

/** One gauge per reading, made once. */
export function buildGauges(refs, inst) {
  const out = new Map();
  for (const r of inst.readings ?? []) {
    const box = h('div', 'mu-bench__gauge', null, { 'data-reading': r.id });
    const value = h('span', 'mu-value', '—');
    const unit = h('span', 'mu-unit', r.unit ?? '');
    const figure = h('p', 'mu-bench__figure');
    figure.append(value, unit);
    const scale = h('div', 'mu-bench__scale', null, { role: 'meter', 'aria-label': r.label, 'aria-valuemin': '0' });
    const needle = h('i', 'mu-bench__needle');
    const mark = h('i', 'mu-bench__mark');
    mark.append(h('span', '', 'working'));
    scale.append(mark, needle);
    // the title has a line of its own above the figure: beside it, a long unit squeezed the title to one letter a line
    const note = h('span', 'mu-bench__note');
    note.hidden = true;
    figure.append(note);
    box.append(h('p', 'mu-label mu-bench__gauge-title', r.label, { title: r.label }), figure, scale);
    refs.gauges.append(box);
    out.set(r.id, { box, value, scale, needle, mark, note });
  }
  return out;
}

/**
 * Show the readings.
 * @param {Map<string, object>} gauges @param {Record<string, number|null>} readings @param {Record<string, number|null>} nominal
 * @param {{ live: boolean, hidden: boolean, over: boolean, notes?: Map<string, string> }} flags live: probed or no probe needed;
 *   hidden: an effect is playing; over: something is broken; notes: what the step marks on a reading, by reading id
 */
export function showGauges(gauges, readings, nominal, flags) {
  for (const [id, g] of gauges) {
    const v = flags.live ? readings[id] ?? null : null;
    const marked = flags.notes?.get(id) ?? null;
    g.note.hidden = marked === null;
    g.note.textContent = marked ?? '';
    g.box.dataset.marked = String(marked !== null);
    const sc = gaugeScale(nominal[id] ?? null, v);
    g.box.dataset.state = flags.hidden ? 'hidden' : !flags.live ? 'idle' : flags.over ? 'over' : 'live';
    g.value.textContent = flags.live ? formatReading(v) : '—';
    g.needle.style.left = `${((sc.at ?? 0) * 100).toFixed(2)}%`;
    g.needle.hidden = sc.at === null;
    g.mark.style.left = `${((sc.mark ?? 0) * 100).toFixed(2)}%`;
    g.mark.hidden = sc.mark === null;
    g.scale.setAttribute('aria-valuemax', String(Number(sc.hi.toPrecision(3))));
    g.scale.setAttribute('aria-valuenow', v === null ? '0' : String(Number(v.toPrecision(3))));
    g.scale.setAttribute('aria-valuetext', flags.live ? `${formatReading(v)} ${g.box.querySelector('.mu-unit').textContent}` : 'not probed yet');
  }
}

function choice(name, options, current, onPick, label) {
  const set = h('fieldset', 'mu-bench__choice');
  set.append(h('legend', 'mu-label', label));
  const row = h('div', 'mu-confidence');
  for (const opt of options) {
    const lab = h('label');
    const input = h('input', '', null, { type: 'radio', name, value: String(opt), 'data-key': `${name}:${opt}` });
    input.checked = opt === current;
    input.addEventListener('change', () => onPick(opt));
    lab.append(input, h('span', '', String(opt)));
    row.append(lab);
  }
  set.append(row);
  return set;
}

function range(name, def, current, onPick, label) {
  const wrap = h('label', 'mu-bench__range');
  const out = h('span', 'mu-value', `${current}${def.unit ? ` ${def.unit}` : ''}`);
  const input = h('input', 'mu-scrub', null, { type: 'range', min: def.min, max: def.max, step: def.type === 'int' ? 1 : (def.max - def.min) / 100, value: current, 'data-key': name });
  input.addEventListener('change', () => onPick(def.type === 'int' ? Math.round(Number(input.value)) : Number(input.value)));
  input.addEventListener('input', () => { out.textContent = `${input.value}${def.unit ? ` ${def.unit}` : ''}`; });
  // name and value share the first line, the slider has the whole second: three in a row left the slider no width
  wrap.append(h('span', 'mu-label', label), out, input);
  return wrap;
}

/**
 * Fill the inspector card for one part (or the empty state).
 * @param {object} refs @param {object|null} part @param {object} state BenchState @param {object} inst
 * @param {{ onOrient: Function, onParam: Function, onOp: Function, onRemove: Function, onAsk: Function, onExplode: Function, onVar: Function }} on
 * @param {HTMLElement} viewport the inspector's canvas host, kept across renders
 * @param {number} explode current exploded amount
 */
export function showCard(refs, part, state, inst, on, viewport, explode) {
  const focused = document.activeElement?.dataset?.key ?? null;
  const card = refs.card;
  const body = [];
  if (!part) {
    body.push(h('p', 'mu-caption', 'Pick a part from the tray, then its place on the board. Select a part on the board to turn it over and take it apart.'));
    for (const [name, def] of Object.entries(inst.vars ?? {})) body.push(control(name, def, state.vars[name], (v) => on.onVar(name, v), name));
    viewport.hidden = true;
    card.replaceChildren(viewport, ...body);
    return;
  }
  viewport.hidden = false;
  const head = h('p', 'mu-bench__card-head');
  head.append(h('strong', '', part.name), h('span', 'mu-chip', part.role, { 'data-tone': ROLE_TONE[part.role] ?? 'b' }));
  const ex = h('label', 'mu-bench__range');
  const exInput = h('input', 'mu-scrub', null, { type: 'range', min: 0, max: 1, step: 0.01, value: explode, 'data-key': 'explode', 'aria-label': 'Exploded view' });
  exInput.addEventListener('input', () => on.onExplode(Number(exInput.value)));
  ex.append(h('span', 'mu-label', 'Take apart'), exInput);
  body.push(head, ex, h('p', 'mu-bench__what', part.what), h('p', 'mu-bench__why', part.why));
  const placed = state.placed.includes(part.id);
  if (part.orient) body.push(choice(`${part.id}.orient`, part.orient.options, state.orient[part.id], (v) => on.onOrient(part.id, v), 'Which way round'));
  for (const [name, def] of Object.entries(part.params ?? {})) body.push(control(`${part.id}.${name}`, def, state.vars[`${part.id}.${name}`], (v) => on.onParam(`${part.id}.${name}`, v), name));
  const acts = h('div', 'mu-cluster mu-bench__acts');
  for (const op of inst.ops.filter((o) => o.part === part.id && o.verb !== 'place')) {
    const b = h('button', 'mu-btn', op.verb, { type: 'button', 'data-key': `op:${op.id}`, 'aria-pressed': String(state.done.includes(op.id)) });
    b.addEventListener('click', () => on.onOp(op.id));
    acts.append(b);
  }
  if (placed) {
    const lift = h('button', 'mu-btn', 'Lift off', { type: 'button', 'data-key': 'lift' });
    lift.addEventListener('click', () => on.onRemove(part.id));
    acts.append(lift);
  }
  const asks = h('div', 'mu-cluster mu-bench__acts');
  for (const [kind, label] of [['exercise', 'Exercise'], ['check', 'Check question']]) {
    const b = h('button', 'mu-btn mu-btn--quiet', label, { type: 'button', 'data-key': `ask:${kind}` });
    b.addEventListener('click', () => on.onAsk(kind, part));
    asks.append(b);
  }
  body.push(acts, asks);
  card.replaceChildren(viewport, ...body);
  if (focused) card.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}

/** One control for a variable. Its name is said in words (humanName); a slider prints the unit beside its value. */
function control(name, def, current, onPick, label) {
  const words = humanName(label);
  if (def.type === 'enum') return choice(name, def.values, current, onPick, `${words}${def.unit ? `, ${def.unit}` : ''}`);
  return range(name, def, current, onPick, words);
}

/** The one-word verdict after a break, with why it happened and how to change the cause. */
export function showPill(refs, entries) {
  refs.pill.hidden = entries.length === 0;
  refs.pill.replaceChildren(...entries.map((e) => {
    const box = h('div', 'mu-bench__verdict');
    box.append(h('strong', '', e.verdict), h('span', 'mu-bench__verdict-part', e.partName), h('p', '', e.why), h('p', 'mu-bench__fix', e.fix));
    return box;
  }));
}
