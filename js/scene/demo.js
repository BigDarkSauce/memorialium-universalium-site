// The page script of assets/scene-demo.html: the first vertical slice of mu-scene/1 on one page.
// It only wires DOM controls to the handle of mountScene (js/scene/index.js); it holds no scene
// logic of its own. Scenes are JSON files under examples/scenes; nothing in them is executed.
//
// Query: ?scene=<id>  &step=<0-based>  &autoplay=0  &idle=0
// For checks from a browser console or a test: window.muSceneDemo = { handle, scene, ready }.

import { mountScene } from './index.js';

const SCENES = Object.freeze([
  { id: 'divider', file: 'divider.json' },
  { id: 'engine', file: 'engine.json' },
  { id: 'leaf-to-sugar', file: 'leaf-to-sugar.json' },
  { id: 'packet-queue', file: 'packet-queue.json' },
  { id: 'market', file: 'market.json' },
  { id: 'weighed-argument', file: 'weighed-argument.json' },
]);
const SVG = 'http://www.w3.org/2000/svg';
const REFRESH_MS = 250;

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const query = new URLSearchParams(location.search);

const ui = {
  title: $('title'), pick: $('scene'), stats: $('stats'), steps: $('steps'), question: $('question'), stage: $('stage'),
  prev: $('prev'), play: $('play'), step: $('step'), tick: $('tick'), back: $('back'), next: $('next'), speed: $('speed'), clock: $('clock'),
  vars: $('vars'), values: $('values'), lift: $('lift'), liftFree: $('lift-free'), pov: $('pov'), idle: $('idle'), keys: $('keys'),
};

let handle = null;
let scene = null;
let timer = 0;
let varInputs = new Map();
let valueCells = new Map();
let stepRows = [];
let invited = '';
const demo = { handle: null, scene: null, ready: null, events: [] };
window.muSceneDemo = demo;

function fmt(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '–';
  const a = Math.abs(v);
  if (a !== 0 && a < 0.005) return '0';
  if (Number.isInteger(v) || a >= 1000) return String(Math.round(v));
  return a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2);
}

/** A small 2D sketch of an actor: the same strokes that lie on the page before it lifts. */
function thumbnail(id) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'sd-thumb');
  svg.setAttribute('aria-hidden', 'true');
  const got = id ? handle.sketch(id) : null;
  if (!got || got.lines.length === 0) { svg.setAttribute('viewBox', '0 0 1 1'); return svg; }
  const [x0, y0, x1, y1] = got.box;
  const side = Math.max(x1 - x0, y1 - y0) * 1.12;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  svg.setAttribute('viewBox', `${(cx - side / 2).toFixed(4)} ${(-cy - side / 2).toFixed(4)} ${side.toFixed(4)} ${side.toFixed(4)}`);
  const d = got.lines.map((l) => l.pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(3)} ${(-p[1]).toFixed(3)}`).join('')).join('');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

function buildSteps() {
  ui.steps.replaceChildren();
  const names = new Map(handle.actors().map((a) => [a.id, a.name]));
  stepRows = handle.steps();
  stepRows.forEach((s, i) => {
    const li = el('li', 'sd-step');
    const b = el('button', 'sd-step__btn');
    b.type = 'button';
    b.title = `Step ${i + 1}: ${s.callout}`;
    const text = el('span', 'sd-step__text');
    const meta = el('span', 'sd-step__meta');
    meta.append(el('span', 'sd-step__who', `${names.get(s.actor) ?? '–'} · `), el('span', 'sd-step__shot', `${s.shot}${s.hasRun ? ' · runs' : ''}`));
    text.append(el('span', 'sd-step__say', s.callout || `Step ${i + 1}`), meta);
    b.append(el('span', 'sd-step__num', String(i + 1)), thumbnail(s.actor), text);
    b.addEventListener('click', () => { handle.goTo(i); focusStage(); });
    li.append(b);
    ui.steps.append(li);
  });
}

function buildVars() {
  ui.vars.replaceChildren();
  varInputs = new Map();
  const list = handle.vars();
  if (list.length === 0) ui.vars.append(el('p', 'sd-note', 'This scene has no variables.'));
  for (const v of list) {
    const row = el('label', 'sd-var');
    row.dataset.name = v.name;
    row.append(el('span', 'sd-var__turn', 'Your turn'));
    const head = el('span', 'sd-var__head');
    const out = el('output', 'sd-var__out', fmt(v.value));
    head.append(el('span', 'sd-var__name', v.label), out, el('span', 'sd-var__unit', v.unit));
    const input = el('input', 'sd-range');
    input.type = 'range';
    input.min = String(v.min);
    input.max = String(v.max);
    input.step = v.type === 'int' ? '1' : String((v.max - v.min) / 200);
    input.value = String(v.value);
    input.addEventListener('input', () => { handle.setVar(v.name, Number(input.value)); out.textContent = fmt(Number(input.value)); varInputs.get(v.name).shown = Number(input.value); refresh(); });
    row.append(head, input);
    ui.vars.append(row);
    varInputs.set(v.name, { input, out, row, shown: v.value });
  }
}

/** A handover step hands controls to the learner: mark them, and bring the first into view. */
function invite(index) {
  const names = stepRows[index]?.invite ?? [];
  const key = `${index}:${names.join(',')}`;
  if (key === invited) return;
  invited = key;
  let first = true;
  for (const [name, v] of varInputs) {
    const on = names.includes(name);
    v.row.classList.toggle('is-invited', on);
    if (on && first) { first = false; v.row.scrollIntoView({ block: 'nearest' }); }
  }
}

function buildValues() {
  ui.values.replaceChildren();
  valueCells = new Map();
  for (const q of scene.quantities ?? []) {
    const dd = el('dd', 'sd-values__v', '–');
    ui.values.append(el('dt', 'sd-values__k', q.label), dd);
    valueCells.set(q.id, { dd, unit: q.unit ?? '' });
  }
}

function buildPov() {
  ui.pov.replaceChildren();
  const none = el('option', '', 'The director\'s shot');
  none.value = '';
  ui.pov.append(none);
  for (const a of handle.actors()) { const o = el('option', '', `As: ${a.name}`); o.value = a.id; ui.pov.append(o); }
}

function refresh() {
  if (!handle) return;
  const s = handle.stats;
  const values = handle.values();
  for (const [id, cell] of valueCells) { const text = `${fmt(values[id])}${cell.unit ? ` ${cell.unit}` : ''}`; if (cell.dd.textContent !== text) cell.dd.textContent = text; }
  for (const v of handle.vars()) {
    const row = varInputs.get(v.name);
    if (!row || document.activeElement === row.input) continue;
    if (row.shown !== v.value) { row.shown = v.value; row.input.value = String(v.value); row.out.textContent = fmt(v.value); }
  }
  const playing = s.playing;
  if (ui.play.textContent !== (playing ? 'Pause' : 'Play')) { ui.play.textContent = playing ? 'Pause' : 'Play'; ui.play.setAttribute('aria-pressed', playing ? 'true' : 'false'); }
  [...ui.steps.children].forEach((li, i) => { li.classList.toggle('is-current', i === s.step); li.classList.toggle('is-done', i < s.step); });
  invite(s.step);
  ui.clock.textContent = `step ${s.step + 1} · t ${s.time.toFixed(2)} s · rule ${s.sim.toFixed(2)} s${s.event ? ` · ${s.event}` : ''}`;
  ui.stats.textContent = `${s.shot ?? '–'} · ${s.frameMs ? s.frameMs.toFixed(1) : '–'} ms · ${s.calls} calls · ${Math.round((s.triangles ?? 0) / 1000)}k tris · dpr ${s.dpr}`;
  if ((ui.pov.value || null) !== (s.pov ?? null)) ui.pov.value = s.pov ?? '';
}

function focusStage() { handle?.element.focus({ preventScroll: true }); }

async function load(id) {
  const entry = SCENES.find((s) => s.id === id) ?? SCENES[0];
  clearInterval(timer);
  handle?.destroy();
  handle = null;
  ui.stats.textContent = 'loading';
  ui.pick.value = entry.id;
  const res = await fetch(new URL(`../../examples/scenes/${entry.file}`, import.meta.url));
  if (!res.ok) throw new Error(`Could not load ${entry.file}: ${res.status}`);
  scene = await res.json();
  ui.title.textContent = scene.title ?? entry.id;
  ui.question.textContent = scene.epistemic?.question ?? '';
  demo.events = [];
  handle = mountScene(ui.stage, scene, {
    controls: false,
    autoplay: query.get('autoplay') !== '0',
    onEvent: (e) => { demo.events.push(e); if (demo.events.length > 400) demo.events.shift(); if (e.type === 'pov') refresh(); },
    onStep: () => { ui.lift.value = '1'; refresh(); },
  });
  demo.handle = handle;
  demo.scene = scene;
  await handle.ready;
  if (query.get('idle') === '0') { ui.idle.checked = false; handle.idle(false); } else ui.idle.checked = true;
  invited = '';
  buildSteps();
  buildVars();
  buildValues();
  buildPov();
  handle.setRate(Number(ui.speed.value));
  const first = Number(query.get('step'));
  if (Number.isInteger(first) && first > 0) handle.goTo(first);
  refresh();
  timer = setInterval(refresh, REFRESH_MS);
  focusStage();
  return handle;
}

function fail(err) {
  ui.stats.textContent = err instanceof Error ? err.message : String(err);
  ui.stats.classList.add('is-fault');
  demo.error = ui.stats.textContent;
}

for (const s of SCENES) { const o = el('option', '', s.id); o.value = s.id; ui.pick.append(o); }
ui.pick.addEventListener('change', () => {
  const url = new URL(location.href);
  url.searchParams.set('scene', ui.pick.value);
  url.searchParams.delete('step');
  history.replaceState(null, '', url);
  demo.ready = load(ui.pick.value).catch(fail);
});
const act = (fn) => () => { if (handle) { fn(); refresh(); focusStage(); } };
ui.prev.addEventListener('click', act(() => handle.goTo(Math.max(0, handle.stats.step - 1))));
ui.next.addEventListener('click', act(() => handle.goTo(handle.stats.step + 1)));
ui.play.addEventListener('click', act(() => (handle.stats.playing ? handle.pause() : handle.play())));
ui.step.addEventListener('click', act(() => handle.step(1)));
ui.back.addEventListener('click', act(() => handle.step(-1)));
ui.tick.addEventListener('click', act(() => handle.tick(1)));
ui.speed.addEventListener('change', act(() => handle.setRate(Number(ui.speed.value))));
ui.lift.addEventListener('input', () => handle?.setLift(Number(ui.lift.value)));
ui.liftFree.addEventListener('click', act(() => { handle.setLift(null); ui.lift.value = '1'; }));
ui.pov.addEventListener('change', act(() => handle.pov(ui.pov.value || null)));
ui.idle.addEventListener('change', act(() => handle.idle(ui.idle.checked)));
// the keys card closes on Escape and on a click anywhere else
document.addEventListener('pointerdown', (e) => { if (ui.keys.open && !ui.keys.contains(e.target)) ui.keys.open = false; });
// keys pressed outside the stage (and outside a control) go to the stage
document.addEventListener('keydown', (e) => {
  const t = e.target;
  if (e.key === 'Escape' && ui.keys.open) { ui.keys.open = false; return; }
  if (e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!handle || handle.element.contains(t) || (t instanceof HTMLElement && ['INPUT', 'SELECT', 'BUTTON', 'TEXTAREA', 'SUMMARY'].includes(t.tagName))) return;
  focusStage();
  handle.element.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, code: e.code, shiftKey: e.shiftKey, bubbles: true, cancelable: true }));
  e.preventDefault();
});

demo.ready = load(query.get('scene') ?? SCENES[0].id).catch(fail);
