/**
 * The grammar proof page (assets/grammar-proof.html; docs/research/41). Seven examples on real lesson data; each
 * scene module computes nodes, connectors and pulses from its model, js/figure/grammar/compose.js turns them into
 * one mu-fig/1 description, and the stage draws it. Query: ?ex=a11|a2|b3|a12|b6|a6|atlas  ?lang=ru  ?theme=night
 * ?motion=reduced. window.__gp carries what the page measured, for tools/shots-grammar.mjs.
 */
import { mountStageFigure } from './stage.js';
import { compose } from './grammar/compose.js';
import { elementOf } from '../core/fig/svg.js';
import { connector } from './_core/connect.js';
import { node } from './_core/node.js';
import { a11, a2 } from './grammar/scenes-causal.js';
import { b3, a12 } from './grammar/scenes-argument.js';
import { b6, a6 } from './grammar/scenes-process.js';
import { atlas } from './grammar/scenes-atlas.js';
import { W, FAM, NODE_SAYS, METRIC_ROWS, FRAME_ROW } from './demo-grammar-words.js';

const EXAMPLES = [a11, a2, b3, a12, b6, a6, atlas];
const q = new URLSearchParams(location.search);
const lang = q.get('lang') === 'ru' ? 'ru' : 'en';
const root = document.documentElement;
root.lang = lang;
if (q.get('theme') === 'night' || q.get('theme') === 'day') root.dataset.theme = q.get('theme');
if (q.get('motion') === 'reduced') root.dataset.motion = 'reduced';
const reduced = () => root.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (sel) => document.querySelector(sel);
const t = (o) => o?.[lang] ?? o?.en ?? '';

for (const el of document.querySelectorAll('[data-w]')) el.textContent = t(W[el.dataset.w]);
$('[data-title]').textContent = t(W.title);

const host = $('[data-stage]');
const figure = mountStageFigure(host, { label: t(W.title) });
const cache = new Map();
let ex = EXAMPLES.find((e) => e.id === q.get('ex')) ?? EXAMPLES[0];
let state = ex.initial();
let current = null; let base = []; let renders = 0;
window.__gp = { ready: false };

async function lessonOf(e) {
  if (!cache.has(e.file)) {
    const res = await fetch(`../examples/slices/${e.file}`);
    if (!res.ok) throw new Error(`grammar proof: ${e.file} answered ${res.status}`);
    cache.set(e.file, await res.json());
  }
  return cache.get(e.file);
}

function button(cls, text, onClick, attrs = {}) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = cls; b.textContent = text;
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) b.setAttribute(k, String(v));
  b.addEventListener('click', onClick);
  return b;
}

function tabs() {
  const nav = $('[data-tabs]'); nav.replaceChildren();
  for (const e of EXAMPLES) nav.append(button('gp__tab', t(e.title), () => open(e), { role: 'tab', 'aria-selected': e === ex }));
}

const SVG = 'http://www.w3.org/2000/svg';

function glyphOf(objects, box) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', box); svg.setAttribute('class', 'mu-fig'); svg.setAttribute('aria-hidden', 'true');
  for (const o of objects) {
    const el = elementOf(o.id, { ...o, opacity: 1, drawn: 1 });
    const node = document.createElementNS(SVG, el.tag);
    for (const [k, v] of Object.entries(el.attrs)) if (v !== undefined) node.setAttribute(k, String(v));
    if (el.text !== undefined) node.textContent = el.text;
    svg.append(node);
  }
  return svg;
}

function legendGlyph(family) {
  const f = FAM[family];
  const objs = connector({ id: 'lg', type: f.type, sign: f.sign, rate: f.rate, maxRate: f.maxRate, provenance: f.provenance, label: f.label, points: [[3, 7], [41, 7]], size: 8 })
    .filter((o) => o.shown !== false && !(o.id.endsWith('.prov') || o.id.includes('.mid') || o.id.includes('.word')));
  return glyphOf(objs, '0 0 44 14');
}

const nodeGlyph = (family) => glyphOf(node({ id: 'lg', family, box: { x: 1, y: 1, w: 42, h: 16 }, label: '' }).filter((o) => o.kind !== 'text'), '0 0 44 18');

function placeStills(scene) {
  for (const img of host.querySelectorAll('.gp__still')) img.remove();
  const hostBox = host.getBoundingClientRect();
  for (const n of scene.nodes) {
    if (!n.picture?.raster) continue;
    const frame = host.querySelector(`[data-fig-id="${CSS.escape(`${n.id}.pic.frame`)}"]`);
    if (!frame) continue;
    const r = frame.getBoundingClientRect();
    const img = document.createElement('img');
    img.className = 'gp__still'; img.alt = ''; img.src = n.picture.src;
    // A still steps back with its node when the figure lights something else.
    if (frame.hasAttribute('data-dim')) img.classList.add('gp__still--dim');
    img.style.left = `${r.left - hostBox.left}px`; img.style.top = `${r.top - hostBox.top}px`;
    img.style.width = `${r.width}px`; img.style.height = `${r.height}px`;
    host.append(img);
  }
}
new ResizeObserver(() => { if (current) placeStills(current.scene); }).observe(host);
function light(ids) { figure.highlight(ids); if (current) placeStills(current.scene); }

/** Frame time while the model's motion plays: every animation frame's gap, in ms. */
function timeFrames() {
  const gaps = []; let last = performance.now(); let on = true;
  const tick = (now) => { gaps.push(now - last); last = now; if (on) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  return () => { on = false; const s = [...gaps].sort((a, b) => a - b); return { n: s.length, mean: s.length ? +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1) : 0, p95: s.length ? +s[Math.floor(s.length * 0.95)].toFixed(1) : 0 }; };
}

function readings(c, scene) {
  const legend = $('[data-legend]'); legend.replaceChildren();
  for (const f of c.legend) { const li = document.createElement('li'); li.append(legendGlyph(f), document.createTextNode(t(FAM[f]))); legend.append(li); }
  const nodes = $('[data-node-legend]'); nodes.replaceChildren();
  for (const f of c.nodeFamilies) { const li = document.createElement('li'); li.append(nodeGlyph(f), document.createTextNode(t(NODE_SAYS[f]))); nodes.append(li); }
  const says = $('[data-says]'); says.replaceChildren();
  for (const s of c.sentences) {
    const e = scene.edges.find((x) => x.id === s.id);
    const li = document.createElement('li');
    // The list shows the sentence as read: notation marks (σ_D) are spoken, not typed.
    const b = button('gp__say', s.text.replaceAll('_', ''), () => {}, {});
    const lit = () => light([s.id, e.from, e.to]);
    b.addEventListener('focus', lit); b.addEventListener('mouseenter', lit);
    b.addEventListener('blur', () => light(base)); b.addEventListener('mouseleave', () => light(base));
    li.append(b); says.append(li);
  }
  const m = c.metrics; const dl = $('[data-metrics]'); dl.replaceChildren();
  const rows = METRIC_ROWS.map(([, en, ru, show]) => [lang === 'ru' ? ru : en, show(m)]);
  if (window.__gp.frame) rows.push([t(FRAME_ROW), `${window.__gp.frame.mean} (p95 ${window.__gp.frame.p95})`]);
  for (const [k, v] of rows) { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = String(v); dl.append(dt, dd); }
  const gaps = $('[data-gaps]'); gaps.replaceChildren();
  for (const g of m.gaps.length ? m.gaps : [{ id: '', reason: t(W.none) }]) { const li = document.createElement('li'); li.textContent = g.id ? `${scene.nodes.find((n) => n.id === g.id)?.label ?? g.id}: ${g.reason}` : g.reason; gaps.append(li); }
}

async function render() {
  const data = await lessonOf(ex);
  const scene = ex.build(data, state, lang);
  const c = compose(scene, lang);
  current = { scene, c };
  host.style.aspectRatio = `${scene.size.w} / ${scene.size.h}`;
  figure.load(c.fig);
  const ctls = $('[data-ctls]'); ctls.replaceChildren();
  for (const k of ex.controls(state, data)) ctls.append(button('gp__ctl', t(k.label), () => { state = ex.act(state, k.id); render(); }, { 'aria-pressed': k.pressed ? 'true' : 'false', disabled: k.disabled }));
  const before = $('[data-before]');
  if (!before.src.endsWith(ex.before.src.replace('../', ''))) before.src = ex.before.src;
  before.alt = t(ex.before.caption);
  $('[data-before-caption]').textContent = t(ex.before.caption);
  $('[data-hint]').textContent = t(ex.hint);
  $('[data-note]').textContent = scene.note ? t(scene.note) : '';
  // Provenance once for the figure, why the focal node is focal, that timing is schematic, what is not drawn.
  $('[data-caption]').textContent = [c.caption.provenance, c.caption.focus, c.caption.timing, c.caption.hidden].filter(Boolean).join(' ');
  base = scene.reach?.length ? scene.reach : scene.dim?.length ? scene.nodes.map((n) => n.id).filter((id) => !scene.dim.includes(id)).concat(scene.edges.map((e) => e.id)) : [];
  renders += 1;
  window.__gp = { ready: false, n: renders, ex: ex.id, metrics: c.metrics, sentences: c.sentences.length, sentenceText: c.sentences.map((x) => x.text), alts: c.alts, caption: c.caption, frame: null };
  readings(c, scene);
  requestAnimationFrame(() => placeStills(scene));
  if (c.fig.beats.length > 1) {
    if (reduced()) {
      // No motion: the run's end is shown at once, so its trails say what happened without anything travelling.
      figure.show(1);
      figure.highlight(base);
    } else {
      figure.highlight(base);
      const stop = timeFrames();
      await figure.play(1);
      window.__gp.frame = stop();
      readings(c, scene);
    }
  } else figure.highlight(base);
  window.__gp.ready = true;
}

function open(e) { ex = e; state = e.initial(); tabs(); history.replaceState(null, '', `?${new URLSearchParams({ ...Object.fromEntries(q), ex: e.id })}`); render(); }

figure.onPick(({ stands }) => {
  if (!ex.pick || !stands[0]) return;
  const next = ex.pick(state, stands[0]);
  if (next !== state) { state = next; render(); }
});

tabs();
render().catch((err) => { $('[data-note]').textContent = String(err.message ?? err); window.__gp = { ready: true, error: String(err.message ?? err) }; });
